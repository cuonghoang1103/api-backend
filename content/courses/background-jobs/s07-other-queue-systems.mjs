/**
 * background-jobs — Chapter 7 — Other queue systems / Chương 7 — Các hệ thống hàng đợi khác
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-background-jobs/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T19:04. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 7 — Other queue systems|||Chương 7 — Các hệ thống hàng đợi khác",
  description: "RabbitMQ, SQS, Kafka: khi nào dùng cái gì.",
  lessons: [
    {
      title: "7.1 — RabbitMQ: exchanges, queues, acks|||7.1 — RabbitMQ: exchange, queue, ack",
      slug: "job-7-1-rabbitmq",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ RabbitMQ từ góc nhìn lập trình viên Node.js (amqplib) và đối chiếu trực tiếp với BullMQ 5: chạy RabbitMQ trong Docker Compose, định tuyến AMQP 0-9-1 (direct, topic, fanout, mandatory, alternate exchange), xử lý ack/nack/prefetch và delayed retry bằng wait-queue TTL + DLX, cùng góc bảo mật và vận hành production.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.1 · Other Queue Systems</span>
<h2>RabbitMQ from a Node.js developer's view: exchanges, routing, and manual acks</h2>
<p class="lead">Throughout Chapters 1 to 6, you ran every background workflow on BullMQ and Redis. That covers most single-stack Node.js applications, yet sooner or later you will join a company (or expand LabFlow) where a Node.js API must publish events to a Spring Boot billing service and a Python IoT gateway, or route one event dynamically across many queues without hardcoding destinations. This lesson gives you a complete, hands-on command of <strong>RabbitMQ</strong> from the Node.js perspective: running it safely in Docker Compose, understanding AMQP 0-9-1 routing (<code>direct</code>, <code>topic</code>, <code>fanout</code>, <code>mandatory</code>, Alternate Exchange), mastering manual <code>ack</code>/<code>nack</code>/<code>prefetch</code> and non-blocking delayed retries, and knowing exactly how it compares to BullMQ 5.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 (Message Queues with RabbitMQ)</a>: core AMQP concepts in Java/Spring AMQP, Boot 4 listener retry configuration, and defending against Java deserialization flaws. We will not repeat Spring beans or Java-specific pitfalls here — instead, this lesson goes deep on <strong>RabbitMQ from Node.js (<code>amqplib</code>)</strong>: Docker Compose hardening, Connection vs Channel multiplexing, silent unroutable drops (<code>mandatory</code> &amp; Alternate Exchange), unlimited-prefetch traps, non-blocking TTL Wait-Queue + DLX retry loops, <code>consumer_timeout</code>, and live side-by-side comparison with BullMQ 5.</p></div>

<h3>1. Why learn RabbitMQ when you already know BullMQ?</h3>
<p>Before touching configuration files, understand the architectural boundary between the two tools. <strong>BullMQ</strong> is a <em>Node.js job-queue library</em> built on top of Redis (an in-memory data-structure store): BullMQ's client code executes Lua scripts inside Redis to simulate queues, locks, delayed timers, and retries. <strong>RabbitMQ</strong>, created in 2007 on the Erlang/OTP runtime to implement the <strong>AMQP 0-9-1</strong> protocol (an open messaging wire protocol initiated at JPMorgan Chase around 2003), is a <em>dedicated message broker</em>. Any language with an AMQP client — Node.js, Java/Spring Boot, Python, Go, C# — talks the exact same binary protocol directly to the broker, and the broker itself owns routing, acknowledgements, prefetch flow control, and dead-letter forwarding.</p>

<p>To picture AMQP 0-9-1 without jargon, imagine an <strong>e-commerce fulfillment hub</strong> (a parcel sorting warehouse):</p>
<ul>
  <li><strong>Producer (Packing station):</strong> Seals a parcel (message) and sticks a route barcode on the box (<code>routingKey</code>), then drops it onto a sorting conveyor belt. The packer never walks to individual delivery trucks.</li>
  <li><strong>Exchange (Sorting conveyor belt):</strong> Reads the barcode and pushes the box down matching chutes. <em>Crucial rule:</em> a conveyor belt never stores parcels — if no chute matches the barcode, the parcel falls off the belt!</li>
  <li><strong>Binding (Diverter sensor):</strong> A rule mounted between the conveyor belt and a storage cage (e.g., "every parcel whose barcode starts with <code>booking.created.</code> goes into the Email cage").</li>
  <li><strong>Queue (Route cage):</strong> The actual buffer where parcels sit safely until a driver picks them up.</li>
  <li><strong>Consumer (Delivery driver):</strong> Pulls parcels from a cage. <strong>Prefetch (QoS)</strong> is the truck's cargo limit (e.g., at most 5 parcels in flight at once). <strong>Ack</strong> is the signed delivery receipt; <strong>Nack</strong> reports a failed delivery (either return to the cage or divert to an exception warehouse, the <strong>Dead-Letter Exchange</strong>).</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Producer</span><span class="lz-v">Node.js API or Outbox Relay publishes a JSON payload + <code>routingKey</code> to a named <strong>Exchange</strong> (never directly to a queue).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Connection &amp; Channel</span><span class="lz-v">One long-lived TCP <strong>Connection</strong> per Node process, multiplexed into lightweight virtual <strong>Channels</strong> (separate channels for publish vs consume).</span></div>
  <div class="lz-layer"><span class="lz-k">3. Exchange + Bindings</span><span class="lz-v">Broker evaluates routing rules (<code>direct</code>, <code>topic</code>, <code>fanout</code>, <code>headers</code>) and copies matching references into zero, one, or many queues.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Queue (Durable / Quorum)</span><span class="lz-v">Stores messages until acknowledged. Durable queues + persistent messages (delivery mode 2) survive broker restarts; Quorum Queues replicate via Raft across cluster nodes.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Consumer + QoS + Ack</span><span class="lz-v">Broker pushes up to <code>prefetch</code> unacked messages to each Node worker. Messages remain in <code>unacked</code> state until <code>channel.ack(msg)</code> or <code>channel.nack(msg)</code>.</span></div>
</div>

<h3>2. Running RabbitMQ in Docker Compose (local dev and VPS)</h3>
<p>On your laptop (macOS/Linux/Windows with Docker Desktop), the cleanest way to run RabbitMQ is a Compose service using the official <code>rabbitmq:4-management-alpine</code> image. The <code>-management</code> tag bundles the web dashboard on port <code>15672</code> alongside the AMQP protocol port <code>5672</code>. If you need a refresher on Compose files, startup ordering, or healthchecks, see <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a>, and <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5</a>.</p>

<p><em>(Illustrative Docker Compose configuration — not executed on the authoring machine because Docker is unavailable in this authoring environment; the equivalent broker routing, ack/nack, and prefetch behaviors are executed live in Demos 1 and 2 below.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — RabbitMQ 4 + Management UI for LabFlow local dev / VPS</span>
services:
  rabbitmq:
    image: rabbitmq:4-management-alpine
    container_name: labflow-rabbitmq
    restart: unless-stopped
    ports:
      <span class="tok-comment"># Bind to 127.0.0.1 only! Never expose 5672 or 15672 to 0.0.0.0 on a public VPS.</span>
      - "127.0.0.1:5672:5672"
      - "127.0.0.1:15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: labflow_app
      RABBITMQ_DEFAULT_PASS: &#36;{RABBITMQ_PASS:?set RABBITMQ_PASS in .env}
      RABBITMQ_DEFAULT_VHOST: /labflow-dev
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 15s

  worker-email:
    build: ./worker-email
    depends_on:
      rabbitmq:
        condition: service_healthy
    environment:
      AMQP_URL: amqp://labflow_app:&#36;{RABBITMQ_PASS}@rabbitmq:5672/%2Flabflow-dev

volumes:
  rabbitmq_data:</code></pre>

<p>Notice four critical production details already baked into those 25 lines:</p>
<ol>
  <li><strong>Explicit credentials &amp; dedicated <code>vhost</code>:</strong> Setting <code>RABBITMQ_DEFAULT_USER</code> replaces the stock <code>guest</code> account, and <code>/labflow-dev</code> isolates your development exchanges and queues from staging or production (note URL-encoding: <code>/labflow-dev</code> becomes <code>%2Flabflow-dev</code> in the <code>AMQP_URL</code> path!).</li>
  <li><strong>Named volume <code>/var/lib/rabbitmq</code>:</strong> Without a persistent volume, recreating the container wipes all durable queues and unconsumed messages.</li>
  <li><strong><code>healthcheck</code> + <code>condition: service_healthy</code>:</strong> RabbitMQ boots an Erlang VM before opening port <code>5672</code>. Using <code>rabbitmq-diagnostics -q ping</code> guarantees your Node.js worker waits until the broker is genuinely ready.</li>
  <li><strong>Localhost-only port binding (<code>127.0.0.1:</code>):</strong> On a VPS like <code>cuongthai.com</code>, containers talk over the internal Docker bridge network (<code>rabbitmq:5672</code>), while you inspect the Management UI over an SSH tunnel (<code>ssh -L 15672:127.0.0.1:15672 user@vps</code>) instead of exposing port <code>15672</code> to the public Internet.</li>
</ol>

<p>Once RabbitMQ is running on your machine, you can inspect live queue depths, unacknowledged counts, and exchanges from your terminal (illustrative CLI commands — require Docker):</p>

<pre><code class="language-bash"><span class="tok-comment"># Start broker and watch it pass healthcheck</span>
docker compose up -d rabbitmq
docker compose ps

<span class="tok-comment"># Inspect queues inside the /labflow-dev virtual host</span>
docker compose exec rabbitmq rabbitmqctl list_queues -p /labflow-dev name type messages_ready messages_unacknowledged consumers
docker compose exec rabbitmq rabbitmqctl list_exchanges -p /labflow-dev name type</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Missing <code>healthcheck</code> causes worker crash-loops, and bare port mappings expose port 15672 to the Internet.</strong> On Linux servers with Docker, writing <code>ports: ["15672:15672"]</code> creates iptables rules that can bypass default <code>ufw</code> firewall blocks and publish your RabbitMQ Management UI directly to the public Internet. Always bind management and AMQP ports to <code>127.0.0.1</code> (or omit <code>ports:</code> completely in production so only containers on the internal Compose network can reach port <code>5672</code>).</p></div>

<h3>3. Connections, Channels, and Routing: Direct, Topic, Fanout &amp; Unroutable Messages</h3>
<p>Before routing messages, memorize one AMQP rule that saves Node.js apps from collapsing under load: <strong>open ONE TCP Connection per Node process, and multiplex work over lightweight Channels.</strong> Creating a fresh AMQP TCP connection inside an Express route handler executes a TCP handshake, TLS negotiation, and AMQP authentication on every HTTP request — adding tens of milliseconds and burning file descriptors. Instead, establish a shared connection at process startup and create dedicated channels (for example, one ConfirmChannel for publishing and separate channels for consumers).</p>

<p>Now let us look at how RabbitMQ routes messages. Unlike BullMQ where you call <code>emailQueue.add(...)</code> directly onto a queue, an AMQP producer <strong>never</strong> knows the destination queue list. It publishes to an <strong>Exchange</strong> with a <code>routingKey</code>, and the broker evaluates <strong>Bindings</strong> according to the exchange type:</p>

<table>
  <thead>
    <tr>
      <th>Exchange type</th>
      <th>How bindings match</th>
      <th>When to use in LabFlow / real systems</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>direct</code></strong></td>
      <td>Exact string equality: <code>bindingKey === routingKey</code>.</td>
      <td>Point-to-point commands and Dead-Letter Exchanges (e.g., <code>report.pdf</code> → <code>q-pdf-export</code>).</td>
    </tr>
    <tr>
      <td><strong><code>topic</code></strong></td>
      <td>Dot-separated pattern matching: <code>*</code> matches <strong>exactly one word</strong>; <code>#</code> matches <strong>zero or more words</strong>.</td>
      <td>Domain event bus with flexible subscriptions (e.g., <code>booking.created.*</code>, <code>booking.*.urgent.*</code>, <code>booking.#</code>, <code>iot.sensor.#</code>).</td>
    </tr>
    <tr>
      <td><strong><code>fanout</code></strong></td>
      <td>Ignores <code>routingKey</code> completely — broadcasts a copy to <em>every</em> bound queue.</td>
      <td>Unconditional broadcast (e.g., cache-invalidation fan-out across replicas, or an Alternate Exchange catching all unroutable events).</td>
    </tr>
    <tr>
      <td><strong><code>headers</code></strong></td>
      <td>Matches AMQP message header key-values (<code>x-match: all | any</code>) instead of <code>routingKey</code>.</td>
      <td>Rare; useful when routing depends on multiple independent attributes (format + region) that do not fit a single dot-path.</td>
    </tr>
    <tr>
      <td><strong>Default (<code>""</code>)</strong></td>
      <td>Built-in unnamed <code>direct</code> exchange; every queue is automatically bound with <code>bindingKey === queueName</code>.</td>
      <td>Quick prototypes or direct-to-queue reply channels; avoid for domain events because it re-couples producer to queue names.</td>
    </tr>
  </tbody>
</table>

<p>Trace how one <code>topic</code> exchange (<code>labflow.events</code>) backed by an <strong>Alternate Exchange</strong> (<code>labflow.unroutable</code>) handles every LabFlow event:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Publish</span><span class="lz-t">API emits event + routing key</span><span class="lz-d">Producer calls <code>publish('labflow.events', 'booking.created.urgent.lab405', payload)</code>. It has zero hardcoded list of subscriber queues.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Match</span><span class="lz-t">Broker evaluates topic patterns</span><span class="lz-d"><code>booking.created.*</code> does NOT match (4 words vs 3). Both <code>booking.*.urgent.*</code> (<code>q-urgent</code>) and <code>booking.#</code> (<code>q-booking-all</code>) match!</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Fan-out</span><span class="lz-t">Independent queue copies</span><span class="lz-d">Each matched queue receives its own entry, with its own consumers, prefetch, retry policy, and DLQ — one slow service never blocks another.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Safety net</span><span class="lz-t">No match? Alternate Exchange!</span><span class="lz-d">If an unknown event (<code>billing.invoice.paid</code>) matches zero bindings, <code>labflow.events</code> forwards it to <code>labflow.unroutable</code> (<code>fanout</code>) → <code>q-unroutable-audit</code> instead of dropping it silently.</span></div>
</div>

<p><strong>Live Demo 1 — Execute exact AMQP 0-9-1 routing rules in pure Node.js:</strong> Rather than treating routing as abstract theory, <code>chay/job-7-1-rabbitmq/01-mo-phong-amqp-routing.mjs</code> implements the exact AMQP 0-9-1 <code>direct</code>, <code>fanout</code>, <code>topic</code> (<code>*</code> / <code>#</code>), <code>mandatory</code> return, and <code>alternate-exchange</code> rules in ~80 lines of Node.js and runs six LabFlow events plus three direct commands through it:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-7-1-rabbitmq/01-mo-phong-amqp-routing.mjs</span>
<span class="tok-comment">// Exact AMQP 0-9-1 topic matcher: '*' = 1 word, '#' = 0 or more words</span>
function matchTopic(pattern, routingKey) {
  const p = pattern === '' ? [] : pattern.split('.');
  const k = routingKey === '' ? [] : routingKey.split('.');
  const memo = new Map();
  function dfs(i, j) {
    const key = &#96;&#36;{i}:&#36;{j}&#96;;
    if (memo.has(key)) return memo.get(key);
    let ok = false;
    if (i === p.length &amp;&amp; j === k.length) ok = true;
    else if (i &lt; p.length &amp;&amp; p[i] === '#') ok = dfs(i + 1, j) || (j &lt; k.length &amp;&amp; dfs(i, j + 1));
    else if (i &lt; p.length &amp;&amp; j &lt; k.length &amp;&amp; (p[i] === '*' || p[i] === k[j])) ok = dfs(i + 1, j + 1);
    memo.set(key, ok);
    return ok;
  }
  return dfs(0, 0);
}

<span class="tok-comment">// LabFlow bindings on topic exchange 'labflow.events' (with Alternate Exchange 'labflow.unroutable')</span>
router.bindQueue('q-email',       'labflow.events', 'booking.created.*');
router.bindQueue('q-urgent',      'labflow.events', 'booking.*.urgent.*');
router.bindQueue('q-booking-all', 'labflow.events', 'booking.#');
router.bindQueue('q-iot',         'labflow.events', 'iot.sensor.#');</code></pre>

<pre><code class="language-bash">node chay/job-7-1-rabbitmq/01-mo-phong-amqp-routing.mjs</code></pre>

<div class="out">=== PHAN A: TOPIC EXCHANGE (labflow.events) + WILDCARD * VA # ===
routingKey=booking.created.lab302         -&gt; [q-email, q-booking-all] (via labflow.events)
routingKey=booking.created                -&gt; [q-booking-all] (via labflow.events)
routingKey=booking.created.urgent.lab405  -&gt; [q-urgent, q-booking-all] (via labflow.events)
routingKey=booking.cancelled.lab302       -&gt; [q-booking-all] (via labflow.events)
routingKey=iot.sensor.temp.high           -&gt; [q-iot] (via labflow.events)
routingKey=billing.invoice.paid           -&gt; [q-unroutable-audit] (via AE:labflow.unroutable)

=== PHAN B: DIRECT EXCHANGE (labflow.tasks) — MANDATORY VS DROP AM THAM ===
direct report.pdf  (mandatory=true)  -&gt; [q-pdf-export] (via labflow.tasks)
direct report.xlsx (mandatory=false) -&gt; [NONE] (via DROPPED_SILENTLY)
direct report.xlsx (mandatory=true)  -&gt; [NONE] (via RETURNED(NO_ROUTE))

=== TONG KET SO TIN TRONG TUNG HANG DOI ===
q-unroutable-audit  : 1 tin -&gt; billing.invoice.paid
q-email             : 1 tin -&gt; booking.created.lab302
q-urgent            : 1 tin -&gt; booking.created.urgent.lab405
q-booking-all       : 4 tin -&gt; booking.created.lab302, booking.created, booking.created.urgent.lab405, booking.cancelled.lab302
q-iot               : 1 tin -&gt; iot.sensor.temp.high
q-pdf-export        : 1 tin -&gt; report.pdf
Tin bi broker tra nguoc (basic.return): 1 -&gt; report.xlsx:NO_ROUTE</div>

<p><em>(Deterministic output measured on the authoring machine: macOS arm64, Node v26.8.1 — identical on Node 22+.)</em></p>

<p>Inspect three lines from that output closely because they trip up almost every first-time RabbitMQ user:</p>
<ol>
  <li><strong><code>booking.created</code> missed <code>q-email</code> (<code>booking.created.*</code>):</strong> Because <code>*</code> matches <em>exactly one</em> dot-separated word, a 2-word key cannot match a 3-word pattern — only <code>booking.#</code> matched it.</li>
  <li><strong><code>billing.invoice.paid</code> was rescued by <code>AE:labflow.unroutable</code>:</strong> Someone added a new billing event before creating a billing queue; the Alternate Exchange captured it in <code>q-unroutable-audit</code> for ops inspection instead of letting it evaporate.</li>
  <li><strong><code>report.xlsx</code> with <code>mandatory=false</code> returned <code>DROPPED_SILENTLY</code>:</strong> On <code>labflow.tasks</code> (no Alternate Exchange), forgetting <code>mandatory: true</code> caused a typo in the routing key (<code>report.xlsx</code> vs <code>report.pdf</code>) to drop the job with zero error!</li>
</ol>

<p>Here is the exact equivalent publisher written with <strong><code>amqplib</code></strong> in TypeScript (illustrative — not executed here because it requires Docker/RabbitMQ + <code>npm i amqplib @types/amqplib</code>; the exact routing and <code>mandatory</code>/Alternate Exchange behavior ran live in Demo 1 above; note that Node 22.18+ / 23.6+ executes stripped TypeScript directly, while older Node 22 needs <code>--experimental-strip-types</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// publisher.ts (illustrative — requires Docker RabbitMQ + npm i amqplib)</span>
import amqp from 'amqplib';
import crypto from 'node:crypto';

export async function createLabFlowPublisher(amqpUrl: string) {
  const conn = await amqp.connect(amqpUrl);
  <span class="tok-comment">// ConfirmChannel waits for broker disk/quorum confirmation instead of fire-and-forget</span>
  const ch = await conn.createConfirmChannel();

  <span class="tok-comment">// 1. Alternate Exchange catches unroutable events</span>
  await ch.assertExchange('labflow.unroutable', 'fanout', { durable: true });
  await ch.assertQueue('q-unroutable-audit', { durable: true });
  await ch.bindQueue('q-unroutable-audit', 'labflow.unroutable', '');

  <span class="tok-comment">// 2. Main topic exchange wired to the Alternate Exchange</span>
  await ch.assertExchange('labflow.events', 'topic', {
    durable: true,
    alternateExchange: 'labflow.unroutable',
  });

  <span class="tok-comment">// Catch basic.return if publishing with mandatory: true to an exchange without AE</span>
  ch.on('return', (msg) =&gt; {
    console.error('[AMQP RETURN] Unroutable message:', msg.fields.routingKey, msg.properties.messageId);
  });

  async function publishEvent(routingKey: string, data: Record&lt;string, unknown&gt;) {
    const body = Buffer.from(JSON.stringify(data));
    const messageId = crypto.randomUUID();
    const ok = ch.publish('labflow.events', routingKey, body, {
      persistent: true,               <span class="tok-comment">// deliveryMode = 2 (survives broker restart in durable queue)</span>
      mandatory: true,                <span class="tok-comment">// emit 'return' if unroutable and no AE</span>
      contentType: 'application/json',
      messageId,                      <span class="tok-comment">// idempotency key for downstream consumers</span>
      timestamp: Math.floor(Date.now() / 1000),
    });
    if (!ok) {
      <span class="tok-comment">// Backpressure: wait for TCP socket write buffer to drain before flooding RAM</span>
      await new Promise&lt;void&gt;((resolve) =&gt; ch.once('drain', resolve));
    }
    await ch.waitForConfirms();       <span class="tok-comment">// Guarantees RabbitMQ actually accepted &amp; persisted the message</span>
    return messageId;
  }

  return { publishEvent, close: async () =&gt; { await ch.close(); await conn.close(); } };
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>ch.publish() === true</code> as "message safely delivered".</strong> In <code>amqplib</code>, <code>ch.publish()</code> is synchronous and its boolean return value <em>only</em> tells you whether Node's local socket write buffer still has room (just like <code>stream.write()</code>). It does <strong>not</strong> confirm that the broker received the frame, that any queue matched the routing key, or that the message reached disk. For business events (bookings, invoices, outbox relay), always use <code>createConfirmChannel()</code> + <code>await ch.waitForConfirms()</code>, combine <code>durable: true</code> queues with <code>persistent: true</code> messages, and guard against routing-key typos with an Alternate Exchange or <code>mandatory: true</code>.</p></div>

<h3>4. Ack, Nack, Prefetch, and Non-Blocking Delayed Retry (TTL Wait-Queue + DLX)</h3>
<p>Routing puts a message into a queue; <strong>acknowledgements and QoS (prefetch)</strong> decide whether that message survives crashes, distributes fairly across workers, and recovers gracefully when SMTP or a downstream API fails.</p>

<p>In <code>amqplib</code>, four mechanics determine production reliability:</p>
<ul>
  <li><strong>Always pass <code>{ noAck: false }</code> (and know your delivery semantics):</strong> With <code>noAck: true</code> (auto-ack), RabbitMQ deletes the message the instant it hits the TCP socket — if your worker crashes 2 ms later, the message is lost permanently (<strong>at-most-once</strong>). With <code>noAck: false</code> (manual ack), the message stays locked in <code>unacked</code> state until your code calls <code>channel.ack(msg)</code> or <code>channel.nack(msg, false, requeue)</code>, giving <strong>at-least-once</strong> delivery: crashes never lose the message, but a crash after committing to Postgres and before <code>ack</code> reaches the broker causes redelivery (<code>redelivered=true</code>), so your handler must be idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>). <strong>RabbitMQ does not provide exactly-once delivery</strong> because running external side effects and sending an AMQP <code>ack</code> over the network cannot be made atomic (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Lesson 3.1</a>).</li>
  <li><strong>Set <code>await channel.prefetch(n)</code> explicitly:</strong> Unlike Spring AMQP (which defaults to 250), <code>amqplib</code> defaults to <strong><code>0</code> (unlimited!)</strong>. If 50,000 backlog messages sit in <code>q-resize</code> when <code>worker-A</code> boots one second before <code>worker-B</code>, RabbitMQ pushes <em>all 50,000</em> unacked messages into <code>worker-A</code>'s V8 heap — starving <code>worker-B</code> completely and risking an Out-Of-Memory crash. Rule of thumb: set <code>prefetch(1)</code>–<code>prefetch(5)</code> for heavy CPU/I/O jobs (image resize, PDF export, slow SMTP) and <code>prefetch(10)</code>–<code>prefetch(50)</code> for fast I/O jobs.</li>
  <li><strong><code>nack(msg, false, false)</code> vs <code>nack(msg, false, true)</code>:</strong> The second argument is <code>allUpTo</code> (batch-nack all earlier delivery tags — almost always keep it <code>false</code> so you never accidentally fail other concurrent tasks!). The third argument is <code>requeue</code>. Calling <code>nack(msg, false, true)</code> on a broken payload creates a tight infinite redelivery storm. Calling <code>nack(msg, false, false)</code> (or <code>reject(msg, false)</code>) routes the message to the queue's <strong>Dead-Letter Exchange (DLX)</strong> — <em>only if</em> the queue declares <code>x-dead-letter-exchange</code>; <strong>without a configured DLX, RabbitMQ silently discards the message</strong>! Always attach a DLX to your queue before relying on <code>nack(msg, false, false)</code>.</li>
  <li><strong><code>consumer_timeout</code> guardrail:</strong> Modern RabbitMQ (3.8.15+ and 4.x) enforces a delivery acknowledgement timeout (30 minutes by default). If a Node.js worker holds an unacked message longer than <code>consumer_timeout</code> without acking, RabbitMQ closes the channel with <code>406 PRECONDITION_FAILED</code> and redelivers the message to another consumer — similar in spirit to BullMQ's <code>lockDuration</code> stall recovery in <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a> and cancellation timeouts in <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Lesson 2.4</a>.</li>
</ul>

<p><strong>How do you implement delayed retries in RabbitMQ without blocking healthy messages?</strong> RabbitMQ does not ship with a built-in <code>backoff: { type: 'exponential', delay: 5000 }</code> job option like BullMQ. If your Node.js consumer calls <code>await sleep(5000)</code> inside the handler, it holds a prefetch slot hostage and blocks healthy messages behind it. The battle-tested AMQP pattern is a <strong>Wait-Queue with <code>x-message-ttl</code> + Dead-Letter Exchange loop</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Main Queue</span><span class="lz-t"><code>q-email</code> delivers message</span><span class="lz-d">Configured with <code>x-dead-letter-exchange: labflow.retry.dx</code>. On a temporary SMTP error, worker calls <code>nack(msg, false, false)</code> — freeing its slot immediately for healthy jobs.</span></div>
  <div class="lz-step"><span class="lz-k">2. Wait Queue (TTL)</span><span class="lz-t"><code>q-email-retry-wait</code> sleeps for you</span><span class="lz-d">Has <strong>zero consumers</strong>, <code>x-message-ttl: 5000</code> (5s), and <code>x-dead-letter-exchange: labflow.main.dx</code>. Messages sit peacefully inside RabbitMQ while healthy traffic flows uninterrupted.</span></div>
  <div class="lz-step"><span class="lz-k">3. Expiration</span><span class="lz-t">TTL expires → back to <code>q-email</code></span><span class="lz-d">RabbitMQ dead-letters expired messages back to <code>q-email</code> and updates the <code>x-death</code> header, aggregating repeated events per <code>(queue, reason)</code> by incrementing <code>count</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Poison cutoff</span><span class="lz-t"><code>x-death</code> hits max retries → DLQ</span><span class="lz-d">Worker sums <code>count</code> in <code>x-death</code> (or a custom <code>x-retry-count</code> header). Once retries are exhausted — or on a permanent validation/JSON error — worker publishes to <code>q-email-dlq</code> (awaiting broker confirm) and calls <code>ack(msg)</code>.</span></div>
</div>

<p><strong>Live Demo 2 — Measure prefetch starvation, crash redelivery, poison loops, and non-blocking TTL wait-queues:</strong> Run <code>chay/job-7-1-rabbitmq/02-mo-phong-ack-prefetch-dlx.mjs</code> (Node 22+, runs in ~1 second):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-7-1-rabbitmq/02-mo-phong-ack-prefetch-dlx.mjs</span>
<span class="tok-comment">// Case D topology: q-email --(nack false)--&gt; q-email-retry-wait (TTL 120ms) --(expired)--&gt; q-email</span>
broker.assertQueue('q-email-dlq');
broker.assertQueue('q-email', { deadLetterQueue: 'q-email-retry-wait' });
broker.assertQueue('q-email-retry-wait', { messageTtlMs: 120, deadLetterQueue: 'q-email' });

<span class="tok-comment">// Inside consumer: sum 'count' on (queue, reason) entries in x-death (just like real RabbitMQ)</span>
const rejectedCount = msg.xDeath
  .filter((d) =&gt; d.reason === 'rejected' &amp;&amp; d.queue === 'q-email')
  .reduce((sum, d) =&gt; sum + d.count, 0);
if (rejectedCount &lt; 2) {
  ch.nack(msg, false); <span class="tok-comment">// requeue=false -&gt; wait-queue 120ms without blocking BK-503</span>
} else {
  broker.enqueue('q-email-dlq', { ...msg.payload, failedReason: 'INVALID_RECIPIENT_DOMAIN' }, { xDeath: msg.xDeath });
  ch.ack(msg);
}</code></pre>

<pre><code class="language-bash">node chay/job-7-1-rabbitmq/02-mo-phong-ack-prefetch-dlx.mjs</code></pre>

<div class="out">=== CA A: PREFETCH=0 (MAC DINH amqplib) VS PREFETCH=1 (8 TIN SAN, MOI TIN 60ms) ===
prefetch=0 -&gt; tong 489ms | worker-A=8 tin (peakUnacked=8) | worker-B=0 tin (peakUnacked=0)
prefetch=1 -&gt; tong 245ms | worker-A=4 tin (peakUnacked=1) | worker-B=4 tin (peakUnacked=1)

=== CA B: CONSUMER SAP GIUA CHUNG TRUOC KHI ACK (REDELIVERED=TRUE) ===
[worker-1] nhan BK-501 (redelivered=false) -&gt; dang xu ly thi SAP...
[BROKER] phat hien worker-1 mat ket noi -&gt; tra 1 tin chua ack ve hang doi
[worker-2] nhan BK-501 (redelivered=true) -&gt; kiem tra idempotency va ACK

=== CA C: POISON PILL — NACK(requeue=true) LAP NGAY VS NACK(requeue=false) -&gt; DLQ ===
requeue=true: BAD-JSON-1 da bi giao lap 5 lan lien tiep (redelivered=true) -&gt; phai ngat tay de tranh treo CPU

=== CA D: DELAYED RETRY KHONG CHAN WORKER (WAIT QUEUE TTL 120ms + x-death -&gt; DLQ) ===
[+  0ms] [email-worker] BK-502 loi tam thoi SMTP (lan 1, x-death.rejected=0) -&gt; NACK(requeue=false) sang wait-queue 120ms
[+  0ms] [email-worker] xu ly BK-503 thanh cong ngay (khong bi BK-502 chan) -&gt; ACK
[+  0ms] [email-worker] BK-POISON loi (lan 1, x-death.rejected=0) -&gt; NACK(requeue=false) sang wait-queue 120ms
[+121ms] [email-worker] BK-502 thu lai lan 2 (x-death.rejected=1) thanh cong -&gt; ACK
[+121ms] [email-worker] BK-POISON loi (lan 2, x-death.rejected=1) -&gt; NACK(requeue=false) sang wait-queue 120ms
[+242ms] [email-worker] BK-POISON het luot thu (lan 3, x-death.rejected=2) -&gt; chuyen thu cong sang q-email-dlq + ACK
Ket qua q-email-dlq: 1 tin -&gt; BK-POISON(INVALID_RECIPIENT_DOMAIN, x-death=2 muc: rejected count=2, expired count=2)</div>

<p><em>(One real run on the authoring machine: macOS arm64, Node v26.8.1 — millisecond timings such as <code>489ms</code>, <code>245ms</code>, <code>+121ms</code>, <code>+242ms</code> vary slightly by OS timer scheduling, while the split <code>8/0</code> vs <code>4/4</code>, <code>peakUnacked</code>, <code>redelivered=true</code>, and DLQ counts always hold.)</em></p>

<p>Look at every number in that run:</p>
<ul>
  <li><strong>Case A:</strong> With <code>prefetch=0</code>, <code>worker-A</code> grabbed all 8 pre-queued jobs (<code>peakUnacked=8</code>) and took <strong>489 ms</strong> while <code>worker-B</code> sat at <code>0</code> jobs. Simply setting <code>prefetch=1</code> cut runtime in half (<strong>245 ms</strong>), split work <strong>4 / 4</strong>, and capped each worker's memory exposure at <code>peakUnacked=1</code>.</li>
  <li><strong>Case B:</strong> When <code>worker-1</code> died mid-job without acking, the broker requeued <code>BK-501</code> automatically and delivered it to <code>worker-2</code> with <code>redelivered=true</code> — zero lost messages, and a loud reminder that <code>worker-2</code> must be idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</li>
  <li><strong>Case D:</strong> At <code>+0ms</code>, <code>BK-502</code> failed and moved to the 120 ms wait-queue, so healthy <code>BK-503</code> finished immediately at <code>+0ms</code> instead of waiting behind <code>BK-502</code>. At <code>+121ms</code>, <code>BK-502</code> succeeded on attempt 2, while <code>BK-POISON</code> exhausted 3 attempts and landed cleanly in <code>q-email-dlq</code> at <code>+242ms</code> with its aggregated <code>x-death</code> trail (<strong>2 entries: <code>rejected</code> <code>count=2</code>, <code>expired</code> <code>count=2</code></strong>).</li>
</ul>

<p><strong>What does a real RabbitMQ <code>x-death</code> header look like?</strong> Instead of appending duplicate objects on every hop, RabbitMQ groups dead-letter events by <code>(queue, reason)</code> into a single object and increments its <code>count</code> field. After two retry cycles between <code>q-email</code> and <code>q-email-retry-5s</code>, <code>msg.properties.headers['x-death']</code> contains <strong>two entries</strong> (not four) — which is why your consumer must sum <code>entry.count</code> rather than reading <code>xDeath.length</code>:</p>

<pre><code class="language-json">[
  {
    "queue": "q-email",
    "reason": "rejected",
    "count": 2,
    "exchange": "labflow.main.dx",
    "routing-keys": ["email.send"]
  },
  {
    "queue": "q-email-retry-5s",
    "reason": "expired",
    "count": 2,
    "exchange": "labflow.retry.dx",
    "routing-keys": ["email.retry"],
    "original-expiration": "5000"
  }
]</code></pre>

<p>Below is how that exact consumer looks in production TypeScript with <code>amqplib</code>, including a separate <code>try/catch</code> for malformed JSON (never retried), a <code>ConfirmChannel</code> so DLQ writes are broker-confirmed before <code>ack(msg)</code> (note: if a queue's DLX points directly to a DLQ rather than a retry wait-queue, you can skip manual <code>sendToQueue</code> and let <code>nack(msg, false, false)</code> route through the DLX), and graceful shutdown (illustrative — requires Docker RabbitMQ + <code>amqplib</code>; the exact ack/nack/prefetch/TTL-DLX behavior ran live in Demo 2 above):</p>

<pre><code class="language-typescript"><span class="tok-comment">// consumer.ts (illustrative — requires Docker RabbitMQ + npm i amqplib)</span>
import amqp, { type ConfirmChannel, type ConsumeMessage } from 'amqplib';

const MAX_RETRIES = 3;

function getRejectedCount(msg: ConsumeMessage): number {
  const xDeath = msg.properties.headers?.['x-death'];
  if (!Array.isArray(xDeath)) return 0;
  return xDeath
    .filter((entry) =&gt; entry?.reason === 'rejected' &amp;&amp; entry?.queue === 'q-email')
    .reduce((sum, entry) =&gt; sum + Number(entry?.count ?? 0), 0);
}

<span class="tok-comment">// Wait for broker publish-confirm before acking the original message (prevents losing poison messages)</span>
async function sendToDlqAndAck(ch: ConfirmChannel, msg: ConsumeMessage, reason: string) {
  await new Promise&lt;void&gt;((resolve, reject) =&gt; {
    ch.sendToQueue(
      'q-email-dlq',
      msg.content,
      { persistent: true, headers: { ...msg.properties.headers, 'x-error': reason } },
      (err) =&gt; (err ? reject(err) : resolve()),
    );
  });
  ch.ack(msg);
}

export async function startEmailConsumer(amqpUrl: string) {
  const conn = await amqp.connect(amqpUrl);
  <span class="tok-comment">// Use ConfirmChannel so manual DLQ publishes are confirmed by RabbitMQ before ch.ack(msg)</span>
  const ch = await conn.createConfirmChannel();
  await ch.prefetch(5); <span class="tok-comment">// NEVER leave at default 0!</span>

  <span class="tok-comment">// Topology: q-email -&gt; labflow.retry.dx -&gt; q-email-retry-5s (TTL 5000ms) -&gt; labflow.main.dx -&gt; q-email</span>
  await ch.assertExchange('labflow.main.dx', 'direct', { durable: true });
  await ch.assertExchange('labflow.retry.dx', 'direct', { durable: true });
  await ch.assertQueue('q-email-dlq', { durable: true });

  await ch.assertQueue('q-email', {
    durable: true,
    arguments: {
      'x-queue-type': 'quorum',                     <span class="tok-comment">// Raft-replicated queue recommended in RabbitMQ 4</span>
      'x-dead-letter-exchange': 'labflow.retry.dx',
      'x-dead-letter-routing-key': 'email.retry',
    },
  });
  await ch.bindQueue('q-email', 'labflow.main.dx', 'email.send');

  await ch.assertQueue('q-email-retry-5s', {
    durable: true,
    arguments: {
      'x-message-ttl': 5000,                        <span class="tok-comment">// Queue-level TTL avoids head-of-line blocking</span>
      'x-dead-letter-exchange': 'labflow.main.dx',
      'x-dead-letter-routing-key': 'email.send',
    },
  });
  await ch.bindQueue('q-email-retry-5s', 'labflow.retry.dx', 'email.retry');

  let inFlight = 0;
  const { consumerTag } = await ch.consume('q-email', async (msg) =&gt; {
    if (!msg) return;
    inFlight++;
    try {
      <span class="tok-comment">// 1. Parse JSON in its own try/catch so malformed JSON (deterministic error) never retries</span>
      let payload: { to?: unknown };
      try {
        payload = JSON.parse(msg.content.toString('utf8'));
      } catch {
        await sendToDlqAndAck(ch, msg, 'INVALID_JSON');
        return;
      }

      <span class="tok-comment">// 2. Permanent validation bug -&gt; skip retries, park directly in DLQ</span>
      if (!payload?.to || !String(payload.to).includes('@')) {
        await sendToDlqAndAck(ch, msg, 'INVALID_EMAIL_FORMAT');
        return;
      }

      <span class="tok-comment">// 3. Transient business work (SMTP / external API)</span>
      try {
        <span class="tok-comment">// Idempotent email send keyed by msg.properties.messageId ...</span>
        ch.ack(msg);
      } catch (err) {
        const retriesSoFar = getRejectedCount(msg);
        if (retriesSoFar + 1 &gt;= MAX_RETRIES) {
          await sendToDlqAndAck(ch, msg, String(err));
        } else {
          <span class="tok-comment">// allUpTo=false, requeue=false -&gt; broker routes to q-email-retry-5s</span>
          ch.nack(msg, false, false);
        }
      }
    } catch (dlqErr) {
      <span class="tok-comment">// DLQ confirm failed (e.g. network drop): leave message unacked so broker redelivers it</span>
      console.error('[DLQ] Confirm failed; leaving message unacked:', dlqErr);
    } finally {
      inFlight--;
    }
  }, { noAck: false });

  <span class="tok-comment">// Graceful shutdown: stop taking new messages, drain in-flight handlers, then close</span>
  const shutdown = async () =&gt; {
    await ch.cancel(consumerTag);
    while (inFlight &gt; 0) await new Promise((r) =&gt; setTimeout(r, 50));
    await ch.close();
    await conn.close();
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Mixing different per-message TTLs inside one wait-queue causes head-of-line blocking (and <code>requeue: true</code> causes poison storms).</strong> RabbitMQ only checks message expiration at the <em>head</em> of a queue. If you publish a message with <code>expiration: '600000'</code> (10 minutes) and right behind it a message with <code>expiration: '5000'</code> (5 seconds) into the <em>same</em> wait-queue, the 5-second message stays trapped for the full 10 minutes until the front message expires! Always create one dedicated wait-queue per delay tier (<code>q-retry-5s</code>, <code>q-retry-30s</code>, <code>q-retry-5m</code>) using queue-level <code>x-message-ttl</code> — and never call <code>nack(msg, false, true)</code> on deterministic errors.</p></div>

<h3>5. Head-to-head comparison with BullMQ 5 on Redis (live run)</h3>
<p>Notice how much topology you had to wire in Section 4 just to get delayed retries + permanent-error bypass + DLQ in RabbitMQ: two exchanges, a wait-queue with TTL, a DLQ, and an <code>x-death</code> counter. Now run the <strong>exact same three LabFlow email scenarios</strong> on real <strong>BullMQ 5.81.6 + Redis 8.2.2</strong> in <strong>Live Demo 3</strong> (<code>chay/job-7-1-rabbitmq/03-doi-chieu-bullmq-vs-amqp.mjs</code>, temporary Redis on port <code>18635</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-7-1-rabbitmq/03-doi-chieu-bullmq-vs-amqp.mjs (real BullMQ 5.81.6 + Redis 8.2.2)</span>
const jobOpts = { attempts: 3, backoff: { type: 'exponential', delay: 80 } };
await queue.add('send-email', { bookingId: 'BK-701', to: 'cuong@fpt.edu.vn' }, { ...jobOpts, jobId: 'mail-BK-701' });
await queue.add('send-email', { bookingId: 'BK-702', to: 'linh@fpt.edu.vn' },  { ...jobOpts, jobId: 'mail-BK-702' });
await queue.add('send-email', { bookingId: 'BK-703', to: 'sai-email' },        { ...jobOpts, jobId: 'mail-BK-703' });

<span class="tok-comment">// Inside Worker: transient SMTP error throws plain Error (auto exponential backoff);</span>
<span class="tok-comment">// permanent bad email throws UnrecoverableError (skips retries straight to failed set).</span></code></pre>

<pre><code class="language-bash">node chay/job-7-1-rabbitmq/03-doi-chieu-bullmq-vs-amqp.mjs</code></pre>

<div class="out">[+ 11ms] [MOCK-MAIL] gui xac nhan BK-701 -&gt; cuong@fpt.edu.vn (attempt=1)
[+ 11ms] [BULLMQ] BK-702 loi tam thoi SMTP (attempt=1) -&gt; nem Error de BullMQ tu backoff
[+ 12ms] [BULLMQ] BK-703 sai dinh dang email (sai-email) -&gt; nem UnrecoverableError (bo qua retry)
[+159ms] [MOCK-MAIL] BK-702 thu lai thanh cong -&gt; linh@fpt.edu.vn (attempt=2)

=== TRANG THAI BULLMQ 5 SAU KHI CHAY 3 JOB ===
Dem trang thai: completed=2 | failed=1 | delayed=0 | waiting=0
Job failed: id=mail-BK-703 | attemptsMade=1/3 | reason=INVALID_EMAIL_FORMAT
Khoa Redis BullMQ tu tao (9 khoa): bull:lf71-email:completed, bull:lf71-email:events, bull:lf71-email:failed, bull:lf71-email:id, bull:lf71-email:mail-BK-701, bull:lf71-email:mail-BK-702, bull:lf71-email:mail-BK-703, bull:lf71-email:meta, bull:lf71-email:stalled-check</div>

<p><em>(One real run on the authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6; email sending is simulated with <code>[MOCK-MAIL]</code> logs because no Mailpit/SMTP server runs here. Timestamps vary slightly per run, while counts, <code>attemptsMade=1/3</code>, and the 9 Redis keys stay consistent.)</em></p>

<p>That single run reveals the core trade-off between BullMQ and RabbitMQ:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>BullMQ 5 (on Redis)</th>
      <th>RabbitMQ (AMQP 0-9-1 + <code>amqplib</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>What it actually is</strong></td>
      <td>Feature-rich job-queue library (Node.js/Python) executing Lua scripts on Redis.</td>
      <td>Standalone multi-language message broker implementing the open AMQP 0-9-1 protocol.</td>
    </tr>
    <tr>
      <td><strong>Routing &amp; fan-out</strong></td>
      <td>Point-to-point per queue; fan-out requires an app-level router (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3</a>).</td>
      <td>First-class broker routing: <code>direct</code>, <code>topic</code> (<code>*</code>/<code>#</code>), <code>fanout</code>, Alternate Exchange.</td>
    </tr>
    <tr>
      <td><strong>Retries, backoff, delays &amp; cron</strong></td>
      <td>Built-in: <code>attempts</code>, exponential backoff, arbitrary <code>delay</code>, <code>upsertJobScheduler</code>, <code>UnrecoverableError</code>.</td>
      <td>Manual topology: TTL Wait-Queues + DLX + <code>x-death</code> counter (or delayed-message plugin); no built-in cron scheduler.</td>
    </tr>
    <tr>
      <td><strong>Backpressure &amp; worker fairness</strong></td>
      <td>Worker-pull with explicit <code>concurrency</code> option.</td>
      <td>Broker-push controlled by <code>channel.prefetch(n)</code> (default <code>0</code> = unlimited!).</td>
    </tr>
    <tr>
      <td><strong>Crash detection</strong></td>
      <td>Redis lease lock (<code>lockDuration</code>, default 30s) + <code>stalled-check</code> sweep (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>).</td>
      <td>Immediate when the TCP socket closes (e.g., process crash); silent network drops wait for missed AMQP heartbeats (~2 heartbeat intervals, default 60s), plus <code>consumer_timeout</code> (default 30 min); broker then requeues unacked messages with <code>redelivered=true</code>.</td>
    </tr>
    <tr>
      <td><strong>Memory &amp; durability</strong></td>
      <td>All active/queued jobs live in Redis RAM (requires <code>maxmemory-policy noeviction</code> + AOF/RDB).</td>
      <td>Can page large backlogs to disk; Quorum Queues replicate via Raft across nodes for strong durability.</td>
    </tr>
    <tr>
      <td><strong>Polyglot services (Node + Java + Python)</strong></td>
      <td>Awkward — BullMQ's Redis key schema is library-specific (no official Java client).</td>
      <td>Native strength — Node.js publishes JSON; Spring Boot and Python consume seamlessly.</td>
    </tr>
    <tr>
      <td><strong>Operational footprint on 1 VPS</strong></td>
      <td>Zero extra infra if you already run Redis.</td>
      <td>Adds an extra Erlang VM container (measure actual RAM with <code>docker stats</code> on your machine), separate user/vhost management, and AMQP reconnect handling.</td>
    </tr>
  </tbody>
</table>

<p><em>(Next up in Chapter 7: <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Lesson 7.2</a> covers managed cloud queues like AWS SQS, <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a> explains why Kafka is a distributed log rather than a traditional queue, and <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a> gives you the complete project decision matrix. For an extra Redis-side angle, see <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a>.)</em></p>

<h3>6. "What if…?" scenarios, the attacker's angle, and lessons for cuongthai.com</h3>
<p>Before deploying RabbitMQ anywhere near real users, walk through four failure questions every backend engineer gets asked on call:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if TCP drops between Node.js and RabbitMQ mid-operation?</div><div class="lz-nsub">Raw <code>amqplib</code> does <em>not</em> auto-reconnect! Always wrap it with a reconnect manager (re-asserting exchanges/queues/consumers on reconnect), persist critical events in Postgres via the Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>), and expect unacked messages to be redelivered with <code>redelivered=true</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if consumers fall behind and a queue fills with millions of messages?</div><div class="lz-nsub">When RAM crosses <code>vm_memory_high_watermark</code> (default 40% of host/container RAM) or free disk drops below the threshold, RabbitMQ triggers a resource alarm and <strong>blocks ALL publishing connections via TCP flow control</strong>. Monitor <code>messages_ready</code>, scale consumers, and cap non-critical queues with <code>x-max-length</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if a worker commits to Postgres and crashes 2 ms before <code>channel.ack(msg)</code>?</div><div class="lz-nsub">RabbitMQ sees the closed socket and immediately hands the same message to another worker with <code>redelivered=true</code>. Exactly as <a href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">Stripe Engineering (2017)</a> teaches for retries, your consumer must treat <code>msg.properties.messageId</code> as an idempotency key backed by a database <code>UNIQUE</code> constraint (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if messages silently pile up in <code>q-email-dlq</code> or <code>q-unroutable-audit</code>?</div><div class="lz-nsub">Remember the lesson from the <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com outage postmortem (Jan 31, 2017)</a>: automated <code>pg_dump</code> backups failed silently while alert emails were rejected by DMARC. A DLQ or Alternate Exchange queue with zero alerting is an invisible graveyard — always alert when <code>messages_ready &gt; 0</code> in DLQ or unroutable queues.</div></div></div>
</div>

<p><strong>Minimal auto-reconnect loop for <code>amqplib</code>:</strong> Because missing reconnect logic is the #1 production bug in Node.js RabbitMQ services, wrap <code>amqp.connect()</code> with <code>error</code>/<code>close</code> listeners, capped exponential backoff, and full topology + consumer re-assertion (illustrative — requires Docker RabbitMQ + <code>amqplib</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// reconnect.ts (illustrative — requires Docker RabbitMQ + npm i amqplib)</span>
import amqp from 'amqplib';
type AmqpConn = Awaited&lt;ReturnType&lt;typeof amqp.connect&gt;&gt;;

export async function startWithReconnect(amqpUrl: string, setup: (conn: AmqpConn) =&gt; Promise&lt;void&gt;) {
  let attempt = 0;
  let scheduled = false;
  const retry = () =&gt; {
    if (scheduled) return;
    scheduled = true;
    const delayMs = Math.min(1000 * 2 ** attempt++, 30_000);
    setTimeout(() =&gt; { scheduled = false; void connect(); }, delayMs);
  };
  async function connect() {
    try {
      const conn = await amqp.connect(amqpUrl);
      attempt = 0;
      conn.on('error', (err) =&gt; console.error('[AMQP] Connection error:', err.message));
      conn.on('close', () =&gt; { console.warn('[AMQP] Closed — reconnecting...'); retry(); });
      await setup(conn); <span class="tok-comment">// Re-create channel, assert exchanges/queues, set prefetch, start consume()</span>
    } catch (err) {
      console.error('[AMQP] Connect failed:', err);
      retry();
    }
  }
  await connect();
}</code></pre>

<div class="note-ct"><strong>Real-world check on <code>cuongthai.com</code> &amp; LabFlow:</strong> Right now, <code>cuongthai.com</code> runs Next.js, Express/TypeScript, PostgreSQL, and Redis together on a single <strong>6 GB RAM VPS</strong> under Docker Compose, and Cloudflare cuts long HTTP requests around 100–125 seconds (524 timeout). Adding a RabbitMQ container purely for internal Node.js jobs (emails, image resizing, nightly reports) would eat extra RAM on that 6 GB box and add a second broker to monitor without giving you anything BullMQ does not already do better. Where RabbitMQ <em>does</em> earn its keep is during your FPT Software OJT or a polyglot LabFlow expansion — for example, when your Node.js booking API publishes <code>booking.created.lab302</code> and both a <strong>Spring Boot</strong> accounting service and a <strong>Python</strong> IoT door controller subscribe independently. And remember the real <code>10/10/2026</code> incident on <code>cuongthai.com</code> (dev runs accidentally polluting production R2 with 98 test files and sending real report emails to fake addresses): if you ever run RabbitMQ, enforce separate <code>vhost</code>s (<code>/labflow-dev</code> vs <code>/labflow-prod</code>) and separate credentials so local dev can <em>never</em> publish into a production queue.</div>

<div class="pitfall co-tieu-de"><p><strong>Attacker's angle — Exposed AMQP/Management ports, shared vhosts, and malicious JSON payloads in Node.js.</strong> If an attacker reaches an unfirewalled port <code>15672</code> or <code>5672</code> with weak or shared admin credentials, they can: (1) read sensitive customer payloads (emails, password-reset tokens, booking data) straight off queues; (2) forge fake <code>payment.confirmed</code> events to unlock paid services without paying; or (3) flood a queue with giant or deeply nested JSON payloads, triggering RabbitMQ's memory alarm (blocking every legitimate publisher — full Denial of Service) or freezing Node.js's single-threaded event loop during <code>JSON.parse</code>. <strong>Defense:</strong> never expose ports <code>5672</code>/<code>15672</code> to the public Internet (use private Docker networks, VPN/SSH tunnels, and AMQPS/TLS across hosts); give each microservice its own RabbitMQ user with least-privilege <code>configure</code>/<code>write</code>/<code>read</code> regex permissions inside its own <code>vhost</code>; enforce payload size limits and strict runtime schema validation (e.g., Zod) at the consumer boundary so malformed messages go straight to DLQ with zero retries.</p></div>

<h3>7. How companies run RabbitMQ in production</h3>
<ol>
  <li><strong>Strict naming &amp; Topology-as-Code:</strong> Use predictable conventions such as exchanges <code>&lt;domain&gt;.events</code> / <code>&lt;domain&gt;.dlx</code>, routing keys <code>&lt;domain&gt;.&lt;entity&gt;.&lt;action&gt;.&lt;scope&gt;</code>, and queues <code>&lt;service&gt;.&lt;purpose&gt;</code> + <code>.dlq</code>. Declare topology idempotently in code (or Terraform / exported definitions JSON) — never rely on manual clicks in the Management UI.</li>
  <li><strong>Separate TCP connections for publishing and consuming:</strong> RabbitMQ applies flow control (blocking writes during memory/disk alarms) at the <strong>TCP connection level</strong>. If your Node.js service shares one connection for both publishing and consuming, a memory alarm freezes the publisher <em>and</em> freezes the consumer on that same socket — creating a deadlock where consumers cannot drain the queue to clear the alarm! Always use separate connections for producers and consumers in high-throughput services.</li>
  <li><strong>Quorum Queues for business-critical data:</strong> On clustered production deployments (RabbitMQ 4), declare critical queues with <code>'x-queue-type': 'quorum'</code> (Raft consensus) rather than classic queues, enable Publisher Confirms, and mark both queues <code>durable: true</code> and messages <code>persistent: true</code>.</li>
  <li><strong>DLQ Runbook &amp; Metrics:</strong> Monitor four golden RabbitMQ metrics: <code>messages_ready</code> (backlog growth), <code>messages_unacknowledged</code> (stuck workers), <code>consumers</code> count (alert if 0 on an active queue), and DLQ depth (<code>&gt; 0</code>). Before replaying DLQ messages (via the RabbitMQ Shovel plugin or a controlled replay script), always inspect <code>x-death</code> and fix the root bug first — otherwise you just recreate the failure wave.</li>
  <li><strong>PR Review Checklist for Node.js consumers:</strong> Does every consumer set <code>noAck: false</code> and an explicit <code>prefetch(n)</code>? Does every code path inside <code>try/catch</code> call <code>ack</code> or <code>nack</code> (no leaked unacked messages)? Is the handler idempotent when <code>msg.fields.redelivered === true</code>? Does <code>SIGTERM</code> (covered in <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a>) cancel the consumer before closing the channel?</li>
</ol>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] In RabbitMQ, why should a Node.js API reuse one TCP Connection and open Channels instead of connecting per HTTP request?</strong>
    <ul>
      <li><em>Model answer:</em> A TCP Connection is expensive (TCP + TLS + AMQP handshake and OS sockets). AMQP multiplexes many lightweight virtual Channels over one long-lived TCP Connection, keeping latency low and avoiding socket exhaustion.</li>
      <li><em>Follow-up "Why?":</em> "Should a heavy service put both its publisher and consumer on that single TCP connection?" → <em>No!</em> RabbitMQ enforces memory/disk backpressure per TCP connection; separating publisher and consumer connections prevents a blocked publisher from freezing consumers that need to drain the backlog.</li>
      <li><em>Common mistake:</em> Calling <code>amqp.connect()</code> inside an Express route handler and closing it on every request, or forgetting to handle <code>conn.on('error')</code> / <code>conn.on('close')</code>.</li>
    </ul>
  </li>
  <li><strong>[Junior · 1–2 years] My Node.js code called <code>channel.publish()</code> and it returned <code>true</code>, yet the message vanished and no consumer ever received it. What are the two most likely causes?</strong>
    <ul>
      <li><em>Model answer:</em> First, the <code>routingKey</code> matched zero bindings on the exchange, so RabbitMQ silently dropped the message (fix: configure an Alternate Exchange or pass <code>mandatory: true</code> and handle <code>channel.on('return')</code>). Second, <code>publish()</code> only reports local TCP buffer availability — if the broker crashed or socket dropped right after, a regular channel gives no guarantee (fix: use <code>createConfirmChannel()</code> and <code>await waitForConfirms()</code>).</li>
      <li><em>Follow-up "Why?":</em> "If the broker restarted after confirming, could the message still be lost?" → Yes, unless BOTH the queue is <code>durable: true</code> AND the message has <code>persistent: true</code> (delivery mode 2) — and on a cluster, use a Quorum Queue so a single node failure cannot lose confirmed data.</li>
      <li><em>Common mistake:</em> Thinking <code>publish() === true</code> means "stored in queue" or confusing exchange durability with message persistence.</li>
    </ul>
  </li>
  <li><strong>[Mid · 2–3 years] RabbitMQ lacks BullMQ's built-in exponential backoff. How do you build non-blocking delayed retries in Node.js — and what bug happens if you put different per-message TTLs into a single retry wait-queue?</strong>
    <ul>
      <li><em>Model answer:</em> Route failed messages via <code>nack(msg, false, false)</code> to a Dead-Letter Exchange pointing to a wait-queue with zero consumers, queue-level <code>x-message-ttl</code>, and its own DLX pointing back to the main queue; track attempts via <code>x-death</code> and park exhausted or permanent-error messages in a DLQ. Mixing different per-message TTLs in one wait-queue causes <strong>head-of-line blocking</strong> because RabbitMQ only expires messages from the front of the queue — a 5-second retry stuck behind a 10-minute retry waits 10 minutes! Use separate wait-queues per delay tier (5s, 30s, 5m).</li>
      <li><em>Follow-up "Why?":</em> "Why not just use <code>await setTimeout(5000)</code> inside the consumer?" → Sleeping inside the consumer occupies a prefetch slot, blocks healthy messages, and loses the timer if the worker restarts mid-sleep.</li>
      <li><em>Common mistake:</em> Using <code>nack(msg, false, true)</code> (infinite tight requeue loop) or forgetting to cap retry count via <code>x-death</code>, creating an endless wait-queue loop.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ years] A Node.js service running on BullMQ/Redis is expanding to integrate with Java/Spring Boot and Python services. Walk through when you would migrate to RabbitMQ vs keep BullMQ, and name one subtle RabbitMQ production failure mode you would guard against first.</strong>
    <ul>
      <li><em>Model answer:</em> Keep BullMQ for Node-only job workflows needing rich scheduling (cron, delayed reminders, parent-child flows, rate limits) with zero extra infra when Redis is already present. Introduce RabbitMQ when cross-language integration (AMQP 0-9-1), broker-side topic fan-out, or disk-backed/Raft Quorum durability outweighs operational overhead. Subtle failure modes to guard first: (a) <code>amqplib</code>'s default unlimited <code>prefetch(0)</code> causing worker OOM and uneven load; (b) <code>consumer_timeout</code> (default 30 min) closing channels on long jobs; and (c) publisher/consumer connection sharing causing flow-control deadlock under memory alarms.</li>
      <li><em>Follow-up "Why?":</em> "When would neither BullMQ nor RabbitMQ fit, and you would look at Kafka instead?" → When you need an immutable, replayable event log retained for days/weeks so new consumer groups can re-read history or process very high-throughput event streams (preview of <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a>).</li>
      <li><em>Common mistake:</em> Claiming "RabbitMQ guarantees exactly-once delivery" or proposing RabbitMQ for a tiny single-VPS student project that already runs Redis.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Test AMQP topic wildcards &amp; Alternate Exchange:</strong> Open <code>chay/job-7-1-rabbitmq/01-mo-phong-amqp-routing.mjs</code>. Add a new queue <code>q-room-302</code> bound to <code>labflow.events</code> with pattern <code>booking.*.lab302</code>, and publish one more event <code>booking.updated.lab302</code>. Run <code>node chay/job-7-1-rabbitmq/01-mo-phong-amqp-routing.mjs</code> and verify which queues receive it (and confirm why <code>booking.created.urgent.lab405</code> does <em>not</em> match <code>booking.*.lab302</code>).</li>
  <li><strong>Experiment with <code>prefetch</code> &amp; <code>x-death</code> cutoff:</strong> Open <code>chay/job-7-1-rabbitmq/02-mo-phong-ack-prefetch-dlx.mjs</code>. Change Case A to also test <code>prefetch = 2</code> and compare total runtime and <code>peakUnacked</code> against <code>prefetch = 0</code> and <code>prefetch = 1</code>. Then in Case D, raise the poison cutoff from <code>rejectedCount &lt; 2</code> (3 total attempts) to <code>rejectedCount &lt; 3</code> (4 total attempts) and observe how the total attempts and the <code>count</code> values inside the two <code>x-death</code> entries change.</li>
  <li><strong>Compare against real BullMQ 5:</strong> Run <code>node chay/job-7-1-rabbitmq/03-doi-chieu-bullmq-vs-amqp.mjs</code> on your machine (requires local <code>redis-server</code> on PATH). Add a fourth job <code>BK-704</code> that fails transiently <em>twice</em> before succeeding on attempt 3 (and update <code>++settled === 3</code> to <code>4</code>), then confirm <code>completed=3 | failed=1</code> in the summary output.</li>
  <li><strong>Verify on real RabbitMQ in Docker (strongly recommended):</strong> Because Demos 1–2 simulate broker logic in pure Node.js, verify the real broker on your own machine: save the <code>docker-compose.yml</code> from Section 2, run <code>docker compose up -d rabbitmq</code>, open <code>http://127.0.0.1:15672</code>, confirm <code>/labflow-dev</code> exists and <code>docker compose exec rabbitmq rabbitmqctl list_users</code> does <em>not</em> list <code>guest</code>. Then run <code>publisher.ts</code> (or a 10-line <code>amqplib</code> script) to publish one unroutable message with <code>mandatory: true</code> and observe <code>basic.return</code> / <code>q-unroutable-audit</code>; finally, reject a test message on <code>q-email</code> → <code>q-email-retry-5s</code> and click <strong>Get Messages</strong> in the Management UI to inspect the live <code>x-death</code> header (<code>queue</code>, <code>reason</code>, <code>count</code>).</li>
</ol>
<p><strong>Done when:</strong> Demo 1 routes <code>booking.updated.lab302</code> to both <code>q-room-302</code> and <code>q-booking-all</code>; Demo 2 (after you raise the Case D retry threshold in step 2 from <code>rejectedCount &lt; 2</code> to <code>rejectedCount &lt; 3</code> — 4 total attempts instead of the default 3) prints <code>BK-POISON</code> reaching <code>q-email-dlq</code> on attempt 4 (<code>x-death=2 muc: rejected count=3, expired count=3</code>); Demo 3 exits cleanly with <code>completed=3 | failed=1</code> and zero leftover Redis processes; and (on a machine with Docker) you have inspected a real <code>x-death</code> header with <code>count</code> inside the RabbitMQ Management UI.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">AMQP 0-9-1</span><span class="v">Open binary messaging wire protocol implemented by RabbitMQ, allowing Node.js, Java, Python, and Go services to share one broker.</span></div>
  <div class="kv"><span class="k">Exchange &amp; Binding</span><span class="v">An Exchange receives published messages and routes them (without storing them) to Queues via Binding rules matching a <code>routingKey</code>.</span></div>
  <div class="kv"><span class="k">Alternate Exchange (AE)</span><span class="v">A fallback exchange attached to a primary exchange so messages matching zero bindings are captured instead of silently dropped.</span></div>
  <div class="kv"><span class="k">Connection vs Channel</span><span class="v">A heavy TCP socket shared per process vs lightweight virtual streams multiplexed inside that connection.</span></div>
  <div class="kv"><span class="k">Manual Ack / Nack</span><span class="v">Explicit consumer confirmation (<code>noAck: false</code>) telling the broker a message is finished (<code>ack</code>) or rejected/dead-lettered (<code>nack</code>).</span></div>
  <div class="kv"><span class="k">Prefetch (QoS)</span><span class="v">Maximum unacknowledged messages a broker may push to a consumer at once; <code>amqplib</code> defaults to <code>0</code> (unlimited — dangerous!).</span></div>
  <div class="kv"><span class="k">Publisher Confirms</span><span class="v">Asynchronous broker acknowledgement (<code>createConfirmChannel</code> + <code>waitForConfirms</code>) proving a message was accepted and persisted.</span></div>
  <div class="kv"><span class="k">Dead-Letter Exchange (DLX) &amp; <code>x-death</code></span><span class="v">Exchange receiving rejected/expired messages (without a DLX, <code>nack(requeue=false)</code> discards them); RabbitMQ aggregates counts per <code>(queue, reason)</code> in the <code>x-death</code> header.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>RabbitMQ is a standalone multi-language AMQP 0-9-1 message broker: producers publish to an <strong>Exchange</strong> with a <code>routingKey</code>, and <strong>Bindings</strong> (<code>direct</code>, <code>topic</code> with <code>*</code>/<code>#</code>, <code>fanout</code>) route copies into one or more <strong>Queues</strong>.</li>
  <li>Run RabbitMQ in Docker Compose with a persistent volume, <code>rabbitmq-diagnostics -q ping</code> healthcheck, dedicated per-environment <code>vhost</code>, and localhost-only port bindings so port <code>15672</code> is never exposed to the public Internet.</li>
  <li>Never trust <code>ch.publish() === true</code> alone — guard against silent drops and crashes with <code>createConfirmChannel()</code> + <code>waitForConfirms()</code>, <code>durable: true</code> + <code>persistent: true</code>, and an Alternate Exchange or <code>mandatory: true</code>.</li>
  <li>Always consume with <code>{ noAck: false }</code> and an explicit <code>channel.prefetch(n)</code> (never leave <code>amqplib</code>'s default <code>0</code>); build non-blocking delayed retries with dedicated per-tier TTL wait-queues + DLX + <code>x-death</code> cutoff, and keep consumer handlers idempotent for <code>redelivered=true</code>.</li>
  <li>Keep <strong>BullMQ 5 on Redis</strong> for Node-only apps needing built-in retries, scheduling, and minimal VPS overhead; reach for <strong>RabbitMQ</strong> when polyglot integration, broker-side topic routing, or Raft Quorum Queue durability justify running a dedicated broker.</li>
  <li>In <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Lesson 7.2</a>, we step into managed cloud queues (AWS SQS: visibility timeout, FIFO, and managed DLQs) — no broker server to patch at all.</li>
</ul>

<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">RabbitMQ Official Documentation</span><span class="lc-sub">Authoritative reference for AMQP 0-9-1 exchanges, Quorum Queues, Consumer Acknowledgements, Dead-Letter Exchanges, and Publisher Confirms.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐂</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for BullMQ 5 queues, workers, exponential backoff, UnrecoverableError, and Redis configuration to compare side-by-side with RabbitMQ.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency (2017)</span><span class="lc-sub">Why at-least-once redelivery (such as RabbitMQ's redelivered=true after a crash) makes idempotency keys non-negotiable.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem of Database Outage of January 31 (Feb 2017)</span><span class="lc-sub">Real-world lesson on why silent background failures and unmonitored dead-letter/alert pipelines turn small glitches into major outages.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.1 · Các hệ thống hàng đợi khác</span>
<h2>RabbitMQ dưới góc nhìn lập trình viên Node.js: exchange, định tuyến và ack thủ công</h2>
<p class="lead">Suốt Chương 1 đến Chương 6, bạn đã dựng mọi luồng việc nền trên BullMQ và Redis. Chừng đó là đủ cho phần lớn ứng dụng thuần Node.js, nhưng sớm muộn khi đi thực tập OJT hoặc mở rộng LabFlow, bạn sẽ gặp tình huống API Node.js phải phát sự kiện cho dịch vụ thanh toán viết bằng Spring Boot và cổng IoT viết bằng Python, hoặc cần định tuyến một sự kiện sang nhiều hàng đợi linh hoạt mà không nối cứng tên hàng trong mã producer. Bài này giúp bạn làm chủ <strong>RabbitMQ</strong> trọn vẹn từ góc nhìn Node.js: chạy an toàn trong Docker Compose, hiểu thấu định tuyến AMQP 0-9-1 (<code>direct</code>, <code>topic</code>, <code>fanout</code>, <code>mandatory</code>, Alternate Exchange), làm chủ <code>ack</code>/<code>nack</code>/<code>prefetch</code> và thử lại trễ không chặn worker, rồi đối chiếu thẳng với BullMQ 5.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 (Hàng đợi tin nhắn với RabbitMQ)</a>: khái niệm cơ bản về AMQP trong Java/Spring AMQP, cấu hình retry phía listener của Boot 4 và phòng lỗi giải tuần tự hoá Java. Bài này không lặp lại bean Spring hay lỗi riêng của Java — mà đi sâu vào <strong>RabbitMQ từ Node.js (<code>amqplib</code>)</strong>: cấu hình Docker Compose chặt chẽ, ghép kênh Connection/Channel, bẫy tin đi lạc rơi âm thầm (<code>mandatory</code> và Alternate Exchange), bẫy prefetch mặc định không giới hạn, vòng lặp thử lại trễ bằng Wait-Queue TTL + DLX, <code>consumer_timeout</code>, và so sánh chạy thật với BullMQ 5.</p></div>

<h3>1. Vì sao cần biết RabbitMQ khi đã rành BullMQ?</h3>
<p>Trước khi gõ cấu hình, hãy tách bạch ranh giới kiến trúc giữa hai công cụ. <strong>BullMQ</strong> là một <em>thư viện hàng đợi job (job-queue library)</em> chạy trên Redis (kho cấu trúc dữ liệu trong RAM): mã client BullMQ tự gửi script Lua xuống Redis để tạo hàng đợi, khoá, hẹn giờ và thử lại. Còn <strong>RabbitMQ</strong> — ra đời năm 2007 trên nền Erlang/OTP, cài đặt giao thức mở <strong>AMQP 0-9-1</strong> (Advanced Message Queuing Protocol — giao thức hàng đợi tin nhắn khởi nguồn ở JPMorgan Chase khoảng năm 2003) — là một <em>bộ môi giới tin nhắn (message broker)</em> độc lập. Mọi ngôn ngữ có client AMQP (Node.js, Java/Spring Boot, Python, Go, C#) đều nói chung một giao thức nhị phân thẳng với broker; chính broker đứng ra đảm nhiệm định tuyến, xác nhận giao nhận, điều tiết lưu lượng và chuyển thư chết.</p>

<p>Để hình dung AMQP 0-9-1 mà không bị ngợp bởi thuật ngữ, hãy liên tưởng đến một <strong>trạm trung chuyển kho hàng thương mại điện tử</strong> (băng chuyền phân loại kiện hàng):</p>
<ul>
  <li><strong>Producer (bên gửi — bàn đóng gói):</strong> Dán mã vạch tuyến lên kiện hàng (<code>routingKey</code> — khoá định tuyến) rồi đặt lên băng chuyền. Nhân viên đóng gói không hề chạy đi tìm từng xe tải.</li>
  <li><strong>Exchange (bộ định tuyến — băng chuyền phân loại):</strong> Đọc mã vạch rồi gạt kiện hàng vào các máng trượt khớp luật. <em>Luật sống còn:</em> băng chuyền <strong>không chứa hàng</strong> — nếu mã vạch không khớp máng nào, kiện hàng rơi khỏi băng chuyền!</li>
  <li><strong>Binding (quy tắc gắn kết — cảm biến gạt hướng):</strong> Luật nối giữa băng chuyền và lồng chứa hàng (ví dụ: "mọi kiện có mã bắt đầu bằng <code>booking.created.</code> thì gạt vào lồng Email").</li>
  <li><strong>Queue (hàng đợi — lồng chứa từng tuyến):</strong> Nơi kiện hàng nằm chờ an toàn cho tới khi có xe tới lấy.</li>
  <li><strong>Consumer (bên tiêu thụ — tài xế xe giao hàng):</strong> Lấy kiện từ lồng. <strong>Prefetch (QoS — hạn mức nhận trước)</strong> là sức chở tối đa của xe (mỗi lúc chỉ được ôm tối đa N kiện chưa ký giao). <strong>Ack (xác nhận hoàn tất)</strong> là biên nhận khách đã ký; <strong>Nack (từ chối/báo lỗi)</strong> là báo giao hỏng để trả về lồng hoặc đẩy sang kho xử lý sự cố (<strong>Dead-Letter Exchange — bộ định tuyến thư chết</strong>).</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Producer (Bên phát)</span><span class="lz-v">API Node.js hoặc Outbox Relay gửi payload JSON kèm <code>routingKey</code> vào một <strong>Exchange</strong> có tên (không bao giờ ghi thẳng vào hàng đợi).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Connection &amp; Channel</span><span class="lz-v">Một <strong>Connection</strong> (kết nối TCP) sống lâu cho mỗi tiến trình Node, ghép nhiều <strong>Channel</strong> (kênh ảo nhẹ) bên trong — tách riêng kênh gửi và kênh nhận.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Exchange + Bindings</span><span class="lz-v">Broker đối chiếu quy tắc định tuyến (<code>direct</code>, <code>topic</code>, <code>fanout</code>, <code>headers</code>) rồi nhân bản tham chiếu vào 0, 1 hoặc nhiều hàng đợi khớp luật.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Queue (Durable / Quorum)</span><span class="lz-v">Lưu tin cho tới khi được xác nhận. Hàng <code>durable</code> (bền vững) + tin <code>persistent</code> (ghi đĩa, delivery mode 2) sống sót khi khởi động lại broker; Quorum Queue nhân bản qua thuật toán Raft giữa nhiều nút cụm.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Consumer + QoS + Ack</span><span class="lz-v">Broker đẩy tối đa <code>prefetch</code> tin chưa xác nhận tới từng worker Node. Tin nằm ở trạng thái <code>unacked</code> (chưa xác nhận) cho tới khi gọi <code>channel.ack(msg)</code> hoặc <code>channel.nack(msg)</code>.</span></div>
</div>

<h3>2. Chạy RabbitMQ trong Docker Compose (chuẩn cho máy học và VPS)</h3>
<p>Trên máy học (macOS/Linux/Windows có Docker Desktop), cách gọn sạch nhất là chạy dịch vụ RabbitMQ bằng ảnh chính thức <code>rabbitmq:4-management-alpine</code>. Hậu tố <code>-management</code> đóng gói sẵn giao diện web quản trị ở cổng <code>15672</code> bên cạnh cổng giao thức AMQP <code>5672</code>. Nếu cần ôn lại cấu trúc tệp Compose, thứ tự khởi động hay kiểm tra sức khoẻ container, bạn có thể xem thêm <a href="/courses/docker/learn?lessonSlug=dk-9-1-file-dau-tien">Docker 9.1</a>, <a href="/courses/docker/learn?lessonSlug=dk-9-3-thu-tu-khoi-dong">Docker 9.3</a> và <a href="/courses/docker/learn?lessonSlug=dk-2-5-gioi-han-restart">Docker 2.5</a>.</p>

<p><em>(Đoạn cấu hình Docker Compose này không chạy trên máy soạn vì máy soạn không cài Docker; hành vi định tuyến, ack/nack và prefetch tương đương đã được chạy thật ở Demo 1 và Demo 2 ngay bên dưới.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml — RabbitMQ 4 + Management UI cho LabFlow (máy học / VPS)</span>
services:
  rabbitmq:
    image: rabbitmq:4-management-alpine
    container_name: labflow-rabbitmq
    restart: unless-stopped
    ports:
      <span class="tok-comment"># Chỉ gắn vào 127.0.0.1! Tuyệt đối không mở 5672 hay 15672 ra 0.0.0.0 trên VPS công cộng.</span>
      - "127.0.0.1:5672:5672"
      - "127.0.0.1:15672:15672"
    environment:
      RABBITMQ_DEFAULT_USER: labflow_app
      RABBITMQ_DEFAULT_PASS: &#36;{RABBITMQ_PASS:?set RABBITMQ_PASS in .env}
      RABBITMQ_DEFAULT_VHOST: /labflow-dev
    volumes:
      - rabbitmq_data:/var/lib/rabbitmq
    healthcheck:
      test: ["CMD", "rabbitmq-diagnostics", "-q", "ping"]
      interval: 10s
      timeout: 5s
      retries: 5
      start_period: 15s

  worker-email:
    build: ./worker-email
    depends_on:
      rabbitmq:
        condition: service_healthy
    environment:
      AMQP_URL: amqp://labflow_app:&#36;{RABBITMQ_PASS}@rabbitmq:5672/%2Flabflow-dev

volumes:
  rabbitmq_data:</code></pre>

<p>Hãy để ý bốn chi tiết sống còn đã được đặt sẵn trong 25 dòng trên:</p>
<ol>
  <li><strong>Tài khoản riêng &amp; <code>vhost</code> (virtual host — máy chủ ảo logic) riêng:</strong> Đặt <code>RABBITMQ_DEFAULT_USER</code> sẽ thay thế tài khoản mặc định <code>guest</code>, còn <code>/labflow-dev</code> cô lập toàn bộ exchange và queue của môi trường dev khỏi staging/production (chú ý mã hoá URL: <code>/labflow-dev</code> viết thành <code>%2Flabflow-dev</code> trong chuỗi <code>AMQP_URL</code>!).</li>
  <li><strong>Volume có tên <code>/var/lib/rabbitmq</code>:</strong> Thiếu volume bền, mỗi lần dựng lại container là mất sạch hàng đợi và tin chưa kịp xử lý.</li>
  <li><strong><code>healthcheck</code> + <code>condition: service_healthy</code>:</strong> RabbitMQ cần vài giây để khởi động máy ảo Erlang trước khi mở cổng <code>5672</code>. Lệnh <code>rabbitmq-diagnostics -q ping</code> bảo đảm worker Node.js chỉ khởi chạy khi broker thật sự sẵn sàng.</li>
  <li><strong>Gắn cổng chỉ vào <code>127.0.0.1:</code>:</strong> Trên VPS như <code>cuongthai.com</code>, các container nói chuyện qua mạng nội bộ Docker (<code>rabbitmq:5672</code>), còn khi cần xem giao diện quản trị bạn mở đường hầm SSH (<code>ssh -L 15672:127.0.0.1:15672 user@vps</code>) chứ không mở cổng <code>15672</code> ra Internet.</li>
</ol>

<p>Khi chạy trên máy bạn, có thể soi trực tiếp số tin chờ, tin chưa ack và danh sách exchange ngay từ terminal (lệnh minh hoạ — cần Docker):</p>

<pre><code class="language-bash"><span class="tok-comment"># Khởi động broker và xem trạng thái healthcheck</span>
docker compose up -d rabbitmq
docker compose ps

<span class="tok-comment"># Soi hàng đợi trong virtual host /labflow-dev</span>
docker compose exec rabbitmq rabbitmqctl list_queues -p /labflow-dev name type messages_ready messages_unacknowledged consumers
docker compose exec rabbitmq rabbitmqctl list_exchanges -p /labflow-dev name type</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thiếu <code>healthcheck</code> làm worker sập lặp khi khởi động, còn mở cổng trần làm lộ cổng 15672 ra Internet.</strong> Trên máy chủ Linux chạy Docker, viết <code>ports: ["15672:15672"]</code> tạo luật iptables có thể đi vòng qua tường lửa <code>ufw</code> mặc định và phơi thẳng bảng điều khiển RabbitMQ ra toàn thế giới. Luôn gắn tiền tố <code>127.0.0.1:</code> (hoặc bỏ hẳn mục <code>ports:</code> trên production để chỉ các container trong cùng mạng Compose gọi được cổng <code>5672</code>).</p></div>

<h3>3. Connection, Channel và Định tuyến (Routing): Direct, Topic, Fanout &amp; tin đi lạc</h3>
<p>Trước khi định tuyến tin, hãy thuộc nằm lòng một quy tắc AMQP cứu ứng dụng Node.js khỏi sập khi đông tải: <strong>mở ĐÚNG MỘT kết nối TCP (Connection) cho mỗi tiến trình Node, và ghép kênh (multiplex) qua nhiều Channel nhẹ.</strong> Mở kết nối TCP AMQP mới ngay trong hàm xử lý route Express sẽ kéo theo bắt tay TCP, bắt tay TLS và xác thực AMQP ở từng request HTTP — vừa chậm hàng chục mili-giây vừa cạn sạch socket của hệ điều hành. Cách đúng là dựng kết nối dùng chung lúc khởi động ứng dụng rồi tạo các Channel riêng (ví dụ: một ConfirmChannel để phát tin và các Channel riêng để nhận tin).</p>

<p>Giờ xem cách RabbitMQ định tuyến. Khác với BullMQ nơi bạn gọi thẳng <code>emailQueue.add(...)</code> vào một hàng đợi cụ thể, producer AMQP <strong>không hề</strong> giữ danh sách hàng đợi đích. Nó chỉ phát tin vào một <strong>Exchange</strong> kèm <code>routingKey</code>, rồi broker tự đối chiếu các <strong>Binding</strong> theo loại exchange:</p>

<table>
  <thead>
    <tr>
      <th>Loại Exchange</th>
      <th>Cách đối chiếu Binding</th>
      <th>Khi nào dùng trong LabFlow / thực tế</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>direct</code> (trực tiếp)</strong></td>
      <td>Khớp chuỗi chính xác: <code>bindingKey === routingKey</code>.</td>
      <td>Tác vụ lệnh 1-1 và Dead-Letter Exchange (vd: <code>report.pdf</code> → <code>q-pdf-export</code>).</td>
    </tr>
    <tr>
      <td><strong><code>topic</code> (chủ đề)</strong></td>
      <td>Khớp mẫu phân tách bằng dấu chấm: <code>*</code> khớp <strong>đúng 1 từ</strong>; <code>#</code> khớp <strong>0 hoặc nhiều từ</strong>.</td>
      <td>Trục sự kiện nghiệp vụ cần đăng ký linh hoạt (vd: <code>booking.created.*</code>, <code>booking.*.urgent.*</code>, <code>booking.#</code>, <code>iot.sensor.#</code>).</td>
    </tr>
    <tr>
      <td><strong><code>fanout</code> (toả ra)</strong></td>
      <td>Bỏ qua hoàn toàn <code>routingKey</code> — nhân bản một bản sao tới <em>mọi</em> hàng đợi đang gắn vào nó.</td>
      <td>Phát thanh vô điều kiện (vd: xoá cache cục bộ trên mọi replica, hoặc làm Alternate Exchange hứng toàn bộ tin đi lạc).</td>
    </tr>
    <tr>
      <td><strong><code>headers</code> (tiêu đề)</strong></td>
      <td>So khớp cặp khoá-giá trị trong header tin (<code>x-match: all | any</code>) thay vì <code>routingKey</code>.</td>
      <td>Ít gặp hơn; hữu ích khi điều kiện định tuyến dựa trên nhiều thuộc tính độc lập (định dạng + khu vực) khó ghép thành một chuỗi dấu chấm.</td>
    </tr>
    <tr>
      <td><strong>Mặc định (<code>""</code>)</strong></td>
      <td>Exchange <code>direct</code> không tên có sẵn; mọi hàng đợi đều tự gắn với <code>bindingKey === tên hàng đợi</code>.</td>
      <td>Thử nhanh hoặc kênh reply trực tiếp; tránh dùng cho sự kiện nghiệp vụ vì nó nối cứng producer vào tên hàng đợi.</td>
    </tr>
  </tbody>
</table>

<p>Hãy lần theo đường đi của một sự kiện LabFlow qua exchange <code>topic</code> (<code>labflow.events</code>) có gắn lưới an toàn <strong>Alternate Exchange</strong> (<code>labflow.unroutable</code> — exchange dự phòng hứng tin đi lạc):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Phát tin</span><span class="lz-t">API gửi sự kiện kèm routing key</span><span class="lz-d">Producer gọi <code>publish('labflow.events', 'booking.created.urgent.lab405', payload)</code> mà không cần biết có bao nhiêu hàng đợi đang nghe.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · So khớp</span><span class="lz-t">Broker đối chiếu mẫu topic</span><span class="lz-d"><code>booking.created.*</code> KHÔNG khớp (4 từ so với 3 từ). Cả <code>booking.*.urgent.*</code> (<code>q-urgent</code>) lẫn <code>booking.#</code> (<code>q-booking-all</code>) đều khớp!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Toả ra</span><span class="lz-t">Mỗi hàng đợi nhận bản riêng</span><span class="lz-d">Mỗi hàng khớp luật nhận một bản sao độc lập, có worker, prefetch, chính sách retry và DLQ riêng — một dịch vụ chậm không làm kẹt dịch vụ kia.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Lưới hứng</span><span class="lz-t">Không khớp? Alternate Exchange!</span><span class="lz-d">Nếu một sự kiện lạ (<code>billing.invoice.paid</code>) không khớp binding nào, <code>labflow.events</code> chuyển nó sang <code>labflow.unroutable</code> (<code>fanout</code>) → <code>q-unroutable-audit</code> thay vì thả rơi mất tăm.</span></div>
</div>

<p><strong>Chạy thử từng bước — Demo 1 (chạy đúng luật định tuyến AMQP 0-9-1 bằng Node.js thuần):</strong> Thay vì học thuộc lý thuyết suông, tệp <code>chay/job-7-1-rabbitmq/01-mo-phong-amqp-routing.mjs</code> tự cài đúng bộ định tuyến <code>direct</code>, <code>fanout</code>, <code>topic</code> (<code>*</code> / <code>#</code>), <code>mandatory</code> và <code>alternate-exchange</code> trong ~80 dòng Node.js rồi bắn thử 6 sự kiện LabFlow cùng 3 lệnh direct:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/job-7-1-rabbitmq/01-mo-phong-amqp-routing.mjs</span>
<span class="tok-comment">// Bộ khớp topic chuẩn AMQP 0-9-1: '*' = đúng 1 từ, '#' = 0 hoặc nhiều từ</span>
function matchTopic(pattern, routingKey) {
  const p = pattern === '' ? [] : pattern.split('.');
  const k = routingKey === '' ? [] : routingKey.split('.');
  const memo = new Map();
  function dfs(i, j) {
    const key = &#96;&#36;{i}:&#36;{j}&#96;;
    if (memo.has(key)) return memo.get(key);
    let ok = false;
    if (i === p.length &amp;&amp; j === k.length) ok = true;
    else if (i &lt; p.length &amp;&amp; p[i] === '#') ok = dfs(i + 1, j) || (j &lt; k.length &amp;&amp; dfs(i, j + 1));
    else if (i &lt; p.length &amp;&amp; j &lt; k.length &amp;&amp; (p[i] === '*' || p[i] === k[j])) ok = dfs(i + 1, j + 1);
    memo.set(key, ok);
    return ok;
  }
  return dfs(0, 0);
}

<span class="tok-comment">// Các binding LabFlow trên topic exchange 'labflow.events' (có Alternate Exchange 'labflow.unroutable')</span>
router.bindQueue('q-email',       'labflow.events', 'booking.created.*');
router.bindQueue('q-urgent',      'labflow.events', 'booking.*.urgent.*');
router.bindQueue('q-booking-all', 'labflow.events', 'booking.#');
router.bindQueue('q-iot',         'labflow.events', 'iot.sensor.#');</code></pre>

<pre><code class="language-bash">node chay/job-7-1-rabbitmq/01-mo-phong-amqp-routing.mjs</code></pre>

<div class="out">=== PHAN A: TOPIC EXCHANGE (labflow.events) + WILDCARD * VA # ===
routingKey=booking.created.lab302         -&gt; [q-email, q-booking-all] (via labflow.events)
routingKey=booking.created                -&gt; [q-booking-all] (via labflow.events)
routingKey=booking.created.urgent.lab405  -&gt; [q-urgent, q-booking-all] (via labflow.events)
routingKey=booking.cancelled.lab302       -&gt; [q-booking-all] (via labflow.events)
routingKey=iot.sensor.temp.high           -&gt; [q-iot] (via labflow.events)
routingKey=billing.invoice.paid           -&gt; [q-unroutable-audit] (via AE:labflow.unroutable)

=== PHAN B: DIRECT EXCHANGE (labflow.tasks) — MANDATORY VS DROP AM THAM ===
direct report.pdf  (mandatory=true)  -&gt; [q-pdf-export] (via labflow.tasks)
direct report.xlsx (mandatory=false) -&gt; [NONE] (via DROPPED_SILENTLY)
direct report.xlsx (mandatory=true)  -&gt; [NONE] (via RETURNED(NO_ROUTE))

=== TONG KET SO TIN TRONG TUNG HANG DOI ===
q-unroutable-audit  : 1 tin -&gt; billing.invoice.paid
q-email             : 1 tin -&gt; booking.created.lab302
q-urgent            : 1 tin -&gt; booking.created.urgent.lab405
q-booking-all       : 4 tin -&gt; booking.created.lab302, booking.created, booking.created.urgent.lab405, booking.cancelled.lab302
q-iot               : 1 tin -&gt; iot.sensor.temp.high
q-pdf-export        : 1 tin -&gt; report.pdf
Tin bi broker tra nguoc (basic.return): 1 -&gt; report.xlsx:NO_ROUTE</div>

<p><em>(Output tất định đo trên máy soạn: macOS arm64, Node v26.8.1 — máy bạn chạy Node 22+ sẽ ra kết quả giống hệt.)</em></p>

<p>Đọc kỹ ba dòng trong output trên — đây là ba chỗ người mới làm RabbitMQ hay vấp nhất:</p>
<ol>
  <li><strong><code>booking.created</code> trượt khỏi <code>q-email</code> (<code>booking.created.*</code>):</strong> Vì <code>*</code> bắt buộc khớp <em>đúng một</em> từ phân tách bằng dấu chấm, nên khoá 2 từ không thể khớp mẫu 3 từ — chỉ <code>booking.#</code> hứng được nó.</li>
  <li><strong><code>billing.invoice.paid</code> được <code>AE:labflow.unroutable</code> cứu sống:</strong> Đội thanh toán phát sự kiện mới trước khi kịp gắn hàng đợi tiêu thụ; Alternate Exchange đã hứng gọn nó vào <code>q-unroutable-audit</code> để kiểm tra thay vì đánh rơi.</li>
  <li><strong><code>report.xlsx</code> với <code>mandatory=false</code> rơi vào <code>DROPPED_SILENTLY</code>:</strong> Trên <code>labflow.tasks</code> (không có Alternate Exchange), chỉ một lỗi gõ nhầm <code>report.xlsx</code> thay vì <code>report.pdf</code> khi quên <code>mandatory: true</code> là lệnh biến mất không báo một lỗi nào!</li>
</ol>

<p>Đây là mã publisher thật tương ứng bằng thư viện <strong><code>amqplib</code></strong> trong TypeScript (đoạn này không chạy trong bài — cần Docker chạy RabbitMQ + <code>npm i amqplib @types/amqplib</code>; hành vi định tuyến, <code>mandatory</code> và Alternate Exchange tương đương đã chạy ở Demo 1 phía trên; lưu ý Node 22.18+ / 23.6+ chạy thẳng tệp <code>.ts</code>, còn bản Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// publisher.ts (minh hoạ — cần Docker RabbitMQ + npm i amqplib)</span>
import amqp from 'amqplib';
import crypto from 'node:crypto';

export async function createLabFlowPublisher(amqpUrl: string) {
  const conn = await amqp.connect(amqpUrl);
  <span class="tok-comment">// ConfirmChannel đợi broker xác nhận đã nhận/lưu đĩa thay vì bắn rồi quên</span>
  const ch = await conn.createConfirmChannel();

  <span class="tok-comment">// 1. Alternate Exchange hứng mọi sự kiện không khớp binding</span>
  await ch.assertExchange('labflow.unroutable', 'fanout', { durable: true });
  await ch.assertQueue('q-unroutable-audit', { durable: true });
  await ch.bindQueue('q-unroutable-audit', 'labflow.unroutable', '');

  <span class="tok-comment">// 2. Topic exchange chính nối tới Alternate Exchange</span>
  await ch.assertExchange('labflow.events', 'topic', {
    durable: true,
    alternateExchange: 'labflow.unroutable',
  });

  <span class="tok-comment">// Bắt basic.return nếu gửi mandatory: true vào exchange không có AE</span>
  ch.on('return', (msg) =&gt; {
    console.error('[AMQP RETURN] Tin khong dinh tuyen duoc:', msg.fields.routingKey, msg.properties.messageId);
  });

  async function publishEvent(routingKey: string, data: Record&lt;string, unknown&gt;) {
    const body = Buffer.from(JSON.stringify(data));
    const messageId = crypto.randomUUID();
    const ok = ch.publish('labflow.events', routingKey, body, {
      persistent: true,               <span class="tok-comment">// deliveryMode = 2 (sống sót qua lần khởi động lại trong hàng durable)</span>
      mandatory: true,                <span class="tok-comment">// phát sự kiện 'return' nếu không khớp binding và không có AE</span>
      contentType: 'application/json',
      messageId,                      <span class="tok-comment">// khoá chống trùng (idempotency key) cho consumer phía sau</span>
      timestamp: Math.floor(Date.now() / 1000),
    });
    if (!ok) {
      <span class="tok-comment">// Backpressure (điều tiết ngược): đợi bộ đệm ghi TCP xả bớt rồi mới gửi tiếp</span>
      await new Promise&lt;void&gt;((resolve) =&gt; ch.once('drain', resolve));
    }
    await ch.waitForConfirms();       <span class="tok-comment">// Bảo đảm RabbitMQ thật sự đã nhận &amp; xác nhận tin</span>
    return messageId;
  }

  return { publishEvent, close: async () =&gt; { await ch.close(); await conn.close(); } };
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng <code>ch.publish() === true</code> nghĩa là "tin đã giao an toàn".</strong> Trong <code>amqplib</code>, <code>ch.publish()</code> là hàm đồng bộ và giá trị boolean nó trả về <em>chỉ</em> cho biết bộ đệm ghi TCP trên máy Node còn chỗ trống (giống hệt <code>stream.write()</code>). Nó <strong>không</strong> xác nhận broker đã nhận khung dữ liệu, không xác nhận có hàng đợi nào khớp <code>routingKey</code>, và không xác nhận tin đã xuống đĩa. Với sự kiện nghiệp vụ (đặt phòng, hoá đơn, Outbox Relay), luôn dùng <code>createConfirmChannel()</code> + <code>await ch.waitForConfirms()</code>, kết hợp hàng <code>durable: true</code> với tin <code>persistent: true</code>, và đặt lưới hứng bằng Alternate Exchange hoặc <code>mandatory: true</code>.</p></div>

<h3>4. Ack, Nack, Prefetch và Thử lại trễ (Delayed Retry) bằng Wait-Queue TTL + DLX trong Node.js</h3>
<p>Định tuyến chỉ mới đưa được tin vào hàng; còn <strong>cơ chế xác nhận (acknowledgement) và hạn mức nhận trước (prefetch / QoS)</strong> mới quyết định tin có sống sót qua lần worker sập hay không, việc có chia đều giữa nhiều worker hay không, và hệ thống có sống khoẻ khi SMTP hay API đối tác chập chờn hay không.</p>

<p>Trong <code>amqplib</code>, có bốn cơ chế quyết định độ bền production:</p>
<ul>
  <li><strong>Luôn truyền <code>{ noAck: false }</code> (và nắm rõ ngữ nghĩa giao nhận):</strong> Nếu đặt <code>noAck: true</code> (tự động xác nhận), RabbitMQ xoá tin ngay khi đẩy ra socket TCP — worker sập sau 2 ms là mất tin vĩnh viễn (<strong>at-most-once</strong> — tối đa một lần). Với <code>noAck: false</code> (ack thủ công), tin nằm ở trạng thái <code>unacked</code> cho tới khi mã của bạn gọi <code>channel.ack(msg)</code> hoặc <code>channel.nack(msg, false, requeue)</code>, tạo ra ngữ nghĩa <strong>at-least-once</strong> (ít nhất một lần): sập worker không làm mất tin, nhưng nếu worker ghi xong Postgres rồi sập trước khi <code>ack</code> tới broker thì tin sẽ bị giao lại (<code>redelivered=true</code>), nên handler bắt buộc phải idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>). <strong>RabbitMQ không cung cấp exactly-once (đúng một lần)</strong> vì không thể gộp việc thực thi tác vụ ngoài (ghi CSDL/gửi email) với gói <code>ack</code> qua mạng thành một thao tác nguyên tử duy nhất (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Bài 3.1</a>).</li>
  <li><strong>Luôn gọi tường minh <code>await channel.prefetch(n)</code>:</strong> Khác với Spring AMQP (mặc định 250), <code>amqplib</code> mặc định là <strong><code>0</code> (không giới hạn!)</strong>. Nếu có 50.000 tin tồn trong <code>q-resize</code> lúc <code>worker-A</code> khởi động sớm hơn <code>worker-B</code> một giây, RabbitMQ đẩy <em>cả 50.000</em> tin chưa ack vào thẳng bộ nhớ V8 của <code>worker-A</code> — khiến <code>worker-B</code> ngồi không còn <code>worker-A</code> dễ chết vì tràn RAM (Out-Of-Memory). Kinh nghiệm: đặt <code>prefetch(1)</code>–<code>prefetch(5)</code> cho việc nặng CPU/I/O (resize ảnh, xuất PDF, gửi mail chậm) và <code>prefetch(10)</code>–<code>prefetch(50)</code> cho việc I/O rất nhanh.</li>
  <li><strong><code>nack(msg, false, false)</code> vs <code>nack(msg, false, true)</code>:</strong> Tham số thứ hai là <code>allUpTo</code> (nack gộp mọi tin trước đó — gần như luôn để <code>false</code> để không lỡ đánh hỏng các tin song song khác!). Tham số thứ ba là <code>requeue</code> (trả lại đầu hàng). Gọi <code>nack(msg, false, true)</code> cho tin lỗi định dạng tạo vòng lặp giao lại vô tận đốt cháy CPU; còn <code>nack(msg, false, false)</code> (hoặc <code>reject(msg, false)</code>) đẩy tin sang <strong>Dead-Letter Exchange (DLX — exchange thư chết)</strong> của hàng đợi — <em>chỉ khi</em> hàng đợi đã khai báo <code>x-dead-letter-exchange</code>; <strong>không có DLX thì tin bị bỏ (xoá mất)</strong>, không đi đâu cả! Vì vậy luôn phải gắn DLX cho hàng đợi trước khi dùng <code>nack(msg, false, false)</code>.</li>
  <li><strong>Ngưỡng <code>consumer_timeout</code> (hết hạn chờ ack của consumer):</strong> RabbitMQ hiện đại (từ 3.8.15 và 4.x) áp sẵn ngưỡng chờ ack mặc định 30 phút. Nếu một job Node.js ôm tin lâu hơn <code>consumer_timeout</code> mà không ack, RabbitMQ tự đóng channel với lỗi <code>406 PRECONDITION_FAILED</code> và giao lại tin cho worker khác — tương đồng về tư tưởng với cơ chế hết khoá <code>lockDuration</code> / phát hiện treo ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a> và huỷ job quá giờ ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Bài 2.4</a>.</li>
</ul>

<p><strong>Làm sao thử lại có độ trễ (delayed retry) trong RabbitMQ mà KHÔNG chặn tin tốt?</strong> RabbitMQ không có sẵn tuỳ chọn <code>backoff: { type: 'exponential', delay: 5000 }</code> như BullMQ. Nếu bạn gọi <code>await sleep(5000)</code> ngay trong consumer Node.js, nó chiếm mất một suất <code>prefetch</code> và bắt các tin tốt phía sau phải chờ. Mẫu chuẩn thực chiến trong AMQP là <strong>vòng lặp Wait-Queue (hàng chờ) có <code>x-message-ttl</code> + Dead-Letter Exchange</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Hàng chính</span><span class="lz-t"><code>q-email</code> giao tin cho worker</span><span class="lz-d">Gắn sẵn <code>x-dead-letter-exchange: labflow.retry.dx</code>. Gặp lỗi SMTP tạm thời, worker gọi <code>nack(msg, false, false)</code> — nhả suất prefetch ngay lập tức cho tin tốt kế tiếp.</span></div>
  <div class="lz-step"><span class="lz-k">2. Hàng chờ (TTL)</span><span class="lz-t"><code>q-email-retry-wait</code> giữ hộ</span><span class="lz-d"><strong>Không có consumer nào đọc</strong>, đặt <code>x-message-ttl: 5000</code> (5 giây) và trỏ <code>x-dead-letter-exchange</code> ngược về <code>labflow.main.dx</code>. Tin nằm ngủ yên trong RabbitMQ.</span></div>
  <div class="lz-step"><span class="lz-k">3. Hết hạn TTL</span><span class="lz-t">Quay lại <code>q-email</code> kèm <code>x-death</code></span><span class="lz-d">Đủ 5 giây, RabbitMQ tự đẩy tin hết hạn về lại <code>q-email</code> và cập nhật header <code>x-death</code>, gộp theo từng cặp <code>(queue, reason)</code> bằng cách tăng trường <code>count</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4. Ngắt tin độc</span><span class="lz-t"><code>x-death</code> chạm trần → đẩy DLQ</span><span class="lz-d">Worker cộng trường <code>count</code> trong <code>x-death</code> (hoặc đọc <code>x-retry-count</code>). Hết lượt thử — hoặc gặp lỗi dữ liệu/JSON vĩnh viễn — thì đẩy sang <code>q-email-dlq</code> (đợi broker confirm) rồi mới gọi <code>ack(msg)</code>.</span></div>
</div>

<p><strong>Chạy thử từng bước — Demo 2 (đo thật bẫy prefetch=0, sập worker trước khi ack, vòng lặp poison pill và Wait-Queue TTL không chặn tin tốt):</strong> Chạy <code>chay/job-7-1-rabbitmq/02-mo-phong-ack-prefetch-dlx.mjs</code> (Node 22+, xong trong ~1 giây):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/job-7-1-rabbitmq/02-mo-phong-ack-prefetch-dlx.mjs</span>
<span class="tok-comment">// Cấu trúc Ca D: q-email --(nack false)--&gt; q-email-retry-wait (TTL 120ms) --(expired)--&gt; q-email</span>
broker.assertQueue('q-email-dlq');
broker.assertQueue('q-email', { deadLetterQueue: 'q-email-retry-wait' });
broker.assertQueue('q-email-retry-wait', { messageTtlMs: 120, deadLetterQueue: 'q-email' });

<span class="tok-comment">// Trong consumer: cộng trường count theo từng mục (queue, reason) trong x-death (đúng như RabbitMQ thật)</span>
const rejectedCount = msg.xDeath
  .filter((d) =&gt; d.reason === 'rejected' &amp;&amp; d.queue === 'q-email')
  .reduce((sum, d) =&gt; sum + d.count, 0);
if (rejectedCount &lt; 2) {
  ch.nack(msg, false); <span class="tok-comment">// requeue=false -&gt; sang wait-queue 120ms, không chặn BK-503</span>
} else {
  broker.enqueue('q-email-dlq', { ...msg.payload, failedReason: 'INVALID_RECIPIENT_DOMAIN' }, { xDeath: msg.xDeath });
  ch.ack(msg);
}</code></pre>

<pre><code class="language-bash">node chay/job-7-1-rabbitmq/02-mo-phong-ack-prefetch-dlx.mjs</code></pre>

<div class="out">=== CA A: PREFETCH=0 (MAC DINH amqplib) VS PREFETCH=1 (8 TIN SAN, MOI TIN 60ms) ===
prefetch=0 -&gt; tong 489ms | worker-A=8 tin (peakUnacked=8) | worker-B=0 tin (peakUnacked=0)
prefetch=1 -&gt; tong 245ms | worker-A=4 tin (peakUnacked=1) | worker-B=4 tin (peakUnacked=1)

=== CA B: CONSUMER SAP GIUA CHUNG TRUOC KHI ACK (REDELIVERED=TRUE) ===
[worker-1] nhan BK-501 (redelivered=false) -&gt; dang xu ly thi SAP...
[BROKER] phat hien worker-1 mat ket noi -&gt; tra 1 tin chua ack ve hang doi
[worker-2] nhan BK-501 (redelivered=true) -&gt; kiem tra idempotency va ACK

=== CA C: POISON PILL — NACK(requeue=true) LAP NGAY VS NACK(requeue=false) -&gt; DLQ ===
requeue=true: BAD-JSON-1 da bi giao lap 5 lan lien tiep (redelivered=true) -&gt; phai ngat tay de tranh treo CPU

=== CA D: DELAYED RETRY KHONG CHAN WORKER (WAIT QUEUE TTL 120ms + x-death -&gt; DLQ) ===
[+  0ms] [email-worker] BK-502 loi tam thoi SMTP (lan 1, x-death.rejected=0) -&gt; NACK(requeue=false) sang wait-queue 120ms
[+  0ms] [email-worker] xu ly BK-503 thanh cong ngay (khong bi BK-502 chan) -&gt; ACK
[+  0ms] [email-worker] BK-POISON loi (lan 1, x-death.rejected=0) -&gt; NACK(requeue=false) sang wait-queue 120ms
[+121ms] [email-worker] BK-502 thu lai lan 2 (x-death.rejected=1) thanh cong -&gt; ACK
[+121ms] [email-worker] BK-POISON loi (lan 2, x-death.rejected=1) -&gt; NACK(requeue=false) sang wait-queue 120ms
[+242ms] [email-worker] BK-POISON het luot thu (lan 3, x-death.rejected=2) -&gt; chuyen thu cong sang q-email-dlq + ACK
Ket qua q-email-dlq: 1 tin -&gt; BK-POISON(INVALID_RECIPIENT_DOMAIN, x-death=2 muc: rejected count=2, expired count=2)</div>

<p><em>(Một lần chạy thật đo trên máy soạn: macOS arm64, Node v26.8.1 — các mốc mili-giây như <code>489ms</code>, <code>245ms</code>, <code>+121ms</code>, <code>+242ms</code> trên máy bạn sẽ chênh nhẹ theo bộ định thời OS, nhưng tỉ lệ chia <code>8/0</code> so với <code>4/4</code>, đỉnh <code>peakUnacked</code>, cờ <code>redelivered=true</code> và kết quả DLQ luôn giữ nguyên.)</em></p>

<p>Nhìn kỹ từng con số vừa chạy ra:</p>
<ul>
  <li><strong>Ca A:</strong> Với <code>prefetch=0</code>, <code>worker-A</code> ôm trọn cả 8 việc đã xếp sẵn (<code>peakUnacked=8</code>) và mất <strong>489 ms</strong> trong khi <code>worker-B</code> ngồi chơi (<code>0</code> tin). Chỉ cần đặt <code>prefetch=1</code>, thời gian giảm đúng một nửa (<strong>245 ms</strong>), việc chia đều <strong>4 / 4</strong>, và mỗi worker chỉ giữ tối đa <code>1</code> tin trong RAM.</li>
  <li><strong>Ca B:</strong> Khi <code>worker-1</code> sập giữa chừng chưa kịp ack, broker lập tức trả <code>BK-501</code> về hàng và giao cho <code>worker-2</code> kèm cờ <code>redelivered=true</code> — không mất tin, nhưng nhắc thẳng bạn rằng <code>worker-2</code> bắt buộc phải idempotent (chạy lại an toàn — <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</li>
  <li><strong>Ca D:</strong> Tại <code>+0ms</code>, <code>BK-502</code> lỗi và lùi sang hàng chờ 120 ms, nên tin tốt <code>BK-503</code> chạy xong ngay lập tức ở <code>+0ms</code> mà không hề bị kẹt. Tới <code>+121ms</code>, <code>BK-502</code> thử lại thành công; còn <code>BK-POISON</code> chạm ngưỡng 3 lần ở <code>+242ms</code> và vào gọn <code>q-email-dlq</code> kèm header <code>x-death</code> đã gộp (<strong>2 mục: <code>rejected</code> <code>count=2</code>, <code>expired</code> <code>count=2</code></strong>).</li>
</ul>

<p><strong>Header <code>x-death</code> của RabbitMQ thật trông như thế nào?</strong> Thay vì nối thêm nhiều phần tử trùng nhau mỗi chặng, RabbitMQ gộp các lần dead-letter có cùng cặp <code>(queue, reason)</code> vào một đối tượng duy nhất và tăng trường <code>count</code>. Sau 2 vòng retry giữa <code>q-email</code> và <code>q-email-retry-5s</code>, <code>msg.properties.headers['x-death']</code> có <strong>2 mục</strong> (không phải 4) — đó là lý do consumer phải cộng <code>entry.count</code> chứ không được lấy <code>xDeath.length</code>:</p>

<pre><code class="language-json">[
  {
    "queue": "q-email",
    "reason": "rejected",
    "count": 2,
    "exchange": "labflow.main.dx",
    "routing-keys": ["email.send"]
  },
  {
    "queue": "q-email-retry-5s",
    "reason": "expired",
    "count": 2,
    "exchange": "labflow.retry.dx",
    "routing-keys": ["email.retry"],
    "original-expiration": "5000"
  }
]</code></pre>

<p>Dưới đây là mã consumer thật tương ứng bằng <code>amqplib</code> trong TypeScript, có bọc <code>JSON.parse</code> trong <code>try</code> riêng (JSON hỏng đi thẳng DLQ, không retry), dùng <code>ConfirmChannel</code> để đợi broker xác nhận đã ghi vào DLQ trước khi gọi <code>ack(msg)</code> (lưu ý: nếu DLX của hàng chính trỏ thẳng sang DLQ thay vì vòng Wait-Queue, bạn có thể bỏ <code>sendToQueue</code> và để <code>nack(msg, false, false)</code> tự đi qua DLX vào DLQ), cùng cơ chế tắt êm (graceful shutdown — đoạn này không chạy trong bài vì cần Docker RabbitMQ + <code>amqplib</code>; hành vi ack/nack/prefetch/TTL-DLX tương đương đã chạy ở Demo 2 phía trên):</p>

<pre><code class="language-typescript"><span class="tok-comment">// consumer.ts (minh hoạ — cần Docker RabbitMQ + npm i amqplib)</span>
import amqp, { type ConfirmChannel, type ConsumeMessage } from 'amqplib';

const MAX_RETRIES = 3;

function getRejectedCount(msg: ConsumeMessage): number {
  const xDeath = msg.properties.headers?.['x-death'];
  if (!Array.isArray(xDeath)) return 0;
  return xDeath
    .filter((entry) =&gt; entry?.reason === 'rejected' &amp;&amp; entry?.queue === 'q-email')
    .reduce((sum, entry) =&gt; sum + Number(entry?.count ?? 0), 0);
}

<span class="tok-comment">// Chờ broker xác nhận (confirm) đã lưu tin vào DLQ rồi mới ack tin gốc (tránh mất tin độc)</span>
async function sendToDlqAndAck(ch: ConfirmChannel, msg: ConsumeMessage, reason: string) {
  await new Promise&lt;void&gt;((resolve, reject) =&gt; {
    ch.sendToQueue(
      'q-email-dlq',
      msg.content,
      { persistent: true, headers: { ...msg.properties.headers, 'x-error': reason } },
      (err) =&gt; (err ? reject(err) : resolve()),
    );
  });
  ch.ack(msg);
}

export async function startEmailConsumer(amqpUrl: string) {
  const conn = await amqp.connect(amqpUrl);
  <span class="tok-comment">// Dùng ConfirmChannel để nhánh ghi DLQ thủ công luôn được broker xác nhận trước khi ch.ack(msg)</span>
  const ch = await conn.createConfirmChannel();
  await ch.prefetch(5); <span class="tok-comment">// TUYỆT ĐỐI không để mặc định 0!</span>

  <span class="tok-comment">// Chuỗi: q-email -&gt; labflow.retry.dx -&gt; q-email-retry-5s (TTL 5000ms) -&gt; labflow.main.dx -&gt; q-email</span>
  await ch.assertExchange('labflow.main.dx', 'direct', { durable: true });
  await ch.assertExchange('labflow.retry.dx', 'direct', { durable: true });
  await ch.assertQueue('q-email-dlq', { durable: true });

  await ch.assertQueue('q-email', {
    durable: true,
    arguments: {
      'x-queue-type': 'quorum',                     <span class="tok-comment">// Hàng nhân bản Raft khuyên dùng ở RabbitMQ 4</span>
      'x-dead-letter-exchange': 'labflow.retry.dx',
      'x-dead-letter-routing-key': 'email.retry',
    },
  });
  await ch.bindQueue('q-email', 'labflow.main.dx', 'email.send');

  await ch.assertQueue('q-email-retry-5s', {
    durable: true,
    arguments: {
      'x-message-ttl': 5000,                        <span class="tok-comment">// TTL theo cấp hàng đợi giúp tránh nghẽn đầu hàng</span>
      'x-dead-letter-exchange': 'labflow.main.dx',
      'x-dead-letter-routing-key': 'email.send',
    },
  });
  await ch.bindQueue('q-email-retry-5s', 'labflow.retry.dx', 'email.retry');

  let inFlight = 0;
  const { consumerTag } = await ch.consume('q-email', async (msg) =&gt; {
    if (!msg) return;
    inFlight++;
    try {
      <span class="tok-comment">// 1. Bọc JSON.parse trong try riêng để JSON hỏng (lỗi tất định) không bao giờ bị retry</span>
      let payload: { to?: unknown };
      try {
        payload = JSON.parse(msg.content.toString('utf8'));
      } catch {
        await sendToDlqAndAck(ch, msg, 'INVALID_JSON');
        return;
      }

      <span class="tok-comment">// 2. Lỗi dữ liệu vĩnh viễn -&gt; bỏ qua retry, đưa thẳng vào DLQ</span>
      if (!payload?.to || !String(payload.to).includes('@')) {
        await sendToDlqAndAck(ch, msg, 'INVALID_EMAIL_FORMAT');
        return;
      }

      <span class="tok-comment">// 3. Tác vụ nghiệp vụ dễ lỗi tạm thời (SMTP / API ngoài)</span>
      try {
        <span class="tok-comment">// Gửi email idempotent theo khoá msg.properties.messageId ...</span>
        ch.ack(msg);
      } catch (err) {
        const retriesSoFar = getRejectedCount(msg);
        if (retriesSoFar + 1 &gt;= MAX_RETRIES) {
          await sendToDlqAndAck(ch, msg, String(err));
        } else {
          <span class="tok-comment">// allUpTo=false, requeue=false -&gt; broker tự chuyển sang q-email-retry-5s</span>
          ch.nack(msg, false, false);
        }
      }
    } catch (dlqErr) {
      <span class="tok-comment">// Broker chưa xác nhận ghi DLQ (vd đứt mạng): giữ nguyên chưa ack để broker giao lại</span>
      console.error('[DLQ] Confirm failed; leaving message unacked:', dlqErr);
    } finally {
      inFlight--;
    }
  }, { noAck: false });

  <span class="tok-comment">// Tắt êm: ngừng nhận tin mới, chờ hết tin đang xử lý (inFlight === 0) rồi mới đóng channel/connection</span>
  const shutdown = async () =&gt; {
    await ch.cancel(consumerTag);
    while (inFlight &gt; 0) await new Promise((r) =&gt; setTimeout(r, 50));
    await ch.close();
    await conn.close();
  };
  process.once('SIGTERM', shutdown);
  process.once('SIGINT', shutdown);
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Trộn nhiều TTL khác nhau theo từng tin trong cùng một Wait-Queue gây nghẽn đầu hàng (head-of-line blocking), còn <code>requeue: true</code> gây bão tin độc.</strong> RabbitMQ chỉ kiểm tra hết hạn ở <em>đầu hàng đợi</em>. Nếu bạn đẩy một tin có <code>expiration: '600000'</code> (10 phút) rồi ngay sau nó là một tin có <code>expiration: '5000'</code> (5 giây) vào <em>cùng</em> một hàng chờ, tin 5 giây sẽ bị kẹt cứng sau lưng tin 10 phút đủ trọn 10 phút! Cách sửa chuẩn: tạo riêng từng hàng chờ theo bậc thời gian (<code>q-retry-5s</code>, <code>q-retry-30s</code>, <code>q-retry-5m</code>) với <code>x-message-ttl</code> đặt ở cấp hàng đợi — và không bao giờ gọi <code>nack(msg, false, true)</code> cho lỗi tất định.</p></div>

<h3>5. Đối chiếu trực tiếp với BullMQ 5 trên Redis (chạy thật)</h3>
<p>Bạn vừa thấy ở Mục 4 rằng để có thử lại trễ + bỏ qua retry với lỗi vĩnh viễn + DLQ trong RabbitMQ, ta phải tự lắp 2 exchange, 1 hàng chờ TTL, 1 DLQ và hàm đếm <code>x-death</code>. Giờ hãy chạy <strong>đúng ba kịch bản email LabFlow đó</strong> trên <strong>BullMQ 5.81.6 + Redis 8.2.2 thật</strong> trong <strong>Demo 3</strong> (<code>chay/job-7-1-rabbitmq/03-doi-chieu-bullmq-vs-amqp.mjs</code>, bật Redis tạm cổng <code>18635</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/job-7-1-rabbitmq/03-doi-chieu-bullmq-vs-amqp.mjs (BullMQ 5.81.6 + Redis 8.2.2 thật)</span>
const jobOpts = { attempts: 3, backoff: { type: 'exponential', delay: 80 } };
await queue.add('send-email', { bookingId: 'BK-701', to: 'cuong@fpt.edu.vn' }, { ...jobOpts, jobId: 'mail-BK-701' });
await queue.add('send-email', { bookingId: 'BK-702', to: 'linh@fpt.edu.vn' },  { ...jobOpts, jobId: 'mail-BK-702' });
await queue.add('send-email', { bookingId: 'BK-703', to: 'sai-email' },        { ...jobOpts, jobId: 'mail-BK-703' });

<span class="tok-comment">// Trong Worker: lỗi SMTP tạm thời ném Error thường (BullMQ tự lùi dần theo hàm mũ);</span>
<span class="tok-comment">// email sai định dạng ném UnrecoverableError (bỏ qua retry, vào thẳng tập failed).</span></code></pre>

<pre><code class="language-bash">node chay/job-7-1-rabbitmq/03-doi-chieu-bullmq-vs-amqp.mjs</code></pre>

<div class="out">[+ 11ms] [MOCK-MAIL] gui xac nhan BK-701 -&gt; cuong@fpt.edu.vn (attempt=1)
[+ 11ms] [BULLMQ] BK-702 loi tam thoi SMTP (attempt=1) -&gt; nem Error de BullMQ tu backoff
[+ 12ms] [BULLMQ] BK-703 sai dinh dang email (sai-email) -&gt; nem UnrecoverableError (bo qua retry)
[+159ms] [MOCK-MAIL] BK-702 thu lai thanh cong -&gt; linh@fpt.edu.vn (attempt=2)

=== TRANG THAI BULLMQ 5 SAU KHI CHAY 3 JOB ===
Dem trang thai: completed=2 | failed=1 | delayed=0 | waiting=0
Job failed: id=mail-BK-703 | attemptsMade=1/3 | reason=INVALID_EMAIL_FORMAT
Khoa Redis BullMQ tu tao (9 khoa): bull:lf71-email:completed, bull:lf71-email:events, bull:lf71-email:failed, bull:lf71-email:id, bull:lf71-email:mail-BK-701, bull:lf71-email:mail-BK-702, bull:lf71-email:mail-BK-703, bull:lf71-email:meta, bull:lf71-email:stalled-check</div>

<p><em>(Một lần chạy thật đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6; việc gửi email được mô phỏng bằng log <code>[MOCK-MAIL]</code> vì môi trường soạn không chạy Mailpit/SMTP thật. Mốc mili-giây có thể chênh nhẹ trên máy bạn, còn số đếm, <code>attemptsMade=1/3</code> và 9 khoá Redis luôn giữ nguyên.)</em></p>

<p>Chỉ một lần chạy thật là đủ thấy rõ sự đánh đổi cốt lõi giữa BullMQ và RabbitMQ:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>BullMQ 5 (trên Redis)</th>
      <th>RabbitMQ (AMQP 0-9-1 + <code>amqplib</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bản chất kiến trúc</strong></td>
      <td>Thư viện hàng đợi job (Node.js/Python) tự chạy script Lua trên Redis.</td>
      <td>Message broker độc lập đa ngôn ngữ chạy giao thức chuẩn AMQP 0-9-1.</td>
    </tr>
    <tr>
      <td><strong>Định tuyến &amp; fan-out</strong></td>
      <td>Điểm-tới-điểm theo từng hàng; muốn fan-out phải tự viết router ở tầng ứng dụng (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3</a>).</td>
      <td>Định tuyến ngay tại broker: <code>direct</code>, <code>topic</code> (<code>*</code>/<code>#</code>), <code>fanout</code>, Alternate Exchange.</td>
    </tr>
    <tr>
      <td><strong>Thử lại, backoff, hẹn giờ, cron</strong></td>
      <td>Có sẵn tận răng: <code>attempts</code>, backoff hàm mũ, <code>delay</code> tuỳ ý, <code>upsertJobScheduler</code>, <code>UnrecoverableError</code>.</td>
      <td>Tự lắp cấu trúc: Wait-Queue TTL + DLX + đếm <code>x-death</code> (hoặc plugin delayed-message); không có sẵn cron scheduler.</td>
    </tr>
    <tr>
      <td><strong>Điều tiết &amp; chia đều worker</strong></td>
      <td>Worker chủ động kéo (pull) theo tuỳ chọn <code>concurrency</code>.</td>
      <td>Broker chủ động đẩy (push), khống chế bằng <code>channel.prefetch(n)</code> (mặc định <code>0</code> = không giới hạn!).</td>
    </tr>
    <tr>
      <td><strong>Phát hiện worker sập</strong></td>
      <td>Khoá thuê trong Redis (<code>lockDuration</code> mặc định 30s) + quét <code>stalled-check</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>).</td>
      <td>Phát hiện ngay khi socket TCP đóng (vd process chết); mất mạng ngầm thì phải chờ theo AMQP heartbeat (~2 chu kỳ heartbeat, mặc định 60 giây), kèm <code>consumer_timeout</code> (mặc định 30 phút); sau đó broker trả tin chưa ack về hàng kèm <code>redelivered=true</code>.</td>
    </tr>
    <tr>
      <td><strong>Bộ nhớ &amp; độ bền dữ liệu</strong></td>
      <td>Mọi job đang chờ/chạy nằm trong RAM Redis (cần <code>maxmemory-policy noeviction</code> + AOF/RDB).</td>
      <td>Đẩy được hàng tồn lớn xuống đĩa; Quorum Queue nhân bản Raft giữa nhiều nút cụm cho độ bền cao.</td>
    </tr>
    <tr>
      <td><strong>Hệ đa ngôn ngữ (Node + Java + Python)</strong></td>
      <td>Vướng — định dạng khoá Redis riêng của BullMQ (không có client Java chính thức).</td>
      <td>Thế mạnh tuyệt đối — Node.js phát JSON; Spring Boot và Python nhận mượt mà.</td>
    </tr>
    <tr>
      <td><strong>Chi phí vận hành trên 1 VPS</strong></td>
      <td>Không tốn thêm hạ tầng nếu đã sẵn Redis.</td>
      <td>Thêm một container máy ảo Erlang (đo mức RAM thực tế bằng <code>docker stats</code> trên máy bạn), quản lý thêm user/vhost và logic tự kết nối lại AMQP.</td>
    </tr>
  </tbody>
</table>

<p><em>(Các bài kế tiếp trong Chương 7: <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Bài 7.2</a> đi vào hàng đợi cloud được quản lý sẵn như AWS SQS, <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a> giải thích vì sao Kafka là nhật ký phân tán chứ không phải hàng đợi truyền thống, và <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a> tổng hợp bảng chọn công cụ đầy đủ cho đồ án và dự án đi làm. Muốn xem thêm góc nhìn từ phía Redis, đọc thêm <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a>.)</em></p>

<h3>6. Tình huống "Nếu… thì sao?", góc kẻ xấu và bài học cho cuongthai.com</h3>
<p>Trước khi đưa RabbitMQ lên môi trường có người dùng thật, hãy tự hỏi bốn tình huống "Nếu… thì sao?" mà kỹ sư trực sự cố (on-call) gặp thường xuyên:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu đứt mạng TCP giữa Node.js và RabbitMQ ngay lúc đang gửi hoặc nhận tin thì sao?</div><div class="lz-nsub"><code>amqplib</code> gốc <em>không</em> tự kết nối lại! Bạn phải bọc lớp tự reconnect (khai báo lại exchange/queue/consumer khi nối lại), giữ sự kiện quan trọng trong bảng Outbox của Postgres (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>), và sẵn sàng đón các tin chưa ack quay lại với <code>redelivered=true</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu consumer chết hoặc chậm khiến hàng đợi phình lên hàng triệu tin thì sao?</div><div class="lz-nsub">Khi RAM vượt ngưỡng <code>vm_memory_high_watermark</code> (mặc định 40% RAM máy/container) hoặc đĩa trống tụt dưới ngưỡng an toàn, RabbitMQ bật báo động tài nguyên và <strong>chặn TẤT CẢ kết nối đang phát tin</strong> qua điều tiết luồng TCP. Hãy gắn cảnh báo <code>messages_ready</code>, mở rộng consumer và đặt <code>x-max-length</code> cho hàng không thiết yếu.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu worker đã commit xong vào Postgres rồi sập trước khi gọi <code>channel.ack(msg)</code> đúng 2 ms thì sao?</div><div class="lz-nsub">RabbitMQ thấy socket đóng nên lập tức giao lại tin đó cho worker khác với <code>redelivered=true</code>. Đúng như bài học của <a href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">Stripe Engineering (2017)</a> về retry, consumer bắt buộc phải dùng <code>msg.properties.messageId</code> làm khoá idempotency kèm ràng buộc <code>UNIQUE</code> trong CSDL (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu tin cứ âm thầm chất đống trong <code>q-email-dlq</code> hoặc <code>q-unroutable-audit</code> thì sao?</div><div class="lz-nsub">Hãy nhớ bài học từ <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">báo cáo sự cố GitLab.com (31/01/2017)</a>: sao lưu <code>pg_dump</code> định kỳ hỏng âm thầm còn email báo lỗi bị từ chối bởi DMARC. Một hàng DLQ hay Alternate Exchange mà không có cảnh báo chỉ là "nghĩa địa vô hình" — luôn đặt cảnh báo ngay khi <code>messages_ready &gt; 0</code> ở DLQ hoặc hàng tin lạc.</div></div></div>
</div>

<p><strong>Vòng lặp tự kết nối lại (auto-reconnect) tối thiểu cho <code>amqplib</code>:</strong> Vì quên logic reconnect là lỗi production hay gặp nhất khi dùng RabbitMQ trên Node.js, hãy bọc <code>amqp.connect()</code> với <code>conn.on('error')</code>/<code>conn.on('close')</code>, lùi dần theo hàm mũ có trần rồi kết nối lại và khai báo lại toàn bộ topology + consumer (mã minh hoạ — cần Docker RabbitMQ + <code>amqplib</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// reconnect.ts (minh hoạ — cần Docker RabbitMQ + npm i amqplib)</span>
import amqp from 'amqplib';
type AmqpConn = Awaited&lt;ReturnType&lt;typeof amqp.connect&gt;&gt;;

export async function startWithReconnect(amqpUrl: string, setup: (conn: AmqpConn) =&gt; Promise&lt;void&gt;) {
  let attempt = 0;
  let scheduled = false;
  const retry = () =&gt; {
    if (scheduled) return;
    scheduled = true;
    const delayMs = Math.min(1000 * 2 ** attempt++, 30_000);
    setTimeout(() =&gt; { scheduled = false; void connect(); }, delayMs);
  };
  async function connect() {
    try {
      const conn = await amqp.connect(amqpUrl);
      attempt = 0;
      conn.on('error', (err) =&gt; console.error('[AMQP] Connection error:', err.message));
      conn.on('close', () =&gt; { console.warn('[AMQP] Closed — reconnecting...'); retry(); });
      await setup(conn); <span class="tok-comment">// Tạo lại channel, assert exchange/queue, đặt prefetch và chạy lại consume()</span>
    } catch (err) {
      console.error('[AMQP] Connect failed:', err);
      retry();
    }
  }
  await connect();
}</code></pre>

<div class="note-ct"><strong>Liên hệ thực tế với <code>cuongthai.com</code> &amp; LabFlow:</strong> Hiện tại <code>cuongthai.com</code> đang chạy chung Next.js, Express/TypeScript, PostgreSQL và Redis trên <strong>một VPS 6 GB RAM</strong> qua Docker Compose, và Cloudflare cắt request lâu khoảng 100–125 giây (lỗi 524). Nếu nhét thêm container RabbitMQ chỉ để chạy việc nền thuần Node.js (gửi email, resize ảnh, báo cáo đêm) thì vừa tốn thêm RAM trên con VPS 6 GB vừa phải trực thêm một hệ thống broker mà không giải quyết được vấn đề nào BullMQ chưa làm tốt. RabbitMQ chỉ thật sự "đáng đồng tiền" khi bạn đi OJT ở FPT Software hoặc mở rộng LabFlow thành hệ đa ngôn ngữ — ví dụ API đặt phòng Node.js phát <code>booking.created.lab302</code> để cả dịch vụ kế toán <strong>Spring Boot</strong> lẫn bộ điều khiển cửa IoT viết bằng <strong>Python</strong> cùng đăng ký độc lập. Và hãy nhớ sự cố thật ngày <code>10/10/2026</code> của <code>cuongthai.com</code> (chạy dev/test làm lọt 98 tệp rác lên bucket R2 production và gửi email báo cáo thật tới địa chỉ giả): nếu dùng RabbitMQ, bắt buộc tách riêng <code>vhost</code> (<code>/labflow-dev</code> khác hẳn <code>/labflow-prod</code>) và tài khoản riêng để máy dev <em>không bao giờ</em> bắn nhầm tin vào hàng production.</div>

<div class="pitfall co-tieu-de"><p><strong>Góc kẻ xấu — Mở cổng AMQP/Management công cộng, dùng chung vhost và bơm payload JSON độc hại vào Node.js.</strong> Nếu kẻ tấn công quét thấy cổng <code>15672</code> hoặc <code>5672</code> mở ra Internet kèm mật khẩu yếu hoặc tài khoản quản trị dùng chung, họ có thể: (1) đọc lén dữ liệu nhạy cảm (email, token đặt lại mật khẩu, thông tin đặt phòng) ngay trong hàng đợi; (2) bơm giả mạo sự kiện <code>payment.confirmed</code> để mở khoá dịch vụ miễn phí; hoặc (3) xả hàng loạt tin JSON khổng lồ / lồng sâu để kích hoạt báo động RAM của RabbitMQ (chặn sạch mọi producer hợp lệ — tấn công từ chối dịch vụ DoS) hoặc làm treo vòng lặp sự kiện (event loop) đơn luồng của Node.js khi chạy <code>JSON.parse</code>. <strong>Cách phòng:</strong> không bao giờ mở cổng <code>5672</code>/<code>15672</code> ra Internet công cộng (chỉ chạy trong mạng Docker riêng, truy cập quản trị qua VPN/SSH tunnel, bật AMQPS/TLS khi đi qua mạng ngoài); cấp cho mỗi dịch vụ một user RabbitMQ riêng với quyền tối thiểu (<code>configure</code>/<code>write</code>/<code>read</code> theo regex) trong <code>vhost</code> riêng; chặn kích thước payload tối đa và kiểm tra cấu trúc (schema, vd dùng Zod) ngay đầu consumer để tin sai chuẩn đi thẳng vào DLQ mà không tốn vòng retry.</p></div>

<h3>7. Ở công ty làm thế nào?</h3>
<ol>
  <li><strong>Quy ước đặt tên &amp; khai báo cấu trúc bằng mã (Topology-as-Code):</strong> Đặt tên nhất quán kiểu exchange <code>&lt;miền&gt;.events</code> / <code>&lt;miền&gt;.dlx</code>, routing key <code>&lt;miền&gt;.&lt;thực-thể&gt;.&lt;hành-động&gt;.&lt;phạm-vi&gt;</code>, hàng đợi <code>&lt;dịch-vụ&gt;.&lt;mục-đích&gt;</code> + <code>.dlq</code>. Khai báo lặp lại an toàn (idempotent) trong mã lúc khởi động (hoặc bằng Terraform / tệp definitions JSON), không bao giờ chỉ bấm tay trên giao diện web.</li>
  <li><strong>Tách riêng Connection TCP giữa gửi (publish) và nhận (consume):</strong> RabbitMQ áp cơ chế hãm luồng (flow control khi chạm ngưỡng RAM/đĩa) theo <strong>cấp kết nối TCP</strong>. Nếu một dịch vụ Node.js dùng chung một TCP connection cho cả gửi lẫn nhận, khi broker bật báo động bộ nhớ thì kênh gửi bị treo kéo theo <em>kênh nhận trên cùng socket cũng treo luôn</em> — tạo thế khoá chết (deadlock) vì consumer không thể rút tin ra để hạ RAM! Hệ tải cao luôn tách hai connection riêng.</li>
  <li><strong>Dùng Quorum Queue cho dữ liệu quan trọng:</strong> Trên cụm RabbitMQ 4 ở production, khai báo hàng đợi quan trọng bằng <code>'x-queue-type': 'quorum'</code> (nhân bản đồng thuận Raft) thay vì classic queue, bật Publisher Confirms và bảo đảm đủ cặp <code>durable: true</code> + <code>persistent: true</code>.</li>
  <li><strong>Runbook (sổ tay trực) xử lý DLQ &amp; giám sát 4 chỉ số vàng:</strong> Gắn cảnh báo cho <code>messages_ready</code> (tồn đọng tăng dần), <code>messages_unacknowledged</code> (worker bị treo), số <code>consumers</code> (báo động nếu tụt về 0 trên hàng đang hoạt động) và kích thước DLQ (<code>&gt; 0</code>). Trước khi chạy lại tin từ DLQ (bằng plugin Shovel hoặc script replay có kiểm soát), luôn đọc header <code>x-death</code> và sửa xong nguyên nhân gốc trước — tuyệt đối không đổ mù tin độc ngược về hàng chính.</li>
  <li><strong>Checklist review PR cho consumer Node.js:</strong> Đã đặt <code>noAck: false</code> và <code>prefetch(n)</code> tường minh chưa? Mọi nhánh trong <code>try/catch</code> đều chắc chắn gọi <code>ack</code> hoặc <code>nack</code> (không bỏ sót tin ở trạng thái <code>unacked</code>)? Handler có idempotent khi <code>msg.fields.redelivered === true</code> không? Khi nhận <code>SIGTERM</code> (lúc deploy — sẽ học kỹ ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>) đã gọi <code>ch.cancel(consumerTag)</code> trước khi đóng channel chưa?</li>
</ol>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Trong RabbitMQ, vì sao API Node.js nên dùng lại một TCP Connection rồi mở Channel thay vì mỗi HTTP request lại kết nối mới?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Kết nối TCP rất đắt (bắt tay TCP + TLS + xác thực AMQP và tốn socket của hệ điều hành). AMQP cho phép ghép nhiều Channel (kênh ảo nhẹ) trên cùng một Connection sống lâu, giúp giảm độ trễ và tránh cạn socket.</li>
      <li><em>Câu đào sâu "vì sao":</em> "Vậy một dịch vụ tải cao có nên dùng chung một TCP Connection đó cho cả publisher và consumer không?" → <em>Không!</em> Vì RabbitMQ hãm luồng theo từng kết nối TCP; khi broker báo động RAM, chặn kết nối gửi sẽ làm treo luôn consumer nằm chung kết nối đó, không rút nổi hàng tồn.</li>
      <li><em>Lỗi hay gặp:</em> Gọi <code>amqp.connect()</code> trong từng route Express rồi đóng sau mỗi request, hoặc quên bắt sự kiện <code>conn.on('error')</code> / <code>conn.on('close')</code> làm sập cả tiến trình Node.</li>
    </ul>
  </li>
  <li><strong>[Junior · 1–2 năm] Mã Node.js gọi <code>channel.publish()</code> trả về <code>true</code>, nhưng tin biến mất và không có worker nào nhận được. Hai nguyên nhân phổ biến nhất là gì?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Thứ nhất, <code>routingKey</code> không khớp binding nào trên exchange nên RabbitMQ thả rơi âm thầm (khắc phục: gắn Alternate Exchange hoặc bật <code>mandatory: true</code> + lắng nghe <code>channel.on('return')</code>). Thứ hai, giá trị <code>true</code> của <code>publish()</code> chỉ nói bộ đệm TCP cục bộ chưa đầy — nếu broker sập hoặc đứt mạng ngay sau đó, channel thường không hề biết (khắc phục: dùng <code>createConfirmChannel()</code> + <code>await waitForConfirms()</code>).</li>
      <li><em>Câu đào sâu "vì sao":</em> "Sau khi <code>waitForConfirms()</code> xong mà broker khởi động lại, tin có còn mất được không?" → Vẫn có thể mất nếu thiếu MỘT trong hai: hàng đợi <code>durable: true</code> VÀ tin <code>persistent: true</code> (delivery mode 2) — và trên cụm nhiều máy cần Quorum Queue để một nút sập không làm mất dữ liệu đã xác nhận.</li>
      <li><em>Lỗi hay gặp:</em> Nghĩ <code>publish() === true</code> là "đã ghi xong vào hàng đợi", hoặc nhầm giữa <code>durable</code> của exchange với <code>persistent</code> của tin nhắn.</li>
    </ul>
  </li>
  <li><strong>[Mid · 2–3 năm] RabbitMQ không có sẵn exponential backoff như BullMQ. Làm sao thiết kế delayed retry không chặn tin tốt trong Node.js — và có lỗi gì nếu đặt nhiều mức TTL khác nhau theo từng tin vào chung một hàng chờ?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Khi gặp lỗi tạm thời, gọi <code>nack(msg, false, false)</code> để đẩy qua DLX vào một Wait-Queue không có consumer, đặt <code>x-message-ttl</code> cấp hàng đợi và trỏ DLX của hàng chờ ngược về hàng chính; đếm số lần qua header <code>x-death</code> rồi chuyển vào DLQ khi hết lượt hoặc gặp lỗi vĩnh viễn. Nếu trộn nhiều per-message TTL khác nhau vào chung một hàng chờ sẽ bị <strong>nghẽn đầu hàng (head-of-line blocking)</strong> vì RabbitMQ chỉ xét hết hạn ở đầu hàng — tin 5 giây nằm sau tin 10 phút phải chờ đủ 10 phút! Giải pháp là tách hàng chờ riêng cho từng bậc trễ (5s, 30s, 5m).</li>
      <li><em>Câu đào sâu "vì sao":</em> "Sao không gọi luôn <code>await setTimeout(5000)</code> trong consumer cho gọn?" → Ngủ trong consumer chiếm mất suất <code>prefetch</code>, làm kẹt tin tốt phía sau và mất hẳn bộ đếm chờ nếu container bị khởi động lại giữa chừng.</li>
      <li><em>Lỗi hay gặp:</em> Dùng <code>nack(msg, false, true)</code> gây bão lặp vô tận, hoặc quên kiểm tra trần <code>x-death</code> khiến tin độc quay vòng mãi giữa hàng chính và hàng chờ.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] Một hệ thống Node.js đang dùng BullMQ/Redis sắp tích hợp thêm dịch vụ Java/Spring Boot và Python. Bạn phân tích khi nào nên chuyển/thêm RabbitMQ, khi nào giữ BullMQ, và nêu một rủi ro vận hành tinh vi của RabbitMQ cần chặn đầu tiên?</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Giữ BullMQ cho các luồng job thuần Node.js cần đủ tính năng hẹn giờ, cron, luồng cha-con, rate limit mà không muốn gánh thêm hạ tầng ngoài Redis sẵn có. Đưa RabbitMQ vào khi tích hợp đa ngôn ngữ (AMQP 0-9-1), định tuyến sự kiện kiểu topic tại broker, hoặc cần độ bền đĩa/nhân bản Quorum Queue vượt xa chi phí vận hành thêm một broker. Ba rủi ro tinh vi cần chặn ngay từ đầu: (a) <code>prefetch(0)</code> mặc định của <code>amqplib</code> làm tràn RAM và lệch tải; (b) <code>consumer_timeout</code> (mặc định 30 phút) tự đóng channel với job chạy lâu; và (c) dùng chung TCP connection cho publish và consume gây khoá chết khi broker báo động RAM.</li>
      <li><em>Câu đào sâu "vì sao":</em> "Khi nào cả BullMQ lẫn RabbitMQ đều không hợp mà phải nghĩ tới Kafka?" → Khi cần nhật ký sự kiện bất biến lưu giữ nhiều ngày/tuần để nhiều nhóm consumer mới vào có thể đọc lại lịch sử hoặc xử lý luồng sự kiện lưu lượng cực lớn (mở đường sang <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>).</li>
      <li><em>Lỗi hay gặp:</em> Khẳng định "RabbitMQ bảo đảm giao đúng một lần (exactly-once)", hoặc đề xuất dựng cả cụm RabbitMQ cho một đồ án sinh viên chạy trên một VPS đã có sẵn Redis.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Thử wildcard topic &amp; Alternate Exchange:</strong> Mở tệp <code>chay/job-7-1-rabbitmq/01-mo-phong-amqp-routing.mjs</code>. Thêm hàng đợi <code>q-room-302</code> gắn vào <code>labflow.events</code> với mẫu <code>booking.*.lab302</code>, rồi phát thêm sự kiện <code>booking.updated.lab302</code>. Chạy <code>node chay/job-7-1-rabbitmq/01-mo-phong-amqp-routing.mjs</code> để kiểm tra những hàng nào nhận được tin (và giải thích vì sao <code>booking.created.urgent.lab405</code> <em>không</em> khớp <code>booking.*.lab302</code>).</li>
  <li><strong>Thí nghiệm <code>prefetch</code> &amp; ngưỡng ngắt <code>x-death</code>:</strong> Mở tệp <code>chay/job-7-1-rabbitmq/02-mo-phong-ack-prefetch-dlx.mjs</code>. Ở Ca A, chạy thêm mức <code>prefetch = 2</code> để so sánh tổng thời gian và <code>peakUnacked</code> với <code>prefetch = 0</code> và <code>prefetch = 1</code>. Sau đó ở Ca D, tăng ngưỡng ngắt tin độc từ <code>rejectedCount &lt; 2</code> (tổng 3 lần thử) lên <code>rejectedCount &lt; 3</code> (tổng 4 lần thử) rồi quan sát tổng số lần thử và giá trị <code>count</code> trong 2 mục <code>x-death</code> cuối cùng thay đổi ra sao.</li>
  <li><strong>Đối chiếu trên BullMQ 5 thật:</strong> Chạy <code>node chay/job-7-1-rabbitmq/03-doi-chieu-bullmq-vs-amqp.mjs</code> trên máy bạn (cần có <code>redis-server</code> trên PATH). Thêm job thứ tư <code>BK-704</code> giả lập lỗi SMTP tạm thời <em>hai lần</em> rồi thành công ở lần thử thứ 3 (nhớ đổi <code>++settled === 3</code> thành <code>4</code>), và xác nhận tổng kết hiện <code>completed=3 | failed=1</code>.</li>
  <li><strong>Kiểm chứng trên RabbitMQ thật bằng Docker (rất nên làm):</strong> Vì Demo 1–2 mô phỏng hành vi broker bằng Node.js thuần, hãy kiểm chứng trực tiếp trên broker thật ở máy bạn: lưu tệp <code>docker-compose.yml</code> ở Mục 2, chạy <code>docker compose up -d rabbitmq</code>, mở <code>http://127.0.0.1:15672</code>, kiểm tra <code>/labflow-dev</code> đã tồn tại và <code>docker compose exec rabbitmq rabbitmqctl list_users</code> <em>không</em> còn tài khoản <code>guest</code>. Kế tiếp chạy <code>publisher.ts</code> (hoặc một script <code>amqplib</code> 10 dòng) để publish một tin có <code>mandatory: true</code> tới routing key không khớp và xem <code>basic.return</code> / <code>q-unroutable-audit</code>; cuối cùng nack một tin thử trên <code>q-email</code> → <code>q-email-retry-5s</code> rồi bấm <strong>Get Messages</strong> trong Management UI để soi trực tiếp header <code>x-death</code> thật (<code>queue</code>, <code>reason</code>, <code>count</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 1 định tuyến <code>booking.updated.lab302</code> vào đúng cả hai hàng <code>q-room-302</code> và <code>q-booking-all</code>; Demo 2 (sau khi bạn nâng ngưỡng thử ở bước 2 từ <code>rejectedCount &lt; 2</code> lên <code>rejectedCount &lt; 3</code> — tổng 4 lần thử thay vì 3 lần mặc định) in ra <code>BK-POISON</code> vào <code>q-email-dlq</code> ở lần thử thứ 4 (<code>x-death=2 muc: rejected count=3, expired count=3</code>); Demo 3 thoát gọn với <code>completed=3 | failed=1</code>, không còn tiến trình Redis nào sót lại; và (trên máy có Docker) bạn đã soi thấy header <code>x-death</code> thật kèm trường <code>count</code> trong RabbitMQ Management UI.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">AMQP 0-9-1 (Giao thức hàng đợi tin nhắn mở)</span><span class="v">Giao thức nhị phân chuẩn mà RabbitMQ cài đặt, giúp dịch vụ Node.js, Java, Python và Go giao tiếp chung qua một broker.</span></div>
  <div class="kv"><span class="k">Exchange &amp; Binding (Bộ định tuyến &amp; Quy tắc gắn kết)</span><span class="v">Exchange nhận tin từ producer và chuyển tiếp (không lưu trữ) sang các Queue theo quy tắc Binding đối chiếu với <code>routingKey</code>.</span></div>
  <div class="kv"><span class="k">Alternate Exchange — AE (Bộ định tuyến dự phòng)</span><span class="v">Exchange phụ gắn vào exchange chính để hứng toàn bộ tin không khớp binding nào thay vì để broker thả rơi âm thầm.</span></div>
  <div class="kv"><span class="k">Connection vs Channel (Kết nối TCP vs Kênh ảo)</span><span class="v">Một kết nối TCP nặng dùng chung cho cả tiến trình, bên trong ghép nhiều kênh ảo nhẹ tách riêng luồng gửi và nhận.</span></div>
  <div class="kv"><span class="k">Manual Ack / Nack (Xác nhận / Từ chối thủ công)</span><span class="v">Chế độ <code>noAck: false</code> buộc consumer báo rõ tin đã xử lý xong (<code>ack</code>) hay thất bại/đẩy thư chết (<code>nack</code>).</span></div>
  <div class="kv"><span class="k">Prefetch / QoS (Hạn mức nhận trước)</span><span class="v">Số tin chưa ack tối đa broker được phép đẩy tới một consumer cùng lúc; <code>amqplib</code> mặc định là <code>0</code> (không giới hạn — rất nguy hiểm).</span></div>
  <div class="kv"><span class="k">Publisher Confirms (Xác nhận từ phía phát tin)</span><span class="v">Cơ chế <code>createConfirmChannel</code> + <code>waitForConfirms</code> để broker xác nhận ngược lại rằng tin đã được nhận và lưu an toàn.</span></div>
  <div class="kv"><span class="k">Dead-Letter Exchange — DLX &amp; <code>x-death</code> (Exchange thư chết)</span><span class="v">Nơi tiếp nhận tin bị từ chối hoặc hết hạn TTL (thiếu DLX thì <code>nack(requeue=false)</code> xoá mất tin); RabbitMQ gộp số đếm <code>count</code> theo từng cặp <code>(queue, reason)</code> trong header <code>x-death</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>RabbitMQ là message broker độc lập đa ngôn ngữ theo chuẩn AMQP 0-9-1: producer phát tin vào <strong>Exchange</strong> kèm <code>routingKey</code>, và các <strong>Binding</strong> (<code>direct</code>, <code>topic</code> với <code>*</code>/<code>#</code>, <code>fanout</code>) chuyển bản sao vào một hoặc nhiều <strong>Queue</strong>.</li>
  <li>Chạy RabbitMQ trong Docker Compose luôn kèm volume bền, <code>healthcheck</code> bằng <code>rabbitmq-diagnostics -q ping</code>, <code>vhost</code> riêng cho từng môi trường và chỉ gắn cổng <code>127.0.0.1</code> để không bao giờ phơi cổng <code>15672</code> ra Internet.</li>
  <li>Đừng tin riêng <code>ch.publish() === true</code> — hãy bảo vệ tin bằng <code>createConfirmChannel()</code> + <code>waitForConfirms()</code>, cặp <code>durable: true</code> + <code>persistent: true</code>, và Alternate Exchange hoặc <code>mandatory: true</code>.</li>
  <li>Luôn nhận tin với <code>{ noAck: false }</code> và đặt <code>channel.prefetch(n)</code> tường minh (không để mặc định <code>0</code> của <code>amqplib</code>); dựng delayed retry không chặn worker bằng các hàng chờ TTL riêng theo bậc + DLX + ngưỡng <code>x-death</code>, và viết consumer idempotent cho <code>redelivered=true</code>.</li>
  <li>Giữ <strong>BullMQ 5 trên Redis</strong> cho ứng dụng thuần Node.js cần sẵn retry/lịch/ưu tiên và gọn nhẹ trên một VPS; chuyển sang <strong>RabbitMQ</strong> khi cần tích hợp đa ngôn ngữ, định tuyến topic ngay tại broker hoặc độ bền nhân bản Quorum Queue.</li>
  <li>Ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Bài 7.2</a>, ta bước sang hàng đợi cloud được quản lý trọn gói (AWS SQS: visibility timeout, FIFO và DLQ) — không cần tự vận hành máy chủ broker nào cả.</li>
</ul>

<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức RabbitMQ</span><span class="lc-sub">Tài liệu gốc về mô hình AMQP 0-9-1, Quorum Queues, Consumer Acknowledgements, Dead-Letter Exchanges và Publisher Confirms.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐂</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tham chiếu về Queue, Worker, backoff hàm mũ, UnrecoverableError và cấu hình Redis của BullMQ 5 để đối chiếu trực tiếp với RabbitMQ.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với Idempotency (2017)</span><span class="lc-sub">Lý do vì sao cơ chế giao lại ít nhất một lần (như cờ redelivered=true của RabbitMQ sau khi sập) khiến khoá idempotency là bắt buộc.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Báo cáo sự cố cơ sở dữ liệu ngày 31/01/2017 (Tháng 2/2017)</span><span class="lc-sub">Bài học thực tế vì sao lỗi nền âm thầm và cảnh báo hỏng biến một trục trặc nhỏ (hay một DLQ bị bỏ quên) thành sự cố nghiêm trọng.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.2 — Cloud queues: SQS and friends|||7.2 — Hàng đợi trên cloud: SQS và họ hàng",
      slug: "job-7-2-sqs",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu sâu hàng đợi dịch vụ quản lý trên cloud (Amazon SQS, Cloudflare Queues, GCP Pub/Sub, Azure Service Bus, QStash) và đối chiếu trực tiếp với BullMQ 5: cơ chế Visibility Timeout & heartbeat so với BullMQ Lock, bẫy FIFO Head-of-Line Blocking & cửa sổ chống trùng 5 phút, tự cài backoff + DLQ + Partial Batch Failure, cùng kinh nghiệm vận hành và phỏng vấn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.2 · Other Queue Systems</span>
<h2>Cloud queues: Amazon SQS, its siblings, and how they differ from BullMQ</h2>
<p class="lead">With BullMQ on Redis and RabbitMQ in Docker (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>), you own the broker: you patch it, monitor its RAM, size its disk, and wake up at 3 a.m. if the VPS fills up. <strong>Cloud-managed queues</strong> — led by <strong>Amazon SQS</strong> alongside Cloudflare Queues, Google Cloud Pub/Sub, Azure Service Bus, and Upstash QStash — flip that trade-off: you call an HTTPS API, pay per request, and let the cloud provider run the distributed storage. This lesson goes beneath the basic CLI commands to compare <strong>Visibility Timeout vs BullMQ Lock</strong>, expose <strong>FIFO head-of-line blocking and 5-minute dedup limits</strong>, build <strong>heartbeat extension, custom exponential backoff, DLQ redrive, and partial batch failure</strong>, and map the cloud-queue landscape so you choose wisely.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud Fundamentals (AWS) 9.1 (SQS Queues: Standard, FIFO &amp; Dead-Letter)</a>: foundational AWS CLI / LocalStack walkthroughs for creating Standard and FIFO queues, long polling vs short polling, attaching a basic DLQ redrive policy, and writing an idempotent consumer with DynamoDB. We will not repeat those basic CLI commands or DynamoDB snippets here — instead, this lesson dives into <strong>how SQS internals behave compared to BullMQ 5</strong>: why SQS has no auto-renewing lock or built-in exponential backoff, the stale <code>ReceiptHandle</code> trap, FIFO group-level head-of-line blocking, partial batch failures (<code>ReportBatchItemFailures</code>), DLQ retention-clock pitfalls, and SQS's cloud siblings (Cloudflare Queues, GCP Pub/Sub, Azure Service Bus, QStash).</p></div>

<h3>1. What makes a cloud queue different? (Smart Parcel Locker analogy)</h3>
<p><strong>Amazon SQS (Simple Queue Service)</strong> is one of AWS's oldest services (beta in 2004, general availability in 2006). Unlike Redis/BullMQ (where your Node.js process keeps a persistent TCP connection to an in-memory server) or RabbitMQ (where the broker pushes messages down an open AMQP channel), SQS is a <strong>serverless, pull-based HTTPS API</strong>. There is no server to provision, no Redis <code>maxmemory</code> limit to tune, and no broker RAM alarm to manage — AWS replicates every message across multiple Availability Zones behind a URL endpoint.</p>

<p>Before diving into locks and timers, anchor SQS's core delivery semantics — a classic backend interview question and the exact reason SQS offers two queue types. Because <strong>SQS Standard</strong> distributes copies across many servers for near-unlimited throughput, it guarantees <strong>at-least-once delivery</strong> (a message is guaranteed to be delivered at least once, but occasionally more than once) and <strong>best-effort ordering</strong> (messages generally arrive in the order sent, yet can occasionally arrive out of order).</p>

<div class="callout warn"><p><strong>Core delivery semantics in one line:</strong> <strong>Standard</strong> = <em>at-least-once</em> delivery (duplicates possible) + <em>best-effort ordering</em> (out-of-order possible); <strong>FIFO</strong> = strict ordering inside each <code>MessageGroupId</code> + 5-minute deduplication on the producer side, while <strong>still at-least-once on the consumer side</strong> (a worker crashing before <code>DeleteMessage</code> triggers redelivery).</p></div>

<p>To visualize SQS's mechanics cleanly, imagine a <strong>smart parcel locker hub</strong> in a large apartment complex managed by an external logistics operator:</p>
<ul>
  <li><strong>Managed Cloud Queue (The locker company):</strong> You never buy steel lockers, fix broken locks, or hire security guards — you simply pay per drop-off and pick-up API call.</li>
  <li><strong>Visibility Timeout (Temporary "In-Delivery" lock light):</strong> When a courier scans a locker to pick up a parcel (<code>ReceiveMessage</code>), the locker does <em>not</em> erase the order. Instead, it flips the screen to <em>"Picked up — hidden for 30 minutes"</em> and prints a unique single-trip slip (<strong><code>ReceiptHandle</code></strong>). Other couriers polling the kiosk cannot see that parcel while the timer runs.</li>
  <li><strong><code>ChangeMessageVisibility</code> (Extending the timer):</strong> Stuck in heavy traffic? The courier must actively tap <em>"Need 15 more minutes"</em> in the app. If they forget, the locker assumes the courier vanished and turns the green light back on — sending a second courier after the exact same parcel!</li>
  <li><strong><code>DeleteMessage</code> (Proof of completion):</strong> Only after handing the parcel to the resident does the courier scan their trip slip to permanently remove the order.</li>
  <li><strong>FIFO + <code>MessageGroupId</code> (Per-apartment strict sequence):</strong> Apartment C301 has two parcels: <em>"1. Install router"</em> then <em>"2. Activate Wi-Fi"</em>. While parcel #1 is out for delivery, parcel #2 stays locked inside the locker so nobody delivers it out of order — yet parcels for Apartment D402 are picked up in parallel with zero delay.</li>
  <li><strong>Dead-Letter Queue (Exception vault):</strong> Any parcel returned or left uncompleted 3 times in a row (<code>maxReceiveCount</code>) because of a wrong unit number is moved to the manager's exception vault so it stops wasting couriers' trips.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Producer (HTTP POST)</span><span class="lz-v">Node.js API or Outbox Relay calls <code>SendMessage</code> over HTTPS (signed with IAM SigV4). Payload up to 1 MiB; store large files in S3/R2 and pass only the key/ID.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Managed Queue Storage</span><span class="lz-v">AWS replicates messages across multiple AZs (retention 1 minute to 14 days, default 4 days). No Redis memory sizing or broker clustering on your side.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Pull Consumer (Long Poll)</span><span class="lz-v">Worker (EC2/ECS/VPS or AWS Lambda poller) calls <code>ReceiveMessage</code> with <code>WaitTimeSeconds=20</code>, grabbing up to 10 messages per batch.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Visibility Window + Heartbeat</span><span class="lz-v">Each received message is hidden for <code>VisibilityTimeout</code> (default 30s, max 12h). Long jobs must call <code>ChangeMessageVisibility</code> periodically to keep it hidden.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Delete or DLQ Redrive</span><span class="lz-v">Success → <code>DeleteMessage</code> (or <code>DeleteMessageBatch</code>). Unfinished after <code>maxReceiveCount</code> receives → SQS moves it to the configured <strong>DLQ</strong>.</span></div>
</div>

<h3>2. Visibility Timeout vs BullMQ Lock: heartbeat, stale handles, and custom backoff</h3>
<p>If you already know BullMQ (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3 — Stalled Jobs</a>), SQS's <strong>Visibility Timeout</strong> feels familiar at first glance — both hide an in-flight job so a crashed worker never loses work. Yet beneath the surface, three behavioral differences trip up almost every Node.js developer switching from BullMQ to raw SQS:</p>

<ol>
  <li><strong>No automatic lock renewal in raw AWS SDK:</strong> BullMQ's <code>Worker</code> runs a background <code>LockManager</code> that automatically renews each job's Redis lock every <code>lockRenewTime</code> (default <code>lockDuration / 2 = 15s</code>). By contrast, <code>@aws-sdk/client-sqs</code> is a thin stateless HTTP client: once <code>ReceiveMessage</code> returns, AWS's countdown ticks straight to zero unless <em>your code</em> (or a wrapper library) schedules periodic <code>ChangeMessageVisibility</code> heartbeats.</li>
  <li><strong>The stale <code>ReceiptHandle</code> trap:</strong> If Worker-1 takes longer than <code>VisibilityTimeout</code> without extending it, the message becomes visible again and Worker-2 receives it with a new <code>ReceiptHandle</code>. Now <em>both workers execute the same business logic concurrently</em>. Behavior with an older <code>ReceiptHandle</code> is not guaranteed to save you: per AWS SQS documentation, you must always use the most recent receipt handle — on Standard queues, calling <code>DeleteMessage</code> with an older handle can return a successful response even though the in-flight message is <em>not</em> deleted (while FIFO queues reject stale handles with an error), and calling <code>ChangeMessageVisibility</code> with a stale or expired handle fails with errors such as <code>MessageNotInflight</code> or <code>ReceiptHandleIsInvalid</code> depending on queue state (the local simulator below models this using <code>ReceiptHandleIsInvalid</code>). The key takeaway stays the same: <strong>never</strong> rely on <code>DeleteMessage</code> throwing an error to block duplicate work — by the time Worker-1 finishes, both side effects have already fired, so your consumer must be idempotent.</li>
  <li><strong>No built-in exponential backoff per message:</strong> In BullMQ, you declare <code>backoff: { type: 'exponential', delay: 1000 }</code> once (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a>). In SQS, every retry simply waits for the fixed queue <code>VisibilityTimeout</code> unless your consumer catches transient errors, reads <code>ApproximateReceiveCount</code> (SQS's counter of how many times the message has been received), computes <code>min(max, base * 2^(count - 1) + jitter)</code>, and calls <code>ChangeMessageVisibility</code> inside the <code>catch</code> block. Here <strong>jitter</strong> means adding a small random delay (for example, a random 0–4 seconds) so that if hundreds of messages fail together during a downstream outage, workers do not all retry at the exact same second and trigger a second traffic spike. Concrete numbers with <code>base = 10s</code>, <code>max = 900s</code>, and 0–4s jitter: <code>count = 1</code> → <code>10s</code> (+ jitter = 10–14s), <code>count = 2</code> → <code>20s</code> (+ jitter = 20–24s), <code>count = 3</code> → <code>40s</code> (+ jitter = 40–44s).</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms</span><span class="lz-t">Worker-1 receives LF-801</span><span class="lz-d"><code>receiveCount = 1</code>, hidden for 150 ms. Worker starts a 240 ms email/PDF job without heartbeat.</span></div>
  <div class="lz-step"><span class="lz-k">t = 150 ms</span><span class="lz-t">Visibility expires</span><span class="lz-d">SQS assumes Worker-1 died and makes <code>LF-801</code> visible again while Worker-1 is still running!</span></div>
  <div class="lz-step"><span class="lz-k">t = 172 ms</span><span class="lz-t">Worker-2 grabs duplicate</span><span class="lz-d"><code>receiveCount = 2</code>, fresh handle <code>try2</code>. Now two workers process <code>LF-801</code> simultaneously.</span></div>
  <div class="lz-step"><span class="lz-k">t = 243–293 ms</span><span class="lz-t">Double side effect</span><span class="lz-d">Worker-1 sends email #1 (stale <code>DeleteMessage</code> does not stop Worker-2); Worker-2 sends email #2 &amp; deletes with the latest handle. Fix: heartbeat + idempotent consumer.</span></div>
</div>

<p>Let us run <strong>Demo 1</strong> live in Node.js (<code>chay/job-7-2-sqs/01-mo-phong-visibility-heartbeat-backoff.mjs</code>). Because this authoring machine has no AWS account or LocalStack container, the script implements a simplified in-memory simulator of SQS Standard covering four cases: (A) forgotten heartbeat causing split-brain duplicate email and stale-handle behavior, (B) active <code>ChangeMessageVisibility</code> heartbeat, (C) manual exponential backoff + DLQ after <code>maxReceiveCount = 3</code>, and (D) partial batch failure. Note that specific error strings like <code>ReceiptHandleIsInvalid</code> and the JSON return shape belong to this local simulator (real AWS SQS can return <code>MessageNotInflight</code> or <code>ReceiptHandleIsInvalid</code> depending on state).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally (Node 22+): node chay/job-7-2-sqs/01-mo-phong-visibility-heartbeat-backoff.mjs</span>
<span class="tok-comment">// Simplified local simulator behavior in MiniSQSStandard (not AWS's internal engine):</span>
changeMessageVisibility(receiptHandle, newTimeoutMs) {
  <span class="tok-comment">// Simulator only allows the latest in-flight receiptHandle to extend visibility;</span>
  <span class="tok-comment">// real AWS SQS may return MessageNotInflight or ReceiptHandleIsInvalid for stale handles</span>
  const msg = this.messages.find((m) =&gt; m.activeReceiptHandle === receiptHandle);
  if (!msg) return { ok: false, error: 'ReceiptHandleIsInvalid' };
  msg.visibleAt = Date.now() + newTimeoutMs;
  return { ok: true };
}

deleteMessage(receiptHandle) {
  <span class="tok-comment">// Simulator models SQS Standard's documented caveat: a stale handle can return</span>
  <span class="tok-comment">// success without deleting the message in-flight on another worker (FIFO errors instead)</span>
  const idx = this.messages.findIndex((m) =&gt; m.activeReceiptHandle === receiptHandle);
  if (idx !== -1) {
    this.messages.splice(idx, 1);
    return { ok: true, deleted: true };
  }
  const stale = this.messages.some((m) =&gt; m.issuedHandles.has(receiptHandle));
  if (stale) {
    return { ok: true, deleted: false, note: 'handle cu: request thanh cong nhung khong xoa tin dang in-flight' };
  }
  return { ok: true, deleted: false, note: 'da bi xoa truoc do' };
}</code></pre>

<div class="out">=== CA A: Quen gia han VisibilityTimeout (150ms) khi job chay 240ms ===
[+000ms] Worker-1 nhan LF-801 | receiveCount=1 | handle=rh-lf-mail-a-001-try1
[+172ms] Worker-2 NHAN TRUNG LF-801 | receiveCount=2 | handle=rh-lf-mail-a-001-try2
[+243ms] Worker-1 GUI XONG email cho LF-801
[+243ms] Worker-1 thu gia han muon bang handle cu -&gt; {"ok":false,"error":"ReceiptHandleIsInvalid"}
[+243ms] Worker-1 goi DeleteMessage(rh-lf-mail-a-001-try1) -&gt; {"ok":true,"deleted":false,"note":"handle cu: request thanh cong nhung khong xoa tin dang in-flight"}
[+293ms] Worker-2 GUI LAN 2 email cho LF-801 (DUPLICATE!)
[+293ms] Worker-2 goi DeleteMessage(rh-lf-mail-a-001-try2) -&gt; {"ok":true,"deleted":true}
Trang thai cuoi hang A: {"visible":0,"inFlight":0,"total":0}

=== CA B: Co heartbeat ChangeMessageVisibility (+150ms moi 90ms) ===
[+000ms] Worker-1 nhan LF-802 | receiveCount=1
[+091ms] Worker-1 gia han visibility +150ms -&gt; {"ok":true}
[+172ms] Worker-2 poll luc 170ms -&gt; nhan 0 tin (hang inFlight=1)
[+184ms] Worker-1 gia han visibility +150ms -&gt; {"ok":true}
[+242ms] Worker-1 GUI XONG email cho LF-802 (dung 1 lan)
[+242ms] Worker-1 DeleteMessage -&gt; {"ok":true,"deleted":true}
Trang thai cuoi hang B: {"visible":0,"inFlight":0,"total":0}

=== CA C: Tu cai Exponential Backoff bang ChangeMessageVisibility + DLQ (maxReceiveCount=3) ===
[+000ms] LF-803 loi tam thoi (SMTP 503) o lan 1 -&gt; dat backoff=60ms
[+000ms] LF-POISON loi schema o lan 1/3 -&gt; giu lai cho SQS dem
[+045ms] LF-POISON loi schema o lan 2/3 -&gt; giu lai cho SQS dem
[+067ms] LF-803 loi tam thoi (SMTP 503) o lan 2 -&gt; dat backoff=120ms
[+087ms] LF-POISON loi schema o lan 3/3 -&gt; giu lai cho SQS dem
[+194ms] LF-803 THANH CONG o lan 3 -&gt; DeleteMessage
Sau xu ly -&gt; mainQ={"visible":0,"inFlight":0,"total":0} | DLQ={"visible":1,"inFlight":0,"total":1}
Tin trong DLQ: bookingId=LF-POISON | receiveCountDaQua=3 | tuoiTinGoc=giu nguyen enqueuedAt

=== CA D: Partial Batch Failure (lo 3 tin: 2 thanh cong, 1 loi) ===
Batch item LF-804: OK -&gt; DeleteMessage ngay
Batch item LF-805-ERR: FAIL -&gt; khong xoa, bao ve batchItemFailures
Batch item LF-806: OK -&gt; DeleteMessage ngay
Ket qua bao cao Lambda/Worker: {"batchItemFailures":[{"itemIdentifier":"lf-batch-002"}]}
Sau visibility timeout, chi tin loi quay lai (1 tin): LF-805-ERR#try2</div>

<p><em>(Measured in a single real run on the authoring machine: macOS arm64, Node v26.8.1 — exact millisecond offsets will vary by a few milliseconds on your machine, while the invariants hold every time.)</em> Look closely at <strong>Case C</strong>: <code>LF-803</code> hit a transient SMTP 503 at <code>+000ms</code>, stretched its visibility to <code>60ms</code>, failed again at <code>+067ms</code>, stretched it to <code>120ms</code>, and succeeded cleanly at <code>+194ms</code>. Meanwhile, <code>LF-POISON</code> failed 3 times and moved into <code>DLQ</code> on the next receive check. And in <strong>Case D</strong>, only <code>LF-805-ERR</code> returned for retry — <code>LF-804</code> and <code>LF-806</code> were never re-executed.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Returning a thrown error for an entire SQS batch re-runs every already-succeeded item.</strong> When using <code>ReceiveMessage</code> with <code>MaxNumberOfMessages: 10</code> (or an AWS Lambda SQS trigger without <code>ReportBatchItemFailures</code>), throwing an exception on message #7 aborts the batch before messages #1–#6 are deleted. All 10 messages re-appear after <code>VisibilityTimeout</code>, duplicating side effects for the 6 healthy messages and artificially inflating their <code>ApproximateReceiveCount</code> toward the DLQ. Always delete each successful message individually (or via <code>DeleteMessageBatch</code>) and return <code>batchItemFailures</code> in Lambda.</p></div>

<h3>3. FIFO Queues: MessageGroupId locking, 5-minute dedup, and Head-of-Line Blocking</h3>
<p>Because SQS Standard only offers <em>at-least-once</em> delivery and <em>best-effort ordering</em>, teams moving from BullMQ or RabbitMQ often reach for <strong>SQS FIFO</strong> (queue names ending in <code>.fifo</code>) when AWS's overview highlights <em>"exactly-once processing"</em> and <em>"first-in-first-out delivery"</em>. Both phrases have strict boundaries that you must understand before betting your architecture on them:</p>

<ul>
  <li><strong>Ordering is strictly <em>per <code>MessageGroupId</code></em>, not global:</strong> Three rules govern how SQS FIFO dispatches groups:
    <ul>
      <li><strong>Group lock across consumers:</strong> While Worker-1 holds an in-flight message from group <code>LAB-C301</code>, SQS FIFO locks the rest of <code>LAB-C301</code> from all other consumers until that message is deleted (or its visibility timeout expires).</li>
      <li><strong>Parallelism across different groups:</strong> At the same moment, messages in independent groups like <code>LAB-D402</code> and <code>LAB-E505</code> are dispatched freely in parallel to Worker-2 and Worker-3 with zero blocking.</li>
      <li><strong>Same-group batch on one consumer:</strong> A single <code>ReceiveMessage</code> batch call can still pull multiple ordered messages of the <em>same</em> group to the <em>same</em> consumer, so that consumer must process same-group items sequentially in order.</li>
    </ul>
  </li>
  <li><strong>Head-of-Line Blocking inside a group:</strong> If message #1 of <code>LAB-C301</code> is a poison message stuck retrying 3 times (e.g., 3 × 30s = 90 seconds before moving to the FIFO DLQ), <em>every subsequent message for <code>LAB-C301</code> is frozen behind it</em>. Worse, if a developer lazily sets <code>MessageGroupId: 'global'</code> for every event in the app, the entire FIFO queue collapses into a single-threaded bottleneck!</li>
  <li><strong>Deduplication window is strictly 5 minutes — and producer-side only:</strong> SQS FIFO remembers each <code>MessageDeduplicationId</code> (or the SHA-256 hash of the body when <code>ContentBasedDeduplication=true</code>) for exactly <strong>5 minutes</strong>. Sending the same event again at minute 6 creates a brand-new message. Even within 5 minutes, if a consumer sends an email and crashes 10 ms before calling <code>DeleteMessage</code>, SQS FIFO <em>will</em> re-deliver that message once visibility expires. Therefore, as we proved in <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Lesson 3.1</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>, <strong>SQS FIFO never replaces an idempotent consumer</strong>.</li>
  <li><strong>Throughput ceiling &amp; High-Throughput FIFO:</strong> Standard SQS scales nearly without limit. Classic FIFO queues have a much lower fixed per-queue throughput cap, whereas enabling <strong>High-Throughput mode for FIFO</strong> partitions throughput per <code>MessageGroupId</code> (requiring high-cardinality group IDs like <code>roomId</code> or <code>bookingId</code> to benefit).</li>
</ul>

<p>Visualizing 3 groups × 2 messages at the moment 3 workers each pull their first message:</p>
<table>
  <thead>
    <tr>
      <th><code>MessageGroupId</code></th>
      <th>Message #1 (head of group)</th>
      <th>Message #2 (behind #1)</th>
      <th>Concurrency rule</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>LAB-C301</code></td>
      <td><code>1-BOOK</code> → <strong>Worker-1 in-flight</strong></td>
      <td><code>2-REMIND</code> → <strong>Locked</strong> (waits for <code>1-BOOK</code> delete)</td>
      <td>Same group: strictly sequential</td>
    </tr>
    <tr>
      <td><code>LAB-D402</code></td>
      <td><code>1-BOOK</code> → <strong>Worker-2 in-flight</strong></td>
      <td><code>2-REMIND</code> → <strong>Locked</strong> (waits for <code>1-BOOK</code> delete)</td>
      <td>Different group: runs in parallel with C301</td>
    </tr>
    <tr>
      <td><code>LAB-E505</code></td>
      <td><code>1-BOOK</code> → <strong>Worker-3 in-flight</strong></td>
      <td><code>2-REMIND</code> → <strong>Locked</strong> (waits for <code>1-BOOK</code> delete)</td>
      <td>Different group: runs in parallel with C301 &amp; D402</td>
    </tr>
  </tbody>
</table>

<p>Run <strong>Demo 2</strong> (<code>chay/job-7-2-sqs/02-mo-phong-fifo-group-dedup.mjs</code>) to witness all three properties directly — especially the 3-worker benchmark comparing <code>groupId = 'global'</code> vs <code>groupId = roomId</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally (Node 22+): node chay/job-7-2-sqs/02-mo-phong-fifo-group-dedup.mjs</span>
<span class="tok-comment">// FIFO receive rule: skip any message whose MessageGroupId already has an in-flight item</span>
receiveOne() {
  const now = Date.now();
  const lockedGroups = new Set();
  for (const m of this.queue) {
    if (m.inFlightUntil &gt; now) lockedGroups.add(m.groupId);
  }
  for (const m of this.queue) {
    if (m.inFlightUntil &lt;= now &amp;&amp; !lockedGroups.has(m.groupId)) {
      m.inFlightUntil = now + this.visibilityTimeoutMs;
      m.receiptHandle = 'rh-' + m.messageId + '-' + now;
      return m;
    }
  }
  return null;
}</code></pre>

<div class="out">=== PHAN 1: Cua so chong trung FIFO (150ms tuong duong 5 phut tren AWS) ===
Gui EVT-901 lan 1 -&gt; {"messageId":"fifo-001","sequenceNumber":1,"deduplicated":false}
Gui EVT-901 lan 2 (trong cua so 150ms) -&gt; {"messageId":"fifo-001","deduplicated":true}

=== PHAN 2: Khoa theo MessageGroupId ===
Worker-1 nhan -&gt; group=LAB-C301 | body=C301:BOOK (chua xoa)
Worker-2 nhan -&gt; group=LAB-D402 | body=D402:BOOK (nhom khac chay song song!)
Worker-3 nhan -&gt; (RONG — C301:REMIND bi khoa cho C301:BOOK xoa xong)
Sau khi Worker-1 xoa C301:BOOK, Worker-3 nhan -&gt; group=LAB-C301 | body=C301:REMIND
Gui lai EVT-901 SAU KHI HET cua so 150ms -&gt; {"messageId":"fifo-004","sequenceNumber":4,"deduplicated":false} (FIFO cho qua nhu tin moi!)

=== PHAN 3: Do Head-of-Line Blocking voi 3 worker (moi tin 40ms) ===
1-nhom-global: xong 6 tin voi 3 worker trong 245ms | thu tu: W1:LAB-C301:1-BOOK, W1:LAB-C301:2-REMIND, W1:LAB-D402:1-BOOK, W1:LAB-D402:2-REMIND, W1:LAB-E505:1-BOOK, W1:LAB-E505:2-REMIND
tach-theo-roomId: xong 6 tin voi 3 worker trong 89ms | thu tu: W1:LAB-C301:1-BOOK, W2:LAB-D402:1-BOOK, W3:LAB-E505:1-BOOK, W1:LAB-C301:2-REMIND, W2:LAB-D402:2-REMIND, W3:LAB-E505:2-REMIND</div>

<p>Look at Part 3 (measured in one run on macOS arm64, Node v26.8.1): with 3 idle workers waiting, putting all 6 messages in <code>MessageGroupId = 'global'</code> forced <code>W1</code> to process every single message alone in <strong>245 ms</strong> while <code>W2</code> and <code>W3</code> sat idle! Splitting by <code>roomId</code> let <code>W1</code>, <code>W2</code>, and <code>W3</code> run all three rooms in parallel in <strong>89 ms</strong> (~2.75× faster) while still guaranteeing <code>1-BOOK</code> always finished before <code>2-REMIND</code> within each room.</p>

<h3>4. Production Node.js SDK v3 patterns: Heartbeat, Backoff, Partial Batch &amp; Lambda</h3>
<p>When you write a real SQS producer and consumer in Node.js/TypeScript using AWS SDK v3 (<code>@aws-sdk/client-sqs</code>), here are the two patterns you will actually ship in production. <em>(Illustrative TypeScript code — not executed on the authoring machine because AWS credentials and <code>@aws-sdk/client-sqs</code> are not installed here; the identical state transitions were executed live in Demos 1 and 2 above.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// producer.ts — Send to SQS Standard or FIFO with AWS SDK v3 (illustrative, requires @aws-sdk/client-sqs)</span>
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

const sqs = new SQSClient({ region: process.env.AWS_REGION ?? 'ap-southeast-1' });

export async function enqueueRoomEventFifo(params: {
  queueUrl: string;
  roomId: string;
  eventId: string;
  action: 'BOOK' | 'REMIND' | 'CANCEL';
  bookingId: string;
}) {
  <span class="tok-comment">// Guard against dev accidentally sending to production queue URL</span>
  if (process.env.NODE_ENV !== 'production' &amp;&amp; params.queueUrl.includes('-prod')) {
    throw new Error('Refusing to publish to production SQS queue from non-production env');
  }

  return sqs.send(
    new SendMessageCommand({
      QueueUrl: params.queueUrl,
      <span class="tok-comment">// Pass IDs only — never embed large objects or raw PII (Lesson 1.3)</span>
      MessageBody: JSON.stringify({
        eventId: params.eventId,
        bookingId: params.bookingId,
        action: params.action,
      }),
      <span class="tok-comment">// High-cardinality group key avoids Head-of-Line Blocking across rooms</span>
      MessageGroupId: params.roomId,
      <span class="tok-comment">// Producer-side dedup within SQS FIFO's 5-minute window</span>
      MessageDeduplicationId: params.eventId,
    })
  );
}</code></pre>

<p>Now look at a resilient long-polling worker (for EC2, ECS, or a VPS container) targeting an <strong>SQS Standard queue</strong>, combining <code>WaitTimeSeconds: 20</code>, automatic <strong>heartbeat visibility extension</strong>, <strong>custom exponential backoff with jitter</strong> on transient failures, and <strong>per-item deletion</strong>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// worker.ts — Long-polling SQS Standard worker with heartbeat + backoff + graceful shutdown (illustrative)</span>
<span class="tok-comment">// NOTE: For SQS Standard ONLY! Do NOT run Promise.allSettled on a FIFO batch directly (see note below).</span>
import {
  SQSClient,
  ReceiveMessageCommand,
  ChangeMessageVisibilityCommand,
  DeleteMessageCommand,
  type Message,
} from '@aws-sdk/client-sqs';

const sqs = new SQSClient({ region: process.env.AWS_REGION ?? 'ap-southeast-1' });
const QUEUE_URL = process.env.SQS_QUEUE_URL!;
const VISIBILITY_SEC = 30;
let shuttingDown = false;

process.on('SIGTERM', () =&gt; { shuttingDown = true; });
process.on('SIGINT', () =&gt; { shuttingDown = true; });

function computeBackoffSeconds(receiveCount: number): number {
  const base = Math.min(900, 10 * 2 ** Math.max(0, receiveCount - 1));
  const jitter = Math.floor(Math.random() * 5);
  return base + jitter;
}

async function handleOneMessage(msg: Message, processBooking: (body: unknown) =&gt; Promise&lt;void&gt;) {
  const receiptHandle = msg.ReceiptHandle!;
  const receiveCount = Number(msg.Attributes?.ApproximateReceiveCount ?? '1');

  <span class="tok-comment">// Heartbeat: extend visibility every VISIBILITY_SEC / 2 seconds while job runs</span>
  const timer = setInterval(() =&gt; {
    sqs.send(new ChangeMessageVisibilityCommand({
      QueueUrl: QUEUE_URL,
      ReceiptHandle: receiptHandle,
      VisibilityTimeout: VISIBILITY_SEC,
    })).catch((err) =&gt; console.error('Heartbeat failed:', err.name));
  }, (VISIBILITY_SEC * 1000) / 2);

  try {
    const payload = JSON.parse(msg.Body ?? '{}');
    await processBooking(payload); <span class="tok-comment">// MUST be idempotent by business key (Lesson 3.2)</span>
    await sqs.send(new DeleteMessageCommand({ QueueUrl: QUEUE_URL, ReceiptHandle: receiptHandle }));
  } catch (err: any) {
    <span class="tok-comment">// Transient failure -&gt; stretch visibility for exponential backoff; permanent -&gt; leave short to hit DLQ</span>
    const nextDelay = err?.retryable ? computeBackoffSeconds(receiveCount) : 5;
    await sqs.send(new ChangeMessageVisibilityCommand({
      QueueUrl: QUEUE_URL,
      ReceiptHandle: receiptHandle,
      VisibilityTimeout: nextDelay,
    })).catch(() =&gt; {});
  } finally {
    clearInterval(timer);
  }
}

export async function runWorkerLoop(processBooking: (body: unknown) =&gt; Promise&lt;void&gt;) {
  while (!shuttingDown) {
    const { Messages = [] } = await sqs.send(new ReceiveMessageCommand({
      QueueUrl: QUEUE_URL,
      MaxNumberOfMessages: 10,
      WaitTimeSeconds: 20, <span class="tok-comment">// Long polling: avoids empty-poll billing storms</span>
      MessageSystemAttributeNames: ['ApproximateReceiveCount'],
    }));
    <span class="tok-comment">// SQS Standard only: process items in parallel so one failure never re-queues healthy siblings</span>
    await Promise.allSettled(Messages.map((m) =&gt; handleOneMessage(m, processBooking)));
  }
}</code></pre>

<div class="callout warn"><p><strong>Important — Standard vs FIFO in <code>worker.ts</code>:</strong> Calling <code>Promise.allSettled(Messages.map(...))</code> is safe <strong>only for SQS Standard queues</strong>. If you point this exact loop at an <strong>SQS FIFO</strong> queue, a single batch may contain multiple messages sharing the same <code>MessageGroupId</code> — running them concurrently breaks per-group ordering! For FIFO queues, also request <code>'MessageGroupId'</code> in <code>MessageSystemAttributeNames</code>, group the batch by <code>MessageGroupId</code>, run messages <strong>sequentially</strong> within each group (stopping that group on first failure), and run different groups in parallel.</p></div>

<p>If your consumer runs on <strong>AWS Lambda</strong> instead of a long-lived Node process, AWS handles long polling and deletion for you — provided you enable <code>FunctionResponseTypes: ["ReportBatchItemFailures"]</code> on the Event Source Mapping and return only the failed IDs. Note that the snippet below is for an <strong>SQS Standard queue</strong>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// lambda-handler.ts — Partial batch failure for AWS Lambda + SQS Standard ONLY (illustrative)</span>
import type { SQSEvent, SQSBatchResponse } from 'aws-lambda';

export async function handler(event: SQSEvent): Promise&lt;SQSBatchResponse&gt; {
  const batchItemFailures: { itemIdentifier: string }[] = [];

  for (const record of event.Records) {
    try {
      const data = JSON.parse(record.body);
      await processLabFlowNotificationIdempotently(data);
    } catch (err) {
      console.error('Failed record', record.messageId, err);
      batchItemFailures.push({ itemIdentifier: record.messageId });
      <span class="tok-comment">// Standard queue only: safe to continue to later records.</span>
      <span class="tok-comment">// On FIFO, STOP at first failure and return this record + all remaining records in batchItemFailures!</span>
    }
  }
  <span class="tok-comment">// Lambda deletes all OTHER records and leaves only batchItemFailures to retry / move to DLQ</span>
  return { batchItemFailures };
}</code></pre>

<p><strong>FIFO rule for Lambda <code>ReportBatchItemFailures</code>:</strong> The loop above is valid <strong>only for SQS Standard</strong>. On an <strong>SQS FIFO</strong> queue, continuing after an error lets later records in the same <code>MessageGroupId</code> run and get deleted ahead of the failed record, breaking strict order. For FIFO queues, as soon as a record fails, you must <strong>stop processing subsequent records</strong> (for that group or the rest of the batch) and return both the failed record and <strong>every remaining unprocessed record</strong> in <code>batchItemFailures</code> so Lambda preserves FIFO ordering on retry.</p>

<h3>5. Live comparison: BullMQ 5 Lock &amp; Deduplication vs Amazon SQS</h3>
<p>To lock the differences into muscle memory, let us run <strong>Demo 3</strong> (<code>chay/job-7-2-sqs/03-doi-chieu-bullmq-lock-vs-sqs.mjs</code>) on real <strong>BullMQ 5.81.6 + Redis 8.2.2</strong> (temporary local instance on port <code>18636</code>). Watch three things BullMQ gives you automatically out of the box that you had to build or configure manually in SQS:</p>
<ol>
  <li><strong>Auto-renewing Redis lock:</strong> With <code>lockDuration: 300</code> ms and a job taking <code>520</code> ms, we inspect Redis's <code>PTTL bull:labflow-sqs-compare:1:lock</code> mid-flight and see BullMQ automatically extending the TTL so the job runs exactly once.</li>
  <li><strong>Time-window deduplication:</strong> BullMQ 5's <code>deduplication: { id, ttl: 400 }</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>) mirrors SQS FIFO's 5-minute deduplication window: duplicates within the window return the original job ID, and arrivals after the window create a new job.</li>
  <li><strong>Built-in exponential backoff + <code>failed</code> set on the same Redis:</strong> No manual <code>ChangeMessageVisibility</code> math and no separate DLQ resource required for basic failure retention.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally (requires redis-server on PATH): node chay/job-7-2-sqs/03-doi-chieu-bullmq-lock-vs-sqs.mjs</span>
const worker = new Worker(
  QUEUE_NAME,
  async (job) =&gt; {
    if (job.name === 'long-report') {
      const lockKey = 'bull:' + QUEUE_NAME + ':' + job.id + ':lock';
      await sleep(180);
      const ttl1 = await inspectRedis.pttl(lockKey); <span class="tok-comment">// BullMQ auto-renewed!</span>
      await sleep(200);
      const ttl2 = await inspectRedis.pttl(lockKey); <span class="tok-comment">// Still alive past 300ms!</span>
      await sleep(140);
      return { ok: true };
    }
    <span class="tok-comment">// ... confirm-mail &amp; always-fail branches ...</span>
  },
  { connection, concurrency: 2, lockDuration: 300, stalledInterval: 150, maxStalledCount: 2 }
);</code></pre>

<div class="out">=== PHAN 1: BullMQ tu dong gia han lock (lockDuration=300ms, job chay 520ms) ===
[+0011ms] Worker bat dau LF-LONG-1 (lan #1, lockDuration=300ms)
[+0192ms] O 180ms: lock key van song, PTTL=261ms (da duoc auto-renew!)
[+0394ms] O 380ms (&gt; 300ms): lock key van song, PTTL=212ms
[+0535ms] Worker hoan tat LF-LONG-1 sau ~520ms
Tong so lan chay LF-LONG-1: 1 (khong bi chay trung nhu SQS quen heartbeat)

=== PHAN 2: BullMQ deduplication { id, ttl: 400 } vs cua so 5 phut SQS FIFO ===
[+0661ms] Xu ly confirm-mail | jobId=2 | dedup=lan-1
Gui trong cua so 400ms -&gt; d1.id=2 | d2.id=2 (trung id -&gt; khong tao job moi)
Gui sau 480ms (het ttl) -&gt; d3.id=4 (tao job moi va chay lai!)
[+1143ms] Xu ly confirm-mail | jobId=4 | dedup=lan-3-het-ttl

=== PHAN 3: BullMQ exponential backoff co san + failed set ===
[+1264ms] LF-POISON-BULL that bai o lan 1/3
[+1363ms] LF-POISON-BULL that bai o lan 2/3
[+1519ms] LF-POISON-BULL that bai o lan 3/3
Dem trang thai BullMQ: {"completed":3,"failed":1,"waiting":0,"delayed":0,"paused":0}
Job trong failed set (Redis): LF-POISON-BULL(attempts=3, reason=SMTP_550_INVALID_RECIPIENT)
So khoa Redis BullMQ tao cho 1 hang doi (10 khoa): bull:labflow-sqs-compare:1, bull:labflow-sqs-compare:2, bull:labflow-sqs-compare:4, bull:labflow-sqs-compare:5, bull:labflow-sqs-compare:completed, bull:labflow-sqs-compare:events ...</div>

<p><em>(Measured on the authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — one real run; exact timestamps vary slightly, while PTTL auto-renewal, deduplication IDs, and final counts remain deterministic.)</em> Notice how at <code>+394ms</code> (well past the <code>300ms</code> <code>lockDuration</code>), the lock key still had <code>PTTL=212ms</code> left because BullMQ's lock manager refreshed it automatically — no manual heartbeat code needed. Of course, remember <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>: if you block the Node.js event loop with heavy synchronous CPU loops, <em>neither</em> BullMQ's auto-renew timer <em>nor</em> SQS's <code>setInterval</code> heartbeat can fire!</p>

<h3>6. SQS's cloud siblings ("and friends"): Cloudflare Queues, GCP Pub/Sub, Azure Service Bus &amp; QStash</h3>
<p>In real jobs and outsourcing projects (like FPT Software), clients do not always run on AWS. You will encounter four major siblings of SQS — every one of them shares the same core ideas (visibility/ack deadline, retries, DLQ, idempotent consumer), just packaged for a different cloud ecosystem:</p>

<table>
  <thead>
    <tr>
      <th>Service</th>
      <th>Ecosystem &amp; Model</th>
      <th>Lock / Retry / DLQ mechanism</th>
      <th>Best fit for Node.js teams</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Amazon SQS</strong></td>
      <td>AWS · Point-to-point pull HTTP queue (Standard &amp; FIFO). Pair with <strong>SNS → SQS</strong> for fan-out (<a href="/courses/cloud-aws/learn?lessonSlug=aws-9-2-sns">AWS 9.2</a>).</td>
      <td>Visibility Timeout (no auto-renew), manual backoff via <code>ChangeMessageVisibility</code>, separate DLQ + built-in Redrive.</td>
      <td>Systems already on AWS (ECS, EKS, Lambda) needing near-zero ops, Multi-AZ durability, and pay-per-request pricing.</td>
    </tr>
    <tr>
      <td><strong>Cloudflare Queues</strong></td>
      <td>Cloudflare · Integrated with Cloudflare Workers (push batch to Worker or HTTP pull consumer).</td>
      <td>Batch ack/retry (<code>msg.ack()</code> / <code>msg.retry({ delaySeconds })</code>), configurable max retries and Dead-Letter Queue, zero egress fees.</td>
      <td>Apps already using Cloudflare Workers/Pages/R2 (<a href="/courses/object-storage">Object Storage</a>) that want serverless background work without running a VPS/Redis.</td>
    </tr>
    <tr>
      <td><strong>Google Cloud Pub/Sub</strong> (and <strong>Cloud Tasks</strong>)</td>
      <td>GCP · Pub/Sub is 1-topic → many-subscriptions (like SNS+SQS combined); Cloud Tasks is an HTTP task queue with schedules &amp; rate limits.</td>
      <td>Pub/Sub uses <em>ack deadline</em> (like visibility timeout), optional <em>ordering key</em> (like FIFO group ID), exponential retry policy, and dead-letter topic.</td>
      <td>GCP backends, event fan-out across microservices, or calling HTTP endpoints with per-queue rate limits (Cloud Tasks).</td>
    </tr>
    <tr>
      <td><strong>Azure Service Bus</strong> (vs Queue Storage)</td>
      <td>Microsoft Azure · Queue Storage = simple SQS Standard; Service Bus = enterprise broker (Queues + Topics/Subscriptions + Sessions).</td>
      <td>Peek-Lock lease (renewable), built-in DLQ sub-queue on every queue/subscription, <em>Sessions</em> for strict FIFO ordering.</td>
      <td>Enterprise .NET/Java/Node shops on Azure needing topics, filters, sessions, and rich AMQP support.</td>
    </tr>
    <tr>
      <td><strong>Upstash QStash</strong></td>
      <td>Serverless / Edge (Vercel, Next.js, Cloudflare) · HTTP push queue with signed webhooks.</td>
      <td>Sends HTTP POST to your API route, retries automatically with backoff on non-2xx, supports delays, schedules, and DLQ inspection.</td>
      <td>Pure serverless Next.js/Edge projects that cannot run a long-lived BullMQ worker process at all.</td>
    </tr>
  </tbody>
</table>

<p>And how does <strong>Amazon SQS</strong> stack up directly against <strong>BullMQ 5 (Redis)</strong> and <strong>RabbitMQ</strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>)? Keep this mental map handy — we will add <strong>Apache Kafka</strong> in <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a> and build the full selection matrix in <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>:</p>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>BullMQ 5 (Redis)</th>
      <th>RabbitMQ (AMQP)</th>
      <th>Amazon SQS</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Operations burden</strong></td>
      <td>You manage Redis (RAM, persistence, <code>noeviction</code>, backups).</td>
      <td>You manage broker cluster, Erlang RAM/disk alarms, upgrades.</td>
      <td><strong>Fully managed</strong> (serverless, Multi-AZ replicated by AWS).</td>
    </tr>
    <tr>
      <td><strong>Rich job features</strong></td>
      <td>Built-in flows, priorities, rate limiter, job schedulers, auto-renew lock, exponential backoff.</td>
      <td>Rich exchange routing (<code>direct</code>/<code>topic</code>/<code>fanout</code>), prefetch QoS; delays need plugins or TTL wait-queues.</td>
      <td>Simple queue primitives: delay up to 15 min, FIFO groups, DLQ redrive; fan-out needs SNS (<a href="/courses/cloud-aws/learn?lessonSlug=aws-9-2-sns">AWS 9.2</a>), cron needs EventBridge (<a href="/courses/cloud-aws/learn?lessonSlug=aws-9-3-eventbridge">AWS 9.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Latency profile</strong></td>
      <td>Lowest — in-memory Redis over a persistent local/LAN TCP connection (benchmark in your setup).</td>
      <td>Low — persistent AMQP TCP channel inside the same VPC/network (varies by topology and durability mode; measure locally).</td>
      <td>Higher than in-network Redis/AMQP — each operation is an HTTPS API round-trip to AWS endpoints (depends on region and network path; benchmark directly).</td>
    </tr>
    <tr>
      <td><strong>Max retention &amp; size</strong></td>
      <td>Bounded by Redis RAM.</td>
      <td>RAM/disk on broker; long queues degrade memory if unmanaged.</td>
      <td>Up to <strong>14 days</strong> retention; payload up to <strong>1 MiB</strong> (older apps still keep &lt; 256 KiB; large files go to S3/R2).</td>
    </tr>
    <tr>
      <td><strong>Cost model</strong></td>
      <td>Fixed VPS / managed Redis cost (zero marginal per-job fee).</td>
      <td>Fixed broker instance cost.</td>
      <td>Pay per request (each 64 KiB chunk = 1 request; empty short polls also billed).</td>
    </tr>
  </tbody>
</table>

<h3>7. "What if…?" scenarios, real incidents, the attacker's angle, and cuongthai.com</h3>
<p>Before shipping a cloud queue to production, walk through four classic failure scenarios:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if a worker's event loop freezes while holding an SQS message?</div><div class="lz-nsub">Even if you wrote a <code>setInterval</code> heartbeat calling <code>ChangeMessageVisibility</code>, a synchronous CPU loop (e.g., resizing a huge image on the main thread) blocks the timer from firing. Visibility expires → a second worker grabs the same job → duplicate execution. Offload CPU-heavy work to worker threads/child processes, and always keep business handlers idempotent.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if the DLQ's <code>MessageRetentionPeriod</code> equals the main queue's (both 4 days)?</div><div class="lz-nsub">On SQS Standard, a message's expiration clock starts when it enters the <strong>source queue</strong> — it does <em>not</em> reset upon moving to the DLQ! If a message bounces into the DLQ on Friday afternoon after sitting in backlog, it can vanish silently over the weekend before Monday's on-call engineer opens the console. Always set DLQ retention longer than the source queue (e.g., source 4 days, DLQ 14 days).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if you redrive 50,000 DLQ messages back to the main queue at full speed?</div><div class="lz-nsub">A sudden flood of 50,000 messages slams downstream databases, SMTP relays, or third-party APIs — reproducing the very outage that filled the DLQ in the first place. Always inspect a sample first (verify the bug is truly fixed!), then run SQS Redrive with a conservative velocity cap (<code>MaxNumberOfMessagesPerSecond</code>) while watching error metrics.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a developer's laptop <code>.env</code> accidentally points to the production SQS URL?</div><div class="lz-nsub">Unlike a local Redis bound to <code>127.0.0.1</code> inside a VPS, SQS is reachable over public HTTPS with valid IAM credentials. A local worker polling the production queue will <strong>steal real customer messages</strong>, fail or run against a local database, and call <code>DeleteMessage</code> — permanently erasing production jobs!</div></div></div>
</div>

<p>That fourth scenario is not theoretical. Look at three documented real-world lessons that directly govern how you operate cloud queues:</p>
<ul>
  <li><strong>Real incident on <code>cuongthai.com</code> (10/10/2026 — dev/prod environment cross-wiring):</strong> The actual incident involved storage and email only: running local dev/test scripts with live Cloudflare R2 production credentials left 98 test files inside the production bucket and triggered real automated report emails to fake addresses, causing dozens of bounces. <em>Applying the same lesson to cloud queues:</em> although the 10/10/2026 incident did not involve SQS, the exact same <code>.env</code> cross-wiring mistake carries an analogous — and potentially harsher — risk on SQS, where a dev consumer polling a production queue could pull and <code>DeleteMessage</code> live customer jobs. Defense: separate AWS accounts (or strict least-privilege IAM roles per environment, see <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-3-toi-thieu">AWS 1.3</a>), name queues with explicit environment suffixes (<code>-dev</code> / <code>-prod</code>), and enforce a startup guard rejecting production URLs outside production.</li>
  <li><strong>Real incident — GitLab.com database outage (31/01/2017, official postmortem 10/02/2017):</strong> When an incident forced recovery from scheduled backups, engineers discovered scheduled <code>pg_dump</code> jobs had been failing silently and error alert emails were rejected by DMARC. Apply that exact lesson to SQS DLQs: a DLQ without a CloudWatch alarm on <code>ApproximateNumberOfMessagesVisible &gt; 0</code> and <code>ApproximateAgeOfOldestMessage</code> is just a silent trash bin where broken orders rot unnoticed.</li>
  <li><strong>Industry standard — Stripe Engineering (2017, Idempotency Keys):</strong> Stripe's famous write-up explains why retries across unreliable networks make client-supplied idempotency keys mandatory. Whether you use SQS Standard (at-least-once) or SQS FIFO (5-minute producer dedup only), every mutation consumer must enforce a business-level unique key in PostgreSQL/Prisma (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — The attacker's angle: Queue Poisoning, Bill Amplification ("Denial of Wallet"), and Message Stealing.</strong> Cloud queues are exposed over HTTPS and billed per request, creating three attack vectors you rarely see on a local VPS Redis:<br>1. <strong>Denial of Wallet via unthrottled producers:</strong> If a public HTTP route enqueues user-controlled payloads straight into SQS without rate limiting or size caps, an attacker can flood large payloads (every 64 KiB chunk bills as a separate request) and trigger thousands of downstream Lambda invocations — turning a spam spike into a surprise cloud bill.<br>2. <strong>Message Stealing &amp; data leak via over-broad IAM:</strong> Any leaked IAM key with <code>sqs:ReceiveMessage</code> + <code>sqs:DeleteMessage</code> lets an attacker both read sensitive fields (if you broke Lesson 1.3 and shoved PII/tokens into the body) and silently wipe out legitimate business jobs. Always apply least-privilege IAM policies, keep Server-Side Encryption (SSE-SQS or SSE-KMS) enabled, and pass only opaque IDs.<br>3. <strong>Malformed Poison Injection:</strong> Treat every SQS message body as untrusted input — validate with a strict schema (e.g., Zod) before touching the database, and route unparseable payloads directly to a DLQ or quarantine log instead of letting them crash-loop your workers.</p></div>

<div class="note-ct"><strong>Reality check for <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> runs on a single 6 GB RAM VPS behind Cloudflare (DNS + proxy + R2), with Next.js, Express/TypeScript, PostgreSQL, and Redis already inside one Docker Compose stack. For this architecture, <strong>BullMQ on the local Redis container is strictly better than Amazon SQS</strong>: zero extra cloud account, low local-network latency, no per-request billing, and built-in flows/schedulers/backoff — while still solving Cloudflare's ~100–125 s timeout (error 524) by offloading slow AI and media jobs to background workers. When <em>would</em> <code>cuongthai.com</code> (or your capstone/OJT app) graduate to a cloud queue? If you move background workers off the VPS onto serverless compute (AWS Lambda or Cloudflare Workers, which cannot hold persistent TCP pools to a single VPS Redis), or when a company team requires Multi-AZ managed durability without maintaining Redis clusters.</div>

<h3>8. How companies run SQS &amp; cloud queues in production</h3>
<p>When you start your OJT or junior backend role on an AWS or cloud-native team, expect these five operational rules to be enforced in code reviews and Terraform/CDK templates:</p>
<ol>
  <li><strong>Infrastructure-as-Code pairs (Queue + DLQ + Alarms together):</strong> Nobody creates a queue by clicking in the AWS Console. Every Terraform/CDK module provisions the main queue, its matching-type DLQ (Standard → Standard, FIFO → FIFO), <code>ReceiveMessageWaitTimeSeconds = 20</code> (long polling default), DLQ retention set to 14 days (longer than the main queue's 4 days), and CloudWatch alarms on <code>ApproximateAgeOfOldestMessage</code> (lag) and DLQ depth &gt; 0 (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>).</li>
  <li><strong>Sizing <code>VisibilityTimeout</code> deliberately:</strong> AWS's official guidance for Lambda triggers is setting <code>VisibilityTimeout</code> to at least <strong>6× the Lambda function timeout</strong> (to leave room for internal retries and concurrency throttling). For ECS/EC2 workers with variable runtimes, set a moderate initial timeout (e.g., 60s) plus a heartbeat extender (and a hard upper wall-clock cap so a hung process does not extend forever!).</li>
  <li><strong>SNS → SQS fan-out + Outbox for reliability:</strong> Because SQS is point-to-point, microservices pair a PostgreSQL Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>) publishing to an <strong>SNS topic</strong> (or EventBridge bus), with each downstream service owning its own dedicated SQS queue subscribed to that topic. That way Email, Billing, and Analytics never block or starve each other.</li>
  <li><strong>Safe DLQ Redrive runbook:</strong> (1) Silence paging only after acknowledging the alarm; (2) peek 3–5 messages from the DLQ without deleting to classify root cause (downstream outage vs code bug vs poison payload); (3) deploy and verify the fix; (4) start a <strong>rate-limited redrive</strong> (e.g., 10–50 msg/sec) rather than dumping the entire DLQ at once; (5) archive or purge confirmed unrecoverable spam payloads with an audit note.</li>
  <li><strong>PR review checklist for every SQS consumer:</strong> Does the handler tolerate receiving the exact same message twice? Does it handle partial batch failures cleanly? Are transient errors (503, timeout) separated from permanent errors (400, schema invalid)? Does the worker stop polling and finish in-flight messages gracefully on <code>SIGTERM</code>?</li>
</ol>

<h3>9. What interviewers will ask</h3>
<p>Cloud queues — especially Amazon SQS — show up constantly in backend Node.js and AWS interviews:</p>

<ol>
  <li><strong>[Intern / Fresher] "How does SQS's Visibility Timeout work, and how is it different from BullMQ's lock?"</strong>
    <ul>
      <li><em>Model answer:</em> When a consumer calls <code>ReceiveMessage</code>, SQS hides the message for <code>VisibilityTimeout</code> seconds instead of deleting it. If the worker crashes before calling <code>DeleteMessage</code>, the message reappears for another worker once the timer expires. Unlike BullMQ's <code>Worker</code> (which automatically renews its Redis lock in the background), raw SQS SDK consumers do <em>not</em> auto-extend visibility — for long tasks, you must explicitly call <code>ChangeMessageVisibility</code> as a heartbeat.</li>
      <li><em>Follow-up "why":</em> "What happens if your job takes 45 seconds and <code>VisibilityTimeout</code> is 30 seconds without heartbeat?" → At second 30, a second worker picks up the same message and both run concurrently, causing duplicate side effects unless your handler is idempotent.</li>
      <li><em>Common mistake:</em> Saying "SQS deletes the message when a consumer receives it" or assuming <code>VisibilityTimeout</code> automatically kills a slow worker (it never kills your code — it only makes the message visible again!).</li>
    </ul>
  </li>
  <li><strong>[Junior 1–2 years] "Your team switched to SQS FIFO for 'exactly-once' billing emails, yet customers still got duplicate emails. Why?"</strong>
    <ul>
      <li><em>Model answer:</em> SQS FIFO's deduplication only suppresses duplicate <code>SendMessage</code> calls within a <strong>5-minute window</strong> on the producer side. Duplicates still happen if (a) the same business event is re-sent after 5 minutes, or (b) a consumer sends the email and crashes (or exceeds <code>VisibilityTimeout</code>) before calling <code>DeleteMessage</code>, causing SQS FIFO to re-deliver the same message. Consumer-side idempotency using a unique business key in the database is still mandatory.</li>
      <li><em>Follow-up "why":</em> "Why did throughput suddenly drop after moving to SQS FIFO?" → Likely because every message used a single constant <code>MessageGroupId</code> (causing Head-of-Line Blocking across the whole queue) instead of partitioning by entity ID (e.g., <code>userId</code> or <code>roomId</code>).</li>
      <li><em>Common mistake:</em> Answering "FIFO means guaranteed exactly-once end-to-end, so idempotency isn't needed."</li>
    </ul>
  </li>
  <li><strong>[Mid 2–3 years] "SQS doesn't have built-in exponential backoff like BullMQ. How do you implement retry backoff and avoid re-running healthy items in a batch of 10?"</strong>
    <ul>
      <li><em>Model answer:</em> Read <code>ApproximateReceiveCount</code> on each message; when catching a transient error, compute <code>min(max, base * 2^(count - 1) + jitter)</code> and call <code>ChangeMessageVisibility</code> to delay only that failed message. For batches of 10, process items independently, delete every succeeded item immediately (or via <code>DeleteMessageBatch</code>), and in AWS Lambda enable <code>ReportBatchItemFailures</code> returning only the failed <code>messageId</code>s.</li>
      <li><em>Follow-up "why":</em> "Why not set <code>DelaySeconds</code> by re-sending the message to the queue?" → Re-sending creates a brand-new message with <code>ApproximateReceiveCount = 1</code>, which breaks SQS's built-in <code>maxReceiveCount</code> counter and prevents poison messages from ever reaching the DLQ!</li>
      <li><em>Common mistake:</em> Re-enqueueing failed messages manually without tracking attempt counts (creating an infinite retry loop and burning cloud bills).</li>
    </ul>
  </li>
  <li><strong>[Senior 3+ years] "We already run BullMQ on Redis on our VPS. When is it actually worth migrating to Amazon SQS (or Cloudflare Queues), and what hidden pitfalls come with the move?"</strong>
    <ul>
      <li><em>Model answer:</em> Migrate when operational overhead or architecture demands it: e.g., moving workers to serverless (Lambda / Cloudflare Workers) where persistent Redis TCP connections do not fit, needing Multi-AZ managed durability and 14-day buffer retention without managing Redis HA clusters, or decoupling cross-language AWS microservices via SNS → SQS. Hidden pitfalls include losing BullMQ's rich primitives (priority queues, parent–child flows, rate limiters, low local-network latency), paying for short-polling or 64 KiB payload chunks, DLQ retention-clock expiry on Standard queues, and IAM isolation so dev environments can never pull from production queues.</li>
      <li><em>Follow-up "why":</em> "What if one event must reach three independent services — can SQS alone do that?" → No, SQS is point-to-point (one consumer deletes the message for everyone). Put an SNS topic (or EventBridge rule) in front fanning out to three separate SQS queues — or evaluate Kafka (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a>) if replayable log history is needed.</li>
      <li><em>Common mistake:</em> Claiming "SQS is always better than BullMQ because it's AWS" without weighing latency, cost model, or lost BullMQ features.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Run all three demos locally:</strong> Execute <code>node chay/job-7-2-sqs/01-mo-phong-visibility-heartbeat-backoff.mjs</code>, <code>node chay/job-7-2-sqs/02-mo-phong-fifo-group-dedup.mjs</code>, and <code>node chay/job-7-2-sqs/03-doi-chieu-bullmq-lock-vs-sqs.mjs</code> (requires <code>redis-server</code> on your machine; on Node 22 older than 22.18, plain <code>.mjs</code> runs directly with no extra flags). Read the exact timestamps in Case A vs Case B and Part 3 of Demo 2.</li>
  <li><strong>Trigger a stale-handle expiration in Demo 1:</strong> Copy <code>chay/job-7-2-sqs/01-mo-phong-visibility-heartbeat-backoff.mjs</code> to a scratch file and change the heartbeat interval in <code>runCaseB()</code> from <code>90</code> ms to <code>180</code> ms (longer than <code>visibilityTimeoutMs: 150</code>). Re-run and observe <code>Worker-2</code> grabbing <code>LF-802</code> while <code>Worker-1</code> receives the simulator's <code>{"ok":false,"error":"ReceiptHandleIsInvalid"}</code> on its late heartbeat.</li>
  <li><strong>Add a 4th room &amp; measure FIFO scaling:</strong> In a copy of <code>chay/job-7-2-sqs/02-mo-phong-fifo-group-dedup.mjs</code>, add <code>LAB-F606</code> (2 events) to <code>items</code> in <code>benchGrouping()</code>, and increase to 4 workers by adding <code>worker('W4')</code> inside <code>await Promise.all([worker('W1'), worker('W2'), worker('W3')])</code> on line 134 of <code>benchGrouping()</code>. Record the wall-clock difference between <code>1-nhom-global</code> and <code>tach-theo-roomId</code>, and verify that <code>1-BOOK</code> always precedes <code>2-REMIND</code> for every room.</li>
  <li><strong>Add jitter to exponential backoff in Demo 1:</strong> In <code>runCaseC()</code> of your scratch copy of <code>01-mo-phong-visibility-heartbeat-backoff.mjs</code>, update <code>backoffMs</code> to add random jitter (<code>Math.floor(Math.random() * 25)</code>) and cap it with <code>Math.min(200, ...)</code>, then verify <code>LF-803</code> still succeeds on attempt 3 while <code>LF-POISON</code> lands in <code>dlq</code>.</li>
</ol>
<p><strong>Done when:</strong> All three scripts exit with code <code>0</code> cleanly (no hanging Redis process); your modified Case B reproduces <code>ReceiptHandleIsInvalid</code> and duplicate receipt by Worker-2; your 4-room FIFO benchmark completes at least 2.5× faster with <code>roomId</code> grouping than with <code>global</code> (theoretical maximum is 4×, because timer and polling overhead keep measured speedup below the theoretical ceiling) while preserving strict per-room order.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Visibility Timeout</span><span class="v">The period a received SQS message stays hidden from other consumers before reappearing if not deleted.</span></div>
  <div class="kv"><span class="k">ReceiptHandle</span><span class="v">A unique token tied to one specific receive attempt, required to call <code>DeleteMessage</code> or <code>ChangeMessageVisibility</code>.</span></div>
  <div class="kv"><span class="k">ChangeMessageVisibility (Heartbeat)</span><span class="v">API call used either to extend processing time for a slow job or to set a custom retry backoff delay.</span></div>
  <div class="kv"><span class="k">MessageGroupId</span><span class="v">The FIFO ordering partition key: messages in the same group stay strictly ordered, while different groups run in parallel.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking</span><span class="v">A slow or failing message at the front of a FIFO group stalling every message queued behind it in that group.</span></div>
  <div class="kv"><span class="k">RedrivePolicy &amp; DLQ</span><span class="v">Configuration moving a message to a Dead-Letter Queue once <code>ApproximateReceiveCount</code> exceeds <code>maxReceiveCount</code>, plus rate-limited Redrive back after fixing the bug.</span></div>
  <div class="kv"><span class="k">Partial Batch Failure</span><span class="v">Deleting succeeded messages in a batch while returning only failed item IDs (<code>batchItemFailures</code>) so healthy messages are not re-run.</span></div>
  <div class="kv"><span class="k">Long Polling (<code>WaitTimeSeconds</code>)</span><span class="v">Holding a <code>ReceiveMessage</code> request open up to 20 seconds until messages arrive, cutting empty-response billing and latency.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Cloud queues trade latency and rich primitives for zero broker ops:</strong> Amazon SQS (and siblings Cloudflare Queues, GCP Pub/Sub, Azure Service Bus, QStash) remove Redis/RabbitMQ cluster management and charge per request over HTTPS.</li>
  <li><strong>Visibility Timeout is NOT an auto-renewing lock:</strong> Unlike BullMQ's automatic <code>LockManager</code>, raw SQS consumers must actively call <code>ChangeMessageVisibility</code> as a heartbeat for long jobs — and must stay idempotent because visibility expiry lets another worker process the same message concurrently (and you cannot rely on stale <code>DeleteMessage</code> calls throwing an error to stop duplicates).</li>
  <li><strong>Backoff and batch isolation are your responsibility:</strong> Compute exponential backoff with jitter via <code>ChangeMessageVisibility</code> (never by re-sending, which resets <code>ApproximateReceiveCount</code>), and always delete per succeeded item or return <code>batchItemFailures</code> in Lambda.</li>
  <li><strong>SQS FIFO is per-group ordered and 5-minute producer-deduped:</strong> Pick high-cardinality <code>MessageGroupId</code> values (like <code>roomId</code>) to avoid Head-of-Line Blocking, and keep consumer-side DB idempotency because FIFO does not prevent post-crash duplicates.</li>
  <li><strong>Guard your DLQ and environments:</strong> Set DLQ retention longer than the source queue (Standard retention clock does not reset), alert on DLQ depth &gt; 0 and oldest message age, redrive slowly, and isolate dev/prod IAM so laptops can never steal live jobs.</li>
  <li><strong>What comes next:</strong> Up to now, every system (BullMQ, RabbitMQ, SQS) deletes a message once consumed. In <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3 — Kafka: a log, not a queue</a>, you will see what changes when messages stay in an append-only log that multiple consumer groups can replay — and then put all four systems head-to-head in <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>.</li>
</ul>

<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS Developer Guide (Official AWS Docs)</span><span class="lc-sub">Authoritative reference for Visibility Timeout, ReceiptHandle semantics, FIFO MessageGroupId &amp; 5-minute deduplication, DLQ Redrive, and quotas.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐂</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for BullMQ 5 Worker lock auto-renewal (<code>lockDuration</code>, <code>stalledInterval</code>), <code>deduplication</code> TTL windows, and built-in backoff strategies.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency (2017)</span><span class="lc-sub">Why business-level idempotency keys remain mandatory even when your queue offers FIFO or delivery guarantees.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">A real-world reminder that silent background failures and unmonitored alerts turn safety nets (backups or DLQs) into illusions.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.2 · Các hệ thống hàng đợi khác</span>
<h2>Hàng đợi trên cloud: Amazon SQS, họ hàng, và khác gì với BullMQ</h2>
<p class="lead">Với BullMQ trên Redis hay RabbitMQ trong Docker (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>), bạn là người tự nuôi broker: tự vá lỗi, tự canh RAM, tự lo ổ đĩa đầy lúc 3 giờ sáng. <strong>Hàng đợi quản lý trên cloud (cloud-managed queue)</strong> — dẫn đầu là <strong>Amazon SQS</strong> cùng họ hàng như Cloudflare Queues, Google Cloud Pub/Sub, Azure Service Bus và Upstash QStash — đổi ngược thế cờ: bạn chỉ gọi API HTTPS, trả tiền theo lượt gửi/nhận, còn hãng cloud tự gánh phần lưu trữ phân tán. Bài này đi sâu xuống dưới lớp lệnh CLI cơ bản để đối chiếu trực diện <strong>Visibility Timeout với Lock của BullMQ</strong>, bóc tách bẫy <strong>FIFO Head-of-Line Blocking và cửa sổ chống trùng 5 phút</strong>, tự tay cài <strong>gia hạn heartbeat, backoff lũy thừa, DLQ redrive và lỗi từng phần theo lô (partial batch failure)</strong>, và vẽ bản đồ hệ sinh thái cloud queue giúp bạn chọn đúng công cụ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">Cloud Fundamentals (AWS) 9.1 (Hàng đợi SQS: standard, FIFO và dead-letter)</a>: thao tác nền tảng bằng AWS CLI / LocalStack để tạo hàng Standard và FIFO, đo short polling vs long polling, gắn RedrivePolicy DLQ cơ bản và viết consumer idempotent với DynamoDB. Ta không nhắc lại các lệnh CLI hay đoạn DynamoDB đó — thay vào đó, bài này đi sâu vào <strong>cơ chế bên trong của SQS đặt cạnh BullMQ 5</strong>: vì sao SQS không tự gia hạn khóa và không có backoff lũy thừa sẵn, bẫy <code>ReceiptHandle</code> cũ, tắc đầu hàng theo nhóm FIFO, xử lý lỗi từng phần theo lô (<code>ReportBatchItemFailures</code>), cái bẫy đồng hồ tuổi tin khi vào DLQ, và bức tranh họ hàng cloud queue (Cloudflare Queues, GCP Pub/Sub, Azure Service Bus, QStash).</p></div>

<h3>1. Hàng đợi trên cloud khác gì? (Liên tưởng: Hệ thống tủ khóa giao hàng thông minh)</h3>
<p><strong>Amazon SQS (Simple Queue Service — dịch vụ hàng đợi đơn giản)</strong> là một trong những dịch vụ lâu đời nhất của AWS (ra mắt bản beta năm 2004, chính thức năm 2006). Khác với Redis/BullMQ (ứng dụng Node.js giữ kết nối TCP dài tới một máy chủ trong RAM) hay RabbitMQ (broker chủ động đẩy tin xuống kênh AMQP đang mở), SQS là một <strong>dịch vụ không máy chủ (serverless) chạy theo mô hình kéo (pull-based) qua giao thức HTTPS</strong>. Bạn không phải thuê máy ảo dựng broker, không lo chỉnh <code>maxmemory</code> của Redis hay cảnh báo tràn RAM — AWS tự nhân bản mỗi tin nhắn sang nhiều vùng sẵn sàng (Availability Zone — cụm trung tâm dữ liệu tách biệt) phía sau một địa chỉ URL.</p>

<p>Trước khi soi vào khóa và đồng hồ ẩn tin, hãy chốt ngữ nghĩa giao nhận cốt lõi của SQS — câu hỏi phỏng vấn backend kinh điển và cũng là lý do AWS phải sinh ra hàng đợi FIFO. Vì <strong>SQS Standard</strong> phân tán bản sao tin nhắn trên nhiều máy chủ để đạt thông lượng gần như không giới hạn, nó cam kết <strong>giao ít nhất một lần (at-least-once delivery)</strong> (tin chắc chắn đến ít nhất một lần nhưng đôi khi có thể bị giao trùng) và <strong>thứ tự cố gắng hết sức (best-effort ordering)</strong> (tin thường tới theo đúng thứ tự gửi, nhưng thỉnh thoảng có thể đến lệch thứ tự).</p>

<div class="callout warn"><p><strong>Tóm gọn ngữ nghĩa giao nhận trong một dòng:</strong> <strong>Standard</strong>: <em>at-least-once</em> (có thể giao trùng) + <em>best-effort ordering</em> (có thể giao lệch thứ tự); <strong>FIFO</strong>: giữ chặt thứ tự trong từng <code>MessageGroupId</code> + chống trùng 5 phút phía gửi (producer), nhưng <strong>vẫn at-least-once phía consumer</strong> (worker sập trước khi gọi <code>DeleteMessage</code> thì tin vẫn giao lại).</p></div>

<p>Để hình dung toàn bộ cơ chế của SQS mà không cần nhớ vẹt thuật ngữ, hãy liên tưởng tới <strong>hệ thống tủ khóa giao hàng thông minh (smart parcel locker)</strong> ở một khu chung cư lớn do đơn vị vận chuyển bên ngoài quản lý:</p>
<ul>
  <li><strong>Cloud Queue (Đơn vị vận hành tủ khóa):</strong> Bạn không phải mua tủ sắt, không tự sửa ổ khóa hỏng hay thuê bảo vệ trực đêm — chỉ trả tiền theo số lượt bỏ hàng vào và lấy hàng ra.</li>
  <li><strong>Visibility Timeout (Đèn báo "Đang đi giao — tạm ẩn"):</strong> Khi một shipper quét mã mở tủ lấy gói hàng đi giao (<code>ReceiveMessage</code>), hệ thống <em>không</em> xóa đơn ngay. Nó chuyển đèn ngăn tủ sang trạng thái <em>"Đang có người cầm — tạm ẩn 30 phút"</em> và in cho shipper một <strong>mã biên lai lượt nhận (<code>ReceiptHandle</code>)</strong>. Shipper khác tới xem màn hình sẽ không thấy đơn này trong lúc đồng hồ đang chạy.</li>
  <li><strong><code>ChangeMessageVisibility</code> (Bấm nút xin thêm giờ):</strong> Gặp kẹt xe hay thang máy hỏng? Shipper phải chủ động bấm nút <em>"Xin gia hạn thêm 15 phút"</em> trên app. Nếu quên bấm, hết 30 phút tủ tự coi như shipper đã biến mất và bật đèn xanh lại — thế là một shipper thứ hai tới lấy đi giao đúng đơn hàng đó!</li>
  <li><strong><code>DeleteMessage</code> (Quét biên lai hoàn tất):</strong> Chỉ sau khi trao tận tay cư dân, shipper mới quét mã biên lai <code>ReceiptHandle</code> để xóa vĩnh viễn đơn khỏi tủ.</li>
  <li><strong>FIFO + <code>MessageGroupId</code> (Thứ tự nghiêm ngặt theo từng căn hộ):</strong> Căn hộ C301 có 2 kiện: <em>"1. Lắp bộ phát Wi-Fi"</em> rồi mới tới <em>"2. Kích hoạt mạng"</em>. Khi kiện #1 của C301 đang trên đường giao, kiện #2 bị khóa lại trong tủ để không ai giao ngược thứ tự — nhưng kiện hàng của căn hộ D402 vẫn được shipper khác lấy đi giao song song bình thường.</li>
  <li><strong>Dead-Letter Queue — DLQ (Ngăn kho xử lý sự cố):</strong> Kiện hàng nào bị shipper trả về hoặc quá hạn 3 lần liên tiếp (<code>maxReceiveCount</code>) vì sai số phòng sẽ được đẩy sang ngăn riêng của quản lý để không làm kẹt vòng quay của cả trạm tủ.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Producer (HTTP POST)</span><span class="lz-v">Express API hoặc Outbox Relay gọi <code>SendMessage</code> qua HTTPS (ký xác thực bằng IAM SigV4). Thân tin tối đa 1 MiB; tệp ảnh/PDF lớn cất ở S3/R2 rồi chỉ gửi mã/khóa.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Lưu trữ Managed Queue</span><span class="lz-v">AWS tự nhân bản tin qua nhiều AZ (giữ từ 1 phút tới 14 ngày, mặc định 4 ngày). Bạn không phải canh RAM Redis hay dựng cụm broker.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Pull Consumer (Long Poll)</span><span class="lz-v">Worker (EC2/ECS/VPS hoặc bộ kéo của AWS Lambda) gọi <code>ReceiveMessage</code> với <code>WaitTimeSeconds=20</code>, lấy tối đa 10 tin mỗi lô.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Cửa sổ ẩn + Heartbeat</span><span class="lz-v">Tin vừa nhận bị ẩn trong <code>VisibilityTimeout</code> (mặc định 30 giây, tối đa 12 giờ). Việc chạy lâu phải chủ động gọi <code>ChangeMessageVisibility</code> định kỳ để giữ tin ẩn.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Xóa tin hoặc đẩy sang DLQ</span><span class="lz-v">Xong việc → <code>DeleteMessage</code> (hoặc <code>DeleteMessageBatch</code>). Quá <code>maxReceiveCount</code> lần nhận mà chưa xóa → SQS tự chuyển sang <strong>DLQ</strong>.</span></div>
</div>

<h3>2. Visibility Timeout so với Lock của BullMQ: heartbeat, handle cũ và tự cài backoff</h3>
<p>Nếu bạn đã nắm BullMQ (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3 — Job treo và worker sập</a>), nghe <strong>Visibility Timeout (thời gian ẩn tin)</strong> thấy rất quen — cả hai đều giấu job đang chạy để worker sập không làm mất việc. Nhưng nhìn kỹ vào cơ chế bên trong, có ba khác biệt lớn khiến hầu hết lập trình viên Node.js từ BullMQ sang SQS bị vấp ngay tuần đầu:</p>

<ol>
  <li><strong>SDK trần của AWS KHÔNG tự gia hạn khóa:</strong> Trong BullMQ, <code>Worker</code> chạy sẵn một bộ <code>LockManager</code> nền tự động gia hạn khóa Redis sau mỗi <code>lockRenewTime</code> (mặc định bằng <code>lockDuration / 2 = 15 giây</code>). Trái lại, <code>@aws-sdk/client-sqs</code> chỉ là một HTTP client không trạng thái: sau khi <code>ReceiveMessage</code> trả về, đồng hồ đếm ngược trên AWS cứ chạy thẳng về 0 trừ khi <em>chính mã của bạn</em> (hoặc thư viện bọc ngoài) đặt hẹn giờ gọi <code>ChangeMessageVisibility</code> (nhịp tim gia hạn — heartbeat).</li>
  <li><strong>Cái bẫy của <code>ReceiptHandle</code> cũ:</strong> Nếu Worker-1 xử lý lâu hơn <code>VisibilityTimeout</code> mà quên gia hạn, tin hiện lại và Worker-2 nhận được tin đó với một <code>ReceiptHandle</code> mới. Lúc này <em>cả hai worker cùng chạy song song một nghiệp vụ</em>. Hành vi khi dùng <code>ReceiptHandle</code> cũ không hề đảm bảo sẽ cứu bạn: theo tài liệu AWS SQS, bạn luôn phải dùng handle nhận gần nhất — trên hàng Standard, gọi <code>DeleteMessage</code> bằng handle cũ có thể trả thành công nhưng tin đang in-flight vẫn <em>không</em> bị xóa (còn hàng FIFO sẽ báo lỗi), trong khi gọi <code>ChangeMessageVisibility</code> bằng handle cũ/hết hạn sẽ báo lỗi dạng <code>MessageNotInflight</code> hoặc <code>ReceiptHandleIsInvalid</code> tùy trạng thái hàng đợi (bộ mô phỏng bên dưới biểu diễn bằng mã <code>ReceiptHandleIsInvalid</code>). Bài học cốt lõi vẫn giữ nguyên: tuyệt đối <strong>không</strong> dựa vào việc <code>DeleteMessage</code> báo lỗi để chặn chạy trùng — tới lúc Worker-1 chạy xong thì cả hai tác dụng phụ đã xảy ra rồi, nên consumer bắt buộc phải idempotent.</li>
  <li><strong>SQS KHÔNG có backoff lũy thừa (exponential backoff) gắn sẵn theo từng tin:</strong> Ở BullMQ, bạn chỉ cần khai báo một dòng <code>backoff: { type: 'exponential', delay: 1000 }</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>). Ở SQS, mọi lần thử lại đều chỉ chờ đúng một khoảng cố định <code>VisibilityTimeout</code> của hàng đợi — trừ khi consumer tự bắt lỗi tạm thời, đọc thuộc tính <code>ApproximateReceiveCount</code> (bộ đếm số lần SQS đã giao tin này), tính công thức <code>min(max, base * 2^(count - 1) + jitter)</code> rồi gọi <code>ChangeMessageVisibility</code> ngay trong nhánh <code>catch</code>. Trong đó, <strong>jitter</strong> là việc cộng thêm một khoảng trễ ngẫu nhiên nhỏ (ví dụ ngẫu nhiên 0–4 giây) để nếu hàng trăm tin cùng lỗi một lúc do đối tác sập, các worker không đồng loạt thử lại đúng cùng một giây gây bão tải lần hai. Ví dụ số cụ thể với <code>base = 10</code> giây, trần <code>max = 900</code> giây và jitter 0–4 giây: <code>count = 1</code> → <code>10</code> giây (+ jitter = 10–14 giây), <code>count = 2</code> → <code>20</code> giây (+ jitter = 20–24 giây), <code>count = 3</code> → <code>40</code> giây (+ jitter = 40–44 giây).</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms</span><span class="lz-t">Worker-1 nhận LF-801</span><span class="lz-d"><code>receiveCount = 1</code>, ẩn 150 ms. Worker chạy tác vụ gửi email/PDF mất 240 ms nhưng quên bật heartbeat.</span></div>
  <div class="lz-step"><span class="lz-k">t = 150 ms</span><span class="lz-t">Hết Visibility Timeout</span><span class="lz-d">SQS tưởng Worker-1 đã chết nên cho <code>LF-801</code> hiện lại trong khi Worker-1 vẫn đang chạy dở!</span></div>
  <div class="lz-step"><span class="lz-k">t = 172 ms</span><span class="lz-t">Worker-2 nhận trùng</span><span class="lz-d"><code>receiveCount = 2</code>, cấp handle mới <code>try2</code>. Giờ có hai worker chạy song song cùng đơn <code>LF-801</code>.</span></div>
  <div class="lz-step"><span class="lz-k">t = 243–293 ms</span><span class="lz-t">Tác dụng phụ bị nhân đôi</span><span class="lz-d">Worker-1 gửi email #1 (<code>DeleteMessage</code> bằng handle cũ không chặn được Worker-2); Worker-2 gửi email #2 và xóa bằng handle mới nhất. Cách chữa: heartbeat + consumer idempotent.</span></div>
</div>

<p>Hãy chạy ngay <strong>Demo 1</strong> trên máy (<code>chay/job-7-2-sqs/01-mo-phong-visibility-heartbeat-backoff.mjs</code>). Vì máy soạn không kết nối tài khoản AWS hay LocalStack, kịch bản này dựng một bộ mô phỏng tối giản trong RAM cho SQS Standard để bạn thấy tận mắt 4 tình huống: (A) quên heartbeat dẫn đến chạy trùng song song và hành vi của handle cũ, (B) chủ động gọi <code>ChangeMessageVisibility</code> giữ tin an toàn, (C) tự cài exponential backoff + đẩy poison message sang DLQ sau <code>maxReceiveCount = 3</code>, và (D) xử lý lỗi từng phần theo lô (partial batch failure). Lưu ý rằng tên lỗi <code>ReceiptHandleIsInvalid</code> và cấu trúc JSON trả về bên dưới là hành vi riêng của bộ mô phỏng này (trên AWS SQS thật, lỗi có thể là <code>MessageNotInflight</code> hoặc <code>ReceiptHandleIsInvalid</code> tùy trạng thái tin).</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy (Node 22+): node chay/job-7-2-sqs/01-mo-phong-visibility-heartbeat-backoff.mjs</span>
<span class="tok-comment">// Hành vi đơn giản hóa của bộ mô phỏng MiniSQSStandard (không phải lõi thật của AWS):</span>
changeMessageVisibility(receiptHandle, newTimeoutMs) {
  <span class="tok-comment">// Bộ mô phỏng chỉ cho phép receiptHandle mới nhất đang in-flight gia hạn;</span>
  <span class="tok-comment">// trên AWS SQS thật, lỗi handle cũ có thể là MessageNotInflight hoặc ReceiptHandleIsInvalid</span>
  const msg = this.messages.find((m) =&gt; m.activeReceiptHandle === receiptHandle);
  if (!msg) return { ok: false, error: 'ReceiptHandleIsInvalid' };
  msg.visibleAt = Date.now() + newTimeoutMs;
  return { ok: true };
}

deleteMessage(receiptHandle) {
  <span class="tok-comment">// Bộ mô phỏng kịch bản SQS Standard: dùng handle cũ có thể trả thành công</span>
  <span class="tok-comment">// nhưng KHÔNG xóa tin đang in-flight ở worker khác (hàng FIFO sẽ báo lỗi)</span>
  const idx = this.messages.findIndex((m) =&gt; m.activeReceiptHandle === receiptHandle);
  if (idx !== -1) {
    this.messages.splice(idx, 1);
    return { ok: true, deleted: true };
  }
  const stale = this.messages.some((m) =&gt; m.issuedHandles.has(receiptHandle));
  if (stale) {
    return { ok: true, deleted: false, note: 'handle cu: request thanh cong nhung khong xoa tin dang in-flight' };
  }
  return { ok: true, deleted: false, note: 'da bi xoa truoc do' };
}</code></pre>

<div class="out">=== CA A: Quen gia han VisibilityTimeout (150ms) khi job chay 240ms ===
[+000ms] Worker-1 nhan LF-801 | receiveCount=1 | handle=rh-lf-mail-a-001-try1
[+172ms] Worker-2 NHAN TRUNG LF-801 | receiveCount=2 | handle=rh-lf-mail-a-001-try2
[+243ms] Worker-1 GUI XONG email cho LF-801
[+243ms] Worker-1 thu gia han muon bang handle cu -&gt; {"ok":false,"error":"ReceiptHandleIsInvalid"}
[+243ms] Worker-1 goi DeleteMessage(rh-lf-mail-a-001-try1) -&gt; {"ok":true,"deleted":false,"note":"handle cu: request thanh cong nhung khong xoa tin dang in-flight"}
[+293ms] Worker-2 GUI LAN 2 email cho LF-801 (DUPLICATE!)
[+293ms] Worker-2 goi DeleteMessage(rh-lf-mail-a-001-try2) -&gt; {"ok":true,"deleted":true}
Trang thai cuoi hang A: {"visible":0,"inFlight":0,"total":0}

=== CA B: Co heartbeat ChangeMessageVisibility (+150ms moi 90ms) ===
[+000ms] Worker-1 nhan LF-802 | receiveCount=1
[+091ms] Worker-1 gia han visibility +150ms -&gt; {"ok":true}
[+172ms] Worker-2 poll luc 170ms -&gt; nhan 0 tin (hang inFlight=1)
[+184ms] Worker-1 gia han visibility +150ms -&gt; {"ok":true}
[+242ms] Worker-1 GUI XONG email cho LF-802 (dung 1 lan)
[+242ms] Worker-1 DeleteMessage -&gt; {"ok":true,"deleted":true}
Trang thai cuoi hang B: {"visible":0,"inFlight":0,"total":0}

=== CA C: Tu cai Exponential Backoff bang ChangeMessageVisibility + DLQ (maxReceiveCount=3) ===
[+000ms] LF-803 loi tam thoi (SMTP 503) o lan 1 -&gt; dat backoff=60ms
[+000ms] LF-POISON loi schema o lan 1/3 -&gt; giu lai cho SQS dem
[+045ms] LF-POISON loi schema o lan 2/3 -&gt; giu lai cho SQS dem
[+067ms] LF-803 loi tam thoi (SMTP 503) o lan 2 -&gt; dat backoff=120ms
[+087ms] LF-POISON loi schema o lan 3/3 -&gt; giu lai cho SQS dem
[+194ms] LF-803 THANH CONG o lan 3 -&gt; DeleteMessage
Sau xu ly -&gt; mainQ={"visible":0,"inFlight":0,"total":0} | DLQ={"visible":1,"inFlight":0,"total":1}
Tin trong DLQ: bookingId=LF-POISON | receiveCountDaQua=3 | tuoiTinGoc=giu nguyen enqueuedAt

=== CA D: Partial Batch Failure (lo 3 tin: 2 thanh cong, 1 loi) ===
Batch item LF-804: OK -&gt; DeleteMessage ngay
Batch item LF-805-ERR: FAIL -&gt; khong xoa, bao ve batchItemFailures
Batch item LF-806: OK -&gt; DeleteMessage ngay
Ket qua bao cao Lambda/Worker: {"batchItemFailures":[{"itemIdentifier":"lf-batch-002"}]}
Sau visibility timeout, chi tin loi quay lai (1 tin): LF-805-ERR#try2</div>

<p><em>(Đo trong một lần chạy thật trên máy soạn: macOS arm64, Node v26.8.1 — máy bạn có thể chênh vài mili-giây theo lịch hẹn giờ hệ điều hành, nhưng quy luật hoàn toàn giữ nguyên.)</em> Hãy soi kỹ <strong>Ca C</strong>: đơn <code>LF-803</code> gặp lỗi tạm thời SMTP 503 ở <code>+000ms</code>, tự kéo giãn thời gian ẩn thành <code>60ms</code>, gặp lỗi tiếp ở <code>+067ms</code>, kéo giãn lên <code>120ms</code> rồi gửi thành công gọn gàng ở <code>+194ms</code>. Cùng lúc đó, <code>LF-POISON</code> lỗi 3 lần và bị SQS chuyển sang <code>DLQ</code> ở lượt nhận kế tiếp. Còn ở <strong>Ca D</strong>, chỉ mình <code>LF-805-ERR</code> quay lại thử lần 2 — hai đơn <code>LF-804</code> và <code>LF-806</code> đã được xóa ngay nên không bao giờ chạy trùng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ném lỗi chung cho cả lô SQS khiến toàn bộ các tin đã chạy xong bị chạy lại từ đầu.</strong> Khi gọi <code>ReceiveMessage</code> với <code>MaxNumberOfMessages: 10</code> (hoặc dùng AWS Lambda kích hoạt từ SQS mà quên bật <code>ReportBatchItemFailures</code>), nếu tin số 7 ném exception làm văng cả hàm trước khi xóa tin số 1–6 thì cả 10 tin sẽ đồng loạt hiện lại sau <code>VisibilityTimeout</code>. Hậu quả kép: 6 tin khỏe bị chạy trùng tác dụng phụ và bị cộng oan số lần nhận <code>ApproximateReceiveCount</code> tiến gần tới DLQ. Luôn xóa riêng từng tin đã thành công (hoặc dùng <code>DeleteMessageBatch</code>) và trả về mảng <code>batchItemFailures</code> nếu chạy trên Lambda.</p></div>

<h3>3. Hàng đợi FIFO: khóa theo MessageGroupId, cửa sổ 5 phút và bẫy tắc đầu hàng</h3>
<p>Vì SQS Standard chỉ bảo đảm <em>at-least-once</em> và thứ tự <em>best-effort</em>, nhiều đội từ BullMQ hoặc RabbitMQ chuyển sang AWS lập tức chọn <strong>SQS FIFO</strong> (tên hàng bắt buộc kết thúc bằng <code>.fifo</code>) khi thấy tài liệu giới thiệu <em>"exactly-once processing"</em> (xử lý đúng một lần) và <em>"first-in-first-out"</em> (vào trước ra trước). Nhưng cả hai lời hứa đó đều có ranh giới rất chặt mà bạn phải nắm rõ trước khi đặt cược hệ thống:</p>

<ul>
  <li><strong>Thứ tự chỉ áp dụng <em>bên trong từng <code>MessageGroupId</code></em>, không phải toàn hàng:</strong> Quy tắc phát tin của SQS FIFO gồm đúng 3 điểm tách bạch:
    <ul>
      <li><strong>Khóa nhóm đối với các consumer khác:</strong> Khi Worker-1 đang cầm một tin thuộc nhóm <code>LAB-C301</code>, SQS FIFO khóa toàn bộ các tin còn lại của nhóm <code>LAB-C301</code> khỏi mọi worker khác cho tới khi tin đó được xóa (hoặc hết <code>VisibilityTimeout</code>).</li>
      <li><strong>Chạy song song giữa các nhóm khác nhau:</strong> Cùng lúc đó, các nhóm độc lập như <code>LAB-D402</code> và <code>LAB-E505</code> vẫn được giao song song cho Worker-2 và Worker-3 mà không hề bị chặn.</li>
      <li><strong>Lô nhiều tin cùng nhóm về một consumer:</strong> Một lệnh <code>ReceiveMessage</code> kéo lô vẫn có thể trả nhiều tin của <em>cùng một</em> nhóm về cho <em>cùng một</em> consumer, nên consumer đó bắt buộc phải xử lý tuần tự các tin cùng nhóm theo đúng thứ tự nhận về.</li>
    </ul>
  </li>
  <li><strong>Tắc đầu hàng (Head-of-Line Blocking) bên trong một nhóm:</strong> Nếu tin #1 của <code>LAB-C301</code> là tin độc kẹt thử lại 3 lần (ví dụ 3 × 30 giây = 90 giây trước khi sang FIFO DLQ), <em>mọi tin đến sau của phòng <code>LAB-C301</code> phải đứng chờ phía sau</em>. Tệ hơn nữa, nếu lập trình viên lười chọn khóa nên đặt cứng <code>MessageGroupId: 'global'</code> cho mọi sự kiện của cả ứng dụng, toàn bộ hàng FIFO lập tức biến thành đường một làn chạy tuần tự từng tin một!</li>
  <li><strong>Cửa sổ chống trùng chỉ đúng 5 phút — và chỉ chặn ở phía gửi (producer-side):</strong> SQS FIFO nhớ từng <code>MessageDeduplicationId</code> (hoặc mã băm SHA-256 của thân tin khi bật <code>ContentBasedDeduplication=true</code>) trong đúng <strong>5 phút</strong>. Phút thứ 6 gửi lại đúng tin đó, SQS FIFO vẫn nhận như tin mới tinh. Thậm chí ngay trong vòng 5 phút, nếu consumer gửi email xong rồi sập 10 ms trước khi gọi <code>DeleteMessage</code>, hết visibility timeout SQS FIFO vẫn giao lại tin đó lần hai. Do đó, đúng như <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Bài 3.1</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a> đã chứng minh: <strong>SQS FIFO không bao giờ thay thế được consumer idempotent</strong>.</li>
  <li><strong>Trần thông lượng và chế độ High-Throughput FIFO:</strong> Hàng SQS Standard mở rộng gần như không giới hạn. Hàng FIFO chuẩn có trần thông lượng cố định thấp hơn nhiều; bật chế độ <strong>High-Throughput mode for FIFO</strong> sẽ chia phân vùng thông lượng theo <code>MessageGroupId</code> (và bạn chỉ tận dụng được chế độ này nếu chọn <code>MessageGroupId</code> phân tán tốt như <code>roomId</code> hoặc <code>bookingId</code>).</li>
</ul>

<p>Hình dung trực quan với 3 nhóm × 2 tin tại thời điểm 3 worker vừa kéo mỗi người một tin đầu tiên:</p>
<table>
  <thead>
    <tr>
      <th><code>MessageGroupId</code></th>
      <th>Tin #1 (đầu nhóm)</th>
      <th>Tin #2 (đứng sau #1)</th>
      <th>Quy tắc chạy</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>LAB-C301</code></td>
      <td><code>1-BOOK</code> → <strong>Worker-1 đang xử lý</strong></td>
      <td><code>2-REMIND</code> → <strong>Bị khóa</strong> (chờ <code>1-BOOK</code> xóa xong)</td>
      <td>Cùng nhóm: tuần tự tuyệt đối</td>
    </tr>
    <tr>
      <td><code>LAB-D402</code></td>
      <td><code>1-BOOK</code> → <strong>Worker-2 đang xử lý</strong></td>
      <td><code>2-REMIND</code> → <strong>Bị khóa</strong> (chờ <code>1-BOOK</code> xóa xong)</td>
      <td>Khác nhóm: song song với C301</td>
    </tr>
    <tr>
      <td><code>LAB-E505</code></td>
      <td><code>1-BOOK</code> → <strong>Worker-3 đang xử lý</strong></td>
      <td><code>2-REMIND</code> → <strong>Bị khóa</strong> (chờ <code>1-BOOK</code> xóa xong)</td>
      <td>Khác nhóm: song song với C301 &amp; D402</td>
    </tr>
  </tbody>
</table>

<p>Chạy <strong>Demo 2</strong> (<code>chay/job-7-2-sqs/02-mo-phong-fifo-group-dedup.mjs</code>) để nhìn tận mắt cả ba quy luật trên — đặc biệt là phép đo 3 worker chạy song song giữa <code>groupId = 'global'</code> và <code>groupId = roomId</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy (Node 22+): node chay/job-7-2-sqs/02-mo-phong-fifo-group-dedup.mjs</span>
<span class="tok-comment">// Luật nhận tin FIFO: bỏ qua mọi tin thuộc MessageGroupId đang có tin in-flight chưa xóa</span>
receiveOne() {
  const now = Date.now();
  const lockedGroups = new Set();
  for (const m of this.queue) {
    if (m.inFlightUntil &gt; now) lockedGroups.add(m.groupId);
  }
  for (const m of this.queue) {
    if (m.inFlightUntil &lt;= now &amp;&amp; !lockedGroups.has(m.groupId)) {
      m.inFlightUntil = now + this.visibilityTimeoutMs;
      m.receiptHandle = 'rh-' + m.messageId + '-' + now;
      return m;
    }
  }
  return null;
}</code></pre>

<div class="out">=== PHAN 1: Cua so chong trung FIFO (150ms tuong duong 5 phut tren AWS) ===
Gui EVT-901 lan 1 -&gt; {"messageId":"fifo-001","sequenceNumber":1,"deduplicated":false}
Gui EVT-901 lan 2 (trong cua so 150ms) -&gt; {"messageId":"fifo-001","deduplicated":true}

=== PHAN 2: Khoa theo MessageGroupId ===
Worker-1 nhan -&gt; group=LAB-C301 | body=C301:BOOK (chua xoa)
Worker-2 nhan -&gt; group=LAB-D402 | body=D402:BOOK (nhom khac chay song song!)
Worker-3 nhan -&gt; (RONG — C301:REMIND bi khoa cho C301:BOOK xoa xong)
Sau khi Worker-1 xoa C301:BOOK, Worker-3 nhan -&gt; group=LAB-C301 | body=C301:REMIND
Gui lai EVT-901 SAU KHI HET cua so 150ms -&gt; {"messageId":"fifo-004","sequenceNumber":4,"deduplicated":false} (FIFO cho qua nhu tin moi!)

=== PHAN 3: Do Head-of-Line Blocking voi 3 worker (moi tin 40ms) ===
1-nhom-global: xong 6 tin voi 3 worker trong 245ms | thu tu: W1:LAB-C301:1-BOOK, W1:LAB-C301:2-REMIND, W1:LAB-D402:1-BOOK, W1:LAB-D402:2-REMIND, W1:LAB-E505:1-BOOK, W1:LAB-E505:2-REMIND
tach-theo-roomId: xong 6 tin voi 3 worker trong 89ms | thu tu: W1:LAB-C301:1-BOOK, W2:LAB-D402:1-BOOK, W3:LAB-E505:1-BOOK, W1:LAB-C301:2-REMIND, W2:LAB-D402:2-REMIND, W3:LAB-E505:2-REMIND</div>

<p>Nhìn Phần 3 (đo một lần chạy thật trên macOS arm64, Node v26.8.1): dù đã bật hẳn 3 worker sẵn sàng, việc nhét cả 6 tin vào chung <code>MessageGroupId = 'global'</code> ép mình <code>W1</code> cày tuần tự mất <strong>245 ms</strong> trong khi <code>W2</code> và <code>W3</code> ngồi chơi! Tách nhóm theo <code>roomId</code> giúp <code>W1</code>, <code>W2</code>, <code>W3</code> chia nhau chạy 3 phòng song song chỉ hết <strong>89 ms</strong> (nhanh hơn ~2,75 lần) mà vẫn giữ chặt nguyên tắc <code>1-BOOK</code> luôn xong trước <code>2-REMIND</code> trong từng phòng.</p>

<h3>4. Mẫu mã AWS SDK v3 thực chiến cho Node.js: Heartbeat, Backoff, Partial Batch &amp; Lambda</h3>
<p>Khi đi làm và viết producer/consumer SQS thật bằng TypeScript với AWS SDK v3 (<code>@aws-sdk/client-sqs</code>), đây là những đoạn mã cốt lõi bạn sẽ đem vào dự án. <em>(Đoạn này không chạy trực tiếp trong bài — cần tài khoản AWS hoặc LocalStack và gói <code>@aws-sdk/client-sqs</code>; hành vi chuyển trạng thái tương đương đã chạy thật ở Demo 1 và Demo 2 phía trên.)</em></p>

<pre><code class="language-typescript"><span class="tok-comment">// producer.ts — Gửi tin vào SQS Standard hoặc FIFO bằng AWS SDK v3 (minh họa, cần @aws-sdk/client-sqs)</span>
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

const sqs = new SQSClient({ region: process.env.AWS_REGION ?? 'ap-southeast-1' });

export async function enqueueRoomEventFifo(params: {
  queueUrl: string;
  roomId: string;
  eventId: string;
  action: 'BOOK' | 'REMIND' | 'CANCEL';
  bookingId: string;
}) {
  <span class="tok-comment">// Chốt chặn không cho môi trường dev bắn nhầm vào hàng đợi production</span>
  if (process.env.NODE_ENV !== 'production' &amp;&amp; params.queueUrl.includes('-prod')) {
    throw new Error('Refusing to publish to production SQS queue from non-production env');
  }

  return sqs.send(
    new SendMessageCommand({
      QueueUrl: params.queueUrl,
      <span class="tok-comment">// Chỉ gửi ID nghiệp vụ — không nhét object lớn hay PII trần (Bài 1.3)</span>
      MessageBody: JSON.stringify({
        eventId: params.eventId,
        bookingId: params.bookingId,
        action: params.action,
      }),
      <span class="tok-comment">// Chọn khóa nhóm phân tán tốt để tránh Head-of-Line Blocking giữa các phòng</span>
      MessageGroupId: params.roomId,
      <span class="tok-comment">// Chống gửi trùng phía producer trong cửa sổ 5 phút của SQS FIFO</span>
      MessageDeduplicationId: params.eventId,
    })
  );
}</code></pre>

<p>Còn đây là vòng lặp worker long-polling (chạy trên EC2, ECS hoặc container VPS) dành riêng cho <strong>hàng đợi SQS Standard</strong>, kết hợp đủ bốn chốt an toàn: <code>WaitTimeSeconds: 20</code>, <strong>nhịp tim gia hạn visibility</strong>, <strong>exponential backoff có jitter</strong> khi gặp lỗi tạm thời, và <strong>xóa riêng từng tin thành công</strong> kèm tắt êm <code>SIGTERM</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// worker.ts — Worker SQS Standard long-polling có heartbeat + backoff + tắt êm (minh họa)</span>
<span class="tok-comment">// CHÚ Ý: Mã này CHỈ dành cho hàng Standard! KHÔNG chạy Promise.allSettled thẳng trên lô FIFO (xem chú thích bên dưới).</span>
import {
  SQSClient,
  ReceiveMessageCommand,
  ChangeMessageVisibilityCommand,
  DeleteMessageCommand,
  type Message,
} from '@aws-sdk/client-sqs';

const sqs = new SQSClient({ region: process.env.AWS_REGION ?? 'ap-southeast-1' });
const QUEUE_URL = process.env.SQS_QUEUE_URL!;
const VISIBILITY_SEC = 30;
let shuttingDown = false;

process.on('SIGTERM', () =&gt; { shuttingDown = true; });
process.on('SIGINT', () =&gt; { shuttingDown = true; });

function computeBackoffSeconds(receiveCount: number): number {
  const base = Math.min(900, 10 * 2 ** Math.max(0, receiveCount - 1));
  const jitter = Math.floor(Math.random() * 5);
  return base + jitter;
}

async function handleOneMessage(msg: Message, processBooking: (body: unknown) =&gt; Promise&lt;void&gt;) {
  const receiptHandle = msg.ReceiptHandle!;
  const receiveCount = Number(msg.Attributes?.ApproximateReceiveCount ?? '1');

  <span class="tok-comment">// Heartbeat: cứ mỗi VISIBILITY_SEC / 2 giây lại xin gia hạn thêm trong lúc việc đang chạy</span>
  const timer = setInterval(() =&gt; {
    sqs.send(new ChangeMessageVisibilityCommand({
      QueueUrl: QUEUE_URL,
      ReceiptHandle: receiptHandle,
      VisibilityTimeout: VISIBILITY_SEC,
    })).catch((err) =&gt; console.error('Heartbeat failed:', err.name));
  }, (VISIBILITY_SEC * 1000) / 2);

  try {
    const payload = JSON.parse(msg.Body ?? '{}');
    await processBooking(payload); <span class="tok-comment">// BẮT BUỘC idempotent theo mã nghiệp vụ (Bài 3.2)</span>
    await sqs.send(new DeleteMessageCommand({ QueueUrl: QUEUE_URL, ReceiptHandle: receiptHandle }));
  } catch (err: any) {
    <span class="tok-comment">// Lỗi tạm thời -&gt; kéo giãn visibility làm backoff; lỗi vĩnh viễn -&gt; để ngắn cho nhanh sang DLQ</span>
    const nextDelay = err?.retryable ? computeBackoffSeconds(receiveCount) : 5;
    await sqs.send(new ChangeMessageVisibilityCommand({
      QueueUrl: QUEUE_URL,
      ReceiptHandle: receiptHandle,
      VisibilityTimeout: nextDelay,
    })).catch(() =&gt; {});
  } finally {
    clearInterval(timer);
  }
}

export async function runWorkerLoop(processBooking: (body: unknown) =&gt; Promise&lt;void&gt;) {
  while (!shuttingDown) {
    const { Messages = [] } = await sqs.send(new ReceiveMessageCommand({
      QueueUrl: QUEUE_URL,
      MaxNumberOfMessages: 10,
      WaitTimeSeconds: 20, <span class="tok-comment">// Long polling: tránh tốn tiền cho hàng nghìn request rỗng</span>
      MessageSystemAttributeNames: ['ApproximateReceiveCount'],
    }));
    <span class="tok-comment">// Chỉ dùng cho SQS Standard: chạy song song từng tin để 1 tin lỗi không kéo các tin khỏe chạy lại</span>
    await Promise.allSettled(Messages.map((m) =&gt; handleOneMessage(m, processBooking)));
  }
}</code></pre>

<div class="callout warn"><p><strong>Lưu ý quan trọng — Standard khác FIFO trong <code>worker.ts</code>:</strong> Dòng <code>Promise.allSettled(Messages.map(...))</code> xử lý song song cả lô nên <strong>chỉ đúng cho hàng đợi SQS Standard</strong>. Nếu chạy nguyên mã này với hàng <strong>SQS FIFO</strong>, nhiều tin có cùng <code>MessageGroupId</code> trong cùng một lô sẽ bị chạy song song, làm mất thứ tự! Với hàng FIFO, bạn phải xin thêm thuộc tính <code>'MessageGroupId'</code> trong <code>MessageSystemAttributeNames</code>, gom các tin trong lô theo <code>MessageGroupId</code>, chạy <strong>tuần tự bên trong từng nhóm</strong> (dừng nhóm đó ngay khi gặp tin lỗi) và chỉ chạy song song <strong>giữa các nhóm khác nhau</strong>.</p></div>

<p>Nếu chạy consumer trên <strong>AWS Lambda</strong> thay vì tiến trình Node dài hạn, AWS tự lo vòng long-polling và xóa tin giúp bạn — miễn là bạn bật <code>FunctionResponseTypes: ["ReportBatchItemFailures"]</code> trên Event Source Mapping và trả về đúng danh sách tin lỗi. Lưu ý rằng handler dưới đây viết cho <strong>hàng đợi SQS Standard</strong>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// lambda-handler.ts — Báo lỗi từng phần theo lô cho AWS Lambda + SQS Standard ONLY (minh họa)</span>
import type { SQSEvent, SQSBatchResponse } from 'aws-lambda';

export async function handler(event: SQSEvent): Promise&lt;SQSBatchResponse&gt; {
  const batchItemFailures: { itemIdentifier: string }[] = [];

  for (const record of event.Records) {
    try {
      const data = JSON.parse(record.body);
      await processLabFlowNotificationIdempotently(data);
    } catch (err) {
      console.error('Failed record', record.messageId, err);
      batchItemFailures.push({ itemIdentifier: record.messageId });
      <span class="tok-comment">// Chỉ đúng với hàng Standard: chạy tiếp các record phía sau là an toàn.</span>
      <span class="tok-comment">// Với hàng FIFO, phải DỪNG ở lỗi đầu tiên và đưa record lỗi + mọi record còn lại vào batchItemFailures!</span>
    }
  }
  <span class="tok-comment">// Lambda tự xóa MỌI tin khác và chỉ giữ lại các tin trong batchItemFailures để thử lại / sang DLQ</span>
  return { batchItemFailures };
}</code></pre>

<p><strong>Quy tắc bắt buộc khi dùng Lambda <code>ReportBatchItemFailures</code> với hàng FIFO:</strong> Handler ở trên chỉ đúng cho <strong>SQS Standard</strong>. Trên hàng <strong>SQS FIFO</strong>, nếu vòng lặp vẫn chạy tiếp sau khi một record lỗi thì các tin đến sau trong cùng <code>MessageGroupId</code> sẽ chạy trước tin lỗi và bị Lambda xóa mất, phá hỏng thứ tự! Với hàng FIFO, ngay khi gặp lỗi đầu tiên (của nhóm hoặc của lô), bạn phải <strong>dừng xử lý các record đứng sau</strong> và trả cả record lỗi lẫn <strong>toàn bộ các record còn lại chưa xử lý của lô</strong> vào <code>batchItemFailures</code> để Lambda giữ nguyên thứ tự khi thử lại.</p>

<h3>5. Đối chiếu chạy thật: Lock &amp; Deduplication của BullMQ 5 so với Amazon SQS</h3>
<p>Để thấy rõ khác biệt bằng số đo thật thay vì chỉ nhớ lý thuyết, hãy chạy <strong>Demo 3</strong> (<code>chay/job-7-2-sqs/03-doi-chieu-bullmq-lock-vs-sqs.mjs</code>) trên <strong>BullMQ 5.81.6 + Redis 8.2.2</strong> thật (Redis tạm cổng <code>18636</code>). Quan sát 3 thứ BullMQ làm sẵn cho bạn mà bên SQS phải tự viết hoặc dựng thêm tài nguyên:</p>
<ol>
  <li><strong>Khóa Redis tự động gia hạn:</strong> Đặt <code>lockDuration: 300</code> ms nhưng job chạy tới <code>520</code> ms; soi trực tiếp lệnh <code>PTTL bull:labflow-sqs-compare:1:lock</code> trên Redis lúc giữa chừng sẽ thấy BullMQ tự kéo dài thời hạn khóa nên job chỉ chạy đúng 1 lần.</li>
  <li><strong>Chống trùng theo cửa sổ thời gian:</strong> Tùy chọn <code>deduplication: { id, ttl: 400 }</code> của BullMQ 5 (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>) hoạt động tương đồng với cửa sổ 5 phút của SQS FIFO: gửi trùng trong cửa sổ trả về đúng ID job cũ, hết cửa sổ sẽ tạo job mới.</li>
  <li><strong>Exponential backoff có sẵn + tập <code>failed</code> ngay trên Redis:</strong> Không cần tự tính <code>ChangeMessageVisibility</code> và không phải tạo thêm một hàng đợi DLQ riêng cho nhu cầu giữ lỗi cơ bản.</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy (cần redis-server trên PATH): node chay/job-7-2-sqs/03-doi-chieu-bullmq-lock-vs-sqs.mjs</span>
const worker = new Worker(
  QUEUE_NAME,
  async (job) =&gt; {
    if (job.name === 'long-report') {
      const lockKey = 'bull:' + QUEUE_NAME + ':' + job.id + ':lock';
      await sleep(180);
      const ttl1 = await inspectRedis.pttl(lockKey); <span class="tok-comment">// BullMQ đã tự gia hạn!</span>
      await sleep(200);
      const ttl2 = await inspectRedis.pttl(lockKey); <span class="tok-comment">// Vượt mốc 300ms mà khóa vẫn sống!</span>
      await sleep(140);
      return { ok: true };
    }
    <span class="tok-comment">// ... nhánh confirm-mail và always-fail ...</span>
  },
  { connection, concurrency: 2, lockDuration: 300, stalledInterval: 150, maxStalledCount: 2 }
);</code></pre>

<div class="out">=== PHAN 1: BullMQ tu dong gia han lock (lockDuration=300ms, job chay 520ms) ===
[+0011ms] Worker bat dau LF-LONG-1 (lan #1, lockDuration=300ms)
[+0192ms] O 180ms: lock key van song, PTTL=261ms (da duoc auto-renew!)
[+0394ms] O 380ms (&gt; 300ms): lock key van song, PTTL=212ms
[+0535ms] Worker hoan tat LF-LONG-1 sau ~520ms
Tong so lan chay LF-LONG-1: 1 (khong bi chay trung nhu SQS quen heartbeat)

=== PHAN 2: BullMQ deduplication { id, ttl: 400 } vs cua so 5 phut SQS FIFO ===
[+0661ms] Xu ly confirm-mail | jobId=2 | dedup=lan-1
Gui trong cua so 400ms -&gt; d1.id=2 | d2.id=2 (trung id -&gt; khong tao job moi)
Gui sau 480ms (het ttl) -&gt; d3.id=4 (tao job moi va chay lai!)
[+1143ms] Xu ly confirm-mail | jobId=4 | dedup=lan-3-het-ttl

=== PHAN 3: BullMQ exponential backoff co san + failed set ===
[+1264ms] LF-POISON-BULL that bai o lan 1/3
[+1363ms] LF-POISON-BULL that bai o lan 2/3
[+1519ms] LF-POISON-BULL that bai o lan 3/3
Dem trang thai BullMQ: {"completed":3,"failed":1,"waiting":0,"delayed":0,"paused":0}
Job trong failed set (Redis): LF-POISON-BULL(attempts=3, reason=SMTP_550_INVALID_RECIPIENT)
So khoa Redis BullMQ tao cho 1 hang doi (10 khoa): bull:labflow-sqs-compare:1, bull:labflow-sqs-compare:2, bull:labflow-sqs-compare:4, bull:labflow-sqs-compare:5, bull:labflow-sqs-compare:completed, bull:labflow-sqs-compare:events ...</div>

<p><em>(Đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — một lần chạy thật; mốc mili-giây trên máy bạn sẽ xê dịch nhẹ nhưng cơ chế tự gia hạn PTTL, ID chống trùng và số đếm trạng thái luôn giữ nguyên.)</em> Hãy để ý mốc <code>+394ms</code> (đã vượt quá <code>lockDuration=300ms</code>), vậy mà khóa trên Redis vẫn còn <code>PTTL=212ms</code> nhờ BullMQ tự gia hạn đều đặn mà bạn chẳng cần viết một dòng heartbeat nào. Tất nhiên, nhớ bài học <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>: nếu bạn viết vòng lặp CPU đồng bộ làm đơ event loop của Node.js, thì <em>cả</em> bộ tự gia hạn của BullMQ <em>lẫn</em> <code>setInterval</code> heartbeat của SQS đều bị đóng băng không chạy được!</p>

<h3>6. "Họ hàng" của SQS trên cloud: Cloudflare Queues, GCP Pub/Sub, Azure Service Bus &amp; QStash</h3>
<p>Khi đi thực tập OJT hay vào dự án outsourcing (như ở FPT Software), khách hàng không phải lúc nào cũng dùng AWS. Bạn sẽ gặp 4 "anh em họ hàng" lớn của SQS — tất cả đều dùng chung một gốc tư duy (cửa sổ ẩn / hạn ack, thử lại, DLQ, consumer idempotent), chỉ khác hệ sinh thái và cách đóng gói:</p>

<table>
  <thead>
    <tr>
      <th>Dịch vụ</th>
      <th>Hệ sinh thái &amp; Mô hình</th>
      <th>Cơ chế khóa / Retry / DLQ</th>
      <th>Hợp nhất với đội Node.js nào</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Amazon SQS</strong></td>
      <td>AWS · Hàng đợi kéo HTTP điểm-tới-điểm (Standard &amp; FIFO). Muốn phát tán 1-nhiều thì ghép <strong>SNS → SQS</strong> (<a href="/courses/cloud-aws/learn?lessonSlug=aws-9-2-sns">AWS 9.2</a>).</td>
      <td>Visibility Timeout (không tự gia hạn), tự tính backoff qua <code>ChangeMessageVisibility</code>, DLQ riêng + Redrive có sẵn.</td>
      <td>Hệ thống đã chạy trên AWS (ECS, EKS, Lambda) cần gần như bằng 0 công vận hành, bền vững đa vùng và trả theo lượt dùng.</td>
    </tr>
    <tr>
      <td><strong>Cloudflare Queues</strong></td>
      <td>Cloudflare · Tích hợp thẳng Cloudflare Workers (đẩy theo lô vào Worker hoặc consumer kéo qua HTTP).</td>
      <td>Ack/retry theo từng tin trong lô (<code>msg.ack()</code> / <code>msg.retry({ delaySeconds })</code>), hỗ trợ DLQ, không phí băng thông ra (egress).</td>
      <td>Dự án đã dùng Cloudflare Workers/Pages/R2 (<a href="/courses/object-storage">Object Storage</a>) muốn chạy việc nền serverless mà không dựng VPS/Redis.</td>
    </tr>
    <tr>
      <td><strong>Google Cloud Pub/Sub</strong> (và <strong>Cloud Tasks</strong>)</td>
      <td>GCP · Pub/Sub là 1 topic → nhiều subscription (giống SNS+SQS gộp một); Cloud Tasks là hàng đợi tác vụ HTTP có hẹn giờ &amp; giới hạn tốc độ.</td>
      <td>Pub/Sub có <em>ack deadline</em> (tương tự visibility timeout), <em>ordering key</em> (giống group ID), chính sách backoff lũy thừa có sẵn và dead-letter topic.</td>
      <td>Backend trên GCP, phát tán sự kiện nhiều dịch vụ, hoặc gọi các webhook HTTP cần bóp tần suất (Cloud Tasks).</td>
    </tr>
    <tr>
      <td><strong>Azure Service Bus</strong> (vs Queue Storage)</td>
      <td>Microsoft Azure · Queue Storage đơn giản kiểu SQS Standard; Service Bus là broker doanh nghiệp (Queue + Topic/Subscription + Session).</td>
      <td>Cơ chế Peek-Lock (gia hạn được), mỗi queue/subscription có sẵn nhánh DLQ đi kèm, dùng <em>Session</em> cho thứ tự FIFO.</td>
      <td>Doanh nghiệp dùng Azure (.NET/Java/Node) cần topic lọc sự kiện, session FIFO và hỗ trợ AMQP đầy đủ.</td>
    </tr>
    <tr>
      <td><strong>Upstash QStash</strong></td>
      <td>Serverless / Edge (Vercel, Next.js, Cloudflare) · Hàng đợi đẩy webhook HTTP có ký xác thực.</td>
      <td>Gọi HTTP POST tới route API của bạn, tự thử lại kèm backoff nếu không trả 2xx, hỗ trợ delay, lịch cron và trang soi DLQ.</td>
      <td>App Next.js/Edge thuần serverless không có máy chủ nào để chạy tiến trình worker BullMQ đứng thường trực.</td>
    </tr>
  </tbody>
</table>

<p>Đặt <strong>Amazon SQS</strong> trực tiếp lên bàn cân cùng <strong>BullMQ 5 (Redis)</strong> và <strong>RabbitMQ</strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>) — ta sẽ bổ sung <strong>Apache Kafka</strong> ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a> rồi chốt ma trận chọn công cụ ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>BullMQ 5 (Redis)</th>
      <th>RabbitMQ (AMQP)</th>
      <th>Amazon SQS</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Gánh nặng vận hành</strong></td>
      <td>Tự quản Redis (RAM, lưu đĩa, <code>noeviction</code>, sao lưu).</td>
      <td>Tự quản cụm broker, cảnh báo RAM/đĩa Erlang, nâng cấp bản.</td>
      <td><strong>Cloud quản trọn gói</strong> (serverless, AWS tự nhân bản Multi-AZ).</td>
    </tr>
    <tr>
      <td><strong>Tính năng job có sẵn</strong></td>
      <td>Đủ mạnh: flow cha–con, ưu tiên, rate limiter, job scheduler, tự gia hạn lock, exponential backoff.</td>
      <td>Định tuyến exchange rất mạnh (<code>direct</code>/<code>topic</code>/<code>fanout</code>), prefetch QoS; việc trễ cần plugin hoặc wait-queue TTL.</td>
      <td>Tối giản: trễ tối đa 15 phút, nhóm FIFO, DLQ redrive; phát tán cần SNS (<a href="/courses/cloud-aws/learn?lessonSlug=aws-9-2-sns">AWS 9.2</a>), cron cần EventBridge (<a href="/courses/cloud-aws/learn?lessonSlug=aws-9-3-eventbridge">AWS 9.3</a>).</td>
    </tr>
    <tr>
      <td><strong>Đặc tính độ trễ</strong></td>
      <td>Thấp nhất — kết nối TCP dài tới Redis trong RAM trên cùng VPS/mạng nội bộ (tự đo trên hạ tầng của bạn).</td>
      <td>Thấp — kênh AMQP giữ kết nối TCP dài trong cùng VPC/mạng nội bộ (phụ thuộc cấu trúc mạng và chế độ ghi đĩa; cần tự đo).</td>
      <td>Cao hơn Redis/AMQP nội mạng — mỗi thao tác là một vòng gọi HTTPS tới điểm cuối AWS (tùy vùng AWS và đường mạng, cần tự đo).</td>
    </tr>
    <tr>
      <td><strong>Giữ tin &amp; kích thước</strong></td>
      <td>Bị giới hạn bởi RAM Redis.</td>
      <td>Phụ thuộc RAM/đĩa broker; hàng tồn dài dễ nặng bộ nhớ nếu cấu hình kém.</td>
      <td>Giữ tối đa <strong>14 ngày</strong>; thân tin tối đa <strong>1 MiB</strong> (hệ cũ vẫn giữ &lt; 256 KiB; tệp lớn cất S3/R2).</td>
    </tr>
    <tr>
      <td><strong>Cách tính tiền</strong></td>
      <td>Chi phí cố định VPS / Redis thuê (không tính phí từng job).</td>
      <td>Chi phí cố định máy chủ broker.</td>
      <td>Trả theo số request (mỗi khúc 64 KiB tính 1 request; lượt short poll rỗng cũng tính tiền).</td>
    </tr>
  </tbody>
</table>

<h3>7. Tình huống "Nếu… thì sao?", sự cố thật, góc kẻ xấu và bài học cho cuongthai.com</h3>
<p>Trước khi đưa hàng đợi cloud lên production, hãy tự hỏi mình bốn tình huống "nếu… thì sao?" hay gây mất ăn mất ngủ nhất:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu event loop của worker bị đơ trong lúc đang cầm tin SQS thì sao?</div><div class="lz-nsub">Dù bạn đã viết <code>setInterval</code> heartbeat gọi <code>ChangeMessageVisibility</code>, một đoạn xử lý CPU đồng bộ nặng (như nén ảnh lớn ngay trên luồng chính) sẽ chặn timer không chạy được. Hết visibility → worker khác lấy đúng tin đó → chạy trùng. Tách việc nặng CPU sang worker thread / tiến trình con, và luôn giữ handler idempotent.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu đặt thời hạn giữ tin (<code>MessageRetentionPeriod</code>) của DLQ bằng hàng gốc (cùng 4 ngày) thì sao?</div><div class="lz-nsub">Trên SQS Standard, đồng hồ đếm tuổi tin bắt đầu từ lúc tin vào <strong>hàng gốc</strong> — KHÔNG đếm lại từ 0 khi chuyển sang DLQ! Một tin nằm tồn từ thứ Ba rồi nhảy sang DLQ vào chiều thứ Sáu có thể tự bốc hơi cuối tuần trước khi kỹ sư kịp mở xem sáng thứ Hai. Luôn đặt tuổi giữ tin của DLQ dài hơn hàng gốc (ví dụ hàng gốc 4 ngày, DLQ 14 ngày).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu bấm redrive đổ 50.000 tin từ DLQ về hàng chính ở tốc độ tối đa thì sao?</div><div class="lz-nsub">Cơn sóng 50.000 tin ập xuống cùng lúc sẽ đánh gục lại PostgreSQL, máy chủ SMTP hay API bên thứ ba — tái hiện đúng sự cố vừa làm đầy DLQ. Luôn soi mẫu vài tin trước để chắc chắn đã vá đúng lỗi, rồi mới chạy Redrive có giới hạn tốc độ (<code>MaxNumberOfMessagesPerSecond</code>) trong khi theo dõi biểu đồ lỗi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu tệp <code>.env</code> trên máy cá nhân của dev trỏ nhầm vào URL hàng SQS production thì sao?</div><div class="lz-nsub">Khác với Redis nội bộ khóa cứng trên <code>127.0.0.1</code> trong VPS, hàng đợi SQS nhận kết nối HTTPS từ mọi nơi có khóa IAM hợp lệ. Worker đang chạy test trên laptop của bạn sẽ <strong>kéo trộm tin nhắn của khách hàng thật</strong>, xử lý bằng CSDL rỗng dưới máy rồi gọi <code>DeleteMessage</code> — xóa sổ vĩnh viễn đơn hàng production!</div></div></div>
</div>

<p>Tình huống số 4 không phải chuyện giả tưởng. Nhìn vào ba bài học có thật ngoài đời gắn chặt với cách vận hành hàng đợi cloud:</p>
<ul>
  <li><strong>Sự cố thật trên chính <code>cuongthai.com</code> (10/10/2026 — nhầm khóa dev/prod):</strong> Sự cố thực tế đã xảy ra chỉ gồm lưu trữ và email: khi chạy thử trên máy cá nhân với khóa Cloudflare R2 production, rác test nằm ngay trên bucket production (phải dọn tay 98 tệp) và một lượt chạy tự động gửi email báo cáo thật ra ngoài tới các địa chỉ giả gây hàng chục thư bị trả về. <em>Liên hệ sang bài toán cloud queue:</em> dù sự cố 10/10/2026 không dùng SQS, rủi ro nhầm <code>.env</code> theo đúng cơ chế đó sẽ tương tự — thậm chí nặng hơn nếu là SQS, vì một consumer chạy trên máy dev có thể kéo rồi gọi <code>DeleteMessage</code> làm xóa mất job của người dùng thật trên hàng production. Cách phòng: tách tài khoản AWS (hoặc role IAM quyền tối thiểu riêng từng môi trường, xem <a href="/courses/cloud-aws/learn?lessonSlug=aws-1-3-toi-thieu">AWS 1.3</a>), gắn hậu tố môi trường rõ ràng vào tên hàng đợi (<code>-dev</code> / <code>-prod</code>), và đặt chốt kiểm trong mã chặn khởi động nếu non-prod trỏ vào URL production.</li>
  <li><strong>Sự cố thật — GitLab.com mất dữ liệu ngày 31/01/2017 (postmortem chính thức 10/02/2017):</strong> Khi sự cố buộc phải khôi phục từ bản sao lưu định kỳ, đội vận hành mới phát hiện job <code>pg_dump</code> đã hỏng âm thầm từ trước còn email cảnh báo lỗi bị chặn vì DMARC. Áp thẳng bài học này sang SQS DLQ: một hàng DLQ không gắn cảnh báo CloudWatch cho <code>ApproximateNumberOfMessagesVisible &gt; 0</code> và <code>ApproximateAgeOfOldestMessage</code> thì chẳng khác gì thùng rác kín, đơn hỏng chất đống mà cả đội không hề hay biết.</li>
  <li><strong>Chuẩn công nghiệp — Stripe Engineering (2017, Idempotency Keys):</strong> Bài viết kỹ thuật nổi tiếng của Stripe giải thích vì sao thử lại qua mạng không đáng tin luôn đòi hỏi khóa idempotency ở tầng nghiệp vụ. Dù bạn chọn SQS Standard (at-least-once) hay SQS FIFO (chỉ chống trùng 5 phút phía gửi), mọi consumer thay đổi dữ liệu vẫn phải có khóa duy nhất trong PostgreSQL/Prisma (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc kẻ xấu: Bơm rác độn hóa đơn ("Denial of Wallet"), đánh cắp tin nhắn và tiêm payload độc.</strong> Hàng đợi cloud mở qua HTTPS và tính tiền theo từng request, sinh ra ba rủi ro mà Redis cục bộ trên VPS hiếm khi gặp:<br>1. <strong>Độn hóa đơn (Denial of Wallet) qua API công khai:</strong> Nếu route HTTP công khai đẩy thẳng dữ liệu người dùng vào SQS mà không rate-limit hay giới hạn kích thước, kẻ xấu có thể xả hàng loạt payload lớn (mỗi khúc 64 KiB bị tính 1 request) rồi kéo theo hàng nghìn lượt gọi AWS Lambda — biến một đợt spam nhỏ thành hóa đơn cloud bất ngờ.<br>2. <strong>Đánh cắp tin (Message Stealing) &amp; lộ dữ liệu do lộ khóa IAM rộng:</strong> Bất kỳ khóa IAM bị rò rỉ nào có quyền <code>sqs:ReceiveMessage</code> + <code>sqs:DeleteMessage</code> đều vừa đọc lén được thông tin nhạy cảm (nếu bạn phá luật Bài 1.3 mà nhét PII/token vào thân tin) vừa âm thầm xóa sạch việc thật của hệ thống. Luôn áp nguyên tắc quyền tối thiểu IAM, giữ mã hóa phía máy chủ (SSE-SQS hoặc SSE-KMS), và chỉ truyền mã ID.<br>3. <strong>Tiêm tin sai lược đồ (Poison Injection):</strong> Xem mọi thân tin SQS là đầu vào không đáng tin — luôn kiểm tra lược đồ chặt chẽ (ví dụ bằng Zod) trước khi chạm CSDL, và đưa ngay tin lỗi cú pháp ra DLQ hoặc log cách ly thay vì để worker văng vòng lặp liên tục.</p></div>

<div class="note-ct"><strong>Liên hệ thực tế với <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> đang chạy trên một VPS 6 GB RAM phía sau Cloudflare (DNS + proxy + R2), với Next.js, Express/TypeScript, PostgreSQL và Redis nằm gọn trong cùng Docker Compose. Với kiến trúc này, <strong>BullMQ trên container Redis sẵn có tốt hơn hẳn Amazon SQS</strong>: không phải quản lý thêm tài khoản cloud, độ trễ mạng nội bộ rất thấp, không tốn phí từng request, có sẵn flow/scheduler/backoff — đồng thời vẫn giải quyết triệt để chuyện Cloudflare cắt request quá ~100–125 giây (lỗi 524) bằng cách đẩy việc AI/ảnh chậm sang worker nền. Khi nào <code>cuongthai.com</code> (hoặc đồ án / dự án OJT của Cường) mới nên cân nhắc cloud queue? Khi tách worker khỏi VPS sang môi trường serverless (AWS Lambda hoặc Cloudflare Workers — nơi không giữ được kết nối TCP dài tới Redis trên một VPS), hoặc khi công ty yêu cầu hàng đợi bền vững đa vùng Multi-AZ mà không muốn tự trực quản trị cụm Redis.</div>

<h3>8. Ở công ty làm thế nào?</h3>
<p>Khi vào thực tập OJT hoặc làm backend Node.js ở đội chạy AWS / cloud-native, 5 quy ước sau gần như là luật bất thành văn trong mọi đợt review mã và cấu hình Terraform/CDK:</p>
<ol>
  <li><strong>Khai báo trọn bộ bằng Infrastructure-as-Code (Queue + DLQ + Cảnh báo):</strong> Không ai bấm tay tạo hàng đợi trên AWS Console cho production. Mỗi module Terraform/CDK tạo sẵn cặp hàng chính + DLQ cùng loại (Standard → Standard, FIFO → FIFO), đặt mặc định <code>ReceiveMessageWaitTimeSeconds = 20</code> (long polling), đặt tuổi giữ tin DLQ 14 ngày (dài hơn 4 ngày của hàng chính), và gắn sẵn CloudWatch Alarm cho <code>ApproximateAgeOfOldestMessage</code> (độ trễ tồn đọng) lẫn số tin DLQ &gt; 0 (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>).</li>
  <li><strong>Tính <code>VisibilityTimeout</code> có cơ sở, không đoán mò:</strong> Tài liệu AWS khuyến cáo với trigger AWS Lambda nên đặt <code>VisibilityTimeout</code> tối thiểu <strong>gấp 6 lần timeout của hàm Lambda</strong> (để đủ chỗ cho lần thử lại nội bộ và lúc bị bóp đồng thời). Với worker chạy trên ECS/EC2 có thời gian chạy biến thiên rộng, đặt mốc khởi điểm vừa phải (ví dụ 60 giây) kết hợp heartbeat gia hạn (kèm trần thời gian tối đa để tiến trình bị treo không gia hạn vô tận).</li>
  <li><strong>Ghép SNS → SQS fan-out + Outbox để không mất sự kiện:</strong> Vì SQS là điểm-tới-điểm, kiến trúc microservice thường ghép Transactional Outbox trên PostgreSQL (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>) đẩy vào một <strong>SNS topic</strong> (hoặc EventBridge), còn mỗi dịch vụ hạ nguồn (Email, Thanh toán, Thống kê) sở hữu một hàng SQS riêng đăng ký vào topic đó để không dịch vụ nào làm nghẽn dịch vụ kia.</li>
  <li><strong>Runbook xử lý và Redrive DLQ an toàn:</strong> (1) Nhận cảnh báo nhưng không tắt chuông vội; (2) xem thử 3–5 tin mẫu trong DLQ (không xóa) để phân loại gốc lỗi (đối tác sập tạm thời vs lỗi code vs tin rác); (3) triển khai bản vá và kiểm chứng; (4) chạy <strong>Redrive có giới hạn tốc độ</strong> (ví dụ 10–50 tin/giây) thay vì xả toàn bộ DLQ một lúc; (5) lưu biên bản rồi mới dọn các tin rác chắc chắn không phục hồi được.</li>
  <li><strong>Checklist review PR cho mọi SQS consumer:</strong> Handler chạy lại cùng một tin 2 lần có an toàn không? Có xử lý lỗi từng phần theo lô không? Có tách lỗi tạm thời (503, timeout) khỏi lỗi vĩnh viễn (400, sai schema) không? Worker có dừng kéo tin mới và hoàn tất tin đang cầm êm ái khi nhận <code>SIGTERM</code> không?</li>
</ol>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<p>Hàng đợi trên cloud — đặc biệt là Amazon SQS — xuất hiện rất dày trong các buổi phỏng vấn backend Node.js và AWS:</p>

<ol>
  <li><strong>[Intern / Fresher] "Visibility Timeout của SQS hoạt động thế nào, và khác gì với lock của BullMQ?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Khi consumer gọi <code>ReceiveMessage</code>, SQS chỉ ẩn tin trong <code>VisibilityTimeout</code> giây chứ chưa xóa. Nếu worker sập trước khi gọi <code>DeleteMessage</code>, hết thời gian ẩn tin tự hiện lại cho worker khác lấy. Khác với <code>Worker</code> của BullMQ (tự gia hạn khóa Redis ngầm định kỳ), SDK trần của SQS <em>không</em> tự gia hạn — với job chạy lâu, bạn phải chủ động gọi <code>ChangeMessageVisibility</code> làm heartbeat.</li>
      <li><em>Hỏi đào sâu "vì sao":</em> "Nếu job chạy 45 giây mà <code>VisibilityTimeout</code> là 30 giây và quên heartbeat thì chuyện gì xảy ra?" → Ở giây thứ 30, worker thứ hai nhận được đúng tin đó và hai worker chạy song song gây trùng tác dụng phụ nếu không có idempotency.</li>
      <li><em>Lỗi hay gặp:</em> Nói nhầm rằng "nhận tin xong là SQS xóa ngay" hoặc tưởng <code>VisibilityTimeout</code> sẽ tự giết worker chạy chậm (nó không bao giờ ngắt code của bạn — nó chỉ làm tin hiện lại trên hàng đợi!).</li>
    </ul>
  </li>
  <li><strong>[Junior 1–2 năm] "Đội bạn đã chuyển sang SQS FIFO để có 'exactly-once' cho email hóa đơn, vậy sao khách vẫn nhận 2 email giống nhau?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Cơ chế chống trùng của SQS FIFO chỉ chặn các lệnh <code>SendMessage</code> trùng lặp trong <strong>cửa sổ 5 phút</strong> ở phía gửi. Tin vẫn bị xử lý 2 lần nếu (a) cùng sự kiện nghiệp vụ được gửi lại sau phút thứ 5, hoặc (b) consumer gửi email xong rồi sập (hoặc quá <code>VisibilityTimeout</code>) trước khi gọi <code>DeleteMessage</code> khiến SQS FIFO giao lại đúng tin đó. Vì vậy vẫn bắt buộc cài idempotency theo khóa nghiệp vụ trong CSDL ở phía consumer.</li>
      <li><em>Hỏi đào sâu "vì sao":</em> "Vì sao vừa đổi sang SQS FIFO thì thông lượng bỗng tụt thê thảm dù có 10 worker?" → Thường do đặt chung một hằng số <code>MessageGroupId</code> (gây tắc đầu hàng toàn hệ thống) thay vì chia nhóm theo thực thể như <code>roomId</code> hay <code>userId</code>.</li>
      <li><em>Lỗi hay gặp:</em> Khẳng định "dùng FIFO là đảm bảo đúng 1 lần từ đầu tới cuối, không cần viết consumer idempotent nữa."</li>
    </ul>
  </li>
  <li><strong>[Mid 2–3 năm] "SQS không có sẵn exponential backoff như BullMQ. Bạn cài thử lại lùi dần thế nào và làm sao không chạy lại các tin khỏe trong một lô 10 tin?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Đọc thuộc tính <code>ApproximateReceiveCount</code> của tin; khi bắt lỗi tạm thời, tính thời gian chờ <code>min(max, base * 2^(count - 1) + jitter)</code> rồi gọi <code>ChangeMessageVisibility</code> chỉ cho riêng tin lỗi đó. Với lô 10 tin, xử lý độc lập từng tin, xóa ngay các tin thành công (hoặc bằng <code>DeleteMessageBatch</code>), và nếu dùng AWS Lambda thì bật <code>ReportBatchItemFailures</code> để chỉ trả về ID các tin lỗi.</li>
      <li><em>Hỏi đào sâu "vì sao":</em> "Sao không gọi <code>SendMessage</code> gửi lại tin kèm <code>DelaySeconds</code> cho nhanh?" → Gửi lại sẽ tạo một tin mới tinh với <code>ApproximateReceiveCount = 1</code>, làm hỏng bộ đếm <code>maxReceiveCount</code> của SQS khiến tin độc lặp vô tận không bao giờ sang được DLQ!</li>
      <li><em>Lỗi hay gặp:</em> Tự đẩy lại tin lỗi vào hàng đợi mà không giữ bộ đếm số lần thử (tạo vòng lặp vô hạn đốt tiền cloud).</li>
    </ul>
  </li>
  <li><strong>[Senior 3+ năm] "Hệ thống đã chạy BullMQ trên Redis ở VPS. Khi nào mới đáng chuyển sang Amazon SQS (hoặc Cloudflare Queues), và cái giá ẩn khi chuyển là gì?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Đáng chuyển khi yêu cầu kiến trúc hoặc chi phí vận hành đòi hỏi: ví dụ chuyển worker lên serverless (Lambda / Cloudflare Workers) không hợp giữ kết nối TCP dài tới Redis; cần độ bền đa vùng Multi-AZ và giữ hàng tồn tới 14 ngày mà không muốn nuôi cụm Redis HA; hoặc tách nhiều microservice đa ngôn ngữ trên AWS qua SNS → SQS. Cái giá ẩn gồm mất các tính năng giàu tiện ích của BullMQ (luồng cha–con, ưu tiên, rate limiter, độ trễ nội mạng thấp), phí tính theo từng khúc 64 KiB / short poll, bẫy đồng hồ tuổi tin DLQ ở hàng Standard, và kỷ luật tách IAM dev/prod để laptop không bao giờ kéo nhầm tin production.</li>
      <li><em>Hỏi đào sâu "vì sao":</em> "Nếu một sự kiện cần gửi đồng thời cho 3 dịch vụ độc lập thì chỉ dùng một hàng SQS có được không?" → Không, vì SQS là điểm-tới-điểm (một consumer xóa là mất với tất cả). Phải đặt SNS topic (hoặc EventBridge) ở phía trước phát tán vào 3 hàng SQS riêng — hoặc cân nhắc Kafka (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>) nếu cần nhật ký tua lại được.</li>
      <li><em>Lỗi hay gặp:</em> Nói "SQS lúc nào cũng hơn BullMQ vì là đồ của AWS" mà không phân tích độ trễ, mô hình tính phí hay tính năng bị mất đi.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chạy đủ 3 chương trình demo trên máy:</strong> Mở terminal tại thư mục khoá học và chạy lần lượt <code>node chay/job-7-2-sqs/01-mo-phong-visibility-heartbeat-backoff.mjs</code>, <code>node chay/job-7-2-sqs/02-mo-phong-fifo-group-dedup.mjs</code> và <code>node chay/job-7-2-sqs/03-doi-chieu-bullmq-lock-vs-sqs.mjs</code> (cần <code>redis-server</code> trên máy; với Node 22 bản bất kỳ, tệp <code>.mjs</code> chạy thẳng không cần cờ phụ). So kỹ các mốc mili-giây ở Ca A vs Ca B và Phần 3 của Demo 2.</li>
  <li><strong>Tự tái hiện lỗi gia hạn muộn trong Demo 1:</strong> Chép <code>chay/job-7-2-sqs/01-mo-phong-visibility-heartbeat-backoff.mjs</code> sang một tệp nháp rồi đổi chu kỳ heartbeat trong hàm <code>runCaseB()</code> từ <code>90</code> ms lên <code>180</code> ms (dài hơn <code>visibilityTimeoutMs: 150</code>). Chạy lại và quan sát <code>Worker-2</code> lấy trùng <code>LF-802</code> còn nhịp gia hạn muộn của <code>Worker-1</code> nhận về mã lỗi của bộ mô phỏng <code>{"ok":false,"error":"ReceiptHandleIsInvalid"}</code>.</li>
  <li><strong>Thêm phòng lab thứ 4 và đo mở rộng FIFO:</strong> Trong bản sao nháp của <code>chay/job-7-2-sqs/02-mo-phong-fifo-group-dedup.mjs</code>, thêm 2 sự kiện cho phòng <code>LAB-F606</code> vào mảng <code>items</code> trong <code>benchGrouping()</code>, rồi tăng lên 4 worker bằng cách thêm <code>worker('W4')</code> vào mảng <code>await Promise.all([worker('W1'), worker('W2'), worker('W3')])</code> ở dòng 134 của <code>benchGrouping()</code>. Ghi lại thời gian hoàn tất của <code>1-nhom-global</code> so với <code>tach-theo-roomId</code>, đồng thời kiểm tra <code>1-BOOK</code> luôn xong trước <code>2-REMIND</code> ở cả 4 phòng.</li>
  <li><strong>Thêm jitter vào backoff trong Demo 1:</strong> Trong hàm <code>runCaseC()</code> ở bản sao nháp của <code>01-mo-phong-visibility-heartbeat-backoff.mjs</code>, sửa công thức <code>backoffMs</code> để cộng thêm jitter ngẫu nhiên (<code>Math.floor(Math.random() * 25)</code>) và chặn trần bằng <code>Math.min(200, ...)</code>, chạy lại và xác nhận <code>LF-803</code> vẫn thành công ở lần 3 còn <code>LF-POISON</code> vẫn vào <code>dlq</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 3 kịch bản chạy xong với mã thoát <code>0</code> (không còn tiến trình Redis nào treo nền); bản sửa Ca B tái hiện đúng lỗi <code>ReceiptHandleIsInvalid</code> kèm chạy trùng ở Worker-2; và phép đo 4 phòng FIFO hoàn tất nhanh hơn tối thiểu 2,5 lần khi chia nhóm theo <code>roomId</code> so với <code>global</code> (lý thuyết tối đa là 4 lần, vì chi phí hẹn giờ và vòng poll khiến số đo thực tế thấp hơn trần lý thuyết) mà vẫn giữ đúng thứ tự trong từng phòng.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Visibility Timeout (thời gian ẩn tin)</span><span class="v">Khoảng thời gian một tin SQS vừa nhận bị giấu khỏi các consumer khác trước khi hiện lại nếu chưa bị xóa.</span></div>
  <div class="kv"><span class="k">ReceiptHandle (biên lai lượt nhận)</span><span class="v">Mã định danh riêng của một lần nhận tin, bắt buộc phải đưa vào khi gọi <code>DeleteMessage</code> hoặc <code>ChangeMessageVisibility</code>.</span></div>
  <div class="kv"><span class="k">ChangeMessageVisibility (gia hạn / lùi thời gian ẩn)</span><span class="v">Lệnh API dùng để kéo dài thời gian xử lý cho job chậm (heartbeat) hoặc tự tạo khoảng chờ backoff khi thử lại.</span></div>
  <div class="kv"><span class="k">MessageGroupId (khóa nhóm thứ tự FIFO)</span><span class="v">Đơn vị giữ thứ tự của SQS FIFO: tin cùng nhóm chạy tuần tự đúng thứ tự, tin khác nhóm chạy song song độc lập.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (tắc đầu hàng)</span><span class="v">Tình trạng một tin chạy chậm hoặc tin lỗi ở đầu nhóm FIFO chặn đứng mọi tin xếp phía sau trong cùng nhóm đó.</span></div>
  <div class="kv"><span class="k">RedrivePolicy &amp; DLQ (chính sách đẩy tin chết)</span><span class="v">Cấu hình chuyển tin sang Dead-Letter Queue khi <code>ApproximateReceiveCount</code> vượt <code>maxReceiveCount</code>, kèm tính năng Redrive đưa tin về sau khi vá lỗi.</span></div>
  <div class="kv"><span class="k">Partial Batch Failure (lỗi từng phần theo lô)</span><span class="v">Xóa ngay các tin thành công trong lô và chỉ báo lại ID tin lỗi (<code>batchItemFailures</code>) để không chạy trùng những tin đã xong.</span></div>
  <div class="kv"><span class="k">Long Polling (kéo tin chờ dài — <code>WaitTimeSeconds</code>)</span><span class="v">Giữ kết nối <code>ReceiveMessage</code> tối đa 20 giây chờ tin tới thay vì trả rỗng ngay, giảm mạnh chi phí request và độ trễ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Hàng đợi trên cloud đổi độ trễ và tiện ích sẵn có để lấy việc không phải nuôi broker:</strong> Amazon SQS (cùng họ hàng Cloudflare Queues, GCP Pub/Sub, Azure Service Bus, QStash) gỡ bỏ gánh nặng trực cụm Redis/RabbitMQ và tính tiền theo request HTTPS.</li>
  <li><strong>Visibility Timeout KHÔNG tự gia hạn như lock của BullMQ:</strong> Khác với <code>LockManager</code> tự động của BullMQ, consumer SQS trần phải tự gọi <code>ChangeMessageVisibility</code> làm heartbeat cho job chạy lâu — và luôn phải idempotent vì khi hết thời gian ẩn, worker khác đã nhận và chạy song song cùng tin đó (không thể trông vào lỗi của <code>DeleteMessage</code> bằng handle cũ để chặn chạy trùng).</li>
  <li><strong>Backoff và tách lỗi theo lô là việc bạn phải tự lo:</strong> Tự tính exponential backoff có jitter qua <code>ChangeMessageVisibility</code> (đừng gửi lại tin mới kẻo reset <code>ApproximateReceiveCount</code>), và luôn xóa từng tin khỏe hoặc trả <code>batchItemFailures</code> khi chạy Lambda.</li>
  <li><strong>SQS FIFO giữ thứ tự theo nhóm và chỉ chống trùng 5 phút phía gửi:</strong> Chọn <code>MessageGroupId</code> phân tán tốt (như <code>roomId</code>) để tránh Head-of-Line Blocking, và vẫn giữ khóa duy nhất trong CSDL vì FIFO không chống trùng khi worker chết sau tác dụng phụ.</li>
  <li><strong>Canh kỹ DLQ và tách môi trường:</strong> Đặt thời gian giữ tin của DLQ dài hơn hàng gốc (đồng hồ tuổi tin hàng Standard không reset), bật cảnh báo DLQ &gt; 0 và tuổi tin cũ nhất, redrive chậm có kiểm soát, và khóa IAM chặt để máy dev không bao giờ kéo trộm tin production.</li>
  <li><strong>Bước tiếp theo:</strong> Tới đây mọi hệ thống bạn học (BullMQ, RabbitMQ, SQS) đều xóa tin ngay sau khi xử lý xong. Ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3 — Kafka: một nhật ký, không phải hàng đợi</a>, bạn sẽ thấy mọi thứ thay đổi thế nào khi tin nhắn ở lại trong một cuốn nhật ký nối đuôi để nhiều nhóm consumer đọc lại được — rồi đặt cả bốn hệ thống lên bàn cân quyết định ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>.</li>
</ul>

<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS Developer Guide (Tài liệu chính thức AWS)</span><span class="lc-sub">Nguồn gốc chính xác nhất về Visibility Timeout, ReceiptHandle, FIFO MessageGroupId &amp; cửa sổ chống trùng 5 phút, DLQ Redrive và các giới hạn hạn mức.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐂</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tra cứu chi tiết cơ chế tự gia hạn lock của BullMQ 5 (<code>lockDuration</code>, <code>stalledInterval</code>), cửa sổ <code>deduplication</code> và chiến lược backoff có sẵn.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với idempotency (2017)</span><span class="lc-sub">Lý giải vì sao khóa idempotency ở tầng nghiệp vụ vẫn bắt buộc ngay cả khi hàng đợi có cam kết FIFO hay chống trùng.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Bài học thực tế về lỗi chạy nền hỏng âm thầm và cảnh báo không tới nơi: mọi tấm lưới an toàn (sao lưu hay DLQ) đều vô nghĩa nếu không ai canh.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.3 — Kafka: a log, not a queue|||7.3 — Kafka: một nhật ký, không phải hàng đợi",
      slug: "job-7-3-kafka",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu bản chất Apache Kafka là một nhật ký phân tán chỉ ghi nối (distributed append-only log), không phải hàng đợi việc: Topic, Partition, Offset, Partition Key và hot partition, Consumer Group & Rebalance, Replay lịch sử, đối chiếu thực nghiệm với BullMQ 5 trên Redis 8.2.2, khi nào thật sự đáng dùng Kafka, góc nhìn kẻ xấu và câu hỏi phỏng vấn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.3 · Other Queue Systems</span>
<h2>Apache Kafka: a distributed append-only log, not a task queue</h2>
<p class="lead">Every time a backend student hears "high-scale asynchronous messaging", someone shouts <strong>"just use Kafka!"</strong> — yet treating Apache Kafka as a drop-in replacement for BullMQ, RabbitMQ (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>), or Amazon SQS (<a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Lesson 7.2</a>) is one of the fastest ways to over-engineer a backend and create subtle production bugs. Kafka is fundamentally a <strong>distributed append-only commit log on disk</strong>, not a task queue: reading a record never deletes it, parallelism is bounded by <strong>partitions</strong>, and retrying one failed message can freeze an entire partition unless you build extra machinery. By the end of this lesson, you will understand partitions, offsets, consumer groups, rebalancing, and replay — and know exactly when Kafka earns its operational weight and when BullMQ is the smarter engineering choice.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 (Streams: a log that remembers)</a> and <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3 (Consumer groups)</a>: how an in-memory append-only log works in Redis Streams and how Redis consumer groups track individual in-flight entries via PEL and <code>XACK</code>. We will not repeat <code>XADD</code>/<code>XREADGROUP</code> syntax here — instead, this lesson focuses on <strong>Apache Kafka's disk-backed partitioned log model</strong>, how Kafka's partition-ownership consumer group differs radically from both BullMQ queues and Redis Streams PEL, why Kafka resists per-job retries and delays, and when it is truly worth adopting. You will later study full Kafka cluster administration, Schema Registry, and KafkaJS testing in depth in the dedicated <a href="/courses/kafka">Apache Kafka course</a>.</p></div>

<h3>1. What is Kafka? Why "a log, not a queue"?</h3>
<p><strong>Apache Kafka</strong> was built internally at LinkedIn to unify massive streams of activity tracking and operational metrics, open-sourced in early 2011, and graduated as an Apache Top-Level Project in 2012. Notice what problem created it: LinkedIn was <em>not</em> trying to build a background email scheduler for a single monolith. They needed a durable, high-throughput <strong>event highway</strong> where dozens of independent teams (search indexing, analytics, fraud detection, recommendations, audit logs) could read the exact same stream of billions of events at their own speed without stepping on each other.</p>

<p>That origin explains the single mental shift you must make today. In a traditional <strong>queue</strong> (BullMQ on Redis, RabbitMQ, Amazon SQS), the broker tracks the state of <em>every individual job</em> (waiting, active, delayed, failed) and <strong>removes</strong> the job once a worker finishes it. In <strong>Kafka</strong>, the broker knows nothing about whether a job "succeeded" or "failed": it simply appends immutable bytes to the end of sequential files on disk and keeps them for a configured <strong>retention period</strong> (for example, 7 days or a disk size limit), whether zero services or ten services have read them.</p>

<p>To make this concrete, picture a <strong>multi-volume ledger library with department bookmarks</strong>:</p>
<ul>
  <li><strong>Topic (A filing cabinet for one event stream):</strong> A named category such as <code>labflow.booking.events</code> that stores every booking fact (created, confirmed, updated, cancelled).</li>
  <li><strong>Partition (Individual bound notebooks inside the cabinet):</strong> Instead of cramming every writer into one giant notebook, the cabinet splits events across multiple numbered notebooks — <strong>P0, P1, P2</strong>. Clerks can only write on the next empty line at the end (<strong>append-only</strong>) and never tear out pages after someone reads them.</li>
  <li><strong>Offset (The permanent line number):</strong> Every line in a notebook gets a strictly increasing integer starting from <code>0, 1, 2, ...</code>. Line <code>5</code> in notebook P0 is a completely separate record from line <code>5</code> in notebook P1.</li>
  <li><strong>Partition Key (The filing rule):</strong> Before writing an event, the clerk hashes a chosen key — say <code>roomId</code> — to pick a notebook (<code>hash(roomId) % 3</code>). Every event for room <code>LAB-101</code> lands in the exact same notebook in chronological order.</li>
  <li><strong>Consumer Group &amp; Committed Offset (Each department's own set of bookmarks):</strong> The Email team (<code>cg-email</code>), Analytics team (<code>cg-analytics</code>), and Audit team (<code>cg-audit</code>) are separate <strong>consumer groups</strong>. Each team keeps its own sticky bookmark (committed offset) in every notebook. Email might be at line 150 while Analytics is still at line 80 — and a brand-new Audit team hired next week can place its bookmark at line <code>0</code> and <strong>replay</strong> the entire week of history!</li>
  <li><strong>One partition = at most one consumer per group:</strong> Inside the <em>same</em> department, only <strong>one</strong> staff member may hold a given notebook at a time so two teammates never process the same line simultaneously. If the cabinet has 3 notebooks and Email sends 5 staff members, 3 hold notebooks and <strong>2 sit completely idle</strong>.</li>
  <li><strong>Why it is NOT a task queue:</strong> Because a department only has <em>one bookmark per notebook</em>, if line 42 hits a temporary SMTP timeout, the clerk cannot move the bookmark to line 43 and "come back to line 42 in five minutes". Moving the bookmark past 42 marks 42 as done!</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Producer + Partitioner</span><span class="lz-v">Appends event records with an optional <code>key</code> (e.g., <code>roomId</code>). Hashes the key to choose a target partition; batches records and compresses them for high sequential throughput.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Topic &amp; Partitions (Disk Log)</span><span class="lz-v">Each partition is an ordered, immutable append-only sequence of log segments on disk. Records get sequential integer offsets (<code>0, 1, 2...</code>) and are never deleted on read.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Brokers, Replication &amp; KRaft</span><span class="lz-v">A cluster of brokers replicates each partition across a <strong>Leader</strong> and <strong>Followers</strong> (tracked in the <strong>ISR</strong> — In-Sync Replicas). Modern Kafka coordinates cluster metadata via <strong>KRaft</strong> (no ZooKeeper required).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Consumer Groups &amp; Offsets</span><span class="lz-v">Each group independently tracks one committed offset per partition (stored in Kafka's internal <code>__consumer_offsets</code> topic). Within one group, each partition is owned by at most one consumer.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Retention / Compaction</span><span class="lz-v">Old log segments are pruned by time (e.g., 7 days) or size (<code>retention.bytes</code>), or compacted to keep only the latest value per key — completely independent of consumer reads.</span></div>
</div>

<h3>2. Partition, Offset, Partition Key, and the power of Replay</h3>
<p>In Kafka, the <strong>partition</strong> is the master lever that controls <em>both</em> ordering and horizontal scalability. Understanding three hard rules about partitions will save you from the most expensive architectural mistakes:</p>

<ol>
  <li><strong>Ordering exists ONLY inside a single partition, never across the whole topic:</strong> If <code>booking.created</code> for <code>LAB-101</code> lands in <code>P1</code> and <code>booking.cancelled</code> for <code>LAB-101</code> lands in <code>P0</code> (because you forgot to pass a <code>key</code>), two consumers can process <code>cancelled</code> <em>before</em> <code>created</code>. Passing <code>key: booking.roomId</code> ensures every event for that room hashes to the same partition and stays strictly ordered.</li>
  <li><strong>Hot Partition (Data Skew):</strong> Key-based ordering comes with a sharp trade-off. If one room (<code>LAB-VIP</code>) or one huge enterprise tenant generates a disproportionate share of events, every single one of those events hits the same single partition — overloading one consumer while other partitions sit nearly empty. You cannot "split" one hot key across two consumers without giving up strict per-key ordering.</li>
  <li><strong>Replication &amp; Durability:</strong> To survive a broker crash without losing committed records, production clusters run at least 3 brokers with <code>replication.factor = 3</code> (1 Leader + 2 Followers). When a producer sets <code>acks = all</code> (<code>-1</code> in KafkaJS) and the topic enforces <code>min.insync.replicas = 2</code>, Kafka only acknowledges the write after both the leader and at least one follower in the <strong>ISR (In-Sync Replicas)</strong> have persisted the record.</li>
</ol>

<p>Let us see partitioning, hot-partition skew, independent consumer groups, and time-travel replay with your own eyes in <strong>Demo 1</strong> (<code>chay/job-7-3-kafka/01-nhat-ky-partition-offset-replay.mjs</code>). Because this authoring machine has no Docker or live Kafka cluster, the script implements a faithful in-memory <code>MiniKafkaTopic</code> with FNV-1a key hashing, append-only partition logs, per-group offsets, lag calculation, and <code>seekToBeginning()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally (Node 22+): node chay/job-7-3-kafka/01-nhat-ky-partition-offset-replay.mjs</span>
function hashPartition(key, numPartitions) {
  <span class="tok-comment">// Deterministic FNV-1a 32-bit hash: identical keys always map to the same partition</span>
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % numPartitions;
}

class MiniKafkaTopic {
  constructor(name, numPartitions) {
    this.name = name;
    this.numPartitions = numPartitions;
    this.partitions = Array.from({ length: numPartitions }, () =&gt; []);
    this.groupOffsets = new Map(); <span class="tok-comment">// groupId -&gt; next offset to read per partition</span>
  }

  produce(key, value) {
    const partition = hashPartition(String(key), this.numPartitions);
    const log = this.partitions[partition];
    const offset = log.length; <span class="tok-comment">// append-only: monotonically increasing 0, 1, 2...</span>
    const record = { partition, offset, key, value };
    log.push(record);
    return record;
  }

  seekToBeginning(groupId) {
    <span class="tok-comment">// Time-travel replay: reset only this group's bookmark back to offset 0</span>
    this.groupOffsets.set(groupId, Array(this.numPartitions).fill(0));
  }
}</code></pre>

<div class="out">=== PHAN A: Ghi 9 su kien vao 3 partition theo key=roomId ===
PRODUCE key=LAB-101 -&gt; P1 offset=0 | BK-101 booking.created
PRODUCE key=LAB-103 -&gt; P0 offset=0 | BK-102 booking.created
PRODUCE key=LAB-VIP -&gt; P2 offset=0 | BK-104 booking.created
PRODUCE key=LAB-101 -&gt; P1 offset=1 | BK-101 booking.confirmed
PRODUCE key=LAB-VIP -&gt; P2 offset=1 | BK-104 booking.confirmed
PRODUCE key=LAB-103 -&gt; P0 offset=1 | BK-102 booking.confirmed
PRODUCE key=LAB-VIP -&gt; P2 offset=2 | BK-104 booking.updated
PRODUCE key=LAB-VIP -&gt; P2 offset=3 | BK-104 booking.checked_in
PRODUCE key=LAB-101 -&gt; P1 offset=2 | BK-101 booking.cancelled

--- So luong ban ghi tung partition (nhin lech tai / hot partition) ---
P0 [len=2]: 0:LAB-103(created), 1:LAB-103(confirmed)
P1 [len=3]: 0:LAB-101(created), 1:LAB-101(confirmed), 2:LAB-101(cancelled)
P2 [len=4]: 0:LAB-VIP(created), 1:LAB-VIP(confirmed), 2:LAB-VIP(updated), 3:LAB-VIP(checked_in)

=== PHAN B: Nhieu Consumer Group doc doc lap &amp; Replay tu offset 0 ===
cg-email doc xong 9 su kien | P0:2/2(lag=0) | P1:3/3(lag=0) | P2:4/4(lag=0) =&gt; totalLag=0
Tong ban ghi CON NGUYEN tren dia sau khi cg-email doc xong: 9 (KHONG bi xoa!)
cg-analytics (cham hon) moi doc 3 su kien | P0:1/2(lag=1) | P1:1/3(lag=2) | P2:1/4(lag=3) =&gt; totalLag=6
cg-audit (service moi deploy sau) replay tu dau: 9 su kien | P0:2/2(lag=0) | P1:3/3(lag=0) | P2:4/4(lag=0) =&gt; totalLag=0

--- Gia lap cg-analytics sua bug va replay lai toan bo tu offset 0 ---
Sau seekToBeginning: P0:0/2(lag=2) | P1:0/3(lag=3) | P2:0/4(lag=4) =&gt; totalLag=9
cg-analytics doc lai xong 9 su kien | P0:2/2(lag=0) | P1:3/3(lag=0) | P2:4/4(lag=0) =&gt; totalLag=0</div>

<p><em>(Measured on the authoring machine: macOS arm64, Node v26.8.1; because the hash function is deterministic, your machine produces the exact same partition mapping and offsets.)</em> Study what just happened in Part A and Part B:</p>
<ul>
  <li>Every lifecycle event of <code>LAB-101</code> (<code>created → confirmed → cancelled</code>) landed sequentially on <code>P1</code> at offsets <code>0, 1, 2</code>, while <code>LAB-VIP</code> piled 4 records onto <code>P2</code> (a miniature hot partition).</li>
  <li>After <code>cg-email</code> finished all 9 records (<code>totalLag=0</code>), <strong>all 9 records remained intact on disk</strong>.</li>
  <li><code>cg-analytics</code> lagged behind by 6 records without slowing <code>cg-email</code> down by a single millisecond.</li>
  <li><code>cg-audit</code> joined later and replayed all 9 records from offset <code>0</code> — and when we simulated fixing a bug in <code>cg-analytics</code>, calling <code>seekToBeginning('cg-analytics')</code> rebuilt its entire view without touching <code>cg-email</code> or <code>cg-audit</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — increasing the partition count breaks key-to-partition history.</strong> Suppose your topic starts with 3 partitions and <code>hash('LAB-103') % 3 === 0</code> (as in Demo 1 above). Six months later you bump the topic to 6 partitions to get more throughput. Suddenly <code>hash('LAB-103') % 6 === 3</code>! New events for <code>LAB-103</code> now flow into <code>P3</code> while older unread events for <code>LAB-103</code> are still sitting in <code>P0</code> — temporarily breaking strict per-key ordering for existing keys. Note also that Kafka lets you <em>increase</em> partition count, never decrease it. Plan your initial partition count carefully (you will explore sizing formulas in <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Apache Kafka 5.2</a>).</p></div>

<h3>3. Consumer Group, Rebalance, and the "Kafka as a task queue" trap</h3>
<p>Here is where developers coming from BullMQ or Redis Streams get blindsided. Remember how Redis Streams Consumer Groups (<a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3</a>) let 5 workers pull individual entries from <em>one</em> stream and track each entry in a PEL? <strong>Kafka does NOT work like that.</strong></p>

<p>In Kafka, the unit of work assignment inside a consumer group is the <strong>entire partition</strong>, not an individual message. This single rule creates three huge operational consequences:</p>
<ol>
  <li><strong>Hard parallelism ceiling:</strong> A consumer group can never have more active consumers than partitions. With 3 partitions and 5 consumer containers running, 2 containers sit completely idle (serving only as warm standbys if one of the active 3 crashes).</li>
  <li><strong>Rebalance &amp; At-Least-Once duplicates:</strong> Whenever a consumer joins, leaves, deploys, crashes, or fails to call <code>poll()</code> within <code>max.poll.interval.ms</code> (default 5 minutes in standard Kafka clients), the group coordinator triggers a <strong>rebalance</strong> to redistribute partitions. If a consumer finished sending an email for offset <code>0</code> and crashed <em>before</em> committing offset <code>1</code>, the new owner of that partition starts from offset <code>0</code> and delivers a <strong>duplicate</strong> — proving Kafka consumers still obey <strong>at-least-once delivery</strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Lesson 3.1</a>) and require idempotent processing (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</li>
  <li><strong>Head-of-Line Blocking when used as a task queue:</strong> Suppose offset <code>1</code> (<code>BK-902</code>) on <code>P0</code> fails because the SMTP server returned <code>503</code>, while offsets <code>2</code> (<code>BK-903</code>) and <code>3</code> (<code>BK-904</code>) are completely healthy bookings that happened to hash into <code>P0</code>. If your consumer sleeps and retries <code>BK-902</code> in place, <code>BK-903</code> and <code>BK-904</code> freeze behind it — and if retries drag past <code>max.poll.interval.ms</code>, Kafka kicks the consumer out, reassigns <code>P0</code>, and triggers a <strong>rebalance storm</strong>! To avoid blocking, Kafka teams must publish failed records into separate <strong>Retry Topics</strong> (e.g., <code>.retry-1m</code>, <code>.retry-5m</code>) and a <strong>Dead-Letter Topic (DLT)</strong>, then commit the main offset immediately — trading away strict per-key ordering for that failed key and multiplying topic/consumer maintenance.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Offset 1 fails SMTP</span><span class="lz-d">Consumer reads <code>P0 offset=1</code> (<code>BK-902</code>) and hits a transient <code>SMTP 503</code> error while <code>BK-903</code> &amp; <code>BK-904</code> wait right behind it.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Do NOT sleep in-place</span><span class="lz-d">Sleeping inside the poll loop blocks every unrelated booking on <code>P0</code> and risks breaching <code>max.poll.interval.ms</code> (rebalance storm).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Route to .retry / .dlt</span><span class="lz-d">Consumer publishes <code>BK-902</code> (with attempt count &amp; error headers) to <code>labflow.booking.events.retry</code> (or <code>.dlt</code> once attempts are exhausted).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Commit &amp; keep moving</span><span class="lz-d">Consumer commits offset <code>2</code> on <code>P0</code> immediately so <code>BK-903</code> and <code>BK-904</code> finish with zero delay; a separate retry consumer handles <code>.retry</code>.</span></div>
</div>

<p>Run <strong>Demo 2</strong> (<code>chay/job-7-3-kafka/02-consumer-group-rebalance-va-chan-dau-hang.mjs</code>) to watch all three mechanisms happen side by side:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally (Node 22+): node chay/job-7-3-kafka/02-consumer-group-rebalance-va-chan-dau-hang.mjs</span>
function assignPartitionsRoundRobin(numPartitions, consumerIds) {
  const map = new Map(consumerIds.map((id) =&gt; [id, []]));
  if (consumerIds.length === 0) return map;
  for (let p = 0; p &lt; numPartitions; p++) {
    <span class="tok-comment">// Each partition belongs to at most ONE consumer in the group</span>
    const owner = consumerIds[p % consumerIds.length];
    map.get(owner).push(p);
  }
  return map;
}</code></pre>

<div class="out">=== CA A: 3 Partition voi 2 -&gt; 3 -&gt; 5 Consumer trong cung nhom cg-notify ===
2 consumers -&gt; c1=[P0,P2] | c2=[P1] (idle=0)
3 consumers -&gt; c1=[P0] | c2=[P1] | c3=[P2] (idle=0)
5 consumers -&gt; c1=[P0] | c2=[P1] | c3=[P2] | c4=[IDLE] | c5=[IDLE] (idle=2)

=== CA B: Consumer sap truoc khi commit offset -&gt; Rebalance &amp; xu ly trung ===
Truoc su co: P1 giao cho c2 | committedOffset=0
c2 DA GUI email cho offset=0 (BK-201), nhung sap TRUOC khi commitOffsets!
Rebalance kich hoat: P1 chuyen tu c2 -&gt; c1 | c1 doc lai tu committedOffset=0
c1 xu ly offset=0 (BK-201) -&gt; DUPLICATE! (can idempotency key) | commit=1
c1 xu ly offset=1 (BK-202) -&gt; OK | commit=2

=== CA C: Khong phai hang doi viec - Blocking retry tai cho vs Retry/DLT topic ===
-- Cach 1 (SAI): Retry tai cho trong consumer P0 (backoff 80ms + 120ms) --
[+017ms] P0 offset=0 (BK-901) xong | commit=1
[+017ms] P0 offset=1 (BK-902) loi SMTP lan 1 -&gt; ngu 80ms (CHAN CA P0!)
[+100ms] P0 offset=1 (BK-902) loi SMTP lan 2 -&gt; ngu 120ms (CHAN CA P0!)
[+236ms] P0 offset=1 (BK-902) xong | commit=2
[+253ms] P0 offset=2 (BK-903) xong | commit=3
[+269ms] P0 offset=3 (BK-904) xong | commit=4
-- Cach 2 (DUNG kieu Kafka): Day BK-902 sang topic .retry &amp; commit ngay --
[+016ms] P0 offset=0 (BK-901) xong KHONG BI CHAN | commit=1
[+032ms] P0 offset=1 (BK-902) loi -&gt; chuyen sang labflow.booking.events.retry | commit=2
[+049ms] P0 offset=2 (BK-903) xong KHONG BI CHAN | commit=3
[+067ms] P0 offset=3 (BK-904) xong KHONG BI CHAN | commit=4
Topic phu .retry dang giu: BK-902 (can them 1 consumer group rieng de doc lai)</div>

<p><em>(One real run measured on macOS arm64, Node v26.8.1 — millisecond timestamps vary slightly by OS timer scheduling, while the structural invariants stay identical: <code>idle=2</code> at 5 consumers, <code>DUPLICATE!</code> after crash-before-commit, and <code>269ms</code> blocked vs <code>67ms</code> non-blocking.)</em> Look at Case C: in Approach 1, healthy bookings <code>BK-903</code> and <code>BK-904</code> waited until <code>+253ms</code> and <code>+269ms</code> purely because an unrelated booking sat ahead of them in <code>P0</code>. Approach 2 finished them at <code>+49ms</code> and <code>+67ms</code> — at the cost of building and running an extra <code>.retry</code> topic and a second consumer group! You will explore rebalance protocols (eager vs cooperative sticky) deeply in <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Apache Kafka 3.4</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — running slow jobs inside consumer callbacks triggers an endless rebalance loop (and Java <code>poll()</code> differs from Node.js <code>kafkajs</code>).</strong> Keep the two client models separate: (1) In <strong>standard <code>poll()</code> clients</strong> (Java client, <code>librdkafka</code>), batch size is capped by <code>max.poll.records</code> and the entire batch must finish before the next <code>poll()</code> within <code>max.poll.interval.ms</code> (default 300 seconds) — background heartbeats do <em>not</em> save a consumer that fails to call <code>poll()</code> in time (e.g., 500 records × 1s = 500s &gt; 300s ⇒ the broker declares the consumer dead, revokes its partitions, and hands the exact same uncommitted batch to another consumer, which times out again). (2) In <strong>Node.js <code>kafkajs</code></strong>, there is <em>no</em> <code>max.poll.records</code> or <code>max.poll.interval.ms</code>; <code>eachMessage</code> automatically sends heartbeats between 1-second records, so a <code>kafkajs</code> consumer gets kicked out when a <strong>single</strong> record blocks longer than <code>sessionTimeout</code> (default 30s) without calling <code>await heartbeat()</code>, or when an in-flight batch cannot finish within <code>rebalanceTimeout</code> (default 60s) during a rebalance. <strong>Fix:</strong> bound batch sizes (<code>max.poll.records</code> in Java/librdkafka; <code>maxBytesPerPartition</code> / <code>maxBytes</code> in <code>kafkajs</code>), call <code>await heartbeat()</code> inside bounded <code>kafkajs</code> work so no single message stalls past <code>sessionTimeout</code> (and keep whole batches well under <code>rebalanceTimeout</code>), offload slow external I/O to BullMQ, and always route poison records to a DLT.</p></div>

<h3>4. Running Kafka locally (KRaft Docker) and Node.js (<code>kafkajs</code>) patterns</h3>
<p>Historically, running Kafka required managing a separate <strong>Apache ZooKeeper</strong> cluster alongside Kafka brokers, which doubled operational pain. Modern Kafka replaces ZooKeeper with built-in <strong>KRaft (Kafka Raft)</strong> metadata consensus, making a single-container dev setup much cleaner.</p>

<p><em>(The two blocks below are illustrative configuration and TypeScript code — not executed on this authoring machine because Docker, a Kafka broker, and the <code>kafkajs</code> package are not installed here; the equivalent partitioning, offset commit, and retry-topic behavior ran live in Demos 1 and 2 above. Remember: on Node 22 LTS older than 22.18, running <code>.ts</code> files directly requires <code>--experimental-strip-types</code>; Node 22.18+ / 23.6+ runs erasable TypeScript directly.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml (dev only: 1 KRaft broker, bound to 127.0.0.1, NO ZooKeeper)</span>
<span class="tok-comment"># Production requires at least 3 brokers with replication factor 3 &amp; min.insync.replicas=2.</span>
services:
  kafka:
    image: apache/kafka:latest
    container_name: labflow-kafka-dev
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_LISTENERS: PLAINTEXT://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://127.0.0.1:9092
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@localhost:9093
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
      KAFKA_LOG_DIRS: /var/lib/kafka/data
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"
    volumes:
      - kafka_data:/var/lib/kafka/data

volumes:
  kafka_data:</code></pre>

<p>Notice two essential settings: <code>KAFKA_LOG_DIRS: /var/lib/kafka/data</code> points Kafka's partition logs and KRaft metadata to the mounted <code>kafka_data</code> volume (without it, the official <code>apache/kafka</code> image writes to <code>/tmp/kraft-combined-logs</code> and loses everything on container recreation), and <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code> prevents a typo like <code>labflow.bokking.events</code> from silently creating a 1-partition garbage topic. Now look at how a Node.js backend produces durable keyed events and consumes them safely with manual offset commits using <code>kafkajs</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Node.js + TypeScript (kafkajs) — requires live Kafka &amp; npm install kafkajs</span>
import { Kafka, CompressionTypes, Partitioners } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-api',
  brokers: ['127.0.0.1:9092'],
});

<span class="tok-comment">// 1) Durable Producer: key guarantees per-room ordering;</span>
<span class="tok-comment">// in kafkajs, idempotent: true requires maxInFlightRequests: 1 to avoid OutOfOrderSequence</span>
const producer = kafka.producer({
  idempotent: true,
  maxInFlightRequests: 1,
  createPartitioner: Partitioners.DefaultPartitioner,
});
let producerReady: Promise&lt;void&gt; | null = null;
async function ensureProducerConnected() {
  if (!producerReady) {
    producerReady = producer.connect().catch((err) =&gt; {
      producerReady = null;
      throw err;
    });
  }
  await producerReady;
}

export async function publishBookingEvent(booking: { id: string; roomId: string; status: string }) {
  await ensureProducerConnected(); <span class="tok-comment">// calls await producer.connect() once before sending</span>
  await producer.send({
    topic: 'labflow.booking.events',
    acks: -1, <span class="tok-comment">// acks=all: wait for leader + all in-sync followers</span>
    compression: CompressionTypes.GZIP,
    messages: [
      {
        key: booking.roomId, <span class="tok-comment">// same roomId -&gt; same partition -&gt; strict order</span>
        value: JSON.stringify({ eventId: &#96;evt-&#36;{booking.id}-&#36;{booking.status}&#96;, ...booking }),
      },
    ],
  });
}

<span class="tok-comment">// 2) Safe Consumer: manual commit AFTER idempotent work; split poison JSON (.dlt) vs transient errors (.retry)</span>
const MAX_RETRY_ATTEMPTS = 3;
const consumer = kafka.consumer({ groupId: 'cg-labflow-email' });

export async function startEmailConsumer() {
  await ensureProducerConnected(); <span class="tok-comment">// connect producer alongside consumer before routing to .retry / .dlt</span>
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.booking.events', fromBeginning: false });

  await consumer.run({
    autoCommit: false, <span class="tok-comment">// NEVER commit before work finishes</span>
    eachMessage: async ({ topic, partition, message, heartbeat }) =&gt; {
      const nextOffset = (BigInt(message.offset) + 1n).toString(); <span class="tok-comment">// 64-bit safe: Kafka commits NEXT offset!</span>

      let evt: { eventId: string; id: string; roomId: string; status: string };
      try {
        evt = JSON.parse(message.value?.toString() ?? '');
      } catch (parseErr) {
        <span class="tok-comment">// Poison message (malformed JSON) -&gt; send straight to Dead-Letter Topic &amp; commit</span>
        await producer.send({
          topic: 'labflow.booking.events.dlt',
          acks: -1,
          messages: [{ key: message.key, value: message.value, headers: { reason: 'poison-json', error: String(parseErr) } }],
        });
        await consumer.commitOffsets([{ topic, partition, offset: nextOffset }]);
        return;
      }

      try {
        await sendBookingEmailIdempotent(evt); <span class="tok-comment">// checks DB unique key first (Lesson 3.2)</span>
        await heartbeat();
      } catch (err) {
        <span class="tok-comment">// Transient error (e.g., SMTP 503) -&gt; route to .retry with attempt header; .dlt only after max attempts</span>
        const attempts = (Number(message.headers?.['x-retry-attempt']?.toString()) || 0) + 1;
        const targetTopic = attempts &lt;= MAX_RETRY_ATTEMPTS
          ? 'labflow.booking.events.retry'
          : 'labflow.booking.events.dlt';
        await producer.send({
          topic: targetTopic,
          acks: -1,
          messages: [{
            key: message.key,
            value: message.value,
            headers: { 'x-retry-attempt': String(attempts), error: String(err) },
          }],
        });
      }
      <span class="tok-comment">// Commit offset + 1 ONLY after either success or safe .retry / .dlt handoff</span>
      await consumer.commitOffsets([{ topic, partition, offset: nextOffset }]);
    },
  });

  process.once('SIGTERM', async () =&gt; {
    await consumer.disconnect();
    await producer.disconnect();
  });
}</code></pre>

<p>Look closely at three details in this snippet: (1) <code>producer.connect()</code> must complete before any <code>producer.send()</code> (in both API publishing and the consumer's <code>.retry</code>/<code>.dlt</code> handoff), and in <code>kafkajs</code> enabling <code>idempotent: true</code> requires <code>maxInFlightRequests: 1</code> (unlike the Java client's <code>&lt;= 5</code> limit) to avoid <code>OutOfOrderSequence</code> errors; (2) <code>JSON.parse</code> errors (poison messages) go straight to <code>.dlt</code>, whereas transient failures like <code>SMTP 503</code> go to <code>.retry</code> with an incremented <code>x-retry-attempt</code> header and only move to <code>.dlt</code> once attempts are exhausted; and (3) <code>const nextOffset = (BigInt(message.offset) + 1n).toString()</code> preserves 64-bit integer precision while advancing by 1 — one of the most common <code>kafkajs</code> bugs is committing <code>message.offset</code> instead of <code>message.offset + 1</code>, which causes the consumer to re-read offset <code>42</code> again after every restart! You will practice running Kafka in Docker Compose and writing integration tests in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Apache Kafka 0.2</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Apache Kafka 6.3</a>.</p>

<h3>5. Live comparison: BullMQ 5 on Redis 8.2.2 vs Kafka's log model</h3>
<p>Now let us run the exact same 4-booking scenario from Demo 2 (<code>BK-901</code> healthy, <code>BK-902</code> transient <code>SMTP 503</code>, <code>BK-903</code> healthy, plus <code>BK-904</code> delayed by <code>120ms</code>) on <strong>real BullMQ 5.81.6 + Redis 8.2.2</strong> in <strong>Demo 3</strong> (<code>chay/job-7-3-kafka/03-doi-chieu-bullmq-vs-kafka-log.mjs</code>, temporary Redis on port <code>18637</code>) to compare both sides of the coin with live numbers:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally (Node 22+ &amp; redis-server): node chay/job-7-3-kafka/03-doi-chieu-bullmq-vs-kafka-log.mjs</span>
await queue.addBulk([
  { name: 'send-mail', data: { bookingId: 'BK-901', failFirst: false }, opts: { jobId: 'BK-901', removeOnComplete: true } },
  {
    name: 'send-mail',
    data: { bookingId: 'BK-902', failFirst: true },
    opts: { jobId: 'BK-902', attempts: 3, backoff: { type: 'exponential', delay: 80 }, removeOnComplete: true },
  },
  { name: 'send-mail', data: { bookingId: 'BK-903', failFirst: false }, opts: { jobId: 'BK-903', removeOnComplete: true } },
  { name: 'send-mail', data: { bookingId: 'BK-904', failFirst: false }, opts: { jobId: 'BK-904', delay: 120, removeOnComplete: true } },
]);</code></pre>

<div class="out">=== BullMQ 5.81.6 tren Redis 8.2.2 that: 4 job voi retry rieng &amp; delay rieng ===
[+020ms] BK-901 XONG o lan 1 (delay=0ms)
[+024ms] BK-902 loi SMTP tam thoi o lan 1 -&gt; BullMQ tu day sang delayed
[+028ms] BK-903 XONG o lan 1 (delay=0ms)
[+161ms] BK-902 XONG o lan 2 (delay=0ms)
[+161ms] BK-904 XONG o lan 1 (delay=120ms)
--- Trang thai cuoi trong Redis ---
getJobCounts: {"waiting":0,"active":0,"delayed":0,"completed":0,"failed":0,"paused":0}
So khoa Redis con lai (4): bull:lf73-booking-jobs:events, bull:lf73-booking-jobs:id, bull:lf73-booking-jobs:meta, bull:lf73-booking-jobs:stalled-check
Nhan xet: BK-903 chay NGAY khong cho BK-902; nhung completed=0 (removeOnComplete: true) -&gt; service moi KHONG the replay lich su nhu Kafka!</div>

<p><em>(One real run measured on macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — millisecond timings vary slightly on your machine, while the non-blocking order and final <code>completed: 0</code> count hold every time.)</em> That single output captures the entire trade-off between a <strong>task queue</strong> and an <strong>event log</strong>:</p>
<ul>
  <li><strong>Where BullMQ wins effortlessly:</strong> <code>BK-902</code> failed at <code>+024ms</code>, BullMQ silently moved <em>only</em> <code>BK-902</code> to its <code>delayed</code> sorted set, and <code>BK-903</code> finished just 4 ms later at <code>+028ms</code> — zero head-of-line blocking, zero extra retry topic, native per-job <code>delay: 120</code> on <code>BK-904</code>, and <code>concurrency: 4</code> without pre-sharding into partitions.</li>
  <li><strong>Where Kafka wins effortlessly:</strong> Look at <code>getJobCounts</code> at the end: <code>completed: 0</code>. Because Redis stores everything in RAM, production BullMQ queues prune completed jobs (<code>removeOnComplete: true</code> or small count/age limits) to avoid OOM (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>). If your team ships a new BI Analytics service next Wednesday and wants to process the past 7 days of booking events, BullMQ has nothing left to replay — whereas Kafka lets the new service attach a consumer group at offset <code>0</code> and stream the entire week off disk!</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>BullMQ 5 (Redis)</th>
      <th>RabbitMQ (AMQP, 7.1)</th>
      <th>Amazon SQS (Cloud, 7.2)</th>
      <th>Apache Kafka (7.3)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Core mental model</strong></td>
      <td>Task queue library on Redis</td>
      <td>Smart broker with Exchange routing + queues</td>
      <td>Serverless pull-based cloud queue</td>
      <td>Distributed append-only commit log on disk</td>
    </tr>
    <tr>
      <td><strong>After reading a message</strong></td>
      <td>Marked completed / pruned from RAM</td>
      <td>Deleted from queue on <code>ack</code></td>
      <td>Deleted on <code>DeleteMessage</code></td>
      <td><strong>Stays on disk</strong> until retention expires; only group offset moves</td>
    </tr>
    <tr>
      <td><strong>Parallelism &amp; ordering</strong></td>
      <td>High worker <code>concurrency</code>; best-effort order (FIFO only at concurrency 1)</td>
      <td>Competing consumers on 1 queue; ordering breaks with multiple consumers</td>
      <td>Standard: near-unlimited; FIFO: strict per <code>MessageGroupId</code></td>
      <td>Strict order <strong>inside each partition</strong>; max active consumers/group = partition count</td>
    </tr>
    <tr>
      <td><strong>Per-job retry, delay, priority</strong></td>
      <td><strong>Built-in</strong> (exponential backoff, arbitrary delay, priority, rate limit, cron)</td>
      <td>Manual (Wait-Queue TTL + DLX); priority queue supported</td>
      <td>Manual backoff via <code>ChangeMessageVisibility</code>; delay ≤ 15 min; no priority</td>
      <td><strong>None built-in</strong> — must build Retry Topics + DLT; no native per-message delay/priority</td>
    </tr>
    <tr>
      <td><strong>Multi-consumer fan-out &amp; Replay</strong></td>
      <td>No native fan-out/replay (must fan-out into N queues — Lesson 6.3)</td>
      <td>Fan-out via Exchanges (1 queue/consumer); <strong>no replay</strong> after <code>ack</code></td>
      <td>Fan-out via SNS → N SQS queues; <strong>no replay</strong> after delete</td>
      <td><strong>First-class:</strong> N independent consumer groups + full historical replay from offset 0</td>
    </tr>
    <tr>
      <td><strong>Operational footprint</strong></td>
      <td>Very low (reuses existing Redis)</td>
      <td>Medium (dedicated Erlang broker container/cluster)</td>
      <td>Minimal (serverless HTTPS, pay per request)</td>
      <td><strong>High</strong> (JVM cluster, 3+ brokers in prod, disk/ISR/partition/lag ops — or paid managed service)</td>
    </tr>
  </tbody>
</table>

<p>In the next lesson (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4 — Choosing for your project</a>), we will turn this table into a step-by-step decision flowchart; you can also read <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a> for the Redis-centric angle.</p>

<h3>6. When is Kafka actually worth it — and when is it overkill?</h3>
<p>In tech interviews and architecture reviews, the quickest way to sound like an experienced engineer (rather than someone chasing resume buzzwords) is knowing <strong>when NOT to adopt Kafka</strong>:</p>

<p><strong>Kafka IS worth its weight when you have at least two of these real requirements:</strong></p>
<ul>
  <li><strong>True multi-consumer event backbone:</strong> One domain event (e.g., <code>order.paid</code> or <code>iot.telemetry.recorded</code>) must feed 3+ independent systems — billing, search indexing, real-time analytics, fraud scoring, and a data warehouse — without the producer knowing who subscribes.</li>
  <li><strong>Historical replay &amp; event sourcing / CDC:</strong> You need to rewind a consumer group back 3–7 days after fixing a calculation bug, bootstrap a new analytics pipeline from past events, or stream Postgres row changes via Debezium CDC.</li>
  <li><strong>Sustained high-throughput sequential ingestion:</strong> Tens of thousands to millions of events per second (clickstreams, telemetry, centralized logs) where disk-backed sequential writes and zero-copy transfers outshine RAM-bound brokers.</li>
  <li><strong>Partitioned per-entity ordering at scale:</strong> Keeping strict order per <code>deviceId</code> or <code>accountId</code> across dozens of partitions simultaneously.</li>
  <li><strong>Operational capacity or managed budget:</strong> You either have a platform/infra team maintaining a 3-broker cluster or budget for managed Kafka (Confluent Cloud, AWS MSK, Redpanda Cloud).</li>
</ul>

<p><strong>Kafka is OVERKILL (use BullMQ, RabbitMQ, or SQS instead) when:</strong></p>
<ul>
  <li>You only need classic <strong>background jobs</strong>: sending confirmation emails, resizing uploaded images, generating nightly PDF reports, calling rate-limited third-party APIs.</li>
  <li>You need <strong>arbitrary per-job delays or cancellation</strong> — such as LabFlow's "remind student 24 hours before lab slot, and cancel the reminder if they reschedule" (<a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Lesson 4.3</a>). Cancelling one scheduled message sitting inside a Kafka log is painfully unnatural.</li>
  <li>You have <strong>1 producer and 1 consumer</strong> with zero need to replay past weeks of data.</li>
  <li>You are running a student capstone (SWP391) or solo SaaS on a single small VPS.</li>
</ul>

<div class="note-ct"><p><strong>Real-world check on <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> runs Next.js, Express/TypeScript, PostgreSQL (Prisma), and Redis together inside Docker Compose on <strong>one 6 GB RAM VPS</strong> behind Cloudflare (which cuts requests after ~100–125 seconds with HTTP 524, making background jobs mandatory for slow AI/media work). Remember two real incidents from its ops log: parallel builds on that VPS got OOM-killed (<code>Exited 137</code>), and on <code>18/08/2026</code> a deploy failed with <code>no space left on device</code> when disk dropped to 1.8 GB. Adding a JVM-based Kafka broker plus multi-day log retention onto that same 6 GB VPS would directly starve PostgreSQL of RAM and disk — for zero benefit when <code>cuongthai.com</code> has one backend and needs email/AI/cleanup background jobs, not a 10-team event warehouse. Keeping <strong>BullMQ on the existing Redis</strong> (paired with Transactional Outbox from <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a> whenever DB-to-queue atomicity matters) is the disciplined engineering choice.</p></div>

<p><strong>Pro architecture pattern — Kafka AND BullMQ together:</strong> Large companies rarely treat this as a religion war. A very common production architecture uses <strong>Postgres Outbox → Kafka</strong> as the company-wide event log (so Analytics, Billing, Audit, and Notification all receive <code>booking.created</code> independently with 7-day replay), and then <strong>Notification Service</strong> reads from Kafka and enqueues individual email/reminder jobs into <strong>BullMQ</strong> (or SQS) to get effortless exponential backoff, 24-hour reminders, cancellation by <code>jobId</code>, and per-provider rate limiting without ever blocking a Kafka partition!</p>

<h3>7. "What if…?" scenarios, the attacker's angle, and real lessons</h3>
<p>Before you ever approve a Kafka design in a PR or interview, walk through these four failure scenarios:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if Consumer Lag keeps climbing, but you already have as many consumers as partitions?</div><div class="lz-nsub">Adding more consumer pods does nothing (they sit <code>IDLE</code>). Short term: speed up per-record work (batch DB writes, offload heavy I/O to a worker queue like BullMQ). Medium term: increase partition count (accepting that old vs new records for the same key temporarily split across partitions).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if a consumer group stays down for 8 days while topic retention is 7 days?</div><div class="lz-nsub">Kafka deletes expired log segments regardless of whether that group read them. When the consumer restarts, its committed offset points to deleted data — Day 1 is permanently lost and the client falls back to <code>auto.offset.reset</code> (<code>earliest</code> remaining or <code>latest</code>). Alert on lag long before it approaches retention!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if the partition Leader broker crashes right after returning OK with <code>acks=1</code>?</div><div class="lz-nsub">With <code>acks=1</code>, the leader confirms the write before followers copy it. If that leader's disk dies immediately, the newly elected leader does not have those records — silent data loss. Critical business topics require <code>acks=all</code> (<code>-1</code>) + <code>replication.factor &gt;= 3</code> + <code>min.insync.replicas &gt;= 2</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if one malformed poison message hits a consumer with no DLT?</div><div class="lz-nsub">If the consumer throws on <code>JSON.parse</code> and refuses to commit the offset, that single record freezes its entire partition forever while lag skyrockets for every other user hashed to that partition. Always isolate schema/deserialization errors and route them to a monitored Dead-Letter Topic (DLT).</div></div></div>
</div>

<p><strong>Lessons from verified real-world incidents &amp; engineering standards:</strong></p>
<ul>
  <li><strong>Idempotency stays mandatory (Stripe Engineering, 2017):</strong> As <a href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">Stripe's official engineering post</a> emphasizes, network retries and partial failures are unavoidable in distributed systems. Even when Kafka enables <code>idempotent: true</code> on the producer (preventing broker-side duplicates during producer retries), a consumer rebalance after crash-before-commit still delivers <strong>at-least-once</strong> to external side effects (Demo 2 Case B) — so database idempotency keys remain non-negotiable.</li>
  <li><strong>Silent failures destroy recovery (GitLab.com, 31/01/2017):</strong> In <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com's official postmortem (10/02/2017)</a>, scheduled <code>pg_dump</code> backups had been failing silently and notification emails were rejected by DMARC until an outage exposed it. On Kafka, the exact same failure mode happens when nobody alerts on <strong>Consumer Lag</strong> or <strong>DLT volume</strong>: a broken consumer group or flooded DLT stays invisible until retention silently erases the missing events.</li>
  <li><strong>Dev-to-Prod cross-contamination (<code>cuongthai.com</code>, 10/10/2026):</strong> Just as running local dev/test code against production credentials polluted production R2 (98 test files) and emailed fake addresses, pointing a developer laptop at a production Kafka broker with the <em>same</em> <code>groupId</code> triggers a live rebalance, steals partitions from production pods, and corrupts real committed offsets!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — The Attacker's Angle (Unauthenticated Kafka on port <code>9092</code>).</strong> Because local Kafka tutorials default to <code>PLAINTEXT</code> with zero authentication, teams occasionally expose port <code>9092</code> on a cloud firewall or flat VPC. An attacker who reaches an unauthenticated broker can: (1) attach a consumer with a random <code>groupId</code> and <code>fromBeginning: true</code> to silently exfiltrate <strong>7 full days of historical events</strong> (user PII, order totals, password-reset triggers) without leaving a single deletion trace; (2) forge fake events like <code>payment.succeeded</code> straight into a topic, completely bypassing API authentication; or (3) flood huge garbage payloads until broker disks hit 100% and crash the cluster (Disk-Exhaustion DoS). <strong>Defense:</strong> bind dev brokers strictly to <code>127.0.0.1</code>, keep production brokers inside private subnets, enforce <strong>TLS + SASL/SCRAM (or mTLS) + per-topic/per-group ACLs</strong>, cap <code>max.message.bytes</code> and <code>retention.bytes</code>, and follow event contract hygiene (<a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3</a>) so raw secrets never enter event payloads.</p></div>

<h3>8. How teams run Kafka in production</h3>
<p>When you join a company that already runs Kafka (common at large outsourcing projects, banks, e-commerce platforms, and super-apps), expect these five engineering norms:</p>
<ol>
  <li><strong>Topic naming &amp; Infrastructure-as-Code (IaC):</strong> Topics follow a strict convention such as <code>&lt;domain&gt;.&lt;entity&gt;.&lt;event&gt;.v1</code> plus paired <code>.retry</code> and <code>.dlt</code> topics, created via Terraform/GitOps with <code>auto.create.topics.enable=false</code>. Schema evolution is enforced through a Schema Registry (Avro/Protobuf/JSON Schema) so a producer deploy cannot break five downstream consumers.</li>
  <li><strong>Deliberate partition sizing:</strong> Teams pick partition counts up front (commonly clean multiples like 6, 12, or 24) based on peak throughput and maximum desired consumer parallelism — never 1 (cannot scale horizontally) and never blindly thousands on a small cluster (every partition consumes open file descriptors, memory buffers, and slows leader election).</li>
  <li><strong>One Consumer Group per business capability — isolated per environment:</strong> Email (<code>cg-email-prod</code>) and Analytics (<code>cg-analytics-prod</code>) never share a <code>groupId</code>; dev/staging environments run on separate clusters (or strictly ACL-isolated prefixes) so local debugging never steals production partitions.</li>
  <li><strong>Four golden metrics &amp; DLT runbooks:</strong> Dashboards alert on (a) <strong>Consumer Lag</strong> per group/partition, (b) <strong>Under-Replicated Partitions (<code>URP &gt; 0</code>)</strong> indicating a lagging/dead broker, (c) <strong>Broker disk utilization</strong>, and (d) <strong>DLT ingress rate</strong>, backed by a rate-limited replay tool (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>).</li>
  <li><strong>PR review checklist for Kafka consumers:</strong> Before merging any consumer, reviewers verify: (a) Is every side effect idempotent if rebalanced and re-delivered? (b) Are deserialization/schema errors routed to DLT instead of freezing the partition? (c) Is <code>commitOffsets</code> called <em>after</em> work finishes with <code>offset + 1</code> (using <code>BigInt</code>)? (d) Is worst-case processing time comfortably below <code>max.poll.interval.ms</code> (Java/librdkafka) or <code>sessionTimeout</code> / <code>rebalanceTimeout</code> (<code>kafkajs</code>)?</li>
</ol>

<h3>9. What interviewers will ask</h3>
<p>Kafka questions show up constantly in backend interviews — even at junior/intern level — specifically to test whether you understand the difference between a queue and a log:</p>

<ul>
  <li><strong>Level 1 (Intern / Fresher): "How is Apache Kafka different from BullMQ or RabbitMQ? Would you pick Kafka for sending emails in a small web app?"</strong><br />
  <em>Model answer:</em> BullMQ and RabbitMQ are task/message queues that remove messages once acknowledged and shine at per-job retries, delays, and priorities. Kafka is a distributed append-only log on disk: reading does not delete records, so multiple consumer groups can read independently and replay history by resetting offsets. For a small web app sending emails, Kafka is overkill — BullMQ is much simpler and natively supports backoff, delays, and cancellation.<br />
  <em>Follow-up "why?":</em> "What happens to a Kafka message right after a consumer processes and commits it?" → It stays on disk until the topic's retention time/size expires; committing only updates that consumer group's offset bookmark.<br />
  <em>Common mistake:</em> Saying "Kafka is just a faster RabbitMQ" — misses the entire append-only log, retention, and replay model.</li>

  <li><strong>Level 2 (Junior 1–2 years): "Our topic has 3 partitions. Traffic doubled, so we scaled our Node.js consumer deployment from 3 pods to 6 pods in the same consumer group. Will throughput double?"</strong><br />
  <em>Model answer:</em> No — throughput stays flat because within a single consumer group, each partition can be assigned to at most one consumer at a time. Three pods will own P0, P1, P2 and the other three pods will sit completely <code>IDLE</code>.<br />
  <em>Follow-up "why?":</em> "Then why not just set 1,000 partitions on every topic from day one?" → Every partition adds broker memory overhead, open file handles, end-to-end replication load, longer leader failover times, and heavier rebalance coordination.<br />
  <em>Common mistake:</em> Assuming Kafka spreads messages inside one partition across multiple consumers in the same group (confusing Kafka with BullMQ workers or Redis Streams PEL).</li>

  <li><strong>Level 3 (Mid 2–3 years): "On partition 0, offset 500 fails because a third-party SMS gateway returns HTTP 503. How do you retry it without blocking offset 501 or causing a rebalance storm?"</strong><br />
  <em>Model answer:</em> Never sleep/retry for minutes inside the main consumer loop — that causes head-of-line blocking for every other key on partition 0 and risks exceeding <code>max.poll.interval.ms</code>. Instead, publish the failed record (with attempt metadata) to a non-blocking Retry Topic (or hand it off to a task queue like BullMQ/SQS), commit offset <code>501</code> immediately, and move permanently failing messages to a Dead-Letter Topic (DLT) with alerting. Note explicitly that non-blocking retry relaxes strict ordering for that single failed key.<br />
  <em>Follow-up "why?":</em> "What if strict per-key ordering is legally required (e.g., bank ledger state transitions)?" → Then you must pause that partition (or pause processing for that key) and fix the downstream failure before advancing, because skipping ahead violates ordering.<br />
  <em>Common mistake:</em> Saying "just set <code>attempts: 5</code> in Kafka" — Kafka has no built-in per-message exponential backoff queue like BullMQ.</li>

  <li><strong>Level 4 (Senior 3+ years): "Kafka advertises Exactly-Once Semantics (EOS). If we turn it on, can we remove idempotency checks from our Node.js consumer?"</strong><br />
  <em>Model answer:</em> No, unless your entire workflow stays strictly inside Kafka (consume from Kafka topic A → produce to Kafka topic B + commit offsets atomically via Kafka Transactions). The moment your consumer touches an external system — PostgreSQL, Stripe, an SMTP server, or an HTTP webhook — Kafka transactions cannot wrap that external side effect. You still have at-least-once delivery at the boundary and must keep idempotency keys (or a processed-event table in the same Postgres transaction).<br />
  <em>Follow-up "why?":</em> "How do you prevent losing events between writing to Postgres and producing to Kafka?" → Use the Transactional Outbox pattern (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>) or Postgres WAL CDC (Debezium) so database state and Kafka events never drift apart.<br />
  <em>Common mistake:</em> Believing <code>idempotent: true</code> on the producer gives end-to-end exactly-once across external APIs and databases.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Observe hot-partition skew and replay:</strong> Run <code>node chay/job-7-3-kafka/01-nhat-ky-partition-offset-replay.mjs</code>. Then edit the <code>events</code> array to add 3 more events for <code>LAB-VIP</code> and change <code>new MiniKafkaTopic('labflow.booking.events', 3)</code> to <code>6</code> partitions — run again and observe how <code>hashPartition</code> moves existing room keys to different partition numbers (proving why changing partition count breaks historical key mapping).</li>
  <li><strong>Prove the idle-consumer ceiling &amp; head-of-line blocking:</strong> Run <code>node chay/job-7-3-kafka/02-consumer-group-rebalance-va-chan-dau-hang.mjs</code>. Modify the loop in Case A to test <code>6</code> partitions with <code>[2, 4, 6, 8]</code> consumers, and verify <code>assignPartitionsRoundRobin</code> reports <code>idle=2</code> at 8 consumers.</li>
  <li><strong>Compare live BullMQ 5 against Kafka's log:</strong> Run <code>node chay/job-7-3-kafka/03-doi-chieu-bullmq-vs-kafka-log.mjs</code> (requires <code>redis-server</code> on PATH). Next, change <code>removeOnComplete: true</code> to <code>removeOnComplete: false</code> on all 4 jobs, re-run, and inspect how <code>getJobCounts</code> now shows <code>completed: 4</code> and extra Redis hash keys remain in RAM — illustrating why Redis cannot cheaply retain 7 days of millions of events the way Kafka does on disk.</li>
  <li><strong>Optional local Kafka KRaft check (if Docker is installed on your machine):</strong> Start the <code>docker-compose.yml</code> from Section 4 (<code>docker compose up -d</code>). Note that inside the official <code>apache/kafka:latest</code> image, <code>/opt/kafka/bin</code> is not on <code>PATH</code> by default, so run the CLI tools with their full path via <code>docker exec</code> to create a 3-partition topic, start two independent console consumer groups (<code>cg-1</code> and <code>cg-2</code>) in two terminals, and send messages in a third terminal:
<pre><code class="language-bash"><span class="tok-comment"># 1) Create topic with 3 partitions</span>
docker exec -it labflow-kafka-dev /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic labflow.booking.events --partitions 3 --replication-factor 1

<span class="tok-comment"># 2) Terminal A — consumer group cg-1</span>
docker exec -it labflow-kafka-dev /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic labflow.booking.events --group cg-1 --from-beginning

<span class="tok-comment"># 3) Terminal B — independent consumer group cg-2</span>
docker exec -it labflow-kafka-dev /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic labflow.booking.events --group cg-2 --from-beginning

<span class="tok-comment"># 4) Terminal C — produce test lines (type a few messages and press Enter)</span>
docker exec -it labflow-kafka-dev /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic labflow.booking.events</code></pre>
  Confirm both <code>cg-1</code> and <code>cg-2</code> receive every message independently.</li>
</ol>
<p><strong>Done when:</strong> You have run all three scripts cleanly, observed <code>LAB-103</code> jump from <code>P0</code> to <code>P3</code> when switching from 3 to 6 partitions in Demo 1, verified <code>idle=2</code> at 8 consumers / 6 partitions in Demo 2, and seen <code>completed: 4</code> plus retained job keys in Redis when toggling <code>removeOnComplete: false</code> in Demo 3.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Topic</span><span class="v">A named category of events in Kafka (e.g., <code>labflow.booking.events</code>), physically split into one or more partitions.</span></div>
  <div class="kv"><span class="k">Partition</span><span class="v">An ordered, immutable append-only log on disk; the sole unit of strict ordering and consumer parallelism in Kafka.</span></div>
  <div class="kv"><span class="k">Offset</span><span class="v">A monotonically increasing integer (<code>0, 1, 2...</code>) uniquely identifying a record's position inside one partition.</span></div>
  <div class="kv"><span class="k">Partition Key</span><span class="v">Optional metadata (e.g., <code>roomId</code>) hashed by the producer so all events for the same entity land in the same partition in order.</span></div>
  <div class="kv"><span class="k">Consumer Group</span><span class="v">A team of consumers sharing a <code>groupId</code>; partitions are split across members (1 partition ≤ 1 consumer) while separate groups read independently.</span></div>
  <div class="kv"><span class="k">Consumer Lag</span><span class="v">The gap between the latest written offset (high watermark) and a consumer group's committed offset on a partition.</span></div>
  <div class="kv"><span class="k">Rebalance</span><span class="v">The protocol that reassigns partitions across consumers in a group whenever a member joins, leaves, crashes, or times out.</span></div>
  <div class="kv"><span class="k">Retention &amp; DLT</span><span class="v">Time/size policy governing how long records stay on disk for replay; Dead-Letter Topic (DLT) isolates poison records so partitions never freeze.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Kafka is a distributed append-only log, not a task queue:</strong> reading never deletes records; brokers keep log segments on disk by retention policy while each consumer group tracks its own offset bookmarks.</li>
  <li><strong>Partition = ordering + parallelism boundary:</strong> ordering is guaranteed only inside a single partition via a Partition Key, and active consumers in one group can never exceed the partition count (extra consumers sit <code>IDLE</code>).</li>
  <li><strong>Multi-consumer fan-out &amp; time-travel replay are Kafka's superpowers:</strong> multiple independent consumer groups read at their own pace and can rewind to offset <code>0</code> after bug fixes or when onboarding new services.</li>
  <li><strong>Using Kafka as a background job queue hurts:</strong> it lacks built-in per-job exponential backoff, arbitrary delays, priorities, and single-job cancellation; naive in-place retries cause head-of-line blocking and rebalance storms, forcing extra Retry Topics and DLTs.</li>
  <li><strong>At-least-once still rules at external boundaries:</strong> crash-before-commit rebalances deliver duplicates, so Node.js consumers writing to Postgres or sending emails still need idempotency keys and manual <code>offset + 1</code> commits.</li>
  <li><strong>Know when to say no:</strong> for student projects, single-VPS setups like <code>cuongthai.com</code>, or standard background jobs, BullMQ on Redis is cleaner and safer; next in <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a> we assemble the complete decision guide across BullMQ, RabbitMQ, SQS, and Kafka.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka — Official Documentation</span><span class="lc-sub">Authoritative reference on topics, partitions, consumer groups, KRaft, replication/ISR, retention, and delivery semantics.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ 5 — Official Documentation</span><span class="lc-sub">Compare Kafka's log mechanics with BullMQ's built-in job retries, backoff, delays, priorities, and Redis key lifecycle.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency (2017)</span><span class="lc-sub">Why idempotency keys remain mandatory whenever retries or Kafka rebalances can trigger duplicate external side effects.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem of database outage of January 31 (2017)</span><span class="lc-sub">Classic real-world lesson on silent background failures — directly applicable to monitoring Kafka Consumer Lag and DLT alerts.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.3 · Các hệ thống hàng đợi khác</span>
<h2>Apache Kafka: một nhật ký phân tán chỉ ghi nối, không phải hàng đợi việc</h2>
<p class="lead">Hễ sinh viên backend nhắc tới "xử lý bất đồng bộ chịu tải cao", thế nào cũng có người hô <strong>"dùng Kafka đi!"</strong> — nhưng coi Apache Kafka là bản thay thế trực tiếp cho BullMQ, RabbitMQ (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>) hay Amazon SQS (<a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Bài 7.2</a>) lại là con đường nhanh nhất để tự làm phức tạp hệ thống và đẻ ra những lỗi cực khó gỡ. Về bản chất, Kafka là một <strong>nhật ký phân tán chỉ ghi nối trên đĩa (distributed append-only commit log)</strong>, KHÔNG phải hàng đợi công việc: đọc một bản ghi không hề xoá nó, mức song song bị đóng trần bởi số <strong>partition (phân vùng)</strong>, và thử lại một tin lỗi tại chỗ có thể đóng băng cả phân vùng nếu bạn không dựng thêm hạ tầng phụ. Học xong bài này, bạn sẽ nắm chắc partition, offset, consumer group, rebalance, replay — và biết chính xác khi nào Kafka thật sự đáng công vận hành, còn khi nào BullMQ mới là lựa chọn kỹ thuật thông minh hơn.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 (Stream: cuốn nhật ký biết nhớ)</a> và <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3 (Nhóm tiêu thụ)</a>: khái niệm nhật ký chỉ ghi nối trong RAM bằng Redis Streams và cơ chế nhóm tiêu thụ theo dõi từng mục đang chạy qua PEL (Pending Entries List — danh sách tin đang chờ xác nhận) và <code>XACK</code>. Bài này không giảng lại cú pháp <code>XADD</code>/<code>XREADGROUP</code> — thay vào đó đi sâu vào <strong>mô hình nhật ký chia phân vùng trên đĩa của Apache Kafka</strong>, vì sao nhóm tiêu thụ chiếm nguyên partition của Kafka khác hẳn cả BullMQ lẫn PEL của Redis Streams, vì sao Kafka chống lại việc retry/delay từng job lẻ, và khi nào mới đáng dùng. Phần dựng cụm chuyên sâu, Schema Registry và test KafkaJS bạn sẽ học kỹ sau ở khoá riêng <a href="/courses/kafka">Apache Kafka</a>.</p></div>

<h3>1. Kafka là gì? Vì sao nói "một nhật ký, không phải hàng đợi"?</h3>
<p><strong>Apache Kafka</strong> được LinkedIn tự xây dựng để gom các dòng dữ liệu hoạt động người dùng và chỉ số vận hành khổng lồ, mở mã nguồn đầu năm 2011 và trở thành dự án cấp cao của Apache năm 2012. Để ý nguồn gốc đó: LinkedIn <em>không hề</em> làm Kafka để gửi email xác nhận cho một ứng dụng đơn lẻ. Họ cần một <strong>xa lộ sự kiện (event highway)</strong> bền vững, thông lượng cực lớn, nơi hàng chục đội độc lập (tìm kiếm, thống kê, phát hiện gian lận, gợi ý nội dung, lưu vết kiểm toán) có thể cùng đọc chung một dòng hàng tỉ sự kiện ở tốc độ riêng mà không giẫm chân lên nhau.</p>

<p>Nguồn gốc đó giải thích cú đổi tư duy quan trọng nhất của bài hôm nay. Ở một <strong>hàng đợi truyền thống</strong> (BullMQ trên Redis, RabbitMQ, Amazon SQS), hệ thống quản lý trạng thái của <em>từng job lẻ</em> (đang chờ, đang chạy, bị trễ, hỏng) và <strong>xoá</strong> job khỏi hàng khi worker báo xong. Còn ở <strong>Kafka</strong>, broker (máy chủ trung gian) chẳng quan tâm job nào "thành công" hay "thất bại": nó chỉ đơn giản <strong>ghi nối đuôi</strong> các dòng byte bất biến vào cuối tệp tuần tự trên đĩa và giữ nguyên chúng suốt một <strong>thời gian lưu trữ (retention)</strong> cấu hình sẵn (ví dụ 7 ngày hoặc chạm trần GB đĩa), bất kể đã có 0 hay 10 dịch vụ đọc qua rồi.</p>

<p>Để nhìn thấy Kafka trong đầu ngay lập tức, hãy liên tưởng tới một <strong>thư viện sổ nhật ký nhiều cuốn có kẹp đánh dấu trang (bookmark) của từng phòng ban</strong>:</p>
<ul>
  <li><strong>Topic (Chủ đề — Tủ hồ sơ cho một dòng sự kiện):</strong> Một tủ mang tên rõ ràng như <code>labflow.booking.events</code> lưu mọi sự kiện đặt phòng (đã tạo, đã xác nhận, đã cập nhật, đã huỷ).</li>
  <li><strong>Partition (Phân vùng — Từng cuốn sổ đóng gáy bên trong tủ):</strong> Thay vì bắt mọi người chen nhau ghi vào một cuốn sổ duy nhất, tủ chia thành nhiều cuốn đánh số — <strong>P0, P1, P2</strong>. Người ghi chỉ được viết tiếp vào dòng trống cuối cùng (<strong>append-only — chỉ ghi nối</strong>) và <strong>không bao giờ xé trang</strong> sau khi có người đọc.</li>
  <li><strong>Offset (Vị trí dòng — Số thứ tự cố định):</strong> Mỗi dòng trong từng cuốn sổ được đóng số nguyên tăng dần <code>0, 1, 2, ...</code>. Dòng số <code>5</code> của cuốn P0 là bản ghi hoàn toàn khác dòng số <code>5</code> của cuốn P1.</li>
  <li><strong>Partition Key (Khoá phân vùng — Quy tắc chia sổ):</strong> Trước khi ghi, thư ký băm một khoá chọn sẵn — ví dụ <code>roomId</code> — để chọn cuốn sổ (<code>hash(roomId) % 3</code>). Mọi sự kiện của phòng <code>LAB-101</code> luôn vào đúng một cuốn sổ duy nhất, nên lịch sử của phòng đó giữ nguyên thứ tự thời gian tuyệt đối.</li>
  <li><strong>Consumer Group (Nhóm tiêu thụ) &amp; Committed Offset (Kẹp đánh dấu trang riêng từng phòng ban):</strong> Phòng Email (<code>cg-email</code>), Phòng Thống kê (<code>cg-analytics</code>) và Phòng Kiểm toán (<code>cg-audit</code>) là các <strong>consumer group</strong> độc lập. Mỗi phòng giữ bộ kẹp đánh dấu trang riêng trên từng cuốn sổ: Phòng Email đang ở dòng 150, Phòng Thống kê mới ở dòng 80 — còn Phòng Kiểm toán tuần sau mới thành lập vẫn có thể kẹp từ dòng <code>0</code> để <strong>phát lại (replay)</strong> toàn bộ lịch sử cả tuần qua!</li>
  <li><strong>1 Partition = tối đa 1 Consumer trong cùng Group:</strong> Bên trong <em>cùng một</em> phòng ban, tại một thời điểm chỉ <strong>đúng một nhân viên</strong> được cầm một cuốn sổ để hai người trong cùng phòng không xử lý trùng cùng dòng. Tủ có 3 cuốn mà Phòng Email cử 5 người tới ⇒ 3 người cầm 3 cuốn, <strong>2 người ngồi chơi không!</strong></li>
  <li><strong>Vì sao nó KHÔNG phải hàng đợi công việc (Task Queue):</strong> Vì cả phòng ban chỉ có <em>một chiếc kẹp đánh dấu duy nhất cho mỗi cuốn sổ</em>, nếu dòng 42 gặp lỗi gửi SMTP tạm thời, nhân viên không thể "kẹp nhảy qua dòng 43 rồi 5 phút sau quay lại làm dòng 42". Nhích kẹp sang 43 tức là đã coi 42 xong rồi!</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Producer + Partitioner</span><span class="lz-v">Ghi sự kiện kèm <code>key</code> tuỳ chọn (vd <code>roomId</code>). Băm khoá để chọn đúng partition đích; gom lô (batch) và nén để đạt tốc độ ghi tuần tự rất cao.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Topic &amp; Partition (Nhật ký trên đĩa)</span><span class="lz-v">Mỗi partition là một chuỗi các đoạn tệp nhật ký (log segment) bất biến, chỉ ghi nối trên đĩa. Mỗi bản ghi nhận offset nguyên tăng dần (<code>0, 1, 2...</code>) và KHÔNG bị xoá khi đọc.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Broker, Replication &amp; KRaft</span><span class="lz-v">Cụm máy chủ (broker) nhân bản mỗi partition thành 1 <strong>Leader (bản chính)</strong> và các <strong>Follower (bản phụ)</strong> trong tập <strong>ISR (In-Sync Replicas — các bản sao đồng bộ)</strong>. Kafka hiện đại điều phối siêu dữ liệu bằng <strong>KRaft</strong> (không cần ZooKeeper nữa).</span></div>
  <div class="lz-layer"><span class="lz-k">4. Consumer Group &amp; Offset</span><span class="lz-v">Mỗi nhóm tự nhớ một vị trí offset đã xác nhận (committed offset) cho mỗi partition (lưu trong topic nội bộ <code>__consumer_offsets</code>). Trong cùng nhóm, 1 partition thuộc quyền sở hữu của tối đa 1 consumer.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Retention / Log Compaction</span><span class="lz-v">Các đoạn nhật ký cũ bị dọn theo thời gian (vd 7 ngày) hoặc trần dung lượng (<code>retention.bytes</code>), hoặc nén giữ lại giá trị mới nhất theo từng key — hoàn toàn độc lập với việc consumer đã đọc hay chưa.</span></div>
</div>

<h3>2. Partition, Offset, Partition Key và sức mạnh phát lại (Replay)</h3>
<p>Trong Kafka, <strong>partition (phân vùng)</strong> là đòn bẩy chi phối đồng thời cả <em>thứ tự</em> lẫn <em>khả năng mở rộng song song</em>. Nắm chắc ba quy tắc cứng sau sẽ giúp bạn tránh những sai lầm kiến trúc đắt giá nhất:</p>

<ol>
  <li><strong>Thứ tự CHỈ được đảm bảo bên trong MỘT partition, KHÔNG bao giờ trên cả topic:</strong> Nếu <code>booking.created</code> của phòng <code>LAB-101</code> rơi vào <code>P1</code> còn <code>booking.cancelled</code> của chính phòng đó rơi vào <code>P0</code> (do bạn quên truyền <code>key</code>), hai consumer chạy song song hoàn toàn có thể xử lý lệnh <code>cancelled</code> <em>trước</em> <code>created</code>. Truyền <code>key: booking.roomId</code> bảo đảm mọi sự kiện của cùng một phòng luôn đi vào đúng một partition theo đúng thứ tự phát sinh.</li>
  <li><strong>Hot Partition (Phân vùng nóng / Lệch tải):</strong> Thứ tự theo khoá luôn có mặt trái. Nếu một phòng đặc biệt (<code>LAB-VIP</code>) hoặc một khách hàng doanh nghiệp lớn sinh ra phần lớn lưu lượng, toàn bộ sự kiện của họ dồn vào đúng một partition duy nhất — làm một consumer quá tải trong khi các partition khác rảnh rỗi. Bạn không thể "chẻ" một khoá nóng ra hai consumer mà vẫn giữ thứ tự tuyệt đối cho khoá đó.</li>
  <li><strong>Replication &amp; Độ bền (Durability):</strong> Để không mất dữ liệu khi một máy broker hỏng đột ngột, cụm production thường chạy tối thiểu 3 broker với <code>replication.factor = 3</code> (1 Leader + 2 Follower). Khi producer đặt <code>acks = all</code> (giá trị <code>-1</code> trong KafkaJS) và topic yêu cầu <code>min.insync.replicas = 2</code>, Kafka chỉ trả thành công sau khi cả Leader lẫn ít nhất một Follower trong tập đồng bộ <strong>ISR</strong> đã ghi an toàn bản ghi đó.</li>
</ol>

<p>Hãy nhìn tận mắt chia partition theo khoá, phân vùng nóng, nhiều consumer group đọc độc lập và phát lại lịch sử (replay) trong <strong>Demo 1</strong> (<code>chay/job-7-3-kafka/01-nhat-ky-partition-offset-replay.mjs</code>). Vì máy soạn không có Docker hay cụm Kafka thật, script cài một <code>MiniKafkaTopic</code> thuần Node.js mô phỏng đúng hàm băm khoá FNV-1a, nhật ký chỉ ghi nối theo partition, offset riêng từng nhóm, tính <code>lag</code> và lệnh <code>seekToBeginning()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy bạn (Node 22+): node chay/job-7-3-kafka/01-nhat-ky-partition-offset-replay.mjs</span>
function hashPartition(key, numPartitions) {
  <span class="tok-comment">// Hàm băm xác định FNV-1a 32-bit: cùng khoá luôn rơi vào đúng 1 partition</span>
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % numPartitions;
}

class MiniKafkaTopic {
  constructor(name, numPartitions) {
    this.name = name;
    this.numPartitions = numPartitions;
    this.partitions = Array.from({ length: numPartitions }, () =&gt; []);
    this.groupOffsets = new Map(); <span class="tok-comment">// groupId -&gt; offset kế tiếp sẽ đọc ở mỗi partition</span>
  }

  produce(key, value) {
    const partition = hashPartition(String(key), this.numPartitions);
    const log = this.partitions[partition];
    const offset = log.length; <span class="tok-comment">// chỉ ghi nối (append-only): tăng đều 0, 1, 2...</span>
    const record = { partition, offset, key, value };
    log.push(record);
    return record;
  }

  seekToBeginning(groupId) {
    <span class="tok-comment">// Tua ngược lịch sử (replay): chỉ đặt lại kẹp đánh dấu của riêng nhóm này về 0</span>
    this.groupOffsets.set(groupId, Array(this.numPartitions).fill(0));
  }
}</code></pre>

<div class="out">=== PHAN A: Ghi 9 su kien vao 3 partition theo key=roomId ===
PRODUCE key=LAB-101 -&gt; P1 offset=0 | BK-101 booking.created
PRODUCE key=LAB-103 -&gt; P0 offset=0 | BK-102 booking.created
PRODUCE key=LAB-VIP -&gt; P2 offset=0 | BK-104 booking.created
PRODUCE key=LAB-101 -&gt; P1 offset=1 | BK-101 booking.confirmed
PRODUCE key=LAB-VIP -&gt; P2 offset=1 | BK-104 booking.confirmed
PRODUCE key=LAB-103 -&gt; P0 offset=1 | BK-102 booking.confirmed
PRODUCE key=LAB-VIP -&gt; P2 offset=2 | BK-104 booking.updated
PRODUCE key=LAB-VIP -&gt; P2 offset=3 | BK-104 booking.checked_in
PRODUCE key=LAB-101 -&gt; P1 offset=2 | BK-101 booking.cancelled

--- So luong ban ghi tung partition (nhin lech tai / hot partition) ---
P0 [len=2]: 0:LAB-103(created), 1:LAB-103(confirmed)
P1 [len=3]: 0:LAB-101(created), 1:LAB-101(confirmed), 2:LAB-101(cancelled)
P2 [len=4]: 0:LAB-VIP(created), 1:LAB-VIP(confirmed), 2:LAB-VIP(updated), 3:LAB-VIP(checked_in)

=== PHAN B: Nhieu Consumer Group doc doc lap &amp; Replay tu offset 0 ===
cg-email doc xong 9 su kien | P0:2/2(lag=0) | P1:3/3(lag=0) | P2:4/4(lag=0) =&gt; totalLag=0
Tong ban ghi CON NGUYEN tren dia sau khi cg-email doc xong: 9 (KHONG bi xoa!)
cg-analytics (cham hon) moi doc 3 su kien | P0:1/2(lag=1) | P1:1/3(lag=2) | P2:1/4(lag=3) =&gt; totalLag=6
cg-audit (service moi deploy sau) replay tu dau: 9 su kien | P0:2/2(lag=0) | P1:3/3(lag=0) | P2:4/4(lag=0) =&gt; totalLag=0

--- Gia lap cg-analytics sua bug va replay lai toan bo tu offset 0 ---
Sau seekToBeginning: P0:0/2(lag=2) | P1:0/3(lag=3) | P2:0/4(lag=4) =&gt; totalLag=9
cg-analytics doc lai xong 9 su kien | P0:2/2(lag=0) | P1:3/3(lag=0) | P2:4/4(lag=0) =&gt; totalLag=0</div>

<p><em>(Chạy thật trên máy soạn: macOS arm64, Node v26.8.1; vì hàm băm xác định nên máy bạn sẽ ra đúng ánh xạ partition và offset như trên.)</em> Hãy soi kỹ điều vừa xảy ra ở Phần A và Phần B:</p>
<ul>
  <li>Trọn vòng đời của <code>LAB-101</code> (<code>created → confirmed → cancelled</code>) nằm thẳng hàng trong <code>P1</code> ở offset <code>0, 1, 2</code>, trong khi <code>LAB-VIP</code> dồn 4 bản ghi vào <code>P2</code> (hình thu nhỏ của phân vùng nóng — hot partition).</li>
  <li>Sau khi <code>cg-email</code> đọc xong sạch cả 9 sự kiện (<code>totalLag=0</code>), <strong>cả 9 bản ghi vẫn nằm nguyên trên đĩa</strong>.</li>
  <li><code>cg-analytics</code> chạy chậm hơn (tụt lại <code>lag=6</code>) mà không làm chậm <code>cg-email</code> lấy một mili-giây.</li>
  <li><code>cg-audit</code> mới triển khai sau vẫn đọc lại đủ 9 sự kiện từ offset <code>0</code> — và khi giả lập <code>cg-analytics</code> vừa sửa xong một bug tính sai số liệu, lệnh <code>seekToBeginning('cg-analytics')</code> giúp nó tua lại từ đầu mà chẳng đụng chạm gì tới <code>cg-email</code> hay <code>cg-audit</code>!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tăng số partition giữa chừng làm gãy ánh xạ khoá cũ sang partition.</strong> Giả sử topic ban đầu có 3 partition và <code>hash('LAB-103') % 3 === 0</code> (như ở Demo 1 phía trên). Sáu tháng sau, bạn tăng topic lên 6 partition để chịu tải cao hơn. Lập tức <code>hash('LAB-103') % 6 === 3</code>! Sự kiện mới của <code>LAB-103</code> đổ vào <code>P3</code> trong khi sự kiện cũ chưa đọc xong vẫn nằm ở <code>P0</code> — làm vỡ tạm thời thứ tự theo khoá của các thực thể cũ. Ngoài ra, Kafka chỉ cho <em>tăng</em> số partition, không cho giảm. Hãy tính kỹ số partition ngay từ đầu (bạn sẽ học kỹ công thức chọn số partition ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Apache Kafka 5.2</a>).</p></div>

<h3>3. Consumer Group, Rebalance và cái bẫy "dùng Kafka như hàng đợi việc"</h3>
<p>Đây là chỗ hầu hết lập trình viên đi từ BullMQ hoặc Redis Streams sang rất dễ hiểu nhầm. Nhớ lại Redis Streams Consumer Group (<a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3</a>): 5 worker có thể cùng kéo từng mục lẻ từ <em>một</em> stream duy nhất và theo dõi từng mục trong PEL. <strong>Kafka KHÔNG hoạt động như vậy.</strong></p>

<p>Trong Kafka, đơn vị chia việc bên trong một consumer group là <strong>nguyên một partition</strong>, không phải từng tin nhắn lẻ. Một quy tắc duy nhất đó kéo theo ba hệ quả vận hành cực lớn:</p>
<ol>
  <li><strong>Trần song song cứng:</strong> Một consumer group không bao giờ có số consumer đang làm việc lớn hơn số partition. Có 3 partition mà bạn chạy 5 container consumer cùng nhóm ⇒ 2 container <strong>ngồi không (IDLE)</strong> (chỉ làm dự phòng nóng chờ 1 trong 3 con kia sập).</li>
  <li><strong>Rebalance (Cân bằng lại) &amp; Trùng lặp At-Least-Once:</strong> Mỗi khi một consumer mới gia nhập, rời đi, deploy, sập, hoặc xử lý lô tin quá lâu vượt <code>max.poll.interval.ms</code> (mặc định 5 phút ở client Kafka chuẩn), bộ điều phối nhóm kích hoạt <strong>rebalance</strong> để chia lại partition. Nếu consumer đã kịp gửi email cho offset <code>0</code> rồi sập <em>trước khi</em> gọi commit offset <code>1</code>, consumer mới nhận lại partition đó sẽ đọc lại từ offset <code>0</code> và gửi <strong>trùng lần hai</strong> — chứng minh consumer Kafka vẫn là <strong>giao ít nhất một lần (at-least-once)</strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Bài 3.1</a>) và bắt buộc viết idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</li>
  <li><strong>Chặn đầu hàng (Head-of-Line Blocking) khi dùng làm hàng đợi việc:</strong> Giả sử offset <code>1</code> (<code>BK-902</code>) trên <code>P0</code> lỗi vì máy chủ SMTP trả <code>503</code>, còn offset <code>2</code> (<code>BK-903</code>) và <code>3</code> (<code>BK-904</code>) là hai lịch đặt phòng hoàn toàn khoẻ mạnh vô tình băm vào chung <code>P0</code>. Nếu consumer ngủ tại chỗ để thử lại <code>BK-902</code>, cả <code>BK-903</code> và <code>BK-904</code> đứng chết dí phía sau — và nếu thử lại kéo dài quá <code>max.poll.interval.ms</code>, Kafka đá consumer đó ra khỏi nhóm, giao lại <code>P0</code> cho con khác và tạo thành <strong>bão rebalance</strong>! Muốn không chặn đầu hàng, đội dùng Kafka phải đẩy tin lỗi sang các <strong>Retry Topic</strong> riêng (vd <code>.retry-1m</code>, <code>.retry-5m</code>) và <strong>Dead-Letter Topic (DLT — chủ đề thư chết)</strong> rồi commit ngay offset ở topic chính — vừa chấp nhận nới lỏng thứ tự cho khoá đang lỗi, vừa phải nuôi thêm nhiều topic và consumer phụ.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Offset 1 lỗi SMTP</span><span class="lz-d">Consumer đọc <code>P0 offset=1</code> (<code>BK-902</code>) và gặp lỗi tạm <code>SMTP 503</code> trong khi <code>BK-903</code> &amp; <code>BK-904</code> xếp ngay phía sau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">KHÔNG ngủ tại chỗ</span><span class="lz-d">Ngủ trong vòng lặp poll làm đứng mọi booking không liên quan trên <code>P0</code> và dễ vượt <code>max.poll.interval.ms</code> (bão rebalance).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chuyển sang .retry / .dlt</span><span class="lz-d">Consumer ghi bản sao <code>BK-902</code> (kèm số lần thử &amp; header lỗi) sang <code>labflow.booking.events.retry</code> (hoặc <code>.dlt</code> nếu hết lượt).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Commit &amp; chạy tiếp</span><span class="lz-d">Consumer commit ngay offset <code>2</code> trên <code>P0</code> để <code>BK-903</code> và <code>BK-904</code> hoàn thành tức thì; một nhóm consumer phụ lo đọc <code>.retry</code>.</span></div>
</div>

<p>Chạy <strong>Demo 2</strong> (<code>chay/job-7-3-kafka/02-consumer-group-rebalance-va-chan-dau-hang.mjs</code>) để nhìn cả ba cơ chế hiện lên tận mắt:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy bạn (Node 22+): node chay/job-7-3-kafka/02-consumer-group-rebalance-va-chan-dau-hang.mjs</span>
function assignPartitionsRoundRobin(numPartitions, consumerIds) {
  const map = new Map(consumerIds.map((id) =&gt; [id, []]));
  if (consumerIds.length === 0) return map;
  for (let p = 0; p &lt; numPartitions; p++) {
    <span class="tok-comment">// Mỗi partition chỉ thuộc về tối đa MỘT consumer trong cùng nhóm</span>
    const owner = consumerIds[p % consumerIds.length];
    map.get(owner).push(p);
  }
  return map;
}</code></pre>

<div class="out">=== CA A: 3 Partition voi 2 -&gt; 3 -&gt; 5 Consumer trong cung nhom cg-notify ===
2 consumers -&gt; c1=[P0,P2] | c2=[P1] (idle=0)
3 consumers -&gt; c1=[P0] | c2=[P1] | c3=[P2] (idle=0)
5 consumers -&gt; c1=[P0] | c2=[P1] | c3=[P2] | c4=[IDLE] | c5=[IDLE] (idle=2)

=== CA B: Consumer sap truoc khi commit offset -&gt; Rebalance &amp; xu ly trung ===
Truoc su co: P1 giao cho c2 | committedOffset=0
c2 DA GUI email cho offset=0 (BK-201), nhung sap TRUOC khi commitOffsets!
Rebalance kich hoat: P1 chuyen tu c2 -&gt; c1 | c1 doc lai tu committedOffset=0
c1 xu ly offset=0 (BK-201) -&gt; DUPLICATE! (can idempotency key) | commit=1
c1 xu ly offset=1 (BK-202) -&gt; OK | commit=2

=== CA C: Khong phai hang doi viec - Blocking retry tai cho vs Retry/DLT topic ===
-- Cach 1 (SAI): Retry tai cho trong consumer P0 (backoff 80ms + 120ms) --
[+017ms] P0 offset=0 (BK-901) xong | commit=1
[+017ms] P0 offset=1 (BK-902) loi SMTP lan 1 -&gt; ngu 80ms (CHAN CA P0!)
[+100ms] P0 offset=1 (BK-902) loi SMTP lan 2 -&gt; ngu 120ms (CHAN CA P0!)
[+236ms] P0 offset=1 (BK-902) xong | commit=2
[+253ms] P0 offset=2 (BK-903) xong | commit=3
[+269ms] P0 offset=3 (BK-904) xong | commit=4
-- Cach 2 (DUNG kieu Kafka): Day BK-902 sang topic .retry &amp; commit ngay --
[+016ms] P0 offset=0 (BK-901) xong KHONG BI CHAN | commit=1
[+032ms] P0 offset=1 (BK-902) loi -&gt; chuyen sang labflow.booking.events.retry | commit=2
[+049ms] P0 offset=2 (BK-903) xong KHONG BI CHAN | commit=3
[+067ms] P0 offset=3 (BK-904) xong KHONG BI CHAN | commit=4
Topic phu .retry dang giu: BK-902 (can them 1 consumer group rieng de doc lai)</div>

<p><em>(Kết quả một lần chạy thật trên máy soạn: macOS arm64, Node v26.8.1 — các mốc mili-giây trên máy bạn có thể lệch vài ms theo lịch hẹn giờ hệ điều hành, nhưng các bất biến cấu trúc luôn giữ nguyên: <code>idle=2</code> ở 5 consumer, <code>DUPLICATE!</code> khi sập trước commit, và <code>269ms</code> bị chặn so với <code>67ms</code> không chặn.)</em> Nhìn Ca C: ở Cách 1, hai booking hoàn toàn bình thường <code>BK-903</code> và <code>BK-904</code> phải chờ tới <code>+253ms</code> và <code>+269ms</code> chỉ vì đứng sau <code>BK-902</code> trên cùng <code>P0</code>. Cách 2 giải phóng chúng ngay ở <code>+49ms</code> và <code>+67ms</code> — đổi lại bạn phải dựng và vận hành thêm topic <code>.retry</code> và một nhóm consumer thứ hai! Bạn sẽ học sâu các giao thức rebalance (eager so với cooperative sticky) ở <a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Apache Kafka 3.4</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — chạy việc nặng trực tiếp trong hàm tiêu thụ gây vòng lặp rebalance vô tận (và cần phân biệt client <code>poll()</code> chuẩn với Node.js <code>kafkajs</code>).</strong> Hãy tách rạch ròi hai cơ chế client: (1) Ở <strong>client <code>poll()</code> chuẩn</strong> (Java client, <code>librdkafka</code>), kích thước lô bị giới hạn bởi <code>max.poll.records</code> và cả lô phải xử lý xong trước lần gọi <code>poll()</code> kế tiếp trong hạn <code>max.poll.interval.ms</code> (mặc định 300 giây) — luồng heartbeat chạy ngầm <em>không</em> cứu được consumer nếu không kịp gọi <code>poll()</code> (vd 500 bản ghi × 1 giây = 500 giây &gt; 300 giây ⇒ broker tuyên bố consumer chết, thu hồi partition và giao đúng lô chưa commit đó cho consumer khác, rồi con mới lại quá giờ). (2) Ở <strong>Node.js <code>kafkajs</code></strong>, thư viện <em>không</em> có tuỳ chọn <code>max.poll.records</code> hay <code>max.poll.interval.ms</code>; <code>eachMessage</code> tự gửi heartbeat xen giữa từng bản ghi 1 giây, nên consumer <code>kafkajs</code> chỉ bị đá khi <strong>một</strong> bản ghi chặn lâu hơn <code>sessionTimeout</code> (mặc định 30 giây) mà không gọi <code>await heartbeat()</code>, hoặc khi cả lô đang chạy không kịp thoát trong <code>rebalanceTimeout</code> (mặc định 60 giây) lúc có rebalance. <strong>Cách tránh:</strong> giới hạn kích thước lô (<code>max.poll.records</code> ở Java/librdkafka; <code>maxBytesPerPartition</code> / <code>maxBytes</code> ở <code>kafkajs</code>), gọi <code>await heartbeat()</code> trong tác vụ có trần thời gian của <code>kafkajs</code> để không bản ghi nào vượt <code>sessionTimeout</code> (và giữ cả lô nhỏ hơn rõ rệt so với <code>rebalanceTimeout</code>), đẩy việc I/O nặng sang BullMQ, và luôn tách tin độc sang DLT.</p></div>

<h3>4. Chạy Kafka cục bộ (Docker KRaft) và mẫu mã Node.js (<code>kafkajs</code>) minh hoạ</h3>
<p>Trước đây, muốn chạy Kafka bạn bắt buộc phải dựng thêm một cụm <strong>Apache ZooKeeper</strong> đi kèm, làm gấp đôi gánh nặng vận hành. Kafka hiện đại thay thế ZooKeeper bằng cơ chế đồng thuận tích hợp <strong>KRaft (Kafka Raft)</strong>, giúp dựng một container dev trên máy học gọn hơn hẳn.</p>

<p><em>(Hai đoạn dưới là cấu hình Docker và mã TypeScript minh hoạ — không chạy trực tiếp trong bài vì máy soạn không cài Docker, broker Kafka hay gói <code>kafkajs</code>; hành vi chia partition, commit offset và tách retry topic tương đương đã chạy thật ở Demo 1 và Demo 2 phía trên. Lưu ý cho máy học dùng Node 22 LTS: chạy thẳng tệp <code>.ts</code> mặc định từ Node 22.18 / 23.6; bản Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>.)</em></p>

<pre><code class="language-yaml"><span class="tok-comment"># docker-compose.yml (chỉ cho máy học/dev: 1 broker KRaft, gắn 127.0.0.1, KHÔNG cần ZooKeeper)</span>
<span class="tok-comment"># Production cần tối thiểu 3 broker với replication factor 3 &amp; min.insync.replicas=2.</span>
services:
  kafka:
    image: apache/kafka:latest
    container_name: labflow-kafka-dev
    ports:
      - "127.0.0.1:9092:9092"
    environment:
      KAFKA_NODE_ID: 1
      KAFKA_PROCESS_ROLES: broker,controller
      KAFKA_LISTENERS: PLAINTEXT://0.0.0.0:9092,CONTROLLER://0.0.0.0:9093
      KAFKA_ADVERTISED_LISTENERS: PLAINTEXT://127.0.0.1:9092
      KAFKA_CONTROLLER_LISTENER_NAMES: CONTROLLER
      KAFKA_LISTENER_SECURITY_PROTOCOL_MAP: CONTROLLER:PLAINTEXT,PLAINTEXT:PLAINTEXT
      KAFKA_CONTROLLER_QUORUM_VOTERS: 1@localhost:9093
      KAFKA_OFFSETS_TOPIC_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_REPLICATION_FACTOR: 1
      KAFKA_TRANSACTION_STATE_LOG_MIN_ISR: 1
      KAFKA_LOG_DIRS: /var/lib/kafka/data
      KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"
    volumes:
      - kafka_data:/var/lib/kafka/data

volumes:
  kafka_data:</code></pre>

<p>Để ý hai cấu hình cốt yếu: <code>KAFKA_LOG_DIRS: /var/lib/kafka/data</code> trỏ dữ liệu partition và siêu dữ liệu KRaft vào đúng volume <code>kafka_data</code> đã gắn (nếu thiếu, ảnh chính thức <code>apache/kafka</code> sẽ ghi vào mặc định <code>/tmp/kraft-combined-logs</code> và mất sạch khi tạo lại container), còn <code>KAFKA_AUTO_CREATE_TOPICS_ENABLE: "false"</code> ngăn một lỗi gõ nhầm kiểu <code>labflow.bokking.events</code> âm thầm sinh ra một topic rác chỉ có 1 partition. Bây giờ xem cách một backend Node.js ghi sự kiện bền vững có khoá phân vùng và tiêu thụ an toàn bằng commit thủ công với <code>kafkajs</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Mã minh hoạ Node.js + TypeScript (kafkajs) — cần Kafka thật &amp; cài gói kafkajs trên máy bạn</span>
import { Kafka, CompressionTypes, Partitioners } from 'kafkajs';

const kafka = new Kafka({
  clientId: 'labflow-api',
  brokers: ['127.0.0.1:9092'],
});

<span class="tok-comment">// 1) Producer bền vững: key giữ thứ tự theo phòng;</span>
<span class="tok-comment">// trong kafkajs, idempotent: true cần maxInFlightRequests: 1 để tránh lỗi OutOfOrderSequence</span>
const producer = kafka.producer({
  idempotent: true,
  maxInFlightRequests: 1,
  createPartitioner: Partitioners.DefaultPartitioner,
});
let producerReady: Promise&lt;void&gt; | null = null;
async function ensureProducerConnected() {
  if (!producerReady) {
    producerReady = producer.connect().catch((err) =&gt; {
      producerReady = null;
      throw err;
    });
  }
  await producerReady;
}

export async function publishBookingEvent(booking: { id: string; roomId: string; status: string }) {
  await ensureProducerConnected(); <span class="tok-comment">// gọi await producer.connect() một lần trước khi gửi</span>
  await producer.send({
    topic: 'labflow.booking.events',
    acks: -1, <span class="tok-comment">// acks=all: chờ leader + tất cả follower đồng bộ (ISR)</span>
    compression: CompressionTypes.GZIP,
    messages: [
      {
        key: booking.roomId, <span class="tok-comment">// cùng roomId -&gt; cùng partition -&gt; đúng thứ tự</span>
        value: JSON.stringify({ eventId: &#96;evt-&#36;{booking.id}-&#36;{booking.status}&#96;, ...booking }),
      },
    ],
  });
}

<span class="tok-comment">// 2) Consumer an toàn: commit thủ công SAU xử lý idempotent; tách tin độc JSON (.dlt) khỏi lỗi tạm (.retry)</span>
const MAX_RETRY_ATTEMPTS = 3;
const consumer = kafka.consumer({ groupId: 'cg-labflow-email' });

export async function startEmailConsumer() {
  await ensureProducerConnected(); <span class="tok-comment">// kết nối producer cạnh consumer trước khi đẩy sang .retry / .dlt</span>
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.booking.events', fromBeginning: false });

  await consumer.run({
    autoCommit: false, <span class="tok-comment">// KHÔNG BAO GIỜ commit trước khi làm xong</span>
    eachMessage: async ({ topic, partition, message, heartbeat }) =&gt; {
      const nextOffset = (BigInt(message.offset) + 1n).toString(); <span class="tok-comment">// an toàn số nguyên 64-bit: Kafka commit offset KẾ TIẾP!</span>

      let evt: { eventId: string; id: string; roomId: string; status: string };
      try {
        evt = JSON.parse(message.value?.toString() ?? '');
      } catch (parseErr) {
        <span class="tok-comment">// Tin độc (JSON sai cú pháp) -&gt; đẩy thẳng sang Dead-Letter Topic rồi commit</span>
        await producer.send({
          topic: 'labflow.booking.events.dlt',
          acks: -1,
          messages: [{ key: message.key, value: message.value, headers: { reason: 'poison-json', error: String(parseErr) } }],
        });
        await consumer.commitOffsets([{ topic, partition, offset: nextOffset }]);
        return;
      }

      try {
        await sendBookingEmailIdempotent(evt); <span class="tok-comment">// kiểm khoá duy nhất trong DB trước (Bài 3.2)</span>
        await heartbeat();
      } catch (err) {
        <span class="tok-comment">// Lỗi tạm thời (vd SMTP 503) -&gt; chuyển sang .retry kèm header số lần thử; chỉ đẩy .dlt khi hết lượt</span>
        const attempts = (Number(message.headers?.['x-retry-attempt']?.toString()) || 0) + 1;
        const targetTopic = attempts &lt;= MAX_RETRY_ATTEMPTS
          ? 'labflow.booking.events.retry'
          : 'labflow.booking.events.dlt';
        await producer.send({
          topic: targetTopic,
          acks: -1,
          messages: [{
            key: message.key,
            value: message.value,
            headers: { 'x-retry-attempt': String(attempts), error: String(err) },
          }],
        });
      }
      <span class="tok-comment">// Chỉ commit offset + 1 SAU khi đã xong hoặc đã bàn giao an toàn sang .retry / .dlt</span>
      await consumer.commitOffsets([{ topic, partition, offset: nextOffset }]);
    },
  });

  process.once('SIGTERM', async () =&gt; {
    await consumer.disconnect();
    await producer.disconnect();
  });
}</code></pre>

<p>Nhìn kỹ ba điểm sống còn trong đoạn mã trên: (1) <code>producer.connect()</code> phải hoàn tất trước mọi lần gọi <code>producer.send()</code> (cả lúc API phát sự kiện lẫn lúc consumer đẩy sang <code>.retry</code>/<code>.dlt</code>), và trong <code>kafkajs</code> khi bật <code>idempotent: true</code> bắt buộc đi kèm <code>maxInFlightRequests: 1</code> (khác giới hạn <code>&lt;= 5</code> của Java client) để tránh lỗi <code>OutOfOrderSequence</code>; (2) lỗi cú pháp <code>JSON.parse</code> (tin độc) đi thẳng vào <code>.dlt</code>, còn lỗi tạm thời như <code>SMTP 503</code> chuyển sang <code>.retry</code> kèm header <code>x-retry-attempt</code> tăng dần và chỉ vào <code>.dlt</code> khi vượt trần số lần thử; và (3) <code>const nextOffset = (BigInt(message.offset) + 1n).toString()</code> giữ trọn độ chính xác cho offset 64-bit đồng thời cộng thêm 1 — một trong những lỗi kinh điển nhất khi dùng <code>kafkajs</code> là commit đúng <code>message.offset</code> thay vì <code>message.offset + 1</code>, khiến consumer đọc lại dòng <code>42</code> thêm một lần nữa sau mỗi lần restart! Bạn sẽ thực hành dựng Kafka bằng Docker Compose và viết test tích hợp ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Apache Kafka 0.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Apache Kafka 6.3</a>.</p>

<h3>5. Đối chiếu chạy thật: BullMQ 5 trên Redis 8.2.2 so với mô hình nhật ký Kafka</h3>
<p>Bây giờ hãy chạy đúng kịch bản 4 booking của Demo 2 (<code>BK-901</code> bình thường, <code>BK-902</code> lỗi <code>SMTP 503</code> tạm thời, <code>BK-903</code> bình thường, cộng thêm <code>BK-904</code> hẹn trễ <code>120ms</code>) trên <strong>BullMQ 5.81.6 + Redis 8.2.2 THẬT</strong> ở <strong>Demo 3</strong> (<code>chay/job-7-3-kafka/03-doi-chieu-bullmq-vs-kafka-log.mjs</code>, bật Redis tạm cổng <code>18637</code>) để nhìn rõ cả hai mặt của sự đánh đổi bằng số đo thật:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy bạn (Node 22+ &amp; redis-server): node chay/job-7-3-kafka/03-doi-chieu-bullmq-vs-kafka-log.mjs</span>
await queue.addBulk([
  { name: 'send-mail', data: { bookingId: 'BK-901', failFirst: false }, opts: { jobId: 'BK-901', removeOnComplete: true } },
  {
    name: 'send-mail',
    data: { bookingId: 'BK-902', failFirst: true },
    opts: { jobId: 'BK-902', attempts: 3, backoff: { type: 'exponential', delay: 80 }, removeOnComplete: true },
  },
  { name: 'send-mail', data: { bookingId: 'BK-903', failFirst: false }, opts: { jobId: 'BK-903', removeOnComplete: true } },
  { name: 'send-mail', data: { bookingId: 'BK-904', failFirst: false }, opts: { jobId: 'BK-904', delay: 120, removeOnComplete: true } },
]);</code></pre>

<div class="out">=== BullMQ 5.81.6 tren Redis 8.2.2 that: 4 job voi retry rieng &amp; delay rieng ===
[+020ms] BK-901 XONG o lan 1 (delay=0ms)
[+024ms] BK-902 loi SMTP tam thoi o lan 1 -&gt; BullMQ tu day sang delayed
[+028ms] BK-903 XONG o lan 1 (delay=0ms)
[+161ms] BK-902 XONG o lan 2 (delay=0ms)
[+161ms] BK-904 XONG o lan 1 (delay=120ms)
--- Trang thai cuoi trong Redis ---
getJobCounts: {"waiting":0,"active":0,"delayed":0,"completed":0,"failed":0,"paused":0}
So khoa Redis con lai (4): bull:lf73-booking-jobs:events, bull:lf73-booking-jobs:id, bull:lf73-booking-jobs:meta, bull:lf73-booking-jobs:stalled-check
Nhan xet: BK-903 chay NGAY khong cho BK-902; nhung completed=0 (removeOnComplete: true) -&gt; service moi KHONG the replay lich su nhu Kafka!</div>

<p><em>(Kết quả một lần chạy thật trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — mốc mili-giây trên máy bạn sẽ xê dịch nhẹ, nhưng trật tự không chặn đầu hàng và số <code>completed: 0</code> luôn đúng.)</em> Chỉ một output ngắn đó đã gói trọn toàn bộ sự đánh đổi giữa <strong>hàng đợi công việc</strong> và <strong>nhật ký sự kiện</strong>:</p>
<ul>
  <li><strong>Chỗ BullMQ thắng áp đảo:</strong> <code>BK-902</code> lỗi lúc <code>+024ms</code>, BullMQ âm thầm dời <em>chỉ mình</em> <code>BK-902</code> sang tập <code>delayed</code>, và <code>BK-903</code> xong ngay sau đó 4 ms ở <code>+028ms</code> — không hề chặn đầu hàng, không cần tạo Retry Topic, hẹn trễ riêng <code>delay: 120</code> cho <code>BK-904</code> cực tự nhiên, và chạy <code>concurrency: 4</code> mà không phải chia partition từ trước.</li>
  <li><strong>Chỗ Kafka thắng áp đảo:</strong> Nhìn dòng <code>getJobCounts</code> cuối cùng: <code>completed: 0</code>. Vì Redis nằm trọn trong RAM, hàng đợi BullMQ trên production bắt buộc dọn job đã xong (<code>removeOnComplete: true</code> hoặc giới hạn nhỏ theo số lượng/tuổi) để tránh tràn RAM (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>). Nếu thứ Tư tuần sau đội bạn mới triển khai dịch vụ Thống kê BI và muốn đọc lại lịch sử đặt phòng 7 ngày qua, BullMQ chẳng còn gì để phát lại — trong khi Kafka cho phép dịch vụ mới gắn một consumer group từ offset <code>0</code> và đọc lại trọn tuần từ đĩa!</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>BullMQ 5 (Redis)</th>
      <th>RabbitMQ (AMQP, 7.1)</th>
      <th>Amazon SQS (Cloud, 7.2)</th>
      <th>Apache Kafka (7.3)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Mô hình cốt lõi</strong></td>
      <td>Thư viện hàng đợi việc trên Redis</td>
      <td>Broker định tuyến thông minh (Exchange + Queue)</td>
      <td>Hàng đợi serverless pull qua HTTPS</td>
      <td>Nhật ký phân tán chỉ ghi nối trên đĩa</td>
    </tr>
    <tr>
      <td><strong>Sau khi đọc xong</strong></td>
      <td>Đánh dấu hoàn tất / dọn khỏi RAM</td>
      <td>Xoá khỏi queue khi nhận <code>ack</code></td>
      <td>Xoá khi gọi <code>DeleteMessage</code></td>
      <td><strong>Vẫn nằm nguyên trên đĩa</strong> tới khi hết hạn lưu; chỉ nhích offset nhóm</td>
    </tr>
    <tr>
      <td><strong>Song song &amp; thứ tự</strong></td>
      <td><code>concurrency</code> cao; thứ tự tốt nhất có thể (FIFO chỉ khi concurrency 1)</td>
      <td>Nhiều consumer tranh việc trên 1 queue; vỡ thứ tự khi nhiều consumer</td>
      <td>Standard: gần không giới hạn; FIFO: chặt theo <code>MessageGroupId</code></td>
      <td>Thứ tự chặt <strong>trong từng partition</strong>; tối đa consumer chạy/nhóm = số partition</td>
    </tr>
    <tr>
      <td><strong>Retry, delay, priority từng việc</strong></td>
      <td><strong>Có sẵn đầy đủ</strong> (exponential backoff, delay tuỳ ý, priority, rate limit, cron)</td>
      <td>Tự ghép (Wait-Queue TTL + DLX); hỗ trợ priority queue</td>
      <td>Tự cài backoff bằng <code>ChangeMessageVisibility</code>; delay ≤ 15 phút; không priority</td>
      <td><strong>Không có sẵn</strong> — phải dựng Retry Topic + DLT; không có delay/priority từng tin</td>
    </tr>
    <tr>
      <td><strong>Nhiều consumer (fan-out) &amp; Replay</strong></td>
      <td>Không có sẵn (phải tách ra N hàng đợi — Bài 6.3)</td>
      <td>Fan-out qua Exchange (1 queue/consumer); <strong>không replay</strong> sau <code>ack</code></td>
      <td>Fan-out qua SNS → N hàng SQS; <strong>không replay</strong> sau khi xoá</td>
      <td><strong>Mạnh nhất:</strong> N consumer group đọc độc lập + phát lại lịch sử từ offset 0</td>
    </tr>
    <tr>
      <td><strong>Gánh nặng vận hành</strong></td>
      <td>Rất thấp (dùng chung Redis có sẵn)</td>
      <td>Trung bình (container/cụm broker Erlang riêng)</td>
      <td>Tối thiểu (serverless, trả tiền theo request)</td>
      <td><strong>Cao</strong> (cụm JVM, ≥ 3 broker ở prod, lo đĩa/ISR/partition/lag — hoặc thuê dịch vụ managed)</td>
    </tr>
  </tbody>
</table>

<p>Ở bài kế tiếp (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4 — Chọn cho dự án của bạn</a>), chúng ta sẽ gom bảng này thành cây quyết định từng bước; bạn cũng có thể đọc thêm <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a> theo góc nhìn của hệ sinh thái Redis.</p>

<h3>6. Khi nào thật sự đáng dùng Kafka — và khi nào là "giết gà bằng dao mổ trâu"?</h3>
<p>Trong phỏng vấn kỹ thuật lẫn buổi họp kiến trúc, cách nhanh nhất để ghi điểm như một kỹ sư chín chắn (thay vì chạy theo từ khoá thời thượng) là chỉ ra được <strong>khi nào KHÔNG NÊN dùng Kafka</strong>:</p>

<p><strong>Kafka THẬT SỰ ĐÁNG công sức khi bạn có ít nhất hai nhu cầu sau:</strong></p>
<ul>
  <li><strong>Xương sống sự kiện cho nhiều hệ thống độc lập (Event Backbone):</strong> Một sự kiện nghiệp vụ (như <code>order.paid</code> hay <code>iot.telemetry.recorded</code>) cần nuôi đồng thời 3+ hệ thống khác nhau — kế toán, tìm kiếm, phân tích thời gian thực, chống gian lận, kho dữ liệu — mà phía sản xuất không cần biết ai đang nghe.</li>
  <li><strong>Cần phát lại (Replay) lịch sử / Event Sourcing (lưu trạng thái bằng chuỗi sự kiện) / CDC (Change Data Capture — bắt dòng thay đổi CSDL từ nhật ký ghi trước WAL):</strong> Bạn cần tua lại một consumer group lùi 3–7 ngày sau khi sửa bug tính toán, khởi tạo một dịch vụ phân tích mới từ dữ liệu cũ, hoặc đẩy dòng thay đổi bảng Postgres qua công cụ Debezium CDC.</li>
  <li><strong>Lưu lượng ghi tuần tự cực lớn:</strong> Hàng chục nghìn tới hàng triệu sự kiện mỗi giây (clickstream, dữ liệu cảm biến IoT, log tập trung) mà kiểu ghi nối tuần tự trên đĩa vượt trội so với broker giữ trong RAM.</li>
  <li><strong>Giữ thứ tự theo thực thể ở quy mô lớn:</strong> Cần thứ tự chặt theo từng <code>deviceId</code> hoặc <code>accountId</code> song song qua hàng chục partition.</li>
  <li><strong>Có đủ năng lực vận hành hoặc ngân sách thuê managed:</strong> Có đội hạ tầng trực cụm 3+ broker hoặc ngân sách dùng Confluent Cloud / AWS MSK / Redpanda Cloud.</li>
</ul>

<p><strong>Kafka là QUÁ THỪA THÃI (hãy chọn BullMQ, RabbitMQ hoặc SQS) khi:</strong></p>
<ul>
  <li>Bạn chỉ cần <strong>việc chạy nền kinh điển</strong>: gửi email xác nhận, nén/resize ảnh tải lên, xuất báo cáo PDF ban đêm, gọi API bên thứ ba có giới hạn tần suất.</li>
  <li>Bạn cần <strong>hẹn trễ tuỳ biến từng job hoặc huỷ từng job lẻ</strong> — như bài toán nhắc lịch phòng lab trước 24 giờ và huỷ nhắc khi sinh viên đổi lịch (<a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a>). Huỷ một bản ghi đang nằm sâu trong nhật ký Kafka vô cùng gượng ép.</li>
  <li>Hệ thống chỉ có <strong>1 producer và 1 consumer</strong>, không có nhu cầu tua lại dữ liệu nhiều ngày trước.</li>
  <li>Bạn đang làm đồ án nhóm sinh viên (SWP391) hoặc sản phẩm cá nhân chạy trên một chiếc VPS nhỏ.</li>
</ul>

<div class="note-ct"><p><strong>Soi thực tế trên <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> đang chạy chung Next.js, Express/TypeScript, PostgreSQL (Prisma) và Redis trong Docker Compose trên <strong>MỘT VPS 6 GB RAM</strong> phía sau Cloudflare (Cloudflare cắt request quá ~100–125 giây bằng lỗi 524, nên việc AI/xử lý media nặng bắt buộc chạy nền). Nhớ hai sự cố thật của chính VPS này: build song song ngay trên VPS từng bị hệ điều hành giết vì hết RAM (<code>Exited 137</code>), và ngày <code>18/08/2026</code> một đợt deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa tụt còn 1,8 GB. Nhét thêm một broker Kafka chạy JVM kèm nhật ký lưu nhiều ngày vào chính chiếc VPS 6 GB RAM đó sẽ tranh trực tiếp RAM và ổ đĩa với PostgreSQL — trong khi <code>cuongthai.com</code> chỉ có một backend cần gửi mail/chạy việc AI/dọn đĩa, chẳng có 10 đội data đang chờ replay! Giữ <strong>BullMQ trên Redis có sẵn</strong> (kết hợp Transactional Outbox ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a> khi cần đồng bộ chặt với Postgres) chính là quyết định kiến trúc đúng đắn, không phải giải pháp tạm bợ.</p></div>

<p><strong>Mẫu kết hợp thực chiến — Dùng cả Kafka LẪN BullMQ:</strong> Ở các công ty lớn, hai công cụ này thường không loại trừ nhau. Một kiến trúc rất phổ biến là dùng <strong>Postgres Outbox → Kafka</strong> làm xương sống phát sự kiện toàn công ty (để Thống kê, Thanh toán, Kiểm toán và Thông báo đều nhận <code>booking.created</code> độc lập kèm khả năng replay 7 ngày), rồi riêng <strong>Notification Service</strong> đọc sự kiện từ Kafka và đẩy từng việc gửi mail/nhắc hẹn vào <strong>BullMQ</strong> (hoặc SQS) để tận hưởng exponential backoff, hẹn giờ 24h, huỷ theo <code>jobId</code> và giới hạn tần suất mà không bao giờ làm kẹt một partition Kafka nào!</p>

<h3>7. Tình huống "Nếu… thì sao?", góc kẻ xấu và bài học từ sự cố thật</h3>
<p>Trước khi duyệt một thiết kế dùng Kafka trong PR hoặc trả lời phỏng vấn, hãy tự hỏi bốn kịch bản hỏng hóc sau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Consumer Lag tăng liên tục, nhưng số consumer đã bằng đúng số partition?</div><div class="lz-nsub">Bật thêm pod consumer cũng vô ích (chúng chỉ ngồi <code>IDLE</code>). Ngắn hạn: tối ưu tốc độ xử lý mỗi bản ghi (gom lô ghi DB, chuyển tác vụ I/O nặng sang hàng đợi worker như BullMQ). Trung hạn: tăng số partition (chấp nhận ánh xạ khoá cũ và mới tạm lệch partition).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một consumer group chết 8 ngày trong khi thời gian lưu (retention) chỉ 7 ngày?</div><div class="lz-nsub">Kafka xoá các đoạn nhật ký quá hạn bất kể nhóm đó đã đọc hay chưa. Khi consumer sống lại, offset đã commit của nó trỏ vào dữ liệu không còn tồn tại — sự kiện ngày 1 mất vĩnh viễn và client rơi về chính sách <code>auto.offset.reset</code> (<code>earliest</code> còn lại hoặc <code>latest</code>). Phải bật cảnh báo lag từ rất sớm!</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu broker Leader của partition chết ngay sau khi trả OK với <code>acks=1</code>?</div><div class="lz-nsub">Với <code>acks=1</code>, Leader báo thành công cho producer trước khi Follower kịp chép sang. Nếu ổ đĩa Leader hỏng đúng lúc đó, Follower lên làm Leader mới sẽ không có bản ghi ấy — mất dữ liệu âm thầm. Topic nghiệp vụ quan trọng phải đặt <code>acks=all</code> (<code>-1</code>) + <code>replication.factor &gt;= 3</code> + <code>min.insync.replicas &gt;= 2</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một bản ghi độc (poison message JSON hỏng) rơi vào consumer không có DLT?</div><div class="lz-nsub">Nếu consumer văng lỗi ở <code>JSON.parse</code> và không chịu commit offset, đúng 1 bản ghi rác đó làm đóng băng cả partition vô thời hạn trong khi lag tăng dựng đứng cho mọi người dùng cùng partition. Luôn tách riêng lỗi giải mã/schema và đẩy sang Dead-Letter Topic (DLT) có cảnh báo.</div></div></div>
</div>

<p><strong>Bài học từ các sự cố và chuẩn kỹ thuật có nguồn thật:</strong></p>
<ul>
  <li><strong>Idempotency vẫn là bắt buộc (Stripe Engineering, 2017):</strong> Như <a href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">bài blog kỹ thuật chính thức của Stripe</a> chỉ rõ, thử lại qua mạng và lỗi nửa chừng là chuyện tất yếu ở hệ thống phân tán. Ngay cả khi bạn bật <code>idempotent: true</code> ở producer Kafka (chống trùng khi producer gửi lại lên broker), cú rebalance sau khi consumer sập trước commit vẫn tạo ra <strong>at-least-once</strong> ở các tác động ra ngoài (Demo 2 Ca B) — nên khoá idempotency trong CSDL không bao giờ được bỏ.</li>
  <li><strong>Lỗi âm thầm phá hỏng khả năng cứu dữ liệu (GitLab.com, 31/01/2017):</strong> Theo <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">báo cáo postmortem chính thức ngày 10/02/2017 của GitLab.com</a>, tác vụ sao lưu <code>pg_dump</code> định kỳ đã hỏng âm thầm và email cảnh báo bị chặn bởi DMARC mãi tới khi sự cố nổ ra mới biết. Trên Kafka, kịch bản y hệt xảy ra khi không đặt cảnh báo cho <strong>Consumer Lag</strong> và <strong>lượng tin vào DLT</strong>: một nhóm consumer hỏng hoặc DLT ngập tin sẽ im lặng cho tới ngày retention xoá sạch dữ liệu gốc.</li>
  <li><strong>Nhiễm chéo môi trường dev → prod (<code>cuongthai.com</code>, 10/10/2026):</strong> Hệt như việc chạy máy dev trỏ nhầm khoá production từng tạo 98 tệp rác trên R2 và bắn email thật tới địa chỉ giả, chỉ cần một lập trình viên trỏ máy cá nhân vào broker Kafka production với <em>cùng</em> <code>groupId</code> là đủ gây rebalance trực tiếp, ăn cắp partition của pod thật và làm lệch offset của cả dịch vụ!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc nhìn kẻ xấu (Kafka mở cổng <code>9092</code> không xác thực).</strong> Vì hầu hết hướng dẫn chạy thử Kafka đều dùng <code>PLAINTEXT</code> không mật khẩu, nhiều đội vô tình mở cổng <code>9092</code> ra firewall công cộng hoặc mạng nội bộ phẳng không phân vùng. Kẻ tấn công chạm tới broker không xác thực có thể: (1) gắn một consumer với <code>groupId</code> bất kỳ và <code>fromBeginning: true</code> để âm thầm rút trộm <strong>trọn 7 ngày lịch sử sự kiện</strong> (thông tin cá nhân PII, đơn hàng, đường dẫn đặt lại mật khẩu) mà không hề xoá hay để lại dấu vết thiếu tin nào; (2) bơm sự kiện giả như <code>payment.succeeded</code> thẳng vào topic, bỏ qua hoàn toàn lớp xác thực API; hoặc (3) xả payload rác khổng lồ làm đầy 100% ổ đĩa broker gây sập cả cụm (tấn công từ chối dịch vụ kiểu cạn đĩa). <strong>Cách phòng:</strong> máy dev chỉ gắn <code>127.0.0.1</code>, production nhốt trong subnet riêng, bật <strong>TLS + SASL/SCRAM (hoặc mTLS) + ACL phân quyền theo từng topic/group</strong>, đặt trần <code>max.message.bytes</code> và <code>retention.bytes</code>, và tuân thủ vệ sinh hợp đồng sự kiện (<a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">Thiết kế API 10.3</a>) để không nhét bí mật thô vào payload.</p></div>

<h3>8. Ở công ty làm thế nào?</h3>
<p>Khi đi thực tập (OJT) hoặc vào làm ở các công ty có dùng Kafka (rất phổ biến ở dự án ngân hàng, thương mại điện tử, siêu ứng dụng, outsourcing quy mô lớn), bạn sẽ gặp 5 quy ước sau:</p>
<ol>
  <li><strong>Quy ước đặt tên topic &amp; quản trị bằng IaC (Infrastructure-as-Code — quản lý hạ tầng bằng mã):</strong> Topic đặt theo mẫu cố định như <code>&lt;domain&gt;.&lt;entity&gt;.&lt;event&gt;.v1</code> đi kèm cặp <code>.retry</code> và <code>.dlt</code>, tạo bằng Terraform/GitOps và tắt <code>auto.create.topics.enable=false</code>. Cấu trúc dữ liệu được kiểm soát bằng Schema Registry (Avro/Protobuf/JSON Schema) để một lần deploy producer không làm sập năm consumer phía sau.</li>
  <li><strong>Tính số partition có chủ đích ngay từ đầu:</strong> Các đội chọn số partition là bội số gọn như 6, 12, hoặc 24 dựa trên lưu lượng đỉnh và mức song song dự kiến — không bao giờ để 1 (không mở rộng ngang được) và cũng không tạo bừa hàng nghìn partition trên cụm nhỏ (tốn bộ nhớ, file descriptor và làm chậm thời gian bầu leader khi sự cố).</li>
  <li><strong>Mỗi nghiệp vụ một Consumer Group — tách cứng môi trường:</strong> Nhóm Email (<code>cg-email-prod</code>) và Thống kê (<code>cg-analytics-prod</code>) không bao giờ dùng chung <code>groupId</code>; môi trường dev/staging chạy cụm riêng (hoặc tách ACL tuyệt đối) để debug cục bộ không bao giờ tranh partition với production.</li>
  <li><strong>Bốn chỉ số vàng &amp; quy trình xử lý (Runbook) DLT:</strong> Bảng giám sát bắt buộc cảnh báo theo (a) <strong>Consumer Lag</strong> từng group/partition, (b) <strong>Under-Replicated Partitions (<code>URP &gt; 0</code>)</strong> báo hiệu broker đang tụt hoặc chết, (c) <strong>Dung lượng đĩa từng broker</strong>, và (d) <strong>Tốc độ tin rơi vào DLT</strong>, kèm công cụ phát lại DLT có giới hạn tốc độ (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>).</li>
  <li><strong>Checklist review PR consumer Kafka:</strong> Trước khi gộp mã, người review luôn hỏi: (a) Nếu tin này bị giao lại 2 lần sau rebalance thì sao? (b) Lỗi giải mã JSON/schema có đẩy sang DLT thay vì làm đứng cả partition không? (c) Đã gọi <code>commitOffsets</code> với <code>offset + 1</code> (dùng <code>BigInt</code>) <em>sau khi</em> xử lý xong chưa? (d) Thời gian xử lý trường hợp xấu nhất có nhỏ hơn rõ rệt so với <code>max.poll.interval.ms</code> (Java/librdkafka) hoặc <code>sessionTimeout</code> / <code>rebalanceTimeout</code> (<code>kafkajs</code>) không?</li>
</ol>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<p>Câu hỏi về Kafka xuất hiện dày đặc trong các buổi phỏng vấn backend — kể cả vị trí intern/fresher — chủ yếu để kiểm xem bạn có phân biệt được bản chất <em>nhật ký</em> và <em>hàng đợi</em> hay chỉ học thuộc tên công cụ:</p>

<ul>
  <li><strong>Cấp 1 (Intern / Fresher): "Kafka khác gì BullMQ hay RabbitMQ? Dự án web nhỏ gửi email em có chọn Kafka không?"</strong><br />
  <em>Trả lời mẫu:</em> BullMQ và RabbitMQ là hàng đợi công việc/tin nhắn, đọc xác nhận xong là xoá khỏi hàng và mạnh sẵn về retry, delay, priority cho từng job. Kafka là nhật ký phân tán chỉ ghi nối trên đĩa: đọc không xoá, nên nhiều consumer group đọc độc lập được và có thể tua lại lịch sử (replay) bằng cách đặt lại offset. Với web nhỏ gửi email, Kafka quá nặng — BullMQ gọn hơn và có sẵn backoff, hẹn giờ và huỷ job.<br />
  <em>Câu đào sâu "vì sao?":</em> "Chuyện gì xảy ra với một tin nhắn Kafka ngay sau khi consumer xử lý và commit xong?" → Nó vẫn nằm nguyên trên đĩa tới khi hết hạn retention (thời gian/dung lượng); lệnh commit chỉ nhích con số đánh dấu offset của riêng consumer group đó.<br />
  <em>Lỗi hay gặp:</em> Nói "Kafka chỉ là RabbitMQ nhanh hơn" — bỏ sót hoàn toàn bản chất nhật ký chỉ ghi nối, retention và replay.</li>

  <li><strong>Cấp 2 (Junior 1–2 năm): "Topic bên anh có 3 partition. Lưu lượng tăng gấp đôi nên em tăng số pod consumer Node.js từ 3 lên 6 trong cùng một consumer group. Tốc độ có tăng gấp đôi không?"</strong><br />
  <em>Trả lời mẫu:</em> Không — tốc độ giữ nguyên vì trong cùng một consumer group, mỗi partition chỉ được gán cho tối đa 1 consumer tại một thời điểm. 3 pod cầm P0, P1, P2 còn 3 pod kia ngồi <code>IDLE</code> hoàn toàn.<br />
  <em>Câu đào sâu "vì sao?":</em> "Thế sao không đặt sẵn 1.000 partition cho mọi topic ngay từ ngày đầu?" → Mỗi partition đều tốn RAM đệm, file handle mở trên broker, chi phí nhân bản, kéo dài thời gian bầu leader khi broker sập và làm rebalance nặng nề hơn.<br />
  <em>Lỗi hay gặp:</em> Tưởng Kafka chia từng tin lẻ trong cùng 1 partition ra cho nhiều consumer cùng nhóm (nhầm với worker BullMQ hoặc PEL của Redis Streams).</li>

  <li><strong>Cấp 3 (Mid 2–3 năm): "Trên partition 0, offset 500 bị lỗi vì cổng SMS bên thứ ba trả HTTP 503. Em retry thế nào để không chặn offset 501 và không gây bão rebalance?"</strong><br />
  <em>Trả lời mẫu:</em> Tuyệt đối không ngủ/chờ hàng phút ngay trong vòng lặp consumer chính vì sẽ gây chặn đầu hàng (head-of-line blocking) cho mọi khoá khác trên P0 và vượt <code>max.poll.interval.ms</code> gây bão rebalance. Thay vào đó, đẩy bản ghi lỗi (kèm số lần thử) sang một Retry Topic không chặn (hoặc chuyển sang hàng đợi việc như BullMQ/SQS), commit ngay offset <code>501</code>, và chuyển tin hỏng mãi sang Dead-Letter Topic (DLT) có cảnh báo. Lưu ý rõ cách này nới lỏng thứ tự chặt đối với riêng khoá đang lỗi.<br />
  <em>Câu đào sâu "vì sao?":</em> "Nếu nghiệp vụ bắt buộc giữ thứ tự tuyệt đối theo khoá (vd biến động số dư sổ cái ngân hàng) thì sao?" → Khi đó buộc phải tạm dừng tiêu thụ partition (hoặc tạm khoá đúng khoá đó) chờ khắc phục lỗi rồi mới đi tiếp, vì bỏ qua sẽ làm sai thứ tự giao dịch.<br />
  <em>Lỗi hay gặp:</em> Nói "bật <code>attempts: 5</code> trong Kafka" — Kafka không có sẵn hàng đợi exponential backoff cho từng tin như BullMQ.</li>

  <li><strong>Cấp 4 (Senior 3+ năm): "Kafka có hỗ trợ Exactly-Once Semantics (EOS). Nếu bật lên rồi thì bên consumer Node.js có bỏ được bước kiểm tra idempotency không?"</strong><br />
  <em>Trả lời mẫu:</em> Không, trừ khi toàn bộ quy trình khép kín hoàn toàn bên trong Kafka (đọc từ topic A → ghi ra topic B + commit offset nguyên tử qua Kafka Transactions). Ngay khi consumer chạm ra hệ thống ngoài — ghi PostgreSQL, gọi Stripe, gửi email SMTP hay bắn webhook — giao dịch Kafka không bọc được tác động bên ngoài đó. Ở biên hệ thống vẫn là at-least-once nên bắt buộc giữ khoá idempotency (hoặc bảng sự kiện đã xử lý trong cùng transaction Postgres).<br />
  <em>Câu đào sâu "vì sao?":</em> "Làm sao tránh lệch giữa lúc ghi Postgres và lúc bắn sự kiện sang Kafka?" → Dùng mẫu Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>) hoặc đọc nhật ký ghi trước WAL (Write-Ahead Log) của Postgres bằng CDC (Debezium) để dữ liệu DB và sự kiện Kafka không bao giờ rời nhau.<br />
  <em>Lỗi hay gặp:</em> Nghĩ bật <code>idempotent: true</code> ở producer là đã có "đúng một lần" xuyên suốt tới tận cơ sở dữ liệu và API bên ngoài.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Tự tay nhìn lệch tải phân vùng và phá vỡ ánh xạ khoá:</strong> Chạy <code>node chay/job-7-3-kafka/01-nhat-ky-partition-offset-replay.mjs</code>. Sau đó mở tệp, thêm 3 sự kiện nữa cho <code>LAB-VIP</code> trong mảng <code>events</code> và đổi <code>new MiniKafkaTopic('labflow.booking.events', 3)</code> thành <code>6</code> partition — chạy lại và quan sát <code>hashPartition</code> đẩy các mã phòng cũ sang số partition khác (chứng minh vì sao tăng partition giữa chừng làm lệch lịch sử khoá).</li>
  <li><strong>Kiểm chứng trần consumer nhàn rỗi và chặn đầu hàng:</strong> Chạy <code>node chay/job-7-3-kafka/02-consumer-group-rebalance-va-chan-dau-hang.mjs</code>. Sửa vòng lặp Ca A để thử với <code>6</code> partition và danh sách <code>[2, 4, 6, 8]</code> consumer, kiểm tra <code>assignPartitionsRoundRobin</code> báo đúng <code>idle=2</code> khi có 8 consumer.</li>
  <li><strong>Đối chiếu BullMQ 5 thật với nhật ký Kafka:</strong> Chạy <code>node chay/job-7-3-kafka/03-doi-chieu-bullmq-vs-kafka-log.mjs</code> (cần có <code>redis-server</code> trên PATH). Tiếp theo, đổi <code>removeOnComplete: true</code> thành <code>removeOnComplete: false</code> ở cả 4 job, chạy lại và quan sát <code>getJobCounts</code> đổi sang <code>completed: 4</code> cùng các khoá hash nằm lại trong RAM Redis — thấy rõ vì sao Redis không thể giữ rẻ 7 ngày hàng triệu sự kiện như đĩa tuần tự của Kafka.</li>
  <li><strong>Tuỳ chọn tự dựng Kafka KRaft bằng Docker (nếu máy bạn đã cài Docker):</strong> Khởi chạy <code>docker-compose.yml</code> ở Mục 4 (<code>docker compose up -d</code>). Lưu ý rằng trong ảnh chính thức <code>apache/kafka:latest</code>, thư mục <code>/opt/kafka/bin</code> không nằm sẵn trong <code>PATH</code> nên bạn gọi trực tiếp đường dẫn đầy đủ qua <code>docker exec</code> để tạo topic 3 partition, mở hai terminal chạy console consumer với hai <code>--group</code> độc lập (<code>cg-1</code> và <code>cg-2</code>), rồi mở terminal thứ ba để gửi tin nhắn thử:
<pre><code class="language-bash"><span class="tok-comment"># 1) Tạo topic gồm 3 partition</span>
docker exec -it labflow-kafka-dev /opt/kafka/bin/kafka-topics.sh --bootstrap-server localhost:9092 --create --topic labflow.booking.events --partitions 3 --replication-factor 1

<span class="tok-comment"># 2) Terminal A — nhóm tiêu thụ cg-1</span>
docker exec -it labflow-kafka-dev /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic labflow.booking.events --group cg-1 --from-beginning

<span class="tok-comment"># 3) Terminal B — nhóm tiêu thụ độc lập cg-2</span>
docker exec -it labflow-kafka-dev /opt/kafka/bin/kafka-console-consumer.sh --bootstrap-server localhost:9092 --topic labflow.booking.events --group cg-2 --from-beginning

<span class="tok-comment"># 4) Terminal C — gửi tin thử (gõ vài dòng rồi nhấn Enter)</span>
docker exec -it labflow-kafka-dev /opt/kafka/bin/kafka-console-producer.sh --bootstrap-server localhost:9092 --topic labflow.booking.events</code></pre>
  Kiểm chứng cả hai nhóm <code>cg-1</code> và <code>cg-2</code> cùng nhận đủ 100% tin nhắn độc lập.</li>
</ol>
<p><strong>Đạt khi:</strong> Bạn chạy xanh cả ba script demo, nhìn thấy <code>LAB-103</code> nhảy từ <code>P0</code> sang <code>P3</code> khi nâng từ 3 lên 6 partition ở Demo 1, xác nhận <code>idle=2</code> với 8 consumer / 6 partition ở Demo 2, và thấy <code>completed: 4</code> cùng các khoá job giữ lại trong Redis khi chuyển <code>removeOnComplete: false</code> ở Demo 3.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Topic (Chủ đề)</span><span class="v">Một danh mục đặt tên cho dòng sự kiện trong Kafka (vd <code>labflow.booking.events</code>), được chia vật lý thành một hoặc nhiều partition.</span></div>
  <div class="kv"><span class="k">Partition (Phân vùng)</span><span class="v">Một nhật ký chỉ ghi nối bất biến trên đĩa; đơn vị duy nhất đảm bảo thứ tự chặt và mức song song consumer trong Kafka.</span></div>
  <div class="kv"><span class="k">Offset (Vị trí dòng)</span><span class="v">Số nguyên tăng dần đơn điệu (<code>0, 1, 2...</code>) định danh duy nhất vị trí của một bản ghi bên trong một partition.</span></div>
  <div class="kv"><span class="k">Partition Key (Khoá phân vùng)</span><span class="v">Khoá tuỳ chọn (vd <code>roomId</code>) được producer băm để mọi sự kiện của cùng một thực thể luôn đi vào đúng một partition theo thứ tự.</span></div>
  <div class="kv"><span class="k">Consumer Group (Nhóm tiêu thụ)</span><span class="v">Tập các consumer dùng chung <code>groupId</code>; chia partition trong nội bộ nhóm (1 partition ≤ 1 consumer) còn hai nhóm khác nhau đọc độc lập.</span></div>
  <div class="kv"><span class="k">Consumer Lag (Độ trễ tiêu thụ)</span><span class="v">Khoảng cách giữa offset mới nhất đã ghi (high watermark) và offset đã commit của một consumer group trên một partition.</span></div>
  <div class="kv"><span class="k">Rebalance (Cân bằng lại)</span><span class="v">Giao thức phân chia lại partition giữa các consumer trong nhóm khi có thành viên tham gia, rời đi, sập hoặc quá hạn poll.</span></div>
  <div class="kv"><span class="k">Retention &amp; DLT (Thời hạn lưu &amp; Chủ đề thư chết)</span><span class="v">Chính sách giữ dữ liệu trên đĩa theo thời gian/dung lượng để phát lại; Dead-Letter Topic cô lập tin độc để không làm kẹt partition.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Kafka là nhật ký phân tán chỉ ghi nối, không phải hàng đợi việc:</strong> đọc xong không xoá dữ liệu; broker giữ các đoạn nhật ký trên đĩa theo hạn lưu (retention) còn mỗi consumer group tự quản lý vị trí offset của mình.</li>
  <li><strong>Partition là ranh giới của cả thứ tự lẫn song song:</strong> thứ tự chỉ đảm bảo trong nội bộ một partition nhờ Partition Key, và số consumer chạy thật trong một nhóm không bao giờ vượt quá số partition (dư sẽ ngồi <code>IDLE</code>).</li>
  <li><strong>Fan-out nhiều hệ thống và phát lại (replay) là siêu năng lực của Kafka:</strong> nhiều consumer group đọc độc lập theo tốc độ riêng và có thể tua về offset <code>0</code> khi sửa bug hoặc thêm dịch vụ mới.</li>
  <li><strong>Ép Kafka làm hàng đợi việc nền sẽ rất đau:</strong> không có sẵn exponential backoff, delay tuỳ ý, priority hay huỷ từng job lẻ; retry tại chỗ gây chặn đầu hàng và bão rebalance, buộc phải dựng thêm Retry Topic và DLT.</li>
  <li><strong>Tại biên hệ thống vẫn là at-least-once:</strong> sập trước khi commit rồi rebalance luôn có thể giao trùng tin, nên consumer Node.js chạm vào Postgres hay gửi email vẫn bắt buộc có khoá idempotency và commit <code>offset + 1</code> thủ công.</li>
  <li><strong>Biết khi nào nên nói không:</strong> với đồ án sinh viên, hệ thống một VPS như <code>cuongthai.com</code> hay việc chạy nền chuẩn, BullMQ trên Redis gọn và an toàn hơn hẳn; tiếp theo ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a> chúng ta ghép toàn bộ tiêu chí chọn giữa BullMQ, RabbitMQ, SQS và Kafka.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka — Tài liệu chính thức</span><span class="lc-sub">Tài liệu gốc về topic, partition, consumer group, KRaft, replication/ISR, retention và ngữ nghĩa giao nhận.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ 5 — Tài liệu chính thức</span><span class="lc-sub">Đối chiếu cơ chế nhật ký của Kafka với các tính năng có sẵn của BullMQ: retry, backoff, delay, priority và vòng đời khoá Redis.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với Idempotency (2017)</span><span class="lc-sub">Vì sao khoá idempotency vẫn bắt buộc mỗi khi thử lại hoặc rebalance trên Kafka có thể gây trùng tác động ra bên ngoài.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Báo cáo sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Bài học kinh điển về lỗi chạy nền hỏng âm thầm — áp thẳng vào yêu cầu cảnh báo Consumer Lag và Dead-Letter Topic trên Kafka.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.4 — Choosing for your project|||7.4 — Chọn cho dự án của bạn",
      slug: "job-7-4-chon",
      type: "LESSON",
      isFreePreview: true,
      description: "Bảng so sánh toàn diện 10 tiêu chí và cây quyết định 6 bước giữa BullMQ, RabbitMQ, Amazon SQS, Apache Kafka và hàng đợi PostgreSQL; chứng minh bằng phép đo thật trên BullMQ 5 vì sao đồ án sinh viên và dự án một VPS chỉ cần BullMQ, cách bọc lớp Port & Adapter để đổi công cụ không đau, viết ADR và trả lời phỏng vấn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.4 · Other Queue Systems</span>
<h2>Choosing the right queue system: comparison matrix, decision tree, and why BullMQ is enough for student projects</h2>
<p class="lead">Across Chapters 1–6 and Lessons <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">7.1 (RabbitMQ)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">7.2 (Amazon SQS)</a>, and <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">7.3 (Apache Kafka)</a>, you have now seen every major messaging model in the industry. Yet the most expensive mistake backend teams make is not misconfiguring a retry option — it is picking the wrong queue system for the wrong stage of a project just because a tool sounds impressive on a resume. By the end of this lesson, you will have a 10-criteria comparison matrix, a 6-gate decision tree, real measured capacity numbers proving why <strong>BullMQ on Redis is more than enough</strong> for student capstones and single-VPS apps, a clean <strong>Port &amp; Adapter</strong> pattern so you can switch brokers later without rewriting business logic, and sharp answers for technical interviews.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 (Choosing: Pub/Sub, Streams, lists, or a real broker)</a>: how to pick among Redis's own built-in messaging primitives versus moving to an external broker from the Redis perspective. We will not repeat Redis Pub/Sub vs List vs Stream comparisons here — instead, this lesson steps up to the <strong>Node.js backend architecture level</strong>: comparing BullMQ 5, RabbitMQ, Amazon SQS, Apache Kafka, and PostgreSQL queues side by side, testing real BullMQ capacity for LabFlow, designing a swappable adapter boundary, and writing an Architecture Decision Record (ADR) you can defend in reviews and interviews.</p></div>

<h3>1. The "Resume-Driven Development" trap and the delivery-fleet analogy</h3>
<p>Every semester, student capstone teams building a 4-person web app spend two weeks fighting a 3-container Kafka setup on their laptops just to send 30 confirmation emails a day — and then panic when Docker eats their RAM right before the final demo. In the software industry, this anti-pattern has a name: <strong>Resume-Driven Development (RDD)</strong> — picking heavy infrastructure because it looks shiny on a CV rather than because the problem demands it.</p>

<p>Senior engineers choose queues the exact way a growing business chooses a <strong>delivery vehicle fleet</strong>: you match the fleet to today's routes, parcel volume, and maintenance budget, not to what Amazon Logistics runs:</p>
<ul>
  <li><strong>No queue (Synchronous inside the HTTP request):</strong> The shop owner locks the cash register and rides out to deliver every order personally while the next customer waits at the counter. Fine for handing over a receipt (&lt; 50 ms), disastrous for baking a cake or sending an external email.</li>
  <li><strong>PostgreSQL Queue / Outbox table (e.g., <code>FOR UPDATE SKIP LOCKED</code>, <code>pg-boss</code>):</strong> Writing delivery tickets onto a page in the accounting ledger you already keep; a spare clerk checks the ledger every few seconds. Zero new vehicles to buy, great for low volume, but heavy traffic wears down the accounting ledger itself.</li>
  <li><strong>BullMQ on Redis:</strong> Your shop's own agile motorbike fleet parked in the garage (Redis) you already rent. Drivers can schedule exact drop-off times (<code>delay</code> for 24-hour reminders), cancel an order by ticket number (<code>jobId</code>), prioritize VIP packages (<code>priority</code>), and retry failed drop-offs with exponential backoff — with tiny memory and operational overhead.</li>
  <li><strong>RabbitMQ (AMQP):</strong> A multi-route regional dispatch hub where factories speaking different languages (Node.js, Spring Boot/Java, Python) drop parcels onto sorting belts (<code>direct</code>/<code>topic</code>/<code>fanout</code> exchanges) and carriers sign delivery receipts (<code>ack</code>/<code>nack</code>).</li>
  <li><strong>Amazon SQS / Cloud Queues:</strong> Outsourcing deliveries to a national courier service. You own zero vehicles and zero garages, and holiday spikes never wake you up at 3 a.m. — but you pay per parcel and must obey the courier's strict rules (maximum 15-minute delay on SQS, manual visibility heartbeat, HTTPS network latency).</li>
  <li><strong>Apache Kafka:</strong> A freight railway with permanent black-box trip logs. Multiple independent factories (Email, Analytics, Search, Audit) can read the exact same trainload at their own speed and rewind last week's footage anytime — awesome for an industrial park, absurd if you are delivering 50 bubble teas around a university campus.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 0 · Postgres Table</span><span class="lz-v">Outbox / <code>FOR UPDATE SKIP LOCKED</code> (e.g., <code>pg-boss</code>). Zero extra infrastructure beyond PostgreSQL; best for very low volume or strict single-DB budgets.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 1 · BullMQ (Redis)</span><span class="lz-v">Default sweet spot for Node.js/TypeScript monoliths, student capstones (LabFlow), and single-VPS apps. Built-in delay, cancel by ID, priority, flows, rate limiter, and schedulers.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Cloud Queue (SQS)</span><span class="lz-v">Serverless / AWS Lambda or Cloudflare Workers teams wanting zero broker servers to patch. Elastic scale, pay-per-request, but weaker native per-job scheduling/cancellation.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 · RabbitMQ (AMQP)</span><span class="lz-v">Polyglot backend teams (Node.js + Java/Spring Boot + Python) needing rich routing (topic/fanout/headers exchanges) and durable work queues without event replay.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 4 · Apache Kafka</span><span class="lz-v">High-throughput multi-consumer event backbone requiring independent consumer groups, multi-day disk retention, CDC (Change Data Capture — streaming DB log changes), and full historical replay. Highest operational weight.</span></div>
</div>

<h3>2. Comprehensive comparison matrix: 5 options across 10 criteria</h3>
<p>When a teammate or interviewer asks "why tool A instead of tool B?", never answer with vague feelings ("Kafka feels faster"). Compare concrete engineering properties side by side:</p>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Postgres Queue<br />(<code>SKIP LOCKED</code>)</th>
      <th>BullMQ 5<br />(on Redis)</th>
      <th>RabbitMQ<br />(AMQP 0-9-1)</th>
      <th>Amazon SQS<br />(Standard / FIFO)</th>
      <th>Apache Kafka<br />(KRaft Log)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Core model</strong></td>
      <td>SQL rows polled/claimed in DB transactions</td>
      <td>Feature-rich job queue via Redis Lua scripts</td>
      <td>Smart broker: Exchanges → Queues (push/prefetch)</td>
      <td>Managed serverless HTTP pull queue</td>
      <td>Distributed append-only partitioned commit log</td>
    </tr>
    <tr>
      <td><strong>Storage &amp; durability</strong></td>
      <td>PostgreSQL disk + WAL (ACID with app data)</td>
      <td>RAM-first; default RDB snapshots can lose minutes of jobs on crash. Enable AOF (<code>appendonly yes</code>, <code>appendfsync everysec</code> — ~1 s max loss) + <code>noeviction</code>, and keep Postgres Outbox as source of truth</td>
      <td>Memory + disk paging; Quorum Queues (Raft)</td>
      <td>Multi-AZ managed replication by AWS</td>
      <td>Sequential disk log segments + multi-broker ISR (In-Sync Replicas)</td>
    </tr>
    <tr>
      <td><strong>External delivery semantics</strong></td>
      <td>At-least-once (idempotency required)</td>
      <td>At-least-once (idempotency required)</td>
      <td>At-least-once with <code>noAck: false</code> (idempotency required)</td>
      <td>At-least-once (FIFO only dedups producer send for 5 min)</td>
      <td>At-least-once at external DB/API boundary</td>
    </tr>
    <tr>
      <td><strong>Long delay &amp; cancel by ID</strong></td>
      <td>Easy (<code>run_at</code> column + <code>DELETE</code>)</td>
      <td>First-class (<code>delay</code>, <code>upsertJobScheduler</code>, <code>job.remove()</code>)</td>
      <td>Manual (Wait-Queue TTL + DLX or plugin); hard to cancel one job</td>
      <td>Max 15 min <code>DelaySeconds</code>; cannot cancel by business ID</td>
      <td>Not built in; needs external scheduler/DB</td>
    </tr>
    <tr>
      <td><strong>Retry, backoff &amp; DLQ</strong></td>
      <td>Built in SQL/library (<code>pg-boss</code>)</td>
      <td>Built-in <code>attempts</code>, exponential backoff, <code>failed</code> set / custom DLQ</td>
      <td>Wait-Queue TTL + DLX + <code>x-death</code> counter (manual topology)</td>
      <td><code>RedrivePolicy</code> DLQ built in; exponential backoff coded manually</td>
      <td>No per-message backoff; needs separate Retry Topics + DLT</td>
    </tr>
    <tr>
      <td><strong>Routing &amp; multi-consumer fan-out</strong></td>
      <td>Basic (point-to-point)</td>
      <td>Point-to-point (+ parent–child <code>FlowProducer</code>)</td>
      <td>Excellent (<code>direct</code>, <code>topic</code> wildcards, <code>fanout</code>, <code>headers</code>)</td>
      <td>Point-to-point (pair with SNS for fan-out)</td>
      <td>Excellent (unlimited independent consumer groups)</td>
    </tr>
    <tr>
      <td><strong>Historical replay</strong></td>
      <td>Only if rows kept (bloats table)</td>
      <td>Not a history log: completed jobs sit in Redis RAM by default, so teams normally set <code>removeOnComplete</code> to avoid RAM bloat, and there are no independent consumer groups replaying from offsets</td>
      <td>No (classic/quorum queues delete on <code>ack</code>; streams optional)</td>
      <td>No (deleted on <code>DeleteMessage</code>; DLQ redrive only)</td>
      <td>First-class (<code>seekToBeginning</code> within retention window)</td>
    </tr>
    <tr>
      <td><strong>Polyglot support (Node + Java + Python)</strong></td>
      <td>Medium (SQL schema shared, library logic differs)</td>
      <td>Weak (tightly coupled to Node.js Lua protocol; limited Python)</td>
      <td>Strong (standard AMQP clients in every language)</td>
      <td>Strong (official AWS SDK in every language)</td>
      <td>Strong (standard wire protocol in every language)</td>
    </tr>
    <tr>
      <td><strong>Operational &amp; RAM weight</strong></td>
      <td>Lowest (0 extra services, watch DB load/VACUUM)</td>
      <td>Low (reuses existing Redis; ~few MB for small queues)</td>
      <td>Medium (Erlang VM container, topology &amp; memory alarms)</td>
      <td>Minimal ops (managed cloud; watch IAM &amp; request cost)</td>
      <td>Highest (3+ brokers in prod, disk/ISR/Lag/Schema ops)</td>
    </tr>
    <tr>
      <td><strong>Best fit</strong></td>
      <td>Tiny internal tools, zero-Redis deployments, Outbox relay</td>
      <td>Node.js/TS apps, student projects (LabFlow), single-VPS web apps</td>
      <td>Polyglot microservices needing smart routing &amp; task queues</td>
      <td>AWS Serverless / Lambda workloads, bursty zero-ops queues</td>
      <td>High-scale event streaming, CDC, analytics &amp; audit replay</td>
    </tr>
  </tbody>
</table>

<p><em>Quick glossary for broker shorthand in the table:</em> <strong>DLX</strong> (Dead-Letter Exchange) receives expired or rejected RabbitMQ messages and tracks retry cycles in the <code>x-death</code> header (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>). <strong>KRaft</strong> is Kafka's built-in Raft metadata mode replacing ZooKeeper; <strong>ISR</strong> (In-Sync Replicas) are partition replicas caught up with the leader; <strong>DLT</strong> (Dead-Letter Topic) stores poison records after retries fail; and <strong>Consumer Lag</strong> measures how many unread messages a group trails behind the latest offset (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a>). <strong>CDC</strong> (Change Data Capture) streams database row changes straight from the database transaction log.</p>

<p>Notice one crucial row that surprises many students: <strong>external delivery semantics</strong>. Whether you pick Postgres, BullMQ, RabbitMQ, SQS FIFO, or Kafka, the moment your worker sends an email, charges a card, or writes to an external API, you are living in an <strong>at-least-once world</strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Lesson 3.1</a>). Swapping BullMQ for Kafka or SQS FIFO will <em>never</em> remove the need for idempotent workers (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — comparing queue systems only by headline throughput (messages/sec).</strong> Benchmarks bragging "Kafka handles hundreds of thousands of messages per second" tempt developers into thinking Kafka is strictly "better" than BullMQ or RabbitMQ. In reality, throughput is rarely the first bottleneck of a business web app; <strong>feature fit and operational cost</strong> are. If your booking app needs "remind student 24 hours before lab start, cancel if rescheduled, retry SMTP 503 with exponential backoff without blocking other students", Kafka's append-only log forces you to write hundreds of lines of retry topics, timers, and cancellation tables — while BullMQ solves all three natively in ten lines.</p></div>

<h3>3. The 6-gate decision tree (plus a runnable scoring engine)</h3>
<p>Instead of guessing from scratch on every new project, walk through these six ordered gates from top to bottom. The first gate that matches your hard constraints points directly to your primary candidate:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Do you even need a queue?</span><span class="lz-d">If the work finishes locally in &lt; 50 ms inside one DB transaction with no external network call, run it synchronously. Never add async complexity for free.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Multi-service replay / event stream?</span><span class="lz-d">Do ≥ 3 independent systems (Search, Analytics, Audit, Billing) need to read the same high-volume stream at their own pace and replay days of history? Choose <strong>Apache Kafka</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">Serverless &amp; zero broker ops?</span><span class="lz-d">Is the backend running on AWS Lambda or Cloudflare Workers with no always-on VPS/Redis, and tasks need ≤ 15 min delay? Choose <strong>Amazon SQS</strong> (or Cloudflare Queues).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">Polyglot routing (Node + Java)?</span><span class="lz-d">Do Node.js, Spring Boot, and Python services share work queues with wildcard topic/fanout routing? Choose <strong>RabbitMQ</strong> (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 5</span><span class="lz-t">Node.js/TS + rich job features?</span><span class="lz-d">Do you already have (or can cheaply run) Redis and need 24h delays, cancel by <code>jobId</code>, priorities, rate limiting, cron schedulers, or flows? Choose <strong>BullMQ 5</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 6</span><span class="lz-t">Zero extra infra, low volume?</span><span class="lz-d">Only one PostgreSQL server allowed, a few hundred jobs/day, no Redis budget? Use a <strong>PostgreSQL Outbox / <code>SKIP LOCKED</code> queue</strong> (e.g., <code>pg-boss</code>) and upgrade later.</span></div>
</div>

<p>Let us make this decision tree concrete and verifiable. <strong>Demo 1</strong> (<code>chay/job-7-4-chon/01-may-cham-diem-chon-cong-cu.mjs</code>) scores all five options across six realistic scenarios — from a student SWP391 capstone and a single-VPS site like <code>cuongthai.com</code> to a polyglot outsourcing project, an AWS Lambda pipeline, a large event-streaming platform, and a Postgres-only internal tool:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Run locally (Node 22+): node chay/job-7-4-chon/01-may-cham-diem-chon-cong-cu.mjs</span>
<span class="tok-comment">// Excerpt (abridged): full scoring rules below; the 6-item SCENARIOS array and print loop are omitted for brevity.</span>
const TOOLS = ['PostgresQueue', 'BullMQ', 'RabbitMQ', 'SQS', 'Kafka'];

function evaluateScenario(scenario) {
  const r = scenario.req;
  const scores = { PostgresQueue: 0, BullMQ: 0, RabbitMQ: 0, SQS: 0, Kafka: 0 };
  const notes = { PostgresQueue: [], BullMQ: [], RabbitMQ: [], SQS: [], Kafka: [] };

  <span class="tok-comment">// 1. Language ecosystem</span>
  if (r.nodeOnly) {
    scores.BullMQ += 3; scores.PostgresQueue += 2; scores.SQS += 1;
    notes.BullMQ.push('Thuan Node.js/TS (+3)');
    notes.PostgresQueue.push('Dung thang SQL/Prisma (+2)');
  }
  if (r.polyglot) {
    scores.BullMQ -= 6; scores.RabbitMQ += 4; scores.Kafka += 4; scores.SQS += 3;
    notes.BullMQ.push('Kho dung chung Java/Go (-6)');
    notes.RabbitMQ.push('Chuan AMQP da ngon ngu (+4)');
    notes.Kafka.push('Client chuan moi ngon ngu (+4)');
    notes.SQS.push('SDK cloud moi ngon ngu (+3)');
  }

  <span class="tok-comment">// 2. Existing infra &amp; RAM/ops budget</span>
  if (r.hasRedis) {
    scores.BullMQ += 3;
    notes.BullMQ.push('Tan dung ngay Redis san co (+3)');
  }
  if (r.zeroExtraInfra) {
    scores.PostgresQueue += 6; scores.BullMQ -= 2; scores.RabbitMQ -= 4; scores.Kafka -= 6;
    notes.PostgresQueue.push('0 ha tang moi, chi dung Postgres (+6)');
    notes.BullMQ.push('Phai dung them Redis (-2)');
  }
  if (r.tightRamVps) {
    scores.BullMQ += 2; scores.PostgresQueue += 2; scores.RabbitMQ -= 2; scores.Kafka -= 6;
    notes.PostgresQueue.push('Khong ton them RAM broker (+2)');
    notes.Kafka.push('Qua nang RAM/dia tren 1 VPS (-6)');
  }
  if (r.tinyOpsTeam) {
    scores.BullMQ += 2; scores.PostgresQueue += 2; scores.SQS += 2; scores.RabbitMQ -= 1; scores.Kafka -= 4;
    notes.SQS.push('Cloud quan ly broker (+2)');
    notes.Kafka.push('Ton cong van hanh cum (-4)');
  }

  <span class="tok-comment">// 3. Core workload features</span>
  if (r.needsLongDelayAndCancel) {
    scores.BullMQ += 4; scores.PostgresQueue += 3; scores.SQS -= 3; scores.Kafka -= 4; scores.RabbitMQ -= 1;
    notes.BullMQ.push('Co san delay 24h + huy theo jobId (+4)');
    notes.PostgresQueue.push('Luu cot run_at + DELETE theo id (+3)');
    notes.SQS.push('SQS delay toi da 15 phut, kho huy le (-3)');
    notes.Kafka.push('Khong co delay/huy tung job (-4)');
  }
  if (r.needsComplexRouting) {
    scores.RabbitMQ += 5; scores.BullMQ -= 1;
    notes.RabbitMQ.push('Topic/Direct/Fanout exchange manh (+5)');
  }
  if (r.needsReplayMultiConsumer) {
    scores.Kafka += 8; scores.BullMQ -= 4; scores.RabbitMQ -= 3; scores.SQS -= 4;
    notes.Kafka.push('Replay offset + nhieu consumer group doc lap (+8)');
    notes.BullMQ.push('Khong phai kho lich su/offset, job nam trong RAM Redis (-4)');
  }
  if (r.serverlessZeroOps) {
    scores.SQS += 6; scores.BullMQ -= 2; scores.RabbitMQ -= 3; scores.Kafka -= 3;
    notes.SQS.push('Tich hop thang Lambda, 0 server 24/7 (+6)');
  }

  return TOOLS.map((tool) =&gt; ({
    tool, score: scores[tool], reason: notes[tool].slice(0, 2).join('; ') || 'Trung tinh',
  })).sort((a, b) =&gt; b.score - a.score);
}</code></pre>

<div class="out">=== MAY CHAM DIEM CHON HE THONG HANG DOI (6 KICH BAN THUC TE) ===

1. Do an sinh vien SWP391 (LabFlow: Node.js + Prisma + Redis, nhac lich 24h, huy job)
  =&gt; KHUYEN DUNG: BullMQ (14 diem) | Ly do: Thuan Node.js/TS (+3); Tan dung ngay Redis san co (+3)
     Du bi      : PostgresQueue (9 diem) | Dung thang SQL/Prisma (+2); Khong ton them RAM broker (+2)
     Tranh chon : Kafka (-14 diem) | Qua nang RAM/dia tren 1 VPS (-6); Ton cong van hanh cum (-4)

2. Web ca nhan 1 VPS 6 GB RAM kieu cuongthai.com (da co Redis, tranh Cloudflare 524)
  =&gt; KHUYEN DUNG: BullMQ (14 diem) | Ly do: Thuan Node.js/TS (+3); Tan dung ngay Redis san co (+3)
     Du bi      : PostgresQueue (9 diem) | Dung thang SQL/Prisma (+2); Khong ton them RAM broker (+2)
     Tranh chon : Kafka (-14 diem) | Qua nang RAM/dia tren 1 VPS (-6); Ton cong van hanh cum (-4)

3. Du an cong ty da ngon ngu (Node.js + Spring Boot + Python, dinh tuyen theo topic)
  =&gt; KHUYEN DUNG: RabbitMQ (9 diem) | Ly do: Chuan AMQP da ngon ngu (+4); Topic/Direct/Fanout exchange manh (+5)
     Du bi      : Kafka (4 diem) | Client chuan moi ngon ngu (+4)
     Tranh chon : BullMQ (-7 diem) | Kho dung chung Java/Go (-6)

4. He thong Serverless tren AWS Lambda xu ly anh/PDF (khong muon nuoi server broker)
  =&gt; KHUYEN DUNG: SQS (9 diem) | Ly do: Cloud quan ly broker (+2); Tich hop thang Lambda, 0 server 24/7 (+6)
     Du bi      : PostgresQueue (4 diem) | Dung thang SQL/Prisma (+2)
     Tranh chon : Kafka (-7 diem) | Ton cong van hanh cum (-4)

5. Nen tang lon can 4 dich vu doc chung luong su kien + phat lai (replay) 7 ngay
  =&gt; KHUYEN DUNG: Kafka (12 diem) | Ly do: Client chuan moi ngon ngu (+4); Replay offset + nhieu consumer group doc lap (+8)
     Du bi      : RabbitMQ (1 diem) | Chuan AMQP da ngon ngu (+4)
     Tranh chon : BullMQ (-10 diem) | Kho dung chung Java/Go (-6); Khong phai kho lich su/offset, job nam trong RAM Redis (-4)

6. Cong cu noi bo tai thap (vai tram job/ngay), chi co dung 1 PostgreSQL, khong dung Redis
  =&gt; KHUYEN DUNG: PostgresQueue (15 diem) | Ly do: Dung thang SQL/Prisma (+2); 0 ha tang moi, chi dung Postgres (+6)
     Du bi      : BullMQ (9 diem) | Thuan Node.js/TS (+3); Phai dung them Redis (-2)
     Tranh chon : Kafka (-20 diem) | Qua nang RAM/dia tren 1 VPS (-6); Ton cong van hanh cum (-4)</div>

<p><em>(Measured on the authoring machine: macOS arm64, Node v26.8.1; deterministic scoring — your machine produces the exact same output. Note that the point weights above are author-chosen heuristics meant as an illustrative toy model to visualize trade-offs, not an objective benchmark.)</em> Look at the clear pattern: <strong>no single tool wins everywhere</strong>. BullMQ takes Scenario 1 and 2 effortlessly, drops to last place in Scenario 3 (polyglot Java+Node) and Scenario 5 (7-day multi-consumer replay), while Kafka scores lowest on student capstones and single-VPS apps.</p>

<h3>4. Why BullMQ is more than enough for student projects (SWP391 / LabFlow) and single-VPS apps</h3>
<p>Students often worry: <em>"Will the defense committee or an interviewer think BullMQ is a 'toy' compared to Kafka?"</em> Let us kill that myth with two pieces of hard evidence: a <strong>back-of-the-envelope capacity estimate</strong> and a <strong>real measurement on BullMQ 5.81.6 + Redis 8.2.2</strong>.</p>

<p><strong>Back-of-the-envelope estimate (explicit assumptions — recalculate for your own app):</strong></p>
<ul>
  <li>Assume your FPTU <strong>LabFlow</strong> capstone serves 500 active students. On peak registration morning, suppose all 500 students book 4 lab slots within 1 hour = <code>2,000 bookings / 3,600 s ≈ 0.56 bookings/s</code>.</li>
  <li>Even in an extreme flash crowd where all 2,000 bookings land inside the <em>exact same 1 minute</em> (~60× the hourly average), that is <code>2,000 / 60 ≈ 33 bookings/s</code>.</li>
  <li>If each booking enqueues 3 background jobs (confirmation email, 24-hour reminder, proof-image resize), worst-case peak burst is <code>33 × 3 ≈</code> <strong>100 jobs/second</strong>.</li>
</ul>

<p>Now let us measure what <strong>a single BullMQ 5 worker on one local Redis instance</strong> (capped at <code>64mb</code> RAM with <code>maxmemory-policy noeviction</code>) actually delivers in <strong>Demo 2</strong> — while simultaneously testing 24h-style reminder cancellation by <code>jobId</code>, VIP priority jumping, and non-blocking exponential backoff. To run this on your own machine, start Redis in one terminal with <code>redis-server --port 6379 --maxmemory 64mb --maxmemory-policy noeviction</code>, save the snippet below as <code>demo2-bullmq-capacity.mjs</code> (abridged slightly by omitting only cleanup/timeout boilerplate), and run <code>node demo2-bullmq-capacity.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Terminal 1: redis-server --port 6379 --maxmemory 64mb --maxmemory-policy noeviction</span>
<span class="tok-comment">// Terminal 2 (Node 22+, after npm i bullmq ioredis): node demo2-bullmq-capacity.mjs</span>
<span class="tok-comment">// Abridged slightly: safety timeout and try/finally close() omitted for readability.</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';

const connection = { host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null };
const inspectRedis = new Redis({ host: '127.0.0.1', port: 6379 });
const burstQueue = new Queue('labflow-74-burst', { connection });
const featQueue = new Queue('labflow-74-features', { connection });

<span class="tok-comment">// Part A: enqueue 200 jobs in bulk, retain only latest 20 completed jobs in RAM</span>
const totalJobs = 200;
let processed = 0;
let resolveAllDone;
const allDone = new Promise((res) =&gt; { resolveAllDone = res; });

const t0 = performance.now();
const burstWorker = new Worker(
  'labflow-74-burst',
  async (job) =&gt; {
    if (job.data.kind === 'resize') await new Promise((res) =&gt; setTimeout(res, 2));
    if (++processed === totalJobs) resolveAllDone();
    return { ok: true, id: job.data.bookingId };
  },
  { connection, concurrency: 10 },
);
await burstWorker.waitUntilReady();

const bulk = Array.from({ length: totalJobs }, (_, i) =&gt; ({
  name: i % 3 === 0 ? 'resize-proof' : 'send-confirm-email',
  data: { bookingId: &#96;BK-&#36;{7400 + i}&#96;, kind: i % 3 === 0 ? 'resize' : 'email' },
  opts: { removeOnComplete: { count: 20 }, removeOnFail: { count: 20 } },
}));
await burstQueue.addBulk(bulk);
await allDone;
<span class="tok-comment">// ... log elapsedMs, throughput, inspectRedis.info('memory'), burstQueue.getJobCounts()</span>

<span class="tok-comment">// Part B: schedule a delayed reminder and cancel it cleanly when student reschedules</span>
await featQueue.add('booking-reminder', { bookingId: 'BK-8801', room: 'LAB-204' },
  { jobId: 'remind-BK-8801', delay: 5000, removeOnComplete: true });
const foundJob = await featQueue.getJob('remind-BK-8801');
await foundJob.remove();

<span class="tok-comment">// Part C: FLAKY &amp; NORM share priority=10 (FLAKY enqueued first); VIP priority=1 added last</span>
await featQueue.add('send-email', { bookingId: 'BK-FLAKY-2' },
  { priority: 10, attempts: 3, backoff: { type: 'exponential', delay: 80 }, removeOnComplete: true });
await featQueue.add('send-email', { bookingId: 'BK-NORM-1' }, { priority: 10, removeOnComplete: true });
await featQueue.add('send-email', { bookingId: 'BK-VIP-3' }, { priority: 1, removeOnComplete: true });

let transientFailedOnce = false;
const featWorker = new Worker(
  'labflow-74-features',
  async (job) =&gt; {
    if (job.data.bookingId === 'BK-FLAKY-2' &amp;&amp; !transientFailedOnce) {
      transientFailedOnce = true;
      throw new Error('SMTP 503 temporary'); <span class="tok-comment">// moves to delayed; NORM-1 runs next</span>
    }
  },
  { connection, concurrency: 1 },
);</code></pre>

<div class="out">=== PHAN A: Do suc chua 200 job LabFlow (concurrency=10, noeviction) ===
Da xu ly     : 200/200 job trong 34 ms (~5882 jobs/s)
RAM Redis    : truoc=905.53K -&gt; sau=1.95M (giu lai 20 job gan nhat)
Trang thai   : waiting=0 active=0 completed=20 failed=0

=== PHAN B: Hen gio nhac lich &amp; huy job le bang jobId ===
Sau khi hen lich 5000ms : delayed=1 (jobId=remind-BK-8801)
Sau khi sinh vien huy   : delayed=0 (da go sach khoi Redis)

=== PHAN C: Priority VIP + exponential backoff khong chan dau hang ===
+004ms DONE  BK-VIP-3 (priority=1, lan=1)
+004ms FAIL  BK-FLAKY-2 (priority=10, lan=1) -&gt; backoff exponential (delay goc 80ms)
+005ms DONE  BK-NORM-1 (priority=10, lan=1)
+115ms DONE  BK-FLAKY-2 (priority=10, lan=2)
Chinh sach bo nho Redis : maxmemory-policy=noeviction</div>

<p><em>(Single run measured on the authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timings on your machine will vary slightly by CPU/OS scheduler, while ordering, cancellation, and memory profile remain consistent.)</em> Read those four numbers carefully:</p>
<ol>
  <li><strong>Over 50× headroom:</strong> Even with simulated work, one BullMQ worker cleared 200 jobs in <strong>34 ms (~5,882 jobs/s)</strong> — nearly <strong>59×</strong> the 100 jobs/s worst-case 1-minute burst of LabFlow! (Real email/image I/O is bottlenecked by SMTP/Sharp/CPU, not by BullMQ.)</li>
  <li><strong>Tiny memory footprint:</strong> With <code>removeOnComplete: { count: 20 }</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Lesson 1.4</a>), Redis used only <strong>1.95 MB</strong> of RAM total.</li>
  <li><strong>Exact reminder cancellation in 2 lines:</strong> <code>getJob('remind-BK-8801')</code> → <code>remove()</code> wiped the pending reminder cleanly (<a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Lesson 4.3</a>). Try doing that cleanly in SQS (15-min max delay) or Kafka (no per-key delete)!</li>
  <li><strong>Zero Head-of-Line Blocking + VIP priority:</strong> <code>BK-VIP-3</code> (<code>priority: 1</code>, added last) jumped ahead of both normal jobs and finished first at <code>+004ms</code>. Between the two equal-priority jobs (<code>priority: 10</code>), <code>BK-FLAKY-2</code> was enqueued ahead of <code>BK-NORM-1</code>, failed at <code>+004ms</code>, and moved into the <code>delayed</code> set — so the single worker (<code>concurrency: 1</code>) immediately picked up <code>BK-NORM-1</code> and finished it 1 ms later at <code>+005ms</code> without blocking behind the failing job. Finally, <code>BK-FLAKY-2</code> succeeded on attempt 2 at <code>+115ms</code> (~111 ms after failing): BullMQ computes exponential backoff as <code>2^(n - 1) × delay</code> (here <code>2^0 × 80 ms = 80 ms</code> minimum wait), plus delayed-job promotion wake-up and worker scheduling overhead (~31 ms on this run).</li>
</ol>

<p>What actually earns full marks in a university capstone defense (SWP391) or an FPT Software OJT interview is <em>not</em> a brittle Kafka cluster you barely understand — it is <strong>BullMQ done right</strong>: thin job payloads (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">1.3</a>), exponential backoff + DLQ (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">2.2</a>), idempotent DB constraints (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2</a>), transactional outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2</a>), and clean graceful shutdown + monitoring (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">8.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">8.2</a>).</p>

<div class="note-ct"><strong>Real-world check on <code>cuongthai.com</code>:</strong> The live site runs Next.js + Express/TypeScript + PostgreSQL/Prisma + Redis inside Docker Compose on a <strong>single 6 GB RAM VPS</strong> behind Cloudflare (which cuts any HTTP request longer than ~100–125 seconds with HTTP 524). That VPS has already experienced Linux OOM kills (<code>Exited 137</code>) when builds ran in parallel and hit <code>no space left on device</code> (1.8 GB free) on <code>18/08/2026</code>. Because Redis is <em>already</em> running on that VPS, adding BullMQ costs only a few megabytes of RAM and solves Cloudflare 524 timeouts, background emails, and scheduled jobs cleanly. Dropping RabbitMQ or a Kafka cluster onto that same 6 GB VPS would burn scarce RAM and disk for zero benefit — and notice that <code>cuongthai.com</code>'s real automation incidents (the <code>19–20/08/2026</code> duplicate desktop-release builds and the <code>10/10/2026</code> dev-to-prod leak that created 98 R2 junk files and sent real emails to fake addresses) were caused by missing idempotency locks and missing environment sandboxes, not by Redis lacking features!</div>

<h3>5. When BullMQ is NO LONGER enough — and the Port &amp; Adapter boundary</h3>
<p>Choosing BullMQ today does not mean marrying it forever. A strong backend engineer knows the exact <strong>five breaking points</strong> that justify moving beyond BullMQ (or pairing it with a second tool):</p>
<ol>
  <li><strong>Polyglot services join the system:</strong> A new Spring Boot (Java) billing service or Python ML service must consume or publish directly on the same queue. BullMQ's internal Redis Lua layout is built for Node.js — move cross-service messaging to <strong>RabbitMQ</strong>, <strong>SQS</strong>, or <strong>Kafka</strong>.</li>
  <li><strong>Retention exceeds RAM or teams need Replay:</strong> You need to store 7–30 days of millions of raw events so new analytics/search services can rewind from offset 0 — that belongs in <strong>Kafka</strong>, never in Redis RAM.</li>
  <li><strong>True multi-team Fan-out (≥ 3 independent consumer groups):</strong> One <code>booking.created</code> event must feed Email, Billing, Data Warehouse, and Audit independently without duplicating payloads in Redis.</li>
  <li><strong>Zero-ops Serverless architecture:</strong> You migrate off a VPS to AWS Lambda or Cloudflare Workers and want zero always-on Redis instances → <strong>SQS</strong> / <strong>Cloudflare Queues</strong>.</li>
  <li><strong>Hybrid architecture at company scale:</strong> Big companies rarely choose "only one". A classic production pattern is <strong>PostgreSQL Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>) → Kafka (company-wide event spine) → BullMQ or SQS (service-local task queue with delays, rate limits, and per-job retries)</strong>.</li>
</ol>

<p>How do you protect your codebase today so a future switch does not require ripping apart 40 Express controllers? Apply the <strong>Port &amp; Adapter pattern</strong> (Hexagonal Architecture): your business service (<code>BookingService</code>) talks only to a thin <em>domain port</em> (<code>NotificationPort</code>) — it never imports <code>bullmq</code>, <code>amqplib</code>, or <code>@aws-sdk/client-sqs</code> directly.</p>

<p>Let us prove it in <strong>Demo 3</strong>: the <em>exact same</em> <code>BookingService</code> runs untouched on <strong>two real backends</strong> — first on <code>BullMQNotificationAdapter</code> (real BullMQ 5.81.6 + local Redis), then on <code>SqliteOutboxNotificationAdapter</code> (real <code>node:sqlite</code> <code>DatabaseSync</code> with zero Redis). Start Redis locally with <code>redis-server --port 6379 --maxmemory 64mb --maxmemory-policy noeviction</code>, save the self-contained script below as <code>demo3-port-adapter.mjs</code>, and run <code>node demo3-port-adapter.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Terminal 1: redis-server --port 6379 --maxmemory 64mb --maxmemory-policy noeviction</span>
<span class="tok-comment">// Terminal 2 (Node 22.13+, after npm i bullmq): node demo3-port-adapter.mjs</span>
<span class="tok-comment">// Abridged slightly: SQLite table DDL &amp; scheduleReminder/stats details compacted; full flow runnable as shown.</span>
import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker } from 'bullmq';

const QUEUE_NAME = 'labflow-74-adapter';
const connection = { host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null };

class BookingService {
  constructor(notificationPort) {
    this.port = notificationPort; <span class="tok-comment">// Zero imports of bullmq, sqlite, or aws-sdk!</span>
  }
  async createBooking(bookingId, studentEmail) {
    await this.port.enqueueConfirmEmail(bookingId, studentEmail);
    await this.port.scheduleReminder(bookingId, studentEmail, 3000);
  }
  async cancelBooking(bookingId) {
    return this.port.cancelReminder(bookingId);
  }
}

<span class="tok-comment">// Adapter 1: BullMQ on Redis (127.0.0.1:6379)</span>
class BullMQNotificationAdapter {
  constructor(conn) {
    this.queue = new Queue(QUEUE_NAME, { connection: conn });
    this.sent = [];
    this.worker = new Worker(
      QUEUE_NAME,
      async (job) =&gt; { this.sent.push(&#96;&#36;{job.name}:&#36;{job.data.bookingId}-&gt;&#36;{job.data.studentEmail}&#96;); },
      { connection: conn, concurrency: 2 },
    );
  }
  async enqueueConfirmEmail(bookingId, studentEmail) {
    await this.queue.add('confirm-email', { bookingId, studentEmail },
      { jobId: &#96;confirm-&#36;{bookingId}&#96;, removeOnComplete: true });
  }
  async scheduleReminder(bookingId, studentEmail, delayMs) {
    await this.queue.add('remind-24h', { bookingId, studentEmail },
      { jobId: &#96;remind-&#36;{bookingId}&#96;, delay: delayMs, removeOnComplete: true });
  }
  async cancelReminder(bookingId) {
    const job = await this.queue.getJob(&#96;remind-&#36;{bookingId}&#96;);
    if (!job) return false;
    await job.remove();
    return true;
  }
  async waitSentCount(target) {
    const deadline = Date.now() + 3000;
    while (this.sent.length &lt; target &amp;&amp; Date.now() &lt; deadline) {
      await new Promise((res) =&gt; setTimeout(res, 20));
    }
  }
  async stats() {
    const counts = await this.queue.getJobCounts('waiting', 'delayed');
    return { sent: [...this.sent], pendingDelayed: counts.delayed };
  }
  async close() { await this.worker.close(); await this.queue.close(); }
}

<span class="tok-comment">// Adapter 2: SQLite Outbox table (zero Redis needed)</span>
class SqliteOutboxNotificationAdapter {
  constructor() {
    this.db = new DatabaseSync(':memory:');
    this.db.exec("CREATE TABLE job_outbox (job_id TEXT PRIMARY KEY, name TEXT, payload TEXT, run_at INTEGER, status TEXT DEFAULT 'pending')");
    this.sent = [];
  }
  async enqueueConfirmEmail(bookingId, studentEmail) {
    this.db.prepare('INSERT OR IGNORE INTO job_outbox (job_id, name, payload, run_at) VALUES (?, ?, ?, ?)')
      .run(&#96;confirm-&#36;{bookingId}&#96;, 'confirm-email', JSON.stringify({ bookingId, studentEmail }), Date.now());
  }
  async scheduleReminder(bookingId, studentEmail, delayMs) {
    this.db.prepare('INSERT OR IGNORE INTO job_outbox (job_id, name, payload, run_at) VALUES (?, ?, ?, ?)')
      .run(&#96;remind-&#36;{bookingId}&#96;, 'remind-24h', JSON.stringify({ bookingId, studentEmail }), Date.now() + delayMs);
  }
  async cancelReminder(bookingId) {
    const info = this.db.prepare("DELETE FROM job_outbox WHERE job_id = ? AND status = 'pending'").run(&#96;remind-&#36;{bookingId}&#96;);
    return info.changes &gt; 0;
  }
  drainDueJobs() {
    const rows = this.db.prepare("SELECT job_id, name, payload FROM job_outbox WHERE status = 'pending' AND run_at &lt;= ?").all(Date.now());
    const markDone = this.db.prepare("UPDATE job_outbox SET status = 'done' WHERE job_id = ?");
    for (const row of rows) {
      const p = JSON.parse(row.payload);
      this.sent.push(&#96;&#36;{row.name}:&#36;{p.bookingId}-&gt;&#36;{p.studentEmail}&#96;);
      markDone.run(row.job_id);
    }
  }
  stats() {
    const pending = this.db.prepare("SELECT COUNT(*) AS c FROM job_outbox WHERE status = 'pending'").get().c;
    return { sent: [...this.sent], pendingDelayed: pending };
  }
}

<span class="tok-comment">// Run the exact same BookingService on both adapters</span>
const bullAdapter = new BullMQNotificationAdapter(connection);
const sqliteAdapter = new SqliteOutboxNotificationAdapter();
await bullAdapter.worker.waitUntilReady();

const serviceA = new BookingService(bullAdapter);
await serviceA.createBooking('BK-9101', 'cuong@fpt.edu.vn');
const cancelledA = await serviceA.cancelBooking('BK-9101');
await bullAdapter.waitSentCount(1);
const statsA = await bullAdapter.stats();

const serviceB = new BookingService(sqliteAdapter);
await serviceB.createBooking('BK-9101', 'cuong@fpt.edu.vn');
const cancelledB = await serviceB.cancelBooking('BK-9101');
sqliteAdapter.drainDueJobs();
const statsB = sqliteAdapter.stats();
console.log('Identical:', JSON.stringify(statsA) === JSON.stringify(statsB) &amp;&amp; cancelledA === cancelledB);
await bullAdapter.close(); sqliteAdapter.db.close();</code></pre>

<div class="out">=== CHAY CUNG 1 BOOKING SERVICE TREN 2 ADAPTER KHAC NHAU ===
[Adapter 1: BullMQ/Redis] da gui=confirm-email:BK-9101-&gt;cuong@fpt.edu.vn | huy nhac lich=true | delayed con lai=0
[Adapter 2: SQLiteOutbox] da gui=confirm-email:BK-9101-&gt;cuong@fpt.edu.vn | huy nhac lich=true | delayed con lai=0
Ket qua nghiep vu hai adapter giong het nhau: true</div>

<p><em>(Measured on the authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6.)</em> If your startup later moves to AWS Serverless, you write one new adapter implementing the same domain port without touching <code>BookingService</code> (illustrative TypeScript snippet — not executed here because this machine has no AWS SDK or cloud credentials; equivalent swappable adapter behavior was just verified in Demo 3 above):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative TypeScript — requires @aws-sdk/client-sqs &amp; AWS credentials (not executed here)</span>
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

export interface NotificationPort {
  enqueueConfirmEmail(bookingId: string, studentEmail: string): Promise&lt;void&gt;;
  scheduleReminder(bookingId: string, studentEmail: string, delayMs: number): Promise&lt;void&gt;;
  cancelReminder(bookingId: string): Promise&lt;boolean&gt;;
}

export class SqsNotificationAdapter implements NotificationPort {
  private readonly sqs: SQSClient;
  private readonly queueUrl: string;
  constructor(sqs: SQSClient, queueUrl: string) {
    this.sqs = sqs;
    this.queueUrl = queueUrl;
  }

  async enqueueConfirmEmail(bookingId: string, studentEmail: string): Promise&lt;void&gt; {
    await this.sqs.send(new SendMessageCommand({
      QueueUrl: this.queueUrl,
      MessageBody: JSON.stringify({ type: 'confirm-email', bookingId, studentEmail }),
    }));
  }

  async scheduleReminder(bookingId: string, studentEmail: string, delayMs: number): Promise&lt;void&gt; {
    if (delayMs &gt; 900_000) {
      <span class="tok-comment">// Honest boundary: SQS max delay is 15 min -&gt; route long reminders to EventBridge Scheduler / DB</span>
      throw new Error('SQS DelaySeconds cannot exceed 900s; delegate long reminders to Scheduler/DB');
    }
    await this.sqs.send(new SendMessageCommand({
      QueueUrl: this.queueUrl,
      MessageBody: JSON.stringify({ type: 'remind', bookingId, studentEmail }),
      DelaySeconds: Math.ceil(delayMs / 1000),
    }));
  }

  async cancelReminder(_bookingId: string): Promise&lt;boolean&gt; {
    <span class="tok-comment">// SQS cannot delete an arbitrary queued message by business ID -&gt; check booking status at worker time</span>
    return false;
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaky Abstraction (building a fake "universal SuperQueue" wrapper).</strong> Notice how <code>SqsNotificationAdapter</code> above was forced to be honest about <code>delayMs &gt; 900_000</code> and <code>cancelReminder</code>! A classic over-engineering mistake is trying to invent a generic <code>UniversalQueue</code> interface that pretends Kafka, SQS, RabbitMQ, and BullMQ all share identical primitives (<code>delay</code>, <code>priority</code>, <code>cancelById</code>, <code>replay</code>). They do <em>not</em>. Abstract at the <strong>business domain boundary</strong> (<code>NotificationPort</code>), not at the low-level broker API — and accept that switching from a job queue (BullMQ) to a log (Kafka) or cloud queue (SQS) still requires adapting scheduling and cancellation semantics honestly.</p></div>

<h3>6. "What if…?" scenarios, attacker perspective, and lessons from real incidents</h3>
<p>Before locking in your choice, pressure-test your decision against four common "what if…?" failure modes:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if a 4-student SWP391 team picks Kafka "for the CV" and hits a rebalance bug 12 hours before defense?</div><div class="lz-nsub">Nobody on the team knows how to diagnose <code>URP &gt; 0</code> (Under-Replicated Partitions — partitions missing an in-sync replica), KRaft quorum (Kafka's Raft metadata controller), or consumer lag (how many unread messages a consumer group trails behind the latest offset; see <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a>) under exam pressure. The live demo freezes and the committee asks why you needed Kafka for 50 test bookings — losing both reliability and architecture points.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if you pick BullMQ, leave Redis on <code>allkeys-lru</code>, or rely on default RDB snapshots when Redis crashes?</div><div class="lz-nsub">With <code>allkeys-lru</code>, Redis treats job metadata like disposable cache keys and silently evicts active/delayed jobs when memory tightens. Worse, Redis defaults to periodic RDB snapshots only — so a crash or abrupt restart can lose several minutes of queued jobs, including 24-hour reminders. Always enforce <code>maxmemory-policy noeviction</code>, enable AOF persistence (<code>appendonly yes</code> with <code>appendfsync everysec</code>, accepting at most ~1 second of data loss on sudden failure), keep PostgreSQL Outbox as the source of truth to rebuild lost jobs, and separate cache Redis from queue Redis when traffic grows (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if you pick Amazon SQS alone for 24-hour booking reminders?</div><div class="lz-nsub"><code>DelaySeconds</code> tops out at 900 seconds (15 minutes — <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Lesson 7.2</a>). Trying to loop-requeue messages 96 times wastes money and complicates cancellation. Pair SQS with <strong>AWS EventBridge Scheduler</strong> (AWS's managed one-time/cron scheduler service that triggers SQS or Lambda at an exact future timestamp) or a PostgreSQL <code>reminders</code> table polled by a lightweight cron.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if you start with BullMQ today and a Spring Boot service is added next year?</div><div class="lz-nsub">You do <em>not</em> have to throw away BullMQ! Keep BullMQ for Node.js-internal jobs (emails, image thumbnails) and add a Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>) publishing cross-service domain events to RabbitMQ or Kafka.</div></div></div>
</div>

<p><strong>Three hard-won lessons grounded in documented incidents:</strong></p>
<ul>
  <li><strong>Untested backups and alerts are the same as having none (GitLab.com, 31/01/2017):</strong> As documented in <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">GitLab.com's official postmortem (10/02/2017)</a>, an operator accidentally wiped production data on the primary database server — and only then discovered that multiple backup mechanisms had silently broken: scheduled <code>pg_dump</code> backups were failing due to a PostgreSQL version mismatch while alert emails were being rejected by DMARC. Whatever queue and database you run (including LabFlow's PostgreSQL Outbox and Redis AOF), schedule regular restore drills and test that failure alerts actually reach a human.</li>
  <li><strong>No broker buys you immunity from duplicate side effects (Stripe Engineering, 2017):</strong> <a href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">Stripe's official idempotency post</a> reminds us that network retries happen regardless of infrastructure. Time spent adding DB unique constraints and idempotency keys beats time spent chasing an "enterprise" broker hoping for magical exactly-once delivery.</li>
  <li><strong>Workflow discipline beats tool hype (<code>cuongthai.com</code>, 19–20/08/2026 &amp; 10/10/2026):</strong> On <code>19–20/08/2026</code>, GitHub Actions <code>concurrency:</code> queued duplicate desktop releases instead of blocking them (11 version bumps in 4.5 hours, one version built twice); on <code>10/10/2026</code>, dev runs pointed at production keys polluted R2 with 98 junk files and sent real emails to fake addresses. Neither failure was caused by choosing the wrong queue engine — both were solved by strict guards and dev/prod isolation.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Attacker's perspective (unnecessary brokers expand your Attack Surface).</strong> Every extra messaging service you deploy on a VPS or cloud account adds new open ports, credentials, IAM policies, and security patches to track. Automated scanners constantly sweep public VPS IPs for unprotected Redis (<code>6379</code> without password), RabbitMQ ports (<code>15672</code> management UI or <code>5672</code> AMQP) exposed to the Internet with weak admin credentials or <code>loopback_users = none</code> (since RabbitMQ 3.3 restricts the default <code>guest</code> user to localhost unless explicitly relaxed), or Kafka (<code>9092</code> <code>PLAINTEXT</code> with zero authentication). A small team that deploys Kafka or RabbitMQ "just because" often leaves weak or exposed configs — handing attackers direct read/write access to PII events or forged payment messages. <strong>Defense:</strong> keep the smallest stack that genuinely solves your problem, bind brokers strictly to <code>127.0.0.1</code> or a private Docker network, require strong credentials + TLS, isolate dev/staging/prod keys, and patch fewer moving parts consistently.</p></div>

<h3>7. How companies do it in production (ADR &amp; Evolutionary Ladder)</h3>
<p>When you start your OJT internship or join a backend team, you will see mature engineering teams make queue decisions systematically rather than by gut feeling:</p>
<ol>
  <li><strong>Write a 1-page ADR (Architecture Decision Record):</strong> Before adding Redis, RabbitMQ, SQS, or Kafka to <code>docker-compose.yml</code> or Terraform, teams commit a short Markdown ADR in <code>docs/adr/</code> (see also <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo Project 5.1 — Choosing architecture with ADR</a>). Crucially, a good ADR states <strong>Revisit Triggers</strong> — the exact measurable condition that will force a future review:
<pre><code class="language-text"># ADR-004: Use BullMQ on Redis for LabFlow background jobs
Status: Accepted

Context:
- 4-person Node.js/TypeScript backend + PostgreSQL (Prisma) + Redis on 1 VPS (6 GB RAM).
- Needs confirmation emails, 24h reminders (cancellable on reschedule), image resizing, nightly cleanup.

Decision:
- Use BullMQ 5 on existing Redis configured with maxmemory-policy=noeviction and AOF persistence (appendonly yes, appendfsync everysec — ~1 s max loss on sudden crash).
- Treat PostgreSQL Outbox / bookings table as the source of truth so lost delayed reminders can be rebuilt if Redis fails.
- Isolate behind NotificationPort so business services do not import bullmq directly.

Consequences:
- Pros: 0 extra broker containers, native delay/cancel/priority/backoff, fast local onboarding.
- Cons: Tightly coupled to Node.js workers; RAM-first durability trades up to ~1 s loss on crash (mitigated by Postgres Outbox); no multi-day event replay in Redis RAM.

Revisit Triggers (when we MUST re-evaluate):
1. A non-Node.js service (Spring Boot / Go / Python) needs to share domain events directly.
2. At least 3 independent consumers need historical event replay (&gt; 24 hours).
3. Sustained queue working set approaches 50% of dedicated Redis RAM budget.</code></pre>
  </li>
  <li><strong>Measure TCO (Total Cost of Ownership), not just cloud bills:</strong> A "free" self-hosted broker that eats 2 days/month of debugging, upgrades, and 2 a.m. pager alerts costs far more than BullMQ on existing Redis or a few dollars/month of managed SQS.</li>
  <li><strong>Climb the Evolutionary Ladder only on real metrics:</strong> Start with <strong>PostgreSQL Outbox</strong> (or <strong>BullMQ + Outbox</strong> if Redis is already present). Only add RabbitMQ, SQS, or Kafka when concrete metrics (queue depth, Redis RAM ceiling, polyglot roadmap, replay requirement) cross your ADR's Revisit Triggers.</li>
  <li><strong>Migrate safely with the Strangler Fig pattern:</strong> When a company does outgrow BullMQ, nobody shuts down the site for a weekend rewrite. Because events are written to the <strong>Transactional Outbox</strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>), the team adds a second relay publishing new domain events to Kafka or RabbitMQ while BullMQ keeps draining existing local tasks until every consumer has cut over cleanly.</li>
  <li><strong>5-question Tech Lead PR / RFC review checklist:</strong> Before approving any new queue broker: (a) Can an existing component in our stack handle this cleanly? (b) Are traffic numbers measured or guessed? (c) Who is on call when this broker fills disk or drops connections? (d) Where are DLQ alerts, dashboards, and redrive runbooks? (e) How do developers run tests locally without hitting production?</li>
</ol>

<h3>8. What interviewers will ask</h3>
<p>Architecture-selection questions are a favorite way for interviewers to separate engineers who copy hype from engineers who understand trade-offs:</p>

<ul>
  <li><strong>Level 1 (Intern / Fresher): "In your Node.js capstone LabFlow, why did you choose BullMQ instead of Kafka or RabbitMQ?"</strong><br />
  <em>Sample answer:</em> Our backend is 100% Node.js/TypeScript with Redis already in Docker Compose, and our core requirements are per-job exponential backoff, 24-hour booking reminders that can be cancelled by <code>jobId</code>, and low RAM overhead. BullMQ handles all of those natively on Redis with plenty of capacity for our load, whereas Kafka lacks built-in per-job delay/cancellation and adds heavy cluster operations we do not need.<br />
  <em>Follow-up "why?":</em> "What if Redis crashes or your capstone had 10× more students tomorrow?" → For durability, we enable Redis AOF (<code>appendonly yes</code>, <code>appendfsync everysec</code> — ~1 s max loss) and keep PostgreSQL Outbox as the source of truth to rebuild lost 24h reminders. For load, even at 10× burst a single BullMQ worker handles thousands of jobs/sec; the bottleneck is SMTP/image CPU, so we scale worker concurrency/processes (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>) and separate queue Redis with <code>noeviction</code> before ever needing a different broker.<br />
  <em>Common mistake:</em> Saying "because BullMQ is easier to install" without citing concrete technical requirements (delay, cancel by ID, Node.js ecosystem, RAM budget, and revisit triggers).</li>

  <li><strong>Level 2 (Junior 1–2 years): "Our Node.js monolith currently uses BullMQ. Next quarter we are adding a Java Spring Boot payment service that needs booking events. What do you recommend?"</strong><br />
  <em>Sample answer:</em> Do not try to make Spring Boot parse BullMQ's internal Redis Lua keys. Keep BullMQ for Node.js-internal tasks (emails, image resizing), and introduce a <strong>Transactional Outbox</strong> in PostgreSQL (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>) whose relay publishes clean, versioned domain events to a polyglot broker — <strong>RabbitMQ</strong> if we only need cross-service routing/queues, or <strong>Kafka</strong> if multiple teams also need multi-day replay.<br />
  <em>Follow-up "why?":</em> "Why not just have the Node.js API call the Spring Boot service synchronously via HTTP?" → Synchronous HTTP tightly couples availability and latency; if Spring Boot restarts or slows down, booking creation fails or times out, whereas Outbox + broker decouples both services safely.<br />
  <em>Common mistake:</em> Proposing to rewrite the entire existing Node.js BullMQ setup onto RabbitMQ/Kafka on day one (huge risk, zero immediate business value).</li>

  <li><strong>Level 3 (Mid 2–3 years): "We run fully serverless on AWS Lambda and need a 24-hour appointment reminder that cancels cleanly if the user reschedules. Is Amazon SQS alone a good fit?"</strong><br />
  <em>Sample answer:</em> No — Amazon SQS has a hard maximum <code>DelaySeconds</code> of 15 minutes (900 seconds) and cannot delete a specific queued message by business ID. Instead, store the scheduled reminder in the database (or create a named one-time schedule in AWS EventBridge Scheduler) that can be updated/deleted on reschedule, and let it trigger SQS/Lambda only when the reminder is actually due — still re-checking the booking status in DB at execution time.<br />
  <em>Follow-up "why?":</em> "Why re-check the booking status in the database if we already deleted the schedule on reschedule?" → Race conditions and at-least-once delivery: the user could click reschedule 100 ms after the scheduler already fired the message into SQS.<br />
  <em>Common mistake:</em> Answering "just set <code>DelaySeconds: 86400</code> on SQS" — proving you never checked SQS's 900-second hard limit.</li>

  <li><strong>Level 4 (Senior 3+ years): "A growing startup runs smoothly on BullMQ, but now a Data Engineering team needs 7-day replayable event streams for analytics and search indexing. How do you evolve the architecture with zero downtime?"</strong><br />
  <em>Sample answer:</em> Use an evolutionary Strangler Fig migration backed by the Transactional Outbox. First, ensure state changes write domain events to a Postgres Outbox table in the same ACID transaction. Second, deploy a Kafka cluster (or managed <strong>Amazon MSK</strong> — Managed Streaming for Apache Kafka — or Confluent Cloud) and stream the Outbox via <strong>CDC</strong> (Change Data Capture) using <strong>Debezium</strong> (an open-source connector that tails Postgres WAL into Kafka) or a custom relay into Kafka topics partitioned by entity ID — keeping existing BullMQ workers untouched for transactional emails and delayed reminders. Third, onboard Analytics and Search as independent Kafka consumer groups and monitor <strong>Consumer Lag</strong> (unread messages behind the latest offset) + <strong>DLT</strong> (Dead-Letter Topic for poison records, <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a>). Once stable, keep BullMQ where per-job scheduling shines and Kafka where event streaming/replay shines.<br />
  <em>Follow-up "why?":</em> "What is your biggest risk during the dual-running period?" → Schema drift between the legacy BullMQ payload and the new Kafka event contract, plus double-counting if any consumer temporarily subscribes to both paths; solve with strict versioned schemas and idempotency keys.<br />
  <em>Common mistake:</em> Treating BullMQ and Kafka as mutually exclusive ("big-bang rip-and-replace") instead of combining each tool where it fits best.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li><strong>Test your own project in the Decision Scoring Engine:</strong> Run <code>node chay/job-7-4-chon/01-may-cham-diem-chon-cong-cu.mjs</code> (or paste <code>evaluateScenario</code> from Section 3 with your own scenario). Add a 7th scenario to <code>SCENARIOS</code> representing your real SWP391 / personal project — or update Scenario 1 to <code>nodeOnly: false, polyglot: true, hasRedis: false, needsLongDelayAndCancel: false, needsComplexRouting: true</code> to simulate a polyglot service without Redis or 24h reminders. Re-run and observe <code>RabbitMQ</code> rise to #1 (<code>6</code> points) while <code>BullMQ</code> drops to <code>-3</code> points (below <code>RabbitMQ</code>). Remember that the scoring weights are author-chosen heuristics — an illustrative toy model, not an objective benchmark.</li>
  <li><strong>Benchmark BullMQ capacity on your own laptop:</strong> Start Redis locally with <code>redis-server --port 6379 --maxmemory 64mb --maxmemory-policy noeviction</code> and run <code>demo2-bullmq-capacity.mjs</code> from Section 4 (or <code>node chay/job-7-4-chon/02-do-suc-chua-bullmq-labflow.mjs</code> in the course repo). Change <code>totalJobs</code> from <code>200</code> to <code>1000</code> and compare <code>removeOnComplete: { count: 20 }</code> versus <code>removeOnComplete: false</code> — watch how Redis RAM (<code>used_memory_human</code>) climbs when completed jobs are left in memory.</li>
  <li><strong>Verify the Port &amp; Adapter swap:</strong> With local Redis running on port <code>6379</code>, run <code>demo3-port-adapter.mjs</code> from Section 5 (or <code>node chay/job-7-4-chon/03-lop-adapter-doi-hang-doi.mjs</code>). Add a second booking <code>BK-9102</code> via <code>createBooking</code> on both <code>serviceA</code> and <code>serviceB</code> (without calling <code>cancelBooking</code> on it) and update <code>waitSentCount(1)</code> to <code>waitSentCount(2)</code> — re-run and verify both <code>BullMQNotificationAdapter</code> and <code>SqliteOutboxNotificationAdapter</code> report <code>pendingDelayed: 1</code> (<code>delayed con lai=1</code>) and identical results (<code>true</code>) without changing a single line inside <code>BookingService</code>.</li>
  <li><strong>Write your 1-page ADR:</strong> Using the ADR template in Section 7, draft <code>ADR-001-queue-choice.md</code> for your capstone project (LabFlow from Section 4 or your own project domain), listing Redis AOF + Postgres Outbox durability choices and at least 3 concrete <strong>Revisit Triggers</strong> you can defend in your defense or OJT interview.</li>
</ol>
<p><strong>Done when:</strong> All three scripts run cleanly with exit code 0, flipping Scenario 1 to <code>nodeOnly: false, polyglot: true, hasRedis: false, needsLongDelayAndCancel: false, needsComplexRouting: true</code> makes <code>RabbitMQ</code> (#1, <code>6</code> pts) overtake <code>BullMQ</code> (<code>-3</code> pts) in Demo 1, you see Redis RAM difference between bounded and unbounded <code>removeOnComplete</code> in Demo 2, and both adapters in Demo 3 report <code>pendingDelayed: 1</code> (<code>delayed con lai=1</code>) and <code>true</code> after adding <code>BK-9102</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Resume-Driven Development (RDD)</span><span class="v">Choosing complex, trendy tools (like Kafka for a tiny app) to pad a CV rather than to solve actual engineering bottlenecks.</span></div>
  <div class="kv"><span class="k">Architecture Decision Record (ADR)</span><span class="v">A concise 1-page document capturing context, options considered, final choice, trade-offs, and measurable revisit triggers.</span></div>
  <div class="kv"><span class="k">Revisit Trigger</span><span class="v">A concrete, measurable threshold (e.g., polyglot service added, replay needed, RAM &gt; 50%) that signals it is time to re-evaluate a tool choice.</span></div>
  <div class="kv"><span class="k">Total Cost of Ownership (TCO)</span><span class="v">Full lifecycle cost of a tool: infrastructure bills plus engineering hours spent on setup, on-call incidents, upgrades, and onboarding.</span></div>
  <div class="kv"><span class="k">Port &amp; Adapter Pattern</span><span class="v">Isolating business logic behind a small domain interface so the underlying queue transport (BullMQ, SQLite, SQS) can be swapped cleanly.</span></div>
  <div class="kv"><span class="k">Leaky Abstraction</span><span class="v">An overly generic wrapper that hides real semantic differences between brokers (such as SQS's 15-minute delay limit or Kafka's lack of per-job cancel).</span></div>
  <div class="kv"><span class="k">Hybrid Architecture</span><span class="v">Combining two complementary tools — such as Kafka for multi-team event streaming and BullMQ/SQS for service-local delayed/retried tasks.</span></div>
  <div class="kv"><span class="k">Attack Surface</span><span class="v">Total exposed ports, credentials, IAM policies, and software components an attacker can target — minimized by avoiding unnecessary brokers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Match the tool to constraints, never to hype:</strong> BullMQ, RabbitMQ, SQS, Kafka, and Postgres queues solve different problems — no single tool wins every scenario.</li>
  <li><strong>For Node.js student capstones (SWP391 / LabFlow) and single-VPS apps, BullMQ is more than enough:</strong> measured on real Redis 8.2.2, BullMQ cleared 200 jobs in 34 ms (~5,882 jobs/s, over 50× the 100 jobs/s worst-case 1-minute burst) under 2 MB RAM while giving you native 24h delays, <code>jobId</code> cancellation, priorities, and non-blocking exponential backoff — just pair it with <code>noeviction</code>, Redis AOF (<code>everysec</code>), and a Postgres Outbox as source of truth.</li>
  <li><strong>Every option is at-least-once at external boundaries:</strong> swapping brokers never eliminates the need for idempotency keys, DB unique constraints, and DLQ alerting.</li>
  <li><strong>Know the 5 breaking points of BullMQ:</strong> polyglot teams (Java/Go/Python), multi-day event replay beyond RAM, ≥ 3 independent fan-out consumer groups, zero-ops serverless, and hybrid scale (Outbox → Kafka → BullMQ/SQS).</li>
  <li><strong>Wrap at the domain boundary, not the broker API:</strong> a thin <code>NotificationPort</code> lets you swap adapters cleanly without falling into a leaky "universal queue" trap.</li>
  <li><strong>Write a 1-page ADR with Revisit Triggers:</strong> next up, put all of Chapter 7's skills together in <a href="/courses/background-jobs/learn?lessonSlug=job-7-5-lab">Lab 7.5</a>, then move into Chapter 8 (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1 — Monitoring</a>) to operate your chosen queue cleanly in production.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ 5 — Official Documentation</span><span class="lc-sub">Full reference for BullMQ queues, workers, delays, priorities, rate limiters, flows, and Redis production settings (noeviction).</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">RabbitMQ — Official Documentation</span><span class="lc-sub">Reference for AMQP exchanges, quorum queues, prefetch, publisher confirms, and polyglot messaging patterns.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS — Official Developer Guide</span><span class="lc-sub">Official limits (15-min max delay, visibility timeout, retention), Standard vs FIFO trade-offs, DLQ redrive, and Lambda integration.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka — Official Documentation</span><span class="lc-sub">Authoritative guide to partitioned logs, consumer groups, KRaft, replication/ISR, retention, and event-streaming architecture.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.4 · Các hệ thống hàng đợi khác</span>
<h2>Chọn đúng hệ thống hàng đợi: bảng so sánh, cây quyết định và vì sao đồ án sinh viên chỉ cần BullMQ</h2>
<p class="lead">Qua Chương 1–6 và các bài <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">7.1 (RabbitMQ)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">7.2 (Amazon SQS)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">7.3 (Apache Kafka)</a>, bạn đã nắm trọn các mô hình nhắn tin lớn nhất trong ngành. Thế nhưng sai lầm tốn kém nhất của các đội backend không phải là chỉnh nhầm một tham số thử lại — mà là <strong>chọn sai công cụ cho giai đoạn hiện tại của dự án</strong> chỉ vì thấy công cụ kia nghe oai trên CV. Học xong bài này, bạn sẽ nắm chắc bảng so sánh 10 tiêu chí, cây quyết định 6 cổng, phép đo sức chứa thật chứng minh <strong>đồ án sinh viên và web một VPS thì BullMQ là dư dùng</strong>, mẫu thiết kế <strong>Port &amp; Adapter (Cổng &amp; Bộ chuyển đổi)</strong> giúp đổi công cụ sau này mà không đập lại code nghiệp vụ, cùng bộ lập luận thuyết phục cho buổi bảo vệ đồ án và phỏng vấn thực tập.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 (Chọn: Pub/Sub, Stream, list hay một broker thật)</a>: cách phân biệt các cấu trúc nhắn tin có sẵn ngay trong nội bộ Redis so với việc chuyển ra một broker độc lập. Bài này không lặp lại phép so sánh Pub/Sub vs List vs Stream của Redis — mà nâng lên <strong>tầm kiến trúc backend Node.js</strong>: đặt thẳng BullMQ 5, RabbitMQ, Amazon SQS, Apache Kafka và hàng đợi PostgreSQL lên cùng bàn cân 10 tiêu chí, đo sức chứa thật cho LabFlow, bọc lớp chuyển đổi để không bị khoá chặt công cụ, và viết Bản ghi quyết định kiến trúc (ADR).</p></div>

<h3>1. Bẫy "phát triển hướng CV" và liên tưởng chọn đội xe giao hàng</h3>
<p>Học kỳ nào cũng có nhóm đồ án 4 sinh viên làm một web đặt lịch gửi khoảng 30 email mỗi ngày nhưng lại mất trọn hai tuần vật lộn dựng cụm Kafka trên laptop — để rồi đến sát buổi bảo vệ thì Docker ăn sạch RAM, máy đơ cứng và không ai sửa kịp lỗi rebalance. Trong ngành phần mềm, lỗi này có hẳn tên gọi: <strong>Resume-Driven Development — RDD (phát triển hướng CV)</strong>: chọn hạ tầng cồng kềnh để ghi vào hồ sơ xin việc cho đẹp thay vì vì bài toán thật sự cần.</p>

<p>Kỹ sư nhiều kinh nghiệm chọn hàng đợi giống hệt cách một cửa hàng đang lớn chọn <strong>đội xe giao hàng theo quy mô thật</strong>: chọn đúng loại xe hợp tuyến đường, lượng đơn và ngân sách bảo trì của hôm nay, chứ không sao chép nguyên kho vận của một tập đoàn thương mại điện tử:</p>
<ul>
  <li><strong>Không dùng hàng đợi (Chạy đồng bộ ngay trong HTTP request):</strong> Chủ quán khoá quầy thu ngân rồi tự chạy đi giao từng đơn trong khi khách sau đứng chờ dài cổ ở quầy. Hợp lý nếu việc chỉ mất vài chục mili-giây nội bộ, nhưng thảm hoạ khi gọi gửi email hay xử lý ảnh.</li>
  <li><strong>Hàng đợi trên PostgreSQL / bảng Outbox (vd <code>FOR UPDATE SKIP LOCKED</code>, thư viện <code>pg-boss</code>):</strong> Ghi phiếu giao ngay vào cuốn sổ kế toán có sẵn của quán; lúc rảnh nhân viên lật sổ lấy đơn đi giao. Không phải mua thêm xe hay thuê bãi mới, rất gọn cho tải nhỏ, nhưng đơn nhiều quá sẽ làm nặng chính cuốn sổ kế toán gốc.</li>
  <li><strong>BullMQ trên Redis:</strong> Đội xe máy giao nội thành linh hoạt đậu ngay trong bãi xe (Redis) mà quán vốn đã thuê. Tài xế hẹn giờ giao chuẩn từng phút (<code>delay</code> nhắc lịch trước 24 giờ), huỷ gọn đơn khi khách đổi giờ theo mã phiếu (<code>jobId</code>), cho đơn gấp vượt lên trước (<code>priority</code>), và tự quay lại giao lùi dần nếu khách vắng nhà (exponential backoff) — tốn cực ít RAM và công chăm sóc.</li>
  <li><strong>RabbitMQ (AMQP):</strong> Trung tâm điều phối xe tải đa tuyến nơi nhiều xưởng nói các ngôn ngữ khác nhau (Node.js, Spring Boot/Java, Python) cùng đổ hàng lên băng chuyền phân loại theo mã tuyến (<code>direct</code>/<code>topic</code>/<code>fanout</code> exchange) và tài xế ký biên nhận giao hàng (<code>ack</code>/<code>nack</code>).</li>
  <li><strong>Amazon SQS / Cloud Queues (Hàng đợi trên mây):</strong> Thuê trọn gói hãng vận chuyển chuyên nghiệp. Bạn không sở hữu chiếc xe nào, không lo sửa xe hay trực bãi lúc 3 giờ sáng, đơn bùng gấp trăm lần vẫn chạy êm — nhưng trả tiền theo từng kiện và phải theo luật hãng (SQS chỉ hẹn giờ tối đa 15 phút, phải tự gia hạn thời gian ẩn tin, đi qua mạng HTTPS).</li>
  <li><strong>Apache Kafka:</strong> Tuyến đường sắt chở container kèm kho lưu hành trình nhiều ngày. Nhiều nhà máy độc lập (Email, Thống kê, Tìm kiếm, Kiểm toán) cùng đọc chung một đoàn tàu theo tốc độ riêng và tua lại lịch sử tuần trước bất cứ lúc nào — cực mạnh cho khu công nghiệp lớn, nhưng chẳng ai xây đường sắt chỉ để giao 50 ly trà sữa quanh khuôn viên trường đại học.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 0 · Bảng Postgres</span><span class="lz-v">Outbox / <code>FOR UPDATE SKIP LOCKED</code> (vd <code>pg-boss</code>). Không thêm bất kỳ dịch vụ hạ tầng nào ngoài PostgreSQL; hợp tải siêu thấp hoặc máy chỉ có đúng một CSDL.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 1 · BullMQ (Redis)</span><span class="lz-v">Điểm ngọt mặc định cho monolith Node.js/TypeScript, đồ án sinh viên (LabFlow) và web một VPS. Có sẵn delay tuỳ ý, huỷ theo ID, ưu tiên, luồng cha–con, giới hạn tốc độ và lịch định kỳ.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 · Cloud Queue (SQS)</span><span class="lz-v">Đội chạy Serverless (AWS Lambda / Cloudflare Workers) muốn 0 máy chủ broker phải canh. Tự co giãn, trả theo lượt gọi, nhưng hạn chế về hẹn giờ dài và huỷ từng tin lẻ.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 · RabbitMQ (AMQP)</span><span class="lz-v">Hệ thống đa ngôn ngữ (Node.js + Java/Spring Boot + Python) cần định tuyến phức tạp theo topic/fanout và hàng đợi bền vững mà không cần phát lại lịch sử.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 4 · Apache Kafka</span><span class="lz-v">Xương sống luồng sự kiện (event backbone) tốc độ cực cao cho nhiều nhóm tiêu thụ độc lập, lưu đĩa nhiều ngày, CDC (Change Data Capture — phát luồng thay đổi trực tiếp từ nhật ký CSDL) và phát lại (replay). Gánh nặng vận hành cao nhất.</span></div>
</div>

<h3>2. Bảng so sánh toàn diện: 5 lựa chọn qua 10 tiêu chí kỹ thuật</h3>
<p>Khi đồng đội hay người phỏng vấn hỏi "tại sao chọn A mà không chọn B?", đừng trả lời cảm tính kiểu "em thấy Kafka nhanh hơn". Hãy đặt thẳng 10 tiêu chí kỹ thuật lên bàn cân:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Hàng đợi Postgres<br />(<code>SKIP LOCKED</code>)</th>
      <th>BullMQ 5<br />(trên Redis)</th>
      <th>RabbitMQ<br />(AMQP 0-9-1)</th>
      <th>Amazon SQS<br />(Standard / FIFO)</th>
      <th>Apache Kafka<br />(Nhật ký KRaft)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Mô hình lõi</strong></td>
      <td>Các dòng SQL được worker quét/khoá trong transaction</td>
      <td>Hàng đợi công việc giàu tính năng qua script Lua Redis</td>
      <td>Broker thông minh: Exchange → Queue (đẩy + prefetch)</td>
      <td>Hàng đợi serverless kéo tin qua HTTPS</td>
      <td>Nhật ký phân tán chỉ ghi nối chia partition trên đĩa</td>
    </tr>
    <tr>
      <td><strong>Lưu trữ &amp; độ bền</strong></td>
      <td>Đĩa PostgreSQL + WAL (cùng giao dịch ACID với dữ liệu app)</td>
      <td>Ưu tiên RAM; mặc định chỉ snapshot RDB nên sập đột ngột có thể mất vài phút job. Cần bật AOF (<code>appendonly yes</code>, <code>appendfsync everysec</code> — mất tối đa ~1 giây) + <code>noeviction</code>, đặt Postgres Outbox làm nguồn sự thật</td>
      <td>RAM + phân trang đĩa; Quorum Queue (nhân bản Raft)</td>
      <td>AWS tự nhân bản nhiều vùng (Multi-AZ)</td>
      <td>Đoạn tệp tuần tự trên đĩa + nhân bản ISR (In-Sync Replicas) nhiều broker</td>
    </tr>
    <tr>
      <td><strong>Ngữ nghĩa giao nhận ở biên ngoài</strong></td>
      <td>Ít nhất một lần (at-least-once — cần idempotent)</td>
      <td>Ít nhất một lần (cần idempotent)</td>
      <td>Ít nhất một lần khi <code>noAck: false</code> (cần idempotent)</td>
      <td>Ít nhất một lần (FIFO chỉ chống gửi trùng 5 phút phía producer)</td>
      <td>Ít nhất một lần ngay khi chạm CSDL / API bên ngoài</td>
    </tr>
    <tr>
      <td><strong>Hẹn giờ dài &amp; huỷ theo ID</strong></td>
      <td>Dễ (cột <code>run_at</code> + câu lệnh <code>DELETE</code>)</td>
      <td>Rất mạnh (<code>delay</code>, <code>upsertJobScheduler</code>, <code>job.remove()</code>)</td>
      <td>Tự dựng (Wait-Queue TTL + DLX hoặc plugin); khó huỷ 1 tin lẻ</td>
      <td><code>DelaySeconds</code> tối đa 15 phút; không huỷ được theo ID nghiệp vụ</td>
      <td>Không có sẵn; phải dựng thêm bộ hẹn giờ / bảng CSDL ngoài</td>
    </tr>
    <tr>
      <td><strong>Retry, backoff &amp; DLQ</strong></td>
      <td>Tự cài trong SQL / thư viện (<code>pg-boss</code>)</td>
      <td>Có sẵn <code>attempts</code>, exponential backoff, tập <code>failed</code> / DLQ</td>
      <td>Wait-Queue TTL + DLX + bộ đếm <code>x-death</code> (tự thiết kế topology)</td>
      <td>Có sẵn <code>RedrivePolicy</code> DLQ; exponential backoff phải tự viết</td>
      <td>Không có backoff từng tin; phải dựng thêm Retry Topic + DLT</td>
    </tr>
    <tr>
      <td><strong>Định tuyến &amp; Fan-out nhiều nhóm</strong></td>
      <td>Cơ bản (điểm-tới-điểm)</td>
      <td>Điểm-tới-điểm (+ luồng cha–con <code>FlowProducer</code>)</td>
      <td>Xuất sắc (<code>direct</code>, <code>topic</code> ký tự đại diện, <code>fanout</code>, <code>headers</code>)</td>
      <td>Điểm-tới-điểm (ghép thêm SNS để fan-out)</td>
      <td>Xuất sắc (không giới hạn số consumer group đọc độc lập)</td>
    </tr>
    <tr>
      <td><strong>Phát lại lịch sử (Replay)</strong></td>
      <td>Chỉ được nếu giữ dòng cũ (gây phình bảng)</td>
      <td>Không phải kho lịch sử: mặc định job xong nằm trong RAM Redis nên thường phải đặt <code>removeOnComplete</code> để khỏi phình bộ nhớ, và không có consumer group độc lập đọc lại từ offset</td>
      <td>Không (hàng thường/quorum xoá khi <code>ack</code>; trừ khi dùng Stream)</td>
      <td>Không (xoá khi <code>DeleteMessage</code>; chỉ phát lại từ DLQ)</td>
      <td>Điểm mạnh nhất (tua về offset <code>0</code> trong thời hạn retention)</td>
    </tr>
    <tr>
      <td><strong>Đa ngôn ngữ (Node + Java + Python)</strong></td>
      <td>Trung bình (chung bảng SQL nhưng thư viện mỗi ngôn ngữ khác nhau)</td>
      <td>Yếu (gắn chặt giao thức Lua/Redis của Node.js; Python hạn chế)</td>
      <td>Mạnh (thư viện AMQP chuẩn ở mọi ngôn ngữ)</td>
      <td>Mạnh (AWS SDK chính thức ở mọi ngôn ngữ)</td>
      <td>Mạnh (giao thức chuẩn ở mọi ngôn ngữ)</td>
    </tr>
    <tr>
      <td><strong>Gánh nặng vận hành &amp; RAM</strong></td>
      <td>Thấp nhất (0 dịch vụ mới, chỉ canh tải DB/VACUUM)</td>
      <td>Thấp (dùng chung Redis có sẵn; tốn vài MB cho hàng đợi nhỏ)</td>
      <td>Trung bình (container Erlang VM, topology &amp; cảnh báo RAM)</td>
      <td>Vận hành tối thiểu (cloud lo; chỉ canh IAM &amp; phí request)</td>
      <td>Cao nhất (cụm 3+ broker trên prod, canh đĩa/ISR/Lag/Schema)</td>
    </tr>
    <tr>
      <td><strong>Tỏa sáng nhất khi</strong></td>
      <td>Công cụ nội bộ nhỏ, hệ thống cấm thêm Redis, bảng Outbox</td>
      <td>App Node.js/TS, đồ án sinh viên (LabFlow), web một VPS</td>
      <td>Microservice đa ngôn ngữ cần định tuyến linh hoạt &amp; hàng việc</td>
      <td>Hệ Serverless / AWS Lambda, tải bùng bất ngờ, không muốn canh server</td>
      <td>Luồng sự kiện lớn, CDC, nhiều đội đọc độc lập &amp; phát lại lịch sử</td>
    </tr>
  </tbody>
</table>

<p><em>Giải nghĩa nhanh các từ viết tắt trong bảng:</em> <strong>DLX</strong> (Dead-Letter Exchange) là exchange hứng tin RabbitMQ hết hạn/bị từ chối và đếm số vòng lặp qua header <code>x-death</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>). <strong>KRaft</strong> là chế độ đồng thuận Raft tích hợp sẵn trong Kafka thay cho ZooKeeper; <strong>ISR</strong> (In-Sync Replicas) là các bản sao partition đang đồng bộ kịp với broker chính; <strong>DLT</strong> (Dead-Letter Topic) là topic riêng chứa bản ghi hỏng sau khi hết lượt thử lại; còn <strong>Consumer Lag</strong> đo số bản ghi mà consumer group đang đọc chậm hơn đầu nhật ký mới nhất (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>). <strong>CDC</strong> (Change Data Capture) là kỹ thuật bắt trực tiếp thay đổi dòng từ nhật ký giao dịch CSDL.</p>

<p>Hãy để ý thật kỹ dòng thứ ba — điều khiến rất nhiều sinh viên bất ngờ: <strong>ngữ nghĩa giao nhận ở biên ngoài</strong>. Dù bạn chọn Postgres, BullMQ, RabbitMQ, SQS FIFO hay Kafka, ngay khoảnh khắc worker gửi email, trừ tiền hay gọi API bên thứ ba, hệ thống vẫn nằm trong thế giới <strong>giao ít nhất một lần (at-least-once)</strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Bài 3.1</a>). Đổi từ BullMQ sang Kafka hay SQS FIFO <em>không bao giờ</em> thay thế được việc viết worker chạy lại an toàn (idempotent — <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chỉ so sánh công cụ bằng "thông lượng tối đa (số tin/giây)" mà quên mô hình dữ liệu và công vận hành.</strong> Đọc các bài đo kiểu "Kafka nuốt hàng trăm nghìn tin/giây" rất dễ khiến bạn tưởng Kafka "xịn hơn" BullMQ hay RabbitMQ ở mọi mặt. Thực tế với phần lớn web nghiệp vụ, nút cổ chai đầu tiên không phải là thông lượng hàng đợi mà là <strong>độ khớp tính năng và chi phí vận hành</strong>. Nếu app đặt phòng cần "nhắc lịch trước 24 giờ, huỷ khi sinh viên đổi giờ, thử lại lỗi SMTP 503 có lùi dần mà không chặn người khác", nhật ký chỉ ghi nối của Kafka ép bạn tự xây cả trăm dòng code Retry Topic, bảng hẹn giờ và bảng huỷ — trong khi BullMQ giải quyết trọn gói cả ba trong mười dòng.</p></div>

<h3>3. Cây quyết định 6 cổng (và máy chấm điểm chạy thật)</h3>
<p>Thay vì đoán mò mỗi khi bắt đầu dự án mới, hãy đi lần lượt qua 6 cổng kiểm tra theo đúng thứ tự từ trên xuống. Cổng đầu tiên khớp với ràng buộc cứng của dự án sẽ chỉ thẳng công cụ phù hợp nhất:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cổng 1</span><span class="lz-t">Có thật sự cần hàng đợi không?</span><span class="lz-d">Nếu tác vụ chạy nội bộ dưới 50 ms trong một transaction CSDL và không gọi mạng ngoài, cứ chạy đồng bộ. Đừng tự rước độ phức tạp bất đồng bộ khi chưa cần.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 2</span><span class="lz-t">Cần replay nhiều ngày / ≥ 3 nhóm đọc?</span><span class="lz-d">Có từ 3 hệ thống độc lập trở lên (Tìm kiếm, Thống kê, Kiểm toán, Thanh toán) đọc chung dòng sự kiện lớn theo tốc độ riêng và cần tua lại lịch sử? Chọn <strong>Apache Kafka</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 3</span><span class="lz-t">Serverless &amp; không muốn nuôi server?</span><span class="lz-d">Backend chạy hoàn toàn trên AWS Lambda hoặc Cloudflare Workers, không có VPS/Redis sống 24/7 và không cần delay quá 15 phút? Chọn <strong>Amazon SQS</strong> (hoặc Cloudflare Queues).</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 4</span><span class="lz-t">Đa ngôn ngữ + định tuyến phức tạp?</span><span class="lz-d">Có dịch vụ Node.js, Spring Boot (Java), Python cùng chia hàng việc và cần định tuyến theo mẫu topic/fanout? Chọn <strong>RabbitMQ</strong> (<a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 5</span><span class="lz-t">Thuần Node.js/TS + tính năng job phong phú?</span><span class="lz-d">Đã có (hoặc dựng gọn được) Redis và cần hẹn giờ 24h, huỷ theo <code>jobId</code>, ưu tiên, rate limit (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">5.2</a>), luồng cha–con (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">5.1</a>)? Chọn <strong>BullMQ 5</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Cổng 6</span><span class="lz-t">0 hạ tầng mới, tải siêu thấp?</span><span class="lz-d">Chỉ được phép chạy đúng 1 PostgreSQL, vài trăm job/ngày, không muốn thêm cả Redis? Dùng <strong>bảng Outbox / hàng đợi Postgres (<code>SKIP LOCKED</code>)</strong> rồi nâng cấp sau.</span></div>
</div>

<p>Để thấy cây quyết định hoạt động minh bạch bằng con số, hãy chạy <strong>Demo 1</strong> (<code>chay/job-7-4-chon/01-may-cham-diem-chon-cong-cu.mjs</code>) — chương trình chấm điểm 5 hệ thống hàng đợi qua 6 kịch bản thực tế từ đồ án sinh viên SWP391, web một VPS 6 GB RAM kiểu <code>cuongthai.com</code>, dự án outsourcing đa ngôn ngữ, hệ thống Serverless AWS Lambda, nền tảng dữ liệu lớn cần replay 7 ngày, cho tới công cụ nội bộ chỉ có PostgreSQL:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Chạy trên máy bạn (Node 22+): node chay/job-7-4-chon/01-may-cham-diem-chon-cong-cu.mjs</span>
<span class="tok-comment">// Bản trích (đã rút gọn): giữ đủ toàn bộ luật chấm điểm bên dưới; lược bỏ mảng 6 kịch bản SCENARIOS và vòng in.</span>
const TOOLS = ['PostgresQueue', 'BullMQ', 'RabbitMQ', 'SQS', 'Kafka'];

function evaluateScenario(scenario) {
  const r = scenario.req;
  const scores = { PostgresQueue: 0, BullMQ: 0, RabbitMQ: 0, SQS: 0, Kafka: 0 };
  const notes = { PostgresQueue: [], BullMQ: [], RabbitMQ: [], SQS: [], Kafka: [] };

  <span class="tok-comment">// 1. Hệ sinh thái ngôn ngữ</span>
  if (r.nodeOnly) {
    scores.BullMQ += 3; scores.PostgresQueue += 2; scores.SQS += 1;
    notes.BullMQ.push('Thuan Node.js/TS (+3)');
    notes.PostgresQueue.push('Dung thang SQL/Prisma (+2)');
  }
  if (r.polyglot) {
    scores.BullMQ -= 6; scores.RabbitMQ += 4; scores.Kafka += 4; scores.SQS += 3;
    notes.BullMQ.push('Kho dung chung Java/Go (-6)');
    notes.RabbitMQ.push('Chuan AMQP da ngon ngu (+4)');
    notes.Kafka.push('Client chuan moi ngon ngu (+4)');
    notes.SQS.push('SDK cloud moi ngon ngu (+3)');
  }

  <span class="tok-comment">// 2. Hạ tầng sẵn có &amp; ngân sách RAM/vận hành</span>
  if (r.hasRedis) {
    scores.BullMQ += 3;
    notes.BullMQ.push('Tan dung ngay Redis san co (+3)');
  }
  if (r.zeroExtraInfra) {
    scores.PostgresQueue += 6; scores.BullMQ -= 2; scores.RabbitMQ -= 4; scores.Kafka -= 6;
    notes.PostgresQueue.push('0 ha tang moi, chi dung Postgres (+6)');
    notes.BullMQ.push('Phai dung them Redis (-2)');
  }
  if (r.tightRamVps) {
    scores.BullMQ += 2; scores.PostgresQueue += 2; scores.RabbitMQ -= 2; scores.Kafka -= 6;
    notes.PostgresQueue.push('Khong ton them RAM broker (+2)');
    notes.Kafka.push('Qua nang RAM/dia tren 1 VPS (-6)');
  }
  if (r.tinyOpsTeam) {
    scores.BullMQ += 2; scores.PostgresQueue += 2; scores.SQS += 2; scores.RabbitMQ -= 1; scores.Kafka -= 4;
    notes.SQS.push('Cloud quan ly broker (+2)');
    notes.Kafka.push('Ton cong van hanh cum (-4)');
  }

  <span class="tok-comment">// 3. Yêu cầu nghiệp vụ cốt lõi</span>
  if (r.needsLongDelayAndCancel) {
    scores.BullMQ += 4; scores.PostgresQueue += 3; scores.SQS -= 3; scores.Kafka -= 4; scores.RabbitMQ -= 1;
    notes.BullMQ.push('Co san delay 24h + huy theo jobId (+4)');
    notes.PostgresQueue.push('Luu cot run_at + DELETE theo id (+3)');
    notes.SQS.push('SQS delay toi da 15 phut, kho huy le (-3)');
    notes.Kafka.push('Khong co delay/huy tung job (-4)');
  }
  if (r.needsComplexRouting) {
    scores.RabbitMQ += 5; scores.BullMQ -= 1;
    notes.RabbitMQ.push('Topic/Direct/Fanout exchange manh (+5)');
  }
  if (r.needsReplayMultiConsumer) {
    scores.Kafka += 8; scores.BullMQ -= 4; scores.RabbitMQ -= 3; scores.SQS -= 4;
    notes.Kafka.push('Replay offset + nhieu consumer group doc lap (+8)');
    notes.BullMQ.push('Khong phai kho lich su/offset, job nam trong RAM Redis (-4)');
  }
  if (r.serverlessZeroOps) {
    scores.SQS += 6; scores.BullMQ -= 2; scores.RabbitMQ -= 3; scores.Kafka -= 3;
    notes.SQS.push('Tich hop thang Lambda, 0 server 24/7 (+6)');
  }

  return TOOLS.map((tool) =&gt; ({
    tool, score: scores[tool], reason: notes[tool].slice(0, 2).join('; ') || 'Trung tinh',
  })).sort((a, b) =&gt; b.score - a.score);
}</code></pre>

<div class="out">=== MAY CHAM DIEM CHON HE THONG HANG DOI (6 KICH BAN THUC TE) ===

1. Do an sinh vien SWP391 (LabFlow: Node.js + Prisma + Redis, nhac lich 24h, huy job)
  =&gt; KHUYEN DUNG: BullMQ (14 diem) | Ly do: Thuan Node.js/TS (+3); Tan dung ngay Redis san co (+3)
     Du bi      : PostgresQueue (9 diem) | Dung thang SQL/Prisma (+2); Khong ton them RAM broker (+2)
     Tranh chon : Kafka (-14 diem) | Qua nang RAM/dia tren 1 VPS (-6); Ton cong van hanh cum (-4)

2. Web ca nhan 1 VPS 6 GB RAM kieu cuongthai.com (da co Redis, tranh Cloudflare 524)
  =&gt; KHUYEN DUNG: BullMQ (14 diem) | Ly do: Thuan Node.js/TS (+3); Tan dung ngay Redis san co (+3)
     Du bi      : PostgresQueue (9 diem) | Dung thang SQL/Prisma (+2); Khong ton them RAM broker (+2)
     Tranh chon : Kafka (-14 diem) | Qua nang RAM/dia tren 1 VPS (-6); Ton cong van hanh cum (-4)

3. Du an cong ty da ngon ngu (Node.js + Spring Boot + Python, dinh tuyen theo topic)
  =&gt; KHUYEN DUNG: RabbitMQ (9 diem) | Ly do: Chuan AMQP da ngon ngu (+4); Topic/Direct/Fanout exchange manh (+5)
     Du bi      : Kafka (4 diem) | Client chuan moi ngon ngu (+4)
     Tranh chon : BullMQ (-7 diem) | Kho dung chung Java/Go (-6)

4. He thong Serverless tren AWS Lambda xu ly anh/PDF (khong muon nuoi server broker)
  =&gt; KHUYEN DUNG: SQS (9 diem) | Ly do: Cloud quan ly broker (+2); Tich hop thang Lambda, 0 server 24/7 (+6)
     Du bi      : PostgresQueue (4 diem) | Dung thang SQL/Prisma (+2)
     Tranh chon : Kafka (-7 diem) | Ton cong van hanh cum (-4)

5. Nen tang lon can 4 dich vu doc chung luong su kien + phat lai (replay) 7 ngay
  =&gt; KHUYEN DUNG: Kafka (12 diem) | Ly do: Client chuan moi ngon ngu (+4); Replay offset + nhieu consumer group doc lap (+8)
     Du bi      : RabbitMQ (1 diem) | Chuan AMQP da ngon ngu (+4)
     Tranh chon : BullMQ (-10 diem) | Kho dung chung Java/Go (-6); Khong phai kho lich su/offset, job nam trong RAM Redis (-4)

6. Cong cu noi bo tai thap (vai tram job/ngay), chi co dung 1 PostgreSQL, khong dung Redis
  =&gt; KHUYEN DUNG: PostgresQueue (15 diem) | Ly do: Dung thang SQL/Prisma (+2); 0 ha tang moi, chi dung Postgres (+6)
     Du bi      : BullMQ (9 diem) | Thuan Node.js/TS (+3); Phai dung them Redis (-2)
     Tranh chon : Kafka (-20 diem) | Qua nang RAM/dia tren 1 VPS (-6); Ton cong van hanh cum (-4)</div>

<p><em>(Đo trên máy soạn: macOS arm64, Node v26.8.1; quy tắc chấm điểm xác định nên máy bạn cho ra đúng từng điểm như trên. Lưu ý rằng các mức điểm trong bảng trên do tác giả tự đặt để làm mô hình đồ chơi minh hoạ trực quan các đánh đổi, không phải phép đo định lượng khách quan.)</em> Hãy nhìn bức tranh rõ ràng từ 6 kịch bản: <strong>không có công cụ nào thắng ở mọi bài toán</strong>. BullMQ đứng đầu tuyệt đối ở Kịch bản 1 và 2, nhưng lập tức rơi xuống cuối bảng ở Kịch bản 3 (đa ngôn ngữ Java + Node) và Kịch bản 5 (replay 7 ngày cho 4 dịch vụ), còn Kafka đội sổ ở đồ án sinh viên và web một VPS.</p>

<h3>4. Vì sao đồ án sinh viên (SWP391, LabFlow) và dự án 1 VPS thì BullMQ là đủ — và thừa sức ghi điểm</h3>
<p>Nhiều bạn sinh viên hay lo: <em>"Em làm đồ án SWP391 hay đi phỏng vấn OJT mà chỉ dùng BullMQ, hội đồng hay anh phỏng vấn có chê là 'đồ chơi' so với Kafka không?"</em> Câu trả lời ngắn gọn là <strong>KHÔNG</strong> — miễn bạn chứng minh được bằng hai bằng chứng thuyết phục: <strong>phép tính ước lượng tải (back-of-the-envelope)</strong> và <strong>phép đo thật trên BullMQ 5.81.6 + Redis 8.2.2</strong>.</p>

<p><strong>Phép tính ước lượng tải (nêu rõ giả định để bạn tự tính lại cho đề tài của mình):</strong></p>
<ul>
  <li>Giả sử đồ án <strong>LabFlow</strong> ở FPTU có 500 sinh viên hoạt động. Sáng mở cổng đăng ký phòng lab cao điểm nhất, cả 500 bạn đặt 4 ca trong vòng 1 tiếng = <code>2.000 lượt đặt / 3.600 giây ≈ 0,56 lượt/giây</code>.</li>
  <li>Kể cả trong tình huống cực đoan nhất khi toàn bộ 2.000 lượt đặt dồn sạch vào <em>cùng một phút</em> (gấp khoảng 60 lần trung bình theo giờ), đỉnh tải là <code>2.000 / 60 ≈ 33 lượt đặt/giây</code>.</li>
  <li>Mỗi lượt đặt đẻ ra 3 job nền (email xác nhận, nhắc lịch trước 24 giờ, nén ảnh minh chứng) ⇒ đỉnh tải cực đoan khoảng <code>33 × 3 ≈</code> <strong>100 job/giây</strong>.</li>
</ul>

<p>Giờ hãy đo xem <strong>một worker BullMQ 5 duy nhất trên một Redis cục bộ</strong> (đặt trần <code>64mb</code> RAM cùng <code>maxmemory-policy noeviction</code>) chạy thật ra bao nhiêu trong <strong>Demo 2</strong> — đồng thời kiểm luôn 3 năng lực cốt lõi của LabFlow: huỷ nhắc lịch theo <code>jobId</code>, ưu tiên VIP vượt hàng, và retry lùi dần không chặn job khác. Để tự chạy trên máy bạn, mở một cửa sổ terminal bật Redis bằng lệnh <code>redis-server --port 6379 --maxmemory 64mb --maxmemory-policy noeviction</code>, lưu đoạn mã dưới đây (bản rút gọn nhẹ, chỉ bỏ phần hẹn giờ an toàn và <code>try/finally close()</code>) thành <code>demo2-bullmq-capacity.mjs</code> rồi chạy <code>node demo2-bullmq-capacity.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Terminal 1: redis-server --port 6379 --maxmemory 64mb --maxmemory-policy noeviction</span>
<span class="tok-comment">// Terminal 2 (Node 22+, sau khi npm i bullmq ioredis): node demo2-bullmq-capacity.mjs</span>
<span class="tok-comment">// Bản rút gọn nhẹ: lược bỏ safetyTimer và try/finally close() để gọn mắt.</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';

const connection = { host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null };
const inspectRedis = new Redis({ host: '127.0.0.1', port: 6379 });
const burstQueue = new Queue('labflow-74-burst', { connection });
const featQueue = new Queue('labflow-74-features', { connection });

<span class="tok-comment">// Phần A: đẩy 200 job một lượt, chỉ giữ 20 job hoàn tất gần nhất để tiết kiệm RAM</span>
const totalJobs = 200;
let processed = 0;
let resolveAllDone;
const allDone = new Promise((res) =&gt; { resolveAllDone = res; });

const t0 = performance.now();
const burstWorker = new Worker(
  'labflow-74-burst',
  async (job) =&gt; {
    if (job.data.kind === 'resize') await new Promise((res) =&gt; setTimeout(res, 2));
    if (++processed === totalJobs) resolveAllDone();
    return { ok: true, id: job.data.bookingId };
  },
  { connection, concurrency: 10 },
);
await burstWorker.waitUntilReady();

const bulk = Array.from({ length: totalJobs }, (_, i) =&gt; ({
  name: i % 3 === 0 ? 'resize-proof' : 'send-confirm-email',
  data: { bookingId: &#96;BK-&#36;{7400 + i}&#96;, kind: i % 3 === 0 ? 'resize' : 'email' },
  opts: { removeOnComplete: { count: 20 }, removeOnFail: { count: 20 } },
}));
await burstQueue.addBulk(bulk);
await allDone;
<span class="tok-comment">// ... in elapsedMs, throughput, inspectRedis.info('memory'), burstQueue.getJobCounts()</span>

<span class="tok-comment">// Phần B: hẹn lịch nhắc và huỷ sạch bằng jobId khi sinh viên đổi giờ</span>
await featQueue.add('booking-reminder', { bookingId: 'BK-8801', room: 'LAB-204' },
  { jobId: 'remind-BK-8801', delay: 5000, removeOnComplete: true });
const foundJob = await featQueue.getJob('remind-BK-8801');
await foundJob.remove();

<span class="tok-comment">// Phần C: FLAKY &amp; NORM cùng priority=10 (FLAKY vào trước); VIP priority=1 thêm sau cùng</span>
await featQueue.add('send-email', { bookingId: 'BK-FLAKY-2' },
  { priority: 10, attempts: 3, backoff: { type: 'exponential', delay: 80 }, removeOnComplete: true });
await featQueue.add('send-email', { bookingId: 'BK-NORM-1' }, { priority: 10, removeOnComplete: true });
await featQueue.add('send-email', { bookingId: 'BK-VIP-3' }, { priority: 1, removeOnComplete: true });

let transientFailedOnce = false;
const featWorker = new Worker(
  'labflow-74-features',
  async (job) =&gt; {
    if (job.data.bookingId === 'BK-FLAKY-2' &amp;&amp; !transientFailedOnce) {
      transientFailedOnce = true;
      throw new Error('SMTP 503 temporary'); <span class="tok-comment">// chuyển sang delayed; NORM-1 chạy kế tiếp</span>
    }
  },
  { connection, concurrency: 1 },
);</code></pre>

<div class="out">=== PHAN A: Do suc chua 200 job LabFlow (concurrency=10, noeviction) ===
Da xu ly     : 200/200 job trong 34 ms (~5882 jobs/s)
RAM Redis    : truoc=905.53K -&gt; sau=1.95M (giu lai 20 job gan nhat)
Trang thai   : waiting=0 active=0 completed=20 failed=0

=== PHAN B: Hen gio nhac lich &amp; huy job le bang jobId ===
Sau khi hen lich 5000ms : delayed=1 (jobId=remind-BK-8801)
Sau khi sinh vien huy   : delayed=0 (da go sach khoi Redis)

=== PHAN C: Priority VIP + exponential backoff khong chan dau hang ===
+004ms DONE  BK-VIP-3 (priority=1, lan=1)
+004ms FAIL  BK-FLAKY-2 (priority=10, lan=1) -&gt; backoff exponential (delay goc 80ms)
+005ms DONE  BK-NORM-1 (priority=10, lan=1)
+115ms DONE  BK-FLAKY-2 (priority=10, lan=2)
Chinh sach bo nho Redis : maxmemory-policy=noeviction</div>

<p><em>(Đo một lần chạy thật trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — thời gian mili-giây trên máy bạn sẽ chênh nhẹ theo CPU/lịch hệ điều hành, nhưng bậc độ lớn, thứ tự ưu tiên và mức RAM thì giữ nguyên.)</em> Hãy đọc bốn con số biết nói đó:</p>
<ol>
  <li><strong>Dư sức tải hơn 50 lần:</strong> Một worker BullMQ nuốt gọn 200 job chỉ trong <strong>34 ms (~5.882 job/giây)</strong> — gấp gần <strong>59 lần</strong> đỉnh tải cực đoan 100 job/giây của LabFlow! (Trong thực tế, nút cổ chai sẽ nằm ở máy chủ SMTP hay CPU nén ảnh chứ không nằm ở BullMQ.)</li>
  <li><strong>Cực nhẹ RAM:</strong> Với <code>removeOnComplete: { count: 20 }</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Bài 1.4</a>), toàn bộ Redis chỉ chiếm tổng cộng <strong>1,95 MB</strong> RAM.</li>
  <li><strong>Huỷ nhắc lịch đúng 1 job trong 2 dòng:</strong> <code>getJob('remind-BK-8801')</code> → <code>remove()</code> gỡ sạch khỏi tập <code>delayed</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a>). Làm điều tương tự trên SQS (trần delay 15 phút) hay Kafka (không xoá từng bản ghi) phức tạp hơn gấp bội!</li>
  <li><strong>Ưu tiên VIP + không chặn đầu hàng:</strong> <code>BK-VIP-3</code> (<code>priority: 1</code>, thêm vào sau cùng) vượt lên xong đầu tiên ở <code>+004ms</code>. Giữa hai job thường có <em>cùng</em> <code>priority: 10</code>, <code>BK-FLAKY-2</code> được xếp trước <code>BK-NORM-1</code>, gặp lỗi SMTP ở <code>+004ms</code> rồi chuyển sang tập <code>delayed</code> — nhờ vậy worker đơn (<code>concurrency: 1</code>) lập tức nhặt <code>BK-NORM-1</code> và hoàn tất chỉ 1 ms sau ở <code>+005ms</code> mà không hề bị chặn sau job lỗi. Cuối cùng <code>BK-FLAKY-2</code> thử lại thành công ở <code>+115ms</code> (cách lúc lỗi khoảng 111 ms): BullMQ tính exponential backoff theo công thức <code>2^(n - 1) × delay</code> (ở lần thử lại 1 là <code>2^0 × 80 ms = 80 ms</code> chờ tối thiểu), cộng thêm thời gian worker đánh thức và lấy lại job từ tập <code>delayed</code> (~31 ms trong lần đo này).</li>
</ol>

<p>Thứ thật sự giúp bạn đạt điểm tối đa khi bảo vệ SWP391 hay ghi điểm tuyệt đối trước anh phỏng vấn FPT Software <em>không phải</em> là dựng một cụm Kafka chắp vá — mà là <strong>làm BullMQ chuẩn chỉ như hệ thống đi làm</strong>: payload mỏng chỉ gửi ID (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">1.3</a>), exponential backoff + DLQ (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">2.2</a>), ràng buộc idempotent trong CSDL (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2</a>), transactional outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2</a>), và giám sát + tắt êm trong Docker Compose (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">8.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">8.2</a>).</p>

<div class="note-ct"><strong>Đối chiếu thực tế trên <code>cuongthai.com</code>:</strong> Trang web đang chạy Next.js + Express/TypeScript + PostgreSQL/Prisma + Redis trong Docker Compose trên <strong>đúng một VPS 6 GB RAM</strong> phía sau Cloudflare (cắt mọi HTTP request quá ~100–125 giây với lỗi 524). Chính VPS này từng bị hệ điều hành giết tiến trình hết RAM (<code>Exited 137</code>) khi build song song và từng cạn đĩa còn 1,8 GB ngày <code>18/08/2026</code>. Vì Redis <em>đã chạy sẵn</em> trên VPS đó, dùng BullMQ chỉ tốn thêm vài MB RAM mà giải quyết gọn lỗi 524, gửi email nền và chạy lịch bảo trì. Cố nhét thêm RabbitMQ hay cụm Kafka vào đúng chiếc VPS 6 GB đó chỉ tự rước nguy cơ sập OOM mà không đổi được lợi ích gì cho người dùng — và hãy nhớ hai sự cố tự động hoá thật của <code>cuongthai.com</code> (dựng trùng bản phát hành desktop ngày <code>19–20/08/2026</code> và lộ khoá prod từ máy dev ngày <code>10/10/2026</code> tạo 98 tệp rác R2 + gửi email thật tới địa chỉ giả) đều xuất phát từ thiếu khoá chống trùng và thiếu hộp cát môi trường, hoàn toàn không phải vì Redis yếu!</div>

<h3>5. Khi nào BullMQ KHÔNG còn đủ — và cách bọc lớp Port &amp; Adapter để đổi công cụ không đau</h3>
<p>Chọn BullMQ hôm nay không có nghĩa là tự trói mình mãi mãi. Một kỹ sư backend vững luôn nắm rõ <strong>5 ngưỡng giới hạn thật sự</strong> của BullMQ để biết chính xác lúc nào cần chuyển hoặc ghép thêm công cụ thứ hai:</p>
<ol>
  <li><strong>Hệ thống trở nên đa ngôn ngữ (Polyglot):</strong> Công ty thêm microservice thanh toán bằng Spring Boot (Java) hoặc dịch vụ AI bằng Python cần trực tiếp gửi/nhận chung hàng đợi. Cấu trúc khoá Lua nội bộ của BullMQ sinh ra cho Node.js — lúc này cần đưa giao tiếp liên dịch vụ sang <strong>RabbitMQ</strong>, <strong>SQS</strong> hoặc <strong>Kafka</strong>.</li>
  <li><strong>Dữ liệu cần lưu nhiều ngày vượt quá RAM hoặc cần phát lại (Replay):</strong> Bạn muốn lưu 7–30 ngày hàng triệu sự kiện gốc để dịch vụ phân tích/tìm kiếm mới đọc lại từ offset <code>0</code> — đó là việc của đĩa tuần tự <strong>Kafka</strong>, không phải RAM Redis.</li>
  <li><strong>Nhiều đội độc lập cùng đọc một sự kiện (Fan-out ≥ 3 consumer group):</strong> Một sự kiện <code>booking.created</code> phải chảy độc lập tới Email, Thanh toán, Kho dữ liệu và Kiểm toán mà không phải nhân bản job thủ công trong Redis.</li>
  <li><strong>Kiến trúc Serverless không nuôi server 24/7:</strong> Toàn bộ hệ thống chuyển lên AWS Lambda hoặc Cloudflare Workers, không muốn duy trì máy chủ Redis chạy suốt ngày đêm → chuyển sang <strong>SQS</strong> / <strong>Cloudflare Queues</strong>.</li>
  <li><strong>Kiến trúc lai (Hybrid Architecture) ở công ty lớn:</strong> Các công ty lớn hiếm khi ép "một công cụ làm hết mọi việc". Mô hình production kinh điển là <strong>PostgreSQL Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>) → Kafka (xương sống sự kiện toàn công ty) → BullMQ hoặc SQS (hàng đợi tác vụ nội bộ từng dịch vụ có hẹn giờ, rate limit và retry riêng)</strong>.</li>
</ol>

<p>Làm sao để hôm nay code nhanh bằng BullMQ nhưng năm sau nếu công ty đổi sang công cụ khác thì không phải đập đi viết lại 40 controller Express? Bí quyết là mẫu <strong>Port &amp; Adapter (Cổng &amp; Bộ chuyển đổi — Kiến trúc lục giác)</strong>: lớp nghiệp vụ (<code>BookingService</code>) chỉ gọi một giao diện nghiệp vụ mỏng (<code>NotificationPort</code>), <em>tuyệt đối không</em> <code>import</code> trực tiếp <code>bullmq</code>, <code>amqplib</code> hay <code>@aws-sdk/client-sqs</code>.</p>

<p>Hãy kiểm chứng ngay trong <strong>Demo 3</strong>: <em>cùng một</em> lớp <code>BookingService</code> không sửa bất kỳ dòng nào chạy trơn tru trên <strong>2 adapter thật khác nhau hoàn toàn</strong> — lần 1 qua <code>BullMQNotificationAdapter</code> (BullMQ 5.81.6 + Redis cục bộ), lần 2 qua <code>SqliteOutboxNotificationAdapter</code> (<code>node:sqlite</code> <code>DatabaseSync</code> không cần Redis). Bật Redis bằng <code>redis-server --port 6379 --maxmemory 64mb --maxmemory-policy noeviction</code>, lưu đoạn mã tự chạy dưới đây thành <code>demo3-port-adapter.mjs</code> rồi chạy <code>node demo3-port-adapter.mjs</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Terminal 1: redis-server --port 6379 --maxmemory 64mb --maxmemory-policy noeviction</span>
<span class="tok-comment">// Terminal 2 (Node 22.13+, sau khi npm i bullmq): node demo3-port-adapter.mjs</span>
<span class="tok-comment">// Bản rút gọn nhẹ: thu gọn câu CREATE TABLE và nhánh in log chi tiết; đủ toàn bộ luồng chạy thật.</span>
import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker } from 'bullmq';

const QUEUE_NAME = 'labflow-74-adapter';
const connection = { host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null };

class BookingService {
  constructor(notificationPort) {
    this.port = notificationPort; <span class="tok-comment">// KHÔNG import bullmq, sqlite hay aws-sdk!</span>
  }
  async createBooking(bookingId, studentEmail) {
    await this.port.enqueueConfirmEmail(bookingId, studentEmail);
    await this.port.scheduleReminder(bookingId, studentEmail, 3000);
  }
  async cancelBooking(bookingId) {
    return this.port.cancelReminder(bookingId);
  }
}

<span class="tok-comment">// Adapter 1: BullMQ trên Redis (127.0.0.1:6379)</span>
class BullMQNotificationAdapter {
  constructor(conn) {
    this.queue = new Queue(QUEUE_NAME, { connection: conn });
    this.sent = [];
    this.worker = new Worker(
      QUEUE_NAME,
      async (job) =&gt; { this.sent.push(&#96;&#36;{job.name}:&#36;{job.data.bookingId}-&gt;&#36;{job.data.studentEmail}&#96;); },
      { connection: conn, concurrency: 2 },
    );
  }
  async enqueueConfirmEmail(bookingId, studentEmail) {
    await this.queue.add('confirm-email', { bookingId, studentEmail },
      { jobId: &#96;confirm-&#36;{bookingId}&#96;, removeOnComplete: true });
  }
  async scheduleReminder(bookingId, studentEmail, delayMs) {
    await this.queue.add('remind-24h', { bookingId, studentEmail },
      { jobId: &#96;remind-&#36;{bookingId}&#96;, delay: delayMs, removeOnComplete: true });
  }
  async cancelReminder(bookingId) {
    const job = await this.queue.getJob(&#96;remind-&#36;{bookingId}&#96;);
    if (!job) return false;
    await job.remove();
    return true;
  }
  async waitSentCount(target) {
    const deadline = Date.now() + 3000;
    while (this.sent.length &lt; target &amp;&amp; Date.now() &lt; deadline) {
      await new Promise((res) =&gt; setTimeout(res, 20));
    }
  }
  async stats() {
    const counts = await this.queue.getJobCounts('waiting', 'delayed');
    return { sent: [...this.sent], pendingDelayed: counts.delayed };
  }
  async close() { await this.worker.close(); await this.queue.close(); }
}

<span class="tok-comment">// Adapter 2: Bảng Outbox trong SQLite (không cần Redis)</span>
class SqliteOutboxNotificationAdapter {
  constructor() {
    this.db = new DatabaseSync(':memory:');
    this.db.exec("CREATE TABLE job_outbox (job_id TEXT PRIMARY KEY, name TEXT, payload TEXT, run_at INTEGER, status TEXT DEFAULT 'pending')");
    this.sent = [];
  }
  async enqueueConfirmEmail(bookingId, studentEmail) {
    this.db.prepare('INSERT OR IGNORE INTO job_outbox (job_id, name, payload, run_at) VALUES (?, ?, ?, ?)')
      .run(&#96;confirm-&#36;{bookingId}&#96;, 'confirm-email', JSON.stringify({ bookingId, studentEmail }), Date.now());
  }
  async scheduleReminder(bookingId, studentEmail, delayMs) {
    this.db.prepare('INSERT OR IGNORE INTO job_outbox (job_id, name, payload, run_at) VALUES (?, ?, ?, ?)')
      .run(&#96;remind-&#36;{bookingId}&#96;, 'remind-24h', JSON.stringify({ bookingId, studentEmail }), Date.now() + delayMs);
  }
  async cancelReminder(bookingId) {
    const info = this.db.prepare("DELETE FROM job_outbox WHERE job_id = ? AND status = 'pending'").run(&#96;remind-&#36;{bookingId}&#96;);
    return info.changes &gt; 0;
  }
  drainDueJobs() {
    const rows = this.db.prepare("SELECT job_id, name, payload FROM job_outbox WHERE status = 'pending' AND run_at &lt;= ?").all(Date.now());
    const markDone = this.db.prepare("UPDATE job_outbox SET status = 'done' WHERE job_id = ?");
    for (const row of rows) {
      const p = JSON.parse(row.payload);
      this.sent.push(&#96;&#36;{row.name}:&#36;{p.bookingId}-&gt;&#36;{p.studentEmail}&#96;);
      markDone.run(row.job_id);
    }
  }
  stats() {
    const pending = this.db.prepare("SELECT COUNT(*) AS c FROM job_outbox WHERE status = 'pending'").get().c;
    return { sent: [...this.sent], pendingDelayed: pending };
  }
}

<span class="tok-comment">// Chạy đúng cùng một BookingService trên cả hai adapter</span>
const bullAdapter = new BullMQNotificationAdapter(connection);
const sqliteAdapter = new SqliteOutboxNotificationAdapter();
await bullAdapter.worker.waitUntilReady();

const serviceA = new BookingService(bullAdapter);
await serviceA.createBooking('BK-9101', 'cuong@fpt.edu.vn');
const cancelledA = await serviceA.cancelBooking('BK-9101');
await bullAdapter.waitSentCount(1);
const statsA = await bullAdapter.stats();

const serviceB = new BookingService(sqliteAdapter);
await serviceB.createBooking('BK-9101', 'cuong@fpt.edu.vn');
const cancelledB = await serviceB.cancelBooking('BK-9101');
sqliteAdapter.drainDueJobs();
const statsB = sqliteAdapter.stats();
console.log('Identical:', JSON.stringify(statsA) === JSON.stringify(statsB) &amp;&amp; cancelledA === cancelledB);
await bullAdapter.close(); sqliteAdapter.db.close();</code></pre>

<div class="out">=== CHAY CUNG 1 BOOKING SERVICE TREN 2 ADAPTER KHAC NHAU ===
[Adapter 1: BullMQ/Redis] da gui=confirm-email:BK-9101-&gt;cuong@fpt.edu.vn | huy nhac lich=true | delayed con lai=0
[Adapter 2: SQLiteOutbox] da gui=confirm-email:BK-9101-&gt;cuong@fpt.edu.vn | huy nhac lich=true | delayed con lai=0
Ket qua nghiep vu hai adapter giong het nhau: true</div>

<p><em>(Đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6.)</em> Nếu sau này dự án lên AWS Serverless, bạn chỉ viết thêm một adapter mới khớp đúng <code>NotificationPort</code> mà không đụng tới <code>BookingService</code> (đoạn mã TypeScript dưới đây chỉ minh hoạ — không chạy trong bài vì cần gói <code>@aws-sdk/client-sqs</code> và tài khoản AWS; hành vi tráo adapter tương đương đã chạy thật ở Demo 3 phía trên):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Mã TypeScript minh hoạ — cần @aws-sdk/client-sqs &amp; khoá AWS (không chạy trong bài)</span>
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';

export interface NotificationPort {
  enqueueConfirmEmail(bookingId: string, studentEmail: string): Promise&lt;void&gt;;
  scheduleReminder(bookingId: string, studentEmail: string, delayMs: number): Promise&lt;void&gt;;
  cancelReminder(bookingId: string): Promise&lt;boolean&gt;;
}

export class SqsNotificationAdapter implements NotificationPort {
  private readonly sqs: SQSClient;
  private readonly queueUrl: string;
  constructor(sqs: SQSClient, queueUrl: string) {
    this.sqs = sqs;
    this.queueUrl = queueUrl;
  }

  async enqueueConfirmEmail(bookingId: string, studentEmail: string): Promise&lt;void&gt; {
    await this.sqs.send(new SendMessageCommand({
      QueueUrl: this.queueUrl,
      MessageBody: JSON.stringify({ type: 'confirm-email', bookingId, studentEmail }),
    }));
  }

  async scheduleReminder(bookingId: string, studentEmail: string, delayMs: number): Promise&lt;void&gt; {
    if (delayMs &gt; 900_000) {
      <span class="tok-comment">// Trung thực về giới hạn: SQS delay tối đa 15 phút -&gt; giao lịch dài cho EventBridge Scheduler / DB</span>
      throw new Error('SQS DelaySeconds cannot exceed 900s; delegate long reminders to Scheduler/DB');
    }
    await this.sqs.send(new SendMessageCommand({
      QueueUrl: this.queueUrl,
      MessageBody: JSON.stringify({ type: 'remind', bookingId, studentEmail }),
      DelaySeconds: Math.ceil(delayMs / 1000),
    }));
  }

  async cancelReminder(_bookingId: string): Promise&lt;boolean&gt; {
    <span class="tok-comment">// SQS không xoá được một tin lẻ theo ID nghiệp vụ -&gt; kiểm lại trạng thái đặt lịch khi worker chạy</span>
    return false;
  }
}</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Trừu tượng hoá rò rỉ (Leaky Abstraction: cố bọc "siêu hàng đợi vạn năng").</strong> Hãy để ý cách <code>SqsNotificationAdapter</code> ở trên phải nói thẳng sự thật về <code>delayMs &gt; 900_000</code> và <code>cancelReminder</code>! Một lỗi thiết kế kinh điển là cố viết một lớp <code>UniversalQueue</code> giả vờ rằng Kafka, SQS, RabbitMQ và BullMQ có chung y hệt các phép toán (<code>delay</code>, <code>priority</code>, <code>cancelById</code>, <code>replay</code>). Thực tế <em>không phải vậy</em>. Hãy trừu tượng hoá ở <strong>ranh giới nghiệp vụ</strong> (<code>NotificationPort</code>) chứ không phải ở tầng API broker — và luôn đối diện thẳng với sự khác biệt về lịch hẹn hay huỷ job khi chuyển sang SQS hay Kafka.</p></div>

<h3>6. Tình huống "Nếu… thì sao?", góc nhìn kẻ xấu và bài học từ sự cố thật</h3>
<p>Trước khi chốt lựa chọn cho dự án, hãy kiểm thử quyết định của bạn qua 4 tình huống "nếu… thì sao?" cực kỳ hay gặp:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu nhóm đồ án 4 sinh viên chọn Kafka "cho đẹp CV" rồi gặp lỗi rebalance 12 tiếng trước giờ bảo vệ?</div><div class="lz-nsub">Cả nhóm không ai quen đọc <code>URP &gt; 0</code> (Under-Replicated Partitions — số partition đang thiếu bản sao đồng bộ), KRaft quorum (bộ điều phối siêu dữ liệu bằng thuật toán Raft của Kafka) hay consumer lag (số bản ghi consumer group đang đọc chậm hơn đầu nhật ký mới nhất; xem <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>) dưới áp lực thời gian. Bản demo đứng hình còn hội đồng đặt câu hỏi "tại sao 50 lượt đặt phòng test lại cần Kafka?" — mất điểm cả độ ổn định lẫn tư duy thiết kế.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu chọn BullMQ nhưng để quên Redis ở <code>allkeys-lru</code> hoặc chỉ dùng RDB mặc định rồi Redis sập đột ngột?</div><div class="lz-nsub">Ở chế độ <code>allkeys-lru</code>, Redis coi khoá siêu dữ liệu job như cache dùng một lần và âm thầm đá bay các job đang chờ/hẹn giờ khi RAM đầy. Nguy hiểm không kém, Redis mặc định chỉ chụp snapshot RDB theo chu kỳ — nếu Redis sập hoặc khởi động lại đột ngột, bạn có thể mất các job trong vài phút gần nhất, kể cả lịch nhắc 24 giờ. Luôn ép <code>maxmemory-policy noeviction</code>, bật bền vững AOF (<code>appendonly yes</code> với <code>appendfsync everysec</code>, chấp nhận cái giá mất tối đa khoảng 1 giây dữ liệu khi mất điện đột ngột), đặt PostgreSQL Outbox làm nguồn sự thật để dựng lại job, và tách riêng Redis cache với Redis hàng đợi khi tải tăng (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu chỉ dùng mỗi Amazon SQS cho tính năng nhắc lịch trước 24 giờ?</div><div class="lz-nsub"><code>DelaySeconds</code> của SQS bị chặn cứng ở 900 giây (15 phút — <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Bài 7.2</a>). Cố đẩy lại tin nhắn 96 vòng vừa tốn phí vừa khó huỷ khi đổi lịch. Hãy ghép SQS với <strong>AWS EventBridge Scheduler</strong> (dịch vụ hẹn giờ một lần/định kỳ do AWS quản lý, tới đúng thời điểm sẽ kích hoạt SQS hoặc Lambda) hoặc bảng <code>reminders</code> trong PostgreSQL có cron quét nhẹ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu hôm nay chọn BullMQ rồi năm sau công ty thêm dịch vụ Spring Boot cần nhận sự kiện đặt phòng?</div><div class="lz-nsub">Bạn <em>không cần</em> vứt bỏ BullMQ! Cứ giữ BullMQ cho việc nội bộ Node.js (gửi email, nén ảnh) và dùng Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>) đẩy sự kiện liên dịch vụ sang RabbitMQ hoặc Kafka.</div></div></div>
</div>

<p><strong>Ba bài học rút ra từ sự cố và tài liệu kỹ thuật thật:</strong></p>
<ul>
  <li><strong>Sao lưu và cảnh báo chưa từng được thử khôi phục thì coi như không có (GitLab.com, 31/01/2017):</strong> Theo <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">báo cáo postmortem chính thức ngày 10/02/2017 của GitLab.com</a>, sự cố bắt nguồn từ thao tác xoá nhầm dữ liệu trên máy chủ CSDL chính, rồi đội vận hành mới phát hiện nhiều lớp sao lưu đều đã hỏng âm thầm — tác vụ <code>pg_dump</code> thất bại do lệch phiên bản PostgreSQL còn email cảnh báo bị DMARC từ chối. Dù chọn hàng đợi và CSDL nào (áp dụng thẳng cho PostgreSQL Outbox và Redis AOF của LabFlow), hãy định kỳ diễn tập khôi phục và test xem cảnh báo lỗi có thật sự tới tay người trực hay không.</li>
  <li><strong>Không broker nào miễn nhiễm giúp bạn khỏi trùng tác động ngoài (Stripe Engineering, 2017):</strong> <a href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">Bài viết chính thức về Idempotency của Stripe</a> chỉ rõ thử lại qua mạng là bản chất không tránh khỏi. Thời gian đầu tư vào khoá idempotency và ràng buộc <code>UNIQUE</code> trong CSDL mang lại giá trị bảo vệ cao hơn nhiều so với việc đổi sang broker "enterprise" với hy vọng có "đúng một lần" kỳ diệu.</li>
  <li><strong>Kỷ luật thiết kế luồng thắng trào lưu công nghệ (<code>cuongthai.com</code>, 19–20/08/2026 &amp; 10/10/2026):</strong> Ngày <code>19–20/08/2026</code>, tuỳ chọn <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng nên tạo ra 11 lần tăng số phiên bản trong 4,5 giờ và một phiên bản bị dựng hai lượt chồng nhau; ngày <code>10/10/2026</code>, máy dev trỏ nhầm khoá production tạo 98 tệp rác trên R2 và gửi email thật ra ngoài. Cả hai lỗi đều được giải quyết bằng chốt chặn nghiệp vụ và hộp cát môi trường, không phải bằng cách đổi động cơ hàng đợi.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc nhìn kẻ xấu: thêm broker thừa là tự mở rộng bề mặt tấn công (Attack Surface).</strong> Mỗi dịch vụ hàng đợi bạn cài thêm lên VPS hoặc cloud đồng nghĩa với thêm cổng mạng, thêm mật khẩu/IAM và thêm bản vá bảo mật phải canh. Bot quét tự động rà liên tục các IP VPS công cộng để săn Redis mở cổng <code>6379</code> không mật khẩu, RabbitMQ mở cổng quản trị <code>15672</code> hoặc AMQP <code>5672</code> ra Internet kèm tài khoản admin yếu hay cấu hình cố tình bật <code>loopback_users = none</code> (từ RabbitMQ 3.3, tài khoản mặc định <code>guest</code> chỉ đăng nhập được từ loopback trừ khi có người nới lỏng), hoặc Kafka <code>9092</code> chạy <code>PLAINTEXT</code> không xác thực. Đội nhỏ dựng thêm Kafka hay RabbitMQ "cho oai" rất hay để lộ cổng hoặc đặt tài khoản yếu — vô tình dâng toàn bộ sự kiện chứa dữ liệu cá nhân (PII) hoặc mở cửa cho kẻ xấu bơm sự kiện thanh toán giả. <strong>Cách phòng:</strong> giữ bộ công cụ gọn nhất đủ giải quyết bài toán, chỉ gắn cổng nội bộ <code>127.0.0.1</code> hoặc mạng riêng Docker, bật xác thực mạnh + TLS, tách tuyệt đối khoá dev/staging/prod và cập nhật đều đặn ít thành phần nhưng chắc tay.</p></div>

<h3>7. Ở công ty làm thế nào? (Viết ADR &amp; Bậc thang tiến hoá)</h3>
<p>Khi đi thực tập (OJT) hoặc vào làm ở các công ty phần mềm, các đội kỹ thuật bài bản không bao giờ chốt chọn công cụ bằng cãi miệng — họ làm theo 5 quy ước sau:</p>
<ol>
  <li><strong>Viết Bản ghi quyết định kiến trúc — ADR (Architecture Decision Record) gói gọn trong 1 trang:</strong> Trước khi thêm Redis, RabbitMQ, SQS hay Kafka vào <code>docker-compose.yml</code> hay Terraform, kỹ sư tạo một tệp Markdown ngắn trong <code>docs/adr/</code> (xem thêm <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án 1 mình 5 vai 5.1 — Chọn kiến trúc có lập luận &amp; ADR</a>). Phần đắt giá nhất của ADR là mục <strong>Ngưỡng kích hoạt xem xét lại (Revisit Triggers)</strong> — điều kiện đo được buộc đội phải cân nhắc đổi công cụ trong tương lai:
<pre><code class="language-text"># ADR-004: Dùng BullMQ trên Redis cho tác vụ nền của LabFlow
Trạng thái: Đã duyệt

Bối cảnh:
- Đội 4 người, backend Node.js/TypeScript + PostgreSQL (Prisma) + Redis trên 1 VPS (6 GB RAM).
- Cần email xác nhận, nhắc lịch 24h (huỷ được khi đổi lịch), nén ảnh minh chứng, dọn dữ liệu đêm.

Quyết định:
- Dùng BullMQ 5 trên Redis có sẵn, ép maxmemory-policy=noeviction và bật AOF (appendonly yes, appendfsync everysec — mất tối đa ~1 giây khi sập đột ngột).
- Đặt PostgreSQL Outbox / bảng bookings làm nguồn sự thật để dựng lại job nhắc lịch nếu Redis gặp sự cố.
- Cô lập sau giao diện NotificationPort để service nghiệp vụ không import trực tiếp bullmq.

Hệ quả &amp; Đánh đổi:
- Được: 0 container broker mới, có sẵn delay/huỷ theo jobId/priority/backoff, onboard cực nhanh.
- Đánh đổi: Gắn với worker Node.js; độ bền ưu tiên RAM chấp nhận mất tối đa ~1 giây khi sập nguồn (bù bằng Postgres Outbox); không lưu lịch sử sự kiện nhiều ngày để replay trong RAM Redis.

Ngưỡng kích hoạt xem xét lại (Revisit Triggers):
1. Có dịch vụ không phải Node.js (Spring Boot / Go / Python) cần chia sẻ sự kiện nghiệp vụ trực tiếp.
2. Từ 3 nhóm tiêu thụ độc lập trở lên cần phát lại lịch sử sự kiện (&gt; 24 giờ).
3. Tập dữ liệu hàng đợi duy trì tiến sát 50% hạn mức RAM dành riêng cho Redis.</code></pre>
  </li>
  <li><strong>Tính Tổng chi phí sở hữu — TCO (Total Cost of Ownership), không chỉ tiền thuê máy chủ:</strong> Một broker tự host "miễn phí tiền bản quyền" nhưng ngốn 2 ngày công mỗi tháng để gỡ lỗi, nâng cấp và trực sự cố lúc 2 giờ sáng thực chất đắt gấp nhiều lần BullMQ trên Redis có sẵn hoặc vài đô-la/tháng của Amazon SQS.</li>
  <li><strong>Leo "Bậc thang tiến hoá" (Evolutionary Ladder) theo số đo thật:</strong> Khởi đầu gọn với <strong>PostgreSQL Outbox</strong> (hoặc <strong>BullMQ + Outbox</strong> khi đã có sẵn Redis). Chỉ bổ sung RabbitMQ, SQS hoặc Kafka khi các chỉ số đo được (độ dài hàng đợi, trần RAM Redis, lộ trình đa ngôn ngữ, nhu cầu replay) chạm đúng Ngưỡng xem xét lại trong ADR.</li>
  <li><strong>Chuyển dịch không gián đoạn bằng mẫu Strangler Fig (Cây đa bóp nghẹt):</strong> Khi công ty thật sự lớn vượt BullMQ, không ai tắt hệ thống cuối tuần để viết lại toàn bộ. Nhờ sự kiện đã đi qua <strong>Transactional Outbox</strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>), đội chỉ cần cắm thêm một bộ chuyển tiếp (relay) thứ hai đẩy sự kiện mới sang Kafka hoặc RabbitMQ trong khi BullMQ vẫn tiếp tục xả các tác vụ cục bộ cho tới khi mọi dịch vụ chuyển xong êm ái.</li>
  <li><strong>Checklist 5 câu hỏi của Tech Lead khi duyệt thêm broker mới:</strong> (a) Công cụ đang có sẵn trong stack có giải quyết gọn được không? (b) Con số tải là đo thật hay đang đoán? (c) Ai là người trực khi broker đầy đĩa hoặc mất kết nối lúc nửa đêm? (d) Cảnh báo DLQ, bảng giám sát và runbook phát lại nằm ở đâu? (e) Lập trình viên chạy test cục bộ trên máy cá nhân ra sao để không chạm nhầm production?</li>
</ol>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<p>Câu hỏi chọn kiến trúc hàng đợi là thước đo cực tốt để nhà tuyển dụng phân biệt người chỉ học vẹt tên công cụ với kỹ sư hiểu rõ đánh đổi thực tế:</p>

<ul>
  <li><strong>Cấp 1 (Intern / Fresher): "Trong đồ án LabFlow bằng Node.js, tại sao em chọn BullMQ mà không dùng Kafka hay RabbitMQ?"</strong><br />
  <em>Trả lời mẫu:</em> Toàn bộ backend của bọn em viết bằng Node.js/TypeScript và đã có sẵn Redis trong Docker Compose. Yêu cầu cốt lõi của LabFlow là retry có exponential backoff, nhắc lịch trước 24 giờ và huỷ gọn theo <code>jobId</code> khi sinh viên đổi lịch, chạy gọn trong ngân sách RAM nhỏ. BullMQ hỗ trợ sẵn cả ba rất gọn và dư tải cho lưu lượng đồ án, trong khi Kafka không có sẵn delay/huỷ từng job lẻ và gánh nặng vận hành quá lớn so với nhu cầu.<br />
  <em>Câu đào sâu "vì sao?":</em> "Nếu Redis sập giữa chừng hoặc ngày mai số sinh viên tăng gấp 10 lần thì sao?" → Về độ bền, ta bật Redis AOF (<code>appendonly yes</code>, <code>appendfsync everysec</code> — mất tối đa ~1 giây) và đặt PostgreSQL Outbox làm nguồn sự thật để dựng lại các lịch nhắc 24h bị thất lạc. Về tải, kể cả tăng 10 lần, một worker BullMQ vẫn xử lý hàng nghìn job/giây; nút cổ chai thực tế nằm ở SMTP hoặc CPU nén ảnh, nên ta tăng <code>concurrency</code> / thêm tiến trình worker (<a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>) và tách riêng Redis <code>noeviction</code> trước khi nghĩ tới đổi broker.<br />
  <em>Lỗi hay gặp:</em> Chỉ trả lời "vì BullMQ dễ cài hơn" mà không nêu được yêu cầu kỹ thuật cụ thể (delay 24h, huỷ theo ID, hệ sinh thái Node.js, ngân sách RAM và ngưỡng xem xét lại).</li>

  <li><strong>Cấp 2 (Junior 1–2 năm): "Hệ thống Node.js hiện tại đang dùng BullMQ rất ổn. Quý sau công ty thêm một service thanh toán viết bằng Spring Boot (Java) cần nhận sự kiện đặt phòng. Em đề xuất làm thế nào?"</strong><br />
  <em>Trả lời mẫu:</em> Không ép Spring Boot đọc thẳng các khoá Lua nội bộ của BullMQ trong Redis. Em giữ nguyên BullMQ cho các tác vụ nội bộ của Node.js (gửi email, nén ảnh), còn với giao tiếp liên dịch vụ thì dùng bảng <strong>Transactional Outbox</strong> trong PostgreSQL (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>) để đẩy sự kiện nghiệp vụ có phiên bản sang một broker đa ngôn ngữ — chọn <strong>RabbitMQ</strong> nếu chỉ cần định tuyến và hàng việc giữa các service, hoặc <strong>Kafka</strong> nếu nhiều đội cùng cần lưu trữ và phát lại lịch sử.<br />
  <em>Câu đào sâu "vì sao?":</em> "Sao không để API Node.js gọi thẳng REST sang Spring Boot cho nhanh?" → Gọi đồng bộ trói chặt độ sẵn sàng và độ trễ của hai dịch vụ; khi Spring Boot restart hay chậm là tạo đặt phòng bị lỗi hoặc timeout theo, còn đi qua Outbox + broker giúp tách rời an toàn.<br />
  <em>Lỗi hay gặp:</em> Đề xuất đập bỏ toàn bộ BullMQ đang chạy ổn để viết lại hết sang RabbitMQ/Kafka ngay ngày đầu (rủi ro cao mà không tạo giá trị nghiệp vụ tức thì).</li>

  <li><strong>Cấp 3 (Mid 2–3 năm): "Hệ thống chạy hoàn toàn Serverless trên AWS Lambda và cần gửi nhắc lịch hẹn trước đúng 24 giờ, huỷ được nếu khách đổi giờ. Dùng mỗi Amazon SQS có ổn không?"</strong><br />
  <em>Trả lời mẫu:</em> Không ổn — vì <code>DelaySeconds</code> của SQS có trần cứng là 15 phút (900 giây) và SQS không cho xoá một tin nhắn đang nằm trong hàng theo ID nghiệp vụ. Giải pháp đúng là lưu mốc hẹn trong CSDL (hoặc tạo lịch hẹn một lần đặt tên riêng trên AWS EventBridge Scheduler) để cập nhật/xoá gọn khi khách đổi giờ, chỉ bắn tin vào SQS/Lambda khi tới sát giờ gửi — và worker lúc chạy vẫn kiểm tra lại trạng thái lịch hẹn trong CSDL.<br />
  <em>Câu đào sâu "vì sao?":</em> "Đã xoá lịch trên EventBridge Scheduler lúc khách đổi giờ rồi, sao worker còn phải kiểm tra lại trong CSDL?" → Để chống điều kiện đua (race condition) và giao trùng at-least-once: khách có thể bấm đổi giờ đúng 100 ms sau khi Scheduler vừa kịp đẩy tin vào SQS.<br />
  <em>Lỗi hay gặp:</em> Trả lời "cứ đặt <code>DelaySeconds: 86400</code> trên SQS" — lộ ngay chưa nắm trần cứng 900 giây của SQS.</li>

  <li><strong>Cấp 4 (Senior 3+ năm): "Một startup đang chạy rất mượt với BullMQ, nhưng giờ có thêm đội Data Engineering cần đọc lại lịch sử sự kiện 7 ngày cho phân tích dữ liệu và đánh chỉ mục tìm kiếm. Em nâng cấp kiến trúc ra sao mà không dừng hệ thống (zero downtime)?"</strong><br />
  <em>Trả lời mẫu:</em> Nâng cấp theo lộ trình Strangler Fig dựa trên nền Transactional Outbox. Bước 1: bảo đảm mọi thay đổi trạng thái lõi đều ghi sự kiện vào bảng Outbox trong cùng giao dịch ACID PostgreSQL. Bước 2: dựng cụm Kafka (hoặc dùng bản managed như <strong>Amazon MSK</strong> — dịch vụ Kafka do AWS quản lý — hay Confluent Cloud) và nối dòng từ Outbox sang các topic Kafka (chia partition theo ID thực thể) bằng <strong>CDC</strong> (Change Data Capture) qua <strong>Debezium</strong> (bộ kết nối mã nguồn mở đọc trực tiếp WAL của Postgres đẩy sang Kafka) hoặc relay — trong khi vẫn giữ nguyên BullMQ xử lý email giao dịch và nhắc lịch trễ. Bước 3: gắn đội Data và Search như các consumer group độc lập, giám sát chặt <strong>Consumer Lag</strong> (số bản ghi đọc chậm hơn đầu nhật ký) và <strong>DLT</strong> (Dead-Letter Topic chứa bản ghi hỏng, <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>). Khi ổn định, duy trì mô hình lai: BullMQ lo tác vụ cục bộ cần hẹn giờ/huỷ lẻ, Kafka lo luồng sự kiện và replay.<br />
  <em>Câu đào sâu "vì sao?":</em> "Rủi ro lớn nhất trong giai đoạn chạy song song hai đường là gì?" → Lệch cấu trúc dữ liệu (schema drift) giữa payload BullMQ cũ và sự kiện Kafka mới, cùng nguy cơ tính trùng nếu có consumer tạm thời nghe cả hai nguồn; cách trị là đánh phiên bản schema chặt chẽ và ép khoá idempotency.<br />
  <em>Lỗi hay gặp:</em> Xem BullMQ và Kafka là "một mất một còn" (đập đi làm lại một lượt) thay vì kết hợp đúng chỗ mạnh của từng công cụ.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li><strong>Chấm điểm cho chính dự án của bạn:</strong> Chạy <code>node chay/job-7-4-chon/01-may-cham-diem-chon-cong-cu.mjs</code> (hoặc dán hàm <code>evaluateScenario</code> ở Mục 3 kèm kịch bản của bạn). Thêm một kịch bản thứ 7 vào mảng <code>SCENARIOS</code> mô tả đúng dự án SWP391 / dự án cá nhân của bạn — hoặc sửa Kịch bản 1 thành <code>nodeOnly: false, polyglot: true, hasRedis: false, needsLongDelayAndCancel: false, needsComplexRouting: true</code> để giả lập hệ đa ngôn ngữ không có sẵn Redis và không cần nhắc lịch 24h. Chạy lại và quan sát <code>RabbitMQ</code> vươn lên đứng đầu (<code>6</code> điểm) trong khi <code>BullMQ</code> tụt xuống <code>-3</code> điểm (dưới <code>RabbitMQ</code>). Nhớ rằng các mức điểm trong bài do tác giả tự đặt làm đồ chơi minh hoạ trực quan, không phải đo đạc khách quan.</li>
  <li><strong>Tự đo sức chứa BullMQ trên máy cá nhân:</strong> Bật Redis cục bộ bằng lệnh <code>redis-server --port 6379 --maxmemory 64mb --maxmemory-policy noeviction</code> rồi chạy <code>demo2-bullmq-capacity.mjs</code> ở Mục 4 (hoặc <code>node chay/job-7-4-chon/02-do-suc-chua-bullmq-labflow.mjs</code> nếu có sẵn repo khoá học). Đổi <code>totalJobs</code> từ <code>200</code> lên <code>1000</code>, rồi thử đổi <code>removeOnComplete: { count: 20 }</code> thành <code>removeOnComplete: false</code> — chạy lại và so sánh <code>RAM Redis</code> (<code>used_memory_human</code>) để thấy tận mắt RAM Redis tăng thế nào khi job xong vẫn nằm lại trong bộ nhớ.</li>
  <li><strong>Kiểm chứng tráo adapter không đụng nghiệp vụ:</strong> Với Redis cục bộ đang chạy ở cổng <code>6379</code>, chạy <code>demo3-port-adapter.mjs</code> ở Mục 5 (hoặc <code>node chay/job-7-4-chon/03-lop-adapter-doi-hang-doi.mjs</code>). Gọi thêm <code>createBooking</code> cho lượt đặt phòng thứ hai <code>BK-9102</code> trên cả <code>serviceA</code> lẫn <code>serviceB</code> (nhưng <em>không</em> gọi <code>cancelBooking</code> cho nó) và đổi <code>waitSentCount(1)</code> thành <code>waitSentCount(2)</code> — chạy lại để xác nhận cả <code>BullMQNotificationAdapter</code> lẫn <code>SqliteOutboxNotificationAdapter</code> đều báo <code>pendingDelayed: 1</code> (<code>delayed con lai=1</code>) và kết quả giống hệt nhau (<code>true</code>) mà không sửa dòng nào trong <code>BookingService</code>.</li>
  <li><strong>Viết bản ADR 1 trang cho đồ án của bạn:</strong> Dựa theo mẫu ở Mục 7, soạn một tệp <code>ADR-001-chon-hang-doi.md</code> cho LabFlow ở Mục 4 hoặc đề tài của bạn, ghi rõ cấu hình độ bền Redis AOF + Postgres Outbox và ít nhất 3 <strong>Ngưỡng kích hoạt xem xét lại (Revisit Triggers)</strong> để sẵn sàng bảo vệ trước hội đồng hoặc nhà tuyển dụng.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả ba script chạy xanh thoát mã 0, khi sửa Kịch bản 1 sang <code>nodeOnly: false, polyglot: true, hasRedis: false, needsLongDelayAndCancel: false, needsComplexRouting: true</code> thì <code>RabbitMQ</code> (hạng 1, <code>6</code> điểm) vượt lên trên <code>BullMQ</code> (<code>-3</code> điểm) ở Demo 1, nhìn rõ chênh lệch RAM Redis giữa giữ 20 job và giữ vô hạn ở Demo 2, và hai adapter ở Demo 3 đều báo <code>pendingDelayed: 1</code> (<code>delayed con lai=1</code>) cùng <code>true</code> sau khi thêm <code>BK-9102</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Resume-Driven Development (Phát triển hướng CV)</span><span class="v">Thói quen chọn công nghệ cồng kềnh đang "hot" (như dựng Kafka cho web nhỏ) cho đẹp hồ sơ thay vì giải đúng bài toán hiện tại.</span></div>
  <div class="kv"><span class="k">Architecture Decision Record — ADR (Bản ghi quyết định kiến trúc)</span><span class="v">Tài liệu ngắn 1 trang chốt bối cảnh, các lựa chọn đã xét, quyết định cuối, đánh đổi chấp nhận và ngưỡng xem xét lại.</span></div>
  <div class="kv"><span class="k">Revisit Trigger (Ngưỡng kích hoạt xem xét lại)</span><span class="v">Mốc định lượng cụ thể (vd thêm service Java, cần replay &gt; 24h, RAM &gt; 50%) báo hiệu đã tới lúc đánh giá lại lựa chọn công cụ.</span></div>
  <div class="kv"><span class="k">Total Cost of Ownership — TCO (Tổng chi phí sở hữu)</span><span class="v">Toàn bộ chi phí thật của một công cụ: tiền máy chủ cộng giờ công kỹ sư dựng, trực sự cố, nâng cấp và hướng dẫn người mới.</span></div>
  <div class="kv"><span class="k">Port &amp; Adapter Pattern (Mẫu Cổng &amp; Bộ chuyển đổi)</span><span class="v">Tách code nghiệp vụ khỏi thư viện hàng đợi qua một giao diện mỏng để tráo BullMQ, SQLite hay SQS mà không sửa logic chính.</span></div>
  <div class="kv"><span class="k">Leaky Abstraction (Trừu tượng hoá rò rỉ)</span><span class="v">Lớp bọc quá chung chung cố che giấu khác biệt bản chất giữa các broker (như trần delay 15 phút của SQS hay việc Kafka không huỷ được job lẻ).</span></div>
  <div class="kv"><span class="k">Hybrid Architecture (Kiến trúc lai)</span><span class="v">Kết hợp hai công cụ bổ trợ nhau — phổ biến nhất là Kafka cho luồng sự kiện đa đội và BullMQ/SQS cho tác vụ nền có hẹn giờ/retry nội bộ.</span></div>
  <div class="kv"><span class="k">Attack Surface (Bề mặt tấn công)</span><span class="v">Tổng số cổng mạng, tài khoản, quyền IAM và thành phần phần mềm kẻ xấu có thể nhắm vào — càng ít broker thừa thì càng dễ bảo vệ chắc.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Chọn công cụ theo ràng buộc thật, không theo trào lưu:</strong> Hàng đợi Postgres, BullMQ, RabbitMQ, Amazon SQS và Kafka sinh ra cho những bài toán khác nhau — không có một lựa chọn thắng ở mọi hoàn cảnh.</li>
  <li><strong>Với đồ án sinh viên Node.js (SWP391 / LabFlow) và web một VPS, BullMQ là quá đủ:</strong> đo thật trên Redis 8.2.2 cho thấy BullMQ xử lý 200 job trong 34 ms (~5.882 job/giây, dư hơn 50 lần đỉnh tải cực đoan 100 job/giây) dưới 2 MB RAM, lại có sẵn delay 24h, huỷ theo <code>jobId</code>, ưu tiên và exponential backoff không chặn đầu hàng — chỉ cần đi kèm <code>noeviction</code>, Redis AOF (<code>everysec</code>) và bảng Postgres Outbox làm nguồn sự thật.</li>
  <li><strong>Mọi công cụ đều là at-least-once ở biên ngoài:</strong> đổi broker không bao giờ thay thế được khoá idempotency, ràng buộc duy nhất trong CSDL và cảnh báo DLQ.</li>
  <li><strong>Nhớ rõ 5 ngưỡng vượt ngoài BullMQ:</strong> hệ đa ngôn ngữ (Java/Go/Python), lưu và phát lại lịch sử nhiều ngày vượt RAM, fan-out ≥ 3 nhóm tiêu thụ độc lập, kiến trúc Serverless không nuôi server, và mô hình lai (Outbox → Kafka → BullMQ/SQS).</li>
  <li><strong>Bọc lớp trừu tượng ở ranh giới nghiệp vụ, không bọc API broker:</strong> một <code>NotificationPort</code> gọn gàng giúp tráo adapter êm ái mà không dính bẫy trừu tượng hoá rò rỉ.</li>
  <li><strong>Luôn chốt quyết định bằng ADR có Ngưỡng xem xét lại:</strong> tiếp theo bạn sẽ ghép toàn bộ Chương 7 vào thực chiến ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-5-lab">Bài Lab 7.5</a>, trước khi bước sang Chương 8 (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1 — Giám sát hàng đợi</a>) để vận hành vững vàng trên production.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ 5 — Tài liệu chính thức</span><span class="lc-sub">Tài liệu gốc về Queue, Worker, delay, ưu tiên, rate limiter, FlowProducer và cấu hình Redis chuẩn production (noeviction).</span></span>
</a>
<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">RabbitMQ — Tài liệu chính thức</span><span class="lc-sub">Tài liệu gốc về exchange AMQP, Quorum Queue, prefetch, publisher confirms và nhắn tin đa ngôn ngữ.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS — Hướng dẫn lập trình viên chính thức</span><span class="lc-sub">Các giới hạn chính thức (trần delay 15 phút, visibility timeout, retention), Standard vs FIFO, DLQ redrive và tích hợp Lambda.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka — Tài liệu chính thức</span><span class="lc-sub">Tài liệu gốc về nhật ký chia partition, consumer group, KRaft, nhân bản ISR, retention và kiến trúc luồng sự kiện.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.5 — 🧪 Lab 7: Rescue DormCourier from 5 Chapter 7 Bugs & Milestone 7|||7.5 — 🧪 Lab 7: Giải cứu DormCourier khỏi 5 lỗi Chương 7 & Mốc dự án 7",
      slug: "job-7-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab thực chiến tổng hợp Chương 7 (định tuyến RabbitMQ Topic + Alternate Exchange + prefetch=1 + Wait-Queue TTL/DLX, AWS SQS Heartbeat Visibility + Partial Batch + FIFO theo nhóm, Kafka Partition Key + Consumer Group + Retry/DLT không chặn đầu hàng + Replay, cây quyết định 6 cổng + đo sức chứa BullMQ 5 trên Redis 8.2.2, và mẫu Port & Adapter tráo BullMQ/SQLite không sửa nghiệp vụ) cùng Mốc dự án 7.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.5 · Lab &amp; Course Project Milestone 7</span>
<h2>Rescue DormCourier from five Chapter 7 broker &amp; architecture bugs and complete Milestone 7</h2>
<p class="lead">Put all four Chapter 7 lessons into real debugging practice: fix five live failures spanning RabbitMQ routing and DLX loops, AWS SQS visibility timeouts and FIFO head-of-line blocking, Kafka partition ordering and replay, Resume-Driven Development tool selection with real BullMQ 5 capacity proofs on Redis 8.2.2, and swappable Port &amp; Adapter boundaries — then complete Milestone 7 of your capstone project.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 (RabbitMQ with Spring AMQP)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">AWS 9.1 (SQS standard, FIFO &amp; DLQ)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-2-sns">AWS 9.2 (SNS fan-out)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-3-eventbridge">AWS 9.3 (EventBridge schedules &amp; bus)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 (Streams)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3 (Consumer Groups)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 (choosing between Redis structures and brokers)</a>, and <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo Project 5 Roles 5.1 (architecture choices &amp; ADRs)</a>: this lab does not repeat those foundations and focuses 100% on end-to-end debugging of all four Chapter 7 pillars on a brand-new domain (<strong>DormCourier</strong>) plus upgrading <strong>CourtSlot Notify</strong> to Milestone 7.</p></div>

<h3>1. Context and brief: rescuing DormCourier before the campus delivery rush</h3>
<p>Imagine you just joined the backend team running <strong>DormCourier</strong> — a campus parcel and laundry delivery platform at FPTU linking a Node.js order API, a Java/Spring Boot locker billing service, a serverless cloud photo-inspection worker, and an analytics/audit ledger. Right before peak semester move-in week, the previous prototype crashed under rehearsal load with five classic Chapter 7 multi-broker and architecture bugs.</p>
<p>Picture DormCourier as a busy university mailroom coordinating four external carrier offices — each bug breaks one specific link in the handoff:</p>
<ul>
  <li><strong>Bug 1 (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a> — RabbitMQ AMQP):</strong> Express slips carry a misprinted address rule so express parcels vanish with no dead-end chute (Alternate Exchange), one tired courier hoards all six bags while a faster courier sits idle (<code>prefetch = 0</code>), and damaged parcels get shoved right back to the front of the belt in an endless hot loop (<code>requeue = true</code>) instead of cooling off in a TTL Wait-Queue and retiring to a DLQ via <code>x-death</code>.</li>
  <li><strong>Bug 2 (<a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Lesson 7.2</a> — AWS SQS &amp; Cloud Queues):</strong> A slow photo-check worker never extends its locker timer (<code>ChangeMessageVisibility</code> heartbeat), so a second worker duplicates the scan and the first worker attempts cleanup with a stale <code>ReceiptHandle</code> (our mock returns <code>false</code> to count this bug; real SQS Standard can still return HTTP <code>200</code> without deleting the copy held by the other worker, so never rely on an error code to detect it); a batch handler crashes the whole tray of four items when only item <code>B3</code> hiccups instead of returning <code>batchItemFailures</code>; and all smart lockers share one FIFO line (<code>MessageGroupId = 'all-lockers'</code>), stalling every locker behind one slow door.</li>
  <li><strong>Bug 3 (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a> — Apache Kafka Log):</strong> Lifecycle events (<code>created → picked_up → delivered</code>) are posted with <code>key = null</code> (round-robin), scattering one parcel across three ledgers out of order; five clerks fight over three books leaving two idle; a malformed JSON slip and a temporary <code>503</code> freeze the whole aisle in-place instead of branching to <code>.dlt</code> and <code>.retry</code>; and a brand-new audit team opens the ledger at the last page (<code>auto.offset.reset = 'latest'</code>) instead of replaying from offset <code>0</code>.</li>
  <li><strong>Bug 4 (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4A</a> — Decision Engine &amp; BullMQ 5 Capacity):</strong> Resume-Driven Development recommends Kafka for a 1-VPS 6 GB RAM student project and BullMQ for polyglot/7-day-replay systems, while the real BullMQ 5 queue on Redis 8.2.2 omits deterministic <code>jobId</code> on 24-hour reminders (breaking cancel-by-ID) and disables retry/backoff on transient mail errors.</li>
  <li><strong>Bug 5 (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4B</a> — Port &amp; Adapter Swappability):</strong> Business logic directly imports BullMQ instead of depending on a narrow domain port, and the zero-Redis SQLite fallback table lacks <code>UNIQUE(dedup_key)</code>, leaking duplicate deliveries on retry.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bug 1 (7.1)</span><span class="lz-t">RabbitMQ Routing &amp; Hot Loop</span><span class="lz-d"><code>express=0</code>, <code>unroutable=0</code>, <code>courierB=0</code> under <code>prefetch=0</code>, <code>hotLoops=7</code> and <code>dlq=0</code> from <code>requeue=true</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 2 (7.2)</span><span class="lz-t">SQS Timeout, Batch &amp; FIFO HoL</span><span class="lz-d">Missing heartbeat yields <code>photoExecs=2</code> &amp; <code>staleDeletes=1</code>; throwing whole batch wastes <code>2</code> items; global FIFO locks <code>peakGroups=1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 3 (7.3)</span><span class="lz-t">Kafka Order, HoL &amp; Missed Replay</span><span class="lz-d"><code>key=null</code> causes <code>orderViolations=3</code>; 5 consumers/3 partitions leave <code>idleConsumers=2</code>; <code>holBlocked=true</code>; <code>auditReplayed=0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 4 (7.4A)</span><span class="lz-t">RDD Tool Picker &amp; BullMQ Setup</span><span class="lz-d">Advisor picks <code>kafka/bullmq/bullmq/bullmq</code>; missing <code>jobId</code> leaves <code>delayed=1-&gt;1</code>; <code>attempts=1</code> fails <code>DC-FLAKY</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 5 (7.4B)</span><span class="lz-t">Tight Coupling &amp; Broken Dedup</span><span class="lz-d"><code>usesPort=false</code> locks service to BullMQ; SQLite table without <code>UNIQUE(dedup_key)</code> leaks <code>sqliteRows=4</code> and skips cancel.</span></div>
</div>

<div class="note-ct"><p><strong>Grounded in real production facts (verified sources):</strong> Every engineering tradeoff in Chapter 7 mirrors real operational scars. On <strong>cuongthai.com</strong> — running Next.js, Express/TypeScript, PostgreSQL/Prisma, and Redis in Docker Compose on a single <strong>6 GB RAM VPS</strong> behind Cloudflare (which cuts HTTP requests past ~100–125 seconds with error <code>524</code>) — parallel builds triggered OS out-of-memory kills (<code>Exited 137</code>), disk free space plunged to <code>1.8 GB</code> on <strong>18/08/2026</strong> (<code>no space left on device</code>), concurrent desktop-release triggers bumped versions 11 times in 4.5 hours on <strong>19–20/08/2026</strong>, and dev runs pointing at live production credentials on <strong>10/10/2026</strong> leaked 98 test files onto production R2 and emailed fake addresses. Adding an unnecessary Kafka or RabbitMQ cluster onto a single 6 GB VPS multiplies memory pressure, disk risk, and misconfiguration surface for zero gain. Across the industry, <strong>GitLab.com (31/01/2017, official postmortem 10/02/2017)</strong> demonstrated how silent background failures combined with broken alert delivery hide catastrophic loss until recovery is needed (why DLQs, Alternate Exchanges, and DLT alerts are non-negotiable), while <strong>Stripe Engineering (2017)</strong> showed why consumer-side idempotency keys remain mandatory on <em>every</em> broker — RabbitMQ, SQS (even FIFO!), Kafka, and BullMQ alike.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Attacker angle: multi-broker attack surface &amp; abuse vectors.</strong> (1) <em>Exposed Broker Ports &amp; Default Credentials</em>: binding RabbitMQ AMQP (<code>5672</code>) or its Management UI (<code>15672</code>), Redis (<code>6379</code>), or Kafka <code>PLAINTEXT</code> (<code>9092</code>) to <code>0.0.0.0</code> without TLS/SASL/ACLs lets attackers silently read days of retained Kafka customer events, inject fake <code>payment.succeeded</code> messages, or trigger RabbitMQ memory alarms — always bind local dev ports to <code>127.0.0.1</code> and require TLS + strong per-service credentials in production. (2) <em>SQS Denial of Wallet &amp; Amplification</em>: flooding a public endpoint that pushes oversized payloads (multiple 64 KiB billing chunks) into SQS + Lambda or triggers infinite retry loops without a low <code>maxReceiveCount</code> DLQ turns an attacker's script into a cloud bill spike — enforce inbound rate limits, thin ID payloads, and strict DLQ ceilings. (3) <em>Unnecessary Broker Sprawl</em>: every extra broker you deploy without a real requirement is another daemon to patch, isolate across dev/prod, monitor for disk exhaustion, and secure against credential leaks.</p></div>

<h3>2. Five mandatory requirements and automated self-check</h3>
<div class="callout ok"><p><strong>Quick refresher before coding:</strong> Keep <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1 (RabbitMQ)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Lesson 7.2 (AWS SQS &amp; Cloud Queues)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3 (Apache Kafka)</a>, and <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4 (Choosing &amp; Port/Adapter)</a> open as references whenever you want to check a routing rule, retry pattern, or decision gate.</p></div>

<p>Copy <code>chay/job-7-5-lab/01-khoi-dau-hong.mjs</code> to your own scratch file and fix all five <code>TODO</code> blocks <strong>without modifying any grading condition at the bottom of the script</strong>. Checks 1–3 simulate broker protocol mechanics deterministically in pure Node.js (since the authoring machine has no Docker/AWS/Kafka), while Checks 4–5 execute directly on <strong>real BullMQ 5.81.6 + Redis 8.2.2 + <code>node:sqlite</code></strong>:</p>
<ol>
  <li><strong>Requirement 1 — RabbitMQ Topic Routing, Alternate Exchange, Fair Prefetch &amp; Wait-Queue DLX (Check 1):</strong>
    <br><em>Plain-English goal:</em> Route express and standard parcels accurately, catch unroutable events instead of dropping them silently, share work fairly between a slow and fast courier, and stop poison messages from hot-looping forever.
    <br><em>Technical details:</em> Fix <code>q-express</code> binding to <code>parcel.express.*</code> (keep <code>q-standard</code> on <code>parcel.standard.#</code>) and wire <code>c1AlternateExchange = 'q-unroutable'</code> so <code>express = 2</code>, <code>standard = 2</code>, <code>unroutable = 1</code>. Change <code>c1Prefetch</code> from <code>0</code> to <code>1</code> so <code>courierA &gt;= 1</code> and <code>courierB &gt;= 2</code>. Replace <code>requeue = true</code> hot-looping with a TTL Wait-Queue + DLX cycle tracking <code>xDeathRejected</code>: retry <code>PKG-FLAKY</code> once cleanly (<code>recovered = 1</code>) and route <code>PKG-POISON</code> to <code>q-dlq</code> after 3 total attempts (<code>xDeathRejected &gt;= 2</code>), achieving <code>hotLoops = 0</code> and <code>dlq = 1</code>.</li>
  <li><strong>Requirement 2 — SQS Visibility Heartbeat, Partial Batch Failure &amp; FIFO Group Sharding (Check 2):</strong>
    <br><em>Plain-English goal:</em> Keep a slow photo scan from timing out and running twice, avoid re-running healthy items in a partially failed batch, and let independent smart lockers run in parallel without breaking per-locker order.
    <br><em>Technical details:</em> Add a periodic heartbeat (<code>sqsChangeVisibility</code> every <code>30ms &lt; VISIBILITY_MS / 2</code>, always cleared in <code>finally</code>) while <code>wPhoto1</code> runs for <code>140ms</code> so <code>m2</code> receives <code>null</code>, yielding <code>photoExecs = 1</code>, <code>staleDeletes = 0</code>, and <code>deleted = true</code>. Rewrite the batch handler to catch per-record errors and return <code>{ batchItemFailures: [{ itemIdentifier }] }</code> so only <code>B3</code> is retried (<code>batchFailed = 1</code>, <code>wasted = 0</code>). Set FIFO <code>groupId: cmd.lockerId</code> instead of <code>'all-lockers'</code> so all three lockers execute concurrently (<code>peakGroups = 3</code>) while preserving <code>1,2</code> order per locker (<code>fifoOrder = true</code>).</li>
  <li><strong>Requirement 3 — Kafka Partition Key Ordering, Group Sizing, Non-Blocking Retry/DLT &amp; Replay (Check 3):</strong>
    <br><em>Plain-English goal:</em> Keep every parcel's lifecycle events strictly ordered, eliminate idle consumers, keep bad messages from blocking healthy ones behind them, and let a new audit service replay full history.
    <br><em>Technical details:</em> Route each event using <code>hashPartition(evt.parcelId, NUM_PARTITIONS)</code> instead of round-robin so all steps for one <code>parcelId</code> land in the same partition (<code>orderViolations = 0</code>). Set <code>c3ConsumerCount = 3</code> to match <code>NUM_PARTITIONS</code> (<code>idleConsumers = 0</code>). On the mixed log, route invalid JSON to <code>c3Dlt</code> (<code>dlt = 1</code>) and transient <code>503</code> errors to <code>c3RetryTopic</code> (<code>retryTopic = 1</code>) without sleeping in-place so <code>DC-OK</code> is handled immediately (<code>holBlocked = false</code>, <code>firstHandled = 'DC-OK'</code>). Configure <code>c3AuditAutoOffsetReset = 'earliest'</code> so <code>cg-audit</code> replays all <code>9</code> historical events (<code>auditReplayed = 9</code>).</li>
  <li><strong>Requirement 4 — Six-Gate Decision Engine &amp; Real BullMQ 5 Capacity/Cancel/Retry Proof (Check 4):</strong>
    <br><em>Plain-English goal:</em> Choose the right queue tool by hard constraints instead of hype, and prove BullMQ 5 on Redis handles burst traffic, cancel-by-ID reminders, and exponential backoff recovery cleanly.
    <br><em>Technical details:</em> Rewrite <code>pickQueueTool</code> using the Lesson 7.4 constraint gates (multi-day replay → <code>kafka</code>; serverless zero-ops → <code>sqs</code>; polyglot/non-Node routing → <code>rabbitmq</code>; single-VPS Node.js with delayed cancel-by-ID → <code>bullmq</code>) so all four scenarios match <code>bullmq/rabbitmq/sqs/kafka</code>. On the real BullMQ 5 queue (<code>dc-c4-notify</code>), schedule <code>remind-24h</code> with deterministic <code>jobId: 'remind-DC-801'</code> so <code>getJob('remind-DC-801').remove()</code> cancels it cleanly (<code>delayed = 1-&gt;0</code>), and configure <code>flaky-mail</code> with <code>attempts: 3, backoff: { type: 'exponential', delay: 40 }</code> so <code>DC-FLAKY</code> recovers on attempt 2 (<code>burst = 40/40</code>, <code>flaky = true(attempts=2)</code>).</li>
  <li><strong>Requirement 5 — Narrow Port &amp; Adapter Boundary Across BullMQ 5 and SQLite (Check 5):</strong>
    <br><em>Plain-English goal:</em> Isolate business logic from queue vendor APIs so swapping between real BullMQ 5 (Redis) and a zero-Redis SQLite adapter requires zero changes in <code>ParcelDispatchService</code>.
    <br><em>Technical details:</em> Extract <code>ParcelDispatchService(port)</code> depending only on <code>enqueueDelivery</code>, <code>scheduleReminder</code>, and <code>cancelReminder</code> (<code>usesPort = true</code>). Implement <code>bullmqAdapter</code> (real BullMQ 5 <code>jobId</code> dedup + <code>removeOnComplete: { age: 3600, count: 500 }</code> + <code>getJob().remove()</code>) and <code>sqliteAdapter</code> (<code>CREATE TABLE dc_jobs (... dedup_key TEXT NOT NULL UNIQUE ...)</code> + <code>INSERT OR IGNORE</code> + <code>DELETE</code>). Run the exact same <code>dispatchSampleBatch()</code> on both adapters and verify <code>bullDelivered = 3</code>, <code>bullCancel = true</code>, <code>sqliteRows = 3</code>, <code>sqliteDedup = true</code>, <code>sqliteCancel = true</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three subtle Chapter 7 bugs that trip up real Node.js teams.</strong> (1) <em>Forgetting <code>amqplib</code>'s default <code>prefetch = 0</code> and calling <code>nack(..., requeue = true)</code></em>: without <code>channel.prefetch(n)</code>, RabbitMQ streams every queued message to the first connected consumer, starving other pods and spiking Node.js heap; and requeuing a poison message straight back to the head of the queue burns 100% CPU in an instant hot loop. (2) <em>Using a stale SQS <code>ReceiptHandle</code> or throwing on a partial batch</em>: once visibility expires and another worker polls the message, the first worker holds an expired handle (on SQS Standard, <code>DeleteMessage</code> with an old handle may even return HTTP 200 without deleting the newer delivery!); and throwing an unhandled error in a Lambda SQS batch handler retries every already-succeeded record in that batch. (3) <em>Adding more Kafka consumers than partitions or using <code>key = null</code></em>: extra consumers sit permanently <code>IDLE</code>, while <code>key = null</code> breaks per-entity ordering — and remember SQLite reserves table names starting with <code>sqlite_</code> (use domain names like <code>dc_jobs</code>).</p></div>

<h3>3. Starter code (intentionally broken) — run it to see all 5 failures</h3>
<div class="callout warn"><p><strong>Checks 1–3 are protocol rule models in pure Node.js, not real brokers (only Checks 4–5 execute on real BullMQ 5 + Redis 8.2.2 + <code>node:sqlite</code>).</strong> Real broker behavior (network latency, disconnects, rebalancing) differs in three concrete ways:</p><ul><li><strong>Kafka Consumer Group rebalancing:</strong> The simulator binds 3 consumers to 3 partitions instantly; in real Kafka, whenever a pod restarts, crashes, or exceeds <code>max.poll.interval.ms</code>, the group triggers a rebalance to reassign partitions — causing brief pauses (or incremental handoffs with Cooperative Sticky Assignor) and potential re-reads of uncommitted offsets.</li><li><strong>SQS <code>ChangeMessageVisibility</code> on expired messages &amp; <code>DeleteMessage</code> status codes:</strong> On real AWS SQS, calling <code>ChangeMessageVisibility</code> after <code>VisibilityTimeout</code> expires (the message is no longer <em>in-flight</em>) throws <code>MessageNotInflight</code> / <code>ReceiptHandleIsInvalid</code>; meanwhile, calling <code>DeleteMessage</code> with a stale <code>ReceiptHandle</code> on SQS Standard may still return HTTP <code>200</code> without deleting the newer worker's copy (and network jitter can delay a heartbeat by hundreds of milliseconds).</li><li><strong>Network latency, AMQP connection drops &amp; RabbitMQ memory alarms:</strong> The in-memory model has no TCP sockets or network jitter; on real RabbitMQ, a dropped connection causes the broker to automatically requeue every unacked message (<code>redelivered = true</code>), and hitting <code>vm_memory_high_watermark</code> blocks publisher sockets altogether.</li></ul></div>
<p>Environment note: this script runs on Node 22+ using built-in <code>node:sqlite</code> (available without flags from Node 22.13 / 23.4; if converted to <code>.ts</code>, Node runs erasable TypeScript directly from Node 22.18 / 23.6, while older Node 22 builds need <code>--experimental-strip-types</code>). Inside this course workspace, <code>batRedisTam</code> starts a temporary in-memory <code>redis-server</code> on <code>127.0.0.1:18645</code> with <code>--maxmemory-policy noeviction</code> and stops it cleanly in <code>finally</code>; outside this repo, point <code>producerConn</code>/<code>workerConn</code> to your local Redis from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a>.</p>

<pre><code class="language-javascript">// chay/job-7-5-lab/01-khoi-dau-hong.mjs
// INTENTIONALLY BROKEN STARTER — DormCourier (5 classic Chapter 7 bugs).
// Run to see all 5 [FAIL] lines, copy to a scratch file, and fix all 5 TODO blocks until 5/5 PASS.
// Run: node chay/job-7-5-lab/01-khoi-dau-hong.mjs

import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18645;
const PREFIX = 'dormcourier-broken';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script exceeded 18s — forcing exit');
  process.exit(1);
}, 18000);
guard.unref();

async function waitUntil(fn, timeoutMs = 4000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    if (await fn()) return;
    await sleep(20);
  }
}

function matchTopic(pattern, key) {
  const p = pattern.split('.');
  const k = key.split('.');
  const dfs = (i, j) =&gt; {
    if (i === p.length &amp;&amp; j === k.length) return true;
    if (i === p.length) return false;
    if (p[i] === '#') return dfs(i + 1, j) || (j &lt; k.length &amp;&amp; dfs(i, j + 1));
    if (j === k.length) return false;
    if (p[i] === '*' || p[i] === k[j]) return dfs(i + 1, j + 1);
    return false;
  };
  return dfs(0, 0);
}

function hashPartition(key, numPartitions) {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % numPartitions;
}

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '64mb', '--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };
const queues = [];
const workers = [];
const dbs = [];

try {
  // =========================================================================
  // TODO 1 (Lesson 7.1) — RabbitMQ: Topic Routing, Alternate Exchange, Prefetch &amp; Wait-Queue DLX
  // INTENTIONAL BUGS:
  //   (a) q-express binding is wrong ("parcel.express" misses "parcel.express.created") &amp; Alternate Exchange is null.
  //   (b) prefetch = 0 (amqplib default) dumps all 6 parcels onto courier-A while courier-B gets 0.
  //   (c) nack(requeue=true) creates a hot loop instead of Wait-Queue TTL + DLX + x-death routing to q-dlq.
  // =========================================================================
  const c1Bindings = [
    { queue: 'q-express', pattern: 'parcel.express' }, // WRONG: missing ".*" drops "parcel.express.created"
    { queue: 'q-standard', pattern: 'parcel.standard.#' },
  ];
  const c1AlternateExchange = null; // WRONG: missing Alternate Exchange "dorm.unroutable" -&gt; "q-unroutable"
  const c1Queues = { 'q-express': [], 'q-standard': [], 'q-unroutable': [], 'q-dlq': [] };

  function publishTopicC1(routingKey, payload) {
    const matched = c1Bindings.filter((b) =&gt; matchTopic(b.pattern, routingKey));
    if (matched.length === 0) {
      if (c1AlternateExchange) c1Queues[c1AlternateExchange].push({ routingKey, payload });
      return;
    }
    for (const b of matched) c1Queues[b.queue].push({ routingKey, payload });
  }

  publishTopicC1('parcel.express.created', { id: 'EX-1' });
  publishTopicC1('parcel.express.urgent', { id: 'EX-2' });
  publishTopicC1('parcel.standard.created', { id: 'ST-1' });
  publishTopicC1('parcel.standard.dorm.b2', { id: 'ST-2' });
  publishTopicC1('parcel.unknown.ping', { id: 'UN-1' });

  // Load sharing with prefetch = 0 (WRONG: amqplib default)
  const c1Prefetch = 0;
  const c1Work = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];
  const c1CourierCounts = { A: 0, B: 0 };
  if (c1Prefetch === 0) {
    for (const _item of c1Work) {
      await sleep(5);
      c1CourierCounts.A++;
    }
  } else {
    const idx = { cur: 0 };
    const runCourier = async (name, ms) =&gt; {
      while (idx.cur &lt; c1Work.length) {
        const my = c1Work[idx.cur++];
        if (!my) break;
        await sleep(ms);
        c1CourierCounts[name]++;
      }
    };
    await Promise.all([runCourier('A', 30), runCourier('B', 10)]);
  }

  // Error path: nack(requeue=true) causes a hot loop for PKG-POISON &amp; PKG-FLAKY
  let c1HotLoops = 0;
  let c1TransientRecovered = 0;
  const c1Main = [
    { id: 'PKG-FLAKY', mode: 'flaky', xDeathRejected: 0 },
    { id: 'PKG-POISON', mode: 'poison', xDeathRejected: 0 },
  ];
  let flakySeen = 0;
  let safety = 0;
  while (c1Main.length &gt; 0 &amp;&amp; safety &lt; 8) {
    safety++;
    const msg = c1Main.shift();
    if (msg.mode === 'flaky' &amp;&amp; flakySeen === 0) {
      flakySeen++;
      c1HotLoops++;
      c1Main.unshift(msg);
      continue;
    }
    if (msg.mode === 'poison') {
      c1HotLoops++;
      c1Main.unshift(msg);
      continue;
    }
    c1TransientRecovered++;
  }

  const c1Pass =
    c1Queues['q-express'].length === 2 &amp;&amp;
    c1Queues['q-standard'].length === 2 &amp;&amp;
    c1Queues['q-unroutable'].length === 1 &amp;&amp;
    c1CourierCounts.A &gt;= 1 &amp;&amp;
    c1CourierCounts.B &gt;= 2 &amp;&amp;
    c1HotLoops === 0 &amp;&amp;
    c1TransientRecovered === 1 &amp;&amp;
    c1Queues['q-dlq'].length === 1;

  // =========================================================================
  // TODO 2 (Lesson 7.2) — Cloud Queue (SQS): Heartbeat Visibility, Partial Batch &amp; FIFO MessageGroupId
  // INTENTIONAL BUGS:
  //   (a) Photo worker runs 140ms past VisibilityTimeout=70ms without heartbeat -&gt; duplicate exec + stale handle.
  //   (b) Batch handler throws for all 4 items when only B3 fails -&gt; 2 already-succeeded items reprocessed.
  //   (c) FIFO hardcodes MessageGroupId='all-lockers' -&gt; Head-of-Line Blocking (peakConcurrentGroups = 1).
  // =========================================================================
  const VISIBILITY_MS = 70;
  const sqsMsg = {
    id: 'PHOTO-01',
    visibleAt: Date.now(),
    activeHandle: null,
    receiveCount: 0,
    deleted: false,
  };
  let c2PhotoExecs = 0;
  let c2StaleHandleDeletes = 0;

  function sqsReceive(now) {
    if (sqsMsg.deleted || now &lt; sqsMsg.visibleAt) return null;
    sqsMsg.receiveCount++;
    sqsMsg.activeHandle = &#96;rh-&#36;{sqsMsg.receiveCount}&#96;;
    sqsMsg.visibleAt = now + VISIBILITY_MS;
    return { id: sqsMsg.id, receiptHandle: sqsMsg.activeHandle };
  }
  function sqsDelete(handle) {
    if (handle !== sqsMsg.activeHandle) {
      // Mock returns false to count stale deletes; real SQS Standard can return HTTP 200
      // without deleting the copy held by another worker, so never rely on an error code to detect this.
      c2StaleHandleDeletes++;
      return false;
    }
    if (sqsMsg.deleted) return false;
    sqsMsg.deleted = true;
    return true;
  }

  const m1 = sqsReceive(Date.now());
  const wPhoto1 = (async () =&gt; {
    // WRONG: no ChangeMessageVisibility heartbeat during 140ms work
    await sleep(140);
    c2PhotoExecs++;
    sqsDelete(m1.receiptHandle);
  })();
  await sleep(95); // Past VisibilityTimeout=70ms -&gt; worker 2 polls a duplicate!
  const m2 = sqsReceive(Date.now());
  const wPhoto2 = m2
    ? (async () =&gt; {
        await sleep(30);
        c2PhotoExecs++;
        sqsDelete(m2.receiptHandle);
      })()
    : Promise.resolve();
  await Promise.all([wPhoto1, wPhoto2]);

  // Partial Batch Failure (WRONG: throwing for whole batch instead of returning batchItemFailures)
  const batchRecords = [
    { messageId: 'B1', ok: true },
    { messageId: 'B2', ok: true },
    { messageId: 'B3', ok: false },
    { messageId: 'B4', ok: true },
  ];
  const processedCount = new Map();
  let c2BatchFailedReturned = 0;
  async function runBatchHandlerBroken(records) {
    for (const rec of records) {
      if (!rec.ok) throw new Error(&#96;TRANSIENT_&#36;{rec.messageId}&#96;);
      processedCount.set(rec.messageId, (processedCount.get(rec.messageId) ?? 0) + 1);
    }
    return { batchItemFailures: [] };
  }
  try {
    await runBatchHandlerBroken(batchRecords);
  } catch {
    c2BatchFailedReturned = batchRecords.length;
    batchRecords[2].ok = true;
    await runBatchHandlerBroken(batchRecords);
  }
  let c2WastedReprocesses = 0;
  for (const [, cnt] of processedCount) if (cnt &gt; 1) c2WastedReprocesses += cnt - 1;

  // FIFO Queue: WRONG single MessageGroupId='all-lockers'
  const fifoCommands = [
    { lockerId: 'LOCKER-A', seq: 1 },
    { lockerId: 'LOCKER-B', seq: 1 },
    { lockerId: 'LOCKER-C', seq: 1 },
    { lockerId: 'LOCKER-A', seq: 2 },
    { lockerId: 'LOCKER-B', seq: 2 },
    { lockerId: 'LOCKER-C', seq: 2 },
  ].map((cmd) =&gt; ({ ...cmd, groupId: 'all-lockers' }));

  const lockedGroups = new Set();
  const activeNow = new Set();
  let c2PeakConcurrentGroups = 0;
  const lockerSeen = { 'LOCKER-A': [], 'LOCKER-B': [], 'LOCKER-C': [] };
  const pendingFifo = [...fifoCommands];

  async function fifoWorker() {
    while (pendingFifo.length &gt; 0) {
      const idx = pendingFifo.findIndex((m) =&gt; !lockedGroups.has(m.groupId));
      if (idx === -1) {
        await sleep(5);
        continue;
      }
      const [msg] = pendingFifo.splice(idx, 1);
      lockedGroups.add(msg.groupId);
      activeNow.add(msg.lockerId);
      c2PeakConcurrentGroups = Math.max(c2PeakConcurrentGroups, activeNow.size);
      await sleep(35);
      lockerSeen[msg.lockerId].push(msg.seq);
      activeNow.delete(msg.lockerId);
      lockedGroups.delete(msg.groupId);
    }
  }
  await Promise.all([fifoWorker(), fifoWorker(), fifoWorker()]);
  const c2FifoOrderOk = Object.values(lockerSeen).every((arr) =&gt; arr.join(',') === '1,2');

  const c2Pass =
    c2PhotoExecs === 1 &amp;&amp;
    c2StaleHandleDeletes === 0 &amp;&amp;
    sqsMsg.deleted === true &amp;&amp;
    c2BatchFailedReturned === 1 &amp;&amp;
    c2WastedReprocesses === 0 &amp;&amp;
    c2PeakConcurrentGroups === 3 &amp;&amp;
    c2FifoOrderOk;

  // =========================================================================
  // TODO 3 (Lesson 7.3) — Apache Kafka: Partition Key, Consumer Group, Non-Blocking Retry/DLT &amp; Replay
  // INTENTIONAL BUGS:
  //   (a) key = null (round-robin) scatters one parcel across partitions, breaking ordering.
  //   (b) 5 consumers for 3 partitions leaves 2 IDLE; in-place retry &amp; poison block DC-OK.
  //   (c) cg-audit joins with auto.offset.reset = 'latest', missing all 9 historical events.
  // =========================================================================
  const NUM_PARTITIONS = 3;
  const partitions = [[], [], []];
  const parcelEvents = [
    { parcelId: 'DC-101', step: 1, type: 'created' },
    { parcelId: 'DC-102', step: 1, type: 'created' },
    { parcelId: 'DC-101', step: 2, type: 'picked_up' },
    { parcelId: 'DC-103', step: 1, type: 'created' },
    { parcelId: 'DC-102', step: 2, type: 'picked_up' },
    { parcelId: 'DC-101', step: 3, type: 'delivered' },
    { parcelId: 'DC-103', step: 2, type: 'picked_up' },
    { parcelId: 'DC-102', step: 3, type: 'delivered' },
    { parcelId: 'DC-103', step: 3, type: 'delivered' },
  ];
  parcelEvents.forEach((evt, i) =&gt; {
    const p = i % NUM_PARTITIONS; // WRONG: round-robin (key = null)
    partitions[p].push({ offset: partitions[p].length, key: null, value: JSON.stringify(evt) });
  });

  const parcelToPartition = new Map();
  let c3OrderViolations = 0;
  for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
    for (const rec of partitions[p]) {
      const { parcelId } = JSON.parse(rec.value);
      if (parcelToPartition.has(parcelId) &amp;&amp; parcelToPartition.get(parcelId) !== p) c3OrderViolations++;
      else parcelToPartition.set(parcelId, p);
    }
  }

  const c3ConsumerCount = 5; // WRONG: 5 consumers for 3 partitions -&gt; 2 IDLE
  const c3IdleConsumers = Math.max(0, c3ConsumerCount - NUM_PARTITIONS);

  const mixedLog = [
    { offset: 0, raw: '{broken-json' },
    { offset: 1, raw: JSON.stringify({ parcelId: 'DC-503', transientFail: true }) },
    { offset: 2, raw: JSON.stringify({ parcelId: 'DC-OK', transientFail: false }) },
  ];
  const c3Dlt = [];
  const c3RetryTopic = [];
  let c3HolBlocked = false;
  let c3HealthyHandledOrder = [];

  for (const rec of mixedLog) {
    try {
      const data = JSON.parse(rec.raw);
      if (data.transientFail) {
        c3HolBlocked = true; // WRONG: sleeping in-place blocks DC-OK behind it
        await sleep(60);
        c3HealthyHandledOrder.push('DC-503-after-block');
      } else {
        c3HealthyHandledOrder.push('DC-OK');
      }
    } catch {
      c3HolBlocked = true; // WRONG: poison record not routed to DLT
    }
  }

  const c3AuditAutoOffsetReset = 'latest'; // WRONG: misses history
  let c3AuditReplayed = 0;
  if (c3AuditAutoOffsetReset === 'earliest') {
    for (const part of partitions) c3AuditReplayed += part.length;
  }

  const c3Pass =
    c3OrderViolations === 0 &amp;&amp;
    c3IdleConsumers === 0 &amp;&amp;
    c3Dlt.length === 1 &amp;&amp;
    c3RetryTopic.length === 1 &amp;&amp;
    c3HolBlocked === false &amp;&amp;
    c3HealthyHandledOrder[0] === 'DC-OK' &amp;&amp;
    c3AuditReplayed === 9;

  // =========================================================================
  // TODO 4 (Lesson 7.4A) — 6-Gate Tool Picker &amp; Real BullMQ 5 Proof on Redis 8.2.2
  // INTENTIONAL BUGS:
  //   (a) pickQueueToolBroken suffers from Resume-Driven Development.
  //   (b) Real BullMQ queue omits deterministic jobId on reminders and omits retry/backoff on DC-FLAKY.
  // =========================================================================
  function pickQueueToolBroken(req) {
    if (req.peakJobsPerSec &lt;= 200 &amp;&amp; req.singleVps6Gb) return 'kafka';
    return 'bullmq';
  }
  const c4Student = pickQueueToolBroken({
    singleVps6Gb: true,
    nodeOnly: true,
    needsDelayedCancelById: true,
    polyglotRouting: false,
    serverlessZeroOps: false,
    multiDayReplay: false,
    peakJobsPerSec: 80,
  });
  const c4Polyglot = pickQueueToolBroken({
    singleVps6Gb: false,
    nodeOnly: false,
    needsDelayedCancelById: false,
    polyglotRouting: true,
    serverlessZeroOps: false,
    multiDayReplay: false,
    peakJobsPerSec: 300,
  });
  const c4Serverless = pickQueueToolBroken({
    singleVps6Gb: false,
    nodeOnly: true,
    needsDelayedCancelById: false,
    polyglotRouting: false,
    serverlessZeroOps: true,
    multiDayReplay: false,
    peakJobsPerSec: 150,
  });
  const c4Replay = pickQueueToolBroken({
    singleVps6Gb: false,
    nodeOnly: false,
    needsDelayedCancelById: false,
    polyglotRouting: false,
    serverlessZeroOps: false,
    multiDayReplay: true,
    peakJobsPerSec: 5000,
  });

  const q4 = new Queue('dc-c4-notify', { connection: producerConn, prefix: PREFIX });
  q4.on('error', () =&gt; {});
  queues.push(q4);
  let c4BurstDone = 0;
  let c4FlakyAttempts = 0;
  let c4FlakyCompleted = false;
  const w4 = new Worker(
    'dc-c4-notify',
    async (job) =&gt; {
      if (job.name === 'burst') {
        c4BurstDone++;
        return { ok: true };
      }
      if (job.name === 'flaky-mail') {
        c4FlakyAttempts++;
        if (c4FlakyAttempts === 1) throw new Error('SMTP_421_TRY_AGAIN');
        c4FlakyCompleted = true;
        return { ok: true };
      }
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 10 },
  );
  w4.on('error', () =&gt; {});
  workers.push(w4);

  // WRONG: no fixed jobId -&gt; getJob('remind-DC-801') returns null!
  await q4.add('remind-24h', { parcelId: 'DC-801' }, { delay: 60_000 });
  const c4DelayedBefore = (await q4.getJobCounts('delayed')).delayed;
  const foundRemind = await q4.getJob('remind-DC-801');
  if (foundRemind) await foundRemind.remove();
  const c4DelayedAfter = (await q4.getJobCounts('delayed')).delayed;

  await q4.addBulk(
    Array.from({ length: 40 }, (_, i) =&gt; ({
      name: 'burst',
      data: { i },
      opts: { removeOnComplete: { count: 100 } },
    })),
  );
  await q4.add('flaky-mail', { parcelId: 'DC-FLAKY' }, { attempts: 1 });
  await waitUntil(() =&gt; c4BurstDone === 40 &amp;&amp; c4FlakyAttempts &gt;= 1, 2500);
  await sleep(120);

  const c4Pass =
    c4Student === 'bullmq' &amp;&amp;
    c4Polyglot === 'rabbitmq' &amp;&amp;
    c4Serverless === 'sqs' &amp;&amp;
    c4Replay === 'kafka' &amp;&amp;
    c4DelayedBefore === 1 &amp;&amp;
    c4DelayedAfter === 0 &amp;&amp;
    c4BurstDone === 40 &amp;&amp;
    c4FlakyCompleted === true &amp;&amp;
    c4FlakyAttempts === 2;

  // =========================================================================
  // TODO 5 (Lesson 7.4B) — Port &amp; Adapter Pattern: Swap BullMQ &lt;-&gt; SQLite Without Changing Service
  // INTENTIONAL BUGS:
  //   (a) Business code calls BullMQ Queue directly instead of a narrow Port.
  //   (b) dc_jobs table omits UNIQUE(dedup_key), allowing duplicate rows for DC-901.
  // =========================================================================
  const q5 = new Queue('dc-c5-port', { connection: producerConn, prefix: PREFIX });
  q5.on('error', () =&gt; {});
  queues.push(q5);
  const c5BullDelivered = [];
  const w5 = new Worker(
    'dc-c5-port',
    async (job) =&gt; {
      c5BullDelivered.push(job.data.parcelId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  w5.on('error', () =&gt; {});
  workers.push(w5);

  const c5ServiceUsesPort = false; // WRONG: tightly coupled to BullMQ
  await q5.add('deliver', { parcelId: 'DC-901' }, { jobId: 'deliver-DC-901' });
  await q5.add('deliver', { parcelId: 'DC-901' }, { jobId: 'deliver-DC-901' });
  await q5.add('deliver', { parcelId: 'DC-902' }, { jobId: 'deliver-DC-902' });
  await waitUntil(() =&gt; c5BullDelivered.length &gt;= 2, 2000);

  const db5 = new DatabaseSync(':memory:');
  dbs.push(db5);
  db5.exec(&#96;
    CREATE TABLE dc_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dedup_key TEXT NOT NULL,
      parcel_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING'
    );
  &#96;);
  const insertBroken = db5.prepare('INSERT INTO dc_jobs (dedup_key, parcel_id, kind) VALUES (?, ?, ?)');
  insertBroken.run('deliver-DC-901', 'DC-901', 'deliver');
  insertBroken.run('deliver-DC-901', 'DC-901', 'deliver'); // Duplicate leaks in!
  insertBroken.run('deliver-DC-902', 'DC-902', 'deliver');
  insertBroken.run('deliver-DC-903', 'DC-903', 'deliver');
  const c5SqliteRows = db5.prepare("SELECT parcel_id FROM dc_jobs WHERE kind = 'deliver'").all();
  const c5SqliteDedupBlocked = c5SqliteRows.length === 3;
  const c5BullCancelled = false;
  const c5SqliteCancelled = false;

  const c5Pass =
    c5ServiceUsesPort === true &amp;&amp;
    c5BullDelivered.length === 3 &amp;&amp;
    c5BullCancelled === true &amp;&amp;
    c5SqliteRows.length === 3 &amp;&amp;
    c5SqliteDedupBlocked === true &amp;&amp;
    c5SqliteCancelled === true;

  // =========================================================================
  // AUTOMATED GRADER (DO NOT MODIFY)
  // =========================================================================
  const checks = [
    [
      'Check 1 (7.1 RabbitMQ Routing/Prefetch/DLX)',
      c1Pass,
      &#96;express=&#36;{c1Queues['q-express'].length} standard=&#36;{c1Queues['q-standard'].length} unroutable=&#36;{c1Queues['q-unroutable'].length} courierA=&#36;{c1CourierCounts.A} courierB=&#36;{c1CourierCounts.B} hotLoops=&#36;{c1HotLoops} recovered=&#36;{c1TransientRecovered} dlq=&#36;{c1Queues['q-dlq'].length}&#96;,
    ],
    [
      'Check 2 (7.2 SQS Heartbeat/Batch/FIFO)',
      c2Pass,
      &#96;photoExecs=&#36;{c2PhotoExecs} staleDeletes=&#36;{c2StaleHandleDeletes} deleted=&#36;{sqsMsg.deleted} batchFailed=&#36;{c2BatchFailedReturned} wasted=&#36;{c2WastedReprocesses} peakGroups=&#36;{c2PeakConcurrentGroups} fifoOrder=&#36;{c2FifoOrderOk}&#96;,
    ],
    [
      'Check 3 (7.3 Kafka Key/Group/Retry-DLT/Replay)',
      c3Pass,
      &#96;orderViolations=&#36;{c3OrderViolations} idleConsumers=&#36;{c3IdleConsumers} dlt=&#36;{c3Dlt.length} retryTopic=&#36;{c3RetryTopic.length} holBlocked=&#36;{c3HolBlocked} firstHandled=&#36;{c3HealthyHandledOrder[0] ?? 'none'} auditReplayed=&#36;{c3AuditReplayed}&#96;,
    ],
    [
      'Check 4 (7.4A Tool Picker &amp; BullMQ 5 Proof)',
      c4Pass,
      &#96;picks=&#36;{c4Student}/&#36;{c4Polyglot}/&#36;{c4Serverless}/&#36;{c4Replay} delayed=&#36;{c4DelayedBefore}-&gt;&#36;{c4DelayedAfter} burst=&#36;{c4BurstDone}/40 flaky=&#36;{c4FlakyCompleted}(attempts=&#36;{c4FlakyAttempts})&#96;,
    ],
    [
      'Check 5 (7.4B Port &amp; Adapter Swap)',
      c5Pass,
      &#96;usesPort=&#36;{c5ServiceUsesPort} bullDelivered=&#36;{c5BullDelivered.length} bullCancel=&#36;{c5BullCancelled} sqliteRows=&#36;{c5SqliteRows.length} sqliteDedup=&#36;{c5SqliteDedupBlocked} sqliteCancel=&#36;{c5SqliteCancelled}&#96;,
    ],
  ];

  console.log('=== DORMCOURIER — LAB CHƯƠNG 7 (BẢN KHỞI ĐẦU HỎNG) ===');
  let passed = 0;
  for (const [name, ok, detail] of checks) {
    if (ok) passed++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{name} | &#36;{detail}&#96;);
  }
  console.log(&#96;TỔNG KẾT: &#36;{passed}/&#36;{checks.length} PASS&#96;);
  if (passed !== checks.length) process.exitCode = 1;
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  for (const db of dbs) db.close();
  await r.tat().catch(() =&gt; {});
}</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — one run; timing-dependent courier counts on your machine may vary slightly, while all 5 <code>[FAIL]</code> verdicts stay identical):</p>
<div class="out">=== DORMCOURIER — LAB CHƯƠNG 7 (BẢN KHỞI ĐẦU HỎNG) ===
[FAIL] Check 1 (7.1 RabbitMQ Routing/Prefetch/DLX) | express=0 standard=2 unroutable=0 courierA=6 courierB=0 hotLoops=7 recovered=1 dlq=0
[FAIL] Check 2 (7.2 SQS Heartbeat/Batch/FIFO) | photoExecs=2 staleDeletes=1 deleted=true batchFailed=4 wasted=2 peakGroups=1 fifoOrder=true
[FAIL] Check 3 (7.3 Kafka Key/Group/Retry-DLT/Replay) | orderViolations=3 idleConsumers=2 dlt=0 retryTopic=0 holBlocked=true firstHandled=DC-503-after-block auditReplayed=0
[FAIL] Check 4 (7.4A Tool Picker &amp; BullMQ 5 Proof) | picks=kafka/bullmq/bullmq/bullmq delayed=1-&gt;1 burst=40/40 flaky=false(attempts=1)
[FAIL] Check 5 (7.4B Port &amp; Adapter Swap) | usesPort=false bullDelivered=2 bullCancel=false sqliteRows=4 sqliteDedup=false sqliteCancel=false
TỔNG KẾT: 0/5 PASS</div>

<h3>4. Three-tier hints — read one tier at a time only when stuck</h3>
<p>Attempt all five fixes on your own first. Only read Tier 1 if you get stuck; move to Tier 2 or Tier 3 only for the specific check blocking you.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Architectural direction (what each broker guarantees)</div><div class="lz-nsub">Check 1: AMQP topic wildcard <code>*</code> matches one segment, <code>#</code> matches zero or more; unroutable messages need an Alternate Exchange, fair dispatch needs <code>prefetch = 1</code>, and delayed retry needs a TTL Wait-Queue + DLX instead of <code>requeue = true</code>. Check 2: SQS does not auto-renew visibility like BullMQ locks — you need a heartbeat, partial batch responses, and per-entity <code>MessageGroupId</code>. Check 3: Kafka ordering only holds within one partition (use entity key), extra consumers sit idle, retries move off the main partition, and replay starts at offset <code>0</code>. Check 4 &amp; 5: filter by hard constraints first, then wrap vendor APIs behind a narrow domain Port.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Concrete APIs, parameters &amp; constraints</div><div class="lz-nsub">Check 1: bind <code>parcel.express.*</code>, set <code>c1AlternateExchange = 'q-unroutable'</code>, <code>c1Prefetch = 1</code>, push failures to <code>c1WaitQueue</code> with <code>readyAt = Date.now() + 30</code> and increment <code>xDeathRejected</code>; when <code>xDeathRejected &gt;= 2</code>, move to <code>c1Queues['q-dlq']</code>. Check 2: <code>setInterval(() =&gt; sqsChangeVisibility(m1.receiptHandle, VISIBILITY_MS), 30)</code> with <code>clearInterval</code> in <code>finally</code>; return <code>{ batchItemFailures: [{ itemIdentifier: rec.messageId }] }</code>; map FIFO <code>groupId: cmd.lockerId</code>. Check 3: use <code>hashPartition(evt.parcelId, NUM_PARTITIONS)</code>, <code>c3ConsumerCount = 3</code>, <code>try { JSON.parse } catch</code> → <code>c3Dlt.push</code>, <code>transientFail</code> → <code>c3RetryTopic.push</code>, and <code>c3AuditAutoOffsetReset = 'earliest'</code>. Check 4: add <code>jobId: 'remind-DC-801'</code> on <code>remind-24h</code> and <code>attempts: 3, backoff: { type: 'exponential', delay: 40 }</code> on <code>flaky-mail</code>. Check 5: create <code>ParcelDispatchService(port)</code> and add <code>UNIQUE</code> on <code>dc_jobs.dedup_key</code> + <code>INSERT OR IGNORE</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Subtle pitfalls right before checking the solution</div><div class="lz-nsub">Check 1: remember <code>MAX_REJECTED = 2</code> means 1 initial try + 2 retries = 3 total attempts before DLQ. Check 2: always clear the heartbeat timer inside <code>finally</code> so the script exits cleanly instead of hanging on an active interval. Check 3: check <code>JSON.parse</code> in its own <code>try/catch</code> before inspecting <code>data.transientFail</code> so invalid JSON goes straight to <code>.dlt</code>, never <code>.retry</code>. Check 4 &amp; 5: call <code>await w4.waitUntilReady()</code> / <code>await w5.waitUntilReady()</code> and use <code>removeOnComplete: { age: 3600, count: 500 }</code> on <code>bullmqAdapter</code> so BullMQ keeps the <code>jobId</code> dedup guard alive across duplicate enqueues.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<table>
  <thead><tr><th>Criterion</th><th>Max pts</th><th>Pass condition (measured automatically)</th></tr></thead>
  <tbody>
    <tr><td><strong>1. RabbitMQ Routing, Prefetch &amp; Wait-Queue DLX</strong></td><td>2.0</td><td><code>express=2</code>, <code>standard=2</code>, <code>unroutable=1</code>, <code>courierA&gt;=1</code>, <code>courierB&gt;=2</code>, <code>hotLoops=0</code>, <code>recovered=1</code>, <code>dlq=1</code>.</td></tr>
    <tr><td><strong>2. SQS Heartbeat, Partial Batch &amp; FIFO Sharding</strong></td><td>2.0</td><td><code>photoExecs=1</code>, <code>staleDeletes=0</code>, <code>deleted=true</code>, <code>batchFailed=1</code>, <code>wasted=0</code>, <code>peakGroups=3</code>, <code>fifoOrder=true</code>.</td></tr>
    <tr><td><strong>3. Kafka Key Ordering, Group, Retry/DLT &amp; Replay</strong></td><td>2.0</td><td><code>orderViolations=0</code>, <code>idleConsumers=0</code>, <code>dlt=1</code>, <code>retryTopic=1</code>, <code>holBlocked=false</code>, <code>firstHandled=DC-OK</code>, <code>auditReplayed=9</code>.</td></tr>
    <tr><td><strong>4. Six-Gate Tool Picker &amp; BullMQ 5 Proof</strong></td><td>2.0</td><td><code>picks=bullmq/rabbitmq/sqs/kafka</code>, <code>delayed=1-&gt;0</code>, <code>burst=40/40</code>, <code>flaky=true(attempts=2)</code> on live Redis 8.2.2.</td></tr>
    <tr><td><strong>5. Narrow Port &amp; Adapter Swap (BullMQ &amp; SQLite)</strong></td><td>2.0</td><td><code>usesPort=true</code>, <code>bullDelivered=3</code>, <code>bullCancel=true</code>, <code>sqliteRows=3</code>, <code>sqliteDedup=true</code>, <code>sqliteCancel=true</code>.</td></tr>
    <tr><td><strong>Total (Pass threshold: &ge; 8.0 / 10)</strong></td><td><strong>10.0</strong></td><td>Modifying grader checks or hardcoding metric variables scores <code>0</code> for that criterion.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your fixes against <code>chay/job-7-5-lab/02-loi-giai-chuan.mjs</code> below. Notice how every single check preserves the exact same grading block from the starter script while cleanly shutting down all BullMQ workers, queues, SQLite handles, and the temporary Redis server in <code>finally</code>:</p>

<pre><code class="language-javascript">// chay/job-7-5-lab/02-loi-giai-chuan.mjs
// REFERENCE SOLUTION — DormCourier (passes 5/5 on BullMQ 5 + Redis 8.2.2 + SQLite).
// Run: node chay/job-7-5-lab/02-loi-giai-chuan.mjs

import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18646;
const PREFIX = 'dormcourier-fixed';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script exceeded 18s — forcing exit');
  process.exit(1);
}, 18000);
guard.unref();

async function waitUntil(fn, timeoutMs = 4000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    if (await fn()) return;
    await sleep(20);
  }
}

function matchTopic(pattern, key) {
  const p = pattern.split('.');
  const k = key.split('.');
  const dfs = (i, j) =&gt; {
    if (i === p.length &amp;&amp; j === k.length) return true;
    if (i === p.length) return false;
    if (p[i] === '#') return dfs(i + 1, j) || (j &lt; k.length &amp;&amp; dfs(i, j + 1));
    if (j === k.length) return false;
    if (p[i] === '*' || p[i] === k[j]) return dfs(i + 1, j + 1);
    return false;
  };
  return dfs(0, 0);
}

function hashPartition(key, numPartitions) {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % numPartitions;
}

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '64mb', '--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };
const queues = [];
const workers = [];
const dbs = [];

try {
  // =========================================================================
  // FIX 1 (Lesson 7.1) — RabbitMQ: Topic Binding, Alternate Exchange, prefetch = 1 &amp; Wait-Queue TTL + DLX
  // =========================================================================
  const c1Bindings = [
    { queue: 'q-express', pattern: 'parcel.express.*' },
    { queue: 'q-standard', pattern: 'parcel.standard.#' },
  ];
  const c1AlternateExchange = 'q-unroutable';
  const c1Queues = { 'q-express': [], 'q-standard': [], 'q-unroutable': [], 'q-dlq': [] };

  function publishTopicC1(routingKey, payload) {
    const matched = c1Bindings.filter((b) =&gt; matchTopic(b.pattern, routingKey));
    if (matched.length === 0) {
      if (c1AlternateExchange) c1Queues[c1AlternateExchange].push({ routingKey, payload });
      return;
    }
    for (const b of matched) c1Queues[b.queue].push({ routingKey, payload });
  }

  publishTopicC1('parcel.express.created', { id: 'EX-1' });
  publishTopicC1('parcel.express.urgent', { id: 'EX-2' });
  publishTopicC1('parcel.standard.created', { id: 'ST-1' });
  publishTopicC1('parcel.standard.dorm.b2', { id: 'ST-2' });
  publishTopicC1('parcel.unknown.ping', { id: 'UN-1' });

  // prefetch = 1 shares work fairly between courier-A (30ms) and courier-B (10ms)
  const c1Prefetch = 1;
  const c1Work = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];
  const c1CourierCounts = { A: 0, B: 0 };
  if (c1Prefetch === 1) {
    const idx = { cur: 0 };
    const runCourier = async (name, ms) =&gt; {
      while (idx.cur &lt; c1Work.length) {
        const my = c1Work[idx.cur++];
        if (!my) break;
        await sleep(ms);
        c1CourierCounts[name]++;
      }
    };
    await Promise.all([runCourier('A', 30), runCourier('B', 10)]);
  }

  // nack(requeue=false) -&gt; Wait-Queue TTL (30ms) -&gt; DLX back to main; after 2 rejects (3rd attempt) -&gt; q-dlq
  const MAX_REJECTED = 2;
  let c1HotLoops = 0;
  let c1TransientRecovered = 0;
  const c1Main = [
    { id: 'PKG-FLAKY', mode: 'flaky', xDeathRejected: 0, readyAt: Date.now() },
    { id: 'PKG-POISON', mode: 'poison', xDeathRejected: 0, readyAt: Date.now() },
  ];
  const c1WaitQueue = [];
  let flakySeen = 0;

  while (c1Main.length &gt; 0 || c1WaitQueue.length &gt; 0) {
    const now = Date.now();
    for (let i = c1WaitQueue.length - 1; i &gt;= 0; i--) {
      if (c1WaitQueue[i].readyAt &lt;= now) c1Main.push(c1WaitQueue.splice(i, 1)[0]);
    }
    if (c1Main.length === 0) {
      await sleep(10);
      continue;
    }
    const msg = c1Main.shift();
    const failTransient = msg.mode === 'flaky' &amp;&amp; flakySeen === 0;
    const failPoison = msg.mode === 'poison';
    if (failTransient || failPoison) {
      if (failTransient) flakySeen++;
      if (msg.xDeathRejected &gt;= MAX_REJECTED) {
        c1Queues['q-dlq'].push(msg);
      } else {
        msg.xDeathRejected++;
        msg.readyAt = Date.now() + 30;
        c1WaitQueue.push(msg);
      }
      continue;
    }
    c1TransientRecovered++;
  }

  const c1Pass =
    c1Queues['q-express'].length === 2 &amp;&amp;
    c1Queues['q-standard'].length === 2 &amp;&amp;
    c1Queues['q-unroutable'].length === 1 &amp;&amp;
    c1CourierCounts.A &gt;= 1 &amp;&amp;
    c1CourierCounts.B &gt;= 2 &amp;&amp;
    c1HotLoops === 0 &amp;&amp;
    c1TransientRecovered === 1 &amp;&amp;
    c1Queues['q-dlq'].length === 1;

  // =========================================================================
  // FIX 2 (Lesson 7.2) — Cloud Queue (SQS): Heartbeat Visibility, Partial Batch &amp; FIFO by lockerId
  // =========================================================================
  const VISIBILITY_MS = 70;
  const sqsMsg = {
    id: 'PHOTO-01',
    visibleAt: Date.now(),
    activeHandle: null,
    receiveCount: 0,
    deleted: false,
  };
  let c2PhotoExecs = 0;
  let c2StaleHandleDeletes = 0;

  function sqsReceive(now) {
    if (sqsMsg.deleted || now &lt; sqsMsg.visibleAt) return null;
    sqsMsg.receiveCount++;
    sqsMsg.activeHandle = &#96;rh-&#36;{sqsMsg.receiveCount}&#96;;
    sqsMsg.visibleAt = now + VISIBILITY_MS;
    return { id: sqsMsg.id, receiptHandle: sqsMsg.activeHandle };
  }
  function sqsChangeVisibility(handle, extraMs) {
    const now = Date.now();
    // Mirror real SQS (MessageNotInflight): once VisibilityTimeout expires, the old handle cannot extend it
    if (sqsMsg.deleted || handle !== sqsMsg.activeHandle || now &gt;= sqsMsg.visibleAt) return false;
    sqsMsg.visibleAt = now + extraMs;
    return true;
  }
  function sqsDelete(handle) {
    if (handle !== sqsMsg.activeHandle) {
      // Mock returns false to count stale deletes; real SQS Standard can return HTTP 200
      // without deleting the copy held by another worker, so never rely on an error code to detect this.
      c2StaleHandleDeletes++;
      return false;
    }
    if (sqsMsg.deleted) return false;
    sqsMsg.deleted = true;
    return true;
  }

  const m1 = sqsReceive(Date.now());
  const wPhoto1 = (async () =&gt; {
    // Heartbeat ChangeMessageVisibility every 30ms (&lt; VISIBILITY_MS/2), always cleared in finally
    const hb = setInterval(() =&gt; sqsChangeVisibility(m1.receiptHandle, VISIBILITY_MS), 30);
    try {
      await sleep(140);
      c2PhotoExecs++;
      sqsDelete(m1.receiptHandle);
    } finally {
      clearInterval(hb);
    }
  })();
  await sleep(95); // Heartbeat keeps visibility alive -&gt; worker 2 receives null!
  const m2 = sqsReceive(Date.now());
  const wPhoto2 = m2
    ? (async () =&gt; {
        await sleep(30);
        c2PhotoExecs++;
        sqsDelete(m2.receiptHandle);
      })()
    : Promise.resolve();
  await Promise.all([wPhoto1, wPhoto2]);

  // Partial Batch Failure: return only failed messageId in batchItemFailures
  const batchRecords = [
    { messageId: 'B1', ok: true },
    { messageId: 'B2', ok: true },
    { messageId: 'B3', ok: false },
    { messageId: 'B4', ok: true },
  ];
  const processedCount = new Map();
  async function runBatchHandlerFixed(records) {
    const batchItemFailures = [];
    for (const rec of records) {
      try {
        if (!rec.ok) throw new Error(&#96;TRANSIENT_&#36;{rec.messageId}&#96;);
        processedCount.set(rec.messageId, (processedCount.get(rec.messageId) ?? 0) + 1);
      } catch {
        batchItemFailures.push({ itemIdentifier: rec.messageId });
      }
    }
    return { batchItemFailures };
  }
  const firstBatchRes = await runBatchHandlerFixed(batchRecords);
  const c2BatchFailedReturned = firstBatchRes.batchItemFailures.length;
  const retryIds = new Set(firstBatchRes.batchItemFailures.map((x) =&gt; x.itemIdentifier));
  const retryBatch = batchRecords.filter((r) =&gt; retryIds.has(r.messageId)).map((r) =&gt; ({ ...r, ok: true }));
  await runBatchHandlerFixed(retryBatch);
  let c2WastedReprocesses = 0;
  for (const [, cnt] of processedCount) if (cnt &gt; 1) c2WastedReprocesses += cnt - 1;

  // FIFO Queue: shard MessageGroupId by cmd.lockerId -&gt; 3 lockers run concurrently while keeping 1-&gt;2 order
  const fifoCommands = [
    { lockerId: 'LOCKER-A', seq: 1 },
    { lockerId: 'LOCKER-B', seq: 1 },
    { lockerId: 'LOCKER-C', seq: 1 },
    { lockerId: 'LOCKER-A', seq: 2 },
    { lockerId: 'LOCKER-B', seq: 2 },
    { lockerId: 'LOCKER-C', seq: 2 },
  ].map((cmd) =&gt; ({ ...cmd, groupId: cmd.lockerId }));

  const lockedGroups = new Set();
  const activeNow = new Set();
  let c2PeakConcurrentGroups = 0;
  const lockerSeen = { 'LOCKER-A': [], 'LOCKER-B': [], 'LOCKER-C': [] };
  const pendingFifo = [...fifoCommands];

  async function fifoWorker() {
    while (pendingFifo.length &gt; 0) {
      const idx = pendingFifo.findIndex((m) =&gt; !lockedGroups.has(m.groupId));
      if (idx === -1) {
        await sleep(5);
        continue;
      }
      const [msg] = pendingFifo.splice(idx, 1);
      lockedGroups.add(msg.groupId);
      activeNow.add(msg.lockerId);
      c2PeakConcurrentGroups = Math.max(c2PeakConcurrentGroups, activeNow.size);
      await sleep(35);
      lockerSeen[msg.lockerId].push(msg.seq);
      activeNow.delete(msg.lockerId);
      lockedGroups.delete(msg.groupId);
    }
  }
  await Promise.all([fifoWorker(), fifoWorker(), fifoWorker()]);
  const c2FifoOrderOk = Object.values(lockerSeen).every((arr) =&gt; arr.join(',') === '1,2');

  const c2Pass =
    c2PhotoExecs === 1 &amp;&amp;
    c2StaleHandleDeletes === 0 &amp;&amp;
    sqsMsg.deleted === true &amp;&amp;
    c2BatchFailedReturned === 1 &amp;&amp;
    c2WastedReprocesses === 0 &amp;&amp;
    c2PeakConcurrentGroups === 3 &amp;&amp;
    c2FifoOrderOk;

  // =========================================================================
  // FIX 3 (Lesson 7.3) — Apache Kafka: Partition Key, 3 Consumers/3 Partitions, Non-Blocking Retry/DLT &amp; Replay
  // =========================================================================
  const NUM_PARTITIONS = 3;
  const partitions = [[], [], []];
  const parcelEvents = [
    { parcelId: 'DC-101', step: 1, type: 'created' },
    { parcelId: 'DC-102', step: 1, type: 'created' },
    { parcelId: 'DC-101', step: 2, type: 'picked_up' },
    { parcelId: 'DC-103', step: 1, type: 'created' },
    { parcelId: 'DC-102', step: 2, type: 'picked_up' },
    { parcelId: 'DC-101', step: 3, type: 'delivered' },
    { parcelId: 'DC-103', step: 2, type: 'picked_up' },
    { parcelId: 'DC-102', step: 3, type: 'delivered' },
    { parcelId: 'DC-103', step: 3, type: 'delivered' },
  ];
  for (const evt of parcelEvents) {
    const p = hashPartition(evt.parcelId, NUM_PARTITIONS);
    partitions[p].push({ offset: partitions[p].length, key: evt.parcelId, value: JSON.stringify(evt) });
  }

  const parcelToPartition = new Map();
  let c3OrderViolations = 0;
  for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
    for (const rec of partitions[p]) {
      const { parcelId } = JSON.parse(rec.value);
      if (parcelToPartition.has(parcelId) &amp;&amp; parcelToPartition.get(parcelId) !== p) c3OrderViolations++;
      else parcelToPartition.set(parcelId, p);
    }
  }

  const c3ConsumerCount = 3;
  const c3IdleConsumers = Math.max(0, c3ConsumerCount - NUM_PARTITIONS);

  const mixedLog = [
    { offset: 0, raw: '{broken-json' },
    { offset: 1, raw: JSON.stringify({ parcelId: 'DC-503', transientFail: true }) },
    { offset: 2, raw: JSON.stringify({ parcelId: 'DC-OK', transientFail: false }) },
  ];
  const c3Dlt = [];
  const c3RetryTopic = [];
  let c3HolBlocked = false;
  const c3HealthyHandledOrder = [];

  for (const rec of mixedLog) {
    let data;
    try {
      data = JSON.parse(rec.raw);
    } catch {
      c3Dlt.push({ offset: rec.offset, reason: 'INVALID_JSON', raw: rec.raw });
      continue; // Commit offset + 1 after routing to .dlt
    }
    if (data.transientFail) {
      c3RetryTopic.push({ offset: rec.offset, parcelId: data.parcelId, attempt: 1 });
      continue; // Non-blocking: DC-OK proceeds immediately
    }
    c3HealthyHandledOrder.push(data.parcelId);
  }

  const c3AuditAutoOffsetReset = 'earliest';
  let c3AuditReplayed = 0;
  if (c3AuditAutoOffsetReset === 'earliest') {
    for (const part of partitions) c3AuditReplayed += part.length;
  }

  const c3Pass =
    c3OrderViolations === 0 &amp;&amp;
    c3IdleConsumers === 0 &amp;&amp;
    c3Dlt.length === 1 &amp;&amp;
    c3RetryTopic.length === 1 &amp;&amp;
    c3HolBlocked === false &amp;&amp;
    c3HealthyHandledOrder[0] === 'DC-OK' &amp;&amp;
    c3AuditReplayed === 9;

  // =========================================================================
  // FIX 4 (Lesson 7.4A) — Constraint-First Tool Picker &amp; Real BullMQ 5 Proof on Redis 8.2.2
  // =========================================================================
  function pickQueueToolFixed(req) {
    if (req.multiDayReplay) return 'kafka';
    if (req.serverlessZeroOps) return 'sqs';
    if (req.polyglotRouting || !req.nodeOnly) return 'rabbitmq';
    return 'bullmq';
  }
  const c4Student = pickQueueToolFixed({
    singleVps6Gb: true,
    nodeOnly: true,
    needsDelayedCancelById: true,
    polyglotRouting: false,
    serverlessZeroOps: false,
    multiDayReplay: false,
    peakJobsPerSec: 80,
  });
  const c4Polyglot = pickQueueToolFixed({
    singleVps6Gb: false,
    nodeOnly: false,
    needsDelayedCancelById: false,
    polyglotRouting: true,
    serverlessZeroOps: false,
    multiDayReplay: false,
    peakJobsPerSec: 300,
  });
  const c4Serverless = pickQueueToolFixed({
    singleVps6Gb: false,
    nodeOnly: true,
    needsDelayedCancelById: false,
    polyglotRouting: false,
    serverlessZeroOps: true,
    multiDayReplay: false,
    peakJobsPerSec: 150,
  });
  const c4Replay = pickQueueToolFixed({
    singleVps6Gb: false,
    nodeOnly: false,
    needsDelayedCancelById: false,
    polyglotRouting: false,
    serverlessZeroOps: false,
    multiDayReplay: true,
    peakJobsPerSec: 5000,
  });

  const q4 = new Queue('dc-c4-notify', { connection: producerConn, prefix: PREFIX });
  q4.on('error', () =&gt; {});
  queues.push(q4);
  let c4BurstDone = 0;
  let c4FlakyAttempts = 0;
  let c4FlakyCompleted = false;
  const w4 = new Worker(
    'dc-c4-notify',
    async (job) =&gt; {
      if (job.name === 'burst') {
        c4BurstDone++;
        return { ok: true };
      }
      if (job.name === 'flaky-mail') {
        c4FlakyAttempts++;
        if (c4FlakyAttempts === 1) throw new Error('SMTP_421_TRY_AGAIN');
        c4FlakyCompleted = true;
        return { ok: true };
      }
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 10 },
  );
  w4.on('error', () =&gt; {});
  workers.push(w4);
  await w4.waitUntilReady();

  // Deterministic jobId lets us cancel the 24h reminder cleanly
  await q4.add('remind-24h', { parcelId: 'DC-801' }, { jobId: 'remind-DC-801', delay: 60_000 });
  const c4DelayedBefore = (await q4.getJobCounts('delayed')).delayed;
  const foundRemind = await q4.getJob('remind-DC-801');
  if (foundRemind) await foundRemind.remove();
  const c4DelayedAfter = (await q4.getJobCounts('delayed')).delayed;

  await q4.addBulk(
    Array.from({ length: 40 }, (_, i) =&gt; ({
      name: 'burst',
      data: { i },
      opts: { removeOnComplete: { count: 100 } },
    })),
  );
  await q4.add(
    'flaky-mail',
    { parcelId: 'DC-FLAKY' },
    { attempts: 3, backoff: { type: 'exponential', delay: 40 }, removeOnComplete: { count: 100 } },
  );
  await waitUntil(() =&gt; c4BurstDone === 40 &amp;&amp; c4FlakyCompleted === true, 3000);

  const c4Pass =
    c4Student === 'bullmq' &amp;&amp;
    c4Polyglot === 'rabbitmq' &amp;&amp;
    c4Serverless === 'sqs' &amp;&amp;
    c4Replay === 'kafka' &amp;&amp;
    c4DelayedBefore === 1 &amp;&amp;
    c4DelayedAfter === 0 &amp;&amp;
    c4BurstDone === 40 &amp;&amp;
    c4FlakyCompleted === true &amp;&amp;
    c4FlakyAttempts === 2;

  // =========================================================================
  // FIX 5 (Lesson 7.4B) — Narrow Port &amp; Adapter: Same ParcelDispatchService on BullMQ 5 and SQLite
  // =========================================================================
  class ParcelDispatchService {
    constructor(port) {
      this.port = port;
    }
    async dispatchSampleBatch() {
      await this.port.enqueueDelivery('DC-901');
      await this.port.enqueueDelivery('DC-901'); // Duplicate -&gt; blocked by adapter
      await this.port.enqueueDelivery('DC-902');
      await this.port.enqueueDelivery('DC-903');
      await this.port.scheduleReminder('DC-901', 60_000);
      return await this.port.cancelReminder('DC-901');
    }
  }

  // Adapter 1: real BullMQ 5 on Redis 8.2.2
  const q5 = new Queue('dc-c5-port', { connection: producerConn, prefix: PREFIX });
  q5.on('error', () =&gt; {});
  queues.push(q5);
  const c5BullDelivered = [];
  const w5 = new Worker(
    'dc-c5-port',
    async (job) =&gt; {
      if (job.name === 'deliver') c5BullDelivered.push(job.data.parcelId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  w5.on('error', () =&gt; {});
  workers.push(w5);
  await w5.waitUntilReady();

  const bullmqAdapter = {
    async enqueueDelivery(parcelId) {
      await q5.add(
        'deliver',
        { parcelId },
        { jobId: &#96;deliver-&#36;{parcelId}&#96;, removeOnComplete: { age: 3600, count: 500 } },
      );
    },
    async scheduleReminder(parcelId, delayMs) {
      await q5.add('remind', { parcelId }, { jobId: &#96;remind-&#36;{parcelId}&#96;, delay: delayMs });
    },
    async cancelReminder(parcelId) {
      const job = await q5.getJob(&#96;remind-&#36;{parcelId}&#96;);
      if (!job) return false;
      await job.remove();
      return (await q5.getJob(&#96;remind-&#36;{parcelId}&#96;)) == null;
    },
  };

  // Adapter 2: zero-Redis SQLite fallback with UNIQUE(dedup_key)
  const db5 = new DatabaseSync(':memory:');
  dbs.push(db5);
  db5.exec(&#96;
    CREATE TABLE dc_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dedup_key TEXT NOT NULL UNIQUE,
      parcel_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING'
    );
  &#96;);
  const ins5 = db5.prepare('INSERT OR IGNORE INTO dc_jobs (dedup_key, parcel_id, kind) VALUES (?, ?, ?)');
  const del5 = db5.prepare('DELETE FROM dc_jobs WHERE dedup_key = ?');

  const sqliteAdapter = {
    async enqueueDelivery(parcelId) {
      ins5.run(&#96;deliver-&#36;{parcelId}&#96;, parcelId, 'deliver');
    },
    async scheduleReminder(parcelId) {
      ins5.run(&#96;remind-&#36;{parcelId}&#96;, parcelId, 'remind');
    },
    async cancelReminder(parcelId) {
      return del5.run(&#96;remind-&#36;{parcelId}&#96;).changes === 1;
    },
  };

  const c5ServiceUsesPort = true;
  const svcBull = new ParcelDispatchService(bullmqAdapter);
  const c5BullCancelled = await svcBull.dispatchSampleBatch();
  await waitUntil(() =&gt; c5BullDelivered.length === 3, 2000);

  const svcSqlite = new ParcelDispatchService(sqliteAdapter);
  const c5SqliteCancelled = await svcSqlite.dispatchSampleBatch();
  const c5SqliteRows = db5.prepare("SELECT parcel_id FROM dc_jobs WHERE kind = 'deliver'").all();
  const c5SqliteDedupBlocked = c5SqliteRows.length === 3;

  const c5Pass =
    c5ServiceUsesPort === true &amp;&amp;
    c5BullDelivered.length === 3 &amp;&amp;
    c5BullCancelled === true &amp;&amp;
    c5SqliteRows.length === 3 &amp;&amp;
    c5SqliteDedupBlocked === true &amp;&amp;
    c5SqliteCancelled === true;

  // =========================================================================
  // AUTOMATED GRADER (IDENTICAL TO STARTER)
  // =========================================================================
  const checks = [
    [
      'Check 1 (7.1 RabbitMQ Routing/Prefetch/DLX)',
      c1Pass,
      &#96;express=&#36;{c1Queues['q-express'].length} standard=&#36;{c1Queues['q-standard'].length} unroutable=&#36;{c1Queues['q-unroutable'].length} courierA=&#36;{c1CourierCounts.A} courierB=&#36;{c1CourierCounts.B} hotLoops=&#36;{c1HotLoops} recovered=&#36;{c1TransientRecovered} dlq=&#36;{c1Queues['q-dlq'].length}&#96;,
    ],
    [
      'Check 2 (7.2 SQS Heartbeat/Batch/FIFO)',
      c2Pass,
      &#96;photoExecs=&#36;{c2PhotoExecs} staleDeletes=&#36;{c2StaleHandleDeletes} deleted=&#36;{sqsMsg.deleted} batchFailed=&#36;{c2BatchFailedReturned} wasted=&#36;{c2WastedReprocesses} peakGroups=&#36;{c2PeakConcurrentGroups} fifoOrder=&#36;{c2FifoOrderOk}&#96;,
    ],
    [
      'Check 3 (7.3 Kafka Key/Group/Retry-DLT/Replay)',
      c3Pass,
      &#96;orderViolations=&#36;{c3OrderViolations} idleConsumers=&#36;{c3IdleConsumers} dlt=&#36;{c3Dlt.length} retryTopic=&#36;{c3RetryTopic.length} holBlocked=&#36;{c3HolBlocked} firstHandled=&#36;{c3HealthyHandledOrder[0] ?? 'none'} auditReplayed=&#36;{c3AuditReplayed}&#96;,
    ],
    [
      'Check 4 (7.4A Tool Picker &amp; BullMQ 5 Proof)',
      c4Pass,
      &#96;picks=&#36;{c4Student}/&#36;{c4Polyglot}/&#36;{c4Serverless}/&#36;{c4Replay} delayed=&#36;{c4DelayedBefore}-&gt;&#36;{c4DelayedAfter} burst=&#36;{c4BurstDone}/40 flaky=&#36;{c4FlakyCompleted}(attempts=&#36;{c4FlakyAttempts})&#96;,
    ],
    [
      'Check 5 (7.4B Port &amp; Adapter Swap)',
      c5Pass,
      &#96;usesPort=&#36;{c5ServiceUsesPort} bullDelivered=&#36;{c5BullDelivered.length} bullCancel=&#36;{c5BullCancelled} sqliteRows=&#36;{c5SqliteRows.length} sqliteDedup=&#36;{c5SqliteDedupBlocked} sqliteCancel=&#36;{c5SqliteCancelled}&#96;,
    ],
  ];

  console.log('=== DORMCOURIER — LAB CHƯƠNG 7 (LỜI GIẢI CHUẨN) ===');
  let passed = 0;
  for (const [name, ok, detail] of checks) {
    if (ok) passed++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{name} | &#36;{detail}&#96;);
  }
  console.log(&#96;TỔNG KẾT: &#36;{passed}/&#36;{checks.length} PASS&#96;);
  if (passed !== checks.length) process.exitCode = 1;
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  for (const db of dbs) db.close();
  await r.tat().catch(() =&gt; {});
}</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — one run; <code>courierA</code>/<code>courierB</code> split reflects the 30ms vs 10ms pace):</p>
<div class="out">=== DORMCOURIER — LAB CHƯƠNG 7 (LỜI GIẢI CHUẨN) ===
[PASS] Check 1 (7.1 RabbitMQ Routing/Prefetch/DLX) | express=2 standard=2 unroutable=1 courierA=2 courierB=4 hotLoops=0 recovered=1 dlq=1
[PASS] Check 2 (7.2 SQS Heartbeat/Batch/FIFO) | photoExecs=1 staleDeletes=0 deleted=true batchFailed=1 wasted=0 peakGroups=3 fifoOrder=true
[PASS] Check 3 (7.3 Kafka Key/Group/Retry-DLT/Replay) | orderViolations=0 idleConsumers=0 dlt=1 retryTopic=1 holBlocked=false firstHandled=DC-OK auditReplayed=9
[PASS] Check 4 (7.4A Tool Picker &amp; BullMQ 5 Proof) | picks=bullmq/rabbitmq/sqs/kafka delayed=1-&gt;0 burst=40/40 flaky=true(attempts=2)
[PASS] Check 5 (7.4B Port &amp; Adapter Swap) | usesPort=true bullDelivered=3 bullCancel=true sqliteRows=3 sqliteDedup=true sqliteCancel=true
TỔNG KẾT: 5/5 PASS</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Domain Service</span><span class="lz-v"><code>ParcelDispatchService</code> speaks only domain intents (<code>enqueueDelivery</code>, <code>scheduleReminder</code>, <code>cancelReminder</code>) — zero broker SDK imports.</span></div>
  <div class="lz-layer"><span class="lz-k">Adapter Boundary</span><span class="lz-v">Swappable <code>BullMQDeliveryAdapter</code> (Redis <code>jobId</code> + retention), <code>SqliteOutboxAdapter</code> (<code>UNIQUE(dedup_key)</code>), or future RabbitMQ/SQS/Kafka adapters.</span></div>
  <div class="lz-layer"><span class="lz-k">Broker Mechanics</span><span class="lz-v">RabbitMQ (Topic + AE + <code>prefetch=1</code> + TTL/DLX), SQS (Heartbeat + Partial Batch + FIFO groups), Kafka (Key hash + <code>.retry</code>/<code>.dlt</code> + Replay).</span></div>
  <div class="lz-layer"><span class="lz-k">Safety &amp; Durability</span><span class="lz-v">Redis <code>noeviction</code>, PostgreSQL Outbox (Ch. 6), consumer-side idempotency keys (Stripe 2017), and monitored DLQ/DLT alerts (GitLab 2017).</span></div>
  <div class="lz-layer"><span class="lz-k">Decision Governance</span><span class="lz-v">6-Gate ADR with quantitative <strong>Revisit Triggers</strong> so you adopt RabbitMQ, SQS, or Kafka only when real constraints demand it.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaky Abstraction ("universal mega-queue" interface) &amp; real-world broker differences.</strong> Do not try to expose Kafka partition offsets, RabbitMQ routing keys, SQS visibility timeouts, and BullMQ <code>FlowProducer</code> trees through one giant shared interface — that leaks every broker's quirks into business code and gives you the worst of all worlds. Keep the Port focused on <em>domain capabilities</em> (<code>enqueueDelivery</code>, <code>scheduleReminder</code>, <code>cancelReminder</code>), and accept that some capabilities (like cancelling a 24-hour reminder by ID) belong natively in BullMQ or a database table + EventBridge Scheduler rather than raw SQS (which caps <code>DelaySeconds</code> at 900s) or raw Kafka.</p></div>

<h3>🚀 Stretch challenges (for going further)</h3>
<ol>
  <li><strong>Prove Kafka's partition-count resize trap:</strong> In a copy of <code>02-loi-giai-chuan.mjs</code>, add a fourth partition (<code>NUM_PARTITIONS = 4</code>) halfway through publishing <code>parcelEvents</code> and check <code>c3OrderViolations</code>. Watch <code>hashPartition(parcelId, 4)</code> scatter existing parcel IDs onto new partitions — confirming Lesson 7.3's rule to pick a generous multiple (e.g., 6 or 12) up front.</li>
  <li><strong>Trigger a real SQS visibility race with a slow heartbeat:</strong> In Fix 2, change the heartbeat interval from <code>30ms</code> to <code>90ms</code> (longer than <code>VISIBILITY_MS = 70ms</code>). Because <code>sqsChangeVisibility</code> checks <code>now &gt;= sqsMsg.visibleAt</code> (mirroring real SQS rejecting expired handles with <code>MessageNotInflight</code>), the late heartbeat at 90ms returns <code>false</code>, worker 2 polls the message at 95ms, <code>c2PhotoExecs</code> jumps to <code>2</code>, and <code>c2StaleHandleDeletes</code> jumps to <code>1</code> — proving why heartbeat intervals must stay comfortably below half of <code>VisibilityTimeout</code> (and why blocking the Node.js event loop kills heartbeats!).</li>
  <li><strong>Add a <code>RabbitMQStubAdapter</code> to Check 5:</strong> Write a third adapter implementing the exact same <code>DeliveryDispatcherPort</code> methods over the Topic/DLX simulator from Check 1 and pass it into the unmodified <code>ParcelDispatchService</code> — proving true 3-way portability.</li>
</ol>

<h3>🛠 Course project · Milestone 7 — Broker ADR, Narrow Port &amp; Adapter, and Capacity Proof</h3>
<p>Now apply all of Chapter 7 to the capstone project you registered in <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Lesson 0.8</a>, building directly on top of your <a href="/courses/background-jobs/learn?lessonSlug=job-6-5-lab">Milestone 6</a> repository (tag <code>milestone-6</code>). You do <strong>not</strong> need to replace BullMQ with RabbitMQ or Kafka just to look impressive — in fact, proving with an ADR and real benchmark that BullMQ 5 is the right fit for a single-VPS Node.js stack (while decoupling your services so you <em>could</em> migrate cleanly later) is what senior interviewers want to see. Deeper KafkaJS internals and Debezium CDC streaming will be taught in depth in <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Kafka 6.3</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Kafka 7.3</a>.</p>

<table>
  <thead><tr><th>Capstone project topic</th><th>What you add in Milestone 7</th></tr></thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Recommended)</strong></td><td>Write <code>ADR-004</code> defending BullMQ 5 on Redis for FPTU lab bookings (24h reminder cancel by <code>jobId</code>, 1 VPS 6 GB RAM) with explicit Revisit Triggers (e.g., adding a Spring Boot IoT collector → RabbitMQ; 7-day multi-team sensor replay → Outbox → Kafka); wrap BullMQ behind <code>NotificationQueuePort</code> and prove swapping with a SQLite fallback; run a 100+ job burst benchmark recording Redis RAM.</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td>Document why SQS alone cannot cancel 24h appointment reminders (900s delay cap) without EventBridge Scheduler, justifying BullMQ + PostgreSQL Outbox in <code>ADR-004</code>; extract <code>ReminderDispatchPort</code>; benchmark peak morning clinic booking bursts.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td>Write <code>ADR-004</code> comparing BullMQ vs RabbitMQ vs Kafka for checkout events, noting when multi-team analytics/fraud replay triggers migrating the Outbox Relay target to Kafka; isolate <code>OrderEventPort</code> behind BullMQ &amp; SQLite adapters; run a flash-sale burst proof.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td>Justify BullMQ for cohort emails and scheduled drip reminders on one VPS in <code>ADR-004</code>; extract <code>EnrollmentQueuePort</code> decoupled from BullMQ internals; document the Strangler Fig migration path if a separate Python AI-grading service joins via RabbitMQ.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td>Write <code>ADR-004</code> explaining why BullMQ + Outbox handles release workflows cleanly (avoiding extra broker RAM on a 6 GB VPS like cuongthai.com); decouple <code>ReleaseDispatchPort</code> and prove zero-Redis SQLite test portability + burst benchmark.</td></tr>
    <tr><td><strong>6. Self-chosen topic</strong></td><td>Write a 1-page queue ADR with quantitative Revisit Triggers, isolate business services behind a narrow Port with 2 runnable adapters (BullMQ + SQLite), and commit a repeatable capacity benchmark script.</td></tr>
  </tbody>
</table>

<h4>Four mandatory requirements for Milestone 7</h4>
<ol>
  <li><strong>Architecture Decision Record (<code>docs/adr/ADR-004-queue-technology.md</code>):</strong> Evaluate Postgres Queue, BullMQ 5, RabbitMQ, Amazon SQS, and Apache Kafka against your project's real constraints (RAM, team language, delayed-cancel needs, replay, ops budget), state your chosen stack clearly, and define at least <strong>three quantitative Revisit Triggers</strong>.</li>
  <li><strong>Narrow Queue Port &amp; Two Runnable Adapters (<code>src/ports/</code> &amp; <code>src/adapters/</code>):</strong> Refactor your core service so it has zero direct <code>import ... from 'bullmq'</code> statements. Implement both <code>BullMQAdapter</code> (real Redis <code>noeviction</code>) and <code>SqliteFallbackAdapter</code> (<code>node:sqlite</code> with <code>UNIQUE(dedup_key)</code>) satisfying identical dedup and reminder-cancellation behavior.</li>
  <li><strong>Live Capacity &amp; Memory Proof (<code>scripts/verify-milestone-7.mjs</code>):</strong> Benchmark at least 100 burst jobs on real BullMQ 5 + Redis, logging elapsed time, jobs/second, Redis <code>used_memory_human</code> before/after, and verifying the same service passes on both adapters with zero edits.</li>
  <li><strong>Strangler Fig Migration Path (<code>docs/broker-migration-path.md</code>):</strong> Explain in half a page how your Milestone 6 <code>outbox_events</code> table lets you point the Outbox Relay at RabbitMQ, SQS, or Kafka later without changing a single HTTP controller or domain transaction.</li>
</ol>

<h4>Minimal working example — sample topic “CourtSlot Notify” (Milestone 6 → Milestone 7)</h4>
<p class="note-ct">Continuing directly from Milestone 6 of the badminton court booking sample (<code>chay/job-6-5-lab/03-moc-du-an-6-mau.mjs</code>), below is the runnable Milestone 7 upgrade (<code>chay/job-7-5-lab/03-moc-du-an-7-mau.mjs</code>) on Redis port <code>18647</code>. It verifies CourtSlot Notify's <code>ADR-004</code> triggers programmatically, runs the exact same <code>CourtSlotNotificationService</code> unmodified across real BullMQ 5 and SQLite adapters, and benchmarks a 100-job burst with live Redis memory readings.</p>

<pre><code class="language-javascript">// chay/job-7-5-lab/03-moc-du-an-7-mau.mjs
// MINIMAL RUNNABLE EXAMPLE for Milestone 7 — Sample topic: "CourtSlot Notify" (Badminton court booking).
// Continues directly from Milestone 6 (chay/job-6-5-lab/03-moc-du-an-6-mau.mjs) with 3 Chapter 7 pillars:
//   1. Self-checked ADR-004: picks BullMQ 5 for 1-VPS 6 GB RAM Node.js stack + verifies Revisit Triggers
//   2. Narrow Port &amp; Adapter: unmodified CourtSlotNotificationService runs on both BullMQ 5 and SQLite
//   3. Live Capacity Proof: 100-job burst + Redis RAM (noeviction) + 24h reminder cancel by jobId
// Run: node chay/job-7-5-lab/03-moc-du-an-7-mau.mjs

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18647;
const PREFIX = 'courtslot-m7';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script exceeded 16s — forcing exit');
  process.exit(1);
}, 16000);
guard.unref();

async function waitUntil(fn, timeoutMs = 4000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    if (await fn()) return;
    await sleep(20);
  }
}

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '64mb', '--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };
const infoCli = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
const db = new DatabaseSync(':memory:');
const queues = [];
const workers = [];

try {
  // 1. ADR-004 Decision Gate &amp; Revisit Triggers for CourtSlot Notify
  function evaluateAdr(profile) {
    if (profile.needsMultiDayReplay || profile.independentConsumerGroups &gt;= 3) return 'kafka';
    if (profile.serverlessLambdaOnly) return 'sqs';
    if (profile.nonNodeServices &gt; 0) return 'rabbitmq';
    return 'bullmq';
  }
  const currentChoice = evaluateAdr({
    needsMultiDayReplay: false,
    independentConsumerGroups: 2,
    serverlessLambdaOnly: false,
    nonNodeServices: 0,
  });
  const triggerJava = evaluateAdr({
    needsMultiDayReplay: false,
    independentConsumerGroups: 2,
    serverlessLambdaOnly: false,
    nonNodeServices: 1, // Adding a Spring Boot service triggers RabbitMQ revisit
  });
  const triggerReplay = evaluateAdr({
    needsMultiDayReplay: true,
    independentConsumerGroups: 4,
    serverlessLambdaOnly: false,
    nonNodeServices: 1, // 7-day replay for 4 teams triggers Kafka revisit
  });

  // 2. Narrow Port &amp; Adapter: CourtSlotNotificationService NEVER imports bullmq/sqlite
  class CourtSlotNotificationService {
    constructor(queuePort) {
      this.queuePort = queuePort;
    }
    async onBookingConfirmed(bookingId, email) {
      await this.queuePort.enqueueConfirmation(bookingId, email);
      await this.queuePort.enqueueConfirmation(bookingId, email); // Duplicate call -&gt; must dedup
      await this.queuePort.schedule24hReminder(bookingId, 60_000);
    }
    async onBookingCancelled(bookingId) {
      return await this.queuePort.cancel24hReminder(bookingId);
    }
  }

  // Adapter A: real BullMQ 5 on Redis 8.2.2
  const qCourt = new Queue('courtslot-m7-notify', { connection: producerConn, prefix: PREFIX });
  qCourt.on('error', () =&gt; {});
  queues.push(qCourt);
  const bullSent = [];
  let burstDone = 0;
  const wCourt = new Worker(
    'courtslot-m7-notify',
    async (job) =&gt; {
      if (job.name === 'confirm-email') bullSent.push(job.data.bookingId);
      if (job.name === 'burst') burstDone++;
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 10 },
  );
  wCourt.on('error', () =&gt; {});
  workers.push(wCourt);

  const bullAdapter = {
    async enqueueConfirmation(bookingId, email) {
      await qCourt.add(
        'confirm-email',
        { bookingId, email },
        { jobId: &#96;confirm-&#36;{bookingId}&#96;, removeOnComplete: { age: 3600, count: 500 } },
      );
    },
    async schedule24hReminder(bookingId, delayMs) {
      await qCourt.add('remind-24h', { bookingId }, { jobId: &#96;remind-&#36;{bookingId}&#96;, delay: delayMs });
    },
    async cancel24hReminder(bookingId) {
      const j = await qCourt.getJob(&#96;remind-&#36;{bookingId}&#96;);
      if (!j) return false;
      await j.remove();
      return (await qCourt.getJob(&#96;remind-&#36;{bookingId}&#96;)) == null;
    },
  };

  // Adapter B: zero-Redis SQLite fallback
  db.exec(&#96;
    CREATE TABLE courtslot_jobs (
      dedup_key TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL,
      kind TEXT NOT NULL
    );
  &#96;);
  const insJob = db.prepare('INSERT OR IGNORE INTO courtslot_jobs (dedup_key, booking_id, kind) VALUES (?, ?, ?)');
  const delJob = db.prepare('DELETE FROM courtslot_jobs WHERE dedup_key = ?');
  const sqliteAdapter = {
    async enqueueConfirmation(bookingId) {
      insJob.run(&#96;confirm-&#36;{bookingId}&#96;, bookingId, 'confirm-email');
    },
    async schedule24hReminder(bookingId) {
      insJob.run(&#96;remind-&#36;{bookingId}&#96;, bookingId, 'remind-24h');
    },
    async cancel24hReminder(bookingId) {
      return delJob.run(&#96;remind-&#36;{bookingId}&#96;).changes === 1;
    },
  };

  const svcOnBull = new CourtSlotNotificationService(bullAdapter);
  await svcOnBull.onBookingConfirmed('CS-701', 'minh@courtslot.test');
  await svcOnBull.onBookingConfirmed('CS-702', 'lan@courtslot.test');
  const bullCancelled = await svcOnBull.onBookingCancelled('CS-701');
  await waitUntil(() =&gt; bullSent.length === 2, 2000);

  const svcOnSqlite = new CourtSlotNotificationService(sqliteAdapter);
  await svcOnSqlite.onBookingConfirmed('CS-701', 'minh@courtslot.test');
  await svcOnSqlite.onBookingConfirmed('CS-702', 'lan@courtslot.test');
  const sqliteCancelled = await svcOnSqlite.onBookingCancelled('CS-701');
  const sqliteConfirmCount = db.prepare("SELECT COUNT(*) AS c FROM courtslot_jobs WHERE kind = 'confirm-email'").get().c;

  // 3. Capacity Proof: 100-job burst + Redis used_memory_human
  const memBefore = (await infoCli.info('memory')).match(/used_memory_human:([^&#92;r&#92;n]+)/)?.[1]?.trim() ?? 'unknown';
  const t0 = Date.now();
  await qCourt.addBulk(
    Array.from({ length: 100 }, (_, i) =&gt; ({
      name: 'burst',
      data: { i },
      opts: { removeOnComplete: { count: 200 } },
    })),
  );
  await waitUntil(() =&gt; burstDone === 100, 3000);
  const burstMs = Math.max(1, Date.now() - t0);
  const burstRate = Math.round((100 / burstMs) * 1000);
  const memAfter = (await infoCli.info('memory')).match(/used_memory_human:([^&#92;r&#92;n]+)/)?.[1]?.trim() ?? 'unknown';

  const ok =
    currentChoice === 'bullmq' &amp;&amp;
    triggerJava === 'rabbitmq' &amp;&amp;
    triggerReplay === 'kafka' &amp;&amp;
    bullSent.length === 2 &amp;&amp;
    bullCancelled === true &amp;&amp;
    sqliteConfirmCount === 2 &amp;&amp;
    sqliteCancelled === true &amp;&amp;
    burstDone === 100;

  console.log('=== COURTSLOT NOTIFY — MỐC DỰ ÁN 7 (CHẠY THẬT) ===');
  console.log(&#96;[1. ADR-004] current=&#36;{currentChoice} triggerJava=&#36;{triggerJava} triggerReplay=&#36;{triggerReplay}&#96;);
  console.log(
    &#96;[2. Port &amp; Adapter Swap] bullSent=&#36;{bullSent.length} bullCancel=&#36;{bullCancelled} sqliteSent=&#36;{sqliteConfirmCount} sqliteCancel=&#36;{sqliteCancelled}&#96;,
  );
  console.log(&#96;[3. BullMQ 5 Capacity] burst=&#36;{burstDone}/100 in &#36;{burstMs}ms (~&#36;{burstRate} jobs/s) redisMem=&#36;{memBefore}-&gt;&#36;{memAfter}&#96;);
  console.log(&#96;MỐC DỰ ÁN 7 MẪU: &#36;{ok ? 'ĐẠT' : 'CHƯA ĐẠT'}&#96;);
  if (!ok) process.exitCode = 1;
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  infoCli.disconnect();
  db.close();
  await r.tat().catch(() =&gt; {});
}</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — one run; throughput and RAM will vary slightly on your machine):</p>
<div class="out">=== COURTSLOT NOTIFY — MỐC DỰ ÁN 7 (CHẠY THẬT) ===
[1. ADR-004] current=bullmq triggerJava=rabbitmq triggerReplay=kafka
[2. Port &amp; Adapter Swap] bullSent=2 bullCancel=true sqliteSent=2 sqliteCancel=true
[3. BullMQ 5 Capacity] burst=100/100 in 25ms (~4000 jobs/s) redisMem=1.96M-&gt;2.01M
MỐC DỰ ÁN 7 MẪU: ĐẠT</div>

<h4>Suggested repository structure after Milestone 7</h4>
<pre><code class="language-text">my-capstone-notify/
├── src/
│   ├── ports/
│   │   └── notification-queue.port.ts  # [M7] Narrow domain port (0 BullMQ/Redis imports)
│   ├── adapters/
│   │   ├── bullmq.adapter.ts           # [M7] Production BullMQ 5 adapter (jobId dedup + cancel)
│   │   └── sqlite-fallback.adapter.ts  # [M7] Zero-Redis SQLite adapter (UNIQUE dedup_key)
│   ├── services/
│   │   └── booking.service.ts          # [M6+M7] Atomic DB+Outbox write &amp; calls Port only
│   ├── events/
│   │   └── outbox-relay.ts             # [M6+M7] 3-phase Claim Lease (swappable broker target)
│   └── workers/
│       └── mail.worker.ts              # [M5+M6] Rate limit + 2-layer idempotency
├── scripts/
│   └── verify-milestone-7.mjs          # [M7] ADR checks + 2-adapter parity + 100-job capacity proof
└── docs/
    ├── adr/
    │   └── ADR-004-queue-technology.md # [M7] 5-tool comparison + 3 quantitative Revisit Triggers
    └── broker-migration-path.md        # [M7] Strangler Fig migration from Outbox to RabbitMQ/SQS/Kafka</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Milestone 0–5</span><span class="lz-t">Core, Retry, Cron &amp; Flows</span><span class="lz-d">Redis <code>noeviction</code>, backoff/DLQ, idempotency, schedulers, rate limits &amp; FlowProducer.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 6</span><span class="lz-t">Outbox, Fan-Out &amp; Sagas</span><span class="lz-d">Single Atomic Write, 3-phase Claim-Leased Relay, Streams &amp; compensating Sagas.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 7 (Now)</span><span class="lz-t">Broker ADR &amp; Port/Adapter</span><span class="lz-d">RabbitMQ/SQS/Kafka mastery, <code>ADR-004</code> with Revisit Triggers, narrow Port &amp; BullMQ capacity proof.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 8–9 &amp; Ch. 10</span><span class="lz-t">Ops, Tracing &amp; Capstone</span><span class="lz-d">Bull Board monitoring, Docker Compose scaling, correlation tracing &amp; final defense.</span></div>
</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 7)</strong></p><ul><li><code>docs/adr/ADR-004-queue-technology.md</code> justifies your queue choice across all 5 options and defines at least 3 concrete Revisit Triggers.</li><li><code>scripts/verify-milestone-7.mjs</code> proves your unmodified business service passes identical dedup &amp; reminder-cancel checks on BOTH <code>BullMQAdapter</code> and <code>SqliteFallbackAdapter</code>, and completes a 100+ job burst benchmark recording Redis memory.</li><li><code>docs/broker-migration-path.md</code> maps how your Milestone 6 Outbox Relay enables zero-downtime migration to RabbitMQ, SQS, or Kafka if a Revisit Trigger fires.</li></ul></div>

<p><strong>📤 Submit Milestone 7:</strong> Push to GitHub, create an annotated tag <code>milestone-7</code> (<code>git tag -a milestone-7 -m "Milestone 7: queue ADR, port-adapter boundary &amp; capacity proof"</code>), and link the commit plus verification output in your repository README.</p>

<h3>🏢 How companies handle this in production</h3>
<ul>
  <li><strong>Topology-as-Code &amp; Infrastructure-as-Code (never click-ops):</strong> Production teams declare RabbitMQ exchanges/queues/DLX, AWS SQS queues + <code>RedrivePolicy</code> + CloudWatch alarms, and Kafka topics (<code>auto.create.topics.enable=false</code>) in code or Terraform so staging and production never drift silently.</li>
  <li><strong>Separate publish and consume connections in RabbitMQ:</strong> On <code>amqplib</code>, publishing and consuming over the same TCP connection causes a classic deadlock when RabbitMQ hits <code>vm_memory_high_watermark</code> and pauses the TCP socket — blocking consumers from sending <code>ack</code> to drain the very memory causing the alarm!</li>
  <li><strong>Hybrid architectures beat "one broker for everything":</strong> Mature companies routinely combine tools by strength — for instance, PostgreSQL Transactional Outbox → Apache Kafka as the company-wide immutable event backbone (replayable across analytics, billing, and search), while individual Node.js microservices consume Kafka events into local BullMQ or SQS queues when they need per-job retries, 24-hour cancellable reminders, or API rate limiting.</li>
  <li><strong>Mandatory DLQ / DLT / Alternate Exchange alerting:</strong> Never leave a dead-letter queue or unroutable chute unmonitored; page on-call the moment DLQ depth or oldest-message age crosses an SLO so silent background failures (like GitLab.com's 2017 incident) never accumulate unseen.</li>
  <li><strong>Five-question Tech Lead PR review checklist for Chapter 7:</strong> <em>"(1) Is there an ADR with quantitative Revisit Triggers justifying any new broker? (2) On RabbitMQ, is <code>prefetch</code> explicitly set and does <code>nack</code> use Wait-Queue TTL + DLX instead of <code>requeue=true</code>? (3) On SQS, does long work renew visibility via heartbeat and do batch handlers return <code>batchItemFailures</code>? (4) On Kafka, is the partition key chosen for entity ordering and do poison/transient errors branch to <code>.dlt</code>/<code>.retry</code>? (5) Are business services decoupled behind a narrow domain Port with consumer-side idempotency?"</em></li>
</ul>

<h4>Delivery semantics across all 4 brokers — and why consumers must always be idempotent</h4>
<table>
  <thead>
    <tr>
      <th>System</th>
      <th>Default delivery semantics</th>
      <th>At-most-once trap (can drop work)</th>
      <th>Exactly-once boundary &amp; consumer requirement</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>BullMQ 5 (Redis)</strong></td>
      <td><strong>At-least-once</strong> (stalled jobs whose worker lock expires are re-picked up to <code>maxStalledCount</code>).</td>
      <td><code>attempts: 1</code> with <code>maxStalledCount: 0</code>, or Redis eviction/crash without AOF/RDB persistence.</td>
      <td><code>jobId</code> deduplicates <em>enqueues</em> while history remains in Redis, not external side effects — consumer must still be idempotent.</td>
    </tr>
    <tr>
      <td><strong>RabbitMQ (AMQP 0-9-1)</strong></td>
      <td><strong>At-least-once</strong> (manual <code>ack</code> after processing; unacked messages requeue on crash/disconnect).</td>
      <td><code>noAck: true</code> (auto-ack on delivery — crashing mid-job loses the message permanently).</td>
      <td>No end-to-end exactly-once protocol; a crash right before <code>ack</code> reaches the broker always redelivers — consumer must be idempotent.</td>
    </tr>
    <tr>
      <td><strong>AWS SQS (Standard &amp; FIFO)</strong></td>
      <td><strong>At-least-once</strong> (redelivers whenever <code>VisibilityTimeout</code> expires or worker crashes before <code>DeleteMessage</code>).</td>
      <td>Calling <code>DeleteMessage</code> before work completes, or setting retention / <code>maxReceiveCount</code> too low.</td>
      <td>FIFO's 5-minute <code>MessageDeduplicationId</code> window only deduplicates <em>producer sends</em>; delivery to consumers is still at-least-once — consumer must be idempotent.</td>
    </tr>
    <tr>
      <td><strong>Apache Kafka</strong></td>
      <td><strong>At-least-once</strong> (with <code>enable.auto.commit = false</code> and committing offsets only <em>after</em> processing finishes).</td>
      <td>Committing offsets <em>before</em> processing finishes (or careless auto-commit before a crash).</td>
      <td>Kafka Transactions (EOS, <code>read_committed</code>) only span <em>Kafka→Kafka</em> boundaries; external DB/HTTP calls (PostgreSQL, Stripe, SMTP) still require an idempotent consumer.</td>
    </tr>
  </tbody>
</table>
<p><strong>Production invariant across all four systems:</strong> No broker can atomically wrap an external HTTP call or separate database commit together with its own acknowledgement packet over a fallible network. Therefore, <strong>effective exactly-once = at-least-once delivery + idempotent consumer</strong> (a <code>UNIQUE</code> idempotency key in your DB or a downstream <code>Idempotency-Key</code> like Stripe's) is mandatory on <em>every</em> broker.</p>

<h3>🎯 What interviewers will ask</h3>
<ol>
  <li><strong>(Intern / Fresher) Your student project (Node.js + PostgreSQL + Redis on one 6 GB VPS) needs confirmation emails and 24-hour reminders. Should you use Kafka, RabbitMQ, SQS, or BullMQ?</strong>
    <br><em>Sample answer:</em> BullMQ 5 on the existing Redis instance. It adds zero extra daemon RAM on the 6 GB VPS, natively supports long delayed jobs cancellable by <code>jobId</code> (SQS caps <code>DelaySeconds</code> at 900 seconds and cannot delete by business ID), handles thousands of jobs/second locally, and avoids Kafka's JVM/disk overhead and ZooKeeper/KRaft operational cost. I would wrap it behind a narrow Port + PostgreSQL Outbox and document Revisit Triggers in an ADR.
    <br><em>Follow-up "why":</em> When would you actually switch away from BullMQ? (When a non-Node service like Spring Boot/Go needs native routing → RabbitMQ; when 3+ teams need 7-day historical replay → Outbox → Kafka; or on a serverless AWS Lambda stack → SQS + EventBridge Scheduler.)
    <br><em>Common mistake:</em> Answering "Kafka because big tech uses it" (Resume-Driven Development) without checking RAM, delayed-cancel needs, or team language.</li>
  <li><strong>(1–2 years) In RabbitMQ (<code>amqplib</code>), you deployed two identical Node.js workers, yet Worker 1 does 100% of the work and crashes with OOM while Worker 2 sits at 0%. Why?</strong>
    <br><em>Sample answer:</em> Because <code>amqplib</code> defaults to <code>channel.prefetch(0)</code> (unlimited unacked messages). RabbitMQ immediately pushes all queued messages into Worker 1's memory buffer before Worker 2 finishes starting. Setting <code>channel.prefetch(n)</code> (e.g., <code>1</code> or small concurrency matching worker capacity) forces fair dispatch across consumers.
    <br><em>Follow-up "why":</em> And if Worker 1 hits an invalid JSON payload and calls <code>channel.nack(msg, false, true)</code>, what happens next? (An infinite hot loop spinning 100% CPU; you must reject with <code>requeue: false</code> into a Wait-Queue TTL + DLX or route permanent parse errors straight to a DLQ.)
    <br><em>Common mistake:</em> Thinking <code>noAck: true</code> fixes worker slowness — that silently drops messages on crash (at-most-once).</li>
  <li><strong>(2–3 years) On AWS SQS, why can a job still execute twice even on a FIFO queue, and how do you avoid reprocessing an entire batch of 10 messages when only 1 fails?</strong>
    <br><em>Sample answer:</em> SQS FIFO's 5-minute deduplication window only deduplicates <em>producer</em> sends (<code>MessageDeduplicationId</code>); delivery to consumers is still <em>at-least-once</em>. If a worker takes longer than <code>VisibilityTimeout</code> without sending <code>ChangeMessageVisibility</code> heartbeats (or crashes right before <code>DeleteMessage</code>), SQS redelivers the message to another worker — so consumer-side idempotency is mandatory. For batches, enable <code>ReportBatchItemFailures</code> and return only the failed message IDs in <code>batchItemFailures</code> (remembering that on FIFO batches you must stop at the first failure in a group and return that item plus all subsequent items in the same group to preserve ordering).
    <br><em>Follow-up "why":</em> Why did throughput collapse when everyone used <code>MessageGroupId = 'default'</code> on SQS FIFO? (FIFO locks an entire group while one message is in-flight, causing Head-of-Line Blocking; sharding by entity key such as <code>lockerId</code> or <code>orderId</code> restores parallelism across entities.)
    <br><em>Common mistake:</em> Believing SQS FIFO provides end-to-end exactly-once execution without consumer idempotency.</li>
  <li><strong>(3+ years / Senior) A team wants to replace BullMQ with Kafka for both event streaming and background jobs with 24-hour cancellable reminders and per-job exponential backoff. How do you push back and design the right architecture?</strong>
    <br><em>Sample answer:</em> Kafka is an append-only partitioned commit log, not a job queue: it has no native per-job delay timer, no delete-by-<code>jobId</code>, and retrying a single failing message in-place blocks the entire partition behind it (Head-of-Line Blocking). Building multi-tier retry topics + DLT + delayed scheduler tables on top of Kafka reinvents a job queue poorly. The clean production pattern is hybrid: commit state + <code>outbox_events</code> in PostgreSQL, publish domain facts to Kafka for multi-consumer streaming and replay (<code>cg-analytics</code>, <code>cg-audit</code>), and let the Node.js notification service feed cancellable reminders and rate-limited retries into BullMQ (or SQS + EventBridge Scheduler).
    <br><em>Follow-up "why":</em> Why can't you just scale a Consumer Group to 10 total Kafka consumers on a 3-partition topic when lag spikes? (Kafka assigns at most one consumer per partition within a Consumer Group, so 7 of those 10 consumers sit permanently <code>IDLE</code>; scaling concurrency requires increasing partitions — which breaks hash mapping for existing keys — or offloading slow I/O to an async worker pool / BullMQ.)
    <br><em>Common mistake:</em> Treating Kafka Transactions (EOS) as a magic shield across external HTTP APIs like Stripe or SMTP — Kafka EOS only spans Kafka-to-Kafka boundaries.</li>
  <li><strong>(2–3+ years / Cross-broker synthesis) Compare delivery semantics (at-most-once, at-least-once, exactly-once) across BullMQ, RabbitMQ, AWS SQS, and Apache Kafka. If a manager asks you to "turn on exactly-once on the broker so we don't have to write idempotent consumers," how do you respond?</strong>
    <br><em>Sample answer:</em> All four systems default to <strong>at-least-once</strong> when configured properly (acknowledging, deleting, or committing offsets only after work finishes), and all four degrade to <strong>at-most-once</strong> if you ack/delete/commit before finishing (e.g., RabbitMQ <code>noAck: true</code>, Kafka committing offsets before processing, SQS deleting early, BullMQ with <code>maxStalledCount: 0</code> or no Redis persistence). True end-to-end <strong>exactly-once</strong> across external side effects does not exist at the broker layer alone: BullMQ <code>jobId</code> and SQS FIFO's 5-minute window only deduplicate <em>producer enqueues</em>, while Kafka EOS (<code>read_committed</code> + transactions) only covers <em>Kafka-to-Kafka</em> pipelines. I would explain that <strong>effective exactly-once</strong> always equals <em>at-least-once delivery + an idempotent consumer</em> (DB <code>UNIQUE</code> key or downstream idempotency key like Stripe's).
    <br><em>Follow-up "why":</em> Why can a duplicate still execute even if the broker itself never duplicates a message? (Because a worker can finish charging a card or writing to PostgreSQL and crash right before its <code>ack</code> / <code>DeleteMessage</code> / <code>commitOffsets</code> packet reaches the broker; seeing no confirmation, the broker must redeliver.)
    <br><em>Common mistake:</em> Assuming SQS FIFO or Kafka EOS removes the need for consumer-side idempotency when calling databases, SMTP, or payment APIs.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run the broken starter <code>node chay/job-7-5-lab/01-khoi-dau-hong.mjs</code> and study every metric on all five <code>[FAIL]</code> lines.</li>
    <li>Copy <code>chay/job-7-5-lab/01-khoi-dau-hong.mjs</code> to your own scratch file (e.g., <code>my-lab7.mjs</code>) and fix all five <code>TODO</code> blocks — opening only one hint tier at a time when stuck — until it outputs <code>TỔNG KẾT: 5/5 PASS</code> without changing any grader check.</li>
    <li>Run <code>node chay/job-7-5-lab/02-loi-giai-chuan.mjs</code> and compare your fixes with the reference implementation (Topic wildcards/AE, SQS heartbeat &amp; FIFO groups, Kafka key hashing &amp; non-blocking retry/DLT, 6-gate picker, and narrow Port &amp; Adapter).</li>
    <li>Run <code>node chay/job-7-5-lab/03-moc-du-an-7-mau.mjs</code>, then complete Milestone 7 on your own capstone repository (<code>ADR-004</code>, narrow Port + 2 adapters, <code>verify-milestone-7.mjs</code>, and tag <code>milestone-7</code>).</li>
  </ol>
  <p><strong>Done when:</strong> Your fixed DormCourier script outputs <code>TỔNG KẾT: 5/5 PASS</code> with unmodified assertions, <code>03-moc-du-an-7-mau.mjs</code> prints <code>MỐC DỰ ÁN 7 MẪU: ĐẠT</code>, and your capstone repo passes <code>verify-milestone-7</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Alternate Exchange (AE)</span><span class="v">A fallback RabbitMQ exchange that captures unroutable messages instead of silently discarding them.</span></div>
  <div class="kv"><span class="k">AMQP Prefetch</span><span class="v">The per-channel cap on unacknowledged messages in-flight; leaving <code>amqplib</code> at default <code>0</code> starves other workers.</span></div>
  <div class="kv"><span class="k">Wait-Queue TTL + DLX</span><span class="v">RabbitMQ's delayed-retry pattern using a dead-lettered TTL queue and the <code>x-death</code> header count to avoid <code>requeue=true</code> hot loops.</span></div>
  <div class="kv"><span class="k">Visibility Timeout &amp; Heartbeat</span><span class="v">SQS's lease hiding an in-flight message from other workers; long tasks must extend it periodically with <code>ChangeMessageVisibility</code>.</span></div>
  <div class="kv"><span class="k">Partial Batch Failure</span><span class="v">Returning only failed message IDs in <code>batchItemFailures</code> so SQS never reprocesses healthy items from the same batch.</span></div>
  <div class="kv"><span class="k">Partition Key &amp; Replay</span><span class="v">Hashing an entity ID in Kafka keeps its events ordered in one partition, while retention lets new Consumer Groups replay from offset <code>0</code>.</span></div>
  <div class="kv"><span class="k">Resume-Driven Development (RDD)</span><span class="v">Picking heavyweight infrastructure like Kafka just to put it on a CV rather than matching actual RAM, language, and feature constraints.</span></div>
  <div class="kv"><span class="k">Port &amp; Adapter + ADR Revisit Triggers</span><span class="v">Hiding queue SDKs behind a narrow domain interface paired with an Architecture Decision Record that defines quantitative thresholds for migrating later.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>In RabbitMQ, always pair Topic bindings with an Alternate Exchange, set an explicit <code>prefetch</code>, and use Wait-Queue TTL + DLX + <code>x-death</code> ceilings instead of hot-looping with <code>requeue = true</code>.</li>
  <li>In AWS SQS, long tasks need <code>ChangeMessageVisibility</code> heartbeats (to prevent duplicate runs and stale <code>ReceiptHandle</code> bugs), batches need <code>ReportBatchItemFailures</code>, and FIFO queues need entity-level <code>MessageGroupId</code> sharding to avoid Head-of-Line Blocking.</li>
  <li>In Apache Kafka, preserve per-entity order with a Partition Key, match Consumer Group count to partitions, route invalid/transient errors to <code>.dlt</code>/<code>.retry</code> instead of blocking in-place, and replay history via <code>auto.offset.reset = 'earliest'</code>.</li>
  <li>Choose queue technology by hard constraints (replay, serverless, polyglot routing, single-VPS RAM, delayed cancel-by-ID) — for FPTU capstone projects and 1-VPS Node.js apps, BullMQ 5 on Redis <code>noeviction</code> is more than fast enough.</li>
  <li>Decouple business services behind a narrow domain Port + PostgreSQL Outbox and record an ADR with quantitative Revisit Triggers so switching brokers later is a clean adapter swap rather than a rewrite.</li>
  <li>Ready to test your Chapter 7 mastery? Take <a href="/courses/background-jobs/learn?lessonSlug=job-7-6-quiz">Chapter 7 Quiz (Lesson 7.6)</a>, then move on to <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Chapter 8 — Monitoring: depth, latency, failures (Lesson 8.1)</a>.</li>
</ul>

<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">Official RabbitMQ Documentation</span><span class="lc-sub">Reference for AMQP 0-9-1 exchanges, Alternate Exchanges, consumer prefetch, Quorum Queues, and Dead Letter Exchanges.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS Developer Guide</span><span class="lc-sub">Official reference for Visibility Timeout, Receipt Handles, FIFO MessageGroupId, DLQ RedrivePolicy, and Lambda Partial Batch Failures.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📓</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Canonical guide to topics, partitions, Consumer Groups, offset commits, retention, replay, and KRaft architecture.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Official BullMQ Documentation</span><span class="lc-sub">Guide to BullMQ 5 queues, workers, deterministic <code>jobId</code> cancellation, exponential backoff, and Redis configuration.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of Jan 31, 2017</span><span class="lc-sub">Official incident report illustrating why silent background failures and unmonitored error alerts are catastrophic in production.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.5 · Lab &amp; Mốc dự án cuối khoá 7</span>
<h2>Giải cứu DormCourier khỏi năm lỗi broker &amp; kiến trúc Chương 7 và hoàn thành Mốc dự án 7</h2>
<p class="lead">Đưa trọn bốn bài học Chương 7 vào tình huống gỡ lỗi thực chiến: xử lý năm sự cố thật trải dài từ định tuyến và vòng lặp DLX của RabbitMQ, visibility timeout và tắc đầu hàng FIFO của AWS SQS, thứ tự phân vùng và phát lại nhật ký của Kafka, bộ chọn công cụ thoát bẫy chạy theo CV kèm đo sức chứa BullMQ 5 thật trên Redis 8.2.2, tới ranh giới Port &amp; Adapter tráo đổi không đau — rồi nâng cấp dự án cuối khoá lên Mốc dự án 7.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 (Hàng đợi tin nhắn với RabbitMQ)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">AWS 9.1 (Hàng đợi SQS: standard, FIFO và dead-letter)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-2-sns">AWS 9.2 (SNS phát tán và thông báo)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-3-eventbridge">AWS 9.3 (EventBridge: bus sự kiện và lịch)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 (Stream: cuốn nhật ký biết nhớ)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3 (Nhóm tiêu thụ Consumer Group)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5 (Chọn: Pub/Sub, Stream, list hay một broker thật)</a> và <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án 1 mình 5 vai 5.1 (Chọn kiến trúc &amp; ADR)</a>: bài lab này không giảng lại phần nền đó mà tập trung 100% vào gỡ lỗi đầu-cuối cho cả bốn trụ cột Chương 7 trên một miền dự án hoàn toàn mới (<strong>DormCourier</strong>) và nâng cấp mẫu <strong>CourtSlot Notify</strong> lên Mốc dự án 7.</p></div>

<h3>1. Bối cảnh và đề bài: giải cứu DormCourier trước tuần cao điểm nhận hàng ký túc xá</h3>
<p>Hãy tưởng tượng bạn vừa gia nhập đội backend vận hành <strong>DormCourier</strong> — nền tảng giao nhận bưu kiện và đồ giặt sấy trong khuôn viên FPTU nối API đặt đơn Node.js, dịch vụ tủ đồ &amp; tính cước Java/Spring Boot, worker kiểm tra ảnh giao hàng serverless (chạy không cần quản trị máy chủ) trên cloud và sổ kiểm toán/phân tích. Ngay trước tuần sinh viên nhập học cao điểm, bản thử nghiệm của thực tập sinh trước đổ sập trong buổi diễn tập tải vì năm lỗi Chương 7 kinh điển về đa broker (trung gian hàng đợi) và lựa chọn kiến trúc.</p>
<p>Hãy hình dung DormCourier như một phòng văn thư ký túc xá điều phối bốn hãng vận chuyển bên ngoài — mỗi lỗi làm gãy đúng một mắt xích bàn giao:</p>
<ul>
  <li><strong>Lỗi 1 (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a> — RabbitMQ AMQP):</strong> Phiếu hoả tốc in sai quy tắc định tuyến nên gói hoả tốc biến mất mà không có máng hứng tin đi lạc (Alternate Exchange — trạm dự phòng), một nhân viên giao hàng ôm sạch cả sáu bao tải trong khi đồng nghiệp nhanh hơn ngồi không (<code>prefetch = 0</code> — không giới hạn số tin nhận sẵn), còn gói hỏng bị ném ngược lên đầu băng chuyền lặp vô tận (<code>requeue = true</code> — xếp lại ngay) thay vì chờ nguội qua hàng đợi chờ TTL (Wait-Queue có thời gian sống) + DLX (Dead Letter Exchange — trạm thư chết) và đếm <code>x-death</code> để đưa vào DLQ (Dead-Letter Queue — hàng đợi thư chết).</li>
  <li><strong>Lỗi 2 (<a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Bài 7.2</a> — AWS SQS &amp; Hàng đợi cloud):</strong> Worker kiểm tra ảnh chạy lâu quên gửi nhịp tim (heartbeat — tín hiệu báo còn sống) gia hạn <code>VisibilityTimeout</code> (thời gian ẩn tin) bằng <code>ChangeMessageVisibility</code>, nên worker thứ hai kéo trùng gói và worker đầu gọi xoá bằng thẻ nhận cũ (stale <code>ReceiptHandle</code> — mock trả <code>false</code> để đếm lỗi, còn SQS thật có thể trả HTTP <code>200</code> nhưng không xoá bản đang bị worker khác giữ, nên đừng dựa vào mã lỗi để phát hiện); hàm xử lý theo lô (batch) ném lỗi cho cả khay bốn tin khi chỉ tin <code>B3</code> trục trặc thay vì trả <code>batchItemFailures</code> (lỗi từng phần trong lô — Partial Batch Failure); và mọi tủ đồ thông minh dùng chung một mã nhóm FIFO (<code>MessageGroupId = 'all-lockers'</code>), gây tắc đầu hàng (Head-of-Line Blocking) khiến mọi tủ khác phải đứng chờ một cửa tủ chậm.</li>
  <li><strong>Lỗi 3 (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a> — Nhật ký Apache Kafka):</strong> Sự kiện vòng đời bưu kiện (<code>created → picked_up → delivered</code>) bị gửi với khoá <code>key = null</code> (chia vòng tròn round-robin), làm một đơn bị xé rải sang ba phân vùng (partition) và loạn thứ tự; năm nhân viên tranh nhau ba cuốn sổ để thừa hai người ngồi không (<code>IDLE</code>); một phiếu hỏng JSON và một lỗi tạm <code>503</code> làm đông cứng cả luồng tại chỗ thay vì rẽ sang chủ đề lỗi <code>.dlt</code> (Dead-Letter Topic) và <code>.retry</code>; còn nhóm kiểm toán mới gia nhập mở sổ ở trang cuối (<code>auto.offset.reset = 'latest'</code>) nên bỏ lỡ toàn bộ lịch sử thay vì phát lại (replay) từ vị trí đánh dấu (offset) <code>0</code>.</li>
  <li><strong>Lỗi 4 (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4A</a> — Bộ chọn công cụ &amp; Đo sức chứa BullMQ 5):</strong> Căn bệnh phát triển hướng CV (Resume-Driven Development — RDD) gợi ý cài Kafka cho đồ án sinh viên chạy trên 1 VPS 6 GB RAM và chọn nhầm BullMQ cho hệ đa ngôn ngữ hay hệ cần replay 7 ngày, trong khi hàng đợi BullMQ 5 chạy thật trên Redis 8.2.2 quên gắn <code>jobId</code> cố định cho nhắc lịch 24 giờ (làm huỷ theo ID thất bại) và tắt retry/backoff cho lỗi gửi mail tạm thời.</li>
  <li><strong>Lỗi 5 (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4B</a> — Mẫu Port &amp; Adapter — Cổng &amp; Bộ chuyển đổi):</strong> Lớp nghiệp vụ gọi thẳng API của BullMQ thay vì dựa vào một cổng (Port) hẹp ở tầng nghiệp vụ, còn bảng dự phòng SQLite không cần Redis lại thiếu ràng buộc <code>UNIQUE(dedup_key)</code> nên để lọt đơn giao trùng khi thử lại.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lỗi 1 (7.1)</span><span class="lz-t">Định tuyến &amp; vòng lặp nóng RabbitMQ</span><span class="lz-d"><code>express=0</code>, <code>unroutable=0</code>, <code>courierB=0</code> do <code>prefetch=0</code>, <code>hotLoops=7</code> và <code>dlq=0</code> vì <code>requeue=true</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 2 (7.2)</span><span class="lz-t">SQS Timeout, Lô &amp; Tắc đầu hàng FIFO</span><span class="lz-d">Thiếu heartbeat gây <code>photoExecs=2</code> &amp; <code>staleDeletes=1</code>; ném lỗi cả lô chạy thừa <code>2</code> tin; 1 nhóm FIFO khoá <code>peakGroups=1</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 3 (7.3)</span><span class="lz-t">Kafka Loạn thứ tự, Tắc &amp; Mất Replay</span><span class="lz-d"><code>key=null</code> gây <code>orderViolations=3</code>; 5 consumer/3 partition dư <code>idleConsumers=2</code>; <code>holBlocked=true</code>; <code>auditReplayed=0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 4 (7.4A)</span><span class="lz-t">Bộ chọn RDD &amp; Cấu hình BullMQ</span><span class="lz-d">Bộ chọn trả <code>kafka/bullmq/bullmq/bullmq</code>; thiếu <code>jobId</code> giữ <code>delayed=1-&gt;1</code>; <code>attempts=1</code> làm hỏng <code>DC-FLAKY</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 5 (7.4B)</span><span class="lz-t">Gắn chặt SDK &amp; Thủng chống trùng</span><span class="lz-d"><code>usesPort=false</code> trói chặt nghiệp vụ vào BullMQ; bảng SQLite thiếu <code>UNIQUE(dedup_key)</code> lọt <code>sqliteRows=4</code> và không huỷ được nhắc lịch.</span></div>
</div>

<div class="note-ct"><p><strong>Gắn chặt thực tế vận hành (nguồn đã kiểm chứng):</strong> Mọi đánh đổi trong Chương 7 đều xuất phát từ những vết sẹo vận hành thật. Trên chính <strong>cuongthai.com</strong> — chạy Next.js, Express/TypeScript, PostgreSQL/Prisma và Redis bằng Docker Compose trên duy nhất <strong>1 VPS 6 GB RAM</strong> phía sau Cloudflare (cắt request HTTP quá ~100–125 giây bằng lỗi <code>524</code>) — build song song từng bị hệ điều hành giết vì hết RAM (<code>Exited 137</code>), dung lượng đĩa từng tụt còn <code>1,8 GB</code> ngày <strong>18/08/2026</strong> (<code>no space left on device</code>), nhiều phiên cùng bấm phát hành app desktop ngày <strong>19–20/08/2026</strong> làm nhảy số phiên bản 11 lần trong 4,5 giờ, và máy dev trỏ nhầm khoá production ngày <strong>10/10/2026</strong> đã đổ 98 tệp rác lên R2 thật kèm email tới địa chỉ giả. Dựng thêm cụm Kafka hay RabbitMQ không cần thiết lên VPS 6 GB RAM chỉ nhân đôi nguy cơ hết RAM, đầy đĩa và lộ cấu hình mà không giải quyết thêm vấn đề nào. Ở quy mô ngành, sự cố <strong>GitLab.com (31/01/2017, postmortem chính thức 10/02/2017)</strong> cho thấy tác vụ nền hỏng âm thầm kèm cảnh báo bị chặn sẽ che giấu thảm hoạ tới khi quá muộn (vì sao DLQ, Alternate Exchange và DLT bắt buộc có cảnh báo), còn <strong>Stripe Engineering (2017)</strong> khẳng định khoá idempotency phía consumer vẫn là bắt buộc trên <em>mọi</em> broker — từ RabbitMQ, SQS (kể cả FIFO!), Kafka cho tới BullMQ.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc nhìn kẻ xấu: phình bề mặt tấn công (Attack Surface) khi dùng nhiều broker.</strong> (1) <em>Mở cổng broker ra ngoài &amp; tài khoản mặc định</em>: gắn cổng RabbitMQ AMQP (<code>5672</code>) hoặc UI quản trị (<code>15672</code>), Redis (<code>6379</code>), hay Kafka <code>PLAINTEXT</code> (<code>9092</code>) ra <code>0.0.0.0</code> mà không có TLS/SASL/ACL cho phép kẻ xấu âm thầm hút trọn nhiều ngày dữ liệu sự kiện khách hàng từ Kafka, bơm sự kiện giả <code>payment.succeeded</code>, hoặc kích hoạt cảnh báo đầy RAM khoá cứng RabbitMQ — luôn gắn cổng dev vào <code>127.0.0.1</code> và bật TLS + mật khẩu tách theo từng dịch vụ trên production. (2) <em>Đốt ví cloud (Denial of Wallet) &amp; khuếch đại SQS</em>: xả request vào endpoint công khai đẩy payload to (nhiều khúc tính phí 64 KiB) vào SQS + Lambda hoặc cố tình gây vòng lặp retry vô hạn khi thiếu <code>maxReceiveCount</code> thấp sang DLQ sẽ biến script tấn công thành hoá đơn cloud khổng lồ — luôn đặt rate limit đầu vào, payload mỏng chỉ chứa ID và trần DLQ rõ ràng. (3) <em>Phình broker thừa</em>: mỗi broker cài thêm khi chưa cần là thêm một dịch vụ phải vá lỗi, cô lập dev/prod, theo dõi đĩa và bảo vệ khoá truy cập.</p></div>

<h3>2. Năm yêu cầu bắt buộc và cấu trúc chấm tự động</h3>
<div class="callout ok"><p><strong>Ôn nhanh trước khi sửa mã:</strong> Mở sẵn <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1 (RabbitMQ)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Bài 7.2 (AWS SQS &amp; Hàng đợi cloud)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3 (Apache Kafka)</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4 (Chọn công cụ &amp; Port/Adapter)</a> để tra lại cú pháp định tuyến, cơ chế retry hay cây quyết định bất cứ khi nào cần.</p></div>

<p>Sao chép <code>chay/job-7-5-lab/01-khoi-dau-hong.mjs</code> sang tệp nháp của riêng bạn rồi sửa đủ năm khối <code>TODO</code> <strong>mà không làm yếu bất kỳ dòng kiểm tra chấm điểm nào ở cuối tệp</strong>. Các mục Check 1–3 mô phỏng chính xác luật giao thức broker bằng thuần Node.js (vì máy soạn không cài Docker/AWS/Kafka), còn Check 4–5 chạy trực tiếp trên <strong>BullMQ 5.81.6 + Redis 8.2.2 + <code>node:sqlite</code> thật</strong>:</p>
<ol>
  <li><strong>Yêu cầu 1 — RabbitMQ Topic Routing, Alternate Exchange, Prefetch công bằng &amp; Wait-Queue DLX (Check 1):</strong>
    <br><em>Đích cần đạt:</em> Định tuyến chuẩn đơn hoả tốc và đơn thường, hứng được tin không khớp thay vì đánh rơi im lặng, chia đều việc cho hai nhân viên nhanh/chậm, và chặn vòng lặp nóng cho gói lỗi.
    <br><em>Chi tiết kỹ thuật:</em> Sửa pattern của <code>q-express</code> thành <code>parcel.express.*</code> (giữ <code>q-standard</code> là <code>parcel.standard.#</code>) và nối <code>c1AlternateExchange = 'q-unroutable'</code> để đạt <code>express = 2</code>, <code>standard = 2</code>, <code>unroutable = 1</code>. Đổi <code>c1Prefetch</code> từ <code>0</code> sang <code>1</code> để <code>courierA &gt;= 1</code> và <code>courierB &gt;= 2</code>. Thay vòng lặp <code>requeue = true</code> bằng Wait-Queue TTL + DLX theo dõi <code>xDeathRejected</code>: <code>PKG-FLAKY</code> hồi phục ở lần thử 2 (<code>recovered = 1</code>), còn <code>PKG-POISON</code> sang <code>q-dlq</code> sau tổng 3 lần thử (<code>xDeathRejected &gt;= 2</code>), đạt <code>hotLoops = 0</code> và <code>dlq = 1</code>.</li>
  <li><strong>Yêu cầu 2 — SQS Heartbeat Visibility, Partial Batch Failure &amp; Chia nhóm FIFO (Check 2):</strong>
    <br><em>Đích cần đạt:</em> Không để worker ảnh chạy lâu bị quá giờ rồi chạy trùng hai lần, không chạy lại tin đã thành công trong cùng lô lỗi một phần, và cho ba tủ đồ chạy song song mà không đảo thứ tự trong từng tủ.
    <br><em>Chi tiết kỹ thuật:</em> Bật vòng heartbeat gọi <code>sqsChangeVisibility</code> mỗi <code>30ms &lt; VISIBILITY_MS / 2</code> (luôn <code>clearInterval</code> trong <code>finally</code>) khi <code>wPhoto1</code> chạy <code>140ms</code> để <code>m2</code> nhận <code>null</code>, đạt <code>photoExecs = 1</code>, <code>staleDeletes = 0</code>, <code>deleted = true</code>. Sửa hàm xử lý lô bắt lỗi từng bản ghi và trả <code>{ batchItemFailures: [{ itemIdentifier }] }</code> để chỉ chạy lại <code>B3</code> (<code>batchFailed = 1</code>, <code>wasted = 0</code>). Gán FIFO <code>groupId: cmd.lockerId</code> thay cho <code>'all-lockers'</code> để cả ba tủ chạy song song (<code>peakGroups = 3</code>) mà mỗi tủ vẫn đúng thứ tự <code>1,2</code> (<code>fifoOrder = true</code>).</li>
  <li><strong>Yêu cầu 3 — Kafka Partition Key, Số Consumer, Retry/DLT không chặn đầu hàng &amp; Replay (Check 3):</strong>
    <br><em>Đích cần đạt:</em> Giữ đúng thứ tự vòng đời của từng bưu kiện, không nuôi consumer ngồi không, không để tin hỏng hay lỗi <code>503</code> chặn tin lành đứng sau, và cho nhóm kiểm toán mới đọc lại đủ toàn bộ lịch sử.
    <br><em>Chi tiết kỹ thuật:</em> Chia phân vùng bằng <code>hashPartition(evt.parcelId, NUM_PARTITIONS)</code> thay vì chia vòng tròn để mọi bước của cùng <code>parcelId</code> vào đúng 1 partition (<code>orderViolations = 0</code>). Đặt <code>c3ConsumerCount = 3</code> bằng <code>NUM_PARTITIONS</code> (<code>idleConsumers = 0</code>). Trên log hỗn hợp, chuyển JSON lỗi vào <code>c3Dlt</code> (<code>dlt = 1</code>) và lỗi tạm <code>503</code> vào <code>c3RetryTopic</code> (<code>retryTopic = 1</code>) không ngủ tại chỗ để <code>DC-OK</code> chạy ngay (<code>holBlocked = false</code>, <code>firstHandled = 'DC-OK'</code>). Đặt <code>c3AuditAutoOffsetReset = 'earliest'</code> để <code>cg-audit</code> phát lại đủ <code>9</code> sự kiện (<code>auditReplayed = 9</code>).</li>
  <li><strong>Yêu cầu 4 — Bộ chọn công cụ 6 cổng &amp; Đo thật BullMQ 5 trên Redis 8.2.2 (Check 4):</strong>
    <br><em>Đích cần đạt:</em> Chọn đúng hệ thống hàng đợi dựa trên ràng buộc cứng thay vì trào lưu, và chứng minh BullMQ 5 trên Redis xử lý tốt lô burst, huỷ nhắc lịch theo <code>jobId</code> và tự phục hồi bằng exponential backoff.
    <br><em>Chi tiết kỹ thuật:</em> Viết lại <code>pickQueueTool</code> theo thứ tự cổng của Bài 7.4 (replay nhiều ngày → <code>kafka</code>; serverless không vận hành → <code>sqs</code>; đa ngôn ngữ cần định tuyến → <code>rabbitmq</code>; Node.js 1 VPS cần delay + huỷ theo ID → <code>bullmq</code>) để 4 kịch bản khớp <code>bullmq/rabbitmq/sqs/kafka</code>. Trên hàng đợi BullMQ 5 thật (<code>dc-c4-notify</code>), đặt <code>jobId: 'remind-DC-801'</code> cho <code>remind-24h</code> để <code>getJob('remind-DC-801').remove()</code> huỷ sạch (<code>delayed = 1-&gt;0</code>), và cấu hình <code>attempts: 3, backoff: { type: 'exponential', delay: 40 }</code> cho <code>flaky-mail</code> để <code>DC-FLAKY</code> xong ở lần thử 2 (<code>burst = 40/40</code>, <code>flaky = true(attempts=2)</code>).</li>
  <li><strong>Yêu cầu 5 — Ranh giới Port &amp; Adapter hẹp tráo giữa BullMQ 5 và SQLite (Check 5):</strong>
    <br><em>Đích cần đạt:</em> Tách sạch mã nghiệp vụ khỏi thư viện hàng đợi sao cho tráo giữa BullMQ 5 (Redis thật) và SQLite (không Redis) không cần sửa một dòng nào trong <code>ParcelDispatchService</code>.
    <br><em>Chi tiết kỹ thuật:</em> Tạo lớp <code>ParcelDispatchService(port)</code> chỉ gọi 3 hàm miền <code>enqueueDelivery</code>, <code>scheduleReminder</code>, <code>cancelReminder</code> (<code>usesPort = true</code>). Cài <code>bullmqAdapter</code> (dùng <code>jobId</code> + <code>removeOnComplete: { age: 3600, count: 500 }</code> + <code>getJob().remove()</code>) và <code>sqliteAdapter</code> (bảng <code>dc_jobs</code> có <code>dedup_key TEXT NOT NULL UNIQUE</code> + <code>INSERT OR IGNORE</code> + <code>DELETE</code>). Chạy cùng <code>dispatchSampleBatch()</code> trên cả hai adapter và kiểm chứng <code>bullDelivered = 3</code>, <code>bullCancel = true</code>, <code>sqliteRows = 3</code>, <code>sqliteDedup = true</code>, <code>sqliteCancel = true</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba lỗi tinh vi của Chương 7 hay đánh gục cả lập trình viên Node.js đã đi làm.</strong> (1) <em>Quên mặc định <code>prefetch = 0</code> của <code>amqplib</code> và gọi <code>nack(..., requeue = true)</code></em>: không đặt <code>channel.prefetch(n)</code> làm RabbitMQ đổ sạch toàn bộ tin vào bộ đệm của consumer đầu tiên, làm các pod khác đói việc còn pod đầu tràn RAM; còn ném tin độc ngược lại đầu hàng bằng <code>requeue: true</code> tạo vòng lặp đốt 100% CPU tức thì. (2) <em>Dùng thẻ <code>ReceiptHandle</code> cũ trên SQS hoặc ném lỗi cả lô batch</em>: khi hết <code>VisibilityTimeout</code> và worker khác kéo lại tin, worker đầu cầm handle hết hạn (trên SQS Standard, gọi <code>DeleteMessage</code> với handle cũ thậm chí có thể trả HTTP 200 mà không xoá bản mới!); còn ném lỗi chưa bắt trong Lambda batch buộc SQS chạy lại toàn bộ các tin đã thành công trước đó. (3) <em>Mở nhiều Kafka consumer hơn số partition hoặc gửi <code>key = null</code></em>: các consumer dư sẽ ngồi <code>IDLE</code> vĩnh viễn, còn <code>key = null</code> phá vỡ thứ tự theo thực thể — và lưu ý nhỏ khi dùng <code>node:sqlite</code>: SQLite cấm đặt tên bảng bắt đầu bằng <code>sqlite_</code> (hãy đặt tên miền như <code>dc_jobs</code>).</p></div>

<h3>3. Mã khởi đầu cố tình hỏng — chạy để tự thấy 5 lỗi</h3>
<div class="callout warn"><p><strong>Check 1–3 là mô hình luật giao thức bằng Node.js thuần, không phải broker thật (chỉ Check 4–5 chạy trực tiếp trên BullMQ 5 + Redis 8.2.2 + <code>node:sqlite</code> thật).</strong> Hành vi thật của RabbitMQ, AWS SQS và Apache Kafka (độ trễ mạng, mất kết nối, tái cân bằng) khác ở ba điểm cụ thể sau:</p><ul><li><strong>Tái cân bằng nhóm consumer trên Kafka (Consumer Group Rebalance):</strong> Trong mô phỏng, 3 consumer nhận cố định 3 partition ngay lập tức; trên Kafka thật, hễ một pod khởi động lại, sập hoặc vượt quá <code>max.poll.interval.ms</code>, cụm phải kích hoạt rebalance để chia lại partition — gây ngừng xử lý ngắn (hoặc bàn giao từng phần với Cooperative Sticky Assignor) và có thể đọc lại các bản ghi chưa kịp commit offset.</li><li><strong><code>ChangeMessageVisibility</code> trên tin SQS đã hết hạn và mã trả về của <code>DeleteMessage</code>:</strong> Trên AWS SQS thật, gọi <code>ChangeMessageVisibility</code> sau khi hết <code>VisibilityTimeout</code> (tin không còn trạng thái <em>in-flight</em>) sẽ ném lỗi <code>MessageNotInflight</code> / <code>ReceiptHandleIsInvalid</code>; còn gọi <code>DeleteMessage</code> với <code>ReceiptHandle</code> cũ trên SQS Standard có thể vẫn trả HTTP <code>200</code> nhưng không xoá bản đang bị worker khác giữ (chưa kể độ trễ mạng có thể làm nhịp heartbeat đến trễ hàng trăm ms).</li><li><strong>Độ trễ mạng, rớt kết nối AMQP và báo động RAM của RabbitMQ:</strong> Mô phỏng trong RAM không có TCP socket hay nghẽn mạng; trên RabbitMQ thật, mất kết nối đột ngột khiến broker tự đưa lại vào hàng mọi tin chưa <code>ack</code> (gắn cờ <code>redelivered = true</code>), còn khi RAM chạm <code>vm_memory_high_watermark</code>, RabbitMQ sẽ chặn luôn socket gửi tin.</li></ul></div>
<p>Lưu ý môi trường: script dùng <code>node:sqlite</code> tích hợp sẵn không cần cờ từ Node 22.13 / 23.4 (nếu đổi sang <code>.ts</code>, Node chạy thẳng TypeScript có kiểu xoá được từ Node 22.18 / 23.6; bản Node 22 cũ hơn cần cờ <code>--experimental-strip-types</code>). Trong thư mục khoá học này, <code>batRedisTam</code> tự bật một <code>redis-server</code> tạm trong RAM ở <code>127.0.0.1:18645</code> với <code>--maxmemory-policy noeviction</code> và tự tắt trong <code>finally</code>; nếu chạy ngoài repo, hãy trỏ <code>producerConn</code>/<code>workerConn</code> tới Redis cục bộ ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a>.</p>

<pre><code class="language-javascript">// chay/job-7-5-lab/01-khoi-dau-hong.mjs
// MÃ KHỞI ĐẦU CỐ TÌNH HỎNG — DormCourier (5 lỗi kinh điển Chương 7).
// Chạy để xem cả 5 dòng [FAIL], sao chép sang tệp riêng rồi sửa 5 khối TODO tới khi đạt 5/5 PASS.
// Chạy: node chay/job-7-5-lab/01-khoi-dau-hong.mjs

import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18645;
const PREFIX = 'dormcourier-broken';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

async function waitUntil(fn, timeoutMs = 4000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    if (await fn()) return;
    await sleep(20);
  }
}

function matchTopic(pattern, key) {
  const p = pattern.split('.');
  const k = key.split('.');
  const dfs = (i, j) =&gt; {
    if (i === p.length &amp;&amp; j === k.length) return true;
    if (i === p.length) return false;
    if (p[i] === '#') return dfs(i + 1, j) || (j &lt; k.length &amp;&amp; dfs(i, j + 1));
    if (j === k.length) return false;
    if (p[i] === '*' || p[i] === k[j]) return dfs(i + 1, j + 1);
    return false;
  };
  return dfs(0, 0);
}

function hashPartition(key, numPartitions) {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % numPartitions;
}

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '64mb', '--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };
const queues = [];
const workers = [];
const dbs = [];

try {
  // =========================================================================
  // TODO 1 (Bài 7.1) — RabbitMQ: Topic Routing, Alternate Exchange, Prefetch &amp; Wait-Queue DLX
  // LỖI CỐ TÌNH:
  //   (a) Binding q-express sai ("parcel.express" không khớp "parcel.express.created") và thiếu Alternate Exchange.
  //   (b) prefetch = 0 (mặc định amqplib) dồn toàn bộ 6 gói sang courier-A, courier-B đói việc (0 gói).
  //   (c) Nack với requeue = true tạo vòng lặp nóng (hot loop) thay vì Wait-Queue TTL + DLX + đếm x-death sang q-dlq.
  // =========================================================================
  const c1Bindings = [
    { queue: 'q-express', pattern: 'parcel.express' }, // SAI: thiếu ".*" nên rớt "parcel.express.created"
    { queue: 'q-standard', pattern: 'parcel.standard.#' },
  ];
  const c1AlternateExchange = null; // SAI: chưa gắn Alternate Exchange "dorm.unroutable" -&gt; "q-unroutable"
  const c1Queues = { 'q-express': [], 'q-standard': [], 'q-unroutable': [], 'q-dlq': [] };

  function publishTopicC1(routingKey, payload) {
    const matched = c1Bindings.filter((b) =&gt; matchTopic(b.pattern, routingKey));
    if (matched.length === 0) {
      if (c1AlternateExchange) c1Queues[c1AlternateExchange].push({ routingKey, payload });
      return;
    }
    for (const b of matched) c1Queues[b.queue].push({ routingKey, payload });
  }

  publishTopicC1('parcel.express.created', { id: 'EX-1' });
  publishTopicC1('parcel.express.urgent', { id: 'EX-2' });
  publishTopicC1('parcel.standard.created', { id: 'ST-1' });
  publishTopicC1('parcel.standard.dorm.b2', { id: 'ST-2' });
  publishTopicC1('parcel.unknown.ping', { id: 'UN-1' });

  // Phần chia tải với prefetch = 0 (SAI: mặc định amqplib)
  const c1Prefetch = 0;
  const c1Work = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];
  const c1CourierCounts = { A: 0, B: 0 };
  if (c1Prefetch === 0) {
    // Không giới hạn prefetch: consumer A kết nối trước ôm trọn bộ đệm
    for (const _item of c1Work) {
      await sleep(5);
      c1CourierCounts.A++;
    }
  } else {
    const idx = { cur: 0 };
    const runCourier = async (name, ms) =&gt; {
      while (idx.cur &lt; c1Work.length) {
        const my = c1Work[idx.cur++];
        if (!my) break;
        await sleep(ms);
        c1CourierCounts[name]++;
      }
    };
    await Promise.all([runCourier('A', 30), runCourier('B', 10)]);
  }

  // Phần lỗi: nack(requeue=true) gây hot loop cho PKG-POISON &amp; PKG-FLAKY
  let c1HotLoops = 0;
  let c1TransientRecovered = 0;
  const c1Main = [
    { id: 'PKG-FLAKY', mode: 'flaky', xDeathRejected: 0 },
    { id: 'PKG-POISON', mode: 'poison', xDeathRejected: 0 },
  ];
  let flakySeen = 0;
  let safety = 0;
  while (c1Main.length &gt; 0 &amp;&amp; safety &lt; 8) {
    safety++;
    const msg = c1Main.shift();
    if (msg.mode === 'flaky' &amp;&amp; flakySeen === 0) {
      flakySeen++;
      // SAI: đẩy thẳng requeue = true ngay đầu hàng -&gt; hot loop, không qua Wait-Queue TTL
      c1HotLoops++;
      c1Main.unshift(msg);
      continue;
    }
    if (msg.mode === 'poison') {
      c1HotLoops++;
      c1Main.unshift(msg);
      continue;
    }
    c1TransientRecovered++;
  }

  const c1Pass =
    c1Queues['q-express'].length === 2 &amp;&amp;
    c1Queues['q-standard'].length === 2 &amp;&amp;
    c1Queues['q-unroutable'].length === 1 &amp;&amp;
    c1CourierCounts.A &gt;= 1 &amp;&amp;
    c1CourierCounts.B &gt;= 2 &amp;&amp;
    c1HotLoops === 0 &amp;&amp;
    c1TransientRecovered === 1 &amp;&amp;
    c1Queues['q-dlq'].length === 1;

  // =========================================================================
  // TODO 2 (Bài 7.2) — Cloud Queue (SQS): Heartbeat Visibility, Partial Batch &amp; FIFO MessageGroupId
  // LỖI CỐ TÌNH:
  //   (a) Worker ảnh chạy 140ms vượt VisibilityTimeout=70ms mà không gửi heartbeat -&gt; xử lý trùng + stale handle.
  //   (b) Hàm batch ném lỗi cả lô 4 tin khi chỉ 1 tin hỏng -&gt; 2 tin đã xong bị xử lý thừa (wastedReprocesses = 2).
  //   (c) FIFO gán chung MessageGroupId='all-lockers' -&gt; Head-of-Line Blocking (peakConcurrentGroups = 1).
  // =========================================================================
  const VISIBILITY_MS = 70;
  const sqsMsg = {
    id: 'PHOTO-01',
    visibleAt: Date.now(),
    activeHandle: null,
    receiveCount: 0,
    deleted: false,
  };
  let c2PhotoExecs = 0;
  let c2StaleHandleDeletes = 0;

  function sqsReceive(now) {
    if (sqsMsg.deleted || now &lt; sqsMsg.visibleAt) return null;
    sqsMsg.receiveCount++;
    sqsMsg.activeHandle = &#96;rh-&#36;{sqsMsg.receiveCount}&#96;;
    sqsMsg.visibleAt = now + VISIBILITY_MS;
    return { id: sqsMsg.id, receiptHandle: sqsMsg.activeHandle };
  }
  function sqsDelete(handle) {
    if (handle !== sqsMsg.activeHandle) {
      // Mock trả false để đếm lỗi; SQS thật có thể trả HTTP 200 nhưng không xoá bản đang bị worker khác giữ,
      // nên đừng dựa vào mã lỗi để phát hiện.
      c2StaleHandleDeletes++;
      return false;
    }
    if (sqsMsg.deleted) return false;
    sqsMsg.deleted = true;
    return true;
  }

  const m1 = sqsReceive(Date.now());
  const wPhoto1 = (async () =&gt; {
    // SAI: không gọi heartbeat gia hạn visibility trong khi xử lý mất 140ms
    await sleep(140);
    c2PhotoExecs++;
    sqsDelete(m1.receiptHandle);
  })();
  await sleep(95); // Hết VisibilityTimeout=70ms -&gt; worker 2 kéo trùng!
  const m2 = sqsReceive(Date.now());
  const wPhoto2 = m2
    ? (async () =&gt; {
        await sleep(30);
        c2PhotoExecs++;
        sqsDelete(m2.receiptHandle);
      })()
    : Promise.resolve();
  await Promise.all([wPhoto1, wPhoto2]);

  // Partial Batch Failure (SAI: ném lỗi cả lô thay vì trả batchItemFailures)
  const batchRecords = [
    { messageId: 'B1', ok: true },
    { messageId: 'B2', ok: true },
    { messageId: 'B3', ok: false },
    { messageId: 'B4', ok: true },
  ];
  const processedCount = new Map();
  let c2BatchFailedReturned = 0;
  async function runBatchHandlerBroken(records) {
    for (const rec of records) {
      if (!rec.ok) throw new Error(&#96;TRANSIENT_&#36;{rec.messageId}&#96;);
      processedCount.set(rec.messageId, (processedCount.get(rec.messageId) ?? 0) + 1);
    }
    return { batchItemFailures: [] };
  }
  try {
    await runBatchHandlerBroken(batchRecords);
  } catch {
    // Khi Lambda/worker ném lỗi cả lô, SQS giao lại TOÀN BỘ 4 tin ở lần sau
    c2BatchFailedReturned = batchRecords.length;
    batchRecords[2].ok = true;
    await runBatchHandlerBroken(batchRecords);
  }
  let c2WastedReprocesses = 0;
  for (const [, cnt] of processedCount) if (cnt &gt; 1) c2WastedReprocesses += cnt - 1;

  // FIFO Queue: SAI khi dồn mọi tủ vào 1 MessageGroupId='all-lockers'
  const fifoCommands = [
    { lockerId: 'LOCKER-A', seq: 1 },
    { lockerId: 'LOCKER-B', seq: 1 },
    { lockerId: 'LOCKER-C', seq: 1 },
    { lockerId: 'LOCKER-A', seq: 2 },
    { lockerId: 'LOCKER-B', seq: 2 },
    { lockerId: 'LOCKER-C', seq: 2 },
  ].map((cmd) =&gt; ({ ...cmd, groupId: 'all-lockers' })); // SAI: thiếu phân nhóm theo cmd.lockerId

  const lockedGroups = new Set();
  const activeNow = new Set();
  let c2PeakConcurrentGroups = 0;
  const lockerSeen = { 'LOCKER-A': [], 'LOCKER-B': [], 'LOCKER-C': [] };
  const pendingFifo = [...fifoCommands];

  async function fifoWorker() {
    while (pendingFifo.length &gt; 0) {
      const idx = pendingFifo.findIndex((m) =&gt; !lockedGroups.has(m.groupId));
      if (idx === -1) {
        await sleep(5);
        continue;
      }
      const [msg] = pendingFifo.splice(idx, 1);
      lockedGroups.add(msg.groupId);
      activeNow.add(msg.lockerId);
      c2PeakConcurrentGroups = Math.max(c2PeakConcurrentGroups, activeNow.size);
      await sleep(35);
      lockerSeen[msg.lockerId].push(msg.seq);
      activeNow.delete(msg.lockerId);
      lockedGroups.delete(msg.groupId);
    }
  }
  await Promise.all([fifoWorker(), fifoWorker(), fifoWorker()]);
  const c2FifoOrderOk = Object.values(lockerSeen).every((arr) =&gt; arr.join(',') === '1,2');

  const c2Pass =
    c2PhotoExecs === 1 &amp;&amp;
    c2StaleHandleDeletes === 0 &amp;&amp;
    sqsMsg.deleted === true &amp;&amp;
    c2BatchFailedReturned === 1 &amp;&amp;
    c2WastedReprocesses === 0 &amp;&amp;
    c2PeakConcurrentGroups === 3 &amp;&amp;
    c2FifoOrderOk;

  // =========================================================================
  // TODO 3 (Bài 7.3) — Apache Kafka: Partition Key, Consumer Group, Non-Blocking Retry/DLT &amp; Replay
  // LỖI CỐ TÌNH:
  //   (a) Gửi với key = null (round-robin) làm đảo thứ tự created -&gt; picked_up -&gt; delivered của cùng parcelId.
  //   (b) 5 consumer cho 3 partition để thừa 2 consumer IDLE; retry tại chỗ + kẹt poison gây chặn đầu hàng (holBlocked).
  //   (c) Nhóm cg-audit khởi chạy với auto.offset.reset = 'latest' nên bỏ lỡ toàn bộ 9 sự kiện lịch sử (auditReplayed = 0).
  // =========================================================================
  const NUM_PARTITIONS = 3;
  const partitions = [[], [], []];
  const parcelEvents = [
    { parcelId: 'DC-101', step: 1, type: 'created' },
    { parcelId: 'DC-102', step: 1, type: 'created' },
    { parcelId: 'DC-101', step: 2, type: 'picked_up' },
    { parcelId: 'DC-103', step: 1, type: 'created' },
    { parcelId: 'DC-102', step: 2, type: 'picked_up' },
    { parcelId: 'DC-101', step: 3, type: 'delivered' },
    { parcelId: 'DC-103', step: 2, type: 'picked_up' },
    { parcelId: 'DC-102', step: 3, type: 'delivered' },
    { parcelId: 'DC-103', step: 3, type: 'delivered' },
  ];
  // SAI: round-robin (key = null) nên các bước của DC-101 nằm rải ở các partition khác nhau
  parcelEvents.forEach((evt, i) =&gt; {
    const p = i % NUM_PARTITIONS;
    partitions[p].push({ offset: partitions[p].length, key: null, value: JSON.stringify(evt) });
  });

  // Kiểm tra bất biến: tất cả sự kiện của cùng 1 parcelId phải nằm trong CÙNG 1 partition để giữ thứ tự
  const parcelToPartition = new Map();
  let c3OrderViolations = 0;
  for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
    for (const rec of partitions[p]) {
      const { parcelId } = JSON.parse(rec.value);
      if (parcelToPartition.has(parcelId) &amp;&amp; parcelToPartition.get(parcelId) !== p) c3OrderViolations++;
      else parcelToPartition.set(parcelId, p);
    }
  }

  // SAI: 5 consumer chia 3 partition -&gt; 2 consumer ngồi không
  const c3ConsumerCount = 5;
  const c3IdleConsumers = Math.max(0, c3ConsumerCount - NUM_PARTITIONS);

  // Mô phỏng xử lý trên 1 partition chứa 1 tin hỏng JSON, 1 lỗi tạm 503, và 1 tin lành phía sau
  const mixedLog = [
    { offset: 0, raw: '{broken-json' },
    { offset: 1, raw: JSON.stringify({ parcelId: 'DC-503', transientFail: true }) },
    { offset: 2, raw: JSON.stringify({ parcelId: 'DC-OK', transientFail: false }) },
  ];
  const c3Dlt = [];
  const c3RetryTopic = [];
  let c3HolBlocked = false;
  let c3HealthyHandledOrder = [];

  for (const rec of mixedLog) {
    try {
      const data = JSON.parse(rec.raw);
      if (data.transientFail) {
        // SAI: ngủ chờ retry tại chỗ ngay trên partition -&gt; chặn đứng DC-OK phía sau
        c3HolBlocked = true;
        await sleep(60);
        c3HealthyHandledOrder.push('DC-503-after-block');
      } else {
        c3HealthyHandledOrder.push('DC-OK');
      }
    } catch {
      // SAI: nuốt/bỏ qua mà không định tuyến sang DLT
      c3HolBlocked = true;
    }
  }

  // Nhóm mới cg-audit tham gia sau khi ghi xong 9 sự kiện: SAI khi đặt auto.offset.reset = 'latest'
  const c3AuditAutoOffsetReset = 'latest';
  let c3AuditReplayed = 0;
  if (c3AuditAutoOffsetReset === 'earliest') {
    for (const part of partitions) c3AuditReplayed += part.length;
  }

  const c3Pass =
    c3OrderViolations === 0 &amp;&amp;
    c3IdleConsumers === 0 &amp;&amp;
    c3Dlt.length === 1 &amp;&amp;
    c3RetryTopic.length === 1 &amp;&amp;
    c3HolBlocked === false &amp;&amp;
    c3HealthyHandledOrder[0] === 'DC-OK' &amp;&amp;
    c3AuditReplayed === 9;

  // =========================================================================
  // TODO 4 (Bài 7.4A) — Bộ chọn công cụ 6 cổng + Đo thật BullMQ 5 trên Redis 8.2.2
  // LỖI CỐ TÌNH:
  //   (a) Hàm pickQueueTool chỉ xếp theo "TPS tối đa" (Resume-Driven Development) nên chọn sai công cụ.
  //   (b) Hàng đợi BullMQ thật không gắn jobId cố định cho nhắc lịch nên huỷ theo ID thất bại, và không cấu hình retry/backoff cho DC-FLAKY.
  // =========================================================================
  function pickQueueToolBroken(req) {
    // SAI: thiên kiến "hệ lớn dùng Kafka", bỏ qua ràng buộc RAM 1 VPS, đa ngôn ngữ và Serverless
    if (req.peakJobsPerSec &lt;= 200 &amp;&amp; req.singleVps6Gb) return 'kafka';
    return 'bullmq';
  }
  const c4Student = pickQueueToolBroken({
    singleVps6Gb: true,
    nodeOnly: true,
    needsDelayedCancelById: true,
    polyglotRouting: false,
    serverlessZeroOps: false,
    multiDayReplay: false,
    peakJobsPerSec: 80,
  });
  const c4Polyglot = pickQueueToolBroken({
    singleVps6Gb: false,
    nodeOnly: false,
    needsDelayedCancelById: false,
    polyglotRouting: true,
    serverlessZeroOps: false,
    multiDayReplay: false,
    peakJobsPerSec: 300,
  });
  const c4Serverless = pickQueueToolBroken({
    singleVps6Gb: false,
    nodeOnly: true,
    needsDelayedCancelById: false,
    polyglotRouting: false,
    serverlessZeroOps: true,
    multiDayReplay: false,
    peakJobsPerSec: 150,
  });
  const c4Replay = pickQueueToolBroken({
    singleVps6Gb: false,
    nodeOnly: false,
    needsDelayedCancelById: false,
    polyglotRouting: false,
    serverlessZeroOps: false,
    multiDayReplay: true,
    peakJobsPerSec: 5000,
  });

  // Chạy BullMQ 5 THẬT trên Redis 8.2.2
  const q4 = new Queue('dc-c4-notify', { connection: producerConn, prefix: PREFIX });
  q4.on('error', () =&gt; {});
  queues.push(q4);
  let c4BurstDone = 0;
  let c4FlakyAttempts = 0;
  let c4FlakyCompleted = false;
  const w4 = new Worker(
    'dc-c4-notify',
    async (job) =&gt; {
      if (job.name === 'burst') {
        c4BurstDone++;
        return { ok: true };
      }
      if (job.name === 'flaky-mail') {
        c4FlakyAttempts++;
        if (c4FlakyAttempts === 1) throw new Error('SMTP_421_TRY_AGAIN');
        c4FlakyCompleted = true;
        return { ok: true };
      }
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 10 },
  );
  w4.on('error', () =&gt; {});
  workers.push(w4);

  // SAI: không đặt jobId cố định cho nhắc lịch -&gt; getJob('remind-DC-801') trả null!
  await q4.add('remind-24h', { parcelId: 'DC-801' }, { delay: 60_000 });
  const c4DelayedBefore = (await q4.getJobCounts('delayed')).delayed;
  const foundRemind = await q4.getJob('remind-DC-801');
  if (foundRemind) await foundRemind.remove();
  const c4DelayedAfter = (await q4.getJobCounts('delayed')).delayed;

  // Đẩy 40 job burst + 1 job lỗi tạm (SAI: thiếu attempts &amp; backoff)
  await q4.addBulk(
    Array.from({ length: 40 }, (_, i) =&gt; ({
      name: 'burst',
      data: { i },
      opts: { removeOnComplete: { count: 100 } },
    })),
  );
  await q4.add('flaky-mail', { parcelId: 'DC-FLAKY' }, { attempts: 1 });
  await waitUntil(() =&gt; c4BurstDone === 40 &amp;&amp; c4FlakyAttempts &gt;= 1, 2500);
  await sleep(120);

  const c4Pass =
    c4Student === 'bullmq' &amp;&amp;
    c4Polyglot === 'rabbitmq' &amp;&amp;
    c4Serverless === 'sqs' &amp;&amp;
    c4Replay === 'kafka' &amp;&amp;
    c4DelayedBefore === 1 &amp;&amp;
    c4DelayedAfter === 0 &amp;&amp;
    c4BurstDone === 40 &amp;&amp;
    c4FlakyCompleted === true &amp;&amp;
    c4FlakyAttempts === 2;

  // =========================================================================
  // TODO 5 (Bài 7.4B) — Mẫu Port &amp; Adapter: Đổi BullMQ &lt;-&gt; SQLite không sửa nghiệp vụ
  // LỖI CỐ TÌNH:
  //   (a) ParcelDispatchService gọi thẳng Queue của BullMQ (coupling chặt, không nhận Port).
  //   (b) Bảng dc_jobs thiếu ràng buộc UNIQUE(dedup_key) nên nhận trùng đơn hàng.
  // =========================================================================
  const q5 = new Queue('dc-c5-port', { connection: producerConn, prefix: PREFIX });
  q5.on('error', () =&gt; {});
  queues.push(q5);
  const c5BullDelivered = [];
  const w5 = new Worker(
    'dc-c5-port',
    async (job) =&gt; {
      c5BullDelivered.push(job.data.parcelId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  w5.on('error', () =&gt; {});
  workers.push(w5);

  const c5ServiceUsesPort = false; // SAI: nghiệp vụ gọi thẳng BullMQ Queue thay vì DeliveryDispatcherPort
  await q5.add('deliver', { parcelId: 'DC-901' }, { jobId: 'deliver-DC-901' });
  await q5.add('deliver', { parcelId: 'DC-901' }, { jobId: 'deliver-DC-901' });
  await q5.add('deliver', { parcelId: 'DC-902' }, { jobId: 'deliver-DC-902' });
  await waitUntil(() =&gt; c5BullDelivered.length &gt;= 2, 2000);

  const db5 = new DatabaseSync(':memory:');
  dbs.push(db5);
  // SAI: bảng thiếu UNIQUE(dedup_key) nên chèn trùng 2 lần cho cùng DC-901
  db5.exec(&#96;
    CREATE TABLE dc_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dedup_key TEXT NOT NULL,
      parcel_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING'
    );
  &#96;);
  const insertBroken = db5.prepare('INSERT INTO dc_jobs (dedup_key, parcel_id, kind) VALUES (?, ?, ?)');
  insertBroken.run('deliver-DC-901', 'DC-901', 'deliver');
  insertBroken.run('deliver-DC-901', 'DC-901', 'deliver'); // Lọt trùng!
  insertBroken.run('deliver-DC-902', 'DC-902', 'deliver');
  insertBroken.run('deliver-DC-903', 'DC-903', 'deliver');
  const c5SqliteRows = db5.prepare("SELECT parcel_id FROM dc_jobs WHERE kind = 'deliver'").all();
  const c5SqliteDedupBlocked = c5SqliteRows.length === 3;
  const c5BullCancelled = false;
  const c5SqliteCancelled = false;

  const c5Pass =
    c5ServiceUsesPort === true &amp;&amp;
    c5BullDelivered.length === 3 &amp;&amp;
    c5BullCancelled === true &amp;&amp;
    c5SqliteRows.length === 3 &amp;&amp;
    c5SqliteDedupBlocked === true &amp;&amp;
    c5SqliteCancelled === true;

  // =========================================================================
  // BẢNG CHẤM TỰ ĐỘNG (KHÔNG SỬA PHẦN NÀY)
  // =========================================================================
  const checks = [
    [
      'Check 1 (7.1 RabbitMQ Routing/Prefetch/DLX)',
      c1Pass,
      &#96;express=&#36;{c1Queues['q-express'].length} standard=&#36;{c1Queues['q-standard'].length} unroutable=&#36;{c1Queues['q-unroutable'].length} courierA=&#36;{c1CourierCounts.A} courierB=&#36;{c1CourierCounts.B} hotLoops=&#36;{c1HotLoops} recovered=&#36;{c1TransientRecovered} dlq=&#36;{c1Queues['q-dlq'].length}&#96;,
    ],
    [
      'Check 2 (7.2 SQS Heartbeat/Batch/FIFO)',
      c2Pass,
      &#96;photoExecs=&#36;{c2PhotoExecs} staleDeletes=&#36;{c2StaleHandleDeletes} deleted=&#36;{sqsMsg.deleted} batchFailed=&#36;{c2BatchFailedReturned} wasted=&#36;{c2WastedReprocesses} peakGroups=&#36;{c2PeakConcurrentGroups} fifoOrder=&#36;{c2FifoOrderOk}&#96;,
    ],
    [
      'Check 3 (7.3 Kafka Key/Group/Retry-DLT/Replay)',
      c3Pass,
      &#96;orderViolations=&#36;{c3OrderViolations} idleConsumers=&#36;{c3IdleConsumers} dlt=&#36;{c3Dlt.length} retryTopic=&#36;{c3RetryTopic.length} holBlocked=&#36;{c3HolBlocked} firstHandled=&#36;{c3HealthyHandledOrder[0] ?? 'none'} auditReplayed=&#36;{c3AuditReplayed}&#96;,
    ],
    [
      'Check 4 (7.4A Tool Picker &amp; BullMQ 5 Proof)',
      c4Pass,
      &#96;picks=&#36;{c4Student}/&#36;{c4Polyglot}/&#36;{c4Serverless}/&#36;{c4Replay} delayed=&#36;{c4DelayedBefore}-&gt;&#36;{c4DelayedAfter} burst=&#36;{c4BurstDone}/40 flaky=&#36;{c4FlakyCompleted}(attempts=&#36;{c4FlakyAttempts})&#96;,
    ],
    [
      'Check 5 (7.4B Port &amp; Adapter Swap)',
      c5Pass,
      &#96;usesPort=&#36;{c5ServiceUsesPort} bullDelivered=&#36;{c5BullDelivered.length} bullCancel=&#36;{c5BullCancelled} sqliteRows=&#36;{c5SqliteRows.length} sqliteDedup=&#36;{c5SqliteDedupBlocked} sqliteCancel=&#36;{c5SqliteCancelled}&#96;,
    ],
  ];

  console.log('=== DORMCOURIER — LAB CHƯƠNG 7 (BẢN KHỞI ĐẦU HỎNG) ===');
  let passed = 0;
  for (const [name, ok, detail] of checks) {
    if (ok) passed++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{name} | &#36;{detail}&#96;);
  }
  console.log(&#96;TỔNG KẾT: &#36;{passed}/&#36;{checks.length} PASS&#96;);
  if (passed !== checks.length) process.exitCode = 1;
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  for (const db of dbs) db.close();
  await r.tat().catch(() =&gt; {});
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — một lần chạy; trên máy bạn số gói phân chia theo thời gian có thể xê dịch nhẹ nhưng cả 5 dòng <code>[FAIL]</code> giữ nguyên):</p>
<div class="out">=== DORMCOURIER — LAB CHƯƠNG 7 (BẢN KHỞI ĐẦU HỎNG) ===
[FAIL] Check 1 (7.1 RabbitMQ Routing/Prefetch/DLX) | express=0 standard=2 unroutable=0 courierA=6 courierB=0 hotLoops=7 recovered=1 dlq=0
[FAIL] Check 2 (7.2 SQS Heartbeat/Batch/FIFO) | photoExecs=2 staleDeletes=1 deleted=true batchFailed=4 wasted=2 peakGroups=1 fifoOrder=true
[FAIL] Check 3 (7.3 Kafka Key/Group/Retry-DLT/Replay) | orderViolations=3 idleConsumers=2 dlt=0 retryTopic=0 holBlocked=true firstHandled=DC-503-after-block auditReplayed=0
[FAIL] Check 4 (7.4A Tool Picker &amp; BullMQ 5 Proof) | picks=kafka/bullmq/bullmq/bullmq delayed=1-&gt;1 burst=40/40 flaky=false(attempts=1)
[FAIL] Check 5 (7.4B Port &amp; Adapter Swap) | usesPort=false bullDelivered=2 bullCancel=false sqliteRows=4 sqliteDedup=false sqliteCancel=false
TỔNG KẾT: 0/5 PASS</div>

<h3>4. Gợi ý 3 bậc — chỉ đọc từng bậc khi thật sự kẹt</h3>
<p>Hãy tự sửa cả năm lỗi trước. Kẹt mới đọc Bậc 1; chỉ xuống Bậc 2 hoặc Bậc 3 cho đúng mục đang tắc.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ kiến trúc (mỗi broker đảm bảo điều gì)</div><div class="lz-nsub">Check 1: ký tự đại diện AMQP <code>*</code> khớp đúng một khúc, <code>#</code> khớp không hoặc nhiều khúc; tin không khớp cần Alternate Exchange, chia tải công bằng cần <code>prefetch = 1</code>, còn thử lại trễ cần Wait-Queue TTL + DLX thay vì <code>requeue = true</code>. Check 2: SQS không tự gia hạn khoá như BullMQ — bạn phải tự gửi heartbeat, trả lỗi từng phần trong lô và chia <code>MessageGroupId</code> theo từng tủ. Check 3: thứ tự Kafka chỉ tồn tại trong cùng một partition (dùng khoá thực thể), consumer dư ngồi không, lỗi phải rẽ khỏi partition chính và phát lại bắt đầu ở offset <code>0</code>. Check 4 &amp; 5: lọc theo ràng buộc cứng trước, rồi bọc SDK hàng đợi sau một Port miền hẹp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Tham số, API và ràng buộc cụ thể</div><div class="lz-nsub">Check 1: đổi pattern thành <code>parcel.express.*</code>, đặt <code>c1AlternateExchange = 'q-unroutable'</code>, <code>c1Prefetch = 1</code>, đẩy tin lỗi vào <code>c1WaitQueue</code> với <code>readyAt = Date.now() + 30</code> và tăng <code>xDeathRejected</code>; chạm <code>xDeathRejected &gt;= 2</code> thì đưa vào <code>c1Queues['q-dlq']</code>. Check 2: bật <code>setInterval(() =&gt; sqsChangeVisibility(m1.receiptHandle, VISIBILITY_MS), 30)</code> và <code>clearInterval</code> trong <code>finally</code>; trả <code>{ batchItemFailures: [{ itemIdentifier: rec.messageId }] }</code>; gán <code>groupId: cmd.lockerId</code>. Check 3: dùng <code>hashPartition(evt.parcelId, NUM_PARTITIONS)</code>, <code>c3ConsumerCount = 3</code>, <code>try { JSON.parse } catch</code> → <code>c3Dlt.push</code>, <code>transientFail</code> → <code>c3RetryTopic.push</code> và <code>c3AuditAutoOffsetReset = 'earliest'</code>. Check 4: thêm <code>jobId: 'remind-DC-801'</code> cho <code>remind-24h</code> và <code>attempts: 3, backoff: { type: 'exponential', delay: 40 }</code> cho <code>flaky-mail</code>. Check 5: tách <code>ParcelDispatchService(port)</code> và thêm <code>UNIQUE</code> lên <code>dc_jobs.dedup_key</code> + <code>INSERT OR IGNORE</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Các tiểu tiết dễ vấp ngay trước khi mở lời giải</div><div class="lz-nsub">Check 1: nhớ rằng <code>MAX_REJECTED = 2</code> tương ứng 1 lần chạy đầu + 2 lần thử lại = tổng 3 lần thử trước khi sang DLQ. Check 2: luôn xoá timer heartbeat trong <code>finally</code> để tiến trình Node thoát êm thay vì bị giữ sống bởi interval. Check 3: bọc <code>JSON.parse</code> trong khối <code>try/catch</code> riêng trước khi kiểm <code>data.transientFail</code> để JSON hỏng bay thẳng vào <code>.dlt</code>, không vào <code>.retry</code>. Check 4 &amp; 5: gọi <code>await w4.waitUntilReady()</code> / <code>await w5.waitUntilReady()</code> và đặt <code>removeOnComplete: { age: 3600, count: 500 }</code> trên <code>bullmqAdapter</code> để Redis giữ khoá <code>jobId</code> chống trùng khi gọi đúp.</div></div></div>
</div>

<h3>5. Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<table>
  <thead><tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Điều kiện đạt (đo tự động)</th></tr></thead>
  <tbody>
    <tr><td><strong>1. RabbitMQ Routing, Prefetch &amp; Wait-Queue DLX</strong></td><td>2,0</td><td><code>express=2</code>, <code>standard=2</code>, <code>unroutable=1</code>, <code>courierA&gt;=1</code>, <code>courierB&gt;=2</code>, <code>hotLoops=0</code>, <code>recovered=1</code>, <code>dlq=1</code>.</td></tr>
    <tr><td><strong>2. SQS Heartbeat, Partial Batch &amp; Chia nhóm FIFO</strong></td><td>2,0</td><td><code>photoExecs=1</code>, <code>staleDeletes=0</code>, <code>deleted=true</code>, <code>batchFailed=1</code>, <code>wasted=0</code>, <code>peakGroups=3</code>, <code>fifoOrder=true</code>.</td></tr>
    <tr><td><strong>3. Kafka Key Ordering, Group, Retry/DLT &amp; Replay</strong></td><td>2,0</td><td><code>orderViolations=0</code>, <code>idleConsumers=0</code>, <code>dlt=1</code>, <code>retryTopic=1</code>, <code>holBlocked=false</code>, <code>firstHandled=DC-OK</code>, <code>auditReplayed=9</code>.</td></tr>
    <tr><td><strong>4. Bộ chọn 6 cổng &amp; Đo thật BullMQ 5</strong></td><td>2,0</td><td><code>picks=bullmq/rabbitmq/sqs/kafka</code>, <code>delayed=1-&gt;0</code>, <code>burst=40/40</code>, <code>flaky=true(attempts=2)</code> trên Redis 8.2.2 thật.</td></tr>
    <tr><td><strong>5. Ranh giới Port &amp; Adapter (BullMQ &amp; SQLite)</strong></td><td>2,0</td><td><code>usesPort=true</code>, <code>bullDelivered=3</code>, <code>bullCancel=true</code>, <code>sqliteRows=3</code>, <code>sqliteDedup=true</code>, <code>sqliteCancel=true</code>.</td></tr>
    <tr><td><strong>Tổng cộng (Ngưỡng đạt: &ge; 8,0 / 10)</strong></td><td><strong>10,0</strong></td><td>Sửa điều kiện chấm điểm hoặc gán cứng biến kết quả tính <code>0</code> điểm tiêu chí đó.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu lời giải của bạn với <code>chay/job-7-5-lab/02-loi-giai-chuan.mjs</code> dưới đây. Chú ý phần chấm điểm giữ nguyên từng chữ so với bản khởi đầu, đồng thời mọi worker, queue, SQLite và Redis tạm đều đóng sạch trong <code>finally</code>:</p>

<pre><code class="language-javascript">// chay/job-7-5-lab/02-loi-giai-chuan.mjs
// LỜI GIẢI THAM KHẢO — DormCourier (đạt trọn 5/5 PASS trên BullMQ 5 + Redis 8.2.2 + SQLite).
// Chạy: node chay/job-7-5-lab/02-loi-giai-chuan.mjs

import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18646;
const PREFIX = 'dormcourier-fixed';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

async function waitUntil(fn, timeoutMs = 4000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    if (await fn()) return;
    await sleep(20);
  }
}

function matchTopic(pattern, key) {
  const p = pattern.split('.');
  const k = key.split('.');
  const dfs = (i, j) =&gt; {
    if (i === p.length &amp;&amp; j === k.length) return true;
    if (i === p.length) return false;
    if (p[i] === '#') return dfs(i + 1, j) || (j &lt; k.length &amp;&amp; dfs(i, j + 1));
    if (j === k.length) return false;
    if (p[i] === '*' || p[i] === k[j]) return dfs(i + 1, j + 1);
    return false;
  };
  return dfs(0, 0);
}

function hashPartition(key, numPartitions) {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % numPartitions;
}

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '64mb', '--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };
const queues = [];
const workers = [];
const dbs = [];

try {
  // =========================================================================
  // SỬA 1 (Bài 7.1) — RabbitMQ: Topic Binding chuẩn, Alternate Exchange, prefetch = 1 &amp; Wait-Queue TTL + DLX
  // =========================================================================
  const c1Bindings = [
    { queue: 'q-express', pattern: 'parcel.express.*' },
    { queue: 'q-standard', pattern: 'parcel.standard.#' },
  ];
  const c1AlternateExchange = 'q-unroutable';
  const c1Queues = { 'q-express': [], 'q-standard': [], 'q-unroutable': [], 'q-dlq': [] };

  function publishTopicC1(routingKey, payload) {
    const matched = c1Bindings.filter((b) =&gt; matchTopic(b.pattern, routingKey));
    if (matched.length === 0) {
      if (c1AlternateExchange) c1Queues[c1AlternateExchange].push({ routingKey, payload });
      return;
    }
    for (const b of matched) c1Queues[b.queue].push({ routingKey, payload });
  }

  publishTopicC1('parcel.express.created', { id: 'EX-1' });
  publishTopicC1('parcel.express.urgent', { id: 'EX-2' });
  publishTopicC1('parcel.standard.created', { id: 'ST-1' });
  publishTopicC1('parcel.standard.dorm.b2', { id: 'ST-2' });
  publishTopicC1('parcel.unknown.ping', { id: 'UN-1' });

  // Đặt prefetch = 1 -&gt; chia tải công bằng giữa courier-A (30ms) và courier-B (10ms)
  const c1Prefetch = 1;
  const c1Work = ['P1', 'P2', 'P3', 'P4', 'P5', 'P6'];
  const c1CourierCounts = { A: 0, B: 0 };
  if (c1Prefetch === 1) {
    const idx = { cur: 0 };
    const runCourier = async (name, ms) =&gt; {
      while (idx.cur &lt; c1Work.length) {
        const my = c1Work[idx.cur++];
        if (!my) break;
        await sleep(ms);
        c1CourierCounts[name]++;
      }
    };
    await Promise.all([runCourier('A', 30), runCourier('B', 10)]);
  }

  // nack(requeue=false) -&gt; Wait-Queue TTL (30ms) -&gt; DLX quay lại main; quá 2 lần rejected (tổng 3 lần thử) -&gt; q-dlq
  const MAX_REJECTED = 2;
  let c1HotLoops = 0;
  let c1TransientRecovered = 0;
  const c1Main = [
    { id: 'PKG-FLAKY', mode: 'flaky', xDeathRejected: 0, readyAt: Date.now() },
    { id: 'PKG-POISON', mode: 'poison', xDeathRejected: 0, readyAt: Date.now() },
  ];
  const c1WaitQueue = [];
  let flakySeen = 0;

  while (c1Main.length &gt; 0 || c1WaitQueue.length &gt; 0) {
    const now = Date.now();
    for (let i = c1WaitQueue.length - 1; i &gt;= 0; i--) {
      if (c1WaitQueue[i].readyAt &lt;= now) c1Main.push(c1WaitQueue.splice(i, 1)[0]);
    }
    if (c1Main.length === 0) {
      await sleep(10);
      continue;
    }
    const msg = c1Main.shift();
    const failTransient = msg.mode === 'flaky' &amp;&amp; flakySeen === 0;
    const failPoison = msg.mode === 'poison';
    if (failTransient || failPoison) {
      if (failTransient) flakySeen++;
      if (msg.xDeathRejected &gt;= MAX_REJECTED) {
        c1Queues['q-dlq'].push(msg); // Đạt trần 3 lần thử -&gt; chuyển DLQ để ops kiểm tra
      } else {
        // nack(requeue=false) -&gt; Wait-Queue có x-message-ttl rồi DLX trả lại hàng chính
        msg.xDeathRejected++;
        msg.readyAt = Date.now() + 30;
        c1WaitQueue.push(msg);
      }
      continue;
    }
    c1TransientRecovered++;
  }

  const c1Pass =
    c1Queues['q-express'].length === 2 &amp;&amp;
    c1Queues['q-standard'].length === 2 &amp;&amp;
    c1Queues['q-unroutable'].length === 1 &amp;&amp;
    c1CourierCounts.A &gt;= 1 &amp;&amp;
    c1CourierCounts.B &gt;= 2 &amp;&amp;
    c1HotLoops === 0 &amp;&amp;
    c1TransientRecovered === 1 &amp;&amp;
    c1Queues['q-dlq'].length === 1;

  // =========================================================================
  // SỬA 2 (Bài 7.2) — Cloud Queue (SQS): Heartbeat Visibility, Partial Batch &amp; FIFO MessageGroupId theo lockerId
  // =========================================================================
  const VISIBILITY_MS = 70;
  const sqsMsg = {
    id: 'PHOTO-01',
    visibleAt: Date.now(),
    activeHandle: null,
    receiveCount: 0,
    deleted: false,
  };
  let c2PhotoExecs = 0;
  let c2StaleHandleDeletes = 0;

  function sqsReceive(now) {
    if (sqsMsg.deleted || now &lt; sqsMsg.visibleAt) return null;
    sqsMsg.receiveCount++;
    sqsMsg.activeHandle = &#96;rh-&#36;{sqsMsg.receiveCount}&#96;;
    sqsMsg.visibleAt = now + VISIBILITY_MS;
    return { id: sqsMsg.id, receiptHandle: sqsMsg.activeHandle };
  }
  function sqsChangeVisibility(handle, extraMs) {
    const now = Date.now();
    // Giống SQS thật (MessageNotInflight): tin đã hết VisibilityTimeout thì không gia hạn được bằng handle cũ
    if (sqsMsg.deleted || handle !== sqsMsg.activeHandle || now &gt;= sqsMsg.visibleAt) return false;
    sqsMsg.visibleAt = now + extraMs;
    return true;
  }
  function sqsDelete(handle) {
    if (handle !== sqsMsg.activeHandle) {
      // Mock trả false để đếm lỗi; SQS thật có thể trả HTTP 200 nhưng không xoá bản đang bị worker khác giữ,
      // nên đừng dựa vào mã lỗi để phát hiện.
      c2StaleHandleDeletes++;
      return false;
    }
    if (sqsMsg.deleted) return false;
    sqsMsg.deleted = true;
    return true;
  }

  const m1 = sqsReceive(Date.now());
  const wPhoto1 = (async () =&gt; {
    // Bật vòng heartbeat ChangeMessageVisibility mỗi 30ms (&lt; VISIBILITY_MS/2) và luôn dừng trong finally
    const hb = setInterval(() =&gt; sqsChangeVisibility(m1.receiptHandle, VISIBILITY_MS), 30);
    try {
      await sleep(140);
      c2PhotoExecs++;
      sqsDelete(m1.receiptHandle);
    } finally {
      clearInterval(hb);
    }
  })();
  await sleep(95); // Nhờ heartbeat gia hạn, worker 2 kéo về null -&gt; 0 chạy trùng!
  const m2 = sqsReceive(Date.now());
  const wPhoto2 = m2
    ? (async () =&gt; {
        await sleep(30);
        c2PhotoExecs++;
        sqsDelete(m2.receiptHandle);
      })()
    : Promise.resolve();
  await Promise.all([wPhoto1, wPhoto2]);

  // Partial Batch Failure: trả về chỉ messageId bị lỗi trong batchItemFailures
  const batchRecords = [
    { messageId: 'B1', ok: true },
    { messageId: 'B2', ok: true },
    { messageId: 'B3', ok: false },
    { messageId: 'B4', ok: true },
  ];
  const processedCount = new Map();
  async function runBatchHandlerFixed(records) {
    const batchItemFailures = [];
    for (const rec of records) {
      try {
        if (!rec.ok) throw new Error(&#96;TRANSIENT_&#36;{rec.messageId}&#96;);
        processedCount.set(rec.messageId, (processedCount.get(rec.messageId) ?? 0) + 1);
      } catch {
        batchItemFailures.push({ itemIdentifier: rec.messageId });
      }
    }
    return { batchItemFailures };
  }
  const firstBatchRes = await runBatchHandlerFixed(batchRecords);
  const c2BatchFailedReturned = firstBatchRes.batchItemFailures.length;
  const retryIds = new Set(firstBatchRes.batchItemFailures.map((x) =&gt; x.itemIdentifier));
  const retryBatch = batchRecords.filter((r) =&gt; retryIds.has(r.messageId)).map((r) =&gt; ({ ...r, ok: true }));
  await runBatchHandlerFixed(retryBatch);
  let c2WastedReprocesses = 0;
  for (const [, cnt] of processedCount) if (cnt &gt; 1) c2WastedReprocesses += cnt - 1;

  // FIFO Queue: gán MessageGroupId = cmd.lockerId -&gt; 3 tủ chạy song song, vẫn giữ thứ tự 1 -&gt; 2 trong từng tủ
  const fifoCommands = [
    { lockerId: 'LOCKER-A', seq: 1 },
    { lockerId: 'LOCKER-B', seq: 1 },
    { lockerId: 'LOCKER-C', seq: 1 },
    { lockerId: 'LOCKER-A', seq: 2 },
    { lockerId: 'LOCKER-B', seq: 2 },
    { lockerId: 'LOCKER-C', seq: 2 },
  ].map((cmd) =&gt; ({ ...cmd, groupId: cmd.lockerId }));

  const lockedGroups = new Set();
  const activeNow = new Set();
  let c2PeakConcurrentGroups = 0;
  const lockerSeen = { 'LOCKER-A': [], 'LOCKER-B': [], 'LOCKER-C': [] };
  const pendingFifo = [...fifoCommands];

  async function fifoWorker() {
    while (pendingFifo.length &gt; 0) {
      const idx = pendingFifo.findIndex((m) =&gt; !lockedGroups.has(m.groupId));
      if (idx === -1) {
        await sleep(5);
        continue;
      }
      const [msg] = pendingFifo.splice(idx, 1);
      lockedGroups.add(msg.groupId);
      activeNow.add(msg.lockerId);
      c2PeakConcurrentGroups = Math.max(c2PeakConcurrentGroups, activeNow.size);
      await sleep(35);
      lockerSeen[msg.lockerId].push(msg.seq);
      activeNow.delete(msg.lockerId);
      lockedGroups.delete(msg.groupId);
    }
  }
  await Promise.all([fifoWorker(), fifoWorker(), fifoWorker()]);
  const c2FifoOrderOk = Object.values(lockerSeen).every((arr) =&gt; arr.join(',') === '1,2');

  const c2Pass =
    c2PhotoExecs === 1 &amp;&amp;
    c2StaleHandleDeletes === 0 &amp;&amp;
    sqsMsg.deleted === true &amp;&amp;
    c2BatchFailedReturned === 1 &amp;&amp;
    c2WastedReprocesses === 0 &amp;&amp;
    c2PeakConcurrentGroups === 3 &amp;&amp;
    c2FifoOrderOk;

  // =========================================================================
  // SỬA 3 (Bài 7.3) — Apache Kafka: Partition Key theo parcelId, 3 Consumer/3 Partition, Non-Blocking Retry/DLT &amp; Replay
  // =========================================================================
  const NUM_PARTITIONS = 3;
  const partitions = [[], [], []];
  const parcelEvents = [
    { parcelId: 'DC-101', step: 1, type: 'created' },
    { parcelId: 'DC-102', step: 1, type: 'created' },
    { parcelId: 'DC-101', step: 2, type: 'picked_up' },
    { parcelId: 'DC-103', step: 1, type: 'created' },
    { parcelId: 'DC-102', step: 2, type: 'picked_up' },
    { parcelId: 'DC-101', step: 3, type: 'delivered' },
    { parcelId: 'DC-103', step: 2, type: 'picked_up' },
    { parcelId: 'DC-102', step: 3, type: 'delivered' },
    { parcelId: 'DC-103', step: 3, type: 'delivered' },
  ];
  // Băm theo parcelId -&gt; toàn bộ vòng đời một đơn rơi vào đúng 1 partition, giữ thứ tự tuyệt đối
  for (const evt of parcelEvents) {
    const p = hashPartition(evt.parcelId, NUM_PARTITIONS);
    partitions[p].push({ offset: partitions[p].length, key: evt.parcelId, value: JSON.stringify(evt) });
  }

  const parcelToPartition = new Map();
  let c3OrderViolations = 0;
  for (let p = 0; p &lt; NUM_PARTITIONS; p++) {
    for (const rec of partitions[p]) {
      const { parcelId } = JSON.parse(rec.value);
      if (parcelToPartition.has(parcelId) &amp;&amp; parcelToPartition.get(parcelId) !== p) c3OrderViolations++;
      else parcelToPartition.set(parcelId, p);
    }
  }

  // Số consumer trong group &lt;= số partition -&gt; 0 consumer ngồi không
  const c3ConsumerCount = 3;
  const c3IdleConsumers = Math.max(0, c3ConsumerCount - NUM_PARTITIONS);

  // Non-blocking error handling: JSON hỏng -&gt; .dlt, lỗi tạm 503 -&gt; .retry rồi commit offset+1 để đi tiếp DC-OK ngay
  const mixedLog = [
    { offset: 0, raw: '{broken-json' },
    { offset: 1, raw: JSON.stringify({ parcelId: 'DC-503', transientFail: true }) },
    { offset: 2, raw: JSON.stringify({ parcelId: 'DC-OK', transientFail: false }) },
  ];
  const c3Dlt = [];
  const c3RetryTopic = [];
  let c3HolBlocked = false;
  const c3HealthyHandledOrder = [];

  for (const rec of mixedLog) {
    let data;
    try {
      data = JSON.parse(rec.raw);
    } catch {
      c3Dlt.push({ offset: rec.offset, reason: 'INVALID_JSON', raw: rec.raw });
      continue; // Commit offset + 1 sau khi ghi .dlt xong
    }
    if (data.transientFail) {
      c3RetryTopic.push({ offset: rec.offset, parcelId: data.parcelId, attempt: 1 });
      continue; // Không ngủ trên partition chính -&gt; DC-OK chạy ngay lập tức
    }
    c3HealthyHandledOrder.push(data.parcelId);
  }

  // Nhóm mới cg-audit đọc lịch sử với auto.offset.reset = 'earliest' (offset 0)
  const c3AuditAutoOffsetReset = 'earliest';
  let c3AuditReplayed = 0;
  if (c3AuditAutoOffsetReset === 'earliest') {
    for (const part of partitions) c3AuditReplayed += part.length;
  }

  const c3Pass =
    c3OrderViolations === 0 &amp;&amp;
    c3IdleConsumers === 0 &amp;&amp;
    c3Dlt.length === 1 &amp;&amp;
    c3RetryTopic.length === 1 &amp;&amp;
    c3HolBlocked === false &amp;&amp;
    c3HealthyHandledOrder[0] === 'DC-OK' &amp;&amp;
    c3AuditReplayed === 9;

  // =========================================================================
  // SỬA 4 (Bài 7.4A) — Cây quyết định 6 cổng + Chứng minh BullMQ 5 thật trên Redis 8.2.2
  // =========================================================================
  function pickQueueToolFixed(req) {
    // Cổng 1: Cần nhật ký phát lại nhiều ngày / đa consumer group độc lập -&gt; Kafka
    if (req.multiDayReplay) return 'kafka';
    // Cổng 2: Serverless / Zero-ops trên cloud -&gt; SQS
    if (req.serverlessZeroOps) return 'sqs';
    // Cổng 3: Đa ngôn ngữ (Node + Java + Python) cần định tuyến exchange -&gt; RabbitMQ
    if (req.polyglotRouting || !req.nodeOnly) return 'rabbitmq';
    // Cổng 4: Stack Node.js, 1 VPS 6 GB RAM, cần delay dài + huỷ theo jobId -&gt; BullMQ
    return 'bullmq';
  }
  const c4Student = pickQueueToolFixed({
    singleVps6Gb: true,
    nodeOnly: true,
    needsDelayedCancelById: true,
    polyglotRouting: false,
    serverlessZeroOps: false,
    multiDayReplay: false,
    peakJobsPerSec: 80,
  });
  const c4Polyglot = pickQueueToolFixed({
    singleVps6Gb: false,
    nodeOnly: false,
    needsDelayedCancelById: false,
    polyglotRouting: true,
    serverlessZeroOps: false,
    multiDayReplay: false,
    peakJobsPerSec: 300,
  });
  const c4Serverless = pickQueueToolFixed({
    singleVps6Gb: false,
    nodeOnly: true,
    needsDelayedCancelById: false,
    polyglotRouting: false,
    serverlessZeroOps: true,
    multiDayReplay: false,
    peakJobsPerSec: 150,
  });
  const c4Replay = pickQueueToolFixed({
    singleVps6Gb: false,
    nodeOnly: false,
    needsDelayedCancelById: false,
    polyglotRouting: false,
    serverlessZeroOps: false,
    multiDayReplay: true,
    peakJobsPerSec: 5000,
  });

  const q4 = new Queue('dc-c4-notify', { connection: producerConn, prefix: PREFIX });
  q4.on('error', () =&gt; {});
  queues.push(q4);
  let c4BurstDone = 0;
  let c4FlakyAttempts = 0;
  let c4FlakyCompleted = false;
  const w4 = new Worker(
    'dc-c4-notify',
    async (job) =&gt; {
      if (job.name === 'burst') {
        c4BurstDone++;
        return { ok: true };
      }
      if (job.name === 'flaky-mail') {
        c4FlakyAttempts++;
        if (c4FlakyAttempts === 1) throw new Error('SMTP_421_TRY_AGAIN');
        c4FlakyCompleted = true;
        return { ok: true };
      }
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 10 },
  );
  w4.on('error', () =&gt; {});
  workers.push(w4);
  await w4.waitUntilReady();

  // Gắn jobId cố định để huỷ nhắc lịch 24h chỉ bằng getJob(id).remove()
  await q4.add('remind-24h', { parcelId: 'DC-801' }, { jobId: 'remind-DC-801', delay: 60_000 });
  const c4DelayedBefore = (await q4.getJobCounts('delayed')).delayed;
  const foundRemind = await q4.getJob('remind-DC-801');
  if (foundRemind) await foundRemind.remove();
  const c4DelayedAfter = (await q4.getJobCounts('delayed')).delayed;

  await q4.addBulk(
    Array.from({ length: 40 }, (_, i) =&gt; ({
      name: 'burst',
      data: { i },
      opts: { removeOnComplete: { count: 100 } },
    })),
  );
  await q4.add(
    'flaky-mail',
    { parcelId: 'DC-FLAKY' },
    { attempts: 3, backoff: { type: 'exponential', delay: 40 }, removeOnComplete: { count: 100 } },
  );
  await waitUntil(() =&gt; c4BurstDone === 40 &amp;&amp; c4FlakyCompleted === true, 3000);

  const c4Pass =
    c4Student === 'bullmq' &amp;&amp;
    c4Polyglot === 'rabbitmq' &amp;&amp;
    c4Serverless === 'sqs' &amp;&amp;
    c4Replay === 'kafka' &amp;&amp;
    c4DelayedBefore === 1 &amp;&amp;
    c4DelayedAfter === 0 &amp;&amp;
    c4BurstDone === 40 &amp;&amp;
    c4FlakyCompleted === true &amp;&amp;
    c4FlakyAttempts === 2;

  // =========================================================================
  // SỬA 5 (Bài 7.4B) — Port &amp; Adapter hẹp: cùng 1 ParcelDispatchService chạy trên BullMQ 5 và SQLite
  // =========================================================================
  class ParcelDispatchService {
    constructor(port) {
      this.port = port;
    }
    async dispatchSampleBatch() {
      await this.port.enqueueDelivery('DC-901');
      await this.port.enqueueDelivery('DC-901'); // Trùng -&gt; adapter phải chặn
      await this.port.enqueueDelivery('DC-902');
      await this.port.enqueueDelivery('DC-903');
      await this.port.scheduleReminder('DC-901', 60_000);
      return await this.port.cancelReminder('DC-901');
    }
  }

  // Adapter 1: BullMQ 5 thật trên Redis 8.2.2
  const q5 = new Queue('dc-c5-port', { connection: producerConn, prefix: PREFIX });
  q5.on('error', () =&gt; {});
  queues.push(q5);
  const c5BullDelivered = [];
  const w5 = new Worker(
    'dc-c5-port',
    async (job) =&gt; {
      if (job.name === 'deliver') c5BullDelivered.push(job.data.parcelId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  w5.on('error', () =&gt; {});
  workers.push(w5);
  await w5.waitUntilReady();

  const bullmqAdapter = {
    async enqueueDelivery(parcelId) {
      await q5.add(
        'deliver',
        { parcelId },
        { jobId: &#96;deliver-&#36;{parcelId}&#96;, removeOnComplete: { age: 3600, count: 500 } },
      );
    },
    async scheduleReminder(parcelId, delayMs) {
      await q5.add('remind', { parcelId }, { jobId: &#96;remind-&#36;{parcelId}&#96;, delay: delayMs });
    },
    async cancelReminder(parcelId) {
      const job = await q5.getJob(&#96;remind-&#36;{parcelId}&#96;);
      if (!job) return false;
      await job.remove();
      return (await q5.getJob(&#96;remind-&#36;{parcelId}&#96;)) == null;
    },
  };

  // Adapter 2: SQLite không cần Redis (UNIQUE(dedup_key) chống trùng tương đương)
  const db5 = new DatabaseSync(':memory:');
  dbs.push(db5);
  db5.exec(&#96;
    CREATE TABLE dc_jobs (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      dedup_key TEXT NOT NULL UNIQUE,
      parcel_id TEXT NOT NULL,
      kind TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING'
    );
  &#96;);
  const ins5 = db5.prepare('INSERT OR IGNORE INTO dc_jobs (dedup_key, parcel_id, kind) VALUES (?, ?, ?)');
  const del5 = db5.prepare('DELETE FROM dc_jobs WHERE dedup_key = ?');

  const sqliteAdapter = {
    async enqueueDelivery(parcelId) {
      ins5.run(&#96;deliver-&#36;{parcelId}&#96;, parcelId, 'deliver');
    },
    async scheduleReminder(parcelId) {
      ins5.run(&#96;remind-&#36;{parcelId}&#96;, parcelId, 'remind');
    },
    async cancelReminder(parcelId) {
      return del5.run(&#96;remind-&#36;{parcelId}&#96;).changes === 1;
    },
  };

  const c5ServiceUsesPort = true;
  const svcBull = new ParcelDispatchService(bullmqAdapter);
  const c5BullCancelled = await svcBull.dispatchSampleBatch();
  await waitUntil(() =&gt; c5BullDelivered.length === 3, 2000);

  const svcSqlite = new ParcelDispatchService(sqliteAdapter);
  const c5SqliteCancelled = await svcSqlite.dispatchSampleBatch();
  const c5SqliteRows = db5.prepare("SELECT parcel_id FROM dc_jobs WHERE kind = 'deliver'").all();
  const c5SqliteDedupBlocked = c5SqliteRows.length === 3;

  const c5Pass =
    c5ServiceUsesPort === true &amp;&amp;
    c5BullDelivered.length === 3 &amp;&amp;
    c5BullCancelled === true &amp;&amp;
    c5SqliteRows.length === 3 &amp;&amp;
    c5SqliteDedupBlocked === true &amp;&amp;
    c5SqliteCancelled === true;

  // =========================================================================
  // BẢNG CHẤM TỰ ĐỘNG (GIỐNG HỆT BẢN KHỞI ĐẦU)
  // =========================================================================
  const checks = [
    [
      'Check 1 (7.1 RabbitMQ Routing/Prefetch/DLX)',
      c1Pass,
      &#96;express=&#36;{c1Queues['q-express'].length} standard=&#36;{c1Queues['q-standard'].length} unroutable=&#36;{c1Queues['q-unroutable'].length} courierA=&#36;{c1CourierCounts.A} courierB=&#36;{c1CourierCounts.B} hotLoops=&#36;{c1HotLoops} recovered=&#36;{c1TransientRecovered} dlq=&#36;{c1Queues['q-dlq'].length}&#96;,
    ],
    [
      'Check 2 (7.2 SQS Heartbeat/Batch/FIFO)',
      c2Pass,
      &#96;photoExecs=&#36;{c2PhotoExecs} staleDeletes=&#36;{c2StaleHandleDeletes} deleted=&#36;{sqsMsg.deleted} batchFailed=&#36;{c2BatchFailedReturned} wasted=&#36;{c2WastedReprocesses} peakGroups=&#36;{c2PeakConcurrentGroups} fifoOrder=&#36;{c2FifoOrderOk}&#96;,
    ],
    [
      'Check 3 (7.3 Kafka Key/Group/Retry-DLT/Replay)',
      c3Pass,
      &#96;orderViolations=&#36;{c3OrderViolations} idleConsumers=&#36;{c3IdleConsumers} dlt=&#36;{c3Dlt.length} retryTopic=&#36;{c3RetryTopic.length} holBlocked=&#36;{c3HolBlocked} firstHandled=&#36;{c3HealthyHandledOrder[0] ?? 'none'} auditReplayed=&#36;{c3AuditReplayed}&#96;,
    ],
    [
      'Check 4 (7.4A Tool Picker &amp; BullMQ 5 Proof)',
      c4Pass,
      &#96;picks=&#36;{c4Student}/&#36;{c4Polyglot}/&#36;{c4Serverless}/&#36;{c4Replay} delayed=&#36;{c4DelayedBefore}-&gt;&#36;{c4DelayedAfter} burst=&#36;{c4BurstDone}/40 flaky=&#36;{c4FlakyCompleted}(attempts=&#36;{c4FlakyAttempts})&#96;,
    ],
    [
      'Check 5 (7.4B Port &amp; Adapter Swap)',
      c5Pass,
      &#96;usesPort=&#36;{c5ServiceUsesPort} bullDelivered=&#36;{c5BullDelivered.length} bullCancel=&#36;{c5BullCancelled} sqliteRows=&#36;{c5SqliteRows.length} sqliteDedup=&#36;{c5SqliteDedupBlocked} sqliteCancel=&#36;{c5SqliteCancelled}&#96;,
    ],
  ];

  console.log('=== DORMCOURIER — LAB CHƯƠNG 7 (LỜI GIẢI CHUẨN) ===');
  let passed = 0;
  for (const [name, ok, detail] of checks) {
    if (ok) passed++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{name} | &#36;{detail}&#96;);
  }
  console.log(&#96;TỔNG KẾT: &#36;{passed}/&#36;{checks.length} PASS&#96;);
  if (passed !== checks.length) process.exitCode = 1;
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  for (const db of dbs) db.close();
  await r.tat().catch(() =&gt; {});
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — một lần chạy; tỉ lệ <code>courierA</code>/<code>courierB</code> phản ánh nhịp 30ms so với 10ms):</p>
<div class="out">=== DORMCOURIER — LAB CHƯƠNG 7 (LỜI GIẢI CHUẨN) ===
[PASS] Check 1 (7.1 RabbitMQ Routing/Prefetch/DLX) | express=2 standard=2 unroutable=1 courierA=2 courierB=4 hotLoops=0 recovered=1 dlq=1
[PASS] Check 2 (7.2 SQS Heartbeat/Batch/FIFO) | photoExecs=1 staleDeletes=0 deleted=true batchFailed=1 wasted=0 peakGroups=3 fifoOrder=true
[PASS] Check 3 (7.3 Kafka Key/Group/Retry-DLT/Replay) | orderViolations=0 idleConsumers=0 dlt=1 retryTopic=1 holBlocked=false firstHandled=DC-OK auditReplayed=9
[PASS] Check 4 (7.4A Tool Picker &amp; BullMQ 5 Proof) | picks=bullmq/rabbitmq/sqs/kafka delayed=1-&gt;0 burst=40/40 flaky=true(attempts=2)
[PASS] Check 5 (7.4B Port &amp; Adapter Swap) | usesPort=true bullDelivered=3 bullCancel=true sqliteRows=3 sqliteDedup=true sqliteCancel=true
TỔNG KẾT: 5/5 PASS</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Dịch vụ nghiệp vụ</span><span class="lz-v"><code>ParcelDispatchService</code> chỉ nói ngôn ngữ nghiệp vụ (<code>enqueueDelivery</code>, <code>scheduleReminder</code>, <code>cancelReminder</code>) — không import bất kỳ SDK broker nào.</span></div>
  <div class="lz-layer"><span class="lz-k">Biên Adapter</span><span class="lz-v">Tráo đổi gọn giữa <code>BullMQDeliveryAdapter</code> (Redis <code>jobId</code> + retention), <code>SqliteOutboxAdapter</code> (<code>UNIQUE(dedup_key)</code>), hoặc RabbitMQ/SQS/Kafka trong tương lai.</span></div>
  <div class="lz-layer"><span class="lz-k">Cơ chế Broker</span><span class="lz-v">RabbitMQ (Topic + AE + <code>prefetch=1</code> + TTL/DLX), SQS (Heartbeat + Partial Batch + nhóm FIFO), Kafka (băm Key + <code>.retry</code>/<code>.dlt</code> + Replay).</span></div>
  <div class="lz-layer"><span class="lz-k">An toàn &amp; Bền vững</span><span class="lz-v">Redis <code>noeviction</code>, PostgreSQL Outbox (Ch. 6), idempotency key phía consumer (Stripe 2017) và cảnh báo DLQ/DLT (GitLab 2017).</span></div>
  <div class="lz-layer"><span class="lz-k">Quản trị quyết định</span><span class="lz-v">ADR 6 cổng kèm <strong>Revisit Triggers</strong> (ngưỡng định lượng xem xét lại) để chỉ thêm RabbitMQ, SQS hay Kafka khi ràng buộc thật sự đòi hỏi.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Rò rỉ trừu tượng (Leaky Abstraction — "siêu giao diện vạn năng") và khác biệt thật giữa các broker.</strong> Đừng cố nhồi offset phân vùng Kafka, routing key RabbitMQ, visibility timeout của SQS và cây <code>FlowProducer</code> của BullMQ vào chung một interface khổng lồ — làm vậy khiến mọi đặc thù từng hãng rò rỉ thẳng vào mã nghiệp vụ. Hãy giữ Port xoay quanh <em>khả năng nghiệp vụ</em> (<code>enqueueDelivery</code>, <code>scheduleReminder</code>, <code>cancelReminder</code>), và nhìn thẳng sự thật rằng những tính năng như huỷ nhắc lịch 24 giờ theo ID là sở trường tự nhiên của BullMQ hoặc bảng CSDL + EventBridge Scheduler, chứ không phải của SQS trần (chặn <code>DelaySeconds</code> tối đa 900 giây) hay Kafka trần.</p></div>

<h3>🚀 Thử thách thêm (cho người muốn đào sâu)</h3>
<ol>
  <li><strong>Tự chứng kiến bẫy tăng số partition giữa chừng của Kafka:</strong> Trong bản sao của <code>02-loi-giai-chuan.mjs</code>, đổi <code>NUM_PARTITIONS = 4</code> ở nửa sau danh sách <code>parcelEvents</code> rồi xem <code>c3OrderViolations</code>. Quan sát <code>hashPartition(parcelId, 4)</code> bắn các mã đơn cũ sang partition mới — khẳng định quy tắc Bài 7.3 là chọn bội số rộng rãi (6 hoặc 12) ngay từ đầu.</li>
  <li><strong>Kích hoạt tranh chấp Visibility Timeout thật của SQS bằng heartbeat quá chậm:</strong> Ở Sửa 2, đổi chu kỳ heartbeat từ <code>30ms</code> thành <code>90ms</code> (lâu hơn <code>VISIBILITY_MS = 70ms</code>). Vì <code>sqsChangeVisibility</code> kiểm tra <code>now &gt;= sqsMsg.visibleAt</code> (giống SQS thật từ chối tin đã hết hạn bằng lỗi <code>MessageNotInflight</code>), nhịp heartbeat trễ ở mốc 90ms trả <code>false</code>, worker 2 kéo lại tin ở mốc 95ms, kéo <code>c2PhotoExecs</code> vọt lên <code>2</code> và <code>c2StaleHandleDeletes</code> lên <code>1</code> — hiểu rõ vì sao nhịp heartbeat luôn phải thấp hơn một nửa <code>VisibilityTimeout</code> (và vì sao làm treo event loop Node.js sẽ giết chết heartbeat!).</li>
  <li><strong>Thêm <code>RabbitMQStubAdapter</code> vào Check 5:</strong> Viết adapter thứ ba cài đúng 3 hàm của <code>DeliveryDispatcherPort</code> lên bộ mô phỏng Topic/DLX ở Check 1 rồi truyền vào <code>ParcelDispatchService</code> không sửa một chữ — chứng minh khả năng tráo đổi 3 chiều thật sự.</li>
</ol>

<h3>🛠 Mốc dự án 7 — Viết ADR chọn broker, bọc Port &amp; Adapter và đo sức chứa</h3>
<p>Bây giờ hãy áp toàn bộ Chương 7 vào đề tài dự án cuối khoá bạn đã đăng ký ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bài 0.8</a>, nối tiếp thẳng từ kho mã <a href="/courses/background-jobs/learn?lessonSlug=job-6-5-lab">Mốc dự án 6</a> (tag <code>milestone-6</code>). Bạn <strong>không</strong> cần thay BullMQ bằng RabbitMQ hay Kafka chỉ cho "oai" — ngược lại, dùng ADR và số đo thật để chứng minh BullMQ 5 là lựa chọn tối ưu cho hệ Node.js chạy trên 1 VPS (đồng thời tách ranh giới Port để sẵn sàng di chuyển sạch sẽ khi lớn lên) mới chính là tư duy mà hội đồng bảo vệ và nhà tuyển dụng senior đánh giá cao. Phần chuyên sâu về KafkaJS và Debezium CDC sẽ được dạy kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Kafka 6.3</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Kafka 7.3</a>.</p>

<table>
  <thead><tr><th>Đề tài dự án cuối khoá</th><th>Phần bạn bổ sung ở Mốc dự án 7</th></tr></thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Khuyên dùng)</strong></td><td>Viết <code>ADR-004</code> bảo vệ lựa chọn BullMQ 5 trên Redis cho đặt phòng lab FPTU (huỷ nhắc lịch 24h theo <code>jobId</code>, 1 VPS 6 GB RAM) kèm Revisit Triggers rõ ràng (vd thêm service IoT viết bằng Spring Boot → RabbitMQ; cần replay dữ liệu cảm biến 7 ngày cho nhiều nhóm → Outbox → Kafka); bọc BullMQ sau <code>NotificationQueuePort</code> và chứng minh tráo bằng SQLite; chạy benchmark burst ≥ 100 job đo RAM Redis.</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td>Lý giải trong <code>ADR-004</code> vì sao SQS đơn lẻ không tự huỷ nhắc lịch khám 24h (trần delay 900s) nếu thiếu EventBridge Scheduler, từ đó chốt BullMQ + PostgreSQL Outbox; tách <code>ReminderDispatchPort</code>; đo sức chứa đợt mở lịch khám buổi sáng.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td>Viết <code>ADR-004</code> so sánh BullMQ vs RabbitMQ vs Kafka cho sự kiện đặt đơn, nêu rõ ngưỡng replay đa đội (phân tích/chống gian lận) để chuyển đích Outbox Relay sang Kafka; cô lập <code>OrderEventPort</code> sau adapter BullMQ &amp; SQLite; chạy phép đo burst flash sale.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td>Lập luận trong <code>ADR-004</code> chọn BullMQ cho email khoá học và nhắc lịch trên 1 VPS; tách <code>EnrollmentQueuePort</code> khỏi BullMQ; vẽ lộ trình Strangler Fig (thay thế dần từng phần) nếu sau này thêm service chấm bài AI bằng Python qua RabbitMQ.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td>Viết <code>ADR-004</code> giải thích vì sao BullMQ + Outbox gọn nhẹ trên VPS 6 GB RAM (tránh phình RAM như kinh nghiệm thật của cuongthai.com); tách <code>ReleaseDispatchPort</code>, chứng minh chạy test không cần Redis với SQLite và đo sức chứa burst.</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td>Viết ADR 1 trang có Revisit Triggers định lượng, cô lập dịch vụ nghiệp vụ sau một Port hẹp với 2 adapter chạy thật (BullMQ + SQLite), và nộp script đo sức chứa chạy lại được.</td></tr>
  </tbody>
</table>

<h4>Bốn yêu cầu bắt buộc của Mốc dự án 7</h4>
<ol>
  <li><strong>Tài liệu quyết định kiến trúc — ADR (<code>docs/adr/ADR-004-queue-technology.md</code>):</strong> Đối chiếu cả 5 phương án (Hàng đợi Postgres, BullMQ 5, RabbitMQ, Amazon SQS, Apache Kafka) theo ràng buộc thật của đề tài (RAM, ngôn ngữ nhóm, nhu cầu delay/huỷ theo ID, replay, công vận hành), chốt lựa chọn và ghi rõ ít nhất <strong>3 Revisit Triggers định lượng</strong>.</li>
  <li><strong>Port hẹp &amp; hai Adapter chạy thật (<code>src/ports/</code> &amp; <code>src/adapters/</code>):</strong> Tái cấu trúc service nghiệp vụ cốt lõi sao cho không còn bất kỳ dòng <code>import ... from 'bullmq'</code> nào. Cài đặt đủ <code>BullMQAdapter</code> (Redis thật <code>noeviction</code>) và <code>SqliteFallbackAdapter</code> (<code>node:sqlite</code> có <code>UNIQUE(dedup_key)</code>) đạt hành vi chống trùng và huỷ nhắc lịch giống hệt nhau.</li>
  <li><strong>Chứng minh sức chứa &amp; RAM chạy thật (<code>scripts/verify-milestone-7.mjs</code>):</strong> Đo ít nhất 100 job burst trên BullMQ 5 + Redis thật, in thời gian hoàn tất, tốc độ job/giây, RAM Redis <code>used_memory_human</code> trước/sau, và chứng minh cùng một service pass trên cả 2 adapter không sửa mã.</li>
  <li><strong>Lộ trình di chuyển Strangler Fig (<code>docs/broker-migration-path.md</code>):</strong> Trình bày gọn nửa trang cách bảng <code>outbox_events</code> từ Mốc 6 cho phép bạn trỏ Outbox Relay sang RabbitMQ, SQS hoặc Kafka về sau mà không sửa một dòng nào ở controller HTTP hay giao dịch CSDL.</li>
</ol>

<h4>Ví dụ tối thiểu chạy được — đề tài mẫu “CourtSlot Notify” (Mốc 6 → Mốc 7)</h4>
<p class="note-ct">Nối thẳng từ Mốc dự án 6 của đề tài đặt sân cầu lông mẫu (<code>chay/job-6-5-lab/03-moc-du-an-6-mau.mjs</code>), đoạn mã dưới đây là bản nâng cấp chạy thật cho Mốc dự án 7 (<code>chay/job-7-5-lab/03-moc-du-an-7-mau.mjs</code>) trên cổng Redis <code>18647</code>. Script kiểm chứng tự động các ngưỡng Revisit Triggers của <code>ADR-004</code>, chạy nguyên vẹn <code>CourtSlotNotificationService</code> trên cả adapter BullMQ 5 và SQLite, đồng thời đo sức chứa 100 job burst cùng mức RAM Redis thật.</p>

<pre><code class="language-javascript">// chay/job-7-5-lab/03-moc-du-an-7-mau.mjs
// VÍ DỤ TỐI THIỂU CHẠY ĐƯỢC cho Mốc dự án 7 — Đề tài mẫu: "CourtSlot Notify" (Đặt sân cầu lông).
// Nối tiếp Mốc dự án 6 (chay/job-6-5-lab/03-moc-du-an-6-mau.mjs) với 3 trụ cột Chương 7:
//   1. ADR-004 tự kiểm chứng: chọn BullMQ 5 cho stack 1 VPS 6 GB RAM Node.js + kiểm Revisit Triggers
//   2. Port &amp; Adapter hẹp: cùng CourtSlotNotificationService chạy không sửa dòng nào trên BullMQ 5 và SQLite
//   3. Đo sức chứa thật: 100 job burst + RAM Redis (noeviction) + huỷ nhắc lịch 24h theo jobId
// Chạy: node chay/job-7-5-lab/03-moc-du-an-7-mau.mjs

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18647;
const PREFIX = 'courtslot-m7';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 16 giây — ép thoát');
  process.exit(1);
}, 16000);
guard.unref();

async function waitUntil(fn, timeoutMs = 4000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    if (await fn()) return;
    await sleep(20);
  }
}

const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '64mb', '--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };
const infoCli = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
const db = new DatabaseSync(':memory:');
const queues = [];
const workers = [];

try {
  // 1. ADR-004 Decision Gate &amp; Revisit Triggers cho CourtSlot Notify
  function evaluateAdr(profile) {
    if (profile.needsMultiDayReplay || profile.independentConsumerGroups &gt;= 3) return 'kafka';
    if (profile.serverlessLambdaOnly) return 'sqs';
    if (profile.nonNodeServices &gt; 0) return 'rabbitmq';
    return 'bullmq';
  }
  const currentChoice = evaluateAdr({
    needsMultiDayReplay: false,
    independentConsumerGroups: 2,
    serverlessLambdaOnly: false,
    nonNodeServices: 0,
  });
  const triggerJava = evaluateAdr({
    needsMultiDayReplay: false,
    independentConsumerGroups: 2,
    serverlessLambdaOnly: false,
    nonNodeServices: 1, // Thêm service Spring Boot -&gt; kích hoạt Revisit Trigger RabbitMQ
  });
  const triggerReplay = evaluateAdr({
    needsMultiDayReplay: true,
    independentConsumerGroups: 4,
    serverlessLambdaOnly: false,
    nonNodeServices: 1, // Cần replay 7 ngày cho 4 team -&gt; kích hoạt Revisit Trigger Kafka
  });

  // 2. Narrow Port &amp; Adapter: CourtSlotNotificationService KHÔNG import bullmq/sqlite
  class CourtSlotNotificationService {
    constructor(queuePort) {
      this.queuePort = queuePort;
    }
    async onBookingConfirmed(bookingId, email) {
      await this.queuePort.enqueueConfirmation(bookingId, email);
      await this.queuePort.enqueueConfirmation(bookingId, email); // Gọi đúp -&gt; phải chống trùng
      await this.queuePort.schedule24hReminder(bookingId, 60_000);
    }
    async onBookingCancelled(bookingId) {
      return await this.queuePort.cancel24hReminder(bookingId);
    }
  }

  // Adapter A: BullMQ 5 trên Redis 8.2.2
  const qCourt = new Queue('courtslot-m7-notify', { connection: producerConn, prefix: PREFIX });
  qCourt.on('error', () =&gt; {});
  queues.push(qCourt);
  const bullSent = [];
  let burstDone = 0;
  const wCourt = new Worker(
    'courtslot-m7-notify',
    async (job) =&gt; {
      if (job.name === 'confirm-email') bullSent.push(job.data.bookingId);
      if (job.name === 'burst') burstDone++;
    },
    { connection: workerConn, prefix: PREFIX, concurrency: 10 },
  );
  wCourt.on('error', () =&gt; {});
  workers.push(wCourt);

  const bullAdapter = {
    async enqueueConfirmation(bookingId, email) {
      await qCourt.add(
        'confirm-email',
        { bookingId, email },
        { jobId: &#96;confirm-&#36;{bookingId}&#96;, removeOnComplete: { age: 3600, count: 500 } },
      );
    },
    async schedule24hReminder(bookingId, delayMs) {
      await qCourt.add('remind-24h', { bookingId }, { jobId: &#96;remind-&#36;{bookingId}&#96;, delay: delayMs });
    },
    async cancel24hReminder(bookingId) {
      const j = await qCourt.getJob(&#96;remind-&#36;{bookingId}&#96;);
      if (!j) return false;
      await j.remove();
      return (await qCourt.getJob(&#96;remind-&#36;{bookingId}&#96;)) == null;
    },
  };

  // Adapter B: SQLite Fallback (0 Redis)
  db.exec(&#96;
    CREATE TABLE courtslot_jobs (
      dedup_key TEXT PRIMARY KEY,
      booking_id TEXT NOT NULL,
      kind TEXT NOT NULL
    );
  &#96;);
  const insJob = db.prepare('INSERT OR IGNORE INTO courtslot_jobs (dedup_key, booking_id, kind) VALUES (?, ?, ?)');
  const delJob = db.prepare('DELETE FROM courtslot_jobs WHERE dedup_key = ?');
  const sqliteAdapter = {
    async enqueueConfirmation(bookingId) {
      insJob.run(&#96;confirm-&#36;{bookingId}&#96;, bookingId, 'confirm-email');
    },
    async schedule24hReminder(bookingId) {
      insJob.run(&#96;remind-&#36;{bookingId}&#96;, bookingId, 'remind-24h');
    },
    async cancel24hReminder(bookingId) {
      return delJob.run(&#96;remind-&#36;{bookingId}&#96;).changes === 1;
    },
  };

  const svcOnBull = new CourtSlotNotificationService(bullAdapter);
  await svcOnBull.onBookingConfirmed('CS-701', 'minh@courtslot.test');
  await svcOnBull.onBookingConfirmed('CS-702', 'lan@courtslot.test');
  const bullCancelled = await svcOnBull.onBookingCancelled('CS-701');
  await waitUntil(() =&gt; bullSent.length === 2, 2000);

  const svcOnSqlite = new CourtSlotNotificationService(sqliteAdapter);
  await svcOnSqlite.onBookingConfirmed('CS-701', 'minh@courtslot.test');
  await svcOnSqlite.onBookingConfirmed('CS-702', 'lan@courtslot.test');
  const sqliteCancelled = await svcOnSqlite.onBookingCancelled('CS-701');
  const sqliteConfirmCount = db.prepare("SELECT COUNT(*) AS c FROM courtslot_jobs WHERE kind = 'confirm-email'").get().c;

  // 3. Capacity Proof: đo 100 job burst + RAM Redis (used_memory_human)
  const memBefore = (await infoCli.info('memory')).match(/used_memory_human:([^&#92;r&#92;n]+)/)?.[1]?.trim() ?? 'unknown';
  const t0 = Date.now();
  await qCourt.addBulk(
    Array.from({ length: 100 }, (_, i) =&gt; ({
      name: 'burst',
      data: { i },
      opts: { removeOnComplete: { count: 200 } },
    })),
  );
  await waitUntil(() =&gt; burstDone === 100, 3000);
  const burstMs = Math.max(1, Date.now() - t0);
  const burstRate = Math.round((100 / burstMs) * 1000);
  const memAfter = (await infoCli.info('memory')).match(/used_memory_human:([^&#92;r&#92;n]+)/)?.[1]?.trim() ?? 'unknown';

  const ok =
    currentChoice === 'bullmq' &amp;&amp;
    triggerJava === 'rabbitmq' &amp;&amp;
    triggerReplay === 'kafka' &amp;&amp;
    bullSent.length === 2 &amp;&amp;
    bullCancelled === true &amp;&amp;
    sqliteConfirmCount === 2 &amp;&amp;
    sqliteCancelled === true &amp;&amp;
    burstDone === 100;

  console.log('=== COURTSLOT NOTIFY — MỐC DỰ ÁN 7 (CHẠY THẬT) ===');
  console.log(&#96;[1. ADR-004] current=&#36;{currentChoice} triggerJava=&#36;{triggerJava} triggerReplay=&#36;{triggerReplay}&#96;);
  console.log(
    &#96;[2. Port &amp; Adapter Swap] bullSent=&#36;{bullSent.length} bullCancel=&#36;{bullCancelled} sqliteSent=&#36;{sqliteConfirmCount} sqliteCancel=&#36;{sqliteCancelled}&#96;,
  );
  console.log(&#96;[3. BullMQ 5 Capacity] burst=&#36;{burstDone}/100 in &#36;{burstMs}ms (~&#36;{burstRate} jobs/s) redisMem=&#36;{memBefore}-&gt;&#36;{memAfter}&#96;);
  console.log(&#96;MỐC DỰ ÁN 7 MẪU: &#36;{ok ? 'ĐẠT' : 'CHƯA ĐẠT'}&#96;);
  if (!ok) process.exitCode = 1;
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  infoCli.disconnect();
  db.close();
  await r.tat().catch(() =&gt; {});
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — một lần chạy; thông lượng và RAM trên máy bạn sẽ xê dịch nhẹ):</p>
<div class="out">=== COURTSLOT NOTIFY — MỐC DỰ ÁN 7 (CHẠY THẬT) ===
[1. ADR-004] current=bullmq triggerJava=rabbitmq triggerReplay=kafka
[2. Port &amp; Adapter Swap] bullSent=2 bullCancel=true sqliteSent=2 sqliteCancel=true
[3. BullMQ 5 Capacity] burst=100/100 in 25ms (~4000 jobs/s) redisMem=1.96M-&gt;2.01M
MỐC DỰ ÁN 7 MẪU: ĐẠT</div>

<h4>Cấu trúc thư mục gợi ý sau Mốc dự án 7</h4>
<pre><code class="language-text">my-capstone-notify/
├── src/
│   ├── ports/
│   │   └── notification-queue.port.ts  # [M7] Port miền hẹp (0 import BullMQ/Redis)
│   ├── adapters/
│   │   ├── bullmq.adapter.ts           # [M7] Adapter BullMQ 5 chạy thật (jobId dedup + huỷ)
│   │   └── sqlite-fallback.adapter.ts  # [M7] Adapter SQLite không Redis (UNIQUE dedup_key)
│   ├── services/
│   │   └── booking.service.ts          # [M6+M7] Ghi nguyên tử DB+Outbox &amp; chỉ gọi Port
│   ├── events/
│   │   └── outbox-relay.ts             # [M6+M7] Relay 3 pha Claim Lease (đổi được đích broker)
│   └── workers/
│       └── mail.worker.ts              # [M5+M6] Rate limit + idempotency 2 lớp
├── scripts/
│   └── verify-milestone-7.mjs          # [M7] Kiểm ADR + tương đương 2 adapter + đo burst 100 job
└── docs/
    ├── adr/
    │   └── ADR-004-queue-technology.md # [M7] So sánh 5 công cụ + 3 Revisit Triggers định lượng
    └── broker-migration-path.md        # [M7] Lộ trình Strangler Fig từ Outbox sang RabbitMQ/SQS/Kafka</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mốc 0–5</span><span class="lz-t">Nền tảng, Retry, Cron &amp; Flow</span><span class="lz-d">Redis <code>noeviction</code>, backoff/DLQ, idempotency, lịch đa máy, rate limit &amp; FlowProducer.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 6</span><span class="lz-t">Outbox, Fan-Out &amp; Saga</span><span class="lz-d">Ghi nguyên tử 1 TX, Relay 3 pha Claim Lease, Stream Consumer Group &amp; Saga bù trừ.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 7 (Hiện tại)</span><span class="lz-t">ADR Broker &amp; Port/Adapter</span><span class="lz-d">Nắm RabbitMQ/SQS/Kafka, <code>ADR-004</code> có Revisit Triggers, Port hẹp &amp; đo sức chứa BullMQ.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 8–9 &amp; Ch. 10</span><span class="lz-t">Vận hành, Trace &amp; Bảo vệ</span><span class="lz-d">Giám sát Bull Board, scale Docker Compose, truy vết correlation ID &amp; bảo vệ cuối khoá.</span></div>
</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 7)</strong></p><ul><li><code>docs/adr/ADR-004-queue-technology.md</code> đánh giá đủ 5 công cụ theo ràng buộc thật và chốt ít nhất 3 Revisit Triggers định lượng.</li><li><code>scripts/verify-milestone-7.mjs</code> chứng minh service nghiệp vụ không sửa mã vượt qua cùng bài kiểm chống trùng &amp; huỷ nhắc lịch trên CẢ <code>BullMQAdapter</code> lẫn <code>SqliteFallbackAdapter</code>, kèm kết quả đo burst ≥ 100 job và RAM Redis.</li><li><code>docs/broker-migration-path.md</code> chỉ rõ cách Outbox Relay từ Mốc 6 giúp chuyển sang RabbitMQ, SQS hoặc Kafka không gián đoạn khi một Revisit Trigger xảy ra.</li></ul></div>

<p><strong>📤 Nộp Mốc dự án 7:</strong> Đẩy lên GitHub, gắn tag <code>milestone-7</code> (<code>git tag -a milestone-7 -m "Milestone 7: queue ADR, port-adapter boundary &amp; capacity proof"</code>), và dán link commit kèm output kiểm chứng vào README kho mã của bạn.</p>

<h3>🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Topology-as-Code &amp; Infrastructure-as-Code (cấm bấm tay click-ops):</strong> Đội vận hành khai báo exchange/queue/DLX của RabbitMQ, hàng đợi SQS + <code>RedrivePolicy</code> + cảnh báo CloudWatch, và topic Kafka (<code>auto.create.topics.enable=false</code>) bằng mã nguồn hoặc Terraform để staging và production không bao giờ lệch cấu hình âm thầm.</li>
  <li><strong>Tách riêng kết nối TCP giữa publish và consume trên RabbitMQ:</strong> Trong <code>amqplib</code>, nếu vừa gửi vừa nhận chung một kết nối TCP, khi RabbitMQ chạm <code>vm_memory_high_watermark</code> và khoá luồng ghi trên socket đó, consumer cũng bị khoá lây không gửi nổi <code>ack</code> để giải phóng chính lượng RAM đang gây báo động — tạo bế tắc (deadlock) kinh điển.</li>
  <li><strong>Kiến trúc lai (hybrid) luôn thắng "một broker cho mọi việc":</strong> Công ty lớn thường phối hợp theo thế mạnh — ví dụ PostgreSQL Transactional Outbox → Apache Kafka làm xương sống sự kiện bất biến toàn công ty (phát lại cho phân tích, đối soát, tìm kiếm), còn từng dịch vụ Node.js đọc sự kiện từ Kafka rồi đẩy vào BullMQ hoặc SQS nội bộ khi cần retry từng job, nhắc lịch 24 giờ huỷ được hay giới hạn tần suất gọi API ngoài.</li>
  <li><strong>Bắt buộc gắn cảnh báo cho DLQ / DLT / Alternate Exchange:</strong> Không bao giờ bỏ mặc hàng đợi thư chết hay máng hứng tin đi lạc mà không có cảnh báo; báo trực (on-call) ngay khi số tin hoặc tuổi tin cũ nhất vượt ngưỡng để sự cố ngầm kiểu GitLab.com (2017) không bao giờ tích tụ vô hình.</li>
  <li><strong>Checklist 5 câu của Tech Lead khi review PR Chương 7:</strong> <em>"(1) Đã có ADR kèm Revisit Triggers định lượng trước khi cài thêm broker mới chưa? (2) Trên RabbitMQ đã đặt <code>prefetch</code> tường minh và dùng Wait-Queue TTL + DLX thay vì <code>requeue=true</code> chưa? (3) Trên SQS, tác vụ chạy lâu đã có heartbeat gia hạn visibility và batch handler đã trả <code>batchItemFailures</code> chưa? (4) Trên Kafka, đã chọn partition key giữ thứ tự theo thực thể và rẽ lỗi sang <code>.dlt</code>/<code>.retry</code> chưa? (5) Nghiệp vụ đã đứng sau một Port hẹp và có idempotency phía consumer chưa?"</em></li>
</ul>

<h4>Ngữ nghĩa giao nhận trên cả 4 hệ — và vì sao consumer luôn phải idempotent</h4>
<table>
  <thead>
    <tr>
      <th>Hệ thống</th>
      <th>Ngữ nghĩa mặc định</th>
      <th>Bẫy tụt xuống at-most-once (có thể mất tin)</th>
      <th>Giới hạn exactly-once &amp; yêu cầu phía consumer</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>BullMQ 5 (Redis)</strong></td>
      <td><strong>At-least-once</strong> (job bị treo quá thời gian giữ khoá sẽ được worker khác kéo lại tới ngưỡng <code>maxStalledCount</code>).</td>
      <td>Đặt <code>attempts: 1</code> kèm <code>maxStalledCount: 0</code>, hoặc Redis bị đẩy khoá (eviction) / sập khi không bật AOF/RDB.</td>
      <td><code>jobId</code> chỉ chống trùng ở chiều <em>đẩy vào</em> khi bản ghi còn trong Redis, không chặn tác dụng phụ bên ngoài — consumer vẫn phải idempotent.</td>
    </tr>
    <tr>
      <td><strong>RabbitMQ (AMQP 0-9-1)</strong></td>
      <td><strong>At-least-once</strong> (gửi <code>ack</code> thủ công sau khi xử lý xong; tin chưa <code>ack</code> tự xếp lại khi worker sập/đứt kết nối).</td>
      <td>Bật <code>noAck: true</code> (tự coi là xong ngay lúc giao — worker chết giữa chừng là mất tin vĩnh viễn).</td>
      <td>Không có giao thức exactly-once đầu-cuối; sập ngay trước khi gói <code>ack</code> tới broker sẽ luôn bị giao lại — consumer bắt buộc idempotent.</td>
    </tr>
    <tr>
      <td><strong>AWS SQS (Standard &amp; FIFO)</strong></td>
      <td><strong>At-least-once</strong> (giao lại bất cứ khi nào hết <code>VisibilityTimeout</code> hoặc worker sập trước khi gọi <code>DeleteMessage</code>).</td>
      <td>Gọi <code>DeleteMessage</code> trước khi xử lý xong, hoặc đặt thời gian lưu / <code>maxReceiveCount</code> quá thấp.</td>
      <td>Cửa sổ 5 phút <code>MessageDeduplicationId</code> của FIFO chỉ khử trùng chiều <em>producer gửi lên</em>; chiều consumer vẫn là at-least-once — consumer vẫn phải idempotent.</td>
    </tr>
    <tr>
      <td><strong>Apache Kafka</strong></td>
      <td><strong>At-least-once</strong> (tắt <code>enable.auto.commit</code> và chỉ commit offset <em>sau</em> khi xử lý xong bản ghi).</td>
      <td>Commit offset <em>trước</em> khi xử lý xong (hoặc để auto-commit chạy trước khi handler kịp hoàn tất rồi sập).</td>
      <td>Kafka Transactions (EOS, <code>read_committed</code>) chỉ khép kín trong phạm vi <em>Kafka→Kafka</em>; mọi lệnh ghi DB hay gọi HTTP ngoài (PostgreSQL, Stripe, SMTP) vẫn đòi hỏi consumer idempotent.</td>
    </tr>
  </tbody>
</table>
<p><strong>Quy tắc bất biến trên cả 4 hệ ở production:</strong> Không broker nào có thể gộp nguyên tử một lệnh gọi HTTP ngoài hay một giao dịch CSDL riêng với gói tin <code>ack</code>/<code>commit</code> qua mạng có thể rớt. Do đó, <strong>exactly-once hiệu dụng = giao nhận at-least-once + consumer idempotent</strong> (ràng buộc <code>UNIQUE</code> trong CSDL hoặc truyền <code>Idempotency-Key</code> sang API ngoài như Stripe) là yêu cầu bắt buộc trên <em>mọi</em> hệ thống.</p>

<h3>🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>(Thực tập / Fresher) Đồ án của em (Node.js + PostgreSQL + Redis trên 1 VPS 6 GB RAM) cần gửi email xác nhận và nhắc lịch trước 24 giờ. Em chọn Kafka, RabbitMQ, SQS hay BullMQ?</strong>
    <br><em>Trả lời mẫu:</em> Em chọn BullMQ 5 trên Redis sẵn có. Nó không tốn thêm RAM cho daemon broker mới trên VPS 6 GB, hỗ trợ tự nhiên job trễ dài có thể huỷ theo <code>jobId</code> (SQS chặn <code>DelaySeconds</code> tối đa 900 giây và không xoá được tin lẻ theo ID nghiệp vụ), chịu dư tải hàng nghìn job/giây cục bộ và tránh gánh nặng vận hành JVM/đĩa của Kafka. Em bọc nó sau một Port hẹp + PostgreSQL Outbox và ghi rõ Revisit Triggers trong ADR.
    <br><em>Câu đào sâu "vì sao":</em> Khi nào em thật sự đổi khỏi BullMQ? (Khi có thêm service Spring Boot/Go cần định tuyến đa ngôn ngữ → RabbitMQ; khi ≥ 3 nhóm cần phát lại sự kiện 7 ngày → Outbox → Kafka; hoặc khi chuyển hẳn sang AWS Lambda serverless → SQS + EventBridge Scheduler.)
    <br><em>Lỗi hay gặp:</em> Trả lời "dùng Kafka vì công ty lớn dùng" (Resume-Driven Development) mà không đối chiếu RAM VPS, nhu cầu huỷ nhắc lịch hay ngôn ngữ của đội.</li>
  <li><strong>(1–2 năm) Dùng RabbitMQ (<code>amqplib</code>), anh bật hai worker Node.js giống hệt nhau nhưng Worker 1 gánh 100% việc rồi chết hết RAM trong khi Worker 2 ngồi 0%. Nguyên nhân là gì?</strong>
    <br><em>Trả lời mẫu:</em> Vì <code>amqplib</code> mặc định <code>channel.prefetch(0)</code> (không giới hạn số tin chưa <code>ack</code>). RabbitMQ lập tức đẩy toàn bộ tin đang chờ vào bộ đệm RAM của Worker 1 trước khi Worker 2 kịp vào nhận việc. Chỉ cần đặt <code>channel.prefetch(n)</code> (ví dụ <code>1</code> hoặc bằng mức xử lý song song phù hợp) là RabbitMQ sẽ chia việc công bằng.
    <br><em>Câu đào sâu "vì sao":</em> Còn nếu Worker 1 gặp JSON hỏng rồi gọi <code>channel.nack(msg, false, true)</code> thì sao? (Tin bị đẩy ngay lại đầu hàng và tạo vòng lặp nóng đốt 100% CPU; phải từ chối bằng <code>requeue: false</code> để đi qua Wait-Queue TTL + DLX hoặc chuyển thẳng lỗi vĩnh viễn sang DLQ.)
    <br><em>Lỗi hay gặp:</em> Tưởng bật <code>noAck: true</code> để worker chạy nhanh hơn — cách đó làm mất tin im lặng khi worker sập (at-most-once).</li>
  <li><strong>(2–3 năm) Trên AWS SQS, vì sao một job vẫn có thể chạy hai lần ngay cả trên hàng đợi FIFO, và làm sao tránh chạy lại cả lô 10 tin khi chỉ 1 tin hỏng?</strong>
    <br><em>Trả lời mẫu:</em> Cửa sổ chống trùng 5 phút của SQS FIFO chỉ khử trùng ở chiều <em>producer gửi lên</em> (<code>MessageDeduplicationId</code>); chiều giao xuống consumer vẫn là <em>at-least-once</em> (giao ít nhất một lần). Nếu worker chạy quá <code>VisibilityTimeout</code> mà không gửi heartbeat <code>ChangeMessageVisibility</code> (hoặc sập ngay trước <code>DeleteMessage</code>), SQS sẽ giao lại tin cho worker khác — nên idempotency phía consumer vẫn bắt buộc. Với lô tin, bật <code>ReportBatchItemFailures</code> và trả duy nhất mã tin lỗi trong <code>batchItemFailures</code> (riêng lô FIFO phải dừng ở lỗi đầu tiên trong nhóm và trả tin đó cùng mọi tin đứng sau trong cùng nhóm để không phá thứ tự).
    <br><em>Câu đào sâu "vì sao":</em> Vì sao thông lượng SQS FIFO sụp mạnh khi cả hệ dùng chung <code>MessageGroupId = 'default'</code>? (FIFO khoá cả nhóm khi có tin đang xử lý, gây Head-of-Line Blocking; chia nhóm theo mã thực thể như <code>lockerId</code> hay <code>orderId</code> sẽ khôi phục chạy song song giữa các thực thể.)
    <br><em>Lỗi hay gặp:</em> Tin rằng SQS FIFO tự động bảo đảm thực thi đúng một lần đầu-cuối mà bỏ qua bảng chống trùng ở consumer.</li>
  <li><strong>(3+ năm / Senior) Một nhóm muốn thay BullMQ bằng Kafka cho cả dòng sự kiện lẫn tác vụ nền có nhắc lịch 24 giờ huỷ được và retry lùi dần từng job. Bạn phản biện và thiết kế lại thế nào?</strong>
    <br><em>Trả lời mẫu:</em> Kafka là nhật ký chỉ ghi nối phân vùng trên đĩa, không phải hàng đợi việc: nó không có bộ đếm trễ từng job, không xoá được bản ghi lẻ theo <code>jobId</code>, và thử lại tại chỗ một tin lỗi sẽ chặn đứng cả partition phía sau (Head-of-Line Blocking). Tự dựng nhiều tầng retry topic + DLT + bảng hẹn giờ đè lên Kafka chẳng khác nào tự viết lại một hàng đợi việc kém hiệu quả. Kiến trúc chuẩn là mô hình lai: ghi trạng thái + <code>outbox_events</code> trong PostgreSQL, đẩy sự kiện miền lên Kafka phục vụ đa consumer và phát lại (<code>cg-analytics</code>, <code>cg-audit</code>), còn dịch vụ thông báo Node.js đẩy phần nhắc lịch huỷ được và retry giới hạn tốc độ vào BullMQ (hoặc SQS + EventBridge Scheduler).
    <br><em>Câu đào sâu "vì sao":</em> Khi lag tăng trên topic 3 partition, vì sao không thể chỉ nâng Consumer Group lên tổng 10 consumer? (Kafka gán tối đa 1 consumer cho 1 partition trong cùng Consumer Group, nên 7 trong số 10 consumer đó sẽ ngồi <code>IDLE</code> vĩnh viễn; muốn tăng song song phải tăng số partition — vốn làm gãy băm khoá cũ — hoặc tách I/O chậm sang pool worker / BullMQ.)
    <br><em>Lỗi hay gặp:</em> Tưởng Kafka Transactions (EOS) bảo vệ được cả lời gọi HTTP ra ngoài như Stripe hay SMTP — thực tế EOS của Kafka chỉ có hiệu lực trong ranh giới Kafka→Kafka.</li>
  <li><strong>(2–3+ năm / Tổng hợp đa hệ) So sánh ngữ nghĩa giao nhận (at-most-once, at-least-once, exactly-once) trên cả 4 hệ BullMQ, RabbitMQ, AWS SQS và Apache Kafka. Nếu quản lý yêu cầu "bật exactly-once trên broker để khỏi phải viết consumer idempotent", bạn trả lời thế nào?</strong>
    <br><em>Trả lời mẫu:</em> Cả bốn hệ thống đều mặc định là <strong>at-least-once</strong> (giao ít nhất một lần) khi cấu hình đúng (chỉ <code>ack</code>/xoá/commit offset sau khi xử lý xong), và cả bốn đều tụt xuống <strong>at-most-once</strong> (có thể mất tin) nếu xác nhận trước khi làm xong (ví dụ RabbitMQ <code>noAck: true</code>, Kafka commit offset trước khi xử lý, SQS xoá sớm, BullMQ đặt <code>maxStalledCount: 0</code> hoặc tắt lưu đĩa Redis). <strong>Exactly-once</strong> đầu-cuối cho tác dụng phụ bên ngoài không tồn tại ở riêng tầng broker: <code>jobId</code> của BullMQ và cửa sổ 5 phút của SQS FIFO chỉ khử trùng chiều <em>producer đẩy vào</em>, còn Kafka EOS (<code>read_committed</code> + transactions) chỉ phủ trong ranh giới <em>Kafka→Kafka</em>. Em sẽ giải thích rằng <strong>exactly-once hiệu dụng</strong> luôn bằng <em>giao nhận at-least-once + consumer idempotent</em> (khoá <code>UNIQUE</code> trong CSDL hoặc truyền <code>Idempotency-Key</code> sang API ngoài như Stripe).
    <br><em>Câu đào sâu "vì sao":</em> Vì sao vẫn xảy ra chạy trùng ngay cả khi bản thân broker không bao giờ tự nhân đôi tin? (Vì worker có thể vừa trừ tiền thẻ hoặc ghi xong PostgreSQL rồi sập ngay trước khi gói <code>ack</code> / <code>DeleteMessage</code> / <code>commitOffsets</code> tới được broker; không thấy xác nhận, broker bắt buộc phải giao lại cho worker khác.)
    <br><em>Lỗi hay gặp:</em> Tưởng dùng SQS FIFO hay bật Kafka EOS là có thể bỏ qua idempotency phía consumer khi ghi CSDL, gửi SMTP hay gọi cổng thanh toán.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy bản khởi đầu hỏng <code>node chay/job-7-5-lab/01-khoi-dau-hong.mjs</code> và đọc kỹ từng chỉ số trên cả năm dòng <code>[FAIL]</code>.</li>
    <li>Sao chép <code>chay/job-7-5-lab/01-khoi-dau-hong.mjs</code> ra tệp riêng (vd <code>my-lab7.mjs</code>) và tự sửa trọn năm khối <code>TODO</code> — chỉ mở từng bậc gợi ý khi thật sự kẹt — cho tới khi in ra <code>TỔNG KẾT: 5/5 PASS</code> mà không đụng vào phần chấm điểm.</li>
    <li>Chạy <code>node chay/job-7-5-lab/02-loi-giai-chuan.mjs</code> và so sánh cách sửa của bạn với lời giải chuẩn (Topic wildcard/AE, heartbeat &amp; chia nhóm FIFO của SQS, băm key &amp; retry/DLT không chặn đầu hàng của Kafka, bộ chọn 6 cổng và Port &amp; Adapter hẹp).</li>
    <li>Chạy <code>node chay/job-7-5-lab/03-moc-du-an-7-mau.mjs</code>, rồi hoàn thiện Mốc dự án 7 trên kho mã cuối khoá của bạn (<code>ADR-004</code>, Port hẹp + 2 adapter, <code>verify-milestone-7.mjs</code> và gắn tag <code>milestone-7</code>).</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bản DormCourier bạn sửa in <code>TỔNG KẾT: 5/5 PASS</code> với bộ kiểm nguyên vẹn, <code>03-moc-du-an-7-mau.mjs</code> in <code>MỐC DỰ ÁN 7 MẪU: ĐẠT</code>, và dự án cuối khoá vượt qua <code>verify-milestone-7</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Alternate Exchange — AE (Trạm dự phòng)</span><span class="v">Exchange dự phòng trong RabbitMQ hứng những tin không khớp binding nào để tránh đánh rơi im lặng.</span></div>
  <div class="kv"><span class="k">AMQP Prefetch (Hạn mức nhận sẵn)</span><span class="v">Số tin chưa <code>ack</code> tối đa một consumer giữ cùng lúc; bỏ mặc định <code>0</code> của <code>amqplib</code> sẽ làm các worker khác đói việc.</span></div>
  <div class="kv"><span class="k">Wait-Queue TTL + DLX (Hàng đợi chờ có hạn + Trạm thư chết)</span><span class="v">Mẫu thử lại trễ chuẩn trên RabbitMQ kết hợp đếm header <code>x-death</code> để tránh vòng lặp nóng <code>requeue=true</code>.</span></div>
  <div class="kv"><span class="k">Visibility Timeout &amp; Heartbeat (Thời gian ẩn tin &amp; Nhịp tim)</span><span class="v">Khoảng thời gian SQS ẩn tin đang xử lý khỏi worker khác; tác vụ lâu phải gia hạn định kỳ bằng <code>ChangeMessageVisibility</code>.</span></div>
  <div class="kv"><span class="k">Partial Batch Failure (Lỗi từng phần trong lô)</span><span class="v">Trả duy nhất danh sách ID tin lỗi qua <code>batchItemFailures</code> để SQS không xử lý lại các tin đã thành công trong cùng lô.</span></div>
  <div class="kv"><span class="k">Partition Key &amp; Replay (Khoá phân vùng &amp; Phát lại)</span><span class="v">Băm mã thực thể trong Kafka để giữ thứ tự sự kiện trong một partition, còn lưu trữ đĩa cho phép nhóm mới phát lại từ offset <code>0</code>.</span></div>
  <div class="kv"><span class="k">Resume-Driven Development — RDD (Phát triển hướng CV)</span><span class="v">Chọn hạ tầng nặng nề như Kafka chỉ để ghi đẹp CV thay vì xuất phát từ ràng buộc RAM, ngôn ngữ và bài toán thật.</span></div>
  <div class="kv"><span class="k">Port &amp; Adapter + ADR Revisit Triggers (Cổng/Bộ chuyển đổi &amp; Ngưỡng xem xét lại)</span><span class="v">Ẩn SDK hàng đợi sau giao diện nghiệp vụ hẹp kèm tài liệu ADR ghi rõ ngưỡng định lượng để đổi công cụ khi cần.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Trên RabbitMQ, luôn ghép Topic binding cùng Alternate Exchange, đặt <code>prefetch</code> tường minh, và dùng Wait-Queue TTL + DLX + trần <code>x-death</code> thay cho vòng lặp nóng <code>requeue = true</code>.</li>
  <li>Trên AWS SQS, tác vụ chạy lâu cần heartbeat <code>ChangeMessageVisibility</code> (tránh chạy trùng và lỗi <code>ReceiptHandle</code> cũ), xử lý lô cần <code>ReportBatchItemFailures</code>, và FIFO cần chia <code>MessageGroupId</code> theo thực thể để không tắc đầu hàng.</li>
  <li>Trên Apache Kafka, giữ thứ tự từng thực thể bằng Partition Key, đặt số consumer không vượt quá số partition, rẽ tin hỏng/lỗi tạm sang <code>.dlt</code>/<code>.retry</code> để không chặn partition, và phát lại lịch sử bằng <code>auto.offset.reset = 'earliest'</code>.</li>
  <li>Chọn công cụ hàng đợi theo ràng buộc cứng (replay, serverless, đa ngôn ngữ, RAM 1 VPS, huỷ nhắc lịch theo ID) — với đồ án sinh viên FPTU và web Node.js 1 VPS, BullMQ 5 trên Redis <code>noeviction</code> thừa sức đáp ứng.</li>
  <li>Tách nghiệp vụ sau một Port hẹp kết hợp PostgreSQL Outbox và viết ADR có Revisit Triggers định lượng để việc chuyển broker sau này chỉ là tráo adapter thay vì đập đi viết lại.</li>
  <li>Sẵn sàng kiểm tra độ nắm chắc Chương 7? Làm ngay <a href="/courses/background-jobs/learn?lessonSlug=job-7-6-quiz">Kiểm tra Chương 7 (Bài 7.6)</a>, rồi bước sang <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Chương 8 — Giám sát: độ dài hàng đợi, độ trễ, lỗi (Bài 8.1)</a>.</li>
</ul>

<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức RabbitMQ</span><span class="lc-sub">Tham khảo chuẩn về AMQP 0-9-1 exchange, Alternate Exchange, consumer prefetch, Quorum Queue và Dead Letter Exchange.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS Developer Guide</span><span class="lc-sub">Tài liệu chính thức về Visibility Timeout, Receipt Handle, FIFO MessageGroupId, DLQ RedrivePolicy và Lambda Partial Batch Failures.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📓</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Nguồn gốc về topic, partition, Consumer Group, commit offset, retention, phát lại lịch sử và kiến trúc KRaft.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Hướng dẫn Queue, Worker, huỷ job trễ theo <code>jobId</code>, exponential backoff và cấu hình Redis cho BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Sự cố CSDL 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chính thức chứng minh tác vụ nền hỏng âm thầm và cảnh báo bị chặn nguy hiểm thế nào trên production.</span></span>
</a>
</div>
`,
    },
    {
      title: "7.6 — Chapter 7 quiz|||7.6 — Kiểm tra Chương 7",
      slug: "job-7-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 7: RabbitMQ (topic/direct routing, mandatory, Alternate Exchange, Publisher Confirms, prefetch=0, nack requeue và Wait-Queue TTL+DLX), Amazon SQS (VisibilityTimeout, heartbeat, ReceiptHandle cũ, Partial Batch Failure, FIFO MessageGroupId và cửa sổ 5 phút), Apache Kafka (append-only log, partition/offset/replay, Consumer Group, rebalance và tránh chặn đầu hàng), cùng ma trận chọn công cụ, Port & Adapter, ADR và ranh giới at-least-once đa hệ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 7 · Lesson 7.6 · Quiz</span>
<h2>Check whether RabbitMQ, Amazon SQS, Apache Kafka, and tool selection really stuck</h2>
<p class="lead">Eight production-style scenarios testing every lesson in Chapter 7: RabbitMQ AMQP 0-9-1 routing, Publisher Confirms, <code>prefetch</code>, and Wait-Queue TTL + DLX retries; Amazon SQS Standard &amp; FIFO visibility heartbeats, stale <code>ReceiptHandle</code> traps, Partial Batch Failures, and <code>MessageGroupId</code> locking; Apache Kafka's append-only commit log, partition keys, Consumer Groups, and non-blocking retry/DLT topics; plus the 6-gate tool-selection matrix, narrow Port &amp; Adapter boundaries, and universal <em>at-least-once</em> consumer idempotency. Reason from real broker contracts rather than marketing buzzwords.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 (12 minutes).</strong> Questions follow the exact order of Chapter 7 lessons (7.1 through 7.5). Two engineering instincts separate sound distributed-systems judgment from costly hype: (1) <strong>match the broker's real data model to your hard constraints</strong> — do not deploy a Kafka cluster on a 6 GB RAM VPS for student-project reminders when BullMQ on existing Redis clears the burst by 50x, and do not force Kafka to act as a per-job sleep-retry queue; and (2) <strong>treat every broker as <em>at-least-once</em> at external boundaries</strong> — neither BullMQ locks, RabbitMQ manual acks, SQS FIFO's 5-minute producer window, nor Kafka EOS can un-send an external SMTP email or payment HTTP <code>200</code>, so durable consumer idempotency (SQL <code>processed_events</code> + gateway <code>Idempotency-Key</code>) stays mandatory everywhere.</p>
</div>

<h3>Quick abbreviations &amp; terms</h3>
<p>Chapter 7 compares four messaging architectures side by side across all 8 questions below. Scan this quick legend before starting the timer:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">AMQP 0-9-1 Topic Wildcards (<code>*</code> vs <code>#</code>)</span><span class="v">In RabbitMQ topic exchanges, <code>*</code> matches <strong>exact one</strong> dot-separated word and <code>#</code> matches <strong>zero or more</strong> words — so <code>booking.created.urgent.lab405</code> misses <code>booking.created.*</code> and only matches <code>booking.#</code>.</span></div>
  <div class="kv"><span class="k">Publisher Confirms &amp; Alternate Exchange (AE)</span><span class="v"><code>ch.publish() === true</code> only means Node's local TCP write buffer is not full; durability needs <code>createConfirmChannel()</code> + <code>waitForConfirms()</code>, <code>durable</code> + <code>persistent</code>, and an Alternate Exchange (or <code>mandatory: true</code> + <code>basic.return</code>) so unroutable messages are never dropped silently.</span></div>
  <div class="kv"><span class="k"><code>channel.prefetch(0)</code> &amp; <code>requeue: false</code></span><span class="v"><code>amqplib</code> defaults to <code>prefetch(0)</code> (unlimited — one worker hoards every queued message), while calling <code>nack(msg, false, true)</code> spins poison pills in a hot CPU loop. Set a bounded <code>prefetch(N)</code>, reject with <code>requeue: false</code>, and split publish/consume TCP Connections to avoid <code>vm_memory_high_watermark</code> deadlock (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>).</span></div>
  <div class="kv"><span class="k">DLX (Dead Letter Exchange) &amp; <code>x-death</code></span><span class="v">A DLX is a RabbitMQ exchange that automatically catches rejected (<code>requeue: false</code>) or expired messages so transient failures can wait inside a fixed-TTL Wait-Queue before retrying; each dead-letter cycle is recorded in the <code>x-death</code> header so workers know when retries are exhausted and route poison pills to a final DLQ (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>).</span></div>
  <div class="kv"><span class="k">SQS <code>VisibilityTimeout</code> &amp; Stale <code>ReceiptHandle</code></span><span class="v">Unlike BullMQ (which auto-renews Redis locks every <code>lockDuration / 2</code>), Amazon SQS never auto-extends visibility. Long jobs need a manual <code>ChangeMessageVisibility</code> heartbeat; on Standard queues, <code>DeleteMessage</code> with an expired handle can return success without deleting the new in-flight delivery, while <code>ChangeMessageVisibility</code> fails with <code>ReceiptHandleIsInvalid</code> / <code>MessageNotInflight</code>.</span></div>
  <div class="kv"><span class="k"><code>ReportBatchItemFailures</code> &amp; Manual SQS Backoff</span><span class="v">Throwing from a Lambda SQS batch replays already-succeeded items — return <code>{ batchItemFailures: [{ itemIdentifier }] }</code> instead. For exponential backoff, call <code>ChangeMessageVisibility</code> on the current message (never delete + re-send, which resets <code>ApproximateReceiveCount</code> to 1 and disables the DLQ).</span></div>
  <div class="kv"><span class="k">SQS FIFO <code>MessageGroupId</code>, 5-Min Window, 900s Cap &amp; DLQ Type</span><span class="v">SQS FIFO locks ordering per <code>MessageGroupId</code> — one global group causes Head-of-Line Blocking across rooms (split by <code>roomId</code>). FIFO dedup only covers a <strong>5-minute producer window</strong> (still at-least-once on consumers), <code>DelaySeconds</code> caps at <strong>900s (15 min)</strong>, and a FIFO queue's DLQ must also be FIFO (which resets the enqueue timestamp on move; by contrast, on a <strong>Standard</strong> queue, a Standard DLQ preserves the original enqueue timestamp and does NOT reset the retention clock).</span></div>
  <div class="kv"><span class="k">Kafka Append-Only Commit Log &amp; Replay</span><span class="v">Apache Kafka stores immutable partitioned logs on disk (managed by KRaft, no ZooKeeper needed) and does NOT delete records when read — multiple Consumer Groups track independent offsets in <code>__consumer_offsets</code>, and new or repaired services replay still-retained records within the retention period from offset <code>0</code> via <code>fromBeginning: true</code> (<code>kafkajs</code>; named <code>auto.offset.reset=earliest</code> in Java/librdkafka) or <code>consumer.seek</code>.</span></div>
  <div class="kv"><span class="k">Partition Key, Mid-Flight Resize &amp; <code>acks = all</code></span><span class="v">Ordering holds ONLY within one partition via <code>hash(key) % numPartitions</code>. Increasing partition count mid-flight breaks historical key-to-partition mapping (new events for an old room can overtake older ones). Durability requires <code>acks = all</code> (<code>-1</code> in <code>kafkajs</code>) paired with <code>min.insync.replicas = 2</code> and <code>replication.factor = 3</code>.</span></div>
  <div class="kv"><span class="k">Kafka Consumer Group Cap &amp; Non-Blocking <code>.retry</code> / <code>.dlt</code></span><span class="v">Inside one Consumer Group, <code>1 partition &lt;= 1 consumer</code> (5 pods on 3 partitions leave 2 <code>IDLE</code>). Sleeping inside <code>eachMessage</code> stalls the entire partition and risks rebalance storms (<code>kafkajs</code> only has <code>sessionTimeout</code> 30s + <code>heartbeat()</code>; <code>max.poll.interval.ms</code> 300s belongs to Java/librdkafka clients) — push transient failures to a <code>.retry</code> topic and malformed pills to a <code>.dlt</code> topic, then with <code>autoCommit: false</code> commit <code>(BigInt(offset) + 1n).toString()</code>.</span></div>
  <div class="kv"><span class="k">Resume-Driven Development (RDD) &amp; 6-Gate Selection</span><span class="v">Picking Kafka or RabbitMQ for CV appeal instead of real constraints inflates RAM, ops burden, and attack surface. On a single 6 GB RAM VPS or student capstone (LabFlow / SWP391), BullMQ 5 on existing Redis (<code>maxmemory-policy noeviction</code> + AOF + Postgres Outbox) clears burst load easily while giving native 24-hour cancellable <code>delay</code>, priority, and rate limits.</span></div>
  <div class="kv"><span class="k">Narrow Port &amp; Adapter vs Leaky Abstraction</span><span class="v">Keep domain services (e.g. <code>BookingService</code>) dependent only on a narrow domain Port (<code>enqueueConfirm</code>, <code>scheduleReminder</code>, <code>cancelReminder</code>) implemented by swappable adapters — never build a "universal wrapper" exposing RabbitMQ exchanges, SQS handles, and Kafka offsets together.</span></div>
  <div class="kv"><span class="k">Transactional Outbox</span><span class="v">A durability pattern that writes your domain change (e.g. a booking) and its event row into an <code>outbox</code> table in the same PostgreSQL transaction, then relays rows asynchronously to any broker so committed writes never lose events (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a> &amp; <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>).</span></div>
  <div class="kv"><span class="k">Strangler Fig Pattern</span><span class="v">A zero-downtime migration strategy that routes new event flows incrementally from the Outbox table to a new broker (e.g. BullMQ to RabbitMQ or Kafka) while the old adapter keeps running, retiring the old path only after verification (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>).</span></div>
  <div class="kv"><span class="k">ADR, Revisit Triggers &amp; Universal At-Least-Once Boundary</span><span class="v">Record your broker choice and quantitative <strong>Revisit Triggers</strong> in a 1-page Architecture Decision Record (ADR). Across ALL four systems (BullMQ, RabbitMQ, SQS, Kafka — even Kafka EOS, which only covers Kafka-to-Kafka transactions), external side effects stay <strong>at-least-once</strong> and always require consumer idempotency (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>).</span></div>
</div>

<h3>Self-check before you start</h3>
<p>Take 30 seconds to scan these five short checklists. If any point feels fuzzy, open the linked lesson before starting the timer:</p>

<h4>1. RabbitMQ: exchanges, routing, acks &amp; delayed retries</h4>
<ul>
  <li>Trace AMQP 0-9-1 <code>direct</code>, <code>topic</code> (<code>*</code> vs <code>#</code>), and <code>fanout</code> bindings, explain why <code>ch.publish() === true</code> does not guarantee broker durability, and protect unroutable messages with an Alternate Exchange or <code>mandatory: true</code> + <code>on('return')</code> + <code>createConfirmChannel()</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>).</li>
  <li>Fix <code>amqplib</code>'s <code>prefetch(0)</code> hoarding bug, stop infinite <code>nack(msg, false, true)</code> poison loops, build non-blocking delayed retries via fixed-TTL Wait-Queue + DLX + <code>x-death</code> counting (avoiding mixed per-message TTL Head-of-Line Blocking), and separate publish/consume TCP Connections (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>).</li>
</ul>

<h4>2. Cloud queues: Amazon SQS Standard, FIFO &amp; friends</h4>
<ul>
  <li>Contrast SQS pull-based <code>VisibilityTimeout</code> with BullMQ's auto-renewing Redis lock, implement a manual <code>ChangeMessageVisibility</code> heartbeat, explain the stale <code>ReceiptHandle</code> trap, build exponential backoff via <code>ChangeMessageVisibility</code> (never delete + re-send), and handle Lambda batches with <code>ReportBatchItemFailures</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Lesson 7.2</a>).</li>
  <li>Prevent SQS FIFO Head-of-Line Blocking by splitting <code>MessageGroupId</code> per entity (<code>roomId</code>), explain the 5-minute producer-only dedup limit, respect the 900-second <code>DelaySeconds</code> cap, pair FIFO queues strictly with a FIFO DLQ (enqueue timestamp resets on move), and on Standard queues guard against Standard DLQ's non-resetting <code>MessageRetentionPeriod</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Lesson 7.2</a>).</li>
</ul>

<h4>3. Apache Kafka: append-only log, partitions &amp; Consumer Groups</h4>
<ul>
  <li>Explain why reading Kafka does not delete records (multi-group independent offsets + replay within retention from offset <code>0</code> via <code>fromBeginning: true</code> in <code>kafkajs</code> / <code>auto.offset.reset=earliest</code> in Java or <code>consumer.seek</code>), why mid-flight partition increases break historical <code>Partition Key</code> hashing, and why durability needs <code>acks = all</code> (<code>-1</code>) + <code>min.insync.replicas = 2</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a>).</li>
  <li>Explain the <code>1 partition &lt;= 1 consumer</code> parallelism cap, why crashes before <code>commitOffsets</code> still duplicate work after rebalance, and why sleeping in <code>eachMessage</code> causes Head-of-Line Blocking and rebalance storms (<code>sessionTimeout</code> 30s + <code>heartbeat()</code> in <code>kafkajs</code>; <code>max.poll.interval.ms</code> 300s in Java/librdkafka) instead of routing to <code>.retry</code> / <code>.dlt</code> topics + committing <code>offset + 1</code> with <code>autoCommit: false</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a>).</li>
</ul>

<h4>4. Choosing for your project &amp; Port/Adapter design</h4>
<ul>
  <li>Apply the 6-gate decision tree and 10-criteria comparison table across PostgreSQL <code>SKIP LOCKED</code>, BullMQ 5, RabbitMQ, Amazon SQS, and Apache Kafka, and defend with real numbers why BullMQ on existing Redis is sufficient for student capstones (SWP391 / LabFlow) and 1-VPS 6 GB RAM apps (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>).</li>
  <li>Isolate domain services behind a narrow Port &amp; Adapter boundary (avoiding Leaky Abstractions), write a 1-page ADR with quantitative Revisit Triggers, and outline Strangler Fig migration via Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>).</li>
</ul>

<h4>5. Multi-broker synthesis &amp; Lab 7 invariants</h4>
<ul>
  <li>Verify all 5 invariants from Lab 7 and Milestone 7 together — RabbitMQ routing/prefetch/DLX, SQS heartbeat/FIFO/batch failures, Kafka key ordering/non-blocking retry/replay, 6-gate selection + BullMQ burst capacity, and swappable BullMQ vs SQLite adapters behind one unchanged domain service (<a href="/courses/background-jobs/learn?lessonSlug=job-7-5-lab">Lesson 7.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Trap 1 — three silent traps in RabbitMQ and Amazon SQS (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Lesson 7.2</a>):</strong></p>
<ul>
  <li><strong>Trusting <code>ch.publish() === true</code> and leaving <code>amqplib</code> at default <code>prefetch(0)</code> + <code>nack(..., true)</code>:</strong> <code>publish()</code> only checks Node's TCP buffer, <code>prefetch(0)</code> lets one worker hoard the entire queue, and <code>requeue: true</code> turns every malformed JSON message into an infinite hot CPU loop (and mixing 60s + 5s per-message TTL in one wait-queue stalls the 5s message behind the 60s head).</li>
  <li><strong>Treating SQS <code>VisibilityTimeout</code> like BullMQ's auto-renewed lock, or re-sending to simulate backoff:</strong> SQS never auto-renews visibility; deleting + re-sending with <code>DelaySeconds</code> resets <code>ApproximateReceiveCount</code> to 1 so poison messages bypass the DLQ forever; throwing on a Lambda SQS batch replays every already-succeeded item in that batch; and on Standard queues, moving a message to a Standard DLQ preserves its original enqueue timestamp (retention clock does not reset).</li>
  <li><strong>Using one global SQS FIFO <code>MessageGroupId</code>, wiring a FIFO queue to a Standard DLQ, or deleting consumer dedup after seeing "exactly-once":</strong> a single group serializes all workers (Head-of-Line Blocking), FIFO dedup expires after 5 minutes on the producer side, <code>DelaySeconds</code> caps at 900s (not 24h), and a FIFO queue's DLQ must also be FIFO (which resets the enqueue timestamp on move).</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative patterns (not run here — verified in Lessons 7.1 &amp; 7.2)</span>
<span class="tok-comment">// 1) RabbitMQ (amqplib): ConfirmChannel + 'return' handler + bounded prefetch + requeue: false</span>
const pubCh = await pubConn.createConfirmChannel();
pubCh.on('return', (msg) =&gt; {
  <span class="tok-comment">// Fires BEFORE basic.ack when unroutable: log/alert or forward to audit (or declare an Alternate Exchange)</span>
  console.error('unroutable message', msg.fields.routingKey);
});
pubCh.publish('labflow.events', 'booking.created.lab302', payload, { persistent: true, mandatory: true });
await pubCh.waitForConfirms(); <span class="tok-comment">// Note: still resolves even when 'return' fires — broker acks after returning</span>
await subCh.prefetch(1);
<span class="tok-comment">// On transient failure: subCh.nack(msg, false, false) -&gt; DLX -&gt; fixed-TTL wait-queue</span>

<span class="tok-comment">// 2) Amazon SQS Standard (Lambda): ReportBatchItemFailures (never throw for the whole batch)</span>
const batchItemFailures = [];
for (const record of event.Records) {
  try { await processStandardRecord(record); }
  catch { batchItemFailures.push({ itemIdentifier: record.messageId }); }
}
return { batchItemFailures };</code></pre>

<div class="pitfall co-tieu-de">
<p><strong>Trap 2 — three silent traps in Apache Kafka, tool selection, and adapters (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-5-lab">Lesson 7.5</a>):</strong></p>
<ul>
  <li><strong>Treating Kafka like BullMQ (sleeping in <code>eachMessage</code>, scaling pods beyond partition count, or resizing partitions mid-flight):</strong> extra pods beyond partition count sit <code>IDLE</code>, sleeping blocks the whole partition and triggers rebalance storms, doubling partitions mid-flight breaks historical <code>hash(key) % N</code> ordering, and dropping to <code>acks = 1</code> defeats <code>min.insync.replicas = 2</code>.</li>
  <li><strong>Resume-Driven Development (RDD) &amp; Leaky Abstractions:</strong> running Kafka on a 6 GB RAM VPS burns RAM/disk and widens the attack surface (plaintext <code>9092</code>, open <code>15672</code>/<code>6379</code>), while a "universal super-adapter" leaking RabbitMQ exchanges, SQS handles, and Kafka offsets ties domain logic to every broker's quirks.</li>
  <li><strong>Deleting consumer idempotency when migrating to SQS FIFO or Kafka EOS:</strong> Kafka EOS only covers Kafka-to-Kafka transactions, and SQS FIFO dedup only guards producer retries for 5 minutes — neither can undo an already-sent SMTP email or payment HTTP <code>200</code> after a worker crash.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative patterns (verified in Lessons 7.3, 7.4 &amp; Lab 7.5)</span>
<span class="tok-comment">// 1) Kafka (kafkajs): autoCommit: false + non-blocking .retry / .dlt + manual commitOffsets(offset + 1)</span>
await consumer.run({
  autoCommit: false,
  eachMessage: async ({ topic, partition, message, heartbeat }) =&gt; {
    try {
      await handleBookingEvent(message);
      await heartbeat();
    } catch (err) {
      const targetTopic = err.isPoison ? 'labflow.booking.events.dlt' : 'labflow.booking.events.retry';
      await producer.send({ topic: targetTopic, messages: [{ key: message.key, value: message.value }] });
    }
    await consumer.commitOffsets([{ topic, partition, offset: (BigInt(message.offset) + 1n).toString() }]);
  },
});

<span class="tok-comment">// 2) Narrow Domain Port (swappable across BullMQ, SQLite Outbox, RabbitMQ, or SQS)</span>
<span class="tok-comment">// interface NotificationPort { enqueueConfirm(dto); scheduleReminder(dto); cancelReminder(bookingId); }</span></code></pre>

<h3>Chapter 7 recap in one flow</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 7.1</span><span class="lz-t">RabbitMQ routing &amp; acks</span><span class="lz-d">Master AMQP 0-9-1 exchanges (<code>*</code>/<code>#</code>, AE, <code>mandatory</code>), Publisher Confirms, bounded <code>prefetch</code>, and Wait-Queue TTL + DLX retries across languages.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 7.2</span><span class="lz-t">Cloud queues (SQS &amp; friends)</span><span class="lz-d">Handle pull-based <code>VisibilityTimeout</code> heartbeats, stale <code>ReceiptHandle</code>s, <code>ReportBatchItemFailures</code>, FIFO <code>MessageGroupId</code> splitting, and 900s / DLQ retention limits.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 7.3</span><span class="lz-t">Kafka commit log</span><span class="lz-d">Use partitioned immutable logs for multi-group replay and high-scale streaming, obeying <code>1 partition &lt;= 1 consumer</code>, <code>acks=all</code>, and non-blocking <code>.retry</code>/<code>.dlt</code> topics.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · 7.4</span><span class="lz-t">Pick &amp; decouple cleanly</span><span class="lz-d">Apply the 6-gate decision tree (BullMQ is plenty for SWP391 / 1-VPS apps), write an ADR with Revisit Triggers, and hide brokers behind a narrow Port &amp; Adapter.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · 7.5</span><span class="lz-t">Verify all 5 invariants</span><span class="lz-d">Pass all 5 DormCourier checks and ship Milestone 7 with ADR-004, swappable BullMQ/SQLite adapters, and measured Redis burst capacity.</span></div>
</div>

<h4>Four-system architecture &amp; delivery-boundary map</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">BullMQ 5 on Redis — Best default for Node.js &amp; single-VPS projects</div><div class="lz-nsub">Auto-renewing locks, native 24h cancellable <code>delay</code>, priority, rate limits, and <code>FlowProducer</code>; pair with <code>maxmemory-policy noeviction</code> + AOF + Postgres Outbox; still <strong>at-least-once</strong> on stalled lock expiry.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">RabbitMQ (AMQP 0-9-1) — Polyglot flexible routing &amp; task queues</div><div class="lz-nsub">Speaks standard AMQP across Node.js, Spring Boot/Java, Go, and Python with direct/topic/fanout exchanges and Quorum Queues; needs bounded <code>prefetch</code>, Publisher Confirms, separate pub/sub connections, and <strong>at-least-once</strong> consumer dedup.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Amazon SQS (Standard &amp; FIFO) — Zero-ops cloud &amp; AWS Lambda pipelines</div><div class="lz-nsub">Serverless HTTPS queue with native Lambda integration (<code>ReportBatchItemFailures</code>) and SNS fan-out; needs manual visibility heartbeats, <code>ChangeMessageVisibility</code> backoff, per-entity FIFO groups, and <strong>at-least-once</strong> consumer dedup beyond the 5-min window.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Apache Kafka (KRaft) — Multi-consumer durable event log &amp; replay backbone</div><div class="lz-nsub">Immutable partitioned log on disk for multi-day retention, independent Consumer Groups, and replay; pair as <code>Outbox -&gt; Kafka -&gt; BullMQ/SQS</code> at scale, keep <code>acks=all</code> + <code>.retry</code>/<code>.dlt</code>, and maintain <strong>at-least-once</strong> consumer dedup at external side-effect boundaries.</div></div></div>
</div>

<h3>How companies handle this in production</h3>
<div class="note-ct">
<p><strong>Real operational constraints — RAM, disk, security boundaries, and silent alerts — drive broker choices far more than synthetic TPS benchmarks:</strong></p>
<ul>
  <li><strong>Resource &amp; blast-radius discipline (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>):</strong> On <code>cuongthai.com</code>, Next.js + Express + PostgreSQL + Redis already share a single 6 GB RAM VPS behind Cloudflare (which cuts requests after ~100–125s with HTTP <code>524</code>), and past incidents hit OOM <code>Exited (137)</code> and VPS free disk dropping to <code>1.8 GB</code> (<code>18/08/2026</code>). Adding an unnecessary RabbitMQ or Kafka cluster onto that VPS would raise OOM/disk risk and widen the attack surface (plaintext <code>9092</code>, open <code>15672</code>/<code>6379</code>) with zero user benefit — keeping BullMQ on existing Redis with an ADR and quantitative Revisit Triggers is the senior move.</li>
  <li><strong>Environment isolation &amp; silent-failure alarms (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Lesson 7.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a>):</strong> On <code>cuongthai.com</code> (<code>10/10/2026</code>), a dev run pointed at production credentials dumped 98 test files onto production R2 and sent real report emails to fake addresses — isolate dev/prod via separate RabbitMQ <code>vhost</code>s, separate AWS IAM/queues, or separate Kafka ACLs/clusters. And remembering GitLab.com's <code>31/01/2017</code> outage (postmortem <code>10/02/2017</code>), never let a DLQ, Alternate Exchange queue, SQS <code>ApproximateAgeOfOldestMessage</code>, or Kafka <code>.dlt</code> / <code>URP &gt; 0</code> (Under-Replicated Partitions — partitions whose follower replicas lag behind the leader) sit without active alerting.</li>
  <li><strong>Idempotency outlives every broker migration (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-5-lab">Lesson 7.5</a>):</strong> Just as <code>cuongthai.com</code>'s desktop release overlap (<code>19–20/08/2026</code>, 11 version bumps in 4.5 hours) proved that queuing alone never prevents duplicate execution, Stripe Engineering's 2017 idempotency blueprint applies identically whether your adapter talks to BullMQ, RabbitMQ, Amazon SQS, or Apache Kafka.</li>
  <li><strong>Cross-course references already published on this site:</strong> cross-check <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 (RabbitMQ)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">AWS 9.1 (SQS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-2-sns">AWS 9.2 (SNS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-3-eventbridge">AWS 9.3 (EventBridge)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2</a> / <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">8.3</a> / <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">8.5</a>, and <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Solo Project 5.1 (ADR)</a>.</li>
</ul>
</div>

<h3>What interviewers will ask</h3>
<p>Four leveled backend interview questions directly anchored in Chapter 7 — practice delivering each answer crisply with concrete trade-offs:</p>
<ul>
  <li><strong>Intern / Fresher — "Why did you choose BullMQ on Redis for your LabFlow capstone instead of Kafka or RabbitMQ?"</strong> — Because our stack is Node.js + PostgreSQL + Redis on a single 6 GB RAM VPS, and our core requirements are 24-hour cancellable reminders, VIP priority, and rate-limited email. BullMQ handles our peak burst easily with zero extra broker ops, whereas Kafka lacks native per-job delayed cancellation and would waste RAM/ops effort. We wrapped BullMQ behind a narrow <code>NotificationPort</code> and wrote an ADR with Revisit Triggers (e.g. adding a Java/Go service or needing multi-day event replay across 3+ consumer groups).</li>
  <li><strong>Junior (1–2 yrs) — "In Node.js <code>amqplib</code>, why did one worker grab all messages while another sat idle, and why did one bad JSON message pin CPU at 100%?"</strong> — Because <code>amqplib</code> defaults to <code>channel.prefetch(0)</code> (unlimited), letting Worker-A buffer every queued message, and calling <code>ch.nack(msg, false, true)</code> requeues the malformed poison pill immediately in an infinite loop. Fix with bounded <code>channel.prefetch(N)</code>, separate publish/consume TCP Connections, and <code>nack(msg, false, false)</code> routing through a fixed-TTL Wait-Queue + DLX while counting <code>x-death</code> to move exhausted messages to a DLQ.</li>
  <li><strong>Mid-level (2–3 yrs) — "Compare BullMQ Lock, SQS VisibilityTimeout, and Kafka Consumer Group offsets when a worker takes longer than expected or crashes mid-job."</strong> — BullMQ auto-renews its Redis lock every <code>lockDuration / 2</code> (only stalling if the process dies or event loop freezes). SQS never auto-renews <code>VisibilityTimeout</code>, so long jobs require a manual <code>ChangeMessageVisibility</code> heartbeat, and stale <code>ReceiptHandle</code>s cannot safely delete a redelivered message. Kafka tracks one committed offset per partition per group, so sleeping inside <code>eachMessage</code> causes Head-of-Line Blocking and rebalance storms (<code>sessionTimeout</code> 30s + <code>heartbeat()</code> in <code>kafkajs</code>; <code>max.poll.interval.ms</code> 300s in Java/librdkafka clients) — push retries to <code>.retry</code>/<code>.dlt</code> topics and commit <code>offset + 1</code> with <code>autoCommit: false</code>. In all three, a crash right after an external side effect triggers duplicate delivery.</li>
  <li><strong>Senior (3+ yrs) — "If we upgrade from BullMQ to SQS FIFO or Kafka EOS (Exactly-Once Semantics), can we drop our SQL <code>processed_events</code> table and Stripe <code>Idempotency-Key</code>?"</strong> — Never. SQS FIFO's deduplication only covers producer <code>SendMessage</code> retries for 5 minutes — consumer crashes or expired visibility timeouts still redeliver <em>at-least-once</em>. Kafka EOS only makes Kafka-topic-to-Kafka-topic read-process-write atomic and cannot roll back an SMTP email or payment gateway HTTP <code>200</code> already committed outside Kafka. End-to-end exactly-once effect always equals <code>at-least-once delivery + durable idempotent consumer</code>.</li>
</ul>

<p>Once you hit at least 7/8 and review the explanation for every question that made you pause, continue to Chapter 8 starting with Lesson 8.1 — Monitoring: depth, latency, failures to put BullMQ queues and workers into production safely.</p>

<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">RabbitMQ Official Documentation</span><span class="lc-sub">Authoritative guide to AMQP 0-9-1 exchanges, bindings, Alternate Exchanges, Publisher Confirms, prefetch, Quorum Queues, Dead Letter Exchanges, and flow control.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS Developer Guide</span><span class="lc-sub">Official AWS documentation covering VisibilityTimeout, ReceiptHandle rules, Standard vs FIFO MessageGroupId &amp; 5-minute deduplication, DLQ retention, and Lambda ReportBatchItemFailures.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Reference for Kafka's partitioned append-only commit log, KRaft architecture, Consumer Groups, offset commits, acks=all + min.insync.replicas, and transaction/EOS boundaries.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for BullMQ 5 Queue, Worker lock renewal, delayed cancellable jobs, priority, rate limiting, deduplication, and Redis noeviction requirements.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering (2017) — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Official engineering guide on Idempotency-Key design that stays mandatory across BullMQ, RabbitMQ, Amazon SQS, and Apache Kafka alike.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Official postmortem underscoring why DLQs, Alternate Exchanges, SQS age alarms, and Kafka DLTs must always be wired to verified alerts.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 7 · Bài 7.6 · Kiểm tra</span>
<h2>Kiểm tra xem RabbitMQ, Amazon SQS, Apache Kafka và cách chọn công cụ đã thật sự chắc chưa</h2>
<p class="lead">Tám câu hỏi tình huống sát thực tế kiểm tra trọn bộ kiến thức Chương 7: định tuyến AMQP 0-9-1, Publisher Confirms, <code>prefetch</code> và retry bằng Wait-Queue TTL + DLX của RabbitMQ; <code>VisibilityTimeout</code>, heartbeat, bẫy <code>ReceiptHandle</code> cũ, Partial Batch Failure và khoá nhóm <code>MessageGroupId</code> trên Amazon SQS Standard &amp; FIFO; sổ nhật ký chỉ ghi nối, partition key, Consumer Group và topic <code>.retry</code>/<code>.dlt</code> không chặn của Apache Kafka; cùng cây quyết định 6 cổng, ranh giới Port &amp; Adapter hẹp và luật bất biến <em>at-least-once</em> ở biên tác dụng phụ ngoài. Hãy suy luận từ đúng cơ chế giao thức thật thay vì đoán theo lời quảng cáo.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu (12 phút).</strong> Các câu hỏi đi đúng thứ tự các bài trong Chương 7 (từ Bài 7.1 tới Bài 7.5). Hai phản xạ kỹ thuật phân biệt kỹ sư thiết kế hệ thống vững tay với việc chạy theo trào lưu là: (1) <strong>khớp đúng mô hình dữ liệu của broker với ràng buộc cứng của dự án</strong> — không dựng cụm Kafka trên VPS 6 GB RAM cho đồ án sinh viên khi BullMQ trên Redis sẵn có dư tải hơn 50 lần, và không ép Kafka làm hàng đợi ngủ-retry từng job; và (2) <strong>coi MỌI broker đều là <em>at-least-once</em> ở biên ngoài</strong> — cả khoá BullMQ, ack tay RabbitMQ, cửa sổ 5 phút của SQS FIFO lẫn Kafka EOS đều không thu hồi được email SMTP hay giao dịch thanh toán HTTP <code>200</code> đã gửi đi, nên lớp chống trùng bền vững ở consumer (bảng SQL <code>processed_events</code> + header <code>Idempotency-Key</code>) luôn bắt buộc.</p>
</div>

<h3>Từ viết tắt &amp; thuật ngữ nhanh</h3>
<p>Chương 7 đặt bốn kiến trúc hàng đợi và nhật ký sự kiện lên cùng một bàn cân xuyên suốt 8 câu hỏi bên dưới. Lướt nhanh bảng tra này một lượt trước khi bấm giờ:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">AMQP 0-9-1 Topic Wildcards (Ký tự đại diện <code>*</code> vs <code>#</code>)</span><span class="v">Trong topic exchange của RabbitMQ, <code>*</code> khớp <strong>đúng một</strong> từ cách bởi dấu chấm còn <code>#</code> khớp <strong>không hoặc nhiều</strong> từ — nên <code>booking.created.urgent.lab405</code> trượt <code>booking.created.*</code> và chỉ khớp <code>booking.#</code>.</span></div>
  <div class="kv"><span class="k">Publisher Confirms (Xác nhận phía gửi) &amp; Alternate Exchange (AE — Sàn dự phòng)</span><span class="v"><code>ch.publish() === true</code> chỉ báo bộ đệm TCP cục bộ của Node chưa đầy; muốn bền vững phải dùng <code>createConfirmChannel()</code> + <code>waitForConfirms()</code>, <code>durable</code> + <code>persistent</code>, và gắn Alternate Exchange (hoặc <code>mandatory: true</code> + <code>basic.return</code>) để tin lạc tuyến không bị vứt âm thầm.</span></div>
  <div class="kv"><span class="k"><code>channel.prefetch(0)</code> (Hạn mức nhận không giới hạn) &amp; <code>requeue: false</code></span><span class="v"><code>amqplib</code> mặc định <code>prefetch(0)</code> khiến một worker ôm sạch cả hàng đợi, còn <code>nack(msg, false, true)</code> đẩy tin độc vào vòng lặp nóng treo CPU. Hãy đặt <code>prefetch(N)</code> hữu hạn, từ chối bằng <code>requeue: false</code> và tách TCP Connection gửi/nhận để tránh deadlock khi chạm <code>vm_memory_high_watermark</code> (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>).</span></div>
  <div class="kv"><span class="k">DLX (Dead Letter Exchange — Sàn thu tin chết) &amp; <code>x-death</code></span><span class="v">DLX là exchange trên RabbitMQ tự động hứng tin bị từ chối (<code>requeue: false</code>) hoặc hết hạn để đẩy lỗi tạm vào một Wait-Queue có TTL cố định rồi quay lại thử tiếp; mỗi vòng chuyển qua DLX được RabbitMQ ghi vào header <code>x-death</code> để worker biết khi nào hết lượt và chuyển tin độc sang DLQ cuối (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>).</span></div>
  <div class="kv"><span class="k">SQS <code>VisibilityTimeout</code> (Thời gian ẩn tin) &amp; Bẫy <code>ReceiptHandle</code> (Phiếu nhận) cũ</span><span class="v">Khác BullMQ (tự gia hạn khoá Redis mỗi <code>lockDuration / 2</code>), Amazon SQS không tự gia hạn thời gian ẩn tin. Job chạy lâu phải tự gọi heartbeat <code>ChangeMessageVisibility</code>; trên Standard, <code>DeleteMessage</code> với handle cũ có thể trả thành công mà không xoá bản đang chạy mới, còn <code>ChangeMessageVisibility</code> báo lỗi <code>ReceiptHandleIsInvalid</code> / <code>MessageNotInflight</code>.</span></div>
  <div class="kv"><span class="k"><code>ReportBatchItemFailures</code> (Báo lỗi từng phần trong lô) &amp; Tự cài SQS Backoff</span><span class="v">Ném lỗi chung cho cả lô Lambda SQS sẽ làm chạy lại cả các tin đã thành công — hãy trả về <code>{ batchItemFailures: [{ itemIdentifier }] }</code>. Khi tự cài exponential backoff, hãy gọi <code>ChangeMessageVisibility</code> ngay trên tin hiện tại (tuyệt đối không xoá rồi gửi lại vì sẽ reset <code>ApproximateReceiveCount</code> về 1, phá hỏng DLQ).</span></div>
  <div class="kv"><span class="k">SQS FIFO <code>MessageGroupId</code> (Mã nhóm thứ tự), Cửa sổ 5 phút, Trần 900s &amp; Loại DLQ</span><span class="v">SQS FIFO khoá thứ tự theo từng <code>MessageGroupId</code> — gom chung 1 nhóm toàn cục gây tắc đầu hàng (Head-of-Line Blocking) giữa các phòng (phải tách theo <code>roomId</code>). Chống trùng FIFO chỉ có tác dụng trong <strong>cửa sổ 5 phút phía gửi</strong> (consumer vẫn at-least-once), <code>DelaySeconds</code> chạm trần <strong>900 giây (15 phút)</strong>, và DLQ của hàng FIFO bắt buộc phải là FIFO (đặt lại mốc enqueue khi chuyển vào DLQ; ngược lại, ở hàng <strong>Standard</strong>, Standard DLQ giữ nguyên mốc vào hàng gốc và KHÔNG đặt lại đồng hồ retention).</span></div>
  <div class="kv"><span class="k">Kafka Append-Only Commit Log (Sổ nhật ký chỉ ghi nối) &amp; Replay (Phát lại)</span><span class="v">Apache Kafka lưu nhật ký bất biến chia partition trên đĩa (quản trị bằng KRaft, không cần ZooKeeper) và KHÔNG xoá bản ghi khi đã đọc — nhiều Consumer Group giữ con trỏ offset độc lập trong <code>__consumer_offsets</code>, còn dịch vụ mới hoặc vừa sửa lỗi có thể phát lại phần dữ liệu còn trong thời hạn retention từ offset <code>0</code> bằng <code>fromBeginning: true</code> (<code>kafkajs</code>; tên Java/librdkafka là <code>auto.offset.reset=earliest</code>) hoặc <code>consumer.seek</code>.</span></div>
  <div class="kv"><span class="k">Partition Key (Khoá phân vùng), Đổi số partition &amp; <code>acks = all</code></span><span class="v">Thứ tự chỉ giữ TRONG MỘT partition qua hàm băm <code>hash(key) % numPartitions</code>. Tăng số partition giữa chừng làm gãy ánh xạ khoá cũ (sự kiện mới của phòng cũ có thể vượt mặt sự kiện cũ). Độ bền bắt buộc ghép <code>acks = all</code> (<code>-1</code> trong <code>kafkajs</code>) với <code>min.insync.replicas = 2</code> và <code>replication.factor = 3</code>.</span></div>
  <div class="kv"><span class="k">Trần Consumer Group &amp; Topic <code>.retry</code> / <code>.dlt</code> không chặn</span><span class="v">Trong cùng một Consumer Group, <code>1 partition &lt;= 1 consumer</code> (5 pod đọc 3 partition thì 2 pod ngồi <code>IDLE</code>). Ngủ trong <code>eachMessage</code> sẽ chặn đứng cả partition và dễ kích hoạt bão rebalance (<code>kafkajs</code> chỉ có <code>sessionTimeout</code> 30s + <code>heartbeat()</code>; <code>max.poll.interval.ms</code> 300s là của client Java/librdkafka) — hãy đẩy lỗi tạm sang topic <code>.retry</code>, tin độc sang <code>.dlt</code> rồi với <code>autoCommit: false</code> commit <code>(BigInt(offset) + 1n).toString()</code>.</span></div>
  <div class="kv"><span class="k">Resume-Driven Development (RDD — Phát triển hướng CV) &amp; Cây quyết định 6 cổng</span><span class="v">Chọn Kafka hay RabbitMQ chỉ để làm đẹp CV thay vì theo ràng buộc thật sẽ làm phình RAM, công sức vận hành và bề mặt tấn công. Với đồ án sinh viên (LabFlow / SWP391) hoặc web chạy 1 VPS 6 GB RAM, BullMQ 5 trên Redis sẵn có (<code>maxmemory-policy noeviction</code> + AOF + Postgres Outbox) dư sức gánh tải và có sẵn nhắc lịch 24h huỷ theo ID, ưu tiên cùng rate limit.</span></div>
  <div class="kv"><span class="k">Port &amp; Adapter (Cổng &amp; Bộ chuyển đổi) hẹp vs Leaky Abstraction (Rò rỉ trừu tượng)</span><span class="v">Giữ tầng nghiệp vụ (vd. <code>BookingService</code>) chỉ phụ thuộc vào một Port hẹp (<code>enqueueConfirm</code>, <code>scheduleReminder</code>, <code>cancelReminder</code>) được cài bởi các adapter thay thế được — tuyệt đối không viết "lớp bọc vạn năng" phơi bày đủ exchange RabbitMQ, handle SQS và offset Kafka.</span></div>
  <div class="kv"><span class="k">Transactional Outbox (Bảng Outbox trong DB)</span><span class="v">Mẫu thiết kế ghi đồng thời thay đổi nghiệp vụ (vd. đơn đặt phòng) và bản ghi sự kiện vào bảng <code>outbox</code> trong cùng một transaction PostgreSQL, rồi để tiến trình nền đẩy dần sang broker để không bao giờ mất sự kiện sau commit (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a> &amp; <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>).</span></div>
  <div class="kv"><span class="k">Strangler Fig (Mẫu chuyển dịch cuốn chiếu)</span><span class="v">Chiến lược di cư không dừng hệ thống bằng cách định tuyến dần từng luồng sự kiện mới từ bảng Outbox sang broker mới (vd. BullMQ sang RabbitMQ hoặc Kafka) trong khi adapter cũ vẫn chạy song song, rồi mới gỡ nhánh cũ sau khi kiểm chứng (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>).</span></div>
  <div class="kv"><span class="k">ADR (Hồ sơ quyết định kiến trúc), Revisit Triggers (Ngưỡng xem xét lại) &amp; Biên At-Least-Once</span><span class="v">Ghi rõ lý do chọn broker cùng các <strong>Revisit Triggers</strong> định lượng vào ADR 1 trang. Ở CẢ BỐN hệ thống (BullMQ, RabbitMQ, SQS, Kafka — kể cả Kafka EOS vốn chỉ phủ giao dịch Kafka→Kafka), tác dụng phụ ra ngoài vẫn là <strong>at-least-once</strong> và luôn đòi hỏi consumer idempotent (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>).</span></div>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Dành 30 giây rà nhanh 5 nhóm gạch đầu dòng dưới đây. Ý nào còn lờ mờ thì bấm mở đúng bài để ôn nhanh trước khi bấm giờ:</p>

<h4>1. RabbitMQ: exchange, định tuyến, ack và thử lại trễ</h4>
<ul>
  <li>Lần đúng luật AMQP 0-9-1 của <code>direct</code>, <code>topic</code> (<code>*</code> vs <code>#</code>) và <code>fanout</code>, giải thích được vì sao <code>ch.publish() === true</code> không đảm bảo broker đã lưu tin, và chặn mất tin lạc tuyến bằng Alternate Exchange hoặc <code>mandatory: true</code> + <code>on('return')</code> + <code>createConfirmChannel()</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>).</li>
  <li>Sửa được lỗi ôm việc do <code>prefetch(0)</code> mặc định của <code>amqplib</code>, chặn vòng lặp tin độc của <code>nack(msg, false, true)</code>, dựng retry trễ không chặn bằng Wait-Queue TTL cố định + DLX + đếm <code>x-death</code> (tránh bẫy trộn TTL từng tin gây chặn đầu hàng), và tách TCP Connection gửi/nhận (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>).</li>
</ul>

<h4>2. Hàng đợi trên cloud: Amazon SQS Standard, FIFO và họ hàng</h4>
<ul>
  <li>So sánh rành mạch <code>VisibilityTimeout</code> kiểu kéo của SQS với khoá tự gia hạn của BullMQ, cài được heartbeat <code>ChangeMessageVisibility</code>, nhận ra bẫy <code>ReceiptHandle</code> cũ, tự cài exponential backoff bằng <code>ChangeMessageVisibility</code> (không xoá-gửi-lại), và xử lý lô Lambda bằng <code>ReportBatchItemFailures</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Bài 7.2</a>).</li>
  <li>Tránh tắc đầu hàng (Head-of-Line Blocking) trên SQS FIFO bằng cách tách <code>MessageGroupId</code> theo thực thể (<code>roomId</code>), nêu rõ ranh giới cửa sổ chống trùng 5 phút phía gửi, trần 900 giây của <code>DelaySeconds</code>, bắt buộc ghép hàng FIFO với FIFO DLQ (đặt lại mốc enqueue khi chuyển), và trên hàng Standard phòng bẫy đồng hồ <code>MessageRetentionPeriod</code> không reset của Standard DLQ (<a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Bài 7.2</a>).</li>
</ul>

<h4>3. Apache Kafka: nhật ký chỉ ghi nối, partition và Consumer Group</h4>
<ul>
  <li>Giải thích được vì sao đọc Kafka không xoá bản ghi (nhiều Consumer Group giữ offset riêng + phát lại phần còn trong thời hạn retention từ offset <code>0</code> bằng <code>fromBeginning: true</code> trên <code>kafkajs</code> / <code>auto.offset.reset=earliest</code> trên Java hoặc <code>consumer.seek</code>), vì sao tăng số partition giữa chừng làm gãy ánh xạ <code>Partition Key</code> cũ, và vì sao độ bền phải ghép <code>acks = all</code> (<code>-1</code>) với <code>min.insync.replicas = 2</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>).</li>
  <li>Giải thích được trần song song <code>1 partition &lt;= 1 consumer</code>, vì sao sập trước <code>commitOffsets</code> vẫn gây trùng khi rebalance, và vì sao ngủ trong <code>eachMessage</code> gây chặn đầu hàng lẫn bão rebalance (<code>sessionTimeout</code> 30s + <code>heartbeat()</code> trên <code>kafkajs</code>; <code>max.poll.interval.ms</code> 300s ở client Java/librdkafka) thay vì đẩy sang topic <code>.retry</code> / <code>.dlt</code> + commit <code>offset + 1</code> với <code>autoCommit: false</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>).</li>
</ul>

<h4>4. Chọn công cụ cho dự án và thiết kế Port &amp; Adapter</h4>
<ul>
  <li>Áp dụng được cây quyết định 6 cổng và bảng so sánh 10 tiêu chí qua 5 lựa chọn (PostgreSQL <code>SKIP LOCKED</code>, BullMQ 5, RabbitMQ, Amazon SQS, Apache Kafka), và bảo vệ bằng số đo thật vì sao đồ án sinh viên (SWP391 / LabFlow) cùng web 1 VPS 6 GB RAM thì BullMQ trên Redis sẵn có là đủ (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>).</li>
  <li>Tách biệt tầng nghiệp vụ qua một Port &amp; Adapter hẹp (tránh Leaky Abstraction), viết được ADR 1 trang có Revisit Triggers định lượng, và vạch lộ trình chuyển dịch Strangler Fig qua bảng Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>).</li>
</ul>

<h4>5. Tổng hợp đa broker và các bất biến Lab 7</h4>
<ul>
  <li>Kiểm chứng đồng thời trọn 5 bất biến của Lab 7 và Mốc dự án 7 — định tuyến/prefetch/DLX của RabbitMQ, heartbeat/FIFO/lỗi từng phần của SQS, thứ tự theo key/retry không chặn/replay của Kafka, chấm điểm 6 cổng + đo burst trên BullMQ 5, và tráo adapter BullMQ với SQLite mà không sửa một dòng nghiệp vụ (<a href="/courses/background-jobs/learn?lessonSlug=job-7-5-lab">Bài 7.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy 1 — ba cái bẫy im lặng của RabbitMQ và Amazon SQS (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Bài 7.2</a>):</strong></p>
<ul>
  <li><strong>Tin <code>ch.publish() === true</code> và để nguyên mặc định <code>prefetch(0)</code> + <code>nack(..., true)</code> của <code>amqplib</code>:</strong> <code>publish()</code> chỉ kiểm bộ đệm TCP của Node, <code>prefetch(0)</code> để một worker ôm sạch cả hàng đợi, và <code>requeue: true</code> biến mọi tin JSON hỏng thành vòng lặp quay nóng treo CPU (còn trộn TTL từng tin 60s + 5s trong chung một wait-queue sẽ chặn tin 5s sau đầu hàng 60s).</li>
  <li><strong>Coi <code>VisibilityTimeout</code> của SQS như khoá tự gia hạn của BullMQ, hoặc xoá-rồi-gửi-lại để làm backoff:</strong> SQS không tự gia hạn visibility; xoá rồi gửi lại kèm <code>DelaySeconds</code> làm reset <code>ApproximateReceiveCount</code> về 1 khiến tin độc lọt khỏi DLQ mãi mãi; ném lỗi chung cho lô Lambda SQS sẽ chạy lại sạch các tin đã xong trong lô; và ở hàng Standard, tin chuyển sang Standard DLQ vẫn giữ nguyên mốc vào hàng gốc (đồng hồ retention không đặt lại).</li>
  <li><strong>Gom chung một <code>MessageGroupId</code> trên SQS FIFO, đòi gắn Standard DLQ cho hàng FIFO hoặc xoá bảng dedup ở consumer khi nghe "exactly-once":</strong> một nhóm chung bắt mọi worker xếp hàng nối đuôi (tắc đầu hàng), chống trùng FIFO chỉ kéo dài 5 phút phía gửi, <code>DelaySeconds</code> chặn ở 900 giây (không hẹn được 24h), và DLQ của hàng FIFO bắt buộc phải là FIFO (FIFO DLQ đặt lại mốc enqueue khi chuyển sang).</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Mẫu mã minh hoạ (không chạy ở đây — đã kiểm chứng ở Bài 7.1 &amp; 7.2)</span>
<span class="tok-comment">// 1) RabbitMQ (amqplib): ConfirmChannel + lắng nghe 'return' + prefetch hữu hạn + requeue: false</span>
const pubCh = await pubConn.createConfirmChannel();
pubCh.on('return', (msg) =&gt; {
  <span class="tok-comment">// Nổ TRƯỚC basic.ack khi tin lạc tuyến: ghi log/cảnh báo hoặc đẩy audit (hoặc khai báo Alternate Exchange)</span>
  console.error('unroutable message', msg.fields.routingKey);
});
pubCh.publish('labflow.events', 'booking.created.lab302', payload, { persistent: true, mandatory: true });
await pubCh.waitForConfirms(); <span class="tok-comment">// Lưu ý: vẫn resolve dù 'return' đã nổ — broker vẫn gửi ack sau khi trả tin</span>
await subCh.prefetch(1);
<span class="tok-comment">// Khi gặp lỗi tạm: subCh.nack(msg, false, false) -&gt; DLX -&gt; wait-queue có TTL cố định</span>

<span class="tok-comment">// 2) Amazon SQS Standard (Lambda): ReportBatchItemFailures (không ném lỗi chung cả lô)</span>
const batchItemFailures = [];
for (const record of event.Records) {
  try { await processStandardRecord(record); }
  catch { batchItemFailures.push({ itemIdentifier: record.messageId }); }
}
return { batchItemFailures };</code></pre>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy 2 — ba cái bẫy im lặng của Apache Kafka, chọn công cụ và tầng Adapter (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-5-lab">Bài 7.5</a>):</strong></p>
<ul>
  <li><strong>Dùng Kafka như BullMQ (ngủ trong <code>eachMessage</code>, mở pod vượt số partition, hoặc tăng partition giữa chừng):</strong> pod thừa vượt số partition ngồi <code>IDLE</code>, ngủ trong consumer chặn đứng cả partition và kích bão rebalance, nhân đôi partition giữa chừng phá vỡ ánh xạ <code>hash(key) % N</code> cũ, còn hạ <code>acks = 1</code> làm vô hiệu <code>min.insync.replicas = 2</code>.</li>
  <li><strong>Phát triển hướng CV (RDD) &amp; Rò rỉ trừu tượng (Leaky Abstraction):</strong> nhồi Kafka lên VPS 6 GB RAM vừa tốn RAM/đĩa vừa mở rộng bề mặt tấn công (cổng <code>9092</code> PLAINTEXT, <code>15672</code>/<code>6379</code> hở), còn "adapter siêu vạn năng" phơi bày exchange RabbitMQ, handle SQS và offset Kafka lại trói chặt nghiệp vụ vào từng broker.</li>
  <li><strong>Xoá lớp chống trùng ở consumer khi chuyển sang SQS FIFO hoặc Kafka EOS:</strong> Kafka EOS chỉ phủ giao dịch nội bộ Kafka→Kafka, còn chống trùng SQS FIFO chỉ bảo vệ lệnh gửi trùng phía producer trong 5 phút — không hệ nào thu hồi được email SMTP hay HTTP <code>200</code> cổng thanh toán đã gửi khi worker sập.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Mẫu mã minh hoạ (đã kiểm chứng ở Bài 7.3, 7.4 &amp; Lab 7.5)</span>
<span class="tok-comment">// 1) Kafka (kafkajs): autoCommit: false + đẩy lỗi không chặn sang .retry / .dlt + commitOffsets tay (offset + 1)</span>
await consumer.run({
  autoCommit: false,
  eachMessage: async ({ topic, partition, message, heartbeat }) =&gt; {
    try {
      await handleBookingEvent(message);
      await heartbeat();
    } catch (err) {
      const targetTopic = err.isPoison ? 'labflow.booking.events.dlt' : 'labflow.booking.events.retry';
      await producer.send({ topic: targetTopic, messages: [{ key: message.key, value: message.value }] });
    }
    await consumer.commitOffsets([{ topic, partition, offset: (BigInt(message.offset) + 1n).toString() }]);
  },
});

<span class="tok-comment">// 2) Port nghiệp vụ hẹp (tráo mượt giữa BullMQ, SQLite Outbox, RabbitMQ hoặc SQS)</span>
<span class="tok-comment">// interface NotificationPort { enqueueConfirm(dto); scheduleReminder(dto); cancelReminder(bookingId); }</span></code></pre>

<h3>Tóm lược mạch Chương 7</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 7.1</span><span class="lz-t">Định tuyến &amp; ack RabbitMQ</span><span class="lz-d">Nắm chắc exchange AMQP 0-9-1 (<code>*</code>/<code>#</code>, AE, <code>mandatory</code>), Publisher Confirms, <code>prefetch</code> hữu hạn và retry trễ Wait-Queue TTL + DLX đa ngôn ngữ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 7.2</span><span class="lz-t">Hàng đợi cloud (SQS &amp; họ hàng)</span><span class="lz-d">Làm chủ heartbeat <code>VisibilityTimeout</code>, xử lý <code>ReceiptHandle</code> cũ, <code>ReportBatchItemFailures</code>, tách <code>MessageGroupId</code> FIFO và giới hạn 900s / retention DLQ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 7.3</span><span class="lz-t">Sổ nhật ký Kafka</span><span class="lz-d">Dùng nhật ký bất biến chia partition cho replay đa nhóm và dòng sự kiện lớn, tuân thủ <code>1 partition &lt;= 1 consumer</code>, <code>acks=all</code> và topic <code>.retry</code>/<code>.dlt</code> không chặn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · 7.4</span><span class="lz-t">Chọn đúng &amp; tách lớp gọn</span><span class="lz-d">Đi qua cây quyết định 6 cổng (đồ án SV / 1 VPS thì BullMQ là dư tải), chốt ADR kèm Revisit Triggers và giấu broker sau một Port &amp; Adapter hẹp.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · 7.5</span><span class="lz-t">Chứng minh đủ 5 bất biến</span><span class="lz-d">Vượt qua 5 bài kiểm DormCourier và hoàn tất Mốc dự án 7 với ADR-004, 2 adapter BullMQ/SQLite thay thế được và số đo burst Redis thật.</span></div>
</div>

<h4>Bản đồ kiến trúc &amp; biên giao nhận của bốn hệ thống</h4>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">BullMQ 5 trên Redis — Lựa chọn mặc định tốt nhất cho Node.js &amp; dự án 1 VPS</div><div class="lz-nsub">Khoá tự gia hạn, <code>delay</code> 24h huỷ được theo ID, ưu tiên, rate limit và <code>FlowProducer</code>; ghép với <code>maxmemory-policy noeviction</code> + AOF + Postgres Outbox; vẫn là <strong>at-least-once</strong> khi job bị stalled hết khoá.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">RabbitMQ (AMQP 0-9-1) — Định tuyến linh hoạt &amp; hàng đợi đa ngôn ngữ</div><div class="lz-nsub">Giao tiếp chuẩn AMQP giữa Node.js, Spring Boot/Java, Go và Python với direct/topic/fanout exchange cùng Quorum Queues; cần <code>prefetch</code> hữu hạn, Publisher Confirms, tách TCP Connection gửi/nhận và chống trùng <strong>at-least-once</strong> ở consumer.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Amazon SQS (Standard &amp; FIFO) — Hàng đợi cloud zero-ops &amp; đường ống AWS Lambda</div><div class="lz-nsub">Hàng đợi HTTPS serverless tích hợp thẳng Lambda (<code>ReportBatchItemFailures</code>) và SNS fan-out; cần tự chạy heartbeat visibility, backoff bằng <code>ChangeMessageVisibility</code>, tách nhóm FIFO theo thực thể và chống trùng <strong>at-least-once</strong> sau cửa sổ 5 phút.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Apache Kafka (KRaft) — Xương sống nhật ký sự kiện bền vững &amp; phát lại đa nhóm</div><div class="lz-nsub">Nhật ký bất biến chia partition trên đĩa lưu nhiều ngày cho nhiều Consumer Group đọc và replay độc lập; ở quy mô lớn hay ghép <code>Outbox -&gt; Kafka -&gt; BullMQ/SQS</code>, giữ <code>acks=all</code> + <code>.retry</code>/<code>.dlt</code> và vẫn giữ chống trùng <strong>at-least-once</strong> ở biên tác dụng phụ ngoài.</div></div></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<div class="note-ct">
<p><strong>Chính các ràng buộc vận hành thực tế — RAM, ổ đĩa, ranh giới bảo mật và cảnh báo — mới quyết định việc chọn broker chứ không phải con số TPS trên giấy:</strong></p>
<ul>
  <li><strong>Kỷ luật tài nguyên &amp; vùng nổ (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>):</strong> Trên <code>cuongthai.com</code>, Next.js + Express + PostgreSQL + Redis cùng chia nhau một VPS 6 GB RAM sau Cloudflare (cắt request sau ~100–125 giây với lỗi <code>524</code>), từng gặp OOM <code>Exited (137)</code> và cạn đĩa tụt còn <code>1,8 GB</code> (<code>18/08/2026</code>). Nhồi thêm một cụm RabbitMQ hay Kafka không cần thiết lên VPS đó chỉ làm tăng rủi ro hết RAM/đĩa và mở rộng bề mặt tấn công (cổng <code>9092</code> PLAINTEXT, <code>15672</code>/<code>6379</code> hở) mà không mang lại giá trị cho người dùng — giữ BullMQ trên Redis sẵn có kèm ADR và Revisit Triggers định lượng mới là quyết định trưởng thành.</li>
  <li><strong>Cô lập môi trường &amp; cảnh báo lỗi im lặng (<a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Bài 7.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>):</strong> Sự cố ngày <code>10/10/2026</code> của <code>cuongthai.com</code> (máy dev trỏ nhầm khoá production đổ 98 tệp rác lên R2 và gửi email báo cáo thật tới địa chỉ giả) nhắc ta luôn tách môi trường bằng <code>vhost</code> riêng trên RabbitMQ, IAM/queue riêng trên AWS hoặc ACL/cluster riêng trên Kafka. Và bài học từ sự cố GitLab.com ngày <code>31/01/2017</code> (postmortem <code>10/02/2017</code>): không bao giờ để DLQ, hàng đợi Alternate Exchange, chỉ số <code>ApproximateAgeOfOldestMessage</code> của SQS hay <code>.dlt</code> / <code>URP &gt; 0</code> của Kafka (Under-Replicated Partitions — số partition có replica bị tụt hậu so với leader) chạy mà thiếu cảnh báo đã kiểm chứng.</li>
  <li><strong>Chống trùng sống lâu hơn mọi cuộc di cư broker (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-7-5-lab">Bài 7.5</a>):</strong> Đúng như sự cố phát hành app desktop ngày <code>19–20/08/2026</code> của <code>cuongthai.com</code> (11 lần nhảy số phiên bản trong 4,5 giờ) chứng minh hàng đợi đơn thuần không ngăn chạy trùng, nguyên lý idempotency của Stripe Engineering (2017) giữ nguyên hiệu lực dù adapter phía dưới là BullMQ, RabbitMQ, Amazon SQS hay Apache Kafka.</li>
  <li><strong>Đối chiếu nhanh với các bài đã xuất bản trên web:</strong> xem thêm <a href="/courses/spring-boot/learn?lessonSlug=sb-14-5-rabbitmq">Spring Boot 14.5 (RabbitMQ)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-1-sqs">AWS 9.1 (SQS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-2-sns">AWS 9.2 (SNS)</a>, <a href="/courses/cloud-aws/learn?lessonSlug=aws-9-3-eventbridge">AWS 9.3 (EventBridge)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2</a> / <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">8.3</a> / <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">8.5</a>, và <a href="/courses/du-an-mot-minh-5-vai/learn?lessonSlug=dm5-5-1-chon-kien-truc">Dự án 1 mình 5 vai 5.1 (ADR)</a>.</li>
</ul>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Bốn câu hỏi phỏng vấn backend phân theo cấp độ bám sát Chương 7 — luyện trả lời gọn, chắc và luôn nêu rõ đánh đổi:</p>
<ul>
  <li><strong>Thực tập / Fresher — "Vì sao đồ án LabFlow của em chọn BullMQ trên Redis mà không dùng Kafka hay RabbitMQ?"</strong> — Vì hệ thống viết bằng Node.js + PostgreSQL + Redis trên một VPS 6 GB RAM, còn nhu cầu chính là nhắc lịch trễ 24 giờ huỷ được theo ID, ưu tiên VIP và rate-limit email. BullMQ gánh dư đỉnh tải của đồ án mà không tốn thêm RAM/công vận hành broker mới, trong khi Kafka không hỗ trợ sẵn huỷ job trễ lẻ. Nhóm vẫn bọc BullMQ sau một <code>NotificationPort</code> hẹp và viết ADR kèm Revisit Triggers (vd. khi thêm service Java/Go hoặc cần replay nhiều ngày cho từ 3 nhóm consumer trở lên).</li>
  <li><strong>Junior (1–2 năm) — "Dùng <code>amqplib</code> trong Node.js, vì sao một worker ôm hết tin còn worker kia ngồi không, và vì sao một tin JSON hỏng làm CPU vọt 100%?"</strong> — Vì <code>amqplib</code> mặc định <code>channel.prefetch(0)</code> (không giới hạn) nên Worker-A hút hết tin chờ, còn gọi <code>ch.nack(msg, false, true)</code> đẩy tin độc quay lại hàng đợi tức thì tạo vòng lặp vô tận. Sửa bằng <code>channel.prefetch(N)</code> hữu hạn, tách riêng TCP Connection gửi/nhận, và dùng <code>nack(msg, false, false)</code> đi qua Wait-Queue TTL cố định + DLX kèm đếm <code>x-death</code> để đẩy tin hết lượt sang DLQ.</li>
  <li><strong>Mid-level (2–3 năm) — "So sánh Lock của BullMQ, VisibilityTimeout của SQS và Offset trong Consumer Group của Kafka khi worker chạy quá lâu hoặc sập giữa chừng."</strong> — BullMQ tự gia hạn khoá Redis mỗi <code>lockDuration / 2</code> (chỉ stalled nếu tiến trình chết hoặc event loop đơ). SQS không tự gia hạn <code>VisibilityTimeout</code> nên job chạy lâu phải tự gọi heartbeat <code>ChangeMessageVisibility</code>, và <code>ReceiptHandle</code> cũ không xoá an toàn bản đã giao lại. Kafka chỉ giữ một con trỏ offset cho mỗi cặp (group, partition) nên ngủ trong <code>eachMessage</code> gây tắc đầu hàng và bão rebalance (<code>sessionTimeout</code> 30s + <code>heartbeat()</code> trên <code>kafkajs</code>; <code>max.poll.interval.ms</code> 300s ở client Java/librdkafka) — phải đẩy lỗi sang topic <code>.retry</code>/<code>.dlt</code> rồi commit <code>offset + 1</code> với <code>autoCommit: false</code>. Ở cả ba hệ, sập ngay sau tác dụng phụ ngoài đều gây chạy trùng.</li>
  <li><strong>Senior (3+ năm) — "Nếu nâng cấp từ BullMQ lên SQS FIFO hoặc Kafka EOS (Exactly-Once Semantics), ta có xoá được bảng SQL <code>processed_events</code> và <code>Idempotency-Key</code> của Stripe không?"</strong> — Tuyệt đối không. Chống trùng của SQS FIFO chỉ bảo vệ lệnh <code>SendMessage</code> phía gửi trong 5 phút — consumer sập hay hết visibility timeout vẫn giao lại <em>at-least-once</em>. Kafka EOS chỉ làm nguyên tử giao dịch nội bộ Kafka-topic → Kafka-topic chứ không hoàn tác được email SMTP hay HTTP <code>200</code> cổng thanh toán đã đi ra ngoài. Hiệu ứng đúng-một-lần đầu cuối luôn là <code>giao at-least-once + consumer idempotent bền vững</code>.</li>
</ul>

<p>Khi đã đạt ít nhất 7/8 và đọc kỹ giải thích ở mọi câu khiến bạn phân vân, hãy bước sang Chương 8 bắt đầu từ Bài 8.1 — Giám sát: độ dài hàng đợi, độ trễ, lỗi để đưa hàng đợi và worker BullMQ vào vận hành production an toàn.</p>

<a class="link-card" href="https://www.rabbitmq.com/docs" target="_blank" rel="noopener">
  <span class="lc-ico">🐇</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức RabbitMQ</span><span class="lc-sub">Tài liệu chuẩn về exchange AMQP 0-9-1, binding, Alternate Exchange, Publisher Confirms, prefetch, Quorum Queues, Dead Letter Exchange và kiểm soát luồng bộ nhớ.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS Developer Guide (Tài liệu AWS chính thức)</span><span class="lc-sub">Hướng dẫn chính thức về VisibilityTimeout, quy tắc ReceiptHandle, Standard vs FIFO MessageGroupId &amp; cửa sổ chống trùng 5 phút, retention DLQ và Lambda ReportBatchItemFailures.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Tài liệu gốc về sổ nhật ký chia partition, kiến trúc KRaft, Consumer Groups, commit offset, acks=all + min.insync.replicas và ranh giới giao dịch EOS.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tài liệu tham khảo cho BullMQ 5 về Queue, tự gia hạn khoá Worker, job trễ huỷ được theo ID, ưu tiên, giới hạn tần suất, deduplication và khuyến cáo noeviction cho Redis.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering (2017) — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Bài viết kỹ thuật chính thức về thiết kế Idempotency-Key — lớp bảo vệ bắt buộc dù bạn dùng BullMQ, RabbitMQ, Amazon SQS hay Apache Kafka.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chính thức lý giải vì sao DLQ, Alternate Exchange, cảnh báo tuổi tin SQS và Kafka DLT luôn phải nối tới kênh cảnh báo đã kiểm chứng.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In LabFlow's Node.js publisher (amqplib), events go to topic exchange 'labflow.events' where q-email binds 'booking.created.*' and q-booking-all binds 'booking.#', with NO Alternate Exchange configured. The developer publishes 'booking.created.urgent.lab405' and 'billing.invoice.paid' using a normal channel with mandatory: false, and returns HTTP 201 whenever ch.publish() returns true. What actually happens and how do you prevent silent message loss?|||Trong producer Node.js (amqplib) của LabFlow, sự kiện gửi vào topic exchange 'labflow.events' nơi q-email gắn 'booking.created.*' và q-booking-all gắn 'booking.#', KHÔNG khai báo Alternate Exchange. Lập trình viên gửi 'booking.created.urgent.lab405' và 'billing.invoice.paid' trên channel thường với mandatory: false, rồi trả HTTP 201 hễ ch.publish() trả true. Chuyện gì thật sự xảy ra và sửa thế nào để không mất tin âm thầm?",
            "options": [
              "Both q-email and q-booking-all receive 'booking.created.urgent.lab405' because '*' matches multiple dot-separated words, while ch.publish()===true confirms RabbitMQ wrote 'billing.invoice.paid' durably to disk without Publisher Confirms.|||Cả q-email lẫn q-booking-all đều nhận 'booking.created.urgent.lab405' vì '*' khớp nhiều từ cách bởi dấu chấm, còn ch.publish()===true chứng minh RabbitMQ đã ghi bền 'billing.invoice.paid' xuống đĩa mà không cần Publisher Confirms.",
              "Only q-booking-all gets 'booking.created.urgent.lab405' ('*' matches 1 word), 'billing.invoice.paid' is dropped silently, and publish()===true only checks Node's TCP buffer; use ConfirmChannel, durable+persistent, and Alternate Exchange/mandatory.|||Chỉ q-booking-all nhận 'booking.created.urgent.lab405' ('*' khớp 1 từ), 'billing.invoice.paid' bị vứt âm thầm, còn publish()===true chỉ kiểm đệm TCP của Node; dùng ConfirmChannel, durable+persistent và Alternate Exchange/mandatory.",
              "RabbitMQ automatically creates a temporary queue for 'billing.invoice.paid' whenever no binding matches, and setting mandatory: false tells the broker to retry routing for 30 minutes before emitting a basic.return event back to Node.js.|||RabbitMQ tự tạo một hàng đợi tạm cho 'billing.invoice.paid' mỗi khi không khớp binding nào, và đặt mandatory: false bảo broker tự thử định tuyến lại suốt 30 phút trước khi phát sự kiện basic.return trả về cho Node.js.",
              "Neither queue receives 'booking.created.urgent.lab405' because '#' only matches zero trailing words, and calling ch.assertExchange({ durable: true }) alone makes every published message survive a broker restart without setting persistent: true.|||Không hàng đợi nào nhận 'booking.created.urgent.lab405' vì '#' chỉ khớp không từ phía sau, và chỉ cần ch.assertExchange({ durable: true }) là mọi tin gửi vào đều sống sót qua lần khởi động lại broker mà không cần cờ persistent: true."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. Every AMQP 0-9-1 topic rule and publish confirmation has an exact contract. As verified in Lesson 7.1 (Demo 1 & Section 3): (1) In a topic exchange, '*' matches EXACTLY ONE dot-separated word and '#' matches ZERO OR MORE words — so 'booking.created.urgent.lab405' has TWO words after 'booking.created.' ('urgent' and 'lab405'), meaning it misses q-email ('booking.created.*') and only matches q-booking-all ('booking.#'); (2) With mandatory: false and no Alternate Exchange (AE), an unroutable key like 'billing.invoice.paid' is silently discarded by RabbitMQ with ZERO error thrown; (3) In amqplib, ch.publish() returning true ONLY means Node.js's local TCP write buffer is not back-pressured yet (false means wait for 'drain') — it says NOTHING about whether RabbitMQ received, routed, or persisted the frame! To prevent silent drops: declare an Alternate Exchange (e.g. 'labflow.unroutable' fanout -> audit queue) or pass mandatory: true + attach pubCh.on('return', ...) (remembering that waitForConfirms() STILL resolves after 'return' fires because the broker sends basic.ack after returning), use createConfirmChannel() + await ch.waitForConfirms(), and combine durable queues/exchanges with persistent: true (delivery mode 2). The most tempting wrong option is A: engineers routinely confuse '*' with regex '.*' and assume ch.publish() === true means broker acknowledgment.|||B đúng. Mọi quy tắc định tuyến topic và xác nhận gửi tin của AMQP 0-9-1 đều có ranh giới rất rõ. Theo kiểm chứng ở Bài 7.1 (Demo 1 & Mục 3): (1) Trong topic exchange, '*' chỉ khớp ĐÚNG MỘT từ cách bởi dấu chấm còn '#' khớp KHÔNG HOẶC NHIỀU từ — nên 'booking.created.urgent.lab405' có tới HAI từ sau 'booking.created.' ('urgent' và 'lab405'), vì vậy trượt q-email ('booking.created.*') và chỉ khớp q-booking-all ('booking.#'); (2) Khi mandatory: false và không có Alternate Exchange (AE), tin không khớp tuyến như 'billing.invoice.paid' bị RabbitMQ vứt bỏ âm thầm mà KHÔNG ném lỗi; (3) Trong amqplib, ch.publish() trả true CHỈ nói rằng bộ đệm ghi TCP phía Node.js chưa bị đầy (trả false thì phải chờ sự kiện 'drain') — hoàn toàn không chứng minh RabbitMQ đã nhận, định tuyến hay ghi đĩa! Để tránh mất tin âm thầm: gắn Alternate Exchange (vd. 'labflow.unroutable' kiểu fanout -> hàng kiểm toán) hoặc bật mandatory: true + gắn handler pubCh.on('return', ...) (lưu ý waitForConfirms() VẪN resolve sau khi 'return' nổ vì broker vẫn gửi basic.ack sau khi trả tin), dùng createConfirmChannel() + await ch.waitForConfirms(), và kết hợp hàng/exchange durable với persistent: true (delivery mode 2). Phương án hấp dẫn nhất là A: lập trình viên rất hay nhầm '*' với regex '.*' và tưởng ch.publish() === true nghĩa là broker đã xác nhận."
          },
          {
            "question": "Two Node.js amqplib workers consume from q-email with no channel.prefetch() call. When 8 messages arrive, Worker-A grabs all 8 while Worker-B processes 0. Next, a malformed JSON message hits catch and calls ch.nack(msg, false, true), locking CPU in an endless redelivery loop. A teammate suggests fixing delayed retries by sending messages with DIFFERENT per-message expiration values (60s then 5s) into one shared wait-queue. What is wrong in all three parts, and what is the production fix?|||Hai worker Node.js dùng amqplib đọc từ q-email mà không gọi channel.prefetch(). Khi 8 tin tới, Worker-A ôm cả 8 còn Worker-B xử lý 0. Tiếp đó, một tin JSON hỏng rơi vào catch và gọi ch.nack(msg, false, true), làm CPU quay vòng vô tận. Một đồng đội gợi ý sửa retry trễ bằng cách đẩy các tin có expiration từng tin KHÁC NHAU (60s rồi 5s) vào chung một wait-queue. Điều gì sai ở cả ba chỗ và cách sửa chuẩn production là gì?",
            "options": [
              "Set noAck: true so RabbitMQ balances messages evenly across workers without prefetch, keep ch.nack(msg, false, true) for poison pills, and put mixed per-message TTLs in one wait-queue since RabbitMQ scans the whole queue to expire 5s messages first.|||Đặt noAck: true để RabbitMQ chia đều tin giữa các worker không cần prefetch, giữ ch.nack(msg, false, true) cho tin độc, và trộn TTL từng tin trong một wait-queue vì RabbitMQ tự quét cả hàng để đẩy tin 5s ra trước.",
              "amqplib defaults to prefetch(1), so Worker-B got 0 only because Worker-A finished faster; raise consumer_timeout above 30 minutes and keep requeue: true so RabbitMQ automatically injects exponential backoff between redeliveries on the same queue.|||amqplib mặc định prefetch(1), nên Worker-B nhận 0 chỉ vì Worker-A chạy nhanh hơn; hãy tăng consumer_timeout quá 30 phút và giữ requeue: true để RabbitMQ tự thêm exponential backoff giữa các lần giao lại ngay trên hàng chính.",
              "Calling ch.nack(msg, true, false) breaks the poison loop with zero side effects because allUpTo: true only rejects that single malformed message, and sharing one TCP Connection for both publishing and consuming avoids memory-alarm deadlocks.|||Gọi ch.nack(msg, true, false) ngắt vòng lặp tin độc không tác dụng phụ vì allUpTo: true chỉ từ chối đúng một tin hỏng đó, và dùng chung một kết nối TCP cho cả gửi lẫn nhận giúp tránh tắc nghẽn khi chạm cảnh báo bộ nhớ.",
              "Default prefetch(0) lets Worker-A hoard jobs, requeue: true spins poison pills hot, and mixed per-message TTL blocks at queue head; set prefetch(N), nack(false,false) -> fixed-TTL Wait-Queue + DLX/x-death -> DLQ, and split pub/sub TCP Connections.|||Mặc định prefetch(0) làm Worker-A ôm việc, requeue: true quay nóng tin độc, và trộn TTL từng tin gây nghẽn đầu hàng; cần prefetch(N), nack(false,false) -> Wait-Queue TTL cố định + DLX/x-death -> DLQ, và tách TCP Connection gửi/nhận."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. Each of these three mistakes is a classic Node.js RabbitMQ outage trigger. As proven in Lesson 7.1 (Demo 2 & Sections 4, 7): (1) amqplib defaults to channel.prefetch(0) (unlimited) — RabbitMQ dumps all 8 queued messages into Worker-A's buffer immediately (489 ms total, Worker-A=8, Worker-B=0 in Demo 2A), risking OOM on heavy bursts; setting channel.prefetch(1) (or a bounded N) split load evenly (245 ms, 4/4); (2) Calling ch.nack(msg, false, true) puts a malformed poison message right back into the queue with zero delay, spinning CPU in an infinite hot loop (5 consecutive tight loops in Demo 2C) — always reject with requeue: false (and allUpTo: false, since allUpTo: true rejects EVERY earlier unacked message on the channel!) to trigger the queue's DLX; (3) RabbitMQ ONLY checks expiration at the HEAD of a queue, so placing a 60s message ahead of a 5s message in one wait-queue causes Head-of-Line Blocking (the 5s message waits 60s!) — use dedicated Wait-Queues with fixed queue-level x-message-ttl + x-dead-letter-exchange and inspect x-death counts to route exhausted messages to a final DLQ (Demo 2D); also separate publish and consume TCP Connections so vm_memory_high_watermark flow control on a publisher cannot freeze consumer acks. The most tempting wrong option is A: noAck: true switches to at-most-once (dropping in-flight jobs if a worker crashes), and RabbitMQ never scans behind the queue head for per-message TTL.|||D đúng. Cả ba sai lầm này đều là nguyên nhân kinh điển gây sự cố RabbitMQ ở dự án Node.js. Theo thực nghiệm Bài 7.1 (Demo 2 & Mục 4, 7): (1) amqplib mặc định channel.prefetch(0) (không giới hạn) — RabbitMQ đổ ngay toàn bộ 8 tin sang bộ đệm Worker-A (tổng 489 ms, Worker-A=8, Worker-B=0 ở Demo 2A), rất dễ OOM khi tải dồn; đặt channel.prefetch(1) (hoặc N hữu hạn) chia đều ngay (245 ms, 4/4); (2) Gọi ch.nack(msg, false, true) đẩy tin JSON độc quay lại hàng đợi tức thì không độ trễ, tạo vòng lặp quay nóng treo CPU (5 vòng liền ở Demo 2C) — luôn từ chối bằng requeue: false (và allUpTo: false, vì allUpTo: true từ chối luôn MỌI tin chưa ack trước đó trên channel!) để kích hoạt DLX; (3) RabbitMQ CHỈ kiểm tra hết hạn ở ĐẦU hàng đợi, nên nhét tin 60s đứng trước tin 5s trong cùng wait-queue gây Head-of-Line Blocking (tin 5s bị kẹt chờ đủ 60s!) — hãy tách các Wait-Queue có x-message-ttl cố định cấp hàng + x-dead-letter-exchange và đếm x-death để chuyển tin hết lượt sang DLQ cuối (Demo 2D); đồng thời tách riêng TCP Connection gửi và nhận để cơ chế chặn producer khi chạm vm_memory_high_watermark không làm đóng băng lệnh ack của consumer. Phương án hấp dẫn nhất là A: bật noAck: true biến hệ thống thành at-most-once (sập worker là mất việc), và RabbitMQ không quét giữa hàng để đẩy tin TTL ngắn ra trước."
          },
          {
            "question": "A Node.js worker polls Amazon SQS Standard (VisibilityTimeout = 30s, maxReceiveCount = 3). A photo-resize job takes 50s without calling ChangeMessageVisibility, so Worker-2 picks up the same message at 30s; when Worker-1 finishes at 50s, it calls DeleteMessage with its original ReceiptHandle. Meanwhile, a Lambda function consuming batches of 3 SQS Standard messages throws an exception whenever item 2 fails even though items 1 and 3 succeeded. What happens and how do you fix both?|||Một worker Node.js đọc từ Amazon SQS Standard (VisibilityTimeout = 30s, maxReceiveCount = 3). Một job xử lý ảnh chạy 50s mà không gọi ChangeMessageVisibility, nên Worker-2 bốc trùng đúng tin đó ở giây 30; khi Worker-1 xong ở giây 50, nó gọi DeleteMessage với ReceiptHandle ban đầu. Cùng lúc, một hàm Lambda đọc lô 3 tin SQS Standard ném ngoại lệ mỗi khi tin thứ 2 lỗi dù tin 1 và 3 đã xong. Chuyện gì xảy ra và sửa cả hai thế nào?",
            "options": [
              "Both workers run the photo (SQS does not auto-renew locks), Worker-1's stale DeleteMessage can succeed without deleting Worker-2's delivery, and throwing replays items 1 & 3; use ChangeMessageVisibility heartbeat/backoff + ReportBatchItemFailures.|||Cả hai worker cùng xử lý ảnh (SQS không tự gia hạn khoá), DeleteMessage bằng handle cũ có thể trả thành công mà không xoá bản của Worker-2, và ném lỗi làm chạy lại tin 1 & 3; dùng heartbeat/backoff ChangeMessageVisibility + ReportBatchItemFailures.",
              "SQS automatically renews VisibilityTimeout every 15s like BullMQ's lockRenewTime so Worker-2 never gets a duplicate; you only need to lower VisibilityTimeout to 5s on the Lambda queue so items 1 & 3 are never replayed when item 2 throws.|||SQS tự gia hạn VisibilityTimeout mỗi 15s giống lockRenewTime của BullMQ nên Worker-2 không bao giờ nhận trùng; chỉ cần hạ VisibilityTimeout xuống 5s cho hàng đợi Lambda là tin 1 & 3 không bị chạy lại khi tin 2 ném lỗi.",
              "Worker-1's stale ReceiptHandle cleanly deletes Worker-2's active message without race conditions, and for transient failures on item 2 you should call DeleteMessage + SendMessage with DelaySeconds so ApproximateReceiveCount still triggers the DLQ.|||ReceiptHandle cũ của Worker-1 xoá gọn bản đang chạy của Worker-2 không gây đua tranh, và khi tin 2 lỗi tạm thời hãy gọi DeleteMessage + SendMessage kèm DelaySeconds để ApproximateReceiveCount vẫn kích hoạt DLQ bình thường.",
              "Amazon SQS includes built-in exponential backoff on Standard queues and automatically skips already-succeeded items inside a Lambda batch whenever your handler throws an Error, so neither a heartbeat nor batchItemFailures is needed.|||Amazon SQS có sẵn exponential backoff trên hàng Standard và tự động bỏ qua các tin đã thành công trong lô Lambda mỗi khi handler ném Error, nên không cần viết vòng heartbeat hay báo cáo batchItemFailures."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. Unlike BullMQ (where Worker auto-renews its Redis lock every lockDuration / 2 — measured PTTL=261ms at 180ms and 212ms at 380ms on lockDuration=300ms in Lesson 7.2 Demo 3), Amazon SQS is a stateless pull-based HTTP service: it NEVER auto-extends VisibilityTimeout. As proven in Lesson 7.2 (Demo 1A/B/C/D & Section 4): (1) Without a periodic ChangeMessageVisibility heartbeat, Worker-2 receives a duplicate as soon as 30s elapses, and Worker-1's stale ReceiptHandle fails ChangeMessageVisibility (ReceiptHandleIsInvalid / MessageNotInflight) while on SQS Standard DeleteMessage with a stale handle can still return HTTP 200 without deleting the latest in-flight delivery — so you MUST run a bounded heartbeat (plus keep consumers idempotent in case the Node.js event loop stalls); (2) Throwing an exception from a Lambda SQS batch marks the ENTIRE batch failed, replaying already-succeeded items 1 & 3! Enable ReportBatchItemFailures and return { batchItemFailures: [{ itemIdentifier: failedMsgId }] } (for Standard queues; note that FIFO Lambda handlers must stop at the first failure and return that item plus all remaining records in the group); (3) To add exponential backoff without breaking RedrivePolicy, call ChangeMessageVisibility on the current message instead of deleting and re-sending (re-sending creates a brand-new message and resets ApproximateReceiveCount to 1, bypassing the DLQ forever!). The most tempting wrong option is C: re-sending with DelaySeconds looks convenient but silently destroys ApproximateReceiveCount and breaks DLQ protection.|||A đúng. Khác với BullMQ (nơi Worker tự gia hạn khoá Redis sau mỗi lockDuration / 2 — đo thật PTTL=261ms ở 180ms và 212ms ở 380ms trên lockDuration=300ms trong Demo 3 Bài 7.2), Amazon SQS là dịch vụ kéo tin qua HTTPS phi trạng thái: nó KHÔNG BAO GIỜ tự kéo dài VisibilityTimeout. Theo thực nghiệm Bài 7.2 (Demo 1A/B/C/D & Mục 4): (1) Thiếu vòng heartbeat gọi ChangeMessageVisibility định kỳ, Worker-2 sẽ bốc trùng ngay khi quá 30s, còn ReceiptHandle cũ của Worker-1 gọi ChangeMessageVisibility sẽ báo lỗi (ReceiptHandleIsInvalid / MessageNotInflight), trong khi trên SQS Standard gọi DeleteMessage với handle cũ có thể vẫn trả thành công mà không xoá bản đang chạy mới nhất — nên BẮT BUỘC phải có heartbeat có trần (và vẫn giữ consumer idempotent phòng khi event loop Node.js bị đơ); (2) Ném lỗi ra khỏi hàm Lambda đọc lô SQS sẽ đánh trượt CẢ LÔ, làm chạy lại cả tin 1 và 3 đã thành công! Hãy bật ReportBatchItemFailures và trả về { batchItemFailures: [{ itemIdentifier: failedMsgId }] } (với Standard; lưu ý trên FIFO phải dừng ngay ở lỗi đầu tiên và trả tin đó cùng mọi tin đứng sau cùng nhóm); (3) Để tự cài exponential backoff mà không phá RedrivePolicy, hãy gọi ChangeMessageVisibility ngay trên tin hiện tại chứ TUYỆT ĐỐI không xoá rồi gửi lại (gửi lại tạo tin mới làm reset ApproximateReceiveCount về 1, vô hiệu hoá DLQ mãi mãi!). Phương án hấp dẫn nhất là C: xoá rồi gửi lại kèm DelaySeconds nghe có vẻ tiện nhưng phá hỏng ApproximateReceiveCount và làm tin độc không bao giờ vào được DLQ."
          },
          {
            "question": "A team moves LabFlow notifications to an Amazon SQS FIFO queue. They set MessageGroupId: 'global-lab' for every room, delete their PostgreSQL processed_events dedup table because 'SQS FIFO guarantees exactly-once processing', try to schedule 24-hour reminders with DelaySeconds: 86400, and try to attach a Standard DLQ to this FIFO queue. What breaks?|||Một đội chuyển thông báo LabFlow sang hàng đợi Amazon SQS FIFO. Họ đặt chung MessageGroupId: 'global-lab' cho mọi phòng, xoá bảng chống trùng processed_events trong PostgreSQL vì 'SQS FIFO đảm bảo xử lý đúng một lần', thử hẹn nhắc lịch 24 giờ bằng DelaySeconds: 86400, và định gắn một Standard DLQ làm hàng đợi tin chết cho hàng FIFO này. Những gì sẽ hỏng?",
            "options": [
              "Only DelaySeconds: 86400 fails (limit is 900s); putting all rooms in one global MessageGroupId gives maximum worker parallelism across the queue, FIFO deduplication prevents duplicate emails permanently across days, and any FIFO queue can redrive into a Standard DLQ.|||Chỉ DelaySeconds: 86400 bị lỗi (trần 900s); gom mọi phòng vào một MessageGroupId chung cho độ song song tối đa trên mọi worker, chống trùng FIFO ngăn gửi trùng email vĩnh viễn qua nhiều ngày, và mọi hàng FIFO đều chuyển tin chết sang Standard DLQ được.",
              "SQS FIFO natively supports DelaySeconds up to 14 days for long reminders, and AWS allows mixing a FIFO source queue with a Standard DLQ whenever RedrivePolicy is enabled, so only dropping processed_events carries any risk.|||SQS FIFO hỗ trợ sẵn DelaySeconds tới 14 ngày cho nhắc lịch dài, và AWS cho phép ghép hàng nguồn FIFO với Standard DLQ hễ bật RedrivePolicy, nên chỉ mỗi việc xoá bảng processed_events là có rủi ro.",
              "One global MessageGroupId causes Head-of-Line Blocking across rooms, FIFO dedup only covers a 5-min producer window (consumer stays at-least-once), DelaySeconds caps at 900s, and a FIFO queue's DLQ must also be FIFO (cannot attach a Standard DLQ).|||Một MessageGroupId chung gây tắc đầu hàng giữa các phòng, chống trùng FIFO chỉ giữ cửa sổ 5 phút phía gửi (consumer vẫn at-least-once), DelaySeconds chặn ở 900s, và DLQ của hàng FIFO bắt buộc phải là FIFO (không gắn được Standard DLQ).",
              "Splitting MessageGroupId by roomId breaks strict FIFO ordering inside each individual room, whereas keeping MessageGroupId: 'global-lab' automatically activates High-Throughput mode, enables Standard DLQ redrive, and extends dedup from 5 minutes to 24 hours.|||Tách MessageGroupId theo roomId sẽ làm vỡ thứ tự FIFO bên trong từng phòng riêng lẻ, trong khi giữ MessageGroupId: 'global-lab' tự bật chế độ High-Throughput, cho phép đẩy sang Standard DLQ và kéo dài cửa sổ chống trùng từ 5 phút lên 24 giờ."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. All four assumptions collide directly with documented Amazon SQS mechanics verified in Lesson 7.2 (Demo 2 & Sections 3, 7) and the AWS SQS DLQ documentation: (1) Head-of-Line Blocking: SQS FIFO locks delivery per MessageGroupId until the in-flight batch is deleted — putting every room into one 'global-lab' group forces 3 workers to serialize behind 1 worker (245 ms vs 89 ms — ~2.75x slower in Demo 2!); split MessageGroupId by business entity (e.g. roomId) so different rooms run in parallel while order inside each room stays strict; (2) 5-minute dedup boundary: MessageDeduplicationId only deduplicates producer SendMessage calls within a 5-minute window — after 5 minutes the same event passes as brand-new (Demo 2), AND if a consumer crashes or VisibilityTimeout expires after sending an email, SQS redelivers (at-least-once!), so your SQL processed_events table / Idempotency-Key is STILL mandatory; (3) 900-second DelaySeconds cap: SQS cannot natively delay a message for 24 hours (86400s) — you need EventBridge Scheduler / Step Functions (or BullMQ delay on Redis); (4) FIFO DLQ type & retention contrast: AWS SQS requires a FIFO queue's DLQ to also be a FIFO queue (and a Standard queue's DLQ to be Standard) — attaching a Standard DLQ to a FIFO source queue is invalid! Note also the AWS-documented enqueue-timestamp distinction: a FIFO DLQ resets the enqueue timestamp when a message moves into it, whereas on a Standard queue moving to a Standard DLQ, MessageRetentionPeriod still counts from the ORIGINAL enqueue timestamp without resetting (so always set DLQ retention longer than the source queue, up to 14 days, and monitor ApproximateAgeOfOldestMessage). The most tempting wrong option is A: developers frequently misread 'exactly-once processing' in SQS FIFO marketing summaries as permanent end-to-end deduplication.|||C đúng. Cả bốn giả định trên đều đụng thẳng vào giới hạn thực tế của Amazon SQS đã kiểm chứng ở Bài 7.2 (Demo 2 & Mục 3, 7) và tài liệu SQS DLQ chính thức của AWS: (1) Tắc đầu hàng (Head-of-Line Blocking): SQS FIFO khoá giao tin theo từng MessageGroupId tới khi tin đang chạy bị xoá — gom mọi phòng vào chung một nhóm 'global-lab' khiến 3 worker phải xếp hàng sau 1 worker (245 ms so với 89 ms — chậm gấp ~2,75 lần trong Demo 2!); cần tách MessageGroupId theo thực thể nghiệp vụ (vd. roomId) để các phòng khác nhau chạy song song trong khi thứ tự trong từng phòng vẫn giữ nguyên; (2) Ranh giới cửa sổ 5 phút: MessageDeduplicationId chỉ lọc lệnh SendMessage trùng phía producer trong 5 phút — qua 5 phút tin gửi lại vẫn đi qua như tin mới (Demo 2), VÀ nếu consumer sập hoặc hết VisibilityTimeout sau khi gửi email thì SQS vẫn giao lại (at-least-once!), nên bảng SQL processed_events / Idempotency-Key VẪN bắt buộc; (3) Trần 900 giây của DelaySeconds: SQS không thể hẹn trễ sẵn 24 giờ (86400s) — phải ghép EventBridge Scheduler / Step Functions (hoặc dùng delay của BullMQ); (4) Quy tắc loại DLQ của FIFO & đối chiếu đồng hồ lưu giữ: AWS SQS bắt buộc DLQ của hàng FIFO cũng phải là hàng FIFO (còn DLQ của hàng Standard phải là Standard) — không thể gắn Standard DLQ cho hàng nguồn FIFO! Lưu ý thêm khác biệt về mốc enqueue trong tài liệu SQS DLQ của AWS: khi tin chuyển sang FIFO DLQ thì mốc thời gian vào hàng (enqueue timestamp) được đặt lại; ngược lại, ở hàng nguồn Standard chuyển sang Standard DLQ, MessageRetentionPeriod vẫn tính từ mốc vào hàng gốc chứ KHÔNG đặt lại (vì vậy luôn đặt retention của DLQ dài hơn hàng gốc, tối đa 14 ngày, và giám sát ApproximateAgeOfOldestMessage). Phương án hấp dẫn nhất là A: rất nhiều người đọc cụm 'exactly-once processing' của SQS FIFO rồi lầm tưởng nó chống trùng vĩnh viễn ở đầu cuối."
          },
          {
            "question": "On a 3-partition Apache Kafka topic 'labflow.booking.events' (replication.factor=3, min.insync.replicas=2), producers publish booking events with key = roomId. Consumer group cg-email reads all 9 events (lag = 0), cg-analytics has read 3 (lag = 6), and a new service cg-audit deploys tomorrow needing the full history. To relieve a hot partition, an engineer suggests increasing the topic from 3 to 6 partitions mid-flight and switching producer acks from all (-1) to 1 for higher speed. What is accurate here?|||Trên một topic Apache Kafka 3 partition 'labflow.booking.events' (replication.factor=3, min.insync.replicas=2), producer ghi sự kiện đặt phòng với key = roomId. Nhóm cg-email đọc xong cả 9 sự kiện (lag = 0), cg-analytics mới đọc 3 (lag = 6), còn dịch vụ mới cg-audit ngày mai mới deploy nhưng cần đọc lại toàn bộ lịch sử. Để giảm tải một partition nóng, một kỹ sư đề xuất tăng topic từ 3 lên 6 partition giữa chừng và hạ acks của producer từ all (-1) xuống 1 cho nhanh. Nhận định nào chính xác?",
            "options": [
              "All 9 records stay on disk within retention so cg-audit replays from offset 0 (fromBeginning: true in kafkajs; auto.offset.reset=earliest in Java), while growing 3 -> 6 partitions breaks old key-to-partition hashing and acks=1 risks data loss on a leader crash.|||Cả 9 bản ghi vẫn còn trên đĩa trong thời hạn retention để cg-audit phát lại từ offset 0 (fromBeginning: true trên kafkajs; auto.offset.reset=earliest trên Java), còn tăng 3 -> 6 partition làm gãy băm key->partition cũ và acks=1 có nguy cơ mất dữ liệu khi leader sập.",
              "Once cg-email reaches lag = 0, Kafka deletes the 9 records from disk so cg-audit cannot replay them later, while growing 3 -> 6 partitions automatically re-hashes and migrates historical records to preserve strict per-room ordering.|||Ngay khi cg-email đạt lag = 0, Kafka xoá 9 bản ghi khỏi đĩa nên cg-audit không phát lại được nữa, còn tăng 3 -> 6 partition sẽ tự băm lại và di chuyển toàn bộ lịch sử để giữ nguyên thứ tự nghiêm ngặt cho từng phòng.",
              "Setting key = null instead of key = roomId preserves strict per-room ordering across all 6 partitions while eliminating the hot partition, and acks = 1 guarantees zero data loss as long as min.insync.replicas = 2 is configured on the broker.|||Đặt key = null thay vì key = roomId vẫn giữ nghiêm thứ tự từng phòng trên cả 6 partition mà loại bỏ được partition nóng, còn acks = 1 đảm bảo không mất dữ liệu miễn là broker đã cấu hình min.insync.replicas = 2.",
              "Having cg-analytics stuck at lag = 6 prevents cg-email from advancing its own offset further, and modern Apache Kafka still requires a separate ZooKeeper ensemble to store __consumer_offsets and elect partition leaders.|||Việc cg-analytics đang dừng ở lag = 6 sẽ chặn cg-email không cho tiến offset của riêng nó, và Apache Kafka hiện đại vẫn bắt buộc chạy thêm cụm ZooKeeper riêng để lưu __consumer_offsets và bầu chọn leader partition."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. Kafka is a durable partitioned append-only commit log on disk — NOT a pop-and-delete job queue. As proven in Lesson 7.3 (Demo 1 & Sections 1–2, 7): (1) Reading does NOT delete records: after cg-email finishes all 9 events (lag=0), all 9 records stay intact on disk within the topic's retention period, cg-analytics tracks its own independent offset in __consumer_offsets (lag=6) without blocking cg-email, and a brand-new cg-audit can replay all 9 still-retained events from offset 0 via consumer.subscribe({ topic, fromBeginning: true }) (kafkajs; Java/librdkafka clients call this auto.offset.reset=earliest), while an existing group like a repaired cg-analytics replays via consumer.seek({ topic, partition, offset: '0' }) (or seekToBeginning in Java) — always limited to records not yet deleted by retention (Demo 1B); (2) Partition Key trap: Kafka only guarantees ordering WITHIN ONE partition via hash(key) % numPartitions — increasing partitions from 3 to 6 mid-flight does NOT relocate historical records, so new events for an existing room (like LAB-103 jumping from P0 to P3) hash to a different partition and can overtake older unconsumed events for the same room! That is why teams pre-size partitions (e.g. multiples of 6/12/24) or migrate via a new topic; (3) Durability trap: min.insync.replicas = 2 ONLY takes effect when the producer uses acks = all (-1) — lowering to acks = 1 lets the leader acknowledge before ISR followers replicate, so an abrupt leader crash loses committed records; (4) Modern Kafka uses KRaft (no ZooKeeper required). The most tempting wrong option is C: many engineers wrongly think min.insync.replicas = 2 still protects writes under acks = 1, or forget that key = null destroys per-entity ordering.|||A đúng. Kafka là một sổ nhật ký chỉ ghi nối chia partition bền vững trên đĩa — KHÔNG phải hàng đợi đọc xong là xoá. Theo thực nghiệm Bài 7.3 (Demo 1 & Mục 1–2, 7): (1) Đọc KHÔNG xoá bản ghi: sau khi cg-email đọc xong cả 9 sự kiện (lag=0), cả 9 bản ghi vẫn nằm nguyên trên đĩa trong thời hạn retention của topic, cg-analytics giữ con trỏ offset riêng trong __consumer_offsets (lag=6) mà không chặn cg-email, còn nhóm mới cg-audit phát lại toàn bộ 9 sự kiện còn trong thời hạn retention từ offset 0 bằng consumer.subscribe({ topic, fromBeginning: true }) (kafkajs; tên ở client Java/librdkafka là auto.offset.reset=earliest), còn nhóm đã có offset như cg-analytics sau khi sửa bug thì tua lại bằng consumer.seek({ topic, partition, offset: '0' }) (hoặc seekToBeginning trên Java) — luôn chỉ replay được phần chưa bị xoá theo retention (Demo 1B); (2) Bẫy đổi số partition: Kafka chỉ giữ thứ tự TRONG CÙNG MỘT partition qua công thức hash(key) % numPartitions — tăng từ 3 lên 6 partition giữa chừng KHÔNG di chuyển dữ liệu cũ, nên sự kiện mới của một phòng cũ (như LAB-103 nhảy từ P0 sang P3) rơi sang partition khác và có thể vượt mặt sự kiện cũ chưa đọc xong! Vì vậy đội vận hành luôn chọn sẵn bội số 6/12/24 hoặc chuyển sang topic mới; (3) Bẫy độ bền: min.insync.replicas = 2 CHỈ có tác dụng khi producer dùng acks = all (-1) — hạ xuống acks = 1 cho phép leader báo xong trước khi follower trong ISR kịp sao chép, nên leader sập đột ngột sẽ mất dữ liệu đã báo thành công; (4) Kafka hiện đại dùng KRaft (không cần ZooKeeper). Phương án hấp dẫn nhất là C: nhiều người tưởng min.insync.replicas = 2 vẫn bảo vệ khi đặt acks = 1, hoặc quên rằng key = null phá vỡ thứ tự theo phòng."
          },
          {
            "question": "A 3-partition Kafka topic has a Node.js (kafkajs, autoCommit: false) Consumer Group scaled to 5 pods. On Partition 0, message offset 1 (BK-902) hits SMTP 503 and the consumer sleeps inside eachMessage to retry with backoff for several minutes. On Partition 1, Pod 2 sends the email for offset 0 (BK-201) and crashes right before commitOffsets. What happens in both cases, and what is the idiomatic Kafka design?|||Một topic Kafka 3 partition có một Consumer Group Node.js (kafkajs, autoCommit: false) được mở rộng lên 5 pod. Trên Partition 0, tin ở offset 1 (BK-902) gặp SMTP 503 và consumer cho ngủ ngay trong eachMessage để thử lại theo backoff trong nhiều phút. Trên Partition 1, Pod 2 đã gửi email cho offset 0 (BK-201) nhưng sập ngay trước commitOffsets. Chuyện gì xảy ra ở cả hai tình huống và thiết kế đúng kiểu Kafka là gì?",
            "options": [
              "All 5 pods pull concurrently from the 3 partitions via a Pending Entries List like Redis Streams, sleeping inside eachMessage lets offset 2 jump ahead of BK-902 automatically, and crashing before commitOffsets never duplicates BK-201.|||Cả 5 pod cùng kéo tin song song từ 3 partition qua Pending Entries List giống Redis Streams, ngủ trong eachMessage tự cho offset 2 vượt qua BK-902, và sập trước commitOffsets không bao giờ làm chạy trùng BK-201.",
              "Scaling to 5 pods automatically splits Partition 0 into virtual sub-partitions to unblock BK-902, while calling commitOffsets with message.offset (rather than offset + 1) marks BK-201 finished safely without replaying after rebalance.|||Mở lên 5 pod sẽ tự tách Partition 0 thành các phân vùng con ảo để mở khoá BK-902, còn gọi commitOffsets bằng chính message.offset (thay vì offset + 1) sẽ đánh dấu xong BK-201 an toàn không phát lại sau rebalance.",
              "2 pods sit IDLE (1 partition <= 1 consumer), sleeping blocks Partition 0 and risks sessionTimeout/heartbeat rebalance storms in kafkajs, and Pod 2's crash replays BK-201; route failures to .retry/.dlt, commit BigInt(offset)+1n (autoCommit: false), and stay idempotent.|||2 pod ngồi IDLE (1 partition <= 1 consumer), ngủ chặn cả Partition 0 và dễ gây bão rebalance do sessionTimeout/heartbeat trên kafkajs, còn cú sập Pod 2 phát lại BK-201; đẩy lỗi sang .retry/.dlt, commit BigInt(offset)+1n (autoCommit: false) và giữ consumer idempotent.",
              "Enabling autoCommit: true in kafkajs guarantees BK-201 can never execute twice when Pod 2 crashes mid-message and removes Head-of-Line Blocking on Partition 0 automatically without creating separate .retry or .dlt topics.|||Bật autoCommit: true trong kafkajs đảm bảo BK-201 không bao giờ chạy hai lần khi Pod 2 sập giữa chừng và tự triệt tiêu nghẽn đầu hàng trên Partition 0 mà không cần tạo thêm các topic .retry hay .dlt riêng."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. Treating Kafka like a per-job queue (BullMQ/SQS) runs straight into Kafka's partition-ownership model. As proven in Lesson 7.3 (Demo 2A/B/C & Section 3–4): (1) Hard parallelism cap: inside ONE Consumer Group, each partition is owned by AT MOST ONE consumer at a time — so scaling to 5 pods on 3 partitions leaves 2 pods completely IDLE (idle=2 in Demo 2A), unlike Redis Streams' PEL or BullMQ where N workers can pull from 1 queue; (2) Head-of-Line Blocking & rebalance storm: Kafka tracks ONE single committed offset per partition per group, so sleeping inside eachMessage stalls every healthy message behind BK-902 on Partition 0 (269 ms blocked vs 67 ms non-blocking in Demo 2C!) AND risks triggering a rebalance storm. Note the client distinction: kafkajs has NO max.poll.interval.ms — it relies only on sessionTimeout (30s default) + heartbeat() (whereas max.poll.interval.ms, 300s default, belongs to Java/librdkafka clients). The idiomatic Kafka pattern routes transient failures to a '.retry' topic (with attempt headers + max retry cap) and malformed poison pills straight to a '.dlt' (Dead-Letter Topic), then with autoCommit: false commits the next offset (BigInt(message.offset) + 1n) via consumer.commitOffsets (or uses eachBatch + resolveOffset) so Partition 0 keeps flowing; (3) Rebalance duplicate: because Pod 2 sent the email for BK-201 and crashed before commitOffsets, rebalance hands Partition 1 to another pod starting from committedOffset = 0, executing BK-201 a second time (Demo 2B: DUPLICATE!) — consumer idempotency (SQL processed_events / Idempotency-Key) is mandatory. The most tempting wrong option is D: autoCommit: true actually makes reliability WORSE (it can commit offsets periodically before processing finishes or still replay uncommitted offsets on crash) and does nothing for Head-of-Line Blocking.|||C đúng. Dùng Kafka như một hàng đợi từng job (kiểu BullMQ/SQS) sẽ đụng ngay vào mô hình sở hữu nguyên partition của Kafka. Theo thực nghiệm Bài 7.3 (Demo 2A/B/C & Mục 3–4): (1) Trần song song cứng: trong CÙNG MỘT Consumer Group, mỗi partition tại một thời điểm thuộc về TỐI ĐA MỘT consumer — nên mở lên 5 pod cho 3 partition khiến 2 pod ngồi không (idle=2 ở Demo 2A), khác hẳn PEL của Redis Streams hay BullMQ nơi N worker cùng bốc việc từ 1 hàng; (2) Chặn đầu hàng & bão rebalance: Kafka chỉ lưu ĐÚNG MỘT con trỏ offset cho mỗi cặp (group, partition), nên ngủ trong eachMessage sẽ chặn đứng mọi tin lành phía sau BK-902 trên Partition 0 (269 ms bị chặn so với 67 ms không chặn ở Demo 2C!) VÀ dễ kích hoạt bão rebalance. Lưu ý tách rõ theo client: kafkajs KHÔNG có max.poll.interval.ms — kafkajs chỉ có sessionTimeout (30s) + heartbeat() (còn max.poll.interval.ms mặc định 300s là của client Java/librdkafka). Cách chuẩn kiểu Kafka là đẩy lỗi tạm sang topic '.retry' (kèm header số lần thử + trần tối đa) và đẩy tin độc hỏng cấu trúc thẳng sang '.dlt' (Dead-Letter Topic), rồi với autoCommit: false gọi consumer.commitOffsets với offset kế tiếp (BigInt(message.offset) + 1n) (hoặc dùng eachBatch + resolveOffset) để Partition 0 tiếp tục chảy; (3) Trùng khi rebalance: vì Pod 2 đã gửi email BK-201 rồi mới sập trước commitOffsets, rebalance giao Partition 1 cho pod khác đọc lại từ committedOffset = 0 và chạy trùng BK-201 (Demo 2B: DUPLICATE!) — bắt buộc phải có consumer idempotent (bảng SQL processed_events / Idempotency-Key). Phương án hấp dẫn nhất là D: bật autoCommit: true thật ra còn làm độ tin cậy TỆ HƠN (có thể tự commit sớm trước khi xử lý xong hoặc vẫn đọc lại nếu sập giữa chu kỳ) và hoàn toàn không giải quyết được chặn đầu hàng."
          },
          {
            "question": "Evaluate three real backend projects using the Chapter 7 decision framework: (1) LabFlow (SWP391 / single 6 GB RAM VPS like cuongthai.com, Node.js + PostgreSQL + Redis already running, needs cancellable 24-hour reminders, VIP priority, and rate-limited email); (2) an enterprise outsourcing system where Node.js, Spring Boot (Java), and Python services route commands by topic wildcards with explicit acks; (3) an AWS Lambda serverless pipeline with zero server ops and simple decoupled tasks. What is the sound tool selection?|||Hãy đánh giá ba dự án backend thật theo khung ra quyết định Chương 7: (1) LabFlow (đồ án SWP391 / 1 VPS 6 GB RAM giống cuongthai.com, đã có sẵn Node.js + PostgreSQL + Redis, cần nhắc lịch 24 giờ huỷ được theo ID, ưu tiên VIP và rate-limit email); (2) dự án outsourcing doanh nghiệp nơi Node.js, Spring Boot (Java) và Python định tuyến lệnh theo mẫu wildcard kèm ack rõ ràng; (3) đường ống serverless trên AWS Lambda cần zero-ops cho các tác vụ tách rời đơn giản. Lựa chọn công cụ nào hợp lý nhất?",
            "options": [
              "Deploy a 3-node Apache Kafka cluster for all three projects from day one so every service gets peak sequential throughput, native 24-hour cancellable job delays, and uniform enterprise architecture even on the 6 GB RAM VPS.|||Dựng cụm Apache Kafka 3 node cho cả ba dự án ngay từ ngày đầu để hệ nào cũng đạt thông lượng ghi tuần tự cao nhất, có sẵn huỷ job trễ 24 giờ và đồng bộ kiến trúc doanh nghiệp kể cả trên VPS 6 GB RAM.",
              "Use Amazon SQS for (1) LabFlow so you can schedule 24-hour reminders via DelaySeconds directly, use BullMQ on Redis for (2) Node.js + Spring Boot + Python because Java has full native BullMQ support, and self-host RabbitMQ for (3) AWS Lambda.|||Dùng Amazon SQS cho (1) LabFlow để hẹn nhắc lịch 24 giờ thẳng bằng DelaySeconds, dùng BullMQ trên Redis cho (2) Node.js + Spring Boot + Python vì Java có client BullMQ gốc đầy đủ, và tự cài RabbitMQ cho (3) AWS Lambda.",
              "Use a PostgreSQL SKIP LOCKED table for (2) polyglot wildcard routing and (3) AWS Lambda serverless fan-out, and deploy both RabbitMQ and Kafka side by side on the 6 GB RAM VPS to cover all requirements of (1) LabFlow.|||Dùng bảng PostgreSQL SKIP LOCKED cho (2) định tuyến wildcard đa ngôn ngữ và (3) fan-out AWS Lambda serverless, còn dựng song song cả RabbitMQ lẫn Kafka trên VPS 6 GB RAM để phủ hết yêu cầu của (1) LabFlow.",
              "Use BullMQ 5 on existing Redis (maxmemory-policy noeviction + AOF + Postgres Outbox) for (1) LabFlow, RabbitMQ (AMQP 0-9-1) for (2) polyglot wildcard routing, and Amazon SQS for (3) AWS Lambda zero-ops serverless.|||Dùng BullMQ 5 trên Redis sẵn có (maxmemory-policy noeviction + AOF + Postgres Outbox) cho (1) LabFlow, RabbitMQ (AMQP 0-9-1) cho (2) định tuyến wildcard đa ngôn ngữ, và Amazon SQS cho (3) AWS Lambda serverless không vận hành server."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. Good architecture picks the simplest broker that satisfies hard constraints rather than falling for Resume-Driven Development (RDD). As demonstrated in Lesson 7.4 (Demos 1 & 2, 6-Gate Decision Tree & 10-Criteria Matrix): (1) LabFlow on a single 6 GB RAM VPS (like cuongthai.com, which already suffered OOM Exited 137 and 1.8 GB free disk on 18/08/2026): BullMQ 5 reuses the existing Redis instance with zero extra broker RAM/attack surface, effortlessly clears LabFlow's load (Demo 2 processed 200 jobs in 34 ms ~5,882 jobs/s, using ~1.95M Redis RAM), and natively supports 24-hour delayed reminders cancellable by jobId, VIP priority, and rate limits — pair it with maxmemory-policy noeviction, AOF persistence, and a PostgreSQL Outbox for durability; (2) Polyglot Node.js + Spring Boot (Java) + Python with topic wildcard routing: BullMQ's Redis Lua protocol has no full official Java/Go client, whereas RabbitMQ speaks standard AMQP 0-9-1 across every language with native direct/topic/fanout routing and Quorum Queues; (3) AWS Lambda zero-ops serverless: Amazon SQS integrates natively via Event Source Mapping (with ReportBatchItemFailures) and requires zero broker servers to patch or monitor. Kafka only enters when you truly need multi-day event replay across >= 3 independent consumer groups or massive sequential log throughput (often paired as Outbox -> Kafka -> BullMQ/SQS). The most tempting wrong option is B: SQS DelaySeconds caps at 900s (not 24h) and BullMQ has no native Spring Boot/Java client.|||D đúng. Kiến trúc vững là chọn công cụ đơn giản nhất đáp ứng trọn ràng buộc cứng thay vì dính bẫy phát triển hướng CV (Resume-Driven Development — RDD). Theo thực nghiệm Bài 7.4 (Demo 1 & 2, Cây quyết định 6 cổng & Bảng 10 tiêu chí): (1) LabFlow trên 1 VPS 6 GB RAM (giống cuongthai.com từng dính OOM Exited 137 và đĩa tụt còn 1,8 GB ngày 18/08/2026): BullMQ 5 tận dụng ngay Redis sẵn có không tốn thêm RAM hay mở rộng bề mặt tấn công, dư sức gánh tải LabFlow (Demo 2 xử lý 200 job trong 34 ms ~5.882 jobs/s, RAM Redis chỉ ~1,95M), và hỗ trợ sẵn nhắc lịch 24h huỷ theo jobId, ưu tiên VIP cùng rate limit — chỉ cần đặt maxmemory-policy noeviction, bật AOF và kết hợp PostgreSQL Outbox để bền vững; (2) Hệ đa ngôn ngữ Node.js + Spring Boot (Java) + Python cần định tuyến wildcard: giao thức script Lua của BullMQ không có client Java/Go chính thức đầy đủ, trong khi RabbitMQ nói chuẩn AMQP 0-9-1 xuyên mọi ngôn ngữ với định tuyến direct/topic/fanout và Quorum Queues; (3) Đường ống AWS Lambda không vận hành server: Amazon SQS gắn thẳng qua Event Source Mapping (kèm ReportBatchItemFailures) và không cần tự vá hay canh máy chủ broker. Kafka chỉ đáng dùng khi thật sự cần phát lại lịch sử nhiều ngày cho >= 3 nhóm consumer độc lập hoặc thông lượng nhật ký tuần tự cực lớn (thường ghép Outbox -> Kafka -> BullMQ/SQS). Phương án hấp dẫn nhất là B: DelaySeconds của SQS bị chặn ở 900s (không hẹn được 24h) và BullMQ không có client gốc cho Spring Boot/Java."
          },
          {
            "question": "During Milestone 7 review, two pull requests raise alarms. PR 1 imports BullMQ Queue directly inside BookingService AND proposes a 'universal queue adapter' exposing RabbitMQ exchanges, SQS ReceiptHandles, and Kafka partition offsets in one interface. PR 2 writes in ADR-004: 'Once we migrate from BullMQ to SQS FIFO or Kafka EOS later, we can delete our SQL processed_events table and Stripe Idempotency-Key headers because those brokers guarantee exactly-once end-to-end.' What is the right senior review feedback?|||Khi review Mốc dự án 7, hai pull request gây báo động. PR 1 import thẳng Queue của BullMQ vào trong BookingService VÀ đề xuất một 'adapter vạn năng' phơi bày đủ exchange của RabbitMQ, ReceiptHandle của SQS và partition/offset của Kafka trong cùng một giao diện. PR 2 ghi trong ADR-004: 'Sau này khi chuyển từ BullMQ sang SQS FIFO hay Kafka EOS, ta xoá luôn bảng SQL processed_events và header Idempotency-Key của Stripe vì hai broker đó đảm bảo đúng một lần đầu cuối.' Nhận xét review chuẩn của kỹ sư có kinh nghiệm là gì?",
            "options": [
              "Approve PR 1's universal adapter so BookingService can tune broker internals directly without indirection, and approve PR 2 because Kafka Transactions / EOS guarantee exactly-once delivery across external SMTP and payment APIs.|||Duyệt adapter vạn năng của PR 1 để BookingService chỉnh thẳng nội bộ broker không cần lớp trung gian, và duyệt PR 2 vì Kafka Transactions / EOS đảm bảo giao đúng một lần xuyên suốt SMTP và cổng thanh toán ngoài.",
              "Keep a narrow domain Port with swappable adapters (no Leaky Abstraction), put quantitative Revisit Triggers in the ADR (Strangler Fig via Outbox), and NEVER drop SQL processed_events or Idempotency-Key since all 4 brokers stay at-least-once externally.|||Giữ Port nghiệp vụ hẹp cùng các adapter tráo được (tránh Leaky Abstraction), ghi Revisit Triggers định lượng trong ADR (Strangler Fig qua Outbox), và KHÔNG xoá processed_events hay Idempotency-Key vì cả 4 broker đều at-least-once ở biên ngoài.",
              "Delete the Port & Adapter layer completely because live apps cannot swap brokers without full rewrites, and replace quantitative ADR Revisit Triggers with a fixed calendar schedule that migrates every project to Kafka after 6 months.|||Xoá hẳn tầng Port & Adapter vì ứng dụng chạy thật không đổi được broker nếu không viết lại, và thay các Revisit Triggers định lượng trong ADR bằng lịch cố định cứ sau 6 tháng là chuyển mọi dự án sang Kafka.",
              "Keep SQL processed_events and Idempotency-Key ONLY while running BullMQ or RabbitMQ, because SQS FIFO eliminates consumer duplicates beyond 5 minutes and Kafka EOS automatically rolls back already-sent external emails on worker crash.|||Chỉ giữ bảng SQL processed_events và Idempotency-Key khi chạy BullMQ hay RabbitMQ, vì SQS FIFO triệt tiêu trùng ở consumer sau 5 phút còn Kafka EOS tự hoàn tác các email bên ngoài đã gửi khi worker sập."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. This question synthesizes the two overarching architectural truths of Chapter 7 (Lessons 7.4 & 7.5): (1) Narrow Port & Adapter vs Leaky Abstraction: BookingService must depend ONLY on a slim domain-level Port (e.g. enqueueConfirm, scheduleReminder, cancelReminder — proven in Lesson 7.4 Demo 3 & Lab 7.5 Check 5 where the exact same BookingService runs unchanged on both BullMQNotificationAdapter and SqliteOutboxNotificationAdapter). Stuffing RabbitMQ exchanges, SQS ReceiptHandles, and Kafka offsets into one 'universal adapter' creates a Leaky Abstraction that breaks whenever you swap brokers; instead, document the current choice + quantitative Revisit Triggers in a 1-page ADR and evolve without downtime via Strangler Fig over an Outbox table if a trigger fires; (2) Universal at-least-once boundary across ALL four systems: BullMQ (stalled lock expiry), RabbitMQ (crash before ack), Amazon SQS Standard & FIFO (VisibilityTimeout expiry + 5-minute producer-only dedup window), AND Apache Kafka (rebalance before commitOffsets; Kafka EOS only covers Kafka-topic -> Kafka-topic transactions and CANNOT roll back an SMTP email or payment HTTP 200 already sent!) are ALL at-least-once at external side-effect boundaries — so durable consumer idempotency (SQL processed_events + external Idempotency-Key per Stripe Engineering 2017) is permanent, broker-independent armor. The most tempting wrong option is A (or D): engineers regularly over-engineer 'universal queue wrappers' and misbelieve that Kafka EOS or SQS FIFO eliminates the need for consumer idempotency.|||B đúng. Câu này gói gọn hai chân lý kiến trúc xuyên suốt Chương 7 (Bài 7.4 & 7.5): (1) Port & Adapter hẹp thay vì Leaky Abstraction: BookingService chỉ nên phụ thuộc vào một giao diện nghiệp vụ gọn nhẹ (vd. enqueueConfirm, scheduleReminder, cancelReminder — chứng minh chạy thật ở Demo 3 Bài 7.4 và Check 5 Lab 7.5 khi cùng một BookingService chạy không sửa dòng nào trên cả BullMQNotificationAdapter lẫn SqliteOutboxNotificationAdapter). Nhồi exchange RabbitMQ, ReceiptHandle SQS và offset Kafka vào chung một 'adapter vạn năng' sẽ tạo ra Leaky Abstraction (rò rỉ trừu tượng) khiến đổi broker là vỡ khắp nơi; thay vào đó hãy ghi quyết định + Revisit Triggers định lượng vào ADR 1 trang và chuyển dịch dần theo Strangler Fig qua bảng Outbox khi chạm ngưỡng; (2) Biên at-least-once chung cho CẢ BỐN hệ thống: BullMQ (hết hạn lock / stalled), RabbitMQ (sập trước ack), Amazon SQS Standard & FIFO (hết VisibilityTimeout + cửa sổ dedup 5 phút chỉ ở phía gửi), VÀ Apache Kafka (rebalance trước commitOffsets; Kafka EOS chỉ phủ giao dịch Kafka-topic -> Kafka-topic và KHÔNG THỂ thu hồi email SMTP hay giao dịch thanh toán HTTP 200 đã gửi ra ngoài!) ĐỀU là at-least-once ở biên tác dụng phụ bên ngoài — vì vậy lớp chống trùng bền vững ở consumer (bảng SQL processed_events + header Idempotency-Key theo Stripe Engineering 2017) là áo giáp vĩnh viễn, không phụ thuộc broker nào. Phương án hấp dẫn nhất là A (hoặc D): rất dễ bị cám dỗ viết 'lớp bọc vạn năng' và lầm tưởng Kafka EOS hay SQS FIFO giúp bỏ được lớp idempotent phía consumer."
          }
        ]
      },
    },
  ],
};
