/**
 * kafka — Chapter 5 — Designing topics and events / Chương 5 — Thiết kế topic và sự kiện
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kafka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-27T15:26. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — Designing topics and events|||Chương 5 — Thiết kế topic và sự kiện",
  description: "Đặt tên, chọn số partition, định dạng dữ liệu.",
  lessons: [
    {
      title: "5.1 — Designing event payloads|||5.1 — Thiết kế nội dung sự kiện",
      slug: "kafka-5-1-thiet-ke-su-kien",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế nội dung bản ghi Apache Kafka bền vững: phân biệt sự kiện vs lệnh, chọn giữa thin/fat (ECST)/delta/claim-check, đặt đúng trường bắt buộc vào Key, Headers, Value, Timestamp và bảo vệ log bất biến khỏi tệp lớn và dữ liệu cá nhân (PII).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Designing topics and events</span>
<h2>Designing event payloads: turning Kafka records into durable, self-contained contracts instead of fragile RPC wrappers</h2>
<p class="lead">Across Chapter 1 to Chapter 4, you learned how Kafka brokers store partitions on disk, how producers achieve durability, how consumer groups split work, and how to handle retries and dead-letter topics without scrambling state. Now Chapter 5 moves up one level: <strong>what should actually live inside every Kafka record you publish?</strong> Poorly designed payloads quietly poison an entire company — commands disguised as events couple teams together, thin records trigger callback storms whenever a consumer replays a topic, random keys shatter ordering, and raw images or personal data (PII) baked into an immutable log turn routine maintenance into compliance emergencies. In this lesson you will separate <strong>events from commands</strong>, choose deliberately between <strong>thin, fat (state-carrying), delta, and claim-check</strong> payloads, place every required field in the right slot across <strong>Key, Headers, Value, and Timestamp</strong>, and see every design mistake break with real numbers in three runnable simulations.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API &amp; System Design — Lesson 10.3 (Event contracts: payload design, versioning and idempotent consumers)</a>: the CloudEvents 1.0 envelope basics (<code>id</code>, <code>source</code>, <code>specversion</code>, <code>type</code>), tolerant readers, AsyncAPI specifications, and the generic HTTP callback trade-off between thin and fat notifications. This lesson does <strong>not</strong> repeat those fundamentals — instead we focus strictly on <strong>Apache Kafka's record model and multi-consumer log</strong>: events vs. commands across consumer groups, thin vs. Event-Carried State Transfer vs. delta under consumer lag and replay, designing immutable entity keys, leveraging Kafka Headers to route without JSON parsing, record size limits with the Claim-Check pattern, and keeping PII out of append-only logs.</p></div>

<h3>1. Events vs. Commands: why naming the intent wrong breaks loose coupling</h3>
<p>Picture two pieces of paper inside a university lab office. The first is a <strong>work order</strong> handed directly to Technician Minh: <em>"Mark oscilloscope EQP-201 as returned and email student STU-108."</em> That is a <strong>command</strong> — an imperative instruction aimed at one specific owner, who has the right to reject it (for example, if the oscilloscope is locked for calibration). The second is a stamped entry posted on the public <strong>lab bulletin board</strong> in the past tense: <em>"At 09:15 UTC, loan LOAN-7001 for oscilloscope EQP-201 was returned in condition OK."</em> That is an <strong>event</strong> — an immutable fact that already happened. Inventory, Notification, Billing, and Analytics can all read that bulletin board at their own pace, and the clerk who posted it never needs to know how many departments are listening.</p>
<p>In Apache Kafka, topics are built to be that <strong>shared bulletin board (append-only event log)</strong> where multiple independent consumer groups read the exact same stream (<a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Lesson 0.1</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>). When a team treats a Kafka topic like a remote command queue — firing <code>SendReturnEmail</code>, <code>UpdateInventory</code>, and <code>RecordUsageMetric</code> separately from the checkout API — two things fail immediately: every new downstream feature forces a code change in the producer, and if the inventory service rejects the action, the other command topics have already fired false side effects.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Fact confirmed</span><span class="lz-t">Domain service validates &amp; commits</span><span class="lz-d">LabFlow's Equipment Service verifies the device is not locked for calibration, updates its own database, and only then emits one past-tense fact: <code>EquipmentReturned</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Single Event Topic</span><span class="lz-t">Published once to Kafka</span><span class="lz-d">One record lands in <code>labflow.loan.events</code> keyed by <code>loanId</code>. The producer has zero knowledge of downstream consumers.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Independent Fan-out</span><span class="lz-t">3 Consumer Groups read at own pace</span><span class="lz-d"><code>cg-notify</code> sends the receipt, <code>cg-analytics</code> updates wear metrics, and <code>cg-billing</code> checks for damage fees — adding a fourth group requires zero producer changes.</span></div>
</div>

<div class="callout warn"><p><strong>Watch out for the dual-write gap in Step 1:</strong> Updating PostgreSQL and calling <code>producer.send()</code> are two separate network operations. If the database commits and your process crashes before Kafka acknowledges, the event is silently lost; conversely, if Kafka succeeds and the DB rolls back, downstream consumers react to a phantom event. In production, close this gap with the <strong>Transactional Outbox</strong> pattern (Outbox = a DB table staging pending events in the same transaction before relaying to Kafka, covered in <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) paired with idempotent consumers (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>). Bottom line: <strong>even a well-designed ECST payload can still lose events without an Outbox</strong>.</p></div>

<table>
  <thead>
    <tr>
      <th>Dimension</th>
      <th>Event (Fact)</th>
      <th>Command (Order)</th>
      <th>Query (Question)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Grammar &amp; naming</strong></td>
      <td>Past tense: <code>EquipmentBorrowed</code>, <code>EquipmentReturned</code>, <code>EquipmentDamaged</code></td>
      <td>Imperative verb: <code>ReturnEquipment</code>, <code>ChargeDamageFee</code></td>
      <td>Question: <code>GetEquipmentStatus</code></td>
    </tr>
    <tr>
      <td><strong>Number of owners / readers</strong></td>
      <td>0, 1, or many independent consumer groups</td>
      <td>Exactly 1 target owner service</td>
      <td>1 server returning a direct answer</td>
    </tr>
    <tr>
      <td><strong>Can receiver reject it?</strong></td>
      <td>No — history already happened; consumers react or ignore</td>
      <td>Yes — target validates rules and may fail or reject</td>
      <td>Yes (404/403/500)</td>
    </tr>
    <tr>
      <td><strong>Dependency direction</strong></td>
      <td>Consumers depend on the event contract; producer stays decoupled</td>
      <td>Sender must know the receiver's intent and contract</td>
      <td>Caller blocks on the responder</td>
    </tr>
    <tr>
      <td><strong>Safe to replay later?</strong></td>
      <td>Yes (with idempotent consumers from <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>)</td>
      <td>Dangerous — replaying old orders repeats actions</td>
      <td>Not applicable</td>
    </tr>
    <tr>
      <td><strong>Role in Kafka</strong></td>
      <td>Primary citizen — the core purpose of shared Kafka topics</td>
      <td>Allowed only on a private command topic owned by one service (e.g., async worker queue)</td>
      <td>Do <strong>not</strong> use Kafka; use HTTP/gRPC or a local read store</td>
    </tr>
  </tbody>
</table>

<p>Notice the subtle boundary in that table: you <em>can</em> occasionally send a command through Kafka when one service deliberately exposes a private asynchronous intake topic (for instance, buffering sudden bursts of background fine calculations while keeping partition ordering). Even then, keep command topics strictly separate from public domain event topics, give them a single consumer group owned by the target service, and never let third-party teams subscribe to internal commands. For full architectural styles (broker vs. mediator topologies), see <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Software Architecture — Lesson 4.3</a> (and deep event-driven patterns will be covered in Chapter 8 of <a href="/courses/software-architecture">Software Architecture</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Passive-Aggressive Events (commands disguised in past-tense clothing).</strong> A team wants to sound "event-driven", so instead of calling <code>POST /emails/send</code> they publish an event named <code>ReturnEmailRequested</code> carrying <code>{"templateId":"tpl_42","recipientEmail":"...","subject":"..."}</code>. Even though the word ends in <code>-ed</code>, the payload dictates <em>how</em> one specific downstream service must act. The moment the product team switches email templates or wants a push notification instead, the upstream Equipment Service has to be rewritten and redeployed. Ask one litmus test before merging any event PR: <em>"Does this payload describe what happened inside my domain, or am I secretly telling another team what to do?"</em></p></div>

<h3>2. Thin vs. Fat (ECST) vs. Delta payloads: what breaks under Kafka fan-out and consumer lag</h3>
<p>Once you commit to publishing true facts, the next design question is <strong>how much data belongs inside the event body</strong>. On an HTTP webhook or a simple queue, a small payload only affects one receiver. On Kafka, two characteristics multiply every payload mistake: <strong>multiple consumer groups read the same topic independently</strong>, and <strong>consumers regularly lag behind or replay historical offsets</strong> (for example, when rebuilding a search index or launching a new analytics service from offset 0).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · Thin Event (Notification)</span><span class="lz-v">Carries only identifiers: <code>{"loanId":"LOAN-7001","equipmentId":"EQP-201"}</code>. Smallest bytes in Kafka, but every consumer must call the producer's API to fetch current details — causing <strong>callback storms</strong> during replays and reading the <em>future</em> state when lagged.</span></div>
  <div class="lz-layer"><span class="lz-k">2 · Fat Event (ECST)</span><span class="lz-v"><strong>Event-Carried State Transfer</strong>: embeds a self-contained snapshot of the relevant business state at the moment the event occurred (<code>status</code>, <code>labRoom</code>, <code>batteryPct</code>, <code>condition</code>, <code>version</code>). Zero callbacks, immune to lag/replay drift, ideal for Kafka — at the cost of extra bytes and careful PII filtering.</span></div>
  <div class="lz-layer"><span class="lz-k">3 · Delta Event (Diff)</span><span class="lz-v">Carries only fields that changed (<code>{"changedFields":{"status":"RETURNED"}}</code>). Compact, but fragile when a new consumer joins mid-log after older segments expire via retention (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>) because it cannot reconstruct full entity state.</span></div>
  <div class="lz-layer"><span class="lz-k">4 · Claim-Check (Hybrid)</span><span class="lz-v">Fat business metadata inside Kafka + an immutable pointer (bucket, object key, size, SHA-256 hash) to heavy binary blobs stored in Object Storage (such as Cloudflare R2 or S3). Covered in depth in Section 4.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Payload Style</th>
      <th>Kafka Disk &amp; Network</th>
      <th>Reverse API Calls</th>
      <th>Accuracy Under Lag / Replay</th>
      <th>Compatible with Log Compaction (keeps only latest record per key, 5.4)?</th>
      <th>Best Fit on Kafka</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Thin (Notification)</strong></td>
      <td>Very small</td>
      <td>High (<code>N events × M groups</code>)</td>
      <td>Poor — fetches <em>current</em> DB row, not historical snapshot</td>
      <td>Weak (no state to keep)</td>
      <td>Highly sensitive data where every read must re-check live ACL/permissions</td>
    </tr>
    <tr>
      <td><strong>Fat (ECST)</strong></td>
      <td>Moderate (hundreds of bytes to a few KB)</td>
      <td>Zero</td>
      <td>Exact — snapshot frozen at <code>occurredAt</code></td>
      <td>Excellent — latest record holds complete entity state</td>
      <td><strong>Default recommendation</strong> for most Kafka domain events</td>
    </tr>
    <tr>
      <td><strong>Delta (Diff)</strong></td>
      <td>Small to moderate</td>
      <td>Zero (if reading from offset 0 forever)</td>
      <td>Broken if old segments expired or consumer starts late</td>
      <td>No — compacting deletes earlier diffs</td>
      <td>Special audit trails when paired with periodic snapshots</td>
    </tr>
    <tr>
      <td><strong>Claim-Check</strong></td>
      <td>Small (~500 B in Kafka; blob in R2/S3)</td>
      <td>1 object fetch only by consumers needing the file</td>
      <td>Exact if objects are immutable and hash-verified</td>
      <td>Yes (points to latest object version)</td>
      <td>Events referencing photos, PDFs, audio, video, or large CSV exports</td>
    </tr>
  </tbody>
</table>

<p><strong>Run it yourself — Demo 1 (Node 22+, macOS/Windows/Linux):</strong> This simulation runs two experiments on LabFlow's loan workflow. <strong>Part A</strong> compares firing 3 separate Command topics vs. publishing 1 Event topic across 50 loan returns where 10% of devices are locked for calibration (rejected by Inventory). <strong>Part B</strong> compares Thin, Fat (ECST), and Delta across 150 chronological loan lifecycle events (<code>EquipmentBorrowed → EquipmentLoanExtended → EquipmentReturned</code>, all belonging to aggregate <code>Loan</code> keyed by <code>loanId</code>) consumed by 4 independent consumer groups, with Group 0 lagging behind on the first 40% of records, and compares a Delta consumer starting at offset 0 against one joining after 30% retention expiry. Measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-5-1-thiet-ke-su-kien/01-mo-phong-lenh-vs-su-kien-va-fat-thin.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-5-1-thiet-ke-su-kien/01-mo-phong-lenh-vs-su-kien-va-fat-thin.mjs</span>
<span class="tok-comment">// Variation: CONSUMER_GROUPS=6 LAG_RATIO=0.5 node chay/kafka-5-1-thiet-ke-su-kien/01-mo-phong-lenh-vs-su-kien-va-fat-thin.mjs</span>

const TOTAL_LOANS = Math.max(10, Number(process.env.TOTAL_LOANS ?? 50));
const CONSUMER_GROUPS = Math.max(2, Number(process.env.CONSUMER_GROUPS ?? 4));
const LAG_RATIO = Math.min(1, Math.max(0.1, Number(process.env.LAG_RATIO ?? 0.4)));

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot qua 15 giay');
  process.exit(1);
}, 15000);
guard.unref();

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Tham số: TOTAL_LOANS=&#36;{TOTAL_LOANS} | CONSUMER_GROUPS=&#36;{CONSUMER_GROUPS} | LAG_RATIO=&#36;{LAG_RATIO}&#96;);

<span class="tok-comment">// === PART A: Command vs Event when scaling from 1 to 3 downstream services ===</span>
const returnActions = Array.from({ length: TOTAL_LOANS }, (_, i) =&gt; ({
  loanId: &#96;LOAN-&#36;{7001 + i}&#96;,
  equipmentId: &#96;EQP-&#36;{201 + (i % 20)}&#96;,
  damaged: i % 5 === 0,
  maintenanceBlocked: i % 10 === 0, <span class="tok-comment">// locked for calibration -&gt; inventory rejects return</span>
}));

<span class="tok-comment">// Wrong approach: producer blasts 3 separate Command topics</span>
const cmdTopics = { 'cmd.inventory': [], 'cmd.notify': [], 'cmd.analytics': [] };
let cmdRejectedByInventory = 0;
let cmdFalseNotifications = 0;
for (const a of returnActions) {
  cmdTopics['cmd.inventory'].push({ cmd: 'MarkEquipmentReturned', loanId: a.loanId, equipmentId: a.equipmentId });
  cmdTopics['cmd.notify'].push({ cmd: 'SendReturnEmail', loanId: a.loanId, equipmentId: a.equipmentId });
  cmdTopics['cmd.analytics'].push({ cmd: 'RecordUsageMetric', loanId: a.loanId, equipmentId: a.equipmentId });
  if (a.maintenanceBlocked) {
    cmdRejectedByInventory++;
    cmdFalseNotifications++; <span class="tok-comment">// inventory rejected, yet cmd.notify still sent "returned" email!</span>
  }
}

<span class="tok-comment">// Right approach: Inventory commits first, then emits 1 past-tense Event to 1 topic</span>
const eventTopic = [];
for (const a of returnActions) {
  if (a.maintenanceBlocked) continue; <span class="tok-comment">// fact never happened -&gt; no EquipmentReturned event</span>
  eventTopic.push({
    eventType: 'EquipmentReturned',
    loanId: a.loanId,
    equipmentId: a.equipmentId,
    condition: a.damaged ? 'DAMAGED' : 'OK',
  });
}
const groupCounts = { 'cg-notify': eventTopic.length, 'cg-analytics': eventTopic.length, 'cg-billing': eventTopic.length };

console.log('&#92;n--- PHẦN A: Lệnh (Command) vs Sự kiện (Event) khi có 3 dịch vụ tiêu thụ ---');
console.log(
  &#96;[SAI - 3 Command topic] Số topic cần producer biết=3 | Tổng bản ghi producer phải bắn=&#36;{
    cmdTopics['cmd.inventory'].length + cmdTopics['cmd.notify'].length + cmdTopics['cmd.analytics'].length
  } | Kho từ chối=&#36;{cmdRejectedByInventory} | Email gửi sai sự thật=&#36;{cmdFalseNotifications}&#96;
);
console.log(
  &#96;[ĐÚNG - 1 Event topic]  Số topic cần producer biết=1 | Tổng bản ghi producer phải bắn=&#36;{eventTopic.length} | Số consumer group đọc độc lập=&#36;{
    Object.keys(groupCounts).length
  } | Email gửi sai sự thật=0&#96;
);

<span class="tok-comment">// === PART B: Thin vs Fat (ECST) vs Delta with multi-group fan-out &amp; consumer lag ===</span>
<span class="tok-comment">// Chronological phases for aggregate Loan (key = loanId): v1 Borrowed -&gt; v2 Extended -&gt; v3 Returned</span>
const latestDbState = new Map();
const thinLog = [];
const fatLog = [];
const deltaLog = [];

const loans = Array.from({ length: TOTAL_LOANS }, (_, i) =&gt; ({
  loanId: &#96;LOAN-&#36;{7001 + i}&#96;,
  equipmentId: &#96;EQP-&#36;{201 + (i % 20)}&#96;,
  labRoom: i % 2 === 0 ? 'LAB-IOT-01' : 'LAB-NET-02',
  damaged: i % 5 === 0,
}));

const phases = [
  (l) =&gt; ({ v: 1, type: 'EquipmentBorrowed', status: 'BORROWED', batteryPct: 95, condition: 'OK' }),
  (l) =&gt; ({ v: 2, type: 'EquipmentLoanExtended', status: 'EXTENDED', batteryPct: 78, condition: 'OK' }),
  (l) =&gt; ({
    v: 3,
    type: 'EquipmentReturned',
    status: l.damaged ? 'RETURNED_DAMAGED' : 'RETURNED_OK',
    batteryPct: 62,
    condition: l.damaged ? 'SCRATCHED' : 'OK',
  }),
];

for (const buildStep of phases) {
  for (const l of loans) {
    const s = buildStep(l);
    const fullState = { loanId: l.loanId, equipmentId: l.equipmentId, labRoom: l.labRoom, status: s.status, batteryPct: s.batteryPct, condition: s.condition, version: s.v };
    latestDbState.set(l.loanId, fullState);

    thinLog.push({ eventId: &#96;evt-&#36;{l.loanId}-v&#36;{s.v}&#96;, eventType: s.type, occurredAt: '2026-12-14T09:00:00Z', data: { loanId: l.loanId, equipmentId: l.equipmentId } });
    fatLog.push({ eventId: &#96;evt-&#36;{l.loanId}-v&#36;{s.v}&#96;, eventType: s.type, occurredAt: '2026-12-14T09:00:00Z', data: fullState });

    <span class="tok-comment">// Delta v1 carries full initial state (including equipmentId &amp; labRoom); v2/v3 carry only changed fields</span>
    const changedFields =
      s.v === 1
        ? { equipmentId: l.equipmentId, labRoom: l.labRoom, status: s.status, batteryPct: s.batteryPct, condition: s.condition }
        : s.v === 2
          ? { status: s.status, batteryPct: s.batteryPct }
          : { status: s.status, batteryPct: s.batteryPct, condition: s.condition };
    deltaLog.push({ eventId: &#96;evt-&#36;{l.loanId}-v&#36;{s.v}&#96;, eventType: s.type, occurredAt: '2026-12-14T09:00:00Z', data: { loanId: l.loanId, version: s.v, changedFields } });
  }
}

const byteSize = (arr) =&gt; arr.reduce((sum, r) =&gt; sum + Buffer.byteLength(JSON.stringify(r), 'utf8'), 0);
const thinBytes = byteSize(thinLog);
const fatBytes = byteSize(fatLog);
const deltaBytes = byteSize(deltaLog);

const laggedLimit = Math.floor(thinLog.length * LAG_RATIO);
let thinCallbacksTotal = 0;
let thinWrongStateReads = 0;
for (let g = 0; g &lt; CONSUMER_GROUPS; g++) {
  for (let idx = 0; idx &lt; thinLog.length; idx++) {
    const rec = thinLog[idx];
    thinCallbacksTotal++;
    if (g === 0 &amp;&amp; idx &lt; laggedLimit) {
      const expectedAtEventTime = fatLog[idx].data.status;
      const dbNow = latestDbState.get(rec.data.loanId).status;
      if (dbNow !== expectedAtEventTime) thinWrongStateReads++;
    }
  }
}

function countDeltaMissingContext(startIdx) {
  const rebuilt = new Map();
  let missing = 0;
  for (let idx = startIdx; idx &lt; deltaLog.length; idx++) {
    const { loanId, changedFields } = deltaLog[idx].data;
    const merged = { ...(rebuilt.get(loanId) ?? {}), ...changedFields };
    rebuilt.set(loanId, merged);
    if (!merged.labRoom || !merged.equipmentId) missing++;
  }
  return missing;
}

const retentionCutoff = Math.floor(deltaLog.length * 0.3);
const deltaMissingFromZero = countDeltaMissingContext(0);
const deltaMissingFromMid = countDeltaMissingContext(retentionCutoff);

console.log(&#96;&#92;n--- PHẦN B: Thin vs Fat (ECST) vs Delta (&#36;{thinLog.length} sự kiện, &#36;{CONSUMER_GROUPS} consumer group) ---&#96;);
console.log(&#96;1) Thin Event  | Tổng log=&#36;{thinBytes} B (&#36;{Math.round(thinBytes / thinLog.length)} B/rec) | Lượt gọi ngược HTTP=&#36;{thinCallbacksTotal} | Đọc sai trạng thái do lag=&#36;{thinWrongStateReads}&#96;);
console.log(&#96;2) Fat (ECST)  | Tổng log=&#36;{fatBytes} B (&#36;{Math.round(fatBytes / fatLog.length)} B/rec) | Lượt gọi ngược HTTP=0 | Đọc sai trạng thái do lag=0&#96;);
console.log(&#96;3) Delta Event | Tổng log=&#36;{deltaBytes} B (&#36;{Math.round(deltaBytes / deltaLog.length)} B/rec) | Lượt gọi ngược HTTP=0 | Thiếu ngữ cảnh: từ offset 0=&#36;{deltaMissingFromZero}/&#36;{deltaLog.length}, từ 30% log=&#36;{deltaMissingFromMid}/&#36;{deltaLog.length - retentionCutoff}&#96;);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TOTAL_LOANS=50 | CONSUMER_GROUPS=4 | LAG_RATIO=0.4

--- PHẦN A: Lệnh (Command) vs Sự kiện (Event) khi có 3 dịch vụ tiêu thụ ---
[SAI - 3 Command topic] Số topic cần producer biết=3 | Tổng bản ghi producer phải bắn=150 | Kho từ chối=5 | Email gửi sai sự thật=5
[ĐÚNG - 1 Event topic]  Số topic cần producer biết=1 | Tổng bản ghi producer phải bắn=45 | Số consumer group đọc độc lập=3 | Email gửi sai sự thật=0

--- PHẦN B: Thin vs Fat (ECST) vs Delta (150 sự kiện, 4 consumer group) ---
1) Thin Event  | Tổng log=23000 B (153 B/rec) | Lượt gọi ngược HTTP=600 | Đọc sai trạng thái do lag=60
2) Fat (ECST)  | Tổng log=36470 B (243 B/rec) | Lượt gọi ngược HTTP=0 | Đọc sai trạng thái do lag=0
3) Delta Event | Tổng log=33620 B (224 B/rec) | Lượt gọi ngược HTTP=0 | Thiếu ngữ cảnh: từ offset 0=0/150, từ 30% log=90/105</div>

<p>Read both parts carefully. In <strong>Part A</strong>, note that <code>150</code> vs. <code>45</code> records combines two distinct effects: <code>150 = 50 returns × 3 command topics</code>, whereas <code>45 = 50 − 5</code> returns that Inventory rejected before publishing — do not read that as "events magically take fewer records in general"; the real win in Part A is dropping <strong>false emails from 5 to 0</strong> and decoupling the producer from downstream topics. In <strong>Part B</strong>, switching from Thin to Fat (ECST) added only <strong>90 bytes per record</strong> (13.47 KB across 150 events — negligible on Kafka's sequential disk + lz4/zstd compression from <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>), yet it eliminated <strong>600 reverse HTTP calls</strong> and dropped lag-induced state errors from <strong>60 to 0</strong>. Meanwhile, Delta saved just 19 bytes/record compared to Fat; it worked cleanly when reading from offset 0 (<strong>0/150</strong> missing context), but broke badly for a new consumer joining after 30% retention expiry (<strong>90/105</strong> records could no longer reconstruct <code>labRoom</code> and <code>equipmentId</code> because 45 loans had lost their initial <code>v1</code> event).</p>

<h4>When NOT to use Fat (ECST) — and its hidden costs</h4>
<p>Calling Fat (ECST) the "default" does not mean it is free. Every field you put inside a Fat event becomes part of a <strong>public contract</strong> that downstream consumers couple to: schemas bloat over time, renaming or deleting fields breaks other teams, and wider snapshots increase the risk of leaking sensitive data. Choose a <strong>Thin (event-notification)</strong> payload instead when:</p>
<ul>
  <li><strong>Data is highly sensitive or tightly regulated:</strong> every reader must re-verify live access permissions (ACL) against the source service rather than reading cached fields from a shared topic.</li>
  <li><strong>State is huge and mutates continuously:</strong> copying tens of kilobytes on every tiny update wastes bandwidth and storage with stale churn.</li>
  <li><strong>Consumers strictly need live current state, not a point-in-time snapshot:</strong> for example, checking whether a user account is currently suspended right before sending an SMS.</li>
</ul>
<p>When you do use Fat events, keep snapshots focused on the core domain fields consumers actually need, and obey one golden evolution rule: <strong>only add optional fields — never remove, rename, or change the type of existing fields in place</strong> (you will enforce formal backward/forward compatibility with Schema Registry in <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>).</p>

<h3>3. Anatomy of a Kafka record: Key, Headers, Value, and Timestamp — what goes where?</h3>
<p>Unlike an HTTP JSON body where everything gets dumped into one blob, an Apache Kafka record has <strong>four distinct compartments</strong> — just like a registered postal parcel:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Key (Byte array — routing address on the envelope corner)</div><div class="lz-nsub">Determines which partition the record lands on (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>), which records stay strictly ordered together, and which record supersedes older ones under log compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>). Always choose an immutable entity ID (<code>loanId</code> or <code>equipmentId</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Headers (Key-Value metadata stickers on the outside of the envelope)</div><div class="lz-nsub">Transport and routing metadata — <code>x-event-type</code>, <code>x-schema-version</code>, <code>traceparent</code>, <code>x-correlation-id</code>, <code>x-causation-id</code>, <code>x-producer</code>. Consumers, proxies, and monitoring tools inspect headers <strong>without deserializing the Value</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Value / Payload (Business letter inside the envelope)</div><div class="lz-nsub">The domain fact itself (JSON, Avro, or Protobuf — covered in <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>) plus essential business metadata that must travel even if the record is exported to a data lake where Kafka headers are stripped.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Timestamp (Postmark stamped on the record)</div><div class="lz-nsub">A 64-bit Unix millisecond timestamp (added in Kafka 0.10) representing either <code>CreateTime</code> (producer clock, default) or <code>LogAppendTime</code> (broker clock). Used by Kafka retention and stream windowing — <strong>never confuse it with business <code>occurredAt</code></strong> when an outbox relays events minutes late.</div></div></div>
</div>

<h4>Mandatory fields checklist: Header vs. Value</h4>
<p>Junior engineers often ask: <em>"If I already put <code>eventType</code> and <code>correlationId</code> in Kafka Headers, should I drop them from the JSON Value?"</em> Keep a clean rule of thumb: <strong>transport/routing/observability fields go in Headers</strong> so consumers and proxies can filter and trace without parsing the body; <strong>core identity and business-time fields stay in the Value</strong> so the payload remains self-describing if a <strong>Kafka Connect sink connector</strong> (an automated pipeline exporting Kafka records to a target store, covered in <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a>) dumps Values into S3/Parquet or PostgreSQL without headers. Duplicating tiny identifiers like <code>eventType</code> and <code>schemaVersion</code> in both Header and Value costs ~30 bytes and prevents nasty surprises.</p>

<table>
  <thead>
    <tr>
      <th>Field</th>
      <th>Where to put it</th>
      <th>Type / Format</th>
      <th>Why it is mandatory in production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>eventId</code></td>
      <td>Value (+ optional Header)</td>
      <td>UUID v4 / ULID (string)</td>
      <td>Globally unique ID for this exact occurrence; used by idempotent consumers (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Lesson 4.2</a>) to deduplicate replays and outbox retries.</td>
    </tr>
    <tr>
      <td><code>eventType</code></td>
      <td><strong>Header</strong> (<code>x-event-type</code>) + Value</td>
      <td>Past-tense name (e.g. <code>EquipmentReturned</code>)</td>
      <td>Lets consumers dispatch or skip irrelevant event types in a multi-event topic before invoking a JSON/Protobuf deserializer.</td>
    </tr>
    <tr>
      <td><code>schemaVersion</code></td>
      <td><strong>Header</strong> (<code>x-schema-version</code>) + Value</td>
      <td>Integer (<code>1</code>, <code>2</code>)</td>
      <td>Signals payload shape evolution cleanly before moving to Schema Registry IDs in <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>.</td>
    </tr>
    <tr>
      <td><code>occurredAt</code></td>
      <td>Value</td>
      <td>ISO-8601 UTC (<code>2026-12-14T09:15:00.123Z</code>) or UTC epoch ms</td>
      <td>True <strong>event time</strong> when the business fact happened — independent of outbox delay or consumer timezone.</td>
    </tr>
    <tr>
      <td><code>producer</code> / <code>source</code></td>
      <td><strong>Header</strong> (<code>x-producer</code>) + Value</td>
      <td>Service name + env (<code>labflow-equipment-svc</code>)</td>
      <td>Identifies which service emitted the record during incident debugging and stops accidental cross-environment contamination.</td>
    </tr>
    <tr>
      <td><code>aggregateId</code></td>
      <td><strong>Kafka Key</strong> + Value</td>
      <td>Immutable entity ID matching the topic's aggregate (<code>LOAN-8001</code> on <code>labflow.loan.events</code>; <code>EQP-204</code> on <code>labflow.equipment.events</code>)</td>
      <td>Anchors partition routing, per-entity ordering, and future log compaction.</td>
    </tr>
    <tr>
      <td><code>aggregateVersion</code></td>
      <td>Value</td>
      <td>Monotonic integer (<code>1</code>, <code>2</code>, <code>3</code>…)</td>
      <td>Protects downstream read models against out-of-order writes when Retry Topics or replays run (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>).</td>
    </tr>
    <tr>
      <td><code>correlationId</code> &amp; <code>causationId</code></td>
      <td><strong>Headers</strong> (<code>x-correlation-id</code>, <code>x-causation-id</code>)</td>
      <td>ID strings</td>
      <td><code>correlationId</code> links the entire user journey (10 hops across 5 services); <code>causationId</code> points to the immediate parent event/request that caused <em>this</em> event.</td>
    </tr>
    <tr>
      <td><code>traceparent</code></td>
      <td><strong>Header</strong> (W3C standard)</td>
      <td><code>00-&lt;traceId&gt;-&lt;spanId&gt;-01</code></td>
      <td>Connects producer and consumer spans in distributed tracing — see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Observability — Lesson 3.4 (W3C Trace Context)</a>.</td>
    </tr>
  </tbody>
</table>

<h4>Keeping aggregates, topics, and keys aligned</h4>
<p>Never mix two different entity keys inside one topic when consumers rely on ordering. Throughout LabFlow, we split events cleanly by aggregate:</p>
<table>
  <thead>
    <tr>
      <th>Aggregate (Entity)</th>
      <th>Topic</th>
      <th>Kafka Key &amp; <code>aggregateId</code></th>
      <th>Ordered Events in Topic</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Loan</strong> (borrowing lifecycle)</td>
      <td><code>labflow.loan.events</code></td>
      <td><code>loanId</code> (e.g. <code>LOAN-8001</code>)</td>
      <td><code>EquipmentBorrowed</code> → <code>EquipmentLoanExtended</code> → <code>EquipmentReturned</code></td>
    </tr>
    <tr>
      <td><strong>Equipment</strong> (physical hardware)</td>
      <td><code>labflow.equipment.events</code></td>
      <td><code>equipmentId</code> (e.g. <code>EQP-204</code>)</td>
      <td><code>EquipmentInspected</code>, <code>EquipmentDamaged</code>, <code>EquipmentCalibrated</code></td>
    </tr>
  </tbody>
</table>

<h4>Putting all 4 compartments together + guarding state with <code>aggregateVersion</code></h4>
<p>Below is a complete record constructed by <code>buildEquipmentEventRecord</code> (Section 5) so you can see all four Kafka compartments side by side <em>(illustration of record structure — not live broker output)</em>:</p>

<pre><code class="language-text"># Illustration of one complete Kafka record (not live broker output)
Key:       EQP-204
Timestamp: 1797246000123 (CreateTime: 2026-12-14T11:00:00.123Z — producer/broker stamp)
Headers:
  x-event-type:     EquipmentInspected
  x-schema-version: 1
  x-producer:       labflow-equipment-svc
  x-correlation-id: corr-req-91
  x-causation-id:   evt-return-882
  traceparent:      00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
  content-type:     application/json
Value (JSON):
{
  "eventId": "9f3c7e1a-2c41-4d8e-9a10-5b2e77c04112",
  "eventType": "EquipmentInspected",
  "schemaVersion": 1,
  "occurredAt": "2026-12-14T11:00:00.100Z",
  "producer": "labflow-equipment-svc",
  "aggregateId": "EQP-204",
  "aggregateVersion": 4,
  "data": {
    "inspectionId": "INSP-04",
    "equipmentId": "EQP-204",
    "inspectorId": "USR-STAFF-11",
    "condition": "DAMAGED_SCREEN",
    "photoRef": {
      "bucket": "labflow-inspections",
      "objectKey": "inspections/2026/12/INSP-04.jpg",
      "contentType": "image/jpeg",
      "sizeBytes": 1100000,
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    }
  }
}</code></pre>

<p>And here is how a consumer uses <code>aggregateVersion</code> to block stale overwrites when a delayed Retry Topic message or replay arrives out of order <em>(illustration — not executed)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Consumer guard using aggregateVersion (illustration — blocks stale overwrites)</span>
const lastSeen = await readModelStore.getVersion(event.aggregateId); <span class="tok-comment">// e.g. 4</span>
if (event.aggregateVersion &lt;= lastSeen) {
  console.log(&#96;Skip stale event &#36;{event.eventId} (v&#36;{event.aggregateVersion} &lt;= v&#36;{lastSeen})&#96;);
  return;
}
await readModelStore.upsert(event.aggregateId, event.data, event.aggregateVersion);</code></pre>

<p><strong>Run it yourself — Demo 2 (Node 22+, macOS/Windows/Linux):</strong> <strong>Part A</strong> tests three key choices on 24 loans (72 ordered events: <code>BORROWED → EXTENDED → RETURNED</code>) across 3 partitions: random <code>eventId</code>, skewed <code>labRoom</code> (where 85% of loans happen in <code>LAB-A1</code>), and entity <code>loanId</code>. (Note: the simulation uses a simple deterministic hash to show key-to-partition properties — do not assume it matches Java's <code>murmur2</code> partition numbers on real Kafka.) <strong>Part B</strong> compares filtering 1,000 mixed records for the 5% <code>EquipmentDamaged</code> events with and without Kafka Headers, and prints a real causal trace chain. Measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-5-1-thiet-ke-su-kien/02-mo-phong-key-header-va-truy-vet.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-5-1-thiet-ke-su-kien/02-mo-phong-key-header-va-truy-vet.mjs</span>
<span class="tok-comment">// Variation: PARTITIONS=6 HOT_RATIO=0.9 node chay/kafka-5-1-thiet-ke-su-kien/02-mo-phong-key-header-va-truy-vet.mjs</span>

const PARTITIONS = Math.max(2, Number(process.env.PARTITIONS ?? 3));
const TOTAL_LOANS = Math.max(10, Number(process.env.TOTAL_LOANS ?? 24));
const HOT_RATIO = Math.min(0.95, Math.max(0.4, Number(process.env.HOT_RATIO ?? 0.85)));

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot qua 15 giay');
  process.exit(1);
}, 15000);
guard.unref();

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Tham số: PARTITIONS=&#36;{PARTITIONS} | TOTAL_LOANS=&#36;{TOTAL_LOANS} | HOT_RATIO=&#36;{HOT_RATIO}&#96;);

<span class="tok-comment">// Deterministic hash for simulation only (illustrates same key -&gt; same partition;</span>
<span class="tok-comment">// does NOT claim to match Java Kafka client's murmur2 partition assignment)</span>
function simPartition(key, numPartitions) {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % numPartitions;
}

const events = [];
const hotCutoff = Math.floor(TOTAL_LOANS * HOT_RATIO);
for (let i = 0; i &lt; TOTAL_LOANS; i++) {
  const loanId = &#96;LOAN-&#36;{8001 + i}&#96;;
  const labRoom = i &lt; hotCutoff ? 'LAB-A1' : i % 2 === 0 ? 'LAB-B2' : 'LAB-C3';
  for (const s of [
    { v: 1, type: 'EquipmentBorrowed' },
    { v: 2, type: 'EquipmentLoanExtended' },
    { v: 3, type: 'EquipmentReturned' },
  ]) {
    events.push({ eventId: &#96;evt-&#36;{loanId}-v&#36;{s.v}&#96;, loanId, labRoom, version: s.v, eventType: s.type });
  }
}

function evaluateKeyStrategy(label, keyFn) {
  const counts = Array(PARTITIONS).fill(0);
  const partitionsByLoan = new Map();
  let rr = 0;

  for (const ev of events) {
    const k = keyFn(ev);
    const p = k === null ? rr++ % PARTITIONS : simPartition(k, PARTITIONS);
    counts[p]++;
    if (!partitionsByLoan.has(ev.loanId)) partitionsByLoan.set(ev.loanId, new Set());
    partitionsByLoan.get(ev.loanId).add(p);
  }

  let splitLoans = 0;
  for (const pSet of partitionsByLoan.values()) if (pSet.size &gt; 1) splitLoans++;
  const maxLoad = Math.max(...counts);
  const minLoad = Math.min(...counts);
  const maxSharePct = Math.round((maxLoad / events.length) * 100);
  console.log(
    &#96;&#36;{label} | Phân bố=[&#36;{counts.join(', ')}] | Partition nóng nhất=&#36;{maxSharePct}% (min=&#36;{minLoad}, max=&#36;{maxLoad}) | Phiếu bị xé nhiều partition=&#36;{splitLoans}/&#36;{TOTAL_LOANS}&#96;
  );
}

console.log(&#96;&#92;n--- PHẦN A: So sánh 3 cách chọn Key (&#36;{events.length} bản ghi trên &#36;{PARTITIONS} partition) ---&#96;);
evaluateKeyStrategy('1) Key = eventId (SAI - ngẫu nhiên)', (ev) =&gt; ev.eventId);
evaluateKeyStrategy('2) Key = labRoom (SAI - lệch nóng)', (ev) =&gt; ev.labRoom);
evaluateKeyStrategy('3) Key = loanId  (ĐÚNG - theo thực thể)', (ev) =&gt; ev.loanId);

<span class="tok-comment">// === PART B: Kafka Headers vs parsing JSON Value + correlationId/causationId ===</span>
<span class="tok-comment">// All records here belong to aggregate Equipment (labflow.equipment.events, key = equipmentId)</span>
const TOTAL_RECORDS = 1000;
const streamRecords = [];
for (let i = 0; i &lt; TOTAL_RECORDS; i++) {
  const isDamaged = i % 20 === 3; <span class="tok-comment">// 5% EquipmentDamaged events that Billing cares about</span>
  const eventType = isDamaged ? 'EquipmentDamaged' : i % 3 === 0 ? 'EquipmentCalibrated' : 'EquipmentInspected';
  const eventId = &#96;evt-&#36;{String(i).padStart(4, '0')}&#96;;
  const correlationId = &#96;corr-req-&#36;{Math.floor(i / 5)}&#96;;
  const causationId = i % 5 === 0 ? correlationId : &#96;evt-&#36;{String(i - 1).padStart(4, '0')}&#96;;
  const valueJson = JSON.stringify({
    eventId,
    eventType,
    schemaVersion: 1,
    occurredAt: '2026-12-14T10:15:00.000Z',
    aggregateId: &#96;EQP-&#36;{201 + (i % 20)}&#96;,
    aggregateVersion: (i % 5) + 1,
    data: { damageFeeVnd: isDamaged ? 150000 : 0, note: 'Kiểm tra thiết bị định kỳ tại phòng lab' },
  });
  streamRecords.push({
    key: &#96;EQP-&#36;{201 + (i % 20)}&#96;,
    headers: {
      'x-event-type': eventType,
      'x-schema-version': '1',
      'x-producer': 'labflow-equipment-svc',
      'x-correlation-id': correlationId,
      'x-causation-id': causationId,
      traceparent: &#96;00-4bf92f3577b34da6a3ce929d0e0e4736-&#36;{String(1000000000000000 + i)}-01&#96;,
    },
    valueRaw: Buffer.from(valueJson, 'utf8'),
  });
}

let parseWithoutHeaders = 0;
let matchedWithoutHeaders = 0;
for (const r of streamRecords) {
  const parsed = JSON.parse(r.valueRaw.toString('utf8'));
  parseWithoutHeaders++;
  if (parsed.eventType === 'EquipmentDamaged') matchedWithoutHeaders++;
}

let parseWithHeaders = 0;
let matchedWithHeaders = 0;
let sampleTrace = null;
for (const r of streamRecords) {
  if (r.headers['x-event-type'] !== 'EquipmentDamaged') continue;
  const parsed = JSON.parse(r.valueRaw.toString('utf8'));
  parseWithHeaders++;
  matchedWithHeaders++;
  if (!sampleTrace) {
    sampleTrace = {
      key: r.key,
      eventId: parsed.eventId,
      correlationId: r.headers['x-correlation-id'],
      causationId: r.headers['x-causation-id'],
    };
  }
}

const savedPct = Math.round(((parseWithoutHeaders - parseWithHeaders) / parseWithoutHeaders) * 100);
console.log(&#96;&#92;n--- PHẦN B: Lọc bằng Kafka Headers vs JSON.parse() toàn bộ (&#36;{TOTAL_RECORDS} bản ghi) ---&#96;);
console.log(&#96;[Không dùng Header] Số lượt JSON.parse=&#36;{parseWithoutHeaders} | Bản ghi khớp=&#36;{matchedWithoutHeaders}&#96;);
console.log(&#96;[Có Kafka Headers]  Số lượt JSON.parse=&#36;{parseWithHeaders} | Bản ghi khớp=&#36;{matchedWithHeaders} | Giảm lượt giải mã=&#36;{savedPct}%&#96;);
console.log(
  &#96;Mẫu truy vết từ Header: key=&#36;{sampleTrace.key} | eventId=&#36;{sampleTrace.eventId} | correlationId=&#36;{sampleTrace.correlationId} | causationId=&#36;{sampleTrace.causationId}&#96;
);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: PARTITIONS=3 | TOTAL_LOANS=24 | HOT_RATIO=0.85

--- PHẦN A: So sánh 3 cách chọn Key (72 bản ghi trên 3 partition) ---
1) Key = eventId (SAI - ngẫu nhiên) | Phân bố=[24, 25, 23] | Partition nóng nhất=35% (min=23, max=25) | Phiếu bị xé nhiều partition=24/24
2) Key = labRoom (SAI - lệch nóng) | Phân bố=[0, 6, 66] | Partition nóng nhất=92% (min=0, max=66) | Phiếu bị xé nhiều partition=0/24
3) Key = loanId  (ĐÚNG - theo thực thể) | Phân bố=[24, 24, 24] | Partition nóng nhất=33% (min=24, max=24) | Phiếu bị xé nhiều partition=0/24

--- PHẦN B: Lọc bằng Kafka Headers vs JSON.parse() toàn bộ (1000 bản ghi) ---
[Không dùng Header] Số lượt JSON.parse=1000 | Bản ghi khớp=50
[Có Kafka Headers]  Số lượt JSON.parse=50 | Bản ghi khớp=50 | Giảm lượt giải mã=95%
Mẫu truy vết từ Header: key=EQP-204 | eventId=evt-0003 | correlationId=corr-req-0 | causationId=evt-0002</div>

<p>Look at Part A first: setting <code>key = eventId</code> spreads traffic nicely (<code>[24, 25, 23]</code>) but tears <strong>24 out of 24 loans</strong> across multiple partitions — destroying ordering completely. Setting <code>key = labRoom</code> keeps loans intact but crams <strong>92% of traffic</strong> into a single hot partition while partition 0 sits idle at <code>0</code>. Choosing the entity key <code>loanId</code> delivers both balanced load (<code>[24, 24, 24]</code>) and <strong>0 split loans</strong>. In Part B, putting <code>x-event-type</code> in Kafka Headers cut deserialization calls by <strong>95%</strong> (50 parses instead of 1,000), while <code>correlationId=corr-req-0</code> and <code>causationId=evt-0002</code> pinpoint both the root request and the exact preceding event that triggered <code>evt-0003</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Throwing unrelated event types (or mixed entity keys) into one "god topic" (<code>all-events</code>).</strong> Mixing <code>UserSignedUp</code>, <code>SensorHeartbeat</code>, and <code>EquipmentDamaged</code> into a single topic forces every consumer to pay network bandwidth for 95% irrelevant traffic, breaks single-schema enforcement in Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), and makes retention and ACL permissions impossible to tune per domain. Even worse, putting events with different keys (<code>loanId</code> vs. <code>equipmentId</code>) into one topic destroys cross-event ordering because Kafka hashes them to different partitions. Only group multiple event types into one topic when they belong to the <strong>same aggregate, share the exact same key, and require strict mutual ordering</strong> — such as <code>EquipmentBorrowed</code> → <code>EquipmentLoanExtended</code> → <code>EquipmentReturned</code> keyed by <code>loanId</code> on <code>labflow.loan.events</code>, while hardware inspections (<code>EquipmentInspected</code>, <code>EquipmentDamaged</code>) live on their own <code>labflow.equipment.events</code> topic keyed by <code>equipmentId</code>. Otherwise, prefer one clear topic per entity or message type — as Cloudflare's Messagebus does with one Protobuf type per topic (Section 6).</p></div>

<h3>4. Record size limits, the Claim-Check pattern, and keeping PII out of immutable logs</h3>
<p>Kafka shines when streaming millions of small records (a few hundred bytes to a few kilobytes) packed tightly into compressed batches (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>, default <code>batch.size=16384</code> bytes) and cached in the OS page cache (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>). Kafka is <strong>not</strong> a file server. Both the producer (<code>max.request.size</code>) and the broker (<code>message.max.bytes</code> at broker level, or <code>max.message.bytes</code> at topic level) enforce a maximum size — roughly around 1 MB in standard defaults — applied to each <strong>compressed record batch</strong>, not just a single uncompressed record (always check the exact defaults for your Kafka 4.x release in the official configuration tables at <code>kafka.apache.org/documentation</code>).</p>
<p>Now imagine LabFlow's equipment-inspection feature: every time a lab technician inspects a returned oscilloscope, they snap a 1.1 MB photo of the screen. If you Base64-encode that image into JSON (~33% inflation → ~1.47 MB) and stuff it into the Kafka Value, three bad things happen at once:</p>
<ol>
  <li><strong>Immediate rejection:</strong> records/batches exceeding the broker cap fail with <code>RecordTooLargeException</code> in Java <code>kafka-clients</code> or <code>KafkaJSProtocolError</code> (type <code>MESSAGE_TOO_LARGE</code>) in KafkaJS.</li>
  <li><strong>Batching collapses:</strong> even smaller 300 KB photos (~400 KB Base64) exceed <code>batch.size=16384</code> by 25×, forcing 1 record per batch and multiplying network round-trips.</li>
  <li><strong>Replication &amp; consumer memory pressure:</strong> with <code>replication.factor=3</code>, every 400 KB record consumes 1.2 MB across broker disks and network links. On the consumer side, memory footprint scales with <strong>assigned partitions × fetch size</strong> (governed by <code>fetch.max.bytes</code> — default 50 MiB — and <code>max.partition.fetch.bytes</code> — default 1 MiB soft limit), while parsing and moving oversized images slows down each <code>poll()</code> loop so consumers easily breach <code>max.poll.interval.ms</code> and trigger unwanted rebalances (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>).</li>
</ol>
<p>The battle-tested solution is the <strong>Claim-Check Pattern</strong> (think of a supermarket luggage locker): you upload the heavy photo once to Object Storage — such as Cloudflare R2 or Amazon S3 (covered in <a href="/courses/object-storage/learn?lessonSlug=os-3-3-signed">Object Storage — Lesson 3.3</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-2-r2-giao-thuc-s3">Cloud AWS — Lesson 2.2</a>) — and publish only the <strong>locker ticket</strong> inside Kafka: <code>bucket</code>, <code>objectKey</code>, <code>contentType</code>, <code>sizeBytes</code>, and a <code>sha256</code> integrity hash. Only consumers that genuinely need the image download it from R2/S3 and verify its hash.</p>

<h4>The immutability rule for Personal Data (PII)</h4>
<p>A Kafka partition is an <strong>append-only log</strong>. You cannot run <code>DELETE FROM topic WHERE user_id = 42</code> when a student exercises their privacy right to delete their account. If you embed raw names, emails, phone numbers, or national IDs inside Fat events retained for 7 days (<code>log.retention.hours=168</code>) or compacted indefinitely, that personal data gets copied into dozens of consumer databases, <strong>DLT topics</strong> (dead-letter topics holding failed records, <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>), and backups. Follow two strict rules (and see <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability — Lesson 7.3 on PII handling</a>; legal requirements will be covered in <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>):</p>
<ul>
  <li><strong>Default — Omit raw PII:</strong> carry opaque IDs (<code>studentId: "STU-108"</code>, <code>inspectorId: "USR-STAFF-10"</code>) in events. Services that truly need to send an email look up the active email address from the Profile/Identity service at send time (and stop immediately if the account was deleted).</li>
  <li><strong>When PII must travel — Crypto-Shredding (key-destruction erasure):</strong> encrypt the sensitive fields with a dedicated <strong>per-user encryption key</strong> stored in a Key Management vault <strong>before</strong> producing to Kafka, and include only the <code>keyId</code> in the event. When the user requests erasure, delete that user's encryption key — every historical copy in Kafka becomes unreadable ciphertext without rewriting a single segment. <em>Two strict limitations:</em> (1) you must encrypt <strong>before</strong> sending (plaintext already written to Kafka cannot be shredded retroactively), and (2) it only works with a separate key per subject/user (a shared global key cannot be deleted for one user without breaking everyone else).</li>
</ul>

<p><strong>Run it yourself — Demo 3 (Node 22+, macOS/Windows/Linux):</strong> This simulation pushes 20 LabFlow inspection reports (15 standard 300 KB photos + 5 high-resolution 1.1 MB photos) against a simulated cap of <code>MAX_RECORD_BYTES=1048576</code> (1 MiB), <code>batch.size=16384</code>, and <code>RF=3</code>. Note that the printed counter label <code>RecordTooLarge</code> is a custom simulation label representing <code>RecordTooLargeException</code> (Java) / <code>KafkaJSProtocolError</code> (<code>MESSAGE_TOO_LARGE</code>, KafkaJS). Compare stuffing Base64 straight into Kafka versus storing images in a mock R2 bucket with Claim-Check + SHA-256 verification. Measured on the authoring machine (macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-5-1-thiet-ke-su-kien/03-mo-phong-kich-thuoc-ban-ghi-va-claim-check.mjs</span>
<span class="tok-comment">// Run: node chay/kafka-5-1-thiet-ke-su-kien/03-mo-phong-kich-thuoc-ban-ghi-va-claim-check.mjs</span>
<span class="tok-comment">// Variation: MAX_RECORD_BYTES=262144 TAMPER_ONE=1 node chay/kafka-5-1-thiet-ke-su-kien/03-mo-phong-kich-thuoc-ban-ghi-va-claim-check.mjs</span>

import crypto from 'node:crypto';

<span class="tok-comment">// Simulation parameters: 1 MiB record cap &amp; batch.size=16384 (16 KiB Kafka 4.x default)</span>
const MAX_RECORD_BYTES = Math.max(65536, Number(process.env.MAX_RECORD_BYTES ?? 1024 * 1024));
const BATCH_SIZE_BYTES = 16384;
const REPLICATION_FACTOR = 3;
const TAMPER_ONE = process.env.TAMPER_ONE === '1';

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot qua 15 giay');
  process.exit(1);
}, 15000);
guard.unref();

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(
  &#96;Tham số: MAX_RECORD_BYTES=&#36;{MAX_RECORD_BYTES} B | batch.size=&#36;{BATCH_SIZE_BYTES} B | RF=&#36;{REPLICATION_FACTOR} | TAMPER_ONE=&#36;{TAMPER_ONE ? 1 : 0}&#96;
);

const inspections = Array.from({ length: 20 }, (_, i) =&gt; {
  const highRes = i % 4 === 0; <span class="tok-comment">// 5 high-res photos (1.1 MB) + 15 standard photos (300 KB)</span>
  const rawPhotoBytes = highRes ? 1_100_000 : 300_000;
  const photoBuffer = Buffer.alloc(rawPhotoBytes, (i + 65) % 256);
  return {
    inspectionId: &#96;INSP-&#36;{String(i + 1).padStart(2, '0')}&#96;,
    equipmentId: &#96;EQP-&#36;{201 + i}&#96;,
    inspectorId: &#96;USR-STAFF-&#36;{10 + (i % 3)}&#96;, <span class="tok-comment">// opaque ID only, NO email/national ID</span>
    condition: highRes ? 'DAMAGED_SCREEN' : 'OK',
    photoBuffer,
  };
});

function simulateKafkaProduce(records) {
  let accepted = 0;
  let rejectedTooLarge = 0;
  let totalLogBytes = 0;
  let batches = 0;
  let currentBatchBytes = 0;

  for (const r of records) {
    const size = Buffer.byteLength(r.valueJson, 'utf8');
    if (size &gt; MAX_RECORD_BYTES) {
      rejectedTooLarge++;
      continue;
    }
    accepted++;
    totalLogBytes += size;
    if (currentBatchBytes === 0) {
      batches++;
      currentBatchBytes = size;
    } else if (currentBatchBytes + size &lt;= BATCH_SIZE_BYTES) {
      currentBatchBytes += size;
    } else {
      batches++;
      currentBatchBytes = size;
    }
  }
  return {
    accepted,
    rejectedTooLarge,
    totalLogBytes,
    replicatedBytes: totalLogBytes * REPLICATION_FACTOR,
    batches,
    avgRecordsPerBatch: batches &gt; 0 ? Number((accepted / batches).toFixed(2)) : 0,
  };
}

<span class="tok-comment">// WRONG: inline Base64 image directly inside the Kafka JSON payload</span>
const inlineRecords = inspections.map((ins) =&gt; ({
  key: ins.equipmentId,
  valueJson: JSON.stringify({
    eventId: &#96;evt-inline-&#36;{ins.inspectionId}&#96;,
    eventType: 'EquipmentInspected',
    schemaVersion: 1,
    occurredAt: '2026-12-14T11:00:00.000Z',
    aggregateId: ins.equipmentId,
    data: {
      inspectionId: ins.inspectionId,
      inspectorId: ins.inspectorId,
      condition: ins.condition,
      photoBase64: ins.photoBuffer.toString('base64'),
    },
  }),
}));
const inlineStats = simulateKafkaProduce(inlineRecords);

<span class="tok-comment">// RIGHT: Claim-Check Pattern (store image in R2 object store, send pointer + SHA-256)</span>
const r2ObjectStore = new Map();
const claimCheckRecords = inspections.map((ins) =&gt; {
  const objectKey = &#96;inspections/2026/12/&#36;{ins.inspectionId}.jpg&#96;;
  const sha256 = crypto.createHash('sha256').update(ins.photoBuffer).digest('hex');
  r2ObjectStore.set(objectKey, Buffer.from(ins.photoBuffer));
  return {
    key: ins.equipmentId,
    valueJson: JSON.stringify({
      eventId: &#96;evt-cc-&#36;{ins.inspectionId}&#96;,
      eventType: 'EquipmentInspected',
      schemaVersion: 1,
      occurredAt: '2026-12-14T11:00:00.000Z',
      aggregateId: ins.equipmentId,
      data: {
        inspectionId: ins.inspectionId,
        inspectorId: ins.inspectorId,
        condition: ins.condition,
        photoRef: { bucket: 'labflow-inspections', objectKey, contentType: 'image/jpeg', sizeBytes: ins.photoBuffer.length, sha256 },
      },
    }),
  };
});
const ccStats = simulateKafkaProduce(claimCheckRecords);

if (TAMPER_ONE) {
  const corrupted = r2ObjectStore.get('inspections/2026/12/INSP-01.jpg');
  corrupted[0] = corrupted[0] ^ 0xff;
}

let checksumOk = 0;
let checksumMismatch = 0;
for (const r of claimCheckRecords) {
  const ref = JSON.parse(r.valueJson).data.photoRef;
  const actualHash = crypto.createHash('sha256').update(r2ObjectStore.get(ref.objectKey)).digest('hex');
  if (actualHash === ref.sha256) checksumOk++;
  else checksumMismatch++;
}

const inlineAvgBytes = inlineStats.accepted &gt; 0 ? Math.round(inlineStats.totalLogBytes / inlineStats.accepted) : 0;
const ccAvgBytes = ccStats.accepted &gt; 0 ? Math.round(ccStats.totalLogBytes / ccStats.accepted) : 0;
const perRecordRatio =
  inlineStats.accepted &gt; 0 &amp;&amp; ccStats.accepted &gt; 0
    ? Math.round((inlineStats.totalLogBytes / inlineStats.accepted) / (ccStats.totalLogBytes / ccStats.accepted))
    : 0;

const ratioText =
  inlineStats.accepted &gt; 0
    ? &#96;TB mỗi bản ghi lọt qua: Base64=&#36;{inlineAvgBytes} B/rec vs Claim-Check=&#36;{ccAvgBytes} B/rec (~&#36;{perRecordRatio} lần nhỏ hơn mỗi bản ghi)&#96;
    : &#96;Cách nhét Base64 bị từ chối toàn bộ 20/20 bản ghi (0 bản ghi lọt qua)&#96;;

console.log('&#92;n--- KẾT QUẢ SO SÁNH (20 biên bản kiểm tra thiết bị) ---');
console.log(&#96;[SAI - Nhét Base64 vào Kafka]  Chấp nhận=&#36;{inlineStats.accepted}/20 | Từ chối (nhãn mô phỏng: RecordTooLarge)=&#36;{inlineStats.rejectedTooLarge}/20 | Log=&#36;{inlineStats.totalLogBytes} B | RF=3 tổng=&#36;{inlineStats.replicatedBytes} B | Số lô=&#36;{inlineStats.batches} (&#36;{inlineStats.avgRecordsPerBatch} rec/lô)&#96;);
console.log(&#96;[ĐÚNG - Claim-Check + R2]      Chấp nhận=&#36;{ccStats.accepted}/20 | Từ chối (nhãn mô phỏng: RecordTooLarge)=&#36;{ccStats.rejectedTooLarge}/20 | Log=&#36;{ccStats.totalLogBytes} B | RF=3 tổng=&#36;{ccStats.replicatedBytes} B | Số lô=&#36;{ccStats.batches} (&#36;{ccStats.avgRecordsPerBatch} rec/lô)&#96;);
console.log(&#96;So sánh: &#36;{ratioText} | Consumer kiểm SHA-256: khớp=&#36;{checksumOk}/20, lệch=&#36;{checksumMismatch}/20&#96;);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: MAX_RECORD_BYTES=1048576 B | batch.size=16384 B | RF=3 | TAMPER_ONE=0

--- KẾT QUẢ SO SÁNH (20 biên bản kiểm tra thiết bị) ---
[SAI - Nhét Base64 vào Kafka]  Chấp nhận=15/20 | Từ chối (nhãn mô phỏng: RecordTooLarge)=5/20 | Log=6003660 B | RF=3 tổng=18010980 B | Số lô=15 (1 rec/lô)
[ĐÚNG - Claim-Check + R2]      Chấp nhận=20/20 | Từ chối (nhãn mô phỏng: RecordTooLarge)=0/20 | Log=8765 B | RF=3 tổng=26295 B | Số lô=1 (20 rec/lô)
So sánh: TB mỗi bản ghi lọt qua: Base64=400244 B/rec vs Claim-Check=438 B/rec (~913 lần nhỏ hơn mỗi bản ghi) | Consumer kiểm SHA-256: khớp=20/20, lệch=0/20</div>

<p>The contrast is stark: inlining Base64 dropped <strong>5 out of 20 reports</strong> outright, bloated replicated storage to <strong>18.01 MB</strong> (<strong>6.00 MB</strong> in the log for just the 15 surviving records, averaging <strong>400,244 B/record</strong>), and destroyed batching (<strong>1 record/batch</strong>). With Claim-Check, all <strong>20/20 records</strong> landed in <strong>1 single batch</strong> totaling just <strong>8.77 KB</strong> (<strong>438 B/record</strong> — <strong>~913× smaller per record</strong>), with end-to-end SHA-256 verification ensuring the object in R2 was not corrupted or silently overwritten.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Let's just raise <code>message.max.bytes</code> to 50 MB so the file fits!"</strong> Raising broker and producer limits (which apply per <strong>compressed record batch</strong>, not per raw record) to cram multi-megabyte blobs into Kafka creates a painful chain reaction: (1) you must coordinate and sync <code>max.request.size</code> (producer), <code>message.max.bytes</code> (broker) / <code>max.message.bytes</code> (topic-level), <code>replica.fetch.max.bytes</code> (inter-broker replication), and <code>max.partition.fetch.bytes</code> / <code>fetch.max.bytes</code> (every consumer) — since Kafka 0.10.1 (KIP-74) fetch caps are soft limits (the first oversized batch is still returned so clients do not deadlock permanently), yet mismatched settings still force tedious cross-team reconfiguration, break batching, and trigger sharp memory/GC pressure; (2) JVM brokers and consumers suffer GC pauses when allocating huge byte buffers; (3) multi-megabyte batches evict hot data from the OS page cache, slowing down every other topic on the cluster. Keep Kafka records small and put binary blobs in Object Storage.</p></div>

<h3>5. Production-grade Kafka 4.x code: Node.js (KafkaJS) and Java (kafka-clients / Spring Kafka)</h3>
<p>The two snippets below show how to construct and consume well-structured event records with explicit keys, Kafka Headers, Claim-Check references, and header-first filtering on a real Apache Kafka 4.x cluster. <em>(Not executed inside this lesson — requires a local Kafka broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; the identical key, header, and Claim-Check behavior ran in Demos 1–3 above.)</em></p>

<h4>Node.js (KafkaJS + TypeScript) — Event factory and header-first consumer</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Real KafkaJS code (not executed here — requires broker from Lesson 0.2; details in Lesson 6.3)</span>
<span class="tok-comment">// Note: check KafkaJS maintenance status on GitHub/npm or consider @confluentinc/kafka-javascript</span>
import { Kafka, CompressionTypes, type Message } from 'kafkajs';
import crypto from 'node:crypto';

interface EquipmentInspectedData {
  inspectionId: string;
  equipmentId: string;
  inspectorId: string; <span class="tok-comment">// opaque staff ID, never raw email/CCCD</span>
  condition: 'OK' | 'DAMAGED_SCREEN' | 'MISSING_PART';
  photoRef: {
    bucket: string;
    objectKey: string;
    contentType: string;
    sizeBytes: number;
    sha256: string;
  };
}

function buildEquipmentEventRecord(args: {
  eventType: string;
  aggregateId: string;
  aggregateVersion: number;
  correlationId: string;
  causationId: string;
  traceparent: string;
  data: EquipmentInspectedData;
}): Message {
  const eventId = crypto.randomUUID();
  const occurredAt = new Date().toISOString(); <span class="tok-comment">// always UTC ISO-8601</span>

  return {
    key: args.aggregateId, <span class="tok-comment">// immutable entity key -&gt; preserves per-equipment order</span>
    headers: {
      'x-event-type': args.eventType,
      'x-schema-version': '1',
      'x-producer': 'labflow-equipment-svc',
      'x-correlation-id': args.correlationId,
      'x-causation-id': args.causationId,
      traceparent: args.traceparent,
      'content-type': 'application/json',
    },
    value: JSON.stringify({
      eventId,
      eventType: args.eventType,
      schemaVersion: 1,
      occurredAt,
      producer: 'labflow-equipment-svc',
      aggregateId: args.aggregateId,
      aggregateVersion: args.aggregateVersion,
      data: args.data,
    }),
  };
}

async function runExample() {
  const kafka = new Kafka({ clientId: 'labflow-equipment-svc', brokers: ['127.0.0.1:9092'] });
  const producer = kafka.producer({ idempotent: true });
  await producer.connect();

  const record = buildEquipmentEventRecord({
    eventType: 'EquipmentInspected',
    aggregateId: 'EQP-204',
    aggregateVersion: 4,
    correlationId: 'corr-req-91',
    causationId: 'evt-return-882',
    traceparent: '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01',
    data: {
      inspectionId: 'INSP-04',
      equipmentId: 'EQP-204',
      inspectorId: 'USR-STAFF-11',
      condition: 'DAMAGED_SCREEN',
      photoRef: {
        bucket: 'labflow-inspections',
        objectKey: 'inspections/2026/12/INSP-04.jpg',
        contentType: 'image/jpeg',
        sizeBytes: 1100000,
        sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      },
    },
  });

  await producer.send({
    topic: 'labflow.equipment.events',
    acks: -1, <span class="tok-comment">// acks=all</span>
    compression: CompressionTypes.GZIP,
    messages: [record],
  });

  <span class="tok-comment">// Safe reader for KafkaJS IHeaders (Buffer | string | (Buffer | string)[] | undefined)</span>
  const readHeader = (v: Buffer | string | (Buffer | string)[] | undefined): string | undefined =&gt; {
    if (v === undefined) return undefined;
    const first = Array.isArray(v) ? v[0] : v;
    if (first === undefined) return undefined;
    return Buffer.isBuffer(first) ? first.toString('utf8') : String(first);
  };

  <span class="tok-comment">// Consumer filters by Kafka Header BEFORE calling JSON.parse()</span>
  <span class="tok-comment">// Note: fromBeginning: true so this fresh group still reads the record we just sent above</span>
  const consumer = kafka.consumer({ groupId: 'cg-damage-billing' });
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.equipment.events', fromBeginning: true });
  await consumer.run({
    eachMessage: async ({ message }) =&gt; {
      const eventType = readHeader(message.headers?.['x-event-type']);
      if (eventType !== 'EquipmentInspected') return; <span class="tok-comment">// skip without JSON.parse()</span>

      const correlationId = readHeader(message.headers?.['x-correlation-id']) ?? 'unknown';
      const payload = JSON.parse(message.value?.toString('utf8') ?? '{}');
      console.log({ correlationId, eventId: payload.eventId, condition: payload.data?.condition });
    },
  });
}</code></pre>

<h4>Java (<code>kafka-clients</code> ProducerRecord + Spring Kafka <code>@KafkaListener</code> with <code>@Header</code>)</h4>
<pre><code class="language-java"><span class="tok-comment">// Real Java kafka-clients + Spring Kafka preview (not executed here — requires broker from Lesson 0.2;</span>
<span class="tok-comment">// full Spring Boot setup covered in Lesson 6.1)</span>
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.common.header.internals.RecordHeader;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import java.nio.charset.StandardCharsets;
import java.util.List;

public class EquipmentEventAdapter {
  private final KafkaTemplate&lt;String, String&gt; kafkaTemplate;

  public EquipmentEventAdapter(KafkaTemplate&lt;String, String&gt; kafkaTemplate) {
    this.kafkaTemplate = kafkaTemplate;
  }

  public void publishInspected(String equipmentId, String correlationId, String causationId, String jsonPayload) {
    var headers = List.&lt;org.apache.kafka.common.header.Header&gt;of(
        new RecordHeader("x-event-type", "EquipmentInspected".getBytes(StandardCharsets.UTF_8)),
        new RecordHeader("x-schema-version", "1".getBytes(StandardCharsets.UTF_8)),
        new RecordHeader("x-producer", "labflow-equipment-svc".getBytes(StandardCharsets.UTF_8)),
        new RecordHeader("x-correlation-id", correlationId.getBytes(StandardCharsets.UTF_8)),
        new RecordHeader("x-causation-id", causationId.getBytes(StandardCharsets.UTF_8))
    );
    var record = new ProducerRecord&lt;&gt;("labflow.equipment.events", null, equipmentId, jsonPayload, headers);
    kafkaTemplate.send(record);
  }

  @KafkaListener(topics = "labflow.equipment.events", groupId = "cg-damage-billing")
  public void onEvent(
      @Header("x-event-type") String eventType,
      @Header(name = "x-correlation-id", required = false) String correlationId,
      @Payload String rawJson) {
    if (!"EquipmentInspected".equals(eventType)) {
      return; <span class="tok-comment">// cheap header filter before deserializing domain DTO</span>
    }
    <span class="tok-comment">// Deserialize DTO, verify photoRef.sha256 only if damage review needs the R2 image</span>
  }
}</code></pre>

<h3>6. "What if…", real-world evidence, lessons from cuongthai.com, and the attacker's angle</h3>

<h4>Four "What if…" scenarios every backend engineer hits sooner or later</h4>
<ol>
  <li><strong>What if you serialize your Prisma model or JPA Entity straight into Kafka?</strong> Internal database columns (<code>passwordHash</code>, <code>internalNotes</code>, <code>deletedAt</code>) leak onto a shared event bus, and any routine DB migration that renames a column immediately breaks downstream consumers across other teams. Always map to an explicit <strong>Event DTO</strong> dedicated to the external contract.</li>
  <li><strong>What if a producer formats <code>occurredAt</code> in local time without timezone (<code>"2026-12-14 09:00:00"</code>)?</strong> Your laptop in Vietnam runs UTC+7 while your production container runs UTC — every event shifts by 7 hours, corrupting time-window aggregations (<a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Lesson 8.2</a>) and audit logs. Always emit UTC ISO-8601 with trailing <code>Z</code> or UTC Unix epoch milliseconds.</li>
  <li><strong>What if a consumer trusts Kafka's record <code>Timestamp</code> instead of business <code>occurredAt</code>?</strong> When an Outbox relay (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Lesson 7.3</a>) pauses for 10 minutes during maintenance, Kafka's <code>LogAppendTime</code> stamps 10:10 even though the student returned the device at 10:00. Keep <code>occurredAt</code> in the payload as the single source of truth for business time.</li>
  <li><strong>What if an entity is deleted and the topic uses log compaction?</strong> You emit a <strong>Tombstone record</strong> — a record with the entity's <code>key</code> and <code>value = null</code> — telling Kafka's log cleaner to purge earlier snapshots of that key after the deletion grace window. You will build and test compaction and tombstones hands-on in <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>.</li>
</ol>

<h4>Real-world engineering evidence (with official source)</h4>
<div class="callout ok"><p><strong>Cloudflare Engineering Blog (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Cloudflare has operated Kafka in production since 2014, growing to 14 clusters and roughly 330 nodes processing more than one trillion inter-service messages over eight years. One of the core design rules of their internal <strong>Messagebus</strong> cluster is enforcing <strong>one single Protobuf message type per topic</strong>. That strict payload discipline prevents schema chaos across hundreds of services and lets every consumer know the exact shape of every record on a topic before reading a single byte.</p></div>

<h4>Real lessons from <code>cuongthai.com</code></h4>
<div class="note-ct">
  <p><strong>1. Why <code>cuongthai.com</code> stores images and videos on Cloudflare R2 instead of PostgreSQL/Redis:</strong> The live architecture of <code>cuongthai.com</code> puts heavy media blobs on Cloudflare R2 (zero egress fee) while keeping lightweight references and metadata in PostgreSQL and Redis. The Claim-Check pattern on Kafka applies that exact same boundary: keep the messaging log lean and push heavy binaries to object storage.</p>
  <p><strong>2. A common incident (dev/test leaking into production R2 and real emails):</strong> Running dev/test code with live credentials left test files inside the production R2 bucket and sent real report emails to fake addresses, triggering dozens of bounces. <em>Applied to Kafka event design:</em> never rely solely on topic names to separate environments — stamp an explicit <code>x-env</code> / <code>x-producer</code> header, keep dev and prod clusters/buckets physically isolated, and never embed raw email addresses in event payloads so a rogue consumer cannot blast external users.</p>
  <p><strong>3. Incident on 19–20/08/2026 (overlapping desktop app releases):</strong> Multiple sessions triggered releases concurrently, bumping version numbers 11 times in 4.5 hours and building one version twice on top of itself. <em>Applied to event contracts:</em> every state-changing event must carry a strictly monotonic <code>aggregateVersion</code> plus <code>eventId</code>, <code>correlationId</code>, and <code>causationId</code> so you can both guard against stale overwrites and trace exactly which workflow triggered each version bump.</p>
</div>

<h4>The attacker's angle (hypothetical scenarios &amp; defenses)</h4>
<div class="callout danger">
  <p><strong>Hypothetical Scenario 1 — PII Harvesting from an Immutable Event Log:</strong> Suppose an attacker compromises a low-privilege analytics microservice that only needs equipment-utilization statistics, yet subscribes to a shared fat-event topic where the producer lazily dumped student full names, emails, phone numbers, and national IDs. The attacker never touches the primary PostgreSQL database — they simply spin up a fresh consumer group with <code>auto.offset.reset=earliest</code> and harvest 7 days of personal data straight off Kafka. <strong>Defense:</strong> ban raw PII from shared topics by default, enforce least-privilege topic ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), and use Crypto-Shredding if sensitive fields must traverse Kafka.</p>
  <p><strong>Hypothetical Scenario 2 — Payload Bomb &amp; Header Spoofing:</strong> A public API accepts an unbounded <code>note</code> field (multi-megabyte text) or blindly copies incoming HTTP headers (<code>x-tenant-id</code>, <code>x-event-type</code>) into Kafka Headers. A malicious client submits a 2 MB note to trigger <code>RecordTooLargeException</code> (Java <code>kafka-clients</code>) or <code>KafkaJSProtocolError</code> with type <code>MESSAGE_TOO_LARGE</code> (KafkaJS) across producers, or injects a forged <code>x-event-type</code> to route a harmless action into a billing consumer. <strong>Defense:</strong> validate maximum field sizes at the HTTP edge (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design — Lesson 2.2</a>) and generate every Kafka Header exclusively from trusted server-side state.</p>
</div>

<h3>How companies do it in production</h3>
<ul>
  <li><strong>Treat every event payload like a public REST API:</strong> changing or removing a field requires a Pull Request reviewed by data/domain owners and tracked in an <strong>Event Catalog</strong> (documenting topic name, key, headers, schema, retention, and owner team).</li>
  <li><strong>Strict separation between DB Entity and Event DTO:</strong> linting rules or architecture tests block importing Prisma/JPA entity classes inside Kafka producer modules so accidental DB schema coupling cannot ship.</li>
  <li><strong>Shared internal messaging SDK:</strong> instead of letting every developer hand-craft headers differently, platform teams ship a thin wrapper library that automatically attaches <code>x-event-type</code>, <code>x-schema-version</code>, <code>x-producer</code>, <code>x-correlation-id</code>, <code>x-causation-id</code>, and W3C <code>traceparent</code> on produce, and validates them on consume.</li>
  <li><strong>Automated CI guardrails for PII and payload size:</strong> unit tests assert that serialized sample events stay well under a strict team budget (for example, a few KB) and contain no forbidden field names like <code>password</code>, <code>token</code>, or <code>citizenId</code> — before enforcing binary schemas with Schema Registry in <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>.</li>
</ul>

<p>When debugging headers, keys, and timestamps on your own local Kafka cluster (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>), engineers inspect all four compartments at once with <code>kafka-console-consumer.sh</code> <em>(not executed here — requires a running broker on your machine)</em>. The printed columns appear in fixed order: <strong>column 1 = Timestamp</strong>, <strong>column 2 = Headers</strong> (comma-separated), <strong>column 3 = Key</strong>, and <strong>column 4 = Value</strong>. Note that <code>--property key.separator=" | "</code> <strong>only separates Key from Value</strong>; the preceding fields (Timestamp, Headers, Key) remain <strong>tab-separated</strong>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Inspect all 4 record compartments (Timestamp, Headers, Key, Value) on a real Kafka broker</span>
kafka-console-consumer.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --topic labflow.equipment.events &#92;
  --from-beginning &#92;
  --property print.timestamp=true &#92;
  --property print.headers=true &#92;
  --property print.key=true &#92;
  --property key.separator=" | "</code></pre>

<pre><code class="language-text"># Output format illustration (not live broker output) — &lt;TAB&gt; separates Timestamp, Headers, and Key; " | " separates Key and Value:
CreateTime:1797246000123	x-event-type:EquipmentInspected,x-schema-version:1,x-correlation-id:corr-req-91	EQP-204 | {"eventId":"9f3c7e1a-...","eventType":"EquipmentInspected","aggregateId":"EQP-204","aggregateVersion":4}</code></pre>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] What is the difference between an Event and a Command in Kafka? Give a concrete example.</strong>
    <ul>
      <li><em>Model answer:</em> An Event is an immutable past-tense fact that already occurred (<code>EquipmentReturned</code>) broadcast to zero or many independent consumer groups. A Command is an imperative order aimed at one specific owner (<code>SendReturnEmail</code>), who may reject it. Putting commands on shared Kafka topics tightly couples the producer to every downstream service.</li>
      <li><em>Follow-up "why":</em> "Can you ever put a command in Kafka at all?" — Yes, only on a private intake topic owned by a single target service when you need buffering and per-key ordering, never mixed into public domain events.</li>
      <li><em>Common mistake:</em> Answering only "Event is async, Command is HTTP sync" — both can be asynchronous; the real difference is <strong>intent, ownership, and coupling</strong>.</li>
    </ul>
  </li>
  <li><strong>[Junior] Thin event vs. Fat event (Event-Carried State Transfer) — which one do you default to in Kafka and why?</strong>
    <ul>
      <li><em>Model answer:</em> Default to Fat (ECST) carrying a self-contained snapshot of non-sensitive domain fields at <code>occurredAt</code>. Thin events trigger callback storms across multiple consumer groups and cause lagged or replaying consumers to read the <em>current</em> DB state instead of the state when the event occurred. Use Thin only for highly sensitive records requiring live authorization checks on every read.</li>
      <li><em>Follow-up "why":</em> "Why not send only changed fields (Delta) to save bandwidth?" — Because when a new consumer joins after retention cleanup, or when log compaction runs, partial diffs cannot reconstruct the full entity state.</li>
      <li><em>Common mistake:</em> Saying "Always use Thin to save Kafka disk space" without factoring in multi-group fan-out, replay storms, and lag consistency.</li>
    </ul>
  </li>
  <li><strong>[Mid-level · 1–2 years] Which fields belong in Kafka Headers vs. the Value, and why do we need both <code>correlationId</code> and <code>causationId</code>?</strong>
    <ul>
      <li><em>Model answer:</em> Headers hold transport, routing, and tracing metadata (<code>x-event-type</code>, <code>x-schema-version</code>, <code>traceparent</code>, <code>x-correlation-id</code>, <code>x-causation-id</code>) so consumers and proxies can filter/trace without deserializing the Value. Business facts and <code>eventId</code>/<code>occurredAt</code>/<code>aggregateVersion</code> stay in the Value so records remain self-contained if exported without headers. <code>correlationId</code> ties an entire end-to-end request flow together, while <code>causationId</code> names the immediate parent event that triggered this step.</li>
      <li><em>Follow-up "why":</em> "Why not rely on Kafka's built-in record timestamp instead of <code>occurredAt</code>?" — Because outbox/CDC relays or retries can append a record minutes after the real business action happened.</li>
      <li><em>Common mistake:</em> Confusing <code>correlationId</code> with <code>eventId</code> (making every hop generate a new <code>correlationId</code>, which destroys end-to-end tracing).</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ years] A feature needs to publish events that include a 20 MB inspection PDF and user contact details, while complying with user data deletion requests. How do you design the payload?</strong>
    <ul>
      <li><em>Model answer:</em> Never raise <code>message.max.bytes</code> to 20 MB and never write raw PII into the immutable log. Apply the <strong>Claim-Check Pattern</strong>: upload the 20 MB PDF to Object Storage (R2/S3) and send only <code>{ bucket, objectKey, sizeBytes, sha256 }</code> in Kafka so batching, replication, and page cache stay fast. For PII, transmit only an opaque <code>userId</code> (consumers fetch active contact info on demand) — or apply <strong>Crypto-Shredding</strong> (per-user encryption key destroyed on erasure request) if the sensitive fields must be embedded.</li>
      <li><em>Follow-up "why":</em> "What happens if the producer uploads to R2 and crashes before publishing to Kafka?" — You get an orphan object in R2 (cleaned up by object lifecycle expiration rules — see <a href="/courses/object-storage/learn?lessonSlug=os-6-3-orphans">Object Storage — Lesson 6.3</a>), which is much safer than publishing a Kafka event pointing to an object that does not exist yet! Always upload first, then write the Outbox/Kafka record.</li>
      <li><em>Common mistake:</em> Suggesting "just compress the 20 MB PDF with zstd and raise <code>message.max.bytes</code>" or "run a script to delete the user's records from the Kafka partition".</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Amplify the Thin-event callback storm:</strong> Run Demo 1 with 6 consumer groups and 50% lag: <code>CONSUMER_GROUPS=6 LAG_RATIO=0.5 node chay/kafka-5-1-thiet-ke-su-kien/01-mo-phong-lenh-vs-su-kien-va-fat-thin.mjs</code>. Compare the number of reverse HTTP calls (jumps from 600 to 900) and lag-induced wrong reads (jumps from 60 to 75) against Fat (ECST), which stays at 0/0.</li>
    <li><strong>Expose a hot partition at higher scale:</strong> Run Demo 2 with 6 partitions and 90% traffic in one lab room: <code>PARTITIONS=6 HOT_RATIO=0.9 node chay/kafka-5-1-thiet-ke-su-kien/02-mo-phong-key-header-va-truy-vet.mjs</code>. Count how many partitions sit completely idle (<code>0</code> records) under <code>key = labRoom</code> versus balanced load under <code>key = loanId</code>.</li>
    <li><strong>Break the broker size cap &amp; trigger SHA-256 tamper detection:</strong> Run Demo 3 with a tighter 256 KiB cap and 1 corrupted object byte: <code>MAX_RECORD_BYTES=262144 TAMPER_ONE=1 node chay/kafka-5-1-thiet-ke-su-kien/03-mo-phong-kich-thuoc-ban-ghi-va-claim-check.mjs</code>. Confirm that inlining Base64 fails <code>20/20</code> records while Claim-Check lands <code>20/20</code> records in 1 batch and catches the tampered object (<code>lệch=1/20</code>).</li>
    <li><strong>Design a LabFlow event contract on paper:</strong> Draft the 4 Kafka compartments (<code>Key</code>, <code>Headers</code>, <code>Value</code>, <code>Timestamp</code>) for a new LabFlow event <code>LabBookingCheckedIn</code> (when a student scans their QR code at a lab door and an optional doorway photo is archived). Verify: past-tense name, immutable entity key, UTC <code>occurredAt</code>, <code>aggregateVersion</code>, Claim-Check pointer for the photo, and zero raw email/phone/CCCD in the Value.</li>
  </ol>
  <p><strong>Done when:</strong> All three command variations run cleanly on your machine matching the numbers above (900 HTTP callbacks and 75 lag errors in Demo 1; 4 idle partitions for <code>labRoom</code> in Demo 2; <code>20/20</code> rejected under the simulation label <code>RecordTooLarge</code> and <code>lệch=1/20</code> in Demo 3), and your <code>LabBookingCheckedIn</code> contract passes every item in the checklist.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event vs. Command</span><span class="v">An event is an immutable past-tense fact broadcast to many readers; a command is an imperative instruction targeting one owner who can reject it.</span></div>
  <div class="kv"><span class="k">Thin Event (Notification)</span><span class="v">Minimal payload carrying only IDs, forcing consumers to query the source API for details.</span></div>
  <div class="kv"><span class="k">Fat Event / ECST</span><span class="v">Event-Carried State Transfer — embeds a self-contained domain snapshot at event time so consumers need zero callbacks even when lagged or replaying.</span></div>
  <div class="kv"><span class="k">Delta Event</span><span class="v">Payload containing only changed fields; compact but unable to rebuild full state if earlier log segments expire.</span></div>
  <div class="kv"><span class="k">Kafka Headers</span><span class="v">Key-value metadata attached outside the Value (<code>x-event-type</code>, <code>traceparent</code>, <code>x-correlation-id</code>) enabling routing and tracing without deserializing the body.</span></div>
  <div class="kv"><span class="k">Correlation ID &amp; Causation ID</span><span class="v"><code>correlationId</code> groups an entire cross-service workflow; <code>causationId</code> identifies the exact parent event or request that triggered this record.</span></div>
  <div class="kv"><span class="k">Claim-Check Pattern</span><span class="v">Storing large binary payloads (images, PDFs) in Object Storage (R2/S3) and publishing only a small reference plus SHA-256 hash in Kafka.</span></div>
  <div class="kv"><span class="k">Crypto-Shredding</span><span class="v">Encrypting sensitive fields before producing with a dedicated per-user key so deleting that key renders historical immutable log copies unreadable.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Publish <strong>past-tense Events</strong> (confirmed facts) on shared Kafka topics rather than Commands — one fact published once serves any number of independent consumer groups without changing the producer.</li>
  <li>Default to <strong>Fat Events (ECST)</strong> containing a clean domain snapshot at <code>occurredAt</code>; Thin events multiply reverse HTTP traffic across consumer groups and return wrong future states under consumer lag.</li>
  <li>Use all four Kafka record compartments deliberately: <strong>immutable entity ID in Key</strong> (ordering + even distribution), <strong>routing/tracing metadata in Headers</strong> (skip unwanted records before <code>JSON.parse()</code>), <strong>self-contained business state in Value</strong>, and never confuse broker <code>Timestamp</code> with business <code>occurredAt</code>.</li>
  <li>Every production event needs core identity and traceability fields: <code>eventId</code>, <code>eventType</code>, <code>schemaVersion</code>, UTC <code>occurredAt</code>, <code>producer</code>, <code>aggregateId</code>, <code>aggregateVersion</code>, <code>correlationId</code>, <code>causationId</code>, and <code>traceparent</code>.</li>
  <li>Never cram multi-megabyte files or raw PII into Kafka: use the <strong>Claim-Check Pattern</strong> (Object Storage + SHA-256) to preserve batching and replication health, and keep personal data out of immutable logs (opaque IDs or Crypto-Shredding).</li>
  <li>Next steps in Chapter 5: sizing partitions and naming topics (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>), enforcing contracts with Avro/Protobuf and Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), and tuning retention and log compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>).</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative reference for record format (key, headers, value, timestamp) and broker/producer/consumer size configurations (<code>message.max.bytes</code>, <code>max.request.size</code>, <code>batch.size</code>).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to Process 1 Trillion Messages (2022)</span><span class="lc-sub">Real production architecture across 14 clusters and ~330 nodes, including why Cloudflare's Messagebus enforces one Protobuf message type per topic.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Event Design &amp; Architecture Patterns</span><span class="lc-sub">Practical guides on Event-Carried State Transfer, Claim-Check, single-event vs. multi-event topics, and Kafka record headers.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation (Node.js)</span><span class="lc-sub">Official API reference for producing messages with keys, headers, compression, and consuming record buffers in Node.js/TypeScript.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official reference for <code>KafkaTemplate</code>, <code>ProducerRecord</code> headers, and reading Kafka headers cleanly with <code>@Header</code> in <code>@KafkaListener</code>.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Thiết kế topic và sự kiện</span>
<h2>Thiết kế nội dung sự kiện: biến bản ghi Kafka thành hợp đồng bền vững, tự đủ thay vì vỏ bọc RPC mong manh</h2>
<p class="lead">Từ Chương 1 đến Chương 4, bạn đã nắm cách broker Kafka lưu partition trên đĩa, cách producer ghi bền, cách consumer group chia việc và cách xử lý thử lại cùng dead-letter topic mà không làm xáo trộn dữ liệu. Sang Chương 5, ta bước lên một tầng cao hơn: <strong>bên trong mỗi bản ghi Kafka (Kafka record) bạn bắn đi thực sự nên chứa những gì?</strong> Thiết kế nội dung sự kiện (payload — phần dữ liệu mang theo) cẩu thả sẽ âm thầm làm hỏng cả công ty: lệnh đội lốt sự kiện trói chặt các dịch vụ với nhau, sự kiện quá mỏng gây bão gọi ngược API mỗi khi consumer phát lại (replay), chọn key ngẫu nhiên làm vỡ thứ tự, còn nhồi ảnh gốc hay dữ liệu cá nhân (PII — Personally Identifiable Information) vào cuốn sổ bất biến sẽ biến một lần bảo trì bình thường thành sự cố rò rỉ dữ liệu. Học xong bài này, bạn tách bạch rạch ròi <strong>sự kiện vs lệnh</strong>, chọn có cơ sở giữa <strong>mỏng (thin), dày mang trạng thái (fat / ECST), phần đổi (delta) và phiếu gửi đồ (claim-check)</strong>, đặt đúng từng trường bắt buộc vào 4 ngăn <strong>Key, Headers, Value, Timestamp</strong>, và tận mắt thấy từng lỗi thiết kế vỡ ra sao qua 3 mô phỏng chạy thật.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API &amp; System Design — Bài 10.3 (Hợp đồng sự kiện: thiết kế payload, phiên bản và consumer idempotent)</a>: phong bì chuẩn CloudEvents 1.0 (<code>id</code>, <code>source</code>, <code>specversion</code>, <code>type</code>), người đọc dễ tính (tolerant reader), tài liệu hợp đồng AsyncAPI và đánh đổi gọi ngược HTTP cơ bản giữa sự kiện mỏng và dày. Bài này <strong>không</strong> giảng lại phần nền đó — mà đi sâu trọn vẹn vào <strong>mô hình bản ghi của Apache Kafka và nhật ký nhiều nhóm đọc</strong>: sự kiện vs lệnh trên nhiều consumer group, mỏng vs mang trạng thái vs phần đổi khi có consumer lag và replay, thiết kế khoá sự kiện (key) theo thực thể, dùng Kafka Headers lọc không cần giải mã JSON, giới hạn kích thước bản ghi với mẫu Claim-Check, và giữ PII ra khỏi nhật ký chỉ ghi nối.</p></div>

<h3>1. Sự kiện (Event) vs Lệnh (Command): vì sao gọi sai tên kéo hỏng cả kiến trúc Kafka</h3>
<p>Hãy tưởng tượng hai tờ giấy trong văn phòng quản lý phòng lab ở trường. Tờ thứ nhất là <strong>phiếu giao việc</strong> đưa tận tay anh kỹ thuật viên Minh: <em>"Đánh dấu máy hiện sóng EQP-201 đã trả và gửi email cho sinh viên STU-108."</em> Đó là một <strong>lệnh (command)</strong> — câu mệnh lệnh nhắm đích danh một người làm, và người đó có quyền từ chối (chẳng hạn máy đang bị khoá để hiệu chuẩn). Tờ thứ hai là một dòng đóng dấu dán lên <strong>bảng tin công khai của phòng lab</strong> ở thì quá khứ: <em>"Lúc 09:15 UTC, phiếu mượn LOAN-7001 cho máy hiện sóng EQP-201 đã được trả với tình trạng OK."</em> Đó là một <strong>sự kiện (event)</strong> — một sự thật đã xảy ra, không ai sửa được quá khứ. Phòng kho, phòng thông báo, kế toán và đội thống kê đều tự đọc bảng tin theo nhịp riêng của họ, còn người dán tin chẳng cần biết có bao nhiêu phòng ban đang đọc.</p>
<p>Trong Apache Kafka, topic sinh ra để làm chính cái <strong>bảng tin dùng chung (nhật ký sự kiện chỉ ghi thêm — append-only event log)</strong> nơi nhiều consumer group (nhóm tiêu thụ) độc lập cùng đọc một dòng dữ liệu (<a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Bài 0.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>). Khi một đội biến topic Kafka thành ống bắn lệnh từ xa — từ API trả thiết bị bắn riêng ra <code>SendReturnEmail</code>, <code>UpdateInventory</code> và <code>RecordUsageMetric</code> — hai tai hoạ xảy ra ngay lập tức: cứ thêm một dịch vụ mới muốn biết chuyện trả máy là phải mở code producer sửa lại; và nếu dịch vụ Kho từ chối lệnh trả, các topic lệnh kia vẫn gửi email báo "đã trả thành công" sai sự thật.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Xác nhận sự thật</span><span class="lz-t">Dịch vụ chủ kiểm tra &amp; lưu DB</span><span class="lz-d">Equipment Service của LabFlow kiểm máy không bị khoá hiệu chuẩn, cập nhật CSDL của mình xong rồi MỚI phát 1 sự thật ở thì quá khứ: <code>EquipmentReturned</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Một Event Topic</span><span class="lz-t">Ghi một lần vào Kafka</span><span class="lz-d">Một bản ghi duy nhất rơi vào topic <code>labflow.loan.events</code> theo khoá <code>loanId</code>. Producer hoàn toàn không biết ai sẽ đọc phía sau.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Nhân bản đọc độc lập</span><span class="lz-t">3 Consumer Group tự đọc nhịp riêng</span><span class="lz-d"><code>cg-notify</code> gửi biên nhận, <code>cg-analytics</code> tính độ hao mòn, <code>cg-billing</code> kiểm tra phí hỏng hóc — sau này cắm thêm nhóm thứ 4 không cần sửa 1 dòng code producer.</span></div>
</div>

<div class="callout warn"><p><strong>Cẩn thận bẫy ghi kép (dual-write) ngay ở Bước 1:</strong> Cập nhật PostgreSQL rồi gọi <code>producer.send()</code> là hai thao tác mạng tách rời. Nếu giao dịch CSDL đã commit mà tiến trình sập trước khi Kafka xác nhận, sự kiện sẽ mất hút không dấu vết; ngược lại, nếu Kafka ghi xong mà CSDL bị rollback, các dịch vụ phía sau lại xử lý một sự kiện "ma". Trên production, ta khoá lỗ hổng này bằng mẫu <strong>Outbox</strong> (bảng trong cùng DB lưu sự kiện chờ gửi chung một giao dịch, học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) kết hợp với consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>). Chốt lại: <strong>thiết kế ECST chuẩn tới đâu mà thiếu Outbox thì vẫn có thể mất sự kiện</strong>.</p></div>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Sự kiện (Event — Sự thật)</th>
      <th>Lệnh (Command — Yêu cầu làm)</th>
      <th>Truy vấn (Query — Câu hỏi)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ngữ pháp &amp; đặt tên</strong></td>
      <td>Thì quá khứ: <code>EquipmentBorrowed</code>, <code>EquipmentReturned</code>, <code>EquipmentDamaged</code></td>
      <td>Động từ mệnh lệnh: <code>ReturnEquipment</code>, <code>ChargeDamageFee</code></td>
      <td>Câu hỏi: <code>GetEquipmentStatus</code></td>
    </tr>
    <tr>
      <td><strong>Số bên nhận / đọc</strong></td>
      <td>0, 1 hoặc rất nhiều consumer group độc lập</td>
      <td>Đúng 1 dịch vụ đích duy nhất sở hữu hành động</td>
      <td>1 máy chủ trả lời trực tiếp</td>
    </tr>
    <tr>
      <td><strong>Bên nhận có quyền từ chối?</strong></td>
      <td>Không — lịch sử đã xảy ra; consumer chỉ phản ứng hoặc bỏ qua</td>
      <td>Có — dịch vụ đích kiểm luật nghiệp vụ và có thể báo lỗi/từ chối</td>
      <td>Có (404/403/500)</td>
    </tr>
    <tr>
      <td><strong>Hướng phụ thuộc</strong></td>
      <td>Consumer phụ thuộc hợp đồng sự kiện; producer hoàn toàn tách rời (decoupled)</td>
      <td>Bên gửi phải biết rõ ý định và quy tắc của bên nhận</td>
      <td>Bên gọi phải đứng chờ câu trả lời</td>
    </tr>
    <tr>
      <td><strong>Phát lại (replay) có an toàn?</strong></td>
      <td>Có (khi consumer đã idempotent như <a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>)</td>
      <td>Nguy hiểm — phát lại lệnh cũ dễ lặp hành động ngoài ý muốn</td>
      <td>Không áp dụng</td>
    </tr>
    <tr>
      <td><strong>Vai trò trên Kafka</strong></td>
      <td>Nhân vật chính — mục đích cốt lõi của topic Kafka dùng chung</td>
      <td>Chỉ nên dùng trên topic lệnh <em>riêng</em> của đúng 1 dịch vụ (như hàng đợi việc có thứ tự)</td>
      <td><strong>Không</strong> dùng Kafka; hãy dùng HTTP/gRPC hoặc đọc từ kho cục bộ</td>
    </tr>
  </tbody>
</table>

<p>Để ý ranh giới tinh tế ở dòng cuối bảng: thỉnh thoảng bạn <em>vẫn được</em> đưa Command qua Kafka khi một dịch vụ chủ động mở riêng một topic nhận lệnh bất đồng bộ cho chính nó (ví dụ làm bộ đệm chống sốc tải khi hàng loạt yêu cầu tính phí phạt đổ dồn về mà vẫn muốn giữ thứ tự theo khoá). Dù vậy, phải tách biệt hoàn toàn topic lệnh nội bộ với topic sự kiện công khai, chỉ cho đúng một consumer group của dịch vụ đích đọc nó, và tuyệt đối không cho đội khác đăng ký ăn ké topic lệnh. Về bức tranh phong cách kiến trúc (broker vs mediator), bạn xem thêm <a href="/courses/software-architecture/learn?lessonSlug=swarch-4-3-event-driven-style">Software Architecture — Bài 4.3</a> (các mẫu kiến trúc hướng sự kiện chuyên sâu sẽ học kỹ ở Chương 8 khoá <a href="/courses/software-architecture">Software Architecture</a>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sự kiện "đội lốt" Lệnh (Passive-Aggressive Event).</strong> Một đội muốn kiến trúc nghe cho "hướng sự kiện", nên thay vì gọi <code>POST /emails/send</code> họ phát một sự kiện tên <code>ReturnEmailRequested</code> chứa <code>{"templateId":"tpl_42","recipientEmail":"...","subject":"..."}</code>. Dù đuôi tên có chữ <code>-ed</code>, ruột payload đang ra lệnh từng li từng tí cho duy nhất dịch vụ Email phải làm gì. Ngay ngày bên sản phẩm muốn đổi mẫu email hoặc chuyển sang gửi thông báo đẩy trên app điện thoại, dịch vụ Thiết bị ở thượng nguồn lại phải sửa code và deploy lại. Trước khi duyệt PR tạo sự kiện mới, luôn tự hỏi một câu: <em>"Payload này đang kể lại điều đã xảy ra trong miền của mình, hay đang lén sai bảo một đội khác làm việc?"</em></p></div>

<h3>2. Ba độ dày nội dung: Thin Event, Fat Event (ECST) và Delta — cái giá đo được trên Kafka</h3>
<p>Khi đã chắc chắn mình đang phát sự thật quá khứ, câu hỏi thiết kế tiếp theo là <strong>nhét bao nhiêu dữ liệu vào phần ruột (payload) cho vừa</strong>. Ở một webhook HTTP hay hàng đợi đơn giản, payload nhỏ chỉ ảnh hưởng một người nhận. Nhưng trên Kafka, hai đặc thù nhân mọi sai lầm thiết kế payload lên gấp nhiều lần: <strong>nhiều consumer group độc lập cùng đọc chung một topic</strong>, và <strong>consumer rất hay bị tụt lại phía sau (consumer lag) hoặc phát lại (replay) từ offset cũ</strong> (chẳng hạn khi dựng lại chỉ mục tìm kiếm hoặc bật thêm một dịch vụ thống kê mới đọc từ offset 0).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1 · Thin Event (Sự kiện mỏng / Báo tin)</span><span class="lz-v">Chỉ mang mã định danh: <code>{"loanId":"LOAN-7001","equipmentId":"EQP-201"}</code>. Nhẹ byte nhất trên Kafka, nhưng mọi consumer đều phải gọi ngược API về producer để hỏi chi tiết — gây <strong>bão gọi ngược (callback storm)</strong> khi replay và đọc nhầm trạng thái <em>tương lai</em> lúc đang lag.</span></div>
  <div class="lz-layer"><span class="lz-k">2 · Fat Event (ECST — Mang trạng thái)</span><span class="lz-v"><strong>Event-Carried State Transfer (Chuyển giao trạng thái qua sự kiện)</strong>: đính kèm ảnh chụp tự đủ của trạng thái nghiệp vụ đúng thời điểm xảy ra (<code>status</code>, <code>labRoom</code>, <code>batteryPct</code>, <code>condition</code>, <code>version</code>). 0 lượt gọi ngược, miễn nhiễm với lag và replay, lý tưởng cho Kafka — đổi lại nặng hơn vài chục byte và phải lọc sạch PII.</span></div>
  <div class="lz-layer"><span class="lz-k">3 · Delta Event (Chỉ phần thay đổi)</span><span class="lz-v">Chỉ gửi đúng các trường vừa đổi (<code>{"changedFields":{"status":"RETURNED"}}</code>). Gọn nhẹ, nhưng rất mong manh khi một consumer mới tham gia từ giữa log sau khi các segment cũ đã bị xoá theo retention (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>) vì không thể ghép lại trạng thái đầy đủ.</span></div>
  <div class="lz-layer"><span class="lz-k">4 · Claim-Check (Phiếu gửi đồ — Lai)</span><span class="lz-v">Metadata nghiệp vụ đầy đủ nằm trong Kafka + một tấm vé trỏ (bucket, object key, kích thước, mã băm SHA-256) tới tệp nhị phân lớn lưu trên Object Storage (Cloudflare R2 / S3). Xem chi tiết ở Mục 4.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Kiểu payload</th>
      <th>Đĩa &amp; mạng Kafka</th>
      <th>Số lượt gọi ngược API</th>
      <th>Độ chính xác khi lag / replay</th>
      <th>Hợp log compaction (gộp log, chỉ giữ bản mới nhất mỗi key, Bài 5.4)?</th>
      <th>Dùng khi nào trên Kafka</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Thin (Mỏng)</strong></td>
      <td>Rất nhỏ</td>
      <td>Cao (<code>N sự kiện × M nhóm đọc</code>)</td>
      <td>Kém — lấy trạng thái DB <em>hiện tại</em>, không phải lúc sự kiện xảy ra</td>
      <td>Kém (không có trạng thái để giữ)</td>
      <td>Dữ liệu cực nhạy cảm buộc mọi lượt đọc phải kiểm lại quyền (ACL) trực tiếp</td>
    </tr>
    <tr>
      <td><strong>Fat (ECST — Dày)</strong></td>
      <td>Vừa phải (vài trăm byte tới vài KB)</td>
      <td>Bằng 0</td>
      <td>Chính xác tuyệt đối — ảnh chụp đóng băng tại <code>occurredAt</code></td>
      <td>Rất tốt — bản ghi mới nhất giữ trọn trạng thái thực thể</td>
      <td><strong>Mặc định khuyên dùng</strong> cho đa số sự kiện miền trên Kafka</td>
    </tr>
    <tr>
      <td><strong>Delta (Phần đổi)</strong></td>
      <td>Nhỏ tới vừa</td>
      <td>Bằng 0 (nếu đọc đủ từ offset 0 vĩnh viễn)</td>
      <td>Gãy khi segment cũ hết hạn lưu hoặc consumer mới vào muộn</td>
      <td>Không — compaction xoá mất các diff cũ</td>
      <td>Nhật ký kiểm toán (audit) đặc thù đi kèm ảnh chụp định kỳ</td>
    </tr>
    <tr>
      <td><strong>Claim-Check</strong></td>
      <td>Nhỏ (~500 B trên Kafka; tệp lớn ở R2/S3)</td>
      <td>Chỉ 1 lượt tải object cho đúng consumer nào cần tệp</td>
      <td>Chính xác nếu object bất biến và kiểm mã băm SHA-256</td>
      <td>Tốt (trỏ tới phiên bản object mới nhất)</td>
      <td>Sự kiện gắn ảnh, PDF, âm thanh, video hoặc tệp xuất CSV lớn</td>
    </tr>
  </tbody>
</table>

<p><strong>Chạy thử từng bước — Demo 1 (Node 22+, Mac/Windows/Linux):</strong> Chương trình mô phỏng chạy hai thí nghiệm trên luồng mượn/trả của LabFlow. <strong>Phần A</strong> so sánh bắn 3 Command topic riêng lẻ với phát 1 Event topic duy nhất qua 50 lượt trả máy (trong đó 10% thiết bị đang khoá hiệu chuẩn nên bị dịch vụ Kho từ chối). <strong>Phần B</strong> đối chiếu Thin, Fat (ECST) và Delta trên 150 sự kiện vòng đời phiếu mượn theo trình tự thời gian (<code>EquipmentBorrowed → EquipmentLoanExtended → EquipmentReturned</code>, đều thuộc aggregate <code>Loan</code> với key <code>loanId</code>) được 4 consumer group độc lập cùng đọc, với Nhóm 0 bị lag ở 40% đầu log, đồng thời so sánh consumer Delta đọc từ offset 0 với consumer mới vào từ mốc 30% sau khi đoạn log đầu hết hạn lưu. Đo thật trên máy soạn (macOS arm64, Node v26.8.1 — máy bạn cho đúng cùng số đếm logic):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-5-1-thiet-ke-su-kien/01-mo-phong-lenh-vs-su-kien-va-fat-thin.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-5-1-thiet-ke-su-kien/01-mo-phong-lenh-vs-su-kien-va-fat-thin.mjs</span>
<span class="tok-comment">// Biến thể: CONSUMER_GROUPS=6 LAG_RATIO=0.5 node chay/kafka-5-1-thiet-ke-su-kien/01-mo-phong-lenh-vs-su-kien-va-fat-thin.mjs</span>

const TOTAL_LOANS = Math.max(10, Number(process.env.TOTAL_LOANS ?? 50));
const CONSUMER_GROUPS = Math.max(2, Number(process.env.CONSUMER_GROUPS ?? 4));
const LAG_RATIO = Math.min(1, Math.max(0.1, Number(process.env.LAG_RATIO ?? 0.4)));

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot qua 15 giay');
  process.exit(1);
}, 15000);
guard.unref();

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Tham số: TOTAL_LOANS=&#36;{TOTAL_LOANS} | CONSUMER_GROUPS=&#36;{CONSUMER_GROUPS} | LAG_RATIO=&#36;{LAG_RATIO}&#96;);

<span class="tok-comment">// === PHẦN A: Lệnh (Command) vs Sự kiện (Event) khi mở rộng từ 1 lên 3 dịch vụ ===</span>
const returnActions = Array.from({ length: TOTAL_LOANS }, (_, i) =&gt; ({
  loanId: &#96;LOAN-&#36;{7001 + i}&#96;,
  equipmentId: &#96;EQP-&#36;{201 + (i % 20)}&#96;,
  damaged: i % 5 === 0,
  maintenanceBlocked: i % 10 === 0, <span class="tok-comment">// thiết bị đang khóa kiểm định, dịch vụ kho sẽ từ chối lệnh</span>
}));

<span class="tok-comment">// Cách 1 (SAI): Producer phát Command riêng cho từng dịch vụ đích</span>
const cmdTopics = { 'cmd.inventory': [], 'cmd.notify': [], 'cmd.analytics': [] };
let cmdRejectedByInventory = 0;
let cmdFalseNotifications = 0;
for (const a of returnActions) {
  cmdTopics['cmd.inventory'].push({ cmd: 'MarkEquipmentReturned', loanId: a.loanId, equipmentId: a.equipmentId });
  cmdTopics['cmd.notify'].push({ cmd: 'SendReturnEmail', loanId: a.loanId, equipmentId: a.equipmentId });
  cmdTopics['cmd.analytics'].push({ cmd: 'RecordUsageMetric', loanId: a.loanId, equipmentId: a.equipmentId });
  if (a.maintenanceBlocked) {
    cmdRejectedByInventory++;
    cmdFalseNotifications++; <span class="tok-comment">// dịch vụ kho từ chối nhưng cmd.notify vẫn gửi email "đã trả xong"!</span>
  }
}

<span class="tok-comment">// Cách 2 (ĐÚNG): Dịch vụ Kho xác nhận xong mới phát 1 Event sự thật quá khứ vào 1 topic</span>
const eventTopic = [];
for (const a of returnActions) {
  if (a.maintenanceBlocked) continue; <span class="tok-comment">// sự thật chưa xảy ra -&gt; không phát event EquipmentReturned</span>
  eventTopic.push({
    eventType: 'EquipmentReturned',
    loanId: a.loanId,
    equipmentId: a.equipmentId,
    condition: a.damaged ? 'DAMAGED' : 'OK',
  });
}
const groupCounts = { 'cg-notify': eventTopic.length, 'cg-analytics': eventTopic.length, 'cg-billing': eventTopic.length };

console.log('&#92;n--- PHẦN A: Lệnh (Command) vs Sự kiện (Event) khi có 3 dịch vụ tiêu thụ ---');
console.log(
  &#96;[SAI - 3 Command topic] Số topic cần producer biết=3 | Tổng bản ghi producer phải bắn=&#36;{
    cmdTopics['cmd.inventory'].length + cmdTopics['cmd.notify'].length + cmdTopics['cmd.analytics'].length
  } | Kho từ chối=&#36;{cmdRejectedByInventory} | Email gửi sai sự thật=&#36;{cmdFalseNotifications}&#96;
);
console.log(
  &#96;[ĐÚNG - 1 Event topic]  Số topic cần producer biết=1 | Tổng bản ghi producer phải bắn=&#36;{eventTopic.length} | Số consumer group đọc độc lập=&#36;{
    Object.keys(groupCounts).length
  } | Email gửi sai sự thật=0&#96;
);

<span class="tok-comment">// === PHẦN B: Thin Event vs Fat Event (ECST) vs Delta khi nhiều consumer group đọc &amp; có lag ===</span>
<span class="tok-comment">// Phát theo 3 mốc thời gian của aggregate Loan (key = loanId): v1 Mượn -&gt; v2 Gia hạn -&gt; v3 Trả</span>
const latestDbState = new Map();
const thinLog = [];
const fatLog = [];
const deltaLog = [];

const loans = Array.from({ length: TOTAL_LOANS }, (_, i) =&gt; ({
  loanId: &#96;LOAN-&#36;{7001 + i}&#96;,
  equipmentId: &#96;EQP-&#36;{201 + (i % 20)}&#96;,
  labRoom: i % 2 === 0 ? 'LAB-IOT-01' : 'LAB-NET-02',
  damaged: i % 5 === 0,
}));

const phases = [
  (l) =&gt; ({ v: 1, type: 'EquipmentBorrowed', status: 'BORROWED', batteryPct: 95, condition: 'OK' }),
  (l) =&gt; ({ v: 2, type: 'EquipmentLoanExtended', status: 'EXTENDED', batteryPct: 78, condition: 'OK' }),
  (l) =&gt; ({
    v: 3,
    type: 'EquipmentReturned',
    status: l.damaged ? 'RETURNED_DAMAGED' : 'RETURNED_OK',
    batteryPct: 62,
    condition: l.damaged ? 'SCRATCHED' : 'OK',
  }),
];

for (const buildStep of phases) {
  for (const l of loans) {
    const s = buildStep(l);
    const fullState = { loanId: l.loanId, equipmentId: l.equipmentId, labRoom: l.labRoom, status: s.status, batteryPct: s.batteryPct, condition: s.condition, version: s.v };
    latestDbState.set(l.loanId, fullState);

    thinLog.push({ eventId: &#96;evt-&#36;{l.loanId}-v&#36;{s.v}&#96;, eventType: s.type, occurredAt: '2026-12-14T09:00:00Z', data: { loanId: l.loanId, equipmentId: l.equipmentId } });
    fatLog.push({ eventId: &#96;evt-&#36;{l.loanId}-v&#36;{s.v}&#96;, eventType: s.type, occurredAt: '2026-12-14T09:00:00Z', data: fullState });

    <span class="tok-comment">// Delta v1 (tạo mới) mang đủ trạng thái ban đầu gồm equipmentId &amp; labRoom; v2/v3 chỉ gửi trường vừa đổi</span>
    const changedFields =
      s.v === 1
        ? { equipmentId: l.equipmentId, labRoom: l.labRoom, status: s.status, batteryPct: s.batteryPct, condition: s.condition }
        : s.v === 2
          ? { status: s.status, batteryPct: s.batteryPct }
          : { status: s.status, batteryPct: s.batteryPct, condition: s.condition };
    deltaLog.push({ eventId: &#96;evt-&#36;{l.loanId}-v&#36;{s.v}&#96;, eventType: s.type, occurredAt: '2026-12-14T09:00:00Z', data: { loanId: l.loanId, version: s.v, changedFields } });
  }
}

const byteSize = (arr) =&gt; arr.reduce((sum, r) =&gt; sum + Buffer.byteLength(JSON.stringify(r), 'utf8'), 0);
const thinBytes = byteSize(thinLog);
const fatBytes = byteSize(fatLog);
const deltaBytes = byteSize(deltaLog);

const laggedLimit = Math.floor(thinLog.length * LAG_RATIO);
let thinCallbacksTotal = 0;
let thinWrongStateReads = 0;
for (let g = 0; g &lt; CONSUMER_GROUPS; g++) {
  for (let idx = 0; idx &lt; thinLog.length; idx++) {
    const rec = thinLog[idx];
    thinCallbacksTotal++;
    if (g === 0 &amp;&amp; idx &lt; laggedLimit) {
      const expectedAtEventTime = fatLog[idx].data.status;
      const dbNow = latestDbState.get(rec.data.loanId).status;
      if (dbNow !== expectedAtEventTime) thinWrongStateReads++;
    }
  }
}

function countDeltaMissingContext(startIdx) {
  const rebuilt = new Map();
  let missing = 0;
  for (let idx = startIdx; idx &lt; deltaLog.length; idx++) {
    const { loanId, changedFields } = deltaLog[idx].data;
    const merged = { ...(rebuilt.get(loanId) ?? {}), ...changedFields };
    rebuilt.set(loanId, merged);
    if (!merged.labRoom || !merged.equipmentId) missing++;
  }
  return missing;
}

const retentionCutoff = Math.floor(deltaLog.length * 0.3);
const deltaMissingFromZero = countDeltaMissingContext(0);
const deltaMissingFromMid = countDeltaMissingContext(retentionCutoff);

console.log(&#96;&#92;n--- PHẦN B: Thin vs Fat (ECST) vs Delta (&#36;{thinLog.length} sự kiện, &#36;{CONSUMER_GROUPS} consumer group) ---&#96;);
console.log(&#96;1) Thin Event  | Tổng log=&#36;{thinBytes} B (&#36;{Math.round(thinBytes / thinLog.length)} B/rec) | Lượt gọi ngược HTTP=&#36;{thinCallbacksTotal} | Đọc sai trạng thái do lag=&#36;{thinWrongStateReads}&#96;);
console.log(&#96;2) Fat (ECST)  | Tổng log=&#36;{fatBytes} B (&#36;{Math.round(fatBytes / fatLog.length)} B/rec) | Lượt gọi ngược HTTP=0 | Đọc sai trạng thái do lag=0&#96;);
console.log(&#96;3) Delta Event | Tổng log=&#36;{deltaBytes} B (&#36;{Math.round(deltaBytes / deltaLog.length)} B/rec) | Lượt gọi ngược HTTP=0 | Thiếu ngữ cảnh: từ offset 0=&#36;{deltaMissingFromZero}/&#36;{deltaLog.length}, từ 30% log=&#36;{deltaMissingFromMid}/&#36;{deltaLog.length - retentionCutoff}&#96;);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: TOTAL_LOANS=50 | CONSUMER_GROUPS=4 | LAG_RATIO=0.4

--- PHẦN A: Lệnh (Command) vs Sự kiện (Event) khi có 3 dịch vụ tiêu thụ ---
[SAI - 3 Command topic] Số topic cần producer biết=3 | Tổng bản ghi producer phải bắn=150 | Kho từ chối=5 | Email gửi sai sự thật=5
[ĐÚNG - 1 Event topic]  Số topic cần producer biết=1 | Tổng bản ghi producer phải bắn=45 | Số consumer group đọc độc lập=3 | Email gửi sai sự thật=0

--- PHẦN B: Thin vs Fat (ECST) vs Delta (150 sự kiện, 4 consumer group) ---
1) Thin Event  | Tổng log=23000 B (153 B/rec) | Lượt gọi ngược HTTP=600 | Đọc sai trạng thái do lag=60
2) Fat (ECST)  | Tổng log=36470 B (243 B/rec) | Lượt gọi ngược HTTP=0 | Đọc sai trạng thái do lag=0
3) Delta Event | Tổng log=33620 B (224 B/rec) | Lượt gọi ngược HTTP=0 | Thiếu ngữ cảnh: từ offset 0=0/150, từ 30% log=90/105</div>

<p>Đọc kỹ cả hai phần để tránh ngộ nhận. Ở <strong>Phần A</strong>, lưu ý cặp số <code>150</code> so với <code>45</code> bản ghi đang gộp hai hiệu ứng khác nhau: <code>150 = 50 lượt trả × 3 topic lệnh</code> (producer phải bắn lặp cho từng dịch vụ), còn <code>45 = 50 − 5</code> ca bị kho từ chối nên không phát sự kiện — đừng hiểu nhầm rằng "dùng event thì lúc nào cũng ít bản ghi hơn"; điểm thắng cốt lõi của Phần A là <strong>số email gửi sai tụt từ 5 về 0</strong> và producer không còn phải biết tên 3 topic hạ nguồn. Ở <strong>Phần B</strong>, chuyển từ Thin sang Fat (ECST) chỉ tốn thêm đúng <strong>90 byte mỗi bản ghi</strong> (cả 150 sự kiện nặng thêm 13,47 KB — không đáng kể với cách ghi tuần tự + nén lô <code>lz4</code>/<code>zstd</code> của <a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>), nhưng xoá sạch <strong>600 lượt gọi ngược HTTP</strong> và kéo số lần đọc sai trạng thái vì lag từ <strong>60 về 0</strong>. Trong khi đó, Delta chỉ tiết kiệm được 19 byte/bản ghi so với Fat; khi đọc từ offset 0 thì ghép đủ ngữ cảnh (<strong>0/150</strong> thiếu), nhưng ngay khi một consumer mới vào muộn sau mốc 30% retention, có tới <strong>90/105 bản ghi</strong> không thể dựng lại <code>labRoom</code> và <code>equipmentId</code> vì 45 phiếu mượn đã mất bản ghi khởi đầu <code>v1</code>.</p>

<h4>Khi nào KHÔNG nên dùng Fat (ECST) — và cái giá phải trả</h4>
<p>Khuyên dùng Fat (ECST) làm "mặc định" không có nghĩa là nó miễn phí. Mọi trường bạn nhúng vào Fat event lập tức biến thành <strong>hợp đồng công khai</strong> khiến consumer bị gắn chặt (coupling) vào schema của producer: schema càng ngày càng phình to, đổi tên hay bỏ trường sẽ làm gãy nhiều đội khác, và payload càng rộng thì rủi ro lỡ tay để lộ dữ liệu nhạy cảm càng cao. Hãy chọn <strong>Thin (event-notification — sự kiện báo tin mỏng)</strong> khi rơi vào một trong ba trường hợp sau:</p>
<ul>
  <li><strong>Dữ liệu nhạy cảm hoặc chịu ràng buộc bảo mật chặt:</strong> buộc mọi bên đọc phải gọi về dịch vụ gốc để kiểm lại quyền truy cập (ACL) tại thời điểm đọc thay vì phát tán dữ liệu lên topic dùng chung.</li>
  <li><strong>Trạng thái rất lớn và thay đổi liên tục:</strong> chép nguyên cục vài chục KB sau mỗi thay đổi nhỏ sẽ lãng phí băng thông và nhanh chóng trở nên lỗi thời.</li>
  <li><strong>Consumer bắt buộc phải dùng dữ liệu mới nhất hiện tại, không phải ảnh chụp lúc sự kiện xảy ra:</strong> ví dụ cần kiểm tra tài khoản có đang bị khoá hay không ngay trước lúc bắn tin nhắn SMS.</li>
</ul>
<p>Khi chọn Fat event, hãy giữ ảnh chụp gọn ở đúng các trường nghiệp vụ cần thiết và tuân thủ quy tắc tương thích cốt lõi: <strong>chỉ thêm trường mới ở dạng tuỳ chọn (optional) — tuyệt đối không xoá, đổi tên hay đổi kiểu trường cũ tại chỗ</strong> (bạn sẽ học cách ép tương thích ngược/xuôi tự động bằng Schema Registry ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>).</p>

<h3>3. Giải phẫu một bản ghi Kafka: Key, Headers, Value và Timestamp — cái gì đặt ở đâu?</h3>
<p>Khác với thân request HTTP nơi mọi thứ gom vào một cục JSON, mỗi bản ghi Apache Kafka có tới <strong>bốn ngăn tách biệt</strong> — y hệt một bưu phẩm gửi đảm bảo qua bưu điện:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Key (Mảng byte — địa chỉ định tuyến góc phong bì)</div><div class="lz-nsub">Quyết định bản ghi rơi vào partition nào (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>), những bản ghi nào đứng đúng thứ tự cạnh nhau, và bản ghi mới nào sẽ đè bản ghi cũ khi bật log compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>). Luôn chọn mã thực thể bất biến (<code>loanId</code> hoặc <code>equipmentId</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Headers (Cặp khoá–giá trị — nhãn dán ngoài phong bì)</div><div class="lz-nsub">Siêu dữ liệu vận chuyển và định tuyến: <code>x-event-type</code>, <code>x-schema-version</code>, <code>traceparent</code>, <code>x-correlation-id</code>, <code>x-causation-id</code>, <code>x-producer</code>. Consumer, proxy và công cụ giám sát đọc được <strong>mà không cần giải mã (deserialize) phần Value</strong>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Value / Payload (Ruột thư — nội dung nghiệp vụ)</div><div class="lz-nsub">Bản thân sự thật nghiệp vụ (định dạng JSON, Avro hay Protobuf — học kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) cộng vài trường định danh thiết yếu để dữ liệu vẫn tự hiểu được ngay cả khi bị trích xuất ra kho dữ liệu mà không mang theo Kafka Headers.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Timestamp (Dấu ngày giờ bưu điện đóng lên bản ghi)</div><div class="lz-nsub">Số nguyên 64-bit theo mili-giây Unix (có từ Kafka 0.10), mang <code>CreateTime</code> (đồng hồ producer, mặc định) hoặc <code>LogAppendTime</code> (đồng hồ broker). Broker dùng nó để tính hạn lưu (retention) và cửa sổ luồng — <strong>đừng nhầm nó với thời điểm nghiệp vụ <code>occurredAt</code></strong> khi Outbox phát trễ vài phút.</div></div></div>
</div>

<h4>Bảng trường bắt buộc (Mandatory Fields): đặt ở Header hay Value?</h4>
<p>Người mới đi làm rất hay phân vân: <em>"Đã để <code>eventType</code> và <code>correlationId</code> trong Kafka Headers rồi thì có cần giữ trong JSON Value nữa không?"</em> Hãy giữ nguyên tắc gọn nhẹ sau: <strong>trường vận chuyển, định tuyến và truy vết đặt ở Headers</strong> để consumer và hạ tầng lọc/nối vết nhanh không cần giải mã ruột; <strong>trường định danh cốt lõi và thời gian nghiệp vụ vẫn nằm trong Value</strong> để nếu sau này <strong>Kafka Connect / sink connector</strong> (công cụ tự động đổ bản ghi từ Kafka sang DB/kho đích, học ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>) đổ Value sang kho S3/Parquet hoặc PostgreSQL (nơi Header hay bị bỏ lại) thì dòng dữ liệu vẫn tự đứng được. Lặp lại hai trường nhỏ như <code>eventType</code> và <code>schemaVersion</code> ở cả Header lẫn Value chỉ tốn thêm ~30 byte nhưng tránh được rất nhiều rắc rối.</p>

<table>
  <thead>
    <tr>
      <th>Trường</th>
      <th>Đặt ở đâu</th>
      <th>Kiểu / Định dạng</th>
      <th>Vì sao bắt buộc trên production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>eventId</code></td>
      <td>Value (+ tuỳ chọn ở Header)</td>
      <td>UUID v4 / ULID (chuỗi)</td>
      <td>Mã duy nhất toàn cục cho đúng sự kiện này; consumer idempotent (<a href="/courses/kafka/learn?lessonSlug=kafka-4-2-idempotent-consumer">Bài 4.2</a>) dùng nó để chặn trùng khi replay hoặc Outbox gửi lại.</td>
    </tr>
    <tr>
      <td><code>eventType</code></td>
      <td><strong>Header</strong> (<code>x-event-type</code>) + Value</td>
      <td>Tên thì quá khứ (vd <code>EquipmentReturned</code>)</td>
      <td>Giúp consumer định tuyến hoặc bỏ qua loại sự kiện không quan tâm ngay trước khi gọi bộ giải mã JSON/Protobuf.</td>
    </tr>
    <tr>
      <td><code>schemaVersion</code></td>
      <td><strong>Header</strong> (<code>x-schema-version</code>) + Value</td>
      <td>Số nguyên (<code>1</code>, <code>2</code>)</td>
      <td>Báo hiệu rõ cấu trúc payload khi chưa lên Schema Registry (sẽ chuẩn hoá bằng Schema ID ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>).</td>
    </tr>
    <tr>
      <td><code>occurredAt</code></td>
      <td>Value</td>
      <td>ISO-8601 UTC (<code>2026-12-14T09:15:00.123Z</code>) hoặc UTC epoch ms</td>
      <td><strong>Thời điểm sự kiện thật (event time)</strong> khi nghiệp vụ xảy ra — không bị méo bởi độ trễ Outbox hay múi giờ máy consumer.</td>
    </tr>
    <tr>
      <td><code>producer</code> / <code>source</code></td>
      <td><strong>Header</strong> (<code>x-producer</code>) + Value</td>
      <td>Tên dịch vụ + môi trường (<code>labflow-equipment-svc</code>)</td>
      <td>Biết ngay dịch vụ nào phát ra bản ghi hỏng lúc trực sự cố và ngăn rò rỉ dữ liệu giữa các môi trường.</td>
    </tr>
    <tr>
      <td><code>aggregateId</code></td>
      <td><strong>Kafka Key</strong> + Value</td>
      <td>Mã thực thể bất biến khớp với aggregate của topic (<code>LOAN-8001</code> trên <code>labflow.loan.events</code>; <code>EQP-204</code> trên <code>labflow.equipment.events</code>)</td>
      <td>Neo chặt phân chia partition, thứ tự theo thực thể và cơ chế log compaction về sau.</td>
    </tr>
    <tr>
      <td><code>aggregateVersion</code></td>
      <td>Value</td>
      <td>Số nguyên tăng đơn điệu (<code>1</code>, <code>2</code>, <code>3</code>…)</td>
      <td>Chống bản ghi cũ đè ngược trạng thái mới khi Retry Topic hoặc replay chạy lệch thứ tự (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>).</td>
    </tr>
    <tr>
      <td><code>correlationId</code> &amp; <code>causationId</code></td>
      <td><strong>Headers</strong> (<code>x-correlation-id</code>, <code>x-causation-id</code>)</td>
      <td>Chuỗi ID</td>
      <td><code>correlationId</code> (mã tương quan) xâu chuỗi cả hành trình một request đi qua 5 dịch vụ; <code>causationId</code> (mã nguyên nhân trực tiếp) trỏ đúng sự kiện/request cha vừa sinh ra sự kiện này.</td>
    </tr>
    <tr>
      <td><code>traceparent</code></td>
      <td><strong>Header</strong> (chuẩn W3C)</td>
      <td><code>00-&lt;traceId&gt;-&lt;spanId&gt;-01</code></td>
      <td>Nối liền vết gọi (distributed trace) từ producer qua Kafka sang consumer — xem <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Observability — Bài 3.4 (W3C Trace Context)</a>.</td>
    </tr>
  </tbody>
</table>

<h4>Bảng quy ước nhanh: sự kiện nào thuộc aggregate nào, topic và key là gì?</h4>
<p>Đừng bao giờ trộn hai loại key thực thể khác nhau vào chung một topic nếu consumer cần giữ thứ tự. Trong toàn bộ LabFlow, ta tách rõ theo hai aggregate:</p>
<table>
  <thead>
    <tr>
      <th>Aggregate (Thực thể chủ)</th>
      <th>Topic</th>
      <th>Kafka Key &amp; <code>aggregateId</code></th>
      <th>Các sự kiện cùng thứ tự trong topic</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Loan</strong> (Phiếu mượn)</td>
      <td><code>labflow.loan.events</code></td>
      <td><code>loanId</code> (vd <code>LOAN-8001</code>)</td>
      <td><code>EquipmentBorrowed</code> → <code>EquipmentLoanExtended</code> → <code>EquipmentReturned</code></td>
    </tr>
    <tr>
      <td><strong>Equipment</strong> (Thiết bị vật lý)</td>
      <td><code>labflow.equipment.events</code></td>
      <td><code>equipmentId</code> (vd <code>EQP-204</code>)</td>
      <td><code>EquipmentInspected</code>, <code>EquipmentDamaged</code>, <code>EquipmentCalibrated</code></td>
    </tr>
  </tbody>
</table>

<h4>Nhìn trọn 4 ngăn cạnh nhau + đoạn mã dùng <code>aggregateVersion</code> chống đè ngược</h4>
<p>Dưới đây là một bản ghi hoàn chỉnh dựng ra từ hàm <code>buildEquipmentEventRecord</code> (Mục 5) để bạn thấy rõ cả 4 ngăn nằm cạnh nhau <em>(minh hoạ cấu trúc bản ghi — không phải output chụp từ broker thật)</em>:</p>

<pre><code class="language-text"># Minh hoạ một bản ghi Kafka hoàn chỉnh (không phải output từ broker thật)
Key:       EQP-204
Timestamp: 1797246000123 (CreateTime: 2026-12-14T11:00:00.123Z — dấu thời gian producer/broker)
Headers:
  x-event-type:     EquipmentInspected
  x-schema-version: 1
  x-producer:       labflow-equipment-svc
  x-correlation-id: corr-req-91
  x-causation-id:   evt-return-882
  traceparent:      00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01
  content-type:     application/json
Value (JSON):
{
  "eventId": "9f3c7e1a-2c41-4d8e-9a10-5b2e77c04112",
  "eventType": "EquipmentInspected",
  "schemaVersion": 1,
  "occurredAt": "2026-12-14T11:00:00.100Z",
  "producer": "labflow-equipment-svc",
  "aggregateId": "EQP-204",
  "aggregateVersion": 4,
  "data": {
    "inspectionId": "INSP-04",
    "equipmentId": "EQP-204",
    "inspectorId": "USR-STAFF-11",
    "condition": "DAMAGED_SCREEN",
    "photoRef": {
      "bucket": "labflow-inspections",
      "objectKey": "inspections/2026/12/INSP-04.jpg",
      "contentType": "image/jpeg",
      "sizeBytes": 1100000,
      "sha256": "e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855"
    }
  }
}</code></pre>

<p>Và đây là cách consumer kiểm tra <code>aggregateVersion</code> để bỏ qua bản ghi cũ hơn khi Retry Topic hoặc replay trả về lệch thứ tự <em>(mã minh hoạ — không chạy trong bài)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Consumer dùng aggregateVersion để chặn bản cũ đè ngược trạng thái mới (minh hoạ)</span>
const lastSeen = await readModelStore.getVersion(event.aggregateId); <span class="tok-comment">// vd: 4</span>
if (event.aggregateVersion &lt;= lastSeen) {
  console.log(&#96;Bỏ qua sự kiện cũ &#36;{event.eventId} (v&#36;{event.aggregateVersion} &lt;= v&#36;{lastSeen})&#96;);
  return;
}
await readModelStore.upsert(event.aggregateId, event.data, event.aggregateVersion);</code></pre>

<p><strong>Chạy thử từng bước — Demo 2 (Node 22+, Mac/Windows/Linux):</strong> <strong>Phần A</strong> kiểm chứng 3 cách chọn Key trên 24 phiếu mượn (72 sự kiện theo thứ tự <code>BORROWED → EXTENDED → RETURNED</code>) chạy qua 3 partition: dùng <code>eventId</code> ngẫu nhiên, dùng <code>labRoom</code> lệch tải (85% lượt mượn rơi vào <code>LAB-A1</code>), và dùng đúng <code>loanId</code>. <em>(Lưu ý: hàm băm trong mô phỏng chỉ minh hoạ tính chất "cùng key → cùng partition", KHÔNG khẳng định trùng số hiệu partition của hàm băm <code>murmur2</code> trong client Java thật.)</em> <strong>Phần B</strong> đối chiếu lọc 1.000 bản ghi hỗn hợp để nhặt đúng 5% sự kiện <code>EquipmentDamaged</code> khi không có vs có Kafka Headers, và in ra chuỗi truy vết <code>correlationId</code>/<code>causationId</code>. Đo thật trên máy soạn (macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-5-1-thiet-ke-su-kien/02-mo-phong-key-header-va-truy-vet.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-5-1-thiet-ke-su-kien/02-mo-phong-key-header-va-truy-vet.mjs</span>
<span class="tok-comment">// Biến thể: PARTITIONS=6 HOT_RATIO=0.9 node chay/kafka-5-1-thiet-ke-su-kien/02-mo-phong-key-header-va-truy-vet.mjs</span>

const PARTITIONS = Math.max(2, Number(process.env.PARTITIONS ?? 3));
const TOTAL_LOANS = Math.max(10, Number(process.env.TOTAL_LOANS ?? 24));
const HOT_RATIO = Math.min(0.95, Math.max(0.4, Number(process.env.HOT_RATIO ?? 0.85)));

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot qua 15 giay');
  process.exit(1);
}, 15000);
guard.unref();

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;Tham số: PARTITIONS=&#36;{PARTITIONS} | TOTAL_LOANS=&#36;{TOTAL_LOANS} | HOT_RATIO=&#36;{HOT_RATIO}&#96;);

<span class="tok-comment">// Hàm băm xác định đơn giản cho mô phỏng (chỉ minh hoạ tính chất cùng key -&gt; cùng partition,</span>
<span class="tok-comment">// KHÔNG khẳng định trùng murmur2 của client Java)</span>
function simPartition(key, numPartitions) {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % numPartitions;
}

const events = [];
const hotCutoff = Math.floor(TOTAL_LOANS * HOT_RATIO);
for (let i = 0; i &lt; TOTAL_LOANS; i++) {
  const loanId = &#96;LOAN-&#36;{8001 + i}&#96;;
  const labRoom = i &lt; hotCutoff ? 'LAB-A1' : i % 2 === 0 ? 'LAB-B2' : 'LAB-C3';
  for (const s of [
    { v: 1, type: 'EquipmentBorrowed' },
    { v: 2, type: 'EquipmentLoanExtended' },
    { v: 3, type: 'EquipmentReturned' },
  ]) {
    events.push({ eventId: &#96;evt-&#36;{loanId}-v&#36;{s.v}&#96;, loanId, labRoom, version: s.v, eventType: s.type });
  }
}

function evaluateKeyStrategy(label, keyFn) {
  const counts = Array(PARTITIONS).fill(0);
  const partitionsByLoan = new Map();
  let rr = 0;

  for (const ev of events) {
    const k = keyFn(ev);
    const p = k === null ? rr++ % PARTITIONS : simPartition(k, PARTITIONS);
    counts[p]++;
    if (!partitionsByLoan.has(ev.loanId)) partitionsByLoan.set(ev.loanId, new Set());
    partitionsByLoan.get(ev.loanId).add(p);
  }

  let splitLoans = 0;
  for (const pSet of partitionsByLoan.values()) if (pSet.size &gt; 1) splitLoans++;
  const maxLoad = Math.max(...counts);
  const minLoad = Math.min(...counts);
  const maxSharePct = Math.round((maxLoad / events.length) * 100);
  console.log(
    &#96;&#36;{label} | Phân bố=[&#36;{counts.join(', ')}] | Partition nóng nhất=&#36;{maxSharePct}% (min=&#36;{minLoad}, max=&#36;{maxLoad}) | Phiếu bị xé nhiều partition=&#36;{splitLoans}/&#36;{TOTAL_LOANS}&#96;
  );
}

console.log(&#96;&#92;n--- PHẦN A: So sánh 3 cách chọn Key (&#36;{events.length} bản ghi trên &#36;{PARTITIONS} partition) ---&#96;);
evaluateKeyStrategy('1) Key = eventId (SAI - ngẫu nhiên)', (ev) =&gt; ev.eventId);
evaluateKeyStrategy('2) Key = labRoom (SAI - lệch nóng)', (ev) =&gt; ev.labRoom);
evaluateKeyStrategy('3) Key = loanId  (ĐÚNG - theo thực thể)', (ev) =&gt; ev.loanId);

<span class="tok-comment">// === PHẦN B: Kafka Headers vs nhồi metadata trong JSON Value + truy vết correlationId/causationId ===</span>
<span class="tok-comment">// Tất cả bản ghi thuộc aggregate Equipment (topic labflow.equipment.events, key = equipmentId)</span>
const TOTAL_RECORDS = 1000;
const streamRecords = [];
for (let i = 0; i &lt; TOTAL_RECORDS; i++) {
  const isDamaged = i % 20 === 3; <span class="tok-comment">// 5% sự kiện EquipmentDamaged mà Billing Consumer cần xử lý</span>
  const eventType = isDamaged ? 'EquipmentDamaged' : i % 3 === 0 ? 'EquipmentCalibrated' : 'EquipmentInspected';
  const eventId = &#96;evt-&#36;{String(i).padStart(4, '0')}&#96;;
  const correlationId = &#96;corr-req-&#36;{Math.floor(i / 5)}&#96;;
  const causationId = i % 5 === 0 ? correlationId : &#96;evt-&#36;{String(i - 1).padStart(4, '0')}&#96;;
  const valueJson = JSON.stringify({
    eventId,
    eventType,
    schemaVersion: 1,
    occurredAt: '2026-12-14T10:15:00.000Z',
    aggregateId: &#96;EQP-&#36;{201 + (i % 20)}&#96;,
    aggregateVersion: (i % 5) + 1,
    data: { damageFeeVnd: isDamaged ? 150000 : 0, note: 'Kiểm tra thiết bị định kỳ tại phòng lab' },
  });
  streamRecords.push({
    key: &#96;EQP-&#36;{201 + (i % 20)}&#96;,
    headers: {
      'x-event-type': eventType,
      'x-schema-version': '1',
      'x-producer': 'labflow-equipment-svc',
      'x-correlation-id': correlationId,
      'x-causation-id': causationId,
      traceparent: &#96;00-4bf92f3577b34da6a3ce929d0e0e4736-&#36;{String(1000000000000000 + i)}-01&#96;,
    },
    valueRaw: Buffer.from(valueJson, 'utf8'),
  });
}

let parseWithoutHeaders = 0;
let matchedWithoutHeaders = 0;
for (const r of streamRecords) {
  const parsed = JSON.parse(r.valueRaw.toString('utf8'));
  parseWithoutHeaders++;
  if (parsed.eventType === 'EquipmentDamaged') matchedWithoutHeaders++;
}

let parseWithHeaders = 0;
let matchedWithHeaders = 0;
let sampleTrace = null;
for (const r of streamRecords) {
  if (r.headers['x-event-type'] !== 'EquipmentDamaged') continue;
  const parsed = JSON.parse(r.valueRaw.toString('utf8'));
  parseWithHeaders++;
  matchedWithHeaders++;
  if (!sampleTrace) {
    sampleTrace = {
      key: r.key,
      eventId: parsed.eventId,
      correlationId: r.headers['x-correlation-id'],
      causationId: r.headers['x-causation-id'],
    };
  }
}

const savedPct = Math.round(((parseWithoutHeaders - parseWithHeaders) / parseWithoutHeaders) * 100);
console.log(&#96;&#92;n--- PHẦN B: Lọc bằng Kafka Headers vs JSON.parse() toàn bộ (&#36;{TOTAL_RECORDS} bản ghi) ---&#96;);
console.log(&#96;[Không dùng Header] Số lượt JSON.parse=&#36;{parseWithoutHeaders} | Bản ghi khớp=&#36;{matchedWithoutHeaders}&#96;);
console.log(&#96;[Có Kafka Headers]  Số lượt JSON.parse=&#36;{parseWithHeaders} | Bản ghi khớp=&#36;{matchedWithHeaders} | Giảm lượt giải mã=&#36;{savedPct}%&#96;);
console.log(
  &#96;Mẫu truy vết từ Header: key=&#36;{sampleTrace.key} | eventId=&#36;{sampleTrace.eventId} | correlationId=&#36;{sampleTrace.correlationId} | causationId=&#36;{sampleTrace.causationId}&#96;
);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: PARTITIONS=3 | TOTAL_LOANS=24 | HOT_RATIO=0.85

--- PHẦN A: So sánh 3 cách chọn Key (72 bản ghi trên 3 partition) ---
1) Key = eventId (SAI - ngẫu nhiên) | Phân bố=[24, 25, 23] | Partition nóng nhất=35% (min=23, max=25) | Phiếu bị xé nhiều partition=24/24
2) Key = labRoom (SAI - lệch nóng) | Phân bố=[0, 6, 66] | Partition nóng nhất=92% (min=0, max=66) | Phiếu bị xé nhiều partition=0/24
3) Key = loanId  (ĐÚNG - theo thực thể) | Phân bố=[24, 24, 24] | Partition nóng nhất=33% (min=24, max=24) | Phiếu bị xé nhiều partition=0/24

--- PHẦN B: Lọc bằng Kafka Headers vs JSON.parse() toàn bộ (1000 bản ghi) ---
[Không dùng Header] Số lượt JSON.parse=1000 | Bản ghi khớp=50
[Có Kafka Headers]  Số lượt JSON.parse=50 | Bản ghi khớp=50 | Giảm lượt giải mã=95%
Mẫu truy vết từ Header: key=EQP-204 | eventId=evt-0003 | correlationId=corr-req-0 | causationId=evt-0002</div>

<p>Nhìn Phần A trước: gán <code>key = eventId</code> chia tải rất đều (<code>[24, 25, 23]</code>) nhưng xé nát cả <strong>24/24 phiếu mượn</strong> sang nhiều partition khác nhau — phá sạch thứ tự <code>BORROWED → EXTENDED → RETURNED</code>. Gán <code>key = labRoom</code> giữ trọn phiếu mượn nhưng dồn tới <strong>92% tải vào một partition nóng duy nhất</strong> trong khi partition 0 ngồi không (<code>0</code> bản ghi). Chỉ khi chọn mã thực thể <code>loanId</code>, ta mới vừa đều tải (<code>[24, 24, 24]</code>) vừa đạt <strong>0/24 phiếu bị xé</strong>. Sang Phần B, đặt <code>x-event-type</code> vào Kafka Headers cắt giảm <strong>95% lượt giải mã JSON</strong> (50 lần thay vì 1.000), đồng thời cặp <code>correlationId=corr-req-0</code> và <code>causationId=evt-0002</code> chỉ rõ cả luồng gốc lẫn đúng sự kiện đứng ngay trước đã sinh ra <code>evt-0003</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gom đủ mọi loại sự kiện không liên quan (hoặc trộn lẫn nhiều loại key) vào một "topic tổng" (<code>all-events</code>).</strong> Trộn <code>UserSignedUp</code>, <code>SensorHeartbeat</code> và <code>EquipmentDamaged</code> vào chung một topic khiến mọi consumer phải gánh băng thông mạng cho 95% dữ liệu vô ích, làm hỏng khả năng ép một schema chặt trên Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>), và không thể đặt hạn lưu hay phân quyền ACL riêng theo từng miền nghiệp vụ. Tệ hơn nữa, nếu đẩy các sự kiện khác key (<code>loanId</code> lẫn với <code>equipmentId</code>) vào chung một topic thì Kafka sẽ băm sang các partition khác nhau và hoàn toàn không đảm bảo thứ tự giữa chúng. Chỉ gom nhiều loại sự kiện vào chung một topic khi chúng thuộc <strong>cùng một aggregate, dùng đúng một quy ước key và bắt buộc đứng đúng thứ tự với nhau</strong> — như <code>EquipmentBorrowed</code> → <code>EquipmentLoanExtended</code> → <code>EquipmentReturned</code> chung key <code>loanId</code> trên <code>labflow.loan.events</code>, còn vòng đời kiểm định thiết bị (<code>EquipmentInspected</code>, <code>EquipmentDamaged</code>) tách sang topic <code>labflow.equipment.events</code> dùng key <code>equipmentId</code>. Ngoài ra, hãy ưu tiên một topic rõ ràng cho mỗi thực thể hoặc mỗi loại thông điệp — như cụm Messagebus của Cloudflare quy định đúng một kiểu Protobuf mỗi topic (Mục 6).</p></div>

<h3>4. Kích thước bản ghi, mẫu Claim-Check và nguyên tắc không nhét PII vào nhật ký bất biến</h3>
<p>Kafka mạnh nhất khi đẩy hàng triệu bản ghi nhỏ (vài trăm byte tới vài KB) đóng chặt trong các lô nén (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>, mặc định <code>batch.size=16384</code> byte) và nằm gọn trong bộ đệm trang (page cache) của hệ điều hành (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>). Kafka <strong>không phải</strong> máy chủ lưu tệp. Cả producer (<code>max.request.size</code>) lẫn broker (<code>message.max.bytes</code> ở mức broker, hoặc <code>max.message.bytes</code> ở mức từng topic) đều đặt trần kích thước tối đa — khoảng cỡ 1 MB ở cấu hình chuẩn — và lưu ý trần này tính theo <strong>cả lô bản ghi (record batch) sau nén</strong> chứ không chỉ từng bản ghi rời (khi cần tinh chỉnh đúng bản Kafka 4.x, hãy tra bảng cấu hình chính thức tại <code>kafka.apache.org/documentation</code>).</p>
<p>Giờ hãy nhìn tính năng kiểm tra thiết bị của LabFlow: mỗi lần kỹ thuật viên kiểm máy hiện sóng trả về, họ chụp một tấm ảnh màn hình 1,1 MB. Nếu bạn mã hoá Base64 tấm ảnh đó vào JSON (phình thêm ~33% → ~1,47 MB) rồi nhồi thẳng vào Kafka Value, ba vấn đề ập tới cùng lúc:</p>
<ol>
  <li><strong>Bị từ chối ngay cửa:</strong> bản ghi/lô vượt trần sẽ nổ lỗi <code>RecordTooLargeException</code> (trên Java <code>kafka-clients</code>) hoặc <code>KafkaJSProtocolError</code> với mã loại <code>MESSAGE_TOO_LARGE</code> (trên KafkaJS).</li>
  <li><strong>Vỡ cơ chế gom lô (batching):</strong> ngay cả những ảnh nhỏ hơn 300 KB (~400 KB Base64) cũng lớn gấp 25 lần <code>batch.size=16384</code>, ép mỗi lô chỉ chứa đúng 1 bản ghi và làm tăng vọt số vòng mạng.</li>
  <li><strong>Khuếch đại nhân bản &amp; áp lực bộ nhớ consumer:</strong> với <code>replication.factor=3</code>, mỗi bản ghi 400 KB ngốn tới 1,2 MB đĩa và băng thông sao chép giữa các broker. Ở phía consumer, bộ nhớ tiêu thụ tỉ lệ theo <strong>số partition đang giữ × kích thước mỗi lượt kéo (fetch size)</strong> — bị khống chế bởi <code>fetch.max.bytes</code> (mặc định 50 MiB) và <code>max.partition.fetch.bytes</code> (mặc định 1 MiB, giới hạn mềm) — đồng thời giải mã và xử lý ảnh lớn làm mỗi vòng <code>poll()</code> chậm hẳn lại, rất dễ vượt <code>max.poll.interval.ms</code> và kéo theo rebalance ngoài ý muốn (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>).</li>
</ol>
<p>Cách giải chuẩn thực chiến là <strong>Claim-Check Pattern (Mẫu phiếu gửi đồ)</strong> — liên tưởng hệt tủ gửi đồ ở siêu thị: bạn tải tấm ảnh nặng đó một lần lên kho Object Storage như Cloudflare R2 hay Amazon S3 (xem <a href="/courses/object-storage/learn?lessonSlug=os-3-3-signed">Object Storage — Bài 3.3</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-2-r2-giao-thuc-s3">Cloud AWS — Bài 2.2</a>), rồi chỉ gửi <strong>tấm vé gửi đồ</strong> nhẹ tênh qua Kafka: <code>bucket</code>, <code>objectKey</code>, <code>contentType</code>, <code>sizeBytes</code> và mã băm kiểm toàn vẹn <code>sha256</code>. Consumer nào thật sự cần ảnh mới tải từ R2/S3 về và đối chiếu lại mã SHA-256.</p>

<h4>Luật bất biến với Dữ liệu cá nhân (PII)</h4>
<p>Một partition Kafka là <strong>cuốn sổ chỉ ghi nối (append-only)</strong>. Bạn không thể chạy câu lệnh <code>DELETE FROM topic WHERE user_id = 42</code> khi sinh viên yêu cầu xoá tài khoản theo quyền riêng tư. Nếu bạn nhồi thẳng họ tên, email, số điện thoại hay CCCD vào các sự kiện Fat lưu 7 ngày (<code>log.retention.hours=168</code>) hoặc bật compaction giữ vô hạn, dữ liệu cá nhân đó sẽ nhân bản sang hàng chục CSDL consumer, <strong>topic DLT</strong> (dead-letter topic — nơi gom các bản ghi lỗi không xử lý được, <a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>) và bản sao lưu. Hãy giữ hai nguyên tắc thép (xem thêm xử lý PII ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-7-3-pii">Observability — Bài 7.3</a>; khung pháp lý về dữ liệu cá nhân sẽ học kỹ ở khoá <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>):</p>
<ul>
  <li><strong>Mặc định — Không nhét PII thô:</strong> chỉ truyền mã định danh vô danh (<code>studentId: "STU-108"</code>, <code>inspectorId: "USR-STAFF-10"</code>). Dịch vụ nào thật sự cần gửi email sẽ tra địa chỉ email hiện hành ở dịch vụ Hồ sơ (Profile Service) đúng lúc gửi (và tự dừng nếu tài khoản đã bị xoá).</li>
  <li><strong>Khi bắt buộc phải mang PII — Crypto-Shredding (Huỷ khoá mã hoá):</strong> mã hoá riêng các trường nhạy cảm bằng một <strong>khoá bí mật riêng cho từng người dùng</strong> lưu trong kho khoá (Key Management vault) <strong>trước khi</strong> gửi lên Kafka, và chỉ kèm <code>keyId</code> trong sự kiện. Khi người dùng yêu cầu xoá dữ liệu, bạn chỉ việc xoá khoá mã hoá của đúng người đó — mọi bản sao lịch sử nằm rải rác trong Kafka lập tức trở thành chuỗi mã vô nghĩa mà không phải đụng một byte nào trên segment. <em>Hai giới hạn bắt buộc phải nhớ:</em> (1) dữ liệu phải được mã hoá <strong>TRƯỚC khi gửi</strong> (dữ liệu rõ đã lỡ ghi vào Kafka thì không thể huỷ khoá hồi tố), và (2) chỉ có tác dụng khi mỗi người dùng có <strong>khoá mã hoá riêng biệt</strong> (nếu dùng chung một khoá cho mọi người thì không thể xoá khoá cho riêng một cá nhân).</li>
</ul>

<p><strong>Chạy thử từng bước — Demo 3 (Node 22+, Mac/Windows/Linux):</strong> Mô phỏng đẩy 20 biên bản kiểm tra thiết bị của LabFlow (15 ảnh chuẩn 300 KB + 5 ảnh độ phân giải cao 1,1 MB) qua broker mô phỏng có trần <code>MAX_RECORD_BYTES=1048576</code> (1 MiB), <code>batch.size=16384</code> và <code>RF=3</code>. Lưu ý nhãn <code>RecordTooLarge</code> in ra là nhãn tự đặt của bản mô phỏng (tương ứng <code>RecordTooLargeException</code> ở Java hoặc <code>KafkaJSProtocolError</code> loại <code>MESSAGE_TOO_LARGE</code> ở KafkaJS). So sánh nhét ảnh Base64 thẳng vào Kafka với lưu ảnh sang kho R2 giả lập dùng Claim-Check + đối chiếu SHA-256. Đo thật trên máy soạn (macOS arm64, Node v26.8.1):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-5-1-thiet-ke-su-kien/03-mo-phong-kich-thuoc-ban-ghi-va-claim-check.mjs</span>
<span class="tok-comment">// Chạy: node chay/kafka-5-1-thiet-ke-su-kien/03-mo-phong-kich-thuoc-ban-ghi-va-claim-check.mjs</span>
<span class="tok-comment">// Biến thể: MAX_RECORD_BYTES=262144 TAMPER_ONE=1 node chay/kafka-5-1-thiet-ke-su-kien/03-mo-phong-kich-thuoc-ban-ghi-va-claim-check.mjs</span>

import crypto from 'node:crypto';

<span class="tok-comment">// Tham số mô phỏng: trần 1 MiB/bản ghi và batch.size=16384 (16 KiB - mặc định Kafka 4.x)</span>
const MAX_RECORD_BYTES = Math.max(65536, Number(process.env.MAX_RECORD_BYTES ?? 1024 * 1024));
const BATCH_SIZE_BYTES = 16384;
const REPLICATION_FACTOR = 3;
const TAMPER_ONE = process.env.TAMPER_ONE === '1';

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: vuot qua 15 giay');
  process.exit(1);
}, 15000);
guard.unref();

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(
  &#96;Tham số: MAX_RECORD_BYTES=&#36;{MAX_RECORD_BYTES} B | batch.size=&#36;{BATCH_SIZE_BYTES} B | RF=&#36;{REPLICATION_FACTOR} | TAMPER_ONE=&#36;{TAMPER_ONE ? 1 : 0}&#96;
);

const inspections = Array.from({ length: 20 }, (_, i) =&gt; {
  const highRes = i % 4 === 0; <span class="tok-comment">// 5 ảnh lớn (1,1 MB) + 15 ảnh chuẩn (300 KB)</span>
  const rawPhotoBytes = highRes ? 1_100_000 : 300_000;
  const photoBuffer = Buffer.alloc(rawPhotoBytes, (i + 65) % 256);
  return {
    inspectionId: &#96;INSP-&#36;{String(i + 1).padStart(2, '0')}&#96;,
    equipmentId: &#96;EQP-&#36;{201 + i}&#96;,
    inspectorId: &#96;USR-STAFF-&#36;{10 + (i % 3)}&#96;, <span class="tok-comment">// chỉ giữ ID vô danh, KHÔNG nhét email/CCCD</span>
    condition: highRes ? 'DAMAGED_SCREEN' : 'OK',
    photoBuffer,
  };
});

function simulateKafkaProduce(records) {
  let accepted = 0;
  let rejectedTooLarge = 0;
  let totalLogBytes = 0;
  let batches = 0;
  let currentBatchBytes = 0;

  for (const r of records) {
    const size = Buffer.byteLength(r.valueJson, 'utf8');
    if (size &gt; MAX_RECORD_BYTES) {
      rejectedTooLarge++;
      continue;
    }
    accepted++;
    totalLogBytes += size;
    if (currentBatchBytes === 0) {
      batches++;
      currentBatchBytes = size;
    } else if (currentBatchBytes + size &lt;= BATCH_SIZE_BYTES) {
      currentBatchBytes += size;
    } else {
      batches++;
      currentBatchBytes = size;
    }
  }
  return {
    accepted,
    rejectedTooLarge,
    totalLogBytes,
    replicatedBytes: totalLogBytes * REPLICATION_FACTOR,
    batches,
    avgRecordsPerBatch: batches &gt; 0 ? Number((accepted / batches).toFixed(2)) : 0,
  };
}

<span class="tok-comment">// CÁCH 1 (SAI): Nhét thẳng ảnh Base64 vào payload JSON của Kafka</span>
const inlineRecords = inspections.map((ins) =&gt; ({
  key: ins.equipmentId,
  valueJson: JSON.stringify({
    eventId: &#96;evt-inline-&#36;{ins.inspectionId}&#96;,
    eventType: 'EquipmentInspected',
    schemaVersion: 1,
    occurredAt: '2026-12-14T11:00:00.000Z',
    aggregateId: ins.equipmentId,
    data: {
      inspectionId: ins.inspectionId,
      inspectorId: ins.inspectorId,
      condition: ins.condition,
      photoBase64: ins.photoBuffer.toString('base64'),
    },
  }),
}));
const inlineStats = simulateKafkaProduce(inlineRecords);

<span class="tok-comment">// CÁCH 2 (ĐÚNG): Claim-Check Pattern (lưu ảnh vào kho R2 giả lập, Kafka chỉ mang phiếu giữ đồ + SHA-256)</span>
const r2ObjectStore = new Map();
const claimCheckRecords = inspections.map((ins) =&gt; {
  const objectKey = &#96;inspections/2026/12/&#36;{ins.inspectionId}.jpg&#96;;
  const sha256 = crypto.createHash('sha256').update(ins.photoBuffer).digest('hex');
  r2ObjectStore.set(objectKey, Buffer.from(ins.photoBuffer));
  return {
    key: ins.equipmentId,
    valueJson: JSON.stringify({
      eventId: &#96;evt-cc-&#36;{ins.inspectionId}&#96;,
      eventType: 'EquipmentInspected',
      schemaVersion: 1,
      occurredAt: '2026-12-14T11:00:00.000Z',
      aggregateId: ins.equipmentId,
      data: {
        inspectionId: ins.inspectionId,
        inspectorId: ins.inspectorId,
        condition: ins.condition,
        photoRef: { bucket: 'labflow-inspections', objectKey, contentType: 'image/jpeg', sizeBytes: ins.photoBuffer.length, sha256 },
      },
    }),
  };
});
const ccStats = simulateKafkaProduce(claimCheckRecords);

if (TAMPER_ONE) {
  const corrupted = r2ObjectStore.get('inspections/2026/12/INSP-01.jpg');
  corrupted[0] = corrupted[0] ^ 0xff;
}

let checksumOk = 0;
let checksumMismatch = 0;
for (const r of claimCheckRecords) {
  const ref = JSON.parse(r.valueJson).data.photoRef;
  const actualHash = crypto.createHash('sha256').update(r2ObjectStore.get(ref.objectKey)).digest('hex');
  if (actualHash === ref.sha256) checksumOk++;
  else checksumMismatch++;
}

const inlineAvgBytes = inlineStats.accepted &gt; 0 ? Math.round(inlineStats.totalLogBytes / inlineStats.accepted) : 0;
const ccAvgBytes = ccStats.accepted &gt; 0 ? Math.round(ccStats.totalLogBytes / ccStats.accepted) : 0;
const perRecordRatio =
  inlineStats.accepted &gt; 0 &amp;&amp; ccStats.accepted &gt; 0
    ? Math.round((inlineStats.totalLogBytes / inlineStats.accepted) / (ccStats.totalLogBytes / ccStats.accepted))
    : 0;

const ratioText =
  inlineStats.accepted &gt; 0
    ? &#96;TB mỗi bản ghi lọt qua: Base64=&#36;{inlineAvgBytes} B/rec vs Claim-Check=&#36;{ccAvgBytes} B/rec (~&#36;{perRecordRatio} lần nhỏ hơn mỗi bản ghi)&#96;
    : &#96;Cách nhét Base64 bị từ chối toàn bộ 20/20 bản ghi (0 bản ghi lọt qua)&#96;;

console.log('&#92;n--- KẾT QUẢ SO SÁNH (20 biên bản kiểm tra thiết bị) ---');
console.log(&#96;[SAI - Nhét Base64 vào Kafka]  Chấp nhận=&#36;{inlineStats.accepted}/20 | Từ chối (nhãn mô phỏng: RecordTooLarge)=&#36;{inlineStats.rejectedTooLarge}/20 | Log=&#36;{inlineStats.totalLogBytes} B | RF=3 tổng=&#36;{inlineStats.replicatedBytes} B | Số lô=&#36;{inlineStats.batches} (&#36;{inlineStats.avgRecordsPerBatch} rec/lô)&#96;);
console.log(&#96;[ĐÚNG - Claim-Check + R2]      Chấp nhận=&#36;{ccStats.accepted}/20 | Từ chối (nhãn mô phỏng: RecordTooLarge)=&#36;{ccStats.rejectedTooLarge}/20 | Log=&#36;{ccStats.totalLogBytes} B | RF=3 tổng=&#36;{ccStats.replicatedBytes} B | Số lô=&#36;{ccStats.batches} (&#36;{ccStats.avgRecordsPerBatch} rec/lô)&#96;);
console.log(&#96;So sánh: &#36;{ratioText} | Consumer kiểm SHA-256: khớp=&#36;{checksumOk}/20, lệch=&#36;{checksumMismatch}/20&#96;);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Tham số: MAX_RECORD_BYTES=1048576 B | batch.size=16384 B | RF=3 | TAMPER_ONE=0

--- KẾT QUẢ SO SÁNH (20 biên bản kiểm tra thiết bị) ---
[SAI - Nhét Base64 vào Kafka]  Chấp nhận=15/20 | Từ chối (nhãn mô phỏng: RecordTooLarge)=5/20 | Log=6003660 B | RF=3 tổng=18010980 B | Số lô=15 (1 rec/lô)
[ĐÚNG - Claim-Check + R2]      Chấp nhận=20/20 | Từ chối (nhãn mô phỏng: RecordTooLarge)=0/20 | Log=8765 B | RF=3 tổng=26295 B | Số lô=1 (20 rec/lô)
So sánh: TB mỗi bản ghi lọt qua: Base64=400244 B/rec vs Claim-Check=438 B/rec (~913 lần nhỏ hơn mỗi bản ghi) | Consumer kiểm SHA-256: khớp=20/20, lệch=0/20</div>

<p>Chênh lệch quá rõ: nhồi Base64 làm mất ngay <strong>5/20 biên bản</strong> vì vượt trần kích thước, khiến 15 biên bản còn lại chiếm <strong>6,00 MB</strong> trên log (trung bình <strong>400.244 B/bản ghi</strong>, phình thành <strong>18,01 MB</strong> sau nhân bản 3 bản) và phá nát gom lô (<strong>1 bản ghi/lô</strong>). Với Claim-Check, cả <strong>20/20 biên bản</strong> chui gọn vào <strong>1 lô duy nhất</strong> nặng chỉ <strong>8,77 KB</strong> (trung bình <strong>438 B/bản ghi</strong> — nhỏ hơn <strong>~913 lần tính trên mỗi bản ghi</strong>), đồng thời mã SHA-256 bảo chứng tệp ảnh trên R2 không hề bị lỗi byte hay bị ghi đè âm thầm.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tăng <code>message.max.bytes</code> lên 50 MB cho lọt ảnh là xong!"</strong> Nới trần kích thước (vốn tính theo <strong>cả record batch sau nén</strong>, không chỉ từng bản ghi rời) để nhồi tệp nhiều MB vào Kafka kéo theo hiệu ứng domino: (1) bạn phải rà soát đồng bộ hàng loạt cấu hình: <code>max.request.size</code> (producer), <code>message.max.bytes</code> (mức broker) / <code>max.message.bytes</code> (mức topic), <code>replica.fetch.max.bytes</code> (nhân bản giữa các broker) và <code>max.partition.fetch.bytes</code> / <code>fetch.max.bytes</code> (mọi consumer) — từ Kafka 0.10.1 (KIP-74) các giới hạn fetch chỉ là giới hạn mềm (batch đầu tiên quá lớn vẫn được trả về nên follower và consumer không bị kẹt vĩnh viễn), nhưng lệch cấu hình vẫn buộc phải đồng bộ lại trên mọi dịch vụ, làm vỡ hiệu quả gom lô và gây áp lực bộ nhớ/GC đột biến; (2) JVM trên broker và consumer dễ khựng vì thu gom rác (GC pause) khi cấp phát mảng byte khổng lồ; (3) lô bản ghi quá lớn đẩy sạch dữ liệu nóng khác khỏi bộ đệm trang (page cache) của hệ điều hành, làm chậm lây cả các topic khác trên cùng cụm. Hãy giữ bản ghi Kafka thật gọn và đưa tệp nhị phân lớn sang Object Storage.</p></div>

<h3>5. Mã thực chiến trên Apache Kafka 4.x: Node.js (KafkaJS) và Java (kafka-clients / Spring Kafka)</h3>
<p>Hai đoạn mã dưới đây minh hoạ cách dựng và tiêu thụ bản ghi sự kiện chuẩn chỉnh với Key bất biến, Kafka Headers, tham chiếu Claim-Check và lọc theo Header trước khi giải mã JSON trên cụm Apache Kafka 4.x thật. <em>(Đoạn này không chạy trong bài — cần broker Kafka ở máy bạn dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; hành vi tương đương về key, header và Claim-Check đã chạy thật ở Demo 1–3 phía trên.)</em></p>

<h4>Node.js (KafkaJS + TypeScript) — Hàm dựng sự kiện chuẩn &amp; consumer lọc bằng Header</h4>
<pre><code class="language-typescript"><span class="tok-comment">// Mã KafkaJS thật (không chạy trong bài — cần broker ở Bài 0.2; chi tiết triển khai ở Bài 6.3)</span>
<span class="tok-comment">// Lưu ý: kiểm tra hoạt động bảo trì của KafkaJS trên GitHub/npm hoặc cân nhắc @confluentinc/kafka-javascript</span>
import { Kafka, CompressionTypes, type Message } from 'kafkajs';
import crypto from 'node:crypto';

interface EquipmentInspectedData {
  inspectionId: string;
  equipmentId: string;
  inspectorId: string; <span class="tok-comment">// mã nhân viên vô danh, KHÔNG dùng email/CCCD thô</span>
  condition: 'OK' | 'DAMAGED_SCREEN' | 'MISSING_PART';
  photoRef: {
    bucket: string;
    objectKey: string;
    contentType: string;
    sizeBytes: number;
    sha256: string;
  };
}

function buildEquipmentEventRecord(args: {
  eventType: string;
  aggregateId: string;
  aggregateVersion: number;
  correlationId: string;
  causationId: string;
  traceparent: string;
  data: EquipmentInspectedData;
}): Message {
  const eventId = crypto.randomUUID();
  const occurredAt = new Date().toISOString(); <span class="tok-comment">// luôn dùng chuẩn UTC ISO-8601</span>

  return {
    key: args.aggregateId, <span class="tok-comment">// mã thực thể bất biến -&gt; giữ chặt thứ tự theo thiết bị</span>
    headers: {
      'x-event-type': args.eventType,
      'x-schema-version': '1',
      'x-producer': 'labflow-equipment-svc',
      'x-correlation-id': args.correlationId,
      'x-causation-id': args.causationId,
      traceparent: args.traceparent,
      'content-type': 'application/json',
    },
    value: JSON.stringify({
      eventId,
      eventType: args.eventType,
      schemaVersion: 1,
      occurredAt,
      producer: 'labflow-equipment-svc',
      aggregateId: args.aggregateId,
      aggregateVersion: args.aggregateVersion,
      data: args.data,
    }),
  };
}

async function runExample() {
  const kafka = new Kafka({ clientId: 'labflow-equipment-svc', brokers: ['127.0.0.1:9092'] });
  const producer = kafka.producer({ idempotent: true });
  await producer.connect();

  const record = buildEquipmentEventRecord({
    eventType: 'EquipmentInspected',
    aggregateId: 'EQP-204',
    aggregateVersion: 4,
    correlationId: 'corr-req-91',
    causationId: 'evt-return-882',
    traceparent: '00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01',
    data: {
      inspectionId: 'INSP-04',
      equipmentId: 'EQP-204',
      inspectorId: 'USR-STAFF-11',
      condition: 'DAMAGED_SCREEN',
      photoRef: {
        bucket: 'labflow-inspections',
        objectKey: 'inspections/2026/12/INSP-04.jpg',
        contentType: 'image/jpeg',
        sizeBytes: 1100000,
        sha256: 'e3b0c44298fc1c149afbf4c8996fb92427ae41e4649b934ca495991b7852b855',
      },
    },
  });

  await producer.send({
    topic: 'labflow.equipment.events',
    acks: -1, <span class="tok-comment">// acks=all</span>
    compression: CompressionTypes.GZIP,
    messages: [record],
  });

  <span class="tok-comment">// Hàm đọc Header chuẩn kiểu IHeaders của KafkaJS (Buffer | string | (Buffer | string)[] | undefined)</span>
  const readHeader = (v: Buffer | string | (Buffer | string)[] | undefined): string | undefined =&gt; {
    if (v === undefined) return undefined;
    const first = Array.isArray(v) ? v[0] : v;
    if (first === undefined) return undefined;
    return Buffer.isBuffer(first) ? first.toString('utf8') : String(first);
  };

  <span class="tok-comment">// Consumer lọc bằng Kafka Header TRƯỚC khi gọi JSON.parse()</span>
  <span class="tok-comment">// Lưu ý: đặt fromBeginning: true để nhóm mới đăng ký sau producer.send() vẫn đọc được sự kiện vừa gửi</span>
  const consumer = kafka.consumer({ groupId: 'cg-damage-billing' });
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.equipment.events', fromBeginning: true });
  await consumer.run({
    eachMessage: async ({ message }) =&gt; {
      const eventType = readHeader(message.headers?.['x-event-type']);
      if (eventType !== 'EquipmentInspected') return; <span class="tok-comment">// bỏ qua mà không cần JSON.parse()</span>

      const correlationId = readHeader(message.headers?.['x-correlation-id']) ?? 'unknown';
      const payload = JSON.parse(message.value?.toString('utf8') ?? '{}');
      console.log({ correlationId, eventId: payload.eventId, condition: payload.data?.condition });
    },
  });
}</code></pre>

<h4>Java (<code>kafka-clients</code> ProducerRecord + Spring Kafka <code>@KafkaListener</code> với <code>@Header</code>)</h4>
<pre><code class="language-java"><span class="tok-comment">// Mã Java kafka-clients + xem trước Spring Kafka (không chạy trong bài — cần broker ở Bài 0.2;</span>
<span class="tok-comment">// cấu hình Spring Boot đầy đủ học ở Bài 6.1)</span>
import org.apache.kafka.clients.producer.ProducerRecord;
import org.apache.kafka.common.header.internals.RecordHeader;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import java.nio.charset.StandardCharsets;
import java.util.List;

public class EquipmentEventAdapter {
  private final KafkaTemplate&lt;String, String&gt; kafkaTemplate;

  public EquipmentEventAdapter(KafkaTemplate&lt;String, String&gt; kafkaTemplate) {
    this.kafkaTemplate = kafkaTemplate;
  }

  public void publishInspected(String equipmentId, String correlationId, String causationId, String jsonPayload) {
    var headers = List.&lt;org.apache.kafka.common.header.Header&gt;of(
        new RecordHeader("x-event-type", "EquipmentInspected".getBytes(StandardCharsets.UTF_8)),
        new RecordHeader("x-schema-version", "1".getBytes(StandardCharsets.UTF_8)),
        new RecordHeader("x-producer", "labflow-equipment-svc".getBytes(StandardCharsets.UTF_8)),
        new RecordHeader("x-correlation-id", correlationId.getBytes(StandardCharsets.UTF_8)),
        new RecordHeader("x-causation-id", causationId.getBytes(StandardCharsets.UTF_8))
    );
    var record = new ProducerRecord&lt;&gt;("labflow.equipment.events", null, equipmentId, jsonPayload, headers);
    kafkaTemplate.send(record);
  }

  @KafkaListener(topics = "labflow.equipment.events", groupId = "cg-damage-billing")
  public void onEvent(
      @Header("x-event-type") String eventType,
      @Header(name = "x-correlation-id", required = false) String correlationId,
      @Payload String rawJson) {
    if (!"EquipmentInspected".equals(eventType)) {
      return; <span class="tok-comment">// lọc rẻ bằng Header trước khi giải mã DTO nghiệp vụ</span>
    }
    <span class="tok-comment">// Giải mã DTO, chỉ tải ảnh từ R2 và kiểm photoRef.sha256 khi cần xem xét hỏng hóc</span>
  }
}</code></pre>

<h3>6. "Nếu… thì sao", bằng chứng thực tế có nguồn, bài học từ cuongthai.com và góc kẻ xấu</h3>

<h4>Bốn tình huống "Nếu… thì sao" dev backend nào rồi cũng gặp</h4>
<ol>
  <li><strong>Nếu ném thẳng đối tượng Prisma hoặc JPA Entity vào <code>JSON.stringify()</code> rồi bắn lên Kafka thì sao?</strong> Các cột nội bộ trong CSDL (<code>passwordHash</code>, <code>internalNotes</code>, <code>deletedAt</code>) lập tức rò rỉ ra bus sự kiện dùng chung, và bất kỳ lần đổi tên cột CSDL bình thường nào cũng làm vỡ hàng loạt consumer của đội khác. Luôn chuyển đổi (map) sang một <strong>Event DTO</strong> riêng chỉ dành cho hợp đồng bên ngoài.</li>
  <li><strong>Nếu producer ghi <code>occurredAt</code> theo giờ địa phương không có múi giờ (<code>"2026-12-14 09:00:00"</code>) thì sao?</strong> Máy dev ở Việt Nam chạy UTC+7 trong khi container production chạy UTC — mọi sự kiện bị lệch 7 tiếng, làm sai lệch hoàn toàn thống kê theo cửa sổ thời gian (<a href="/courses/kafka/learn?lessonSlug=kafka-8-2-window-join">Bài 8.2</a>) và sổ kiểm toán. Luôn phát chuẩn ISO-8601 UTC có chữ <code>Z</code> cuối hoặc UTC epoch mili-giây.</li>
  <li><strong>Nếu consumer chỉ tin vào <code>Timestamp</code> của bản ghi Kafka thay vì trường <code>occurredAt</code> thì sao?</strong> Khi bộ chuyển tiếp Outbox (<a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Bài 7.3</a>) tạm dừng 10 phút lúc bảo trì, dấu <code>LogAppendTime</code> trên broker ghi 10:10 dù sinh viên đã trả thiết bị từ 10:00. Luôn coi <code>occurredAt</code> trong payload là nguồn sự thật duy nhất cho thời gian nghiệp vụ.</li>
  <li><strong>Nếu cần báo "thực thể đã bị xoá" trên một topic có bật log compaction thì sao?</strong> Bạn phát một bản ghi <strong>Tombstone (bia mộ)</strong> — mang đúng <code>key</code> của thực thể nhưng đặt <code>value = null</code> — để bộ dọn log của Kafka biết đường xoá sạch các ảnh chụp cũ của khoá đó sau khoảng thời gian ân hạn. Ta sẽ tự tay chạy mô phỏng compaction và tombstone ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>.</li>
</ol>

<h4>Bằng chứng thực tế có nguồn chính thức</h4>
<div class="callout ok"><p><strong>Blog kỹ thuật Cloudflare (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Cloudflare vận hành Kafka trên production từ năm 2014, mở rộng lên 14 cụm Kafka với khoảng 330 node trải khắp nhiều trung tâm dữ liệu, xử lý hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong tám năm. Một quy tắc thiết kế cốt lõi trên cụm <strong>Messagebus</strong> của họ là ép <strong>đúng MỘT kiểu thông điệp Protobuf cho mỗi topic</strong>. Kỷ luật chặt chẽ này ngăn hỗn loạn payload khi hàng trăm dịch vụ giao tiếp cùng lúc và giúp mọi consumer biết chính xác hình dạng dữ liệu trên topic trước khi đọc byte đầu tiên.</p></div>

<h4>Bài học thật từ chính <code>cuongthai.com</code></h4>
<div class="note-ct">
  <p><strong>1. Vì sao <code>cuongthai.com</code> đẩy ảnh và video sang Cloudflare R2 thay vì nhét vào PostgreSQL/Redis:</strong> Kiến trúc chạy thật của <code>cuongthai.com</code> tách tệp media nặng lên Cloudflare R2 (không tốn phí băng thông ra) còn PostgreSQL và Redis chỉ giữ metadata gọn nhẹ và khoá trỏ. Mẫu Claim-Check trên Kafka dùng đúng triết lý đó: giữ cuốn nhật ký sự kiện thật gọn và đẩy tệp nhị phân sang kho object.</p>
  <p><strong>2. Sự cố hay gặp (dev/test lọt vào bucket R2 production và gửi email thật):</strong> Chạy test/dev với khoá thật đã để lại tệp rác trên bucket production và bắn email báo cáo thật tới địa chỉ giả gây hàng chục thư bị trả về. <em>Liên hệ sang thiết kế sự kiện Kafka:</em> đừng bao giờ chỉ dựa vào tên topic để phân biệt môi trường — luôn đóng dấu header <code>x-env</code> / <code>x-producer</code> rõ ràng, tách hẳn cụm/bucket giữa dev và prod, và không nhét email thô vào payload sự kiện để tránh một consumer lỗi phát thư bừa ra người dùng thật.</p>
  <p><strong>3. Sự cố ngày 19–20/08/2026 (phát hành app desktop đua nhau):</strong> Nhiều phiên cùng bấm phát hành khiến số phiên bản tăng 11 lần trong 4,5 giờ và một phiên bản bị dựng hai lượt chồng lên nhau. <em>Liên hệ sang hợp đồng sự kiện:</em> mọi sự kiện đổi trạng thái phải mang <code>aggregateVersion</code> tăng đơn điệu cùng <code>eventId</code>, <code>correlationId</code> và <code>causationId</code> để vừa chặn ghi đè bản cũ vừa truy ngược chính xác phiên nào đã kích hoạt mỗi lượt tăng phiên bản.</p>
</div>

<h4>Góc kẻ xấu (kịch bản giả định &amp; cách phòng)</h4>
<div class="callout danger">
  <p><strong>Kịch bản giả định 1 — Thu hoạch dữ liệu cá nhân (PII Harvesting) từ nhật ký sự kiện:</strong> Giả sử kẻ tấn công chiếm được một microservice thống kê ít đặc quyền (chỉ cần đếm tần suất dùng thiết bị) nhưng đang đăng ký chung topic Fat event nơi producer lỡ nhồi cả họ tên, email, số điện thoại, CCCD của sinh viên. Kẻ xấu chẳng cần đụng tới PostgreSQL chính — chỉ việc dựng một consumer group mới với <code>auto.offset.reset=earliest</code> là hút sạch toàn bộ 7 ngày dữ liệu cá nhân trong retention của Kafka! <strong>Cách phòng:</strong> mặc định cấm PII thô trong topic dùng chung, siết quyền đọc theo từng topic bằng ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), và dùng Crypto-Shredding nếu trường nhạy cảm bắt buộc phải đi qua Kafka.</p>
  <p><strong>Kịch bản giả định 2 — Bom dung lượng (Payload Bomb) &amp; Giả mạo Header (Header Spoofing):</strong> Một API công khai nhận trường ghi chú <code>note</code> không giới hạn độ dài, hoặc chép mù quáng các HTTP header từ trình duyệt khách (<code>x-tenant-id</code>, <code>x-event-type</code>) sang Kafka Header. Kẻ xấu gửi đoạn chữ dài 2 MB làm nổ <code>RecordTooLargeException</code> (trên Java <code>kafka-clients</code>) hoặc <code>KafkaJSProtocolError</code> với loại <code>MESSAGE_TOO_LARGE</code> (trên KafkaJS) ở producer, hoặc nhét giả <code>x-event-type</code> để đánh lừa consumer tính tiền chạy nhầm. <strong>Cách phòng:</strong> kiểm tra trần độ dài và schema đầu vào ngay cửa API (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design — Bài 2.2</a>), và mọi Kafka Header phải do mã server tin cậy tự sinh ra, tuyệt đối không copy trực tiếp từ request người dùng.</p>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Coi mọi payload sự kiện là API công khai:</strong> thêm, sửa hay bỏ một trường đều phải mở Pull Request có chủ miền (domain owner) duyệt và cập nhật vào <strong>Danh mục sự kiện (Event Catalog)</strong> ghi rõ tên topic, key, bộ header, schema, thời hạn lưu và đội chịu trách nhiệm.</li>
  <li><strong>Tách cứng DB Entity khỏi Event DTO:</strong> các đội nghiêm túc đặt luật lint hoặc kiểm thử kiến trúc cấm import trực tiếp model Prisma/JPA vào module Kafka producer, tránh rò rỉ cột nội bộ và tránh gãy consumer mỗi lần đổi bảng CSDL.</li>
  <li><strong>Thư viện bọc (wrapper SDK) dùng chung toàn công ty:</strong> thay vì để mỗi lập trình viên tự gõ tay tên header một kiểu, đội nền tảng viết sẵn thư viện bọc tự động gắn <code>x-event-type</code>, <code>x-schema-version</code>, <code>x-producer</code>, <code>x-correlation-id</code>, <code>x-causation-id</code> và W3C <code>traceparent</code> lúc phát, và tự đọc/kiểm lúc nhận.</li>
  <li><strong>Chốt chặn tự động trong CI cho PII và kích thước payload:</strong> bộ unit test kiểm mẫu JSON xuất ra phải nhỏ hơn ngân sách kích thước của đội (ví dụ vài KB) và không chứa tên trường cấm như <code>password</code>, <code>token</code>, <code>citizenId</code> — trước khi nâng lên ép schema nhị phân bằng Schema Registry ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>.</li>
</ul>

<p>Khi gỡ lỗi key, header và timestamp trên cụm Kafka cục bộ ở máy bạn (<a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>), kỹ sư hay dùng <code>kafka-console-consumer.sh</code> để soi cùng lúc cả 4 ngăn bản ghi <em>(không chạy trong bài — cần broker Kafka đang chạy trên máy bạn)</em>. Thứ tự cột in ra cố định là: <strong>cột 1 = timestamp</strong>, <strong>cột 2 = headers</strong> (cách nhau bằng dấu phẩy), <strong>cột 3 = key</strong> và <strong>cột 4 = value</strong>. Lưu ý tham số <code>--property key.separator=" | "</code> <strong>chỉ ngăn cách giữa key với value</strong>; các trường đứng trước (timestamp, headers, key) vẫn phân tách bằng ký tự <strong>tab</strong>:</p>

<pre><code class="language-bash"><span class="tok-comment"># Soi đủ 4 ngăn bản ghi (Timestamp, Headers, Key, Value) trên cụm Kafka thật</span>
kafka-console-consumer.sh &#92;
  --bootstrap-server localhost:9092 &#92;
  --topic labflow.equipment.events &#92;
  --from-beginning &#92;
  --property print.timestamp=true &#92;
  --property print.headers=true &#92;
  --property print.key=true &#92;
  --property key.separator=" | "</code></pre>

<pre><code class="language-text"># Minh hoạ định dạng output (không phải output từ broker thật) — giữa Timestamp, Headers và Key là &lt;TAB&gt;; giữa Key và Value là " | ":
CreateTime:1797246000123	x-event-type:EquipmentInspected,x-schema-version:1,x-correlation-id:corr-req-91	EQP-204 | {"eventId":"9f3c7e1a-...","eventType":"EquipmentInspected","aggregateId":"EQP-204","aggregateVersion":4}</code></pre>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Sự kiện (Event) và Lệnh (Command) trên Kafka khác nhau ở điểm nào? Cho ví dụ cụ thể.</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Sự kiện là một sự thật bất biến ở thì quá khứ đã xảy ra (<code>EquipmentReturned</code>), phát ra cho 0 hoặc nhiều consumer group độc lập cùng đọc. Lệnh là yêu cầu hành động ở thể mệnh lệnh nhắm tới đúng một dịch vụ đích (<code>SendReturnEmail</code>), và dịch vụ đó có quyền từ chối. Nhét lệnh vào topic dùng chung sẽ trói chặt producer vào từng dịch vụ hạ nguồn.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Vậy có bao giờ được gửi Command qua Kafka không?" — Có, nhưng chỉ đặt trên một topic lệnh riêng do đúng 1 dịch vụ đích sở hữu khi cần đệm tải và giữ thứ tự theo key, không trộn chung với topic sự kiện công khai.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ trả lời "Event là bất đồng bộ còn Command là gọi HTTP đồng bộ" — cả hai đều có thể bất đồng bộ; khác biệt cốt lõi là <strong>ý định, quyền sở hữu và độ gắn kết (coupling)</strong>.</li>
    </ul>
  </li>
  <li><strong>[Junior] Giữa Thin Event (sự kiện mỏng) và Fat Event (ECST — mang trạng thái), bạn chọn cái nào làm mặc định trên Kafka và vì sao?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Chọn mặc định Fat Event (ECST) mang ảnh chụp tự đủ các trường nghiệp vụ không nhạy cảm tại <code>occurredAt</code>. Thin Event gây bão gọi ngược API khi nhiều consumer group cùng đọc hoặc replay, đồng thời khiến consumer đang lag đọc nhầm trạng thái hiện tại trên DB thay vì trạng thái lúc sự kiện xảy ra. Chỉ dùng Thin khi dữ liệu cực nhạy cảm cần kiểm lại quyền truy cập trực tiếp ở từng lượt đọc.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không chỉ gửi phần thay đổi (Delta) cho tiết kiệm băng thông?" — Vì khi consumer mới tham gia sau lúc segment cũ bị xoá theo retention, hoặc khi topic bật log compaction, các mảnh diff lẻ không đủ để tái tạo trạng thái hoàn chỉnh.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "Luôn chọn Thin cho tiết kiệm ổ cứng Kafka" mà bỏ quên chi phí nhân bản lượt gọi HTTP theo số consumer group và sai lệch trạng thái khi lag.</li>
    </ul>
  </li>
  <li><strong>[Mid-level · 1–2 năm] Trường nào nên đặt ở Kafka Headers, trường nào ở Value? Vì sao cần cả <code>correlationId</code> lẫn <code>causationId</code>?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Headers chứa siêu dữ liệu vận chuyển, định tuyến và truy vết (<code>x-event-type</code>, <code>x-schema-version</code>, <code>traceparent</code>, <code>x-correlation-id</code>, <code>x-causation-id</code>) giúp lọc và nối vết mà không cần giải mã Value. Dữ liệu nghiệp vụ cùng <code>eventId</code>/<code>occurredAt</code>/<code>aggregateVersion</code> giữ trong Value để bản ghi vẫn tự đứng được khi đổ sang kho dữ liệu không giữ header. <code>correlationId</code> gom cả một luồng yêu cầu đi qua nhiều dịch vụ, còn <code>causationId</code> chỉ đích danh sự kiện/request cha trực tiếp đã gây ra bước này.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không dùng luôn Timestamp có sẵn của bản ghi Kafka thay cho <code>occurredAt</code>?" — Vì khi Outbox/CDC hoặc retry phát trễ vài phút, dấu thời gian ghi vào broker bị lệch khỏi thời điểm hành động nghiệp vụ thực sự xảy ra.</li>
      <li><em>Lỗi hay gặp:</em> Nhầm <code>correlationId</code> với <code>eventId</code> (mỗi dịch vụ lại tự sinh <code>correlationId</code> mới, làm đứt luôn chuỗi truy vết từ đầu đến cuối).</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] Một tính năng cần phát sự kiện kèm tệp PDF biên bản kiểm định nặng 20 MB và thông tin liên hệ người dùng, đồng thời phải đáp ứng yêu cầu xoá dữ liệu cá nhân. Bạn thiết kế payload thế nào?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Tuyệt đối không nới <code>message.max.bytes</code> lên 20 MB và không ghi PII thô vào nhật ký bất biến. Dùng <strong>Claim-Check Pattern</strong>: tải tệp PDF 20 MB lên Object Storage (R2/S3) trước, rồi chỉ gửi <code>{ bucket, objectKey, sizeBytes, sha256 }</code> qua Kafka để giữ nguyên lợi thế batching, nhân bản và page cache. Với PII, chỉ truyền <code>userId</code> vô danh (consumer tra thông tin liên hệ còn hiệu lực lúc cần) — hoặc áp dụng <strong>Crypto-Shredding</strong> (mã hoá theo khoá riêng từng người dùng, xoá khoá khi nhận yêu cầu xoá dữ liệu) nếu bắt buộc nhúng trường nhạy cảm.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu producer tải tệp lên R2 xong rồi sập trước khi ghi vào Kafka thì sao?" — Bạn chỉ bị một tệp mồ côi trên R2 (dọn sạch bằng luật tự hết hạn object lifecycle — xem <a href="/courses/object-storage/learn?lessonSlug=os-6-3-orphans">Object Storage — Bài 6.3</a>), an toàn hơn nhiều so với việc phát sự kiện Kafka trỏ vào một object chưa tồn tại! Luôn tải object trước rồi mới ghi Outbox/Kafka.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất "nén file PDF 20 MB bằng zstd rồi tăng <code>message.max.bytes</code>" hoặc "viết script xoá bản ghi của user đó trong partition Kafka".</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Khuếch đại bão gọi ngược của Thin Event:</strong> Chạy lại Demo 1 với 6 consumer group và tỉ lệ lag 50%: <code>CONSUMER_GROUPS=6 LAG_RATIO=0.5 node chay/kafka-5-1-thiet-ke-su-kien/01-mo-phong-lenh-vs-su-kien-va-fat-thin.mjs</code>. Đối chiếu số lượt gọi ngược HTTP (vọt từ 600 lên 900) và số lần đọc sai trạng thái vì lag (tăng từ 60 lên 75) so với Fat (ECST) vẫn giữ nguyên 0/0.</li>
    <li><strong>Nhìn tận mắt hot partition khi tăng số partition:</strong> Chạy Demo 2 với 6 partition và 90% lượt mượn dồn vào một phòng lab: <code>PARTITIONS=6 HOT_RATIO=0.9 node chay/kafka-5-1-thiet-ke-su-kien/02-mo-phong-key-header-va-truy-vet.mjs</code>. Đếm xem có bao nhiêu partition ngồi không (<code>0</code> bản ghi) khi dùng <code>key = labRoom</code> so với phân bố đều khi dùng <code>key = loanId</code>.</li>
    <li><strong>Siết trần kích thước broker &amp; thử phát hiện tệp bị sửa bằng SHA-256:</strong> Chạy Demo 3 với trần 256 KiB và cố tình làm hỏng 1 byte ảnh trên R2: <code>MAX_RECORD_BYTES=262144 TAMPER_ONE=1 node chay/kafka-5-1-thiet-ke-su-kien/03-mo-phong-kich-thuoc-ban-ghi-va-claim-check.mjs</code>. Xác nhận cách nhét Base64 bị từ chối toàn bộ <code>20/20</code> bản ghi, trong khi Claim-Check vẫn gom <code>20/20</code> bản ghi vào 1 lô và bắt ngay ảnh bị sửa (<code>lệch=1/20</code>).</li>
    <li><strong>Tự thiết kế hợp đồng sự kiện cho LabFlow trên giấy:</strong> Phác thảo đủ 4 ngăn (<code>Key</code>, <code>Headers</code>, <code>Value</code>, <code>Timestamp</code>) cho sự kiện mới <code>LabBookingCheckedIn</code> (khi sinh viên quét mã QR vào phòng lab và hệ thống lưu tuỳ chọn một ảnh chụp cửa ra vào). Tự kiểm đủ tiêu chí: tên thì quá khứ, key thực thể bất biến, <code>occurredAt</code> chuẩn UTC, <code>aggregateVersion</code>, con trỏ Claim-Check cho ảnh, và không có email/SĐT/CCCD thô trong Value.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 biến thể lệnh chạy xanh trên máy bạn ra khớp các con số nêu trên (900 lượt gọi ngược HTTP và 75 lỗi lag ở Demo 1; 4 partition bằng 0 với <code>labRoom</code> ở Demo 2; từ chối <code>20/20</code> dưới nhãn mô phỏng <code>RecordTooLarge</code> và <code>lệch=1/20</code> ở Demo 3), và bản phác thảo <code>LabBookingCheckedIn</code> đạt đủ mọi chốt kiểm.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event vs Command (Sự kiện vs Lệnh)</span><span class="v">Sự kiện là sự thật bất biến ở thì quá khứ phát cho nhiều bên đọc; lệnh là yêu cầu đích danh một bên thực hiện và có thể bị từ chối.</span></div>
  <div class="kv"><span class="k">Thin Event (Sự kiện mỏng)</span><span class="v">Payload tối giản chỉ mang mã ID, buộc consumer phải gọi ngược API nguồn để lấy chi tiết.</span></div>
  <div class="kv"><span class="k">Fat Event / ECST (Sự kiện mang trạng thái)</span><span class="v">Event-Carried State Transfer — đính kèm ảnh chụp trạng thái nghiệp vụ lúc xảy ra để consumer không cần gọi ngược kể cả khi lag hay replay.</span></div>
  <div class="kv"><span class="k">Delta Event (Sự kiện phần đổi)</span><span class="v">Payload chỉ chứa các trường vừa thay đổi; gọn nhẹ nhưng không dựng lại được trạng thái đầy đủ nếu log cũ đã bị xoá.</span></div>
  <div class="kv"><span class="k">Kafka Headers (Tiêu đề bản ghi)</span><span class="v">Các cặp khoá–giá trị gắn ngoài Value (<code>x-event-type</code>, <code>traceparent</code>, <code>x-correlation-id</code>) giúp lọc và truy vết mà không phải giải mã phần ruột.</span></div>
  <div class="kv"><span class="k">Correlation ID &amp; Causation ID (Mã tương quan &amp; Mã nguyên nhân)</span><span class="v"><code>correlationId</code> xâu chuỗi cả luồng xử lý xuyên dịch vụ; <code>causationId</code> trỏ đích danh sự kiện hoặc request cha vừa kích hoạt bản ghi này.</span></div>
  <div class="kv"><span class="k">Claim-Check Pattern (Mẫu phiếu gửi đồ)</span><span class="v">Lưu tệp nhị phân lớn (ảnh, PDF) lên Object Storage (R2/S3) rồi chỉ gửi tham chiếu nhỏ kèm mã băm SHA-256 trong Kafka.</span></div>
  <div class="kv"><span class="k">Crypto-Shredding (Huỷ khoá mã hoá)</span><span class="v">Mã hoá trường nhạy cảm trước khi gửi bằng khoá riêng từng người dùng để khi xoá khoá thì mọi bản sao cũ trong nhật ký bất biến đều không đọc được nữa.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Phát <strong>Sự kiện (Event) ở thì quá khứ</strong> (sự thật đã xác nhận) lên các topic Kafka dùng chung thay vì Lệnh (Command) — ghi một lần phục vụ mọi consumer group độc lập mà không phải sửa producer.</li>
  <li>Chọn mặc định <strong>Fat Event (ECST)</strong> mang ảnh chụp trạng thái sạch tại <code>occurredAt</code>; Thin Event làm nhân bản lượt gọi ngược HTTP theo số consumer group và đọc sai trạng thái tương lai khi bị consumer lag.</li>
  <li>Dùng có chủ đích cả 4 ngăn bản ghi Kafka: <strong>mã thực thể bất biến trong Key</strong> (giữ thứ tự + đều partition), <strong>siêu dữ liệu định tuyến/truy vết trong Headers</strong> (lọc trước <code>JSON.parse()</code>), <strong>trạng thái tự đủ trong Value</strong>, và không bao giờ nhầm broker <code>Timestamp</code> với <code>occurredAt</code> nghiệp vụ.</li>
  <li>Mọi sự kiện production cần bộ trường định danh và truy vết cốt lõi: <code>eventId</code>, <code>eventType</code>, <code>schemaVersion</code>, <code>occurredAt</code> (UTC), <code>producer</code>, <code>aggregateId</code>, <code>aggregateVersion</code>, <code>correlationId</code>, <code>causationId</code> và <code>traceparent</code>.</li>
  <li>Tuyệt đối không nhồi tệp nhiều MB hay PII thô vào Kafka: dùng <strong>Claim-Check Pattern</strong> (Object Storage + SHA-256) để bảo vệ batching/nhân bản, và giữ dữ liệu cá nhân ra khỏi nhật ký bất biến (dùng ID vô danh hoặc Crypto-Shredding).</li>
  <li>Bước tiếp theo trong Chương 5: chọn số partition và quy ước đặt tên topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>), ép hợp đồng bằng Avro/Protobuf và Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>), và cấu hình retention cùng log compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>).</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Nguồn chuẩn xác cho cấu trúc bản ghi (key, headers, value, timestamp) và bảng cấu hình giới hạn kích thước ở broker/producer/consumer (<code>message.max.bytes</code>, <code>max.request.size</code>, <code>batch.size</code>).</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Xử lý 1 nghìn tỉ tin nhắn bằng Apache Kafka (2022)</span><span class="lc-sub">Kiến trúc thực tế 14 cụm và ~330 node, cùng lý do cụm Messagebus của Cloudflare quy định đúng một kiểu thông điệp Protobuf mỗi topic.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Mẫu thiết kế sự kiện &amp; kiến trúc</span><span class="lc-sub">Hướng dẫn thực chiến về Event-Carried State Transfer, Claim-Check, chọn single-event vs multi-event topic và sử dụng Kafka Headers.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">Tài liệu KafkaJS (Node.js)</span><span class="lc-sub">Tài liệu API chính thức về phát bản ghi kèm key, headers, nén lô và đọc buffer tiêu đề/giá trị trong Node.js/TypeScript.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham khảo Spring for Apache Kafka</span><span class="lc-sub">Hướng dẫn chính thức dùng <code>KafkaTemplate</code>, gắn <code>RecordHeader</code> trên <code>ProducerRecord</code> và đọc tiêu đề gọn bằng <code>@Header</code> trong <code>@KafkaListener</code>.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — How many partitions, and naming conventions|||5.2 — Bao nhiêu partition, và quy ước đặt tên",
      slug: "kafka-5-2-so-partition",
      type: "LESSON",
      isFreePreview: true,
      description: "Tính số partition Kafka theo thông lượng đỉnh và chi phí ẩn của over-partitioning, hiểu vì sao không thể giảm partition và cách di trú an toàn v1→v2, cùng quy ước đặt tên topic theo miền sạch cho broker, JMX metric và phân quyền ACL.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · Designing topics and events</span>
<h2>Picking the right partition count and naming topics so your cluster still scales three years later</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a> you designed what goes <em>inside</em> every Kafka record. Now you face the two structural decisions you make before publishing the very first byte to production: <strong>how many partitions should this topic have, and what should we name it?</strong> Both choices look trivial on day one and become painful to undo in year two. Pick too few partitions and your consumer group hits a hard ceiling during a traffic spike; pick a thousand "just in case" and you quietly bleed file descriptors, producer RAM, batching efficiency, and failover speed. Even worse, Apache Kafka <strong>never lets you decrease</strong> a topic's partition count, and increasing it mid-flight reshuffles key-based routing. In this lesson you will calculate partition counts from real throughput bottlenecks, measure the hidden cost of over-partitioning, see why doubling partitions still breaks keyed ordering and log compaction, and enforce a domain-driven naming convention that protects JMX metrics and prefix ACLs.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design — Lesson 1.1 (Quick back-of-the-envelope estimation from real measurements)</a> and <a href="/courses/api-design/learn?lessonSlug=api-1-4-dat-ten">API &amp; System Design — Lesson 1.4 (Naming, casing and consistency)</a>: general back-of-the-envelope math and REST resource naming hygiene. This lesson does <strong>not</strong> repeat those basics — instead we dive straight into <strong>Apache Kafka's partitioning physics and broker rules</strong>: sizing partitions from consumer bottlenecks, rounding to broker-friendly multiples, quantifying over-partitioning overhead, safe <code>v1 → v2</code> migration when partition counts cannot shrink, broker character limits, JMX dot/underscore collisions, and prefix ACL safety.</p></div>

<h3>1. Sizing partitions from throughput: the starting formula, the real bottleneck, and clean multiples</h3>
<p>Think of a Kafka topic as a university equipment warehouse with multiple checkout counters, or a highway toll plaza with multiple lanes. Each <strong>partition</strong> is one independent lane: cars inside the same lane stay in strict order, and adding more cashiers only speeds up traffic up to the number of open lanes (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>). If you build only 2 lanes for a campus festival, traffic jams for hours even if you hire 10 staff members. On the other hand, if you build 500 toll booths for a quiet street with 3 cars per minute, you waste land, electricity, and coordination overhead just keeping empty booths open.</p>

<p>In Apache Kafka, a partition is simultaneously the unit of <strong>parallelism</strong>, <strong>ordering</strong>, <strong>replication</strong>, and <strong>disk storage</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Lesson 1.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Lesson 1.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>). Choosing the partition count therefore balances two opposing forces: <strong>throughput &amp; scale headroom</strong> on the floor, and <strong>broker/client resource overhead</strong> on the ceiling.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Target peak (T)</span><span class="lz-t">Measure peak, add headroom</span><span class="lz-d">Never size for daily average. Take peak burst traffic (e.g., course registration or flash sale) and multiply by a growth buffer such as <code>1.5×–2×</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Measure P &amp; C</span><span class="lz-t">Benchmark 1 partition end-to-end</span><span class="lz-d">Measure how fast one producer writes to one partition (<code>P</code>) and how fast one consumer actually processes records from one partition (<code>C</code>), including DB/HTTP calls.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Apply formula</span><span class="lz-t">Compute max(ceil(T/P), ceil(T/C))</span><span class="lz-d">In real business apps, the consumer side (<code>C</code>) almost always dominates because writing to PostgreSQL or calling APIs is far slower than sequential disk appends on a broker.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Round &amp; cap</span><span class="lz-t">Pick a broker-friendly multiple</span><span class="lz-d">Round up to a clean multiple of your broker count (e.g., <code>6</code>, <code>12</code>, <code>24</code>, <code>36</code> on a 3-broker cluster) and verify total cluster partitions stay within your operational budget.</span></div>
</div>

<p>Here is the classic <strong>back-of-the-envelope</strong> starting formula (treat it as an estimation tool whose assumptions you must benchmark on your own workload — load testing methodology will be covered in depth in <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>):</p>

<pre><code class="language-text">Target peak throughput with headroom:   T = Peak_Traffic × Headroom_Factor
Minimum partitions needed:              N_min = max( ceil(T / P), ceil(T / C) )
Practical partition count:              Round N_min up to a clean multiple of Broker_Count
                                        (e.g., on 3 brokers: 3, 6, 12, 24, 36)

Where:
  T = Peak throughput (MB/s or messages/s) including 1.5x–2x growth headroom
  P = Measured throughput of 1 producer writing to 1 partition (MB/s or messages/s)
  C = Measured throughput of 1 consumer processing 1 partition (MB/s or messages/s)</code></pre>

<p>Why does rounding to a <strong>highly divisible multiple</strong> like <code>12</code> or <code>24</code> matter so much? Because Kafka distributes whole partitions — it can never split half a partition between two consumers or two brokers. On a 3-broker cluster, <code>12</code> partitions place <strong>4 leaders per broker</strong> cleanly, and your consumer group can scale smoothly through <code>1 → 2 → 3 → 4 → 6 → 12</code> instances with <strong>0% load imbalance</strong>. By contrast, picking <code>11</code> (a prime number) or <code>10</code> guarantees uneven load at almost every scaling step: with <code>10</code> partitions and <code>4</code> consumers, two consumers carry 3 partitions while the other two carry 2 — a 50% workload skew that makes your busiest instances lag first.</p>

<h4>What actually breaks when you over-partition ("just give it 1,000 partitions")?</h4>
<p>Before Kafka 4.0 removed ZooKeeper in favor of KRaft (<a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Lesson 1.2</a>), ZooKeeper metadata bottlenecks put a tight cap on total partitions per cluster. KRaft dramatically improves controller metadata scalability, so many beginners assume partitions are now "free". They are <strong>not</strong>. Even on Kafka 4.4.0 with KRaft, every single partition replica carries real hardware costs:</p>

<table>
  <thead>
    <tr>
      <th>Hidden Cost of Over-Partitioning</th>
      <th>What Happens Inside Broker / Client</th>
      <th>Symptom You Feel in Production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Open file descriptors &amp; disk files</strong></td>
      <td>Every partition replica stores segments on disk, and each segment consists of at least 3 physical files (<code>.log</code>, <code>.index</code>, <code>.timeindex</code>; default <code>segment.bytes=1073741824</code>). Multiply by <code>replication.factor=3</code> and 7 days of retention (<code>log.retention.hours=168</code>).</td>
      <td>Brokers hit OS <code>ulimit -n</code> (<code>Too many open files</code>), suffer fragmented disk I/O across thousands of files, or run out of filesystem inodes.</td>
    </tr>
    <tr>
      <td><strong>Producer batch fragmentation &amp; RAM</strong></td>
      <td>Producers allocate send buffers <em>per partition</em> (default <code>batch.size=16384</code>, <code>linger.ms=5</code> from Kafka 4.0). Spreading the same traffic over 100× more partitions starves every partition of records.</td>
      <td>Tiny 1-record batches fire when <code>linger.ms</code> expires, killing compression ratio and forcing each produce request to carry many fragmented small batches with higher per-batch overhead while eating producer heap/buffer memory.</td>
    </tr>
    <tr>
      <td><strong>Consumer memory &amp; rebalance overhead</strong></td>
      <td>Each consumer buffers fetched data per assigned partition, and every group rebalance must serialize and assign the entire partition map across members (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Lesson 3.4</a>).</td>
      <td>Higher consumer memory footprint, slower rebalances during rolling deploys, and noisy per-partition monitoring dashboards.</td>
    </tr>
    <tr>
      <td><strong>Leader election &amp; failover latency</strong></td>
      <td>When a broker restarts or crashes, the KRaft controller must elect new leaders and resync ISR for every leader partition that lived on that broker.</td>
      <td>Noticeable unavailability window during rolling broker upgrades or sudden node crashes; end-to-end write latency spikes while leaders move.</td>
    </tr>
  </tbody>
</table>

<h4>Demo 1 (real runnable simulation): throughput sizing, consumer scaling skew, and the 100× over-partitioning penalty</h4>
<p>Run this standalone Node.js simulation on your machine to see both sides of the equation with real numbers — no Kafka broker required:</p>

<pre><code class="language-bash">node chay/kafka-5-2-so-partition/01-mo-phong-dinh-co-partition.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-5-2-so-partition/01-mo-phong-dinh-co-partition.mjs</span>
<span class="tok-comment">// Part A: compute N_min = max(ceil(T / P), ceil(T / C)), round to broker multiple</span>
const targetMsgS = Math.ceil(PEAK_MSG_PER_SEC * HEADROOM);
const targetMbS = (targetMsgS * AVG_RECORD_BYTES) / (1024 * 1024);
const minByProducer = Math.ceil(targetMbS / PRODUCER_MB_S);
const minByConsumer = Math.ceil(targetMsgS / CONSUMER_MSG_S);
const nMin = Math.max(minByProducer, minByConsumer);
const nRecommended = Math.ceil(nMin / BROKERS) * BROKERS;

<span class="tok-comment">// Part B: measure open segment files, batch fill under linger.ms=5, producer buffer RAM</span>
const openFilesCluster = totalReplicas * SEGMENTS_PER_PART * 3; <span class="tok-comment">// .log, .index, .timeindex</span>
const msgPerPartPerWindow = (targetMsgS / n) * (LINGER_MS / 1000);
const producerBufKiB = Math.round((n * BATCH_SIZE) / 1024);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — phép tính ước lượng dựa trên giả định nêu rõ.

=== PHẦN A: ĐỊNH CỠ THEO THÔNG LƯỢNG (PEAK + DỰ PHÒNG) ===
Giả định: đỉnh=2400 msg/s × dự phòng 1.5x =&gt; mục tiêu=3600 msg/s (3.52 MB/s, TB 1024 B/rec)
Năng lực đo thử 1 partition: Producer=15 MB/s | Consumer=350 msg/s | Cụm=3 broker, RF=3
  ceil(T / P) = 1 partition (producer dư sức)
  ceil(T / C) = 11 partition (consumer là nút cổ chai thật sự)
  N_min = max(1, 11) = 11 -&gt; làm tròn bội số 3 broker =&gt; đề xuất N = 12

--- So độ đều khi scale consumer (C = 2, 3, 4, 6, 12, 16) ---
N = 10 partition:
  C=2: max=5P/c, min=5P/c, lệch=0%, rảnh=0
  C=3: max=4P/c, min=3P/c, lệch=33%, rảnh=0
  C=4: max=3P/c, min=2P/c, lệch=50%, rảnh=0
  C=6: max=2P/c, min=1P/c, lệch=100%, rảnh=0
  C=12: max=1P/c, min=1P/c, lệch=0%, rảnh=2
  C=16: max=1P/c, min=1P/c, lệch=0%, rảnh=6
N = 11 partition:
  C=2: max=6P/c, min=5P/c, lệch=20%, rảnh=0
  C=3: max=4P/c, min=3P/c, lệch=33%, rảnh=0
  C=4: max=3P/c, min=2P/c, lệch=50%, rảnh=0
  C=6: max=2P/c, min=1P/c, lệch=100%, rảnh=0
  C=12: max=1P/c, min=1P/c, lệch=0%, rảnh=1
  C=16: max=1P/c, min=1P/c, lệch=0%, rảnh=5
N = 12 partition:
  C=2: max=6P/c, min=6P/c, lệch=0%, rảnh=0
  C=3: max=4P/c, min=4P/c, lệch=0%, rảnh=0
  C=4: max=3P/c, min=3P/c, lệch=0%, rảnh=0
  C=6: max=2P/c, min=2P/c, lệch=0%, rảnh=0
  C=12: max=1P/c, min=1P/c, lệch=0%, rảnh=0
  C=16: max=1P/c, min=1P/c, lệch=0%, rảnh=4
N = 24 partition:
  C=2: max=12P/c, min=12P/c, lệch=0%, rảnh=0
  C=3: max=8P/c, min=8P/c, lệch=0%, rảnh=0
  C=4: max=6P/c, min=6P/c, lệch=0%, rảnh=0
  C=6: max=4P/c, min=4P/c, lệch=0%, rảnh=0
  C=12: max=2P/c, min=2P/c, lệch=0%, rảnh=0
  C=16: max=2P/c, min=1P/c, lệch=100%, rảnh=0

=== PHẦN B: CHI PHÍ ẨN KHI ĐẶT THỪA PARTITION (OVER-PARTITIONING) ===
Cùng lưu lượng 3600 msg/s, batch.size=16384 B, linger.ms=5 ms, RF=3, 7 segment/partition (retention 7 ngày):
Partitions | Replicas/Broker | Leader/Broker | Tệp mở (.log/.idx/.tidx) | Msg/P/5ms | TB byte/lô | RAM đệm Max (KiB)
        12 |              12 |             4 |                      756 |      1.50 |       1536 |               192
        60 |              60 |            20 |                     3780 |      0.30 |       1024 |               960
       300 |             300 |           100 |                    18900 |      0.06 |       1024 |              4800
      1200 |            1200 |           400 |                    75600 |      0.01 |       1024 |             19200

Kết luận đo từ mô phỏng:
- Tăng từ 12 lên 1200 partition (100x) làm tổng tệp mở vọt từ 756 lên 75600, số leader phải bầu lại khi 1 broker sập tăng từ 4 lên 400, RAM đệm tối đa từ 192 KiB lên 19200 KiB.
- Tại N=1200, mỗi partition chỉ nhận 3.0 msg/s =&gt; gần như mọi lô chỉ có 1 bản ghi (1024 B thay vì đầy batch.size=16384 B), lô nhỏ, nén kém, mỗi request gửi broker phải mang nhiều lô vụn hơn nên tốn thêm overhead.</div>

<p>Look closely at those two tables. First, notice that even at <code>3,600 msg/s</code> (3.52 MB/s), the producer only needs <strong>1 partition</strong>, while the consumer side demands <strong>11 partitions</strong>. Rounding up from <code>11</code> to <code>12</code> gives <strong>0% skew</strong> across every common consumer deployment size (<code>2, 3, 4, 6, 12</code>) — whereas <code>10</code> or <code>11</code> suffers up to <strong>100% skew</strong> (some instances doing double the work of others) at <code>C = 6</code>. Second, look at Part B: cranking partitions 100× from <code>12</code> to <code>1,200</code> balloons open files from <strong>756 to 75,600</strong>, jumps the number of leaders that must be re-elected on a single-broker crash from <strong>4 to 400</strong>, inflates maximum producer batch buffer memory from <strong>192 KiB to 19,200 KiB</strong> (per producer instance!), and starves each partition down to <code>0.01</code> messages per <code>5 ms</code> linger window — yielding tiny 1-record batches with poor compression and higher per-batch request overhead.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaving <code>auto.create.topics.enable=true</code> with default <code>num.partitions=1</code> on production.</strong> In Apache Kafka 4.x, brokers ship with <code>auto.create.topics.enable=true</code>, <code>num.partitions=1</code>, and <code>default.replication.factor=1</code> so local quickstarts work effortlessly. If you forget to flip <code>auto.create.topics.enable=false</code> on production, the first producer that publishes to a new topic — or even a typoed topic name — silently creates a <strong>1-partition, 1-replica</strong> topic. You get zero horizontal consumer scaling; if that single broker crashes or reboots the topic stops serving requests, and if its disk fails you lose the data permanently because there are no replicas. Always disable auto-creation on staging and production, and pre-create every topic with explicit partition count and <code>replication.factor=3</code> + <code>min.insync.replicas=2</code>.</p></div>

<h3>2. Why you can NEVER shrink partitions — and the real cost of increasing them mid-flight</h3>
<p>Suppose your team starts with 12 partitions, realizes traffic is small, and asks: <em>"Can we shrink it down to 6 partitions to save broker resources?"</em> The answer in Apache Kafka is an absolute <strong>no</strong>. Kafka's admin API and <code>kafka-topics.sh --alter --partitions</code> reject any partition count less than or equal to the current count. And if you instead try to <strong>increase</strong> partitions later (for example from <code>6</code> to <code>10</code> or even doubling <code>6</code> to <code>12</code>), Kafka lets you do it — but with three sharp side effects that catch teams off guard.</p>

<p>Picture a shift logbook split into 6 physical notebooks. You cannot tear pages out of Notebook 5 and glue them into Notebook 0 without destroying every line number (offset) written on the sticky notes of every shift worker. Conversely, if you add Notebooks 6 through 11 mid-shift and change the filing rule from <code>mod 6</code> to <code>mod 12</code>, half of the equipment histories suddenly split across two different notebooks — two clerks read them in parallel and process "Returned" before "Borrowed"!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Why shrinking is forbidden</span><span class="lz-v">Offsets are monotonic integers local to each <code>(topic, partition)</code>, stored in immutable append-only segments and tracked per partition inside <code>__consumer_offsets</code>. Dropping or merging <code>P6..P11</code> would either permanently delete records or invalidate every consumer group's committed offsets.</span></div>
  <div class="lz-layer"><span class="lz-k">Cost 1 of growing · Key reshuffle</span><span class="lz-v">Default keyed partitioning computes <code>murmur2(key) % N</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>). Kafka does <strong>not</strong> move existing historical records when <code>N</code> grows — only <em>new</em> records hash with the new <code>N</code>. Even <strong>doubling</strong> <code>N</code> (6 → 12) moves roughly half of all keys to a brand-new partition, breaking per-key ordering while old records are still being drained.</span></div>
  <div class="lz-layer"><span class="lz-k">Cost 2 of growing · Broken compaction</span><span class="lz-v">On a log-compacted topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>), compaction only deduplicates keys <em>within the same partition</em>. If key <code>EQP-0004</code> has an old state in <code>P3</code> and its new state lands in <code>P9</code> after growing 6 → 12, both copies survive forever — consumers reading from offset 0 see contradictory states!</span></div>
  <div class="lz-layer"><span class="lz-k">Cost 3 of growing · auto.offset.reset=latest</span><span class="lz-v">When new partitions appear, producers refresh metadata and start writing to them before consumer groups finish rebalancing. Because the new partitions have no committed offset yet, any consumer configured with Kafka's default <code>auto.offset.reset=latest</code> jumps straight to the log end and <strong>silently skips</strong> every record written during that gap.</span></div>
</div>

<p>Note an important nuance: we already proved key reordering on an order workflow in <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>. Here we focus specifically on <strong>what happens to compacted topics, why doubling <code>6 → 12</code> does NOT save your keys, why shrinking is rejected, and how <code>auto.offset.reset=latest</code> drops brand-new partition records</strong>.</p>

<h4>Demo 2 (real runnable simulation): rejecting shrink 12→6, growing 6→10 vs doubling 6→12, and the <code>latest</code> skip bug</h4>
<p>Note that our simulation uses a deterministic 32-bit Murmur2 hash function to demonstrate the mathematical property of modulo partitioning (<code>hash(key) % N</code> changes target when <code>N</code> changes); do not assume a specific key lands on the exact same partition number across every real client library without verifying serializer bytes and partitioner settings.</p>

<pre><code class="language-bash">node chay/kafka-5-2-so-partition/02-mo-phong-khong-giam-va-tang-partition.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-5-2-so-partition/02-mo-phong-khong-giam-va-tang-partition.mjs</span>
<span class="tok-comment">// Compare growing 6 -&gt; 10 vs doubling 6 -&gt; 12 across 200 LabFlow equipment keys</span>
for (let i = 1; i &lt;= TOTAL_KEYS; i++) {
  const key = &#96;EQP-&#36;{String(i).padStart(4, '0')}&#96;;
  const pBefore = partOf(key, fromN);
  const pAfter = partOf(key, toN);
  if (pBefore !== pAfter) {
    moved++;
    splitCompactedKeys++; <span class="tok-comment">// Old state stays in pBefore; new state lands in pAfter</span>
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng hành vi partition &amp; offset của Apache Kafka.

=== PHẦN A: VÌ SAO KAFKA CẤM GIẢM SỐ PARTITION (12 -&gt; 6) ===
Kết quả alter(12 -&gt; 6): TỪ CHỐI
  Lý do: InvalidPartitionsException (mô phỏng): Topic hiện có 12 partition; không thể giảm xuống 6.
  Nếu ép cắt P6..P11: mất 6 partition chứa 393 bản ghi, làm hỏng 12 mốc committed offset trong __consumer_offsets.

=== PHẦN B: TĂNG SỐ PARTITION TRÊN 200 KHOÁ THIẾT BỊ LABFLOW (EQP-0001..EQP-0200) ===
Tăng 6 -&gt; 10: nhảy partition=160/200 (80.0%), giữ nguyên=40, key bị song trùng trên compacted topic=160
  Ví dụ nhảy: EQP-0001: P4-&gt;P8 | EQP-0002: P4-&gt;P0 | EQP-0003: P2-&gt;P4
Tăng nhân đôi 6 -&gt; 12: nhảy partition=101/200 (50.5%), giữ nguyên=99, key bị song trùng trên compacted topic=101
  Ví dụ nhảy: EQP-0004: P3-&gt;P9 | EQP-0009: P4-&gt;P10 | EQP-0010: P3-&gt;P9
  =&gt; Nhân đôi số partition KHÔNG cứu được thứ tự theo key hay compacted topic (vẫn ~50% key nhảy sang P_cũ + N_cũ)!

=== PHẦN C: BẪY auto.offset.reset=latest KHI TĂNG 6 -&gt; 12 GIỮA CHỪNG ===
Producer ghi 15 bản ghi vào P6..P11 trong lúc consumer chưa kịp rebalance xong:
  Tăng trực tiếp + auto.offset.reset=latest   =&gt; đọc được=0, BỎ SÓT VĨNH VIỄN=15/15
  Di trú topic mới v2 + earliest từ offset 0  =&gt; đọc được=15, bỏ sót=0/15 (ánh xạ key khác v1 nhưng ổn định trong v2 từ offset 0)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming "doubling partitions from 6 to 12 keeps existing keys in place."</strong> That intuition comes from binary trees, not modulo hashing. Look at Demo 2: when you double <code>6 → 12</code>, if <code>hash(key) % 6 == 3</code>, then <code>hash(key) % 12</code> has a 50% chance of staying <code>3</code> and a 50% chance of jumping to <code>3 + 6 = 9</code> (<code>101/200 = 50.5%</code> jumped in our run!). Doubling <em>only</em> guarantees that keys from <code>P3</code> will split into <code>{P3, P9}</code> instead of scattering everywhere — it still breaks strict ordering and permanently corrupts compacted state topics. (For consistent hashing algorithms used in caches/sharded databases, you will learn them in depth in <a href="/courses/distributed-systems">Distributed Systems</a>.)</p></div>

<h4>So when is <code>--alter --partitions</code> safe, and how do you migrate safely when it is NOT?</h4>
<ul>
  <li><strong>Safe to increase in place:</strong> Topics with <strong>no per-key ordering requirement</strong> (<code>key = null</code>, such as raw telemetry, clickstreams, or stateless logs) and <code>cleanup.policy=delete</code>, <em>provided</em> your consumers use <code>auto.offset.reset=earliest</code> so newly created partitions are read from offset 0.</li>
  <li><strong>Must migrate to a new topic (<code>v1 → v2</code>):</strong> Any topic that requires <strong>strict per-key ordering</strong>, uses <strong>log compaction</strong> (<code>cleanup.policy=compact</code>), feeds stateful Kafka Streams joins (which require co-partitioning — same partition count across joined topics, Chapter 8), or needs to <strong>reduce</strong> its partition count.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Create v2</span><span class="lz-t">Provision v2, hold consumers</span><span class="lz-d">Create <code>labflow.loan.events.v2</code> with the target partition count (e.g., <code>24</code>) and <code>RF=3</code>. Do <strong>not</strong> let consumers process <code>v2</code> yet while <code>v1</code> still has unread lag.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Stop &amp; drain v1</span><span class="lz-t">Pause v1 writes until LAG=0</span><span class="lz-d">Stop writes to <code>v1</code> (buffering new events in the transactional outbox) and wait until every consumer group finishes draining <code>v1</code> down to <code>LAG = 0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Cut over</span><span class="lz-t">Start v2 producers &amp; consumers</span><span class="lz-d">Only after all groups hit <code>LAG = 0</code> on <code>v1</code>, point producers to <code>v2</code> and start consumers processing <code>v2</code> from <code>earliest</code> (offset 0) so every key stays strictly ordered inside <code>v2</code> with zero missed records.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Retire v1</span><span class="lz-t">Wait retention, then delete v1</span><span class="lz-d">Keep <code>v1</code> read-only until its retention window expires (or archive to object storage), then delete <code>v1</code> to reclaim broker partitions and file descriptors.</span></div>
</div>

<h3>3. Domain-driven topic naming conventions: clean for humans, safe for brokers and ACLs</h3>
<p>Imagine opening a shared company Google Drive where folders are named <code>an_temp</code>, <code>folder_for_minh_service</code>, <code>Final_V2_REAL</code>, and <code>bookings_test</code>. Six months later nobody knows who owns what, whether deleting a folder breaks payroll, or which folder holds the source of truth. The exact same chaos hits Kafka clusters when teams name topics after consumer services (<code>email-service-queue</code>) or ad-hoc Jira tickets.</p>

<p>A strong Kafka naming convention solves <strong>four engineering problems at once</strong>: (1) any engineer instantly knows the <strong>domain owner</strong> and <strong>data semantics</strong>, (2) topic names obey every Apache Kafka broker &amp; JMX metric rule, (3) security teams can grant <strong>Prefix ACLs</strong> cleanly without leaking adjacent topics (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), and (4) monitoring dashboards can group metrics by domain automatically (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</p>

<h4>Three hard broker rules and the internal <code>__</code> convention</h4>
<table>
  <thead>
    <tr>
      <th>Rule / Convention</th>
      <th>Technical Constraint</th>
      <th>Why It Exists</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Allowed characters</strong> (Broker rule)</td>
      <td>ASCII letters, digits, dot, underscore, hyphen: <code>[a-zA-Z0-9._-]</code></td>
      <td>Topic names become filesystem directories on the broker (<code>&lt;topic&gt;-&lt;partition&gt;</code>); spaces, slashes, and Unicode break OS paths and CLI scripts.</td>
    </tr>
    <tr>
      <td><strong>Maximum length</strong> (Broker rule)</td>
      <td>Up to <strong>249 characters</strong> (cannot be empty, <code>.</code>, or <code>..</code>)</td>
      <td>Standard Linux filesystems (ext4/XFS) cap directory names at 255 bytes; Kafka reserves room for the <code>-&lt;partition&gt;</code> suffix.</td>
    </tr>
    <tr>
      <td><strong>Dot <code>.</code> vs Underscore <code>_</code> JMX collision</strong> (Broker rule)</td>
      <td>Kafka converts <code>.</code> into <code>_</code> inside JMX metric names!</td>
      <td>Two distinct topics <code>labflow.loan_events</code> and <code>labflow_loan.events</code> collide onto the exact same metric <code>labflow_loan_events</code> — the broker warns or rejects colliding names. <strong>Never mix <code>.</code> and <code>_</code> in the same cluster.</strong></td>
    </tr>
    <tr>
      <td><strong>Internal prefix <code>__</code></strong> (Convention — <code>QUY-UOC</code>)</td>
      <td>Kafka only reserves specific internal names (<code>__consumer_offsets</code>, <code>__transaction_state</code>, <code>__cluster_metadata</code>); brokers do <em>not</em> automatically reject arbitrary names like <code>__labflow.audit</code>.</td>
      <td>Avoiding the <code>__</code> prefix on application topics is an engineering convention enforced in CI linters so operational tooling and filters cleanly separate internal topics from business topics.</td>
    </tr>
  </tbody>
</table>

<h4>Anatomy of a clean domain-driven topic name (and matching consumer group name)</h4>
<p>Most mature engineering organizations adopt <strong>all-lowercase dot-separated segments</strong> (with hyphens <code>-</code> for multi-word segments and zero underscores <code>_</code>): <code>&lt;domain&gt;.&lt;entity-or-subdomain&gt;.&lt;category&gt;[.v&lt;N&gt;]</code>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>&lt;domain&gt;</code> — Product or bounded context (e.g., <code>labflow</code>, <code>billing</code>, <code>catalog</code>)</div><div class="lz-nsub">Establishes top-level ownership and serves as the primary boundary for Prefix ACLs and Grafana dashboards.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>&lt;entity&gt;</code> — Business noun / aggregate (e.g., <code>booking</code>, <code>loan</code>, <code>equipment</code>, <code>room-booking</code>)</div><div class="lz-nsub">Names the <em>data</em>, never the producer app or consumer service. Multiple services may consume <code>labflow.loan.events</code> over the next five years.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>&lt;category&gt;</code> — Semantic role (<code>events</code> · <code>state</code> · <code>raw</code> · <code>commands</code> · <code>retry-1m</code> · <code>dlq</code>)</div><div class="lz-nsub">Immediately signals retention/compaction expectations: <code>events</code> = immutable fact log; <code>state</code> = compacted latest snapshot (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>); <code>raw</code> = high-volume sensor/click stream; <code>dlq</code> / <code>retry-1m</code> = error pipeline (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>[.v&lt;N&gt;]</code> — Optional migration version &amp; paired Consumer Group convention</div><div class="lz-nsub">Omit <code>.v1</code> if you evolve schemas compatibly via Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), or append <code>.v2</code> only when breaking partition counts or keys. Pair with consumer group names like <code>cg.&lt;service&gt;.&lt;purpose&gt;</code> (e.g., <code>cg.notify.loan-receipt</code>) so ops immediately knows which service owns a lagging group.</div></div></div>
</div>

<h4>Good vs. Bad topic names (the 6 mistakes reviewers catch in PRs)</h4>
<table>
  <thead>
    <tr>
      <th>Bad Name</th>
      <th>Why It Hurts Later</th>
      <th>Better Domain Name</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>email-service-topic</code></td>
      <td>Named after a consumer. When Push Notification and Analytics also subscribe, the name becomes misleading.</td>
      <td><code>labflow.booking.events</code></td>
    </tr>
    <tr>
      <td><code>LabFlow.Loan_Events</code></td>
      <td>Mixed case causes typo bugs on case-sensitive brokers; mixing <code>.</code> and <code>_</code> triggers JMX metric collisions.</td>
      <td><code>labflow.loan.events</code></td>
    </tr>
    <tr>
      <td><code>send-late-fee-email</code></td>
      <td>Command verb masquerading as a shared topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a>).</td>
      <td><code>labflow.loan.events</code> (or private <code>labflow.notification.commands</code>)</td>
    </tr>
    <tr>
      <td><code>dev.labflow.loan.events</code> (on a shared prod cluster)</td>
      <td>Putting environments as prefixes on the <em>same</em> cluster invites catastrophic typos and noisy-neighbor crashes. Isolate clusters by environment instead!</td>
      <td>Separate dev/staging/prod clusters, clean name <code>labflow.loan.events</code></td>
    </tr>
    <tr>
      <td><code>all-events</code></td>
      <td>"Kitchen-sink" topic mixes incompatible retention, partition counts, keys, and ACL boundaries.</td>
      <td>Split per aggregate: <code>labflow.booking.events</code>, <code>labflow.equipment.events</code></td>
    </tr>
    <tr>
      <td><code>__labflow.audit</code></td>
      <td>Uses the <code>__</code> prefix conventionally reserved for Kafka internal topics (brokers do not block it automatically, so CI linters should).</td>
      <td><code>labflow.audit.events</code></td>
    </tr>
  </tbody>
</table>

<h4>Course-wide project: LabFlow's Topic Catalog &amp; Partition Sizing Blueprint</h4>
<p>Continuing our <strong>LabFlow</strong> event-driven campus platform from <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a> (assuming a 3-broker production cluster, <code>replication.factor=3</code>, <code>min.insync.replicas=2</code>), notice how different topics receive <strong>different</strong> partition counts tailored to their workload instead of one blind number:</p>

<table>
  <thead>
    <tr>
      <th>Topic Name</th>
      <th>Key</th>
      <th>Partitions (3 brokers)</th>
      <th>Cleanup Policy</th>
      <th>Why This Count?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>labflow.booking.events</code></td>
      <td><code>bookingId</code></td>
      <td><strong>6</strong></td>
      <td><code>delete</code> (7d)</td>
      <td>Moderate peak during semester lab registration; 6 divides evenly by 1, 2, 3, 6 consumers and 3 brokers without wasting files.</td>
    </tr>
    <tr>
      <td><code>labflow.loan.events</code></td>
      <td><code>loanId</code></td>
      <td><strong>12</strong></td>
      <td><code>delete</code> (7d)</td>
      <td>Core checkout/return stream with heavier consumer processing (DB + inventory + billing); 12 scales smoothly across 1, 2, 3, 4, 6, 12 consumers.</td>
    </tr>
    <tr>
      <td><code>labflow.equipment.state</code></td>
      <td><code>equipmentId</code></td>
      <td><strong>6</strong></td>
      <td><code>compact</code></td>
      <td>Latest snapshot of every lab instrument; low write rate, strict key uniqueness (so we size conservatively and never alter partitions in place).</td>
    </tr>
    <tr>
      <td><code>labflow.telemetry.raw</code></td>
      <td><code>deviceId</code></td>
      <td><strong>24</strong></td>
      <td><code>delete</code> (3d)</td>
      <td>High-frequency IoT temperature/power readings from hundreds of lab sensors; needs higher consumer parallelism and shorter retention to protect disk.</td>
    </tr>
    <tr>
      <td><code>labflow.notification.dlq</code></td>
      <td><code>originalKey</code></td>
      <td><strong>3</strong></td>
      <td><code>delete</code> (30d)</td>
      <td>Dead-letter topic (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>) with tiny volume; 3 partitions (1 leader/broker) is plenty while keeping 30 days for postmortem replay.</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 (real runnable simulation): CI Topic Naming Linter, JMX collision detector, and Prefix ACL leak check</h4>
<p>You can drop this exact style of validator into a GitHub Actions workflow so no bad topic name ever merges into production. Run it now:</p>

<pre><code class="language-bash">node chay/kafka-5-2-so-partition/03-mo-phong-kiem-dinh-ten-topic.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-5-2-so-partition/03-mo-phong-kiem-dinh-ten-topic.mjs</span>
<span class="tok-comment">// Check JMX metric collision where Kafka replaces "." with "_"</span>
const jmxName = t.replace(/&#92;./g, '_');
if (!metricBuckets.has(jmxName)) metricBuckets.set(jmxName, []);
metricBuckets.get(jmxName).push(t);

<span class="tok-comment">// Compare loose ACL prefix ("labflow.loan") vs dot-terminated strict prefix ("labflow.loan.")</span>
const matchedLoose = clusterTopics.filter((t) =&gt; t.startsWith('labflow.loan'));
const matchedStrict = clusterTopics.filter((t) =&gt; t.startsWith('labflow.loan.'));</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — Bộ kiểm định (Topic Naming Linter) chạy được ngay trong CI.

=== PHẦN A: KIỂM ĐỊNH 12 TÊN TOPIC (REQUIRE_ENV_PREFIX=0) ===
  [DAT] labflow.booking.events
  [DAT] labflow.room-booking.events.v2
  [DAT] labflow.equipment.state
  [DAT] labflow.notification.dlq
  [DAT] labflow.loan.retry-1m
  [LOI] labflow.loan_events
        - QUY-UOC: chứa "_" (cấm trộn với "." vì xung đột JMX metric)
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
  [LOI] labflow_loan.events
        - QUY-UOC: chứa "_" (cấm trộn với "." vì xung đột JMX metric)
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
  [LOI] LabFlow.Booking.Events
        - QUY-UOC: chứa chữ hoa (phải lowercase)
        - QUY-UOC: phân đoạn loại "Events" không thuộc danh mục chuẩn (events/commands/state/raw/dlq/retry-1m/retry-5m)
  [LOI] email-service.send-mail
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
        - QUY-UOC: chứa tên dịch vụ/worker ("service") thay vì tên miền dữ liệu
  [LOI] __labflow.internal
        - QUY-UOC: tránh tiền tố "__" (quy ước tách khỏi topic nội bộ Kafka như __consumer_offsets)
        - QUY-UOC: chứa "_" (cấm trộn với "." vì xung đột JMX metric)
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
  [LOI] labflow.booking events!
        - BROKER: chứa ký tự ngoài [a-zA-Z0-9._-]
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
  [LOI] labflow.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa...
        - BROKER: vượt trần 249 ký tự (253)
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
Tổng kết kiểm định: ĐẠT=5/12, LỖI=7/12

=== PHẦN B: PHÁT HIỆN XUNG ĐỘT JMX METRIC ("." BỊ ĐỔI THÀNH "_") ===
  [XUNG DOT JMX] metric="labflow_loan_events" bị trùng giữa: labflow.loan_events  &lt;==&gt;  labflow_loan.events
Tổng số cặp xung đột JMX phát hiện được: 1

=== PHẦN C: RÀ SOÁT ACL TIỀN TỐ (PREFIX ACL) ===
Danh sách topic trên cụm (5 topic): labflow.loan.events, labflow.loan.retry-1m, labflow.loan-audit.internal, labflow.loan-billing.secret, labflow.booking.events
  ACL tiền tố lỏng "labflow.loan"  =&gt; khớp 4 topic: labflow.loan.events, labflow.loan.retry-1m, labflow.loan-audit.internal, labflow.loan-billing.secret (LỌT 2 topic nội bộ!)
  ACL tiền tố chặt "labflow.loan." =&gt; khớp 2 topic: labflow.loan.events, labflow.loan.retry-1m (lọt=0)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Mixing dots and underscores, or using <code>dev.</code> prefixes on a shared production cluster.</strong> Demo 3 Part B proves how <code>labflow.loan_events</code> and <code>labflow_loan.events</code> collide onto the identical JMX metric <code>labflow_loan_events</code>. Even more dangerous is trusting a topic-name prefix like <code>dev.</code> to protect production data on a single shared cluster: one missing environment variable turns <code>&#36;{ENV}.labflow.loan.events</code> into <code>prod.labflow.loan.events</code> or pollutes production brokers with load-test traffic. Always run physically separate clusters per environment, and standardize on lowercase dot-and-hyphen names.</p></div>

<h3>4. Real Apache Kafka 4.x CLI commands, Node.js (KafkaJS), Spring Kafka, and GitOps code</h3>
<p><em>(The commands and client snippets below are not executed inside this lesson — they require a running Kafka broker on your machine, set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; the equivalent sizing, partition-alter, and naming behaviors were verified in Demos 1–3 above.)</em></p>

<h4>4.1 Apache Kafka 4.4.0 CLI (<code>kafka-topics.sh</code>)</h4>
<p>When you run <code>--describe</code> on your local broker, inspect the header row columns (<code>Topic</code>, <code>PartitionCount</code>, <code>ReplicationFactor</code>, <code>Configs</code>) and one row per partition showing <code>Partition</code>, <code>Leader</code>, <code>Replicas</code>, and <code>Isr</code>. Notice that on a 1-node local Docker cluster you use <code>--replication-factor 1</code>; on a 3-broker production cluster you use <code>--replication-factor 3</code> and <code>min.insync.replicas=2</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Create a production-grade topic with 12 partitions, RF=3, min.insync.replicas=2</span>
kafka-topics.sh --bootstrap-server broker1:9092 --create &#92;
  --topic labflow.loan.events &#92;
  --partitions 12 &#92;
  --replication-factor 3 &#92;
  --config min.insync.replicas=2 &#92;
  --config retention.ms=604800000

<span class="tok-comment"># 2. Inspect partition count, leader distribution across brokers, and ISR</span>
kafka-topics.sh --bootstrap-server broker1:9092 --describe &#92;
  --topic labflow.loan.events

<span class="tok-comment"># 3. Increasing partitions (ONLY safe for unkeyed/delete topics, NEVER for keyed/compacted)</span>
kafka-topics.sh --bootstrap-server broker1:9092 --alter &#92;
  --topic labflow.telemetry.raw &#92;
  --partitions 36

<span class="tok-comment"># 4. Attempting to shrink partitions (12 -&gt; 6): broker rejects with InvalidPartitionsException</span>
kafka-topics.sh --bootstrap-server broker1:9092 --alter &#92;
  --topic labflow.loan.events &#92;
  --partitions 6</code></pre>

<h4>4.2 Node.js (KafkaJS Admin API) &amp; Java / Spring Boot (<code>TopicBuilder</code>)</h4>
<p>In production, prefer creating topics via infrastructure pipelines rather than app startup — but for local dev, integration tests, or controlled migrations, here is the real API in both Node.js (KafkaJS) and Spring Boot (Spring for Apache Kafka):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS) — provisioning topics with explicit partitions &amp; configs</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-admin', brokers: ['localhost:9092'] });
const admin = kafka.admin();

async function ensureLabFlowTopics() {
  await admin.connect();
  try {
    await admin.createTopics({
      waitForLeaders: true,
      topics: [
        {
          topic: 'labflow.loan.events',
          numPartitions: 12,
          replicationFactor: 3, <span class="tok-comment">// Use 1 on a single-node local Docker cluster</span>
          configEntries: [
            { name: 'min.insync.replicas', value: '2' },
            { name: 'retention.ms', value: '604800000' }, <span class="tok-comment">// 7 days</span>
          ],
        },
        {
          topic: 'labflow.equipment.state',
          numPartitions: 6,
          replicationFactor: 3,
          configEntries: [
            { name: 'cleanup.policy', value: 'compact' },
            { name: 'min.insync.replicas', value: '2' },
          ],
        },
      ],
    });
  } finally {
    await admin.disconnect();
  }
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java / Spring Boot (Spring for Apache Kafka) — declarative NewTopic beans</span>
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.config.TopicConfig;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class LabFlowTopicConfig {

  @Bean
  public NewTopic loanEventsTopic() {
    return TopicBuilder.name("labflow.loan.events")
        .partitions(12)
        .replicas(3)
        .config(TopicConfig.MIN_IN_SYNC_REPLICAS_CONFIG, "2")
        .config(TopicConfig.RETENTION_MS_CONFIG, "604800000")
        .build();
  }

  @Bean
  public NewTopic equipmentStateTopic() {
    return TopicBuilder.name("labflow.equipment.state")
        .partitions(6)
        .replicas(3)
        .compact()
        .config(TopicConfig.MIN_IN_SYNC_REPLICAS_CONFIG, "2")
        .build();
  }
}</code></pre>

<h4>4.3 GitOps Topic Manifest (how platform teams review topic changes in Pull Requests)</h4>
<p>Instead of letting developers SSH into a broker to run <code>kafka-topics.sh</code> by hand, companies declare topics in version-controlled YAML or Terraform files (Infrastructure as Code will be covered in depth in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>), run the Demo 3 naming linter in CI, and apply automatically after PR approval:</p>

<pre><code class="language-yaml"><span class="tok-comment"># topics/labflow.yaml — reviewed via Git Pull Request before applying to cluster</span>
domain: labflow
owner_team: team-campus-platform
acl_prefix: "labflow.loan."
topics:
  - name: labflow.loan.events
    partitions: 12
    replication_factor: 3
    configs:
      min.insync.replicas: "2"
      retention.ms: "604800000"
      cleanup.policy: "delete"
  - name: labflow.notification.dlq
    partitions: 3
    replication_factor: 3
    configs:
      min.insync.replicas: "2"
      retention.ms: "2592000000"</code></pre>

<h3>5. "What if…", real-world evidence with sources, lessons from cuongthai.com, and the attacker's angle</h3>

<h4>Four "What if…" questions every backend engineer runs into</h4>
<ol>
  <li><strong>What if you start a keyed topic with <code>1</code> partition ("we have little traffic now") and traffic grows 10× six months later?</strong> You cannot run more than 1 active consumer in your consumer group, and you cannot safely bump <code>1 → 12</code> in place without breaking key ordering and compaction. Starting small topics with <strong>3 or 6 partitions</strong> (on a 3-broker cluster) costs almost nothing on modern KRaft brokers while giving you immediate horizontal headroom.</li>
  <li><strong>What if you deploy 10 consumer pods for a topic that only has 6 partitions?</strong> Kafka assigns at most 1 consumer per partition inside a single consumer group (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Lesson 3.2</a>), so <strong>4 pods sit completely idle</strong> burning cloud compute bills — unless you intentionally keep 1–2 warm standbys for fast failover.</li>
  <li><strong>What if you wonder whether to put <code>.v1</code> at the end of every topic name from day one?</strong> Two schools exist: adding <code>.v1</code> from the start makes a future <code>.v2</code> migration uniform, while omitting <code>.v1</code> keeps names cleaner because most schema changes are handled backward-compatibly in Schema Registry without ever changing topics (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>). Pick <em>one</em> rule across the whole company and document it — consistency beats personal preference (also see <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-8-1-quy-uoc">Legacy Code — Lesson 8.1</a>).</li>
  <li><strong>What if you serve 5,000 B2B tenants — should you create 1 topic per tenant (<code>tenant-42.events</code>) or share 1 topic keyed by <code>tenantId</code>?</strong> Creating 5,000 separate topics × 6 partitions × RF 3 explodes into <strong>90,000 partition replicas</strong>, smashing broker file descriptor limits and making consumer subscriptions a nightmare. Share one well-partitioned domain topic keyed by <code>tenantId</code> (or <code>tenantId:entityId</code>), and only split out a dedicated topic ("bulkhead") for the tiny handful of giant whale tenants whose traffic threatens noisy-neighbor lag (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Lesson 2.2</a>).</li>
</ol>

<h4>Real-world evidence from official engineering blogs</h4>
<div class="callout ok">
  <p><strong>Cloudflare Engineering Blog (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Operating Kafka in production since 2014, Cloudflare ran <strong>14 separate Kafka clusters (~330 nodes)</strong> across multiple data centers, processing over one trillion inter-service messages in eight years, with their Messagebus cluster enforcing one Protobuf message type per topic. <em>Lesson takeaway (architectural inference of this lesson, not stated as Cloudflare's cluster-splitting criterion):</em> combining multiple isolated clusters with strict single-schema topic discipline is a common pattern at scale to keep topic boundaries clean and limit blast radius.</p>
  <p><strong>Cloudflare Engineering Blog (24/01/2023) — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>:</strong> Running Kafka consumers on Kubernetes, Cloudflare found that naive liveness probes checking only broker connectivity marked stuck consumers as "healthy"; they switched to tracking committed offset progress and lag per partition. When your partition count is cleanly sized and every partition has clear ownership, per-partition health monitoring stays sharp instead of drowning in thousands of idle partitions.</p>
</div>

<h4>Real lessons from <code>cuongthai.com</code></h4>
<div class="note-ct">
  <p><strong>1. Incident on 18/08/2026 (deploy failed with <code>no space left on device</code> during a Next.js build):</strong> On <code>cuongthai.com</code>, a deploy on 18/08/2026 failed mid-way with <code>no space left on device</code> when the VPS disk dropped to 1.8 GB during a Next.js build. (Separately, on that same VPS, Docker build cache had once grown to 7.6 GB on the disk shared with PostgreSQL — one reason builds were later moved off the VPS and a weekly disk-cleanup job was added.) <em>Kafka parallel:</em> over-partitioning multiplies segment/index files across brokers and amplifies disk usage across retention windows — always budget disk and open file descriptors together with partition counts.</p>
  <p><strong>2. A common incident (dev/test credentials wrote junk files to the production R2 bucket and sent real emails to fake addresses):</strong> Relying on naming habits or manual discipline to share one production infrastructure with dev/test always fails eventually. <em>Kafka parallel:</em> never share a production Kafka cluster with dev/staging and hope a <code>dev.</code> topic prefix saves you — isolate clusters physically by environment.</p>
  <p><strong>3. Incident on 19–20/08/2026 (concurrent desktop release runs incremented versions 11 times in 4.5 hours):</strong> Without a single gated control plane, concurrent manual actions create duplicate/orphan artifacts. <em>Kafka parallel:</em> leaving <code>auto.create.topics.enable=true</code> lets every typoed producer create orphan 1-partition topics nobody consumes; funnel every topic creation through a single GitOps PR workflow.</p>
</div>

<h4>The attacker's angle (hypothetical scenarios &amp; defenses)</h4>
<div class="callout danger">
  <p><strong>Hypothetical Scenario 1 — Topic Spraying DoS against <code>auto.create.topics.enable=true</code>:</strong> Suppose a backend builds a Kafka topic name dynamically from user input (e.g., <code>events.&#36;{req.body.workspaceSlug}</code>) on a cluster where <code>auto.create.topics.enable=true</code>. An attacker fires 5,000 requests with unique random slugs. The broker obediently creates 5,000 topics and tens of thousands of partition replicas, exhausting KRaft controller metadata, memory, and Linux file descriptors until legitimate services stall. <strong>Defense:</strong> set <code>auto.create.topics.enable=false</code> on every broker, never derive topic names from untrusted user input, and restrict the Kafka <code>CREATE</code> ACL exclusively to your GitOps/CI service principal.</p>
  <p><strong>Hypothetical Scenario 2 — Prefix ACL Confusion (over-permissive topic matching):</strong> As demonstrated in Demo 3 Part C, a platform engineer grants a partner service <code>WRITE</code> access to prefix <code>labflow.loan</code> (forgetting the trailing dot <code>.</code>). Because another team used hyphens inconsistently, that single ACL silently grants write access to <code>labflow.loan-audit.internal</code> and <code>labflow.loan-billing.secret</code>, allowing a compromised partner to inject forged audit or billing records. <strong>Defense:</strong> enforce strict dot-delimited hierarchies in CI, always terminate Prefix ACLs with a trailing dot (<code>labflow.loan.</code>), and audit ACLs automatically in GitOps (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</p>
</div>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Turn off <code>auto.create.topics.enable</code> everywhere above local dev:</strong> Production and staging brokers explicitly set <code>auto.create.topics.enable=false</code> so a typo in a service config fails fast during deployment instead of spawning an unmonitored 1-partition ghost topic.</li>
  <li><strong>Topics as Code (GitOps / Terraform) with mandatory PR review:</strong> Developers never create topics by clicking a UI or running ad-hoc CLI commands on prod. Every new topic is a Pull Request specifying <code>name</code>, <code>owner_team</code>, <code>partitions</code>, <code>replication_factor</code>, <code>retention.ms</code>, <code>cleanup.policy</code>, and expected peak throughput — checked automatically by a CI linter (like Demo 3).</li>
  <li><strong>Publish a live Topic &amp; Event Catalog:</strong> Every topic has a documented owner (Slack channel / PagerDuty rotation), partition key contract, schema link (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), and consumer group list so nobody is afraid to deprecate unused topics.</li>
  <li><strong>Re-evaluate partition balance when expanding brokers:</strong> Adding new brokers to a cluster does <em>not</em> automatically move existing partitions onto the new machines — platform teams run partition reassignment tools (covered in <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Lesson 9.3</a>) and size new topics as multiples of the expanded broker count.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] How do you decide how many partitions a new Kafka topic should have?</strong>
    <ul>
      <li><em>Model answer:</em> Start from peak target throughput with growth headroom (<code>T</code>) and measure both single-partition producer throughput (<code>P</code>) and single-partition consumer processing speed (<code>C</code>). Compute <code>max(ceil(T/P), ceil(T/C))</code> — usually <code>C</code> is the bottleneck because consumers hit databases or APIs — then round up to a clean multiple of your broker count (such as 6, 12, or 24) so partitions divide evenly across brokers and consumer scaling steps.</li>
      <li><em>Follow-up "why":</em> "Why not just set 500 partitions for every topic so you never have to resize?" — Because every partition consumes disk segment files (<code>.log</code>, <code>.index</code>, <code>.timeindex</code>) × replication factor, fragments producer batches under <code>batch.size</code>/<code>linger.ms</code>, increases producer/consumer RAM buffers, and lengthens leader failover time when a broker crashes.</li>
      <li><em>Common mistake:</em> Saying "match the number of partitions to the number of microservices" instead of scaling by throughput and consumer parallelism inside each consumer group.</li>
    </ul>
  </li>
  <li><strong>[Junior] Can you decrease the number of partitions on an existing Kafka topic? What happens if you increase it?</strong>
    <ul>
      <li><em>Model answer:</em> You can <strong>never</strong> decrease partitions in Kafka because offsets are local to each partition and dropping/merging partitions would corrupt history and <code>__consumer_offsets</code>. You <em>can</em> increase partitions, but Kafka does not rebalance historical data; new keyed records hash with <code>murmur2(key) % new_N</code>, breaking per-key ordering and log compaction, and consumers using <code>auto.offset.reset=latest</code> may skip initial records written to the new partitions before rebalance finishes.</li>
      <li><em>Follow-up "why":</em> "What if I double the partition count from 6 to 12 — do keys stay on their old partitions?" — No! Roughly half of all keys still jump from partition <code>p</code> to <code>p + 6</code>, which still breaks ordering and creates duplicate keys across partitions on compacted topics.</li>
      <li><em>Common mistake:</em> Claiming Kafka automatically redistributes old messages across the newly added partitions after <code>--alter --partitions</code>.</li>
    </ul>
  </li>
  <li><strong>[Mid-level · 1–2 years] A critical keyed topic with 6 partitions is now bottlenecked by consumer lag, and you need 24 partitions without breaking order or losing a single event. Walk through your migration plan.</strong>
    <ul>
      <li><em>Model answer:</em> Do <strong>not</strong> run <code>--alter --partitions 24</code> in place. Provision a new topic (e.g., <code>labflow.loan.events.v2</code>) with 24 partitions and <code>RF=3</code>, keeping consumers from processing <code>v2</code> while <code>v1</code> still has lag. During a brief planned cutover, stop writes to <code>v1</code> (buffering new events in the transactional outbox), wait until every consumer group reaches <code>LAG = 0</code> on <code>v1</code>, then switch producers to <code>v2</code> and start consumers processing <code>v2</code> from <code>earliest</code>; retire <code>v1</code> once its retention window expires.</li>
      <li><em>Follow-up "why":</em> "What if we cannot tolerate even a 30-second producer pause?" — You can point producers straight to <code>v2</code> immediately with zero write pause, while keeping consumers off <code>v2</code> until every consumer group drains <code>v1</code> to <code>LAG = 0</code>, and only then start processing <code>v2</code> from <code>earliest</code> — trading a brief read delay for zero write downtime and zero lost events. (Do <strong>not</strong> dual-read <code>v1</code> and <code>v2</code> concurrently and gate with <code>aggregateVersion</code> here: if version 5 from <code>v2</code> runs before version 4 from <code>v1</code>, version 4 gets rejected and lost; version gating only fits "latest-state-wins" state topics.)</li>
      <li><em>Common mistake:</em> Running <code>--alter --partitions 24</code> directly on production and hoping the temporary out-of-order window "won't be noticed."</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ years] Design a topic naming and governance standard for a 40-microservice company running Kafka with strict ACLs and Prometheus/JMX monitoring.</strong>
    <ul>
      <li><em>Model answer:</em> Enforce all-lowercase dot-separated domain names (<code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;[.v&lt;N&gt;]</code>, hyphens inside segments, zero underscores to prevent JMX <code>.</code>→<code>_</code> collisions, max 249 chars, no <code>__</code> prefix). Isolate dev/staging/prod on separate clusters rather than using environment prefixes on one cluster. Disable <code>auto.create.topics.enable</code>, manage all topics and dot-terminated Prefix ACLs (<code>labflow.loan.</code>) via GitOps Pull Requests with an automated CI linter, and maintain a Topic Catalog linking each topic to its owner team, key strategy, and Schema Registry subject.</li>
      <li><em>Follow-up "why":</em> "Why forbid underscores if Kafka allows them?" — Because Kafka's JMX metric naming replaces dots with underscores; banning one of the two globally eliminates silent metric collisions across hundreds of topics.</li>
      <li><em>Common mistake:</em> Naming topics after producer or consumer teams/services, which breaks the moment teams reorganize or multiple consumers subscribe.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Size a high-traffic flash-sale topic on a 6-broker cluster:</strong> Re-run Demo 1 with peak <code>6,000 msg/s</code>, slower consumer processing (<code>250 msg/s</code> due to external payment calls), and 6 brokers: <code>PEAK_MSG_PER_SEC=6000 CONSUMER_MSG_S=250 BROKERS=6 node chay/kafka-5-2-so-partition/01-mo-phong-dinh-co-partition.mjs</code>. Verify that producer still only needs <code>1</code> partition while consumer drives <code>N_min = 36</code>, cleanly divisible by 6 brokers.</li>
    <li><strong>Test doubling 12 → 24 across 500 keys:</strong> Re-run Demo 2 with <code>OLD_P=12 NEW_P_ALT=18 NEW_P_DOUBLE=24 TOTAL_KEYS=500 node chay/kafka-5-2-so-partition/02-mo-phong-khong-giam-va-tang-partition.mjs</code>. Compare the moved-key rate for <code>12 → 18</code> (<code>343/500 = 68.6%</code>) versus doubling <code>12 → 24</code> (<code>248/500 = 49.6%</code>) and verify that doubling still splits nearly half of all compacted keys.</li>
    <li><strong>Enforce environment prefixes in the CI linter:</strong> Re-run Demo 3 with <code>REQUIRE_ENV_PREFIX=1 node chay/kafka-5-2-so-partition/03-mo-phong-kiem-dinh-ten-topic.mjs</code>. Observe all <code>12/12</code> candidates failing when a 4-segment rule is turned on, and explain in 2 sentences why physically isolating clusters is safer than putting <code>dev.</code> and <code>prod.</code> on the same broker.</li>
    <li><strong>Draft a 3-topic GitOps spec for your own capstone project:</strong> Write down 3 domain topic names (1 main <code>events</code>, 1 compacted <code>state</code>, 1 <code>dlq</code>), their partition counts for a 3-broker cluster (with your back-of-the-envelope <code>T / C</code> assumption), their dot-terminated Prefix ACL, and matching <code>cg.&lt;service&gt;.&lt;purpose&gt;</code> consumer group names.</li>
  </ol>
  <p><strong>Done when:</strong> All 3 command variants run cleanly and match the expected numbers (<code>N = 36</code> in Demo 1; <code>343/500</code> and <code>248/500</code> moved keys in Demo 2; <code>ĐẠT=0/12, LỖI=12/12</code> in Demo 3), and your 3-topic GitOps draft passes every rule in Section 3 with zero underscores, zero service names, and clean multiples of 3.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Throughput-based Partition Sizing</span><span class="v">Calculating minimum partitions as <code>max(ceil(T/P), ceil(T/C))</code> from peak traffic plus headroom, then rounding up to a clean multiple of your broker count.</span></div>
  <div class="kv"><span class="k">Over-partitioning</span><span class="v">Creating far more partitions than needed, causing excess open segment files, fragmented producer batches, higher RAM usage, and slower leader failover.</span></div>
  <div class="kv"><span class="k">Partition Immutability (No Shrink)</span><span class="v">Apache Kafka never allows decreasing a topic's partition count because offsets and committed positions are strictly local to each partition.</span></div>
  <div class="kv"><span class="k">Topic Migration (v1 → v2)</span><span class="v">Creating a new topic with the target partition count, draining lag on the old topic, and switching producers/consumers to avoid breaking keyed ordering or compaction.</span></div>
  <div class="kv"><span class="k">JMX Metric Collision (. vs _)</span><span class="v">Kafka replaces dots with underscores in JMX metric names, so mixing <code>.</code> and <code>_</code> across topics can collide onto the same metric name.</span></div>
  <div class="kv"><span class="k">Domain-Driven Topic Naming</span><span class="v">Naming topics after immutable business domains and data categories (<code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;</code>) rather than transient consumer services.</span></div>
  <div class="kv"><span class="k">Prefix ACL</span><span class="v">Kafka authorization rule granting access to all topics starting with a prefix — always end it with a dot (<code>labflow.loan.</code>) to prevent matching sibling topics.</span></div>
  <div class="kv"><span class="k">auto.create.topics.enable</span><span class="v">Broker setting (default <code>true</code>) that auto-creates unknown topics with <code>num.partitions=1</code> and <code>default.replication.factor=1</code>; must be <code>false</code> in production.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Size partitions from <strong>peak traffic with headroom</strong> using <code>max(ceil(T/P), ceil(T/C))</code> — in most backend apps, consumer processing speed (<code>C</code>) is the true bottleneck — and round up to a divisible multiple of your broker count (such as <code>6</code>, <code>12</code>, <code>24</code>).</li>
  <li>Never over-partition "just in case": even with KRaft removing ZooKeeper in Kafka 4.0, excessive partitions multiply open disk files (<code>.log</code>/<code>.index</code>/<code>.timeindex</code> × RF), break producer batching under <code>batch.size=16384</code> and <code>linger.ms=5</code>, inflate RAM buffers, and slow leader failover.</li>
  <li>Apache Kafka <strong>forbids shrinking</strong> partition counts, and <strong>increasing</strong> partitions mid-flight (even doubling <code>6 → 12</code>) moves ~50% of keys, breaks keyed ordering and log compaction, and drops new-partition records under <code>auto.offset.reset=latest</code> — migrate via a new <code>v2</code> topic instead.</li>
  <li>Name topics by <strong>business domain and data role</strong> (<code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;</code>), all lowercase, dot-separated with hyphens inside words, zero underscores (avoiding JMX collisions), ≤ 249 characters, and never prefixed with <code>__</code>.</li>
  <li>Turn off <code>auto.create.topics.enable</code> in production, manage topics via GitOps Pull Requests with an automated CI linter, separate dev/staging/prod into dedicated clusters, and always terminate Prefix ACLs with a trailing dot (<code>labflow.loan.</code>).</li>
  <li>Next in Chapter 5: lock down event payload compatibility with Avro, Protobuf, and Schema Registry in <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>, then master retention policies and log compaction in <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative reference for broker and topic configurations (<code>num.partitions</code>, <code>default.replication.factor</code>, <code>auto.create.topics.enable</code>, <code>segment.bytes</code>, <code>min.insync.replicas</code>) and <code>kafka-topics.sh</code>.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Topic Design &amp; Partition Sizing Guides</span><span class="lc-sub">Practical guidance on calculating partition counts from throughput benchmarks, over-partitioning trade-offs, and enterprise topic naming standards.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering Blog — Processing 1 Trillion Messages with Kafka (2022)</span><span class="lc-sub">Real-world production architecture operating 14 dedicated Kafka clusters (~330 nodes) with strict single-schema topic governance.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Engineering Blog — Unhealthy Kafka Consumer Restarts (2023)</span><span class="lc-sub">How Cloudflare monitors offset progress and consumer lag at the per-partition level on Kubernetes.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Documentation (Node.js)</span><span class="lc-sub">Official API documentation for KafkaJS Admin client (<code>createTopics</code>, <code>createPartitions</code>, topic config entries) in Node.js and TypeScript.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official documentation for declarative topic provisioning with <code>TopicBuilder</code>, <code>NewTopic</code>, and <code>KafkaAdmin</code> in Spring Boot.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · Thiết kế topic và sự kiện</span>
<h2>Chọn đúng số partition và đặt tên topic chuẩn miền để cụm Kafka vẫn chạy vững ba năm sau</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a>, bạn đã thiết kế phần ruột nằm <em>bên trong</em> từng bản ghi Kafka. Giờ là hai quyết định cấu trúc bạn phải chốt trước khi bắn byte dữ liệu đầu tiên lên production: <strong>topic này nên có bao nhiêu partition, và đặt tên thế nào?</strong> Ngày đầu tiên, cả hai câu hỏi này trông có vẻ nhẹ nhàng — nhưng sang năm thứ hai lại cực kỳ đau đớn nếu chọn sai. Chọn quá ít partition thì consumer group chạm trần cứng đúng lúc tải tăng vọt; chọn bừa 1.000 partition "cho chắc ăn" thì âm thầm ngốn cạn file descriptor (bộ mô tả tệp đang mở), RAM đệm của producer, phá nát cơ chế gom lô (batching) và kéo dài thời gian chuyển leader khi broker sập. Khó chịu hơn nữa, Apache Kafka <strong>không bao giờ cho phép giảm</strong> số partition của một topic đã tạo, còn tăng giữa đường lại xáo tung ánh xạ key. Trong bài này, bạn sẽ tính số partition từ nút cổ chai thông lượng thật, đo cái giá ẩn của over-partitioning (đặt thừa partition), tự mắt thấy vì sao nhân đôi số partition vẫn phá vỡ thứ tự key lẫn log compaction, và dựng bộ kiểm định quy ước đặt tên theo miền bảo vệ cả JMX metric lẫn phân quyền ACL.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design — Bài 1.1 (Ước lượng nhanh bằng số đo thật)</a> và <a href="/courses/api-design/learn?lessonSlug=api-1-4-dat-ten">API &amp; System Design — Bài 1.4 (Đặt tên, kiểu chữ và nhất quán)</a>: cách ước lượng nhanh (back-of-the-envelope) từ số đo thật và kỷ luật đặt tên tài nguyên REST. Bài này <strong>không</strong> giảng lại phần nền đó — ta đi thẳng vào <strong>vật lý phân vùng và luật cứng của broker Apache Kafka</strong>: định cỡ partition theo nút cổ chai consumer, làm tròn thành bội số đẹp của số broker, đo chi phí ẩn khi đặt thừa partition, quy trình di trú an toàn <code>v1 → v2</code> khi không giảm được partition, giới hạn ký tự của broker, xung đột JMX metric giữa dấu <code>.</code> và <code>_</code>, và an toàn ACL theo tiền tố.</p></div>

<h3>1. Tính số partition theo thông lượng: công thức bắt đầu, nút cổ chai thật và con số "đẹp" dễ chia</h3>
<p>Hãy hình dung một topic Kafka giống như quầy phát thiết bị ở kho phòng lab hoặc trạm thu phí cao tốc có nhiều làn xe. Mỗi <strong>partition (phân vùng)</strong> là một làn xe độc lập: các xe đi trong cùng một làn giữ nguyên thứ tự trước–sau, và thuê thêm nhân viên thu phí chỉ giúp giải toả nhanh hơn tối đa bằng đúng số làn đang mở (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>). Nếu ngày hội sinh viên mà bạn chỉ mở 2 làn, xe vẫn tắc hàng giờ dù có tới 10 nhân viên đứng chờ. Ngược lại, nếu một con đường vắng mỗi phút chỉ có 3 xe mà bạn xây hẳn 500 cabin thu phí, bạn tốn đất, tốn điện và tốn công quản lý chỉ để giữ mấy trăm cabin trống rỗng luôn mở.</p>

<p>Bên trong Apache Kafka, partition đồng thời là đơn vị của <strong>xử lý song song (parallelism)</strong>, <strong>đảm bảo thứ tự (ordering)</strong>, <strong>nhân bản (replication)</strong> và <strong>lưu trữ trên đĩa</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-1-1-topic-partition">Bài 1.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-1-3-replication">Bài 1.3</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>). Vì vậy, chọn số partition là cân bằng hai lực kéo ngược chiều nhau: <strong>thông lượng và dư địa mở rộng</strong> ở phía sàn, đối đầu với <strong>chi phí tài nguyên broker/client</strong> ở phía trần.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Tải đỉnh (T)</span><span class="lz-t">Đo lưu lượng đỉnh + dự phòng</span><span class="lz-d">Không bao giờ tính theo trung bình cả ngày. Lấy lưu lượng đỉnh (ví dụ giờ mở đăng ký môn học hay flash sale) rồi nhân hệ số dự phòng tăng trưởng (headroom) như <code>1,5×–2×</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Đo P &amp; C</span><span class="lz-t">Đo thật 1 partition từ đầu tới cuối</span><span class="lz-d">Đo tốc độ 1 producer ghi vào 1 partition (<code>P</code>) và tốc độ 1 consumer đọc + xử lý trọn vẹn 1 partition (<code>C</code>), tính cả thời gian gọi PostgreSQL hay HTTP bên ngoài.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Áp công thức</span><span class="lz-t">Tính max(ceil(T/P), ceil(T/C))</span><span class="lz-d">Trong ứng dụng nghiệp vụ thật, phía consumer (<code>C</code>) hầu như luôn là nút cổ chai thật sự vì ghi DB hay gọi API chậm hơn ghi tuần tự vào đĩa broker rất nhiều lần.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Làm tròn &amp; chặn trần</span><span class="lz-t">Chọn bội số đẹp của số broker</span><span class="lz-d">Làm tròn lên bội số chia hết đẹp theo số broker (ví dụ <code>6</code>, <code>12</code>, <code>24</code>, <code>36</code> trên cụm 3 broker) và đối chiếu tổng số partition toàn cụm với ngân sách vận hành.</span></div>
</div>

<p>Dưới đây là công thức ước lượng nhanh (<strong>back-of-the-envelope estimation</strong> — phép tính nhẩm có giả định rõ ràng để chốt điểm khởi đầu trước khi đo tải thật; kỹ thuật đo tải thực chiến sẽ học kỹ ở khoá <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>):</p>

<pre><code class="language-text">Thông lượng đỉnh có dự phòng:   T = Tải_Đỉnh × Hệ_Số_Dự_Phòng
Số partition tối thiểu:         N_min = max( ceil(T / P), ceil(T / C) )
Số partition chọn thực tế:      Làm tròn N_min lên bội số đẹp của Số_Broker
                                (vd cụm 3 broker: 3, 6, 12, 24, 36)

Trong đó:
  T = Thông lượng đỉnh mục tiêu (MB/s hoặc bản ghi/giây) đã nhân dự phòng 1.5x–2x
  P = Thông lượng đo thử của 1 producer ghi vào 1 partition (MB/s hoặc bản ghi/giây)
  C = Thông lượng đo thử của 1 consumer xử lý trọn vẹn 1 partition (MB/s hoặc bản ghi/giây)</code></pre>

<p>Vì sao làm tròn thành một <strong>bội số có nhiều ước số đẹp</strong> như <code>12</code> hay <code>24</code> lại quan trọng tới vậy? Bởi Kafka chỉ chia nguyên từng partition — không thể cắt nửa partition giao cho 2 consumer hay 2 broker. Trên cụm 3 broker, <code>12</code> partition chia tròn <strong>4 leader mỗi broker</strong>, và consumer group của bạn có thể scale mượt qua các bậc <code>1 → 2 → 3 → 4 → 6 → 12</code> instance với <strong>0% lệch tải</strong>. Ngược lại, chọn số nguyên tố như <code>11</code> hay số <code>10</code> sẽ gây lệch tải ở gần như mọi mức scale: với <code>10</code> partition và <code>4</code> consumer, 2 consumer phải gánh 3 partition còn 2 consumer kia chỉ gánh 2 partition — tức lệch tới 50%, khiến máy gánh nặng tụt lag trước tiên.</p>

<h4>Điều gì thật sự vỡ khi bạn đặt thừa quá nhiều partition (over-partitioning — "đặt đại 1.000 cái cho yên tâm")?</h4>
<p>Trước khi Apache Kafka 4.0 bỏ hẳn ZooKeeper để chuyển hoàn toàn sang KRaft (<a href="/courses/kafka/learn?lessonSlug=kafka-1-2-broker-cluster">Bài 1.2</a>), nút cổ chai metadata của ZooKeeper từng bó chặt số partition toàn cụm. Nhờ KRaft mở rộng metadata rất tốt, nhiều người mới lầm tưởng partition giờ là "miễn phí". <strong>Không hề miễn phí!</strong> Ngay trên Kafka 4.4.0 dùng KRaft, mỗi bản sao partition vẫn tiêu tốn tài nguyên phần cứng thật sự:</p>

<table>
  <thead>
    <tr>
      <th>Chi phí ẩn của Over-partitioning</th>
      <th>Chuyện xảy ra bên trong Broker / Client</th>
      <th>Triệu chứng bạn lãnh đủ trên production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>File descriptor &amp; số tệp trên đĩa</strong></td>
      <td>Mỗi bản sao partition lưu thành các segment, mỗi segment tối thiểu 3 tệp vật lý (<code>.log</code>, <code>.index</code>, <code>.timeindex</code>; mặc định <code>segment.bytes=1073741824</code> = 1 GiB). Nhân lên theo <code>replication.factor=3</code> và 7 ngày lưu (<code>log.retention.hours=168</code>).</td>
      <td>Broker chạm trần <code>ulimit -n</code> của hệ điều hành (<code>Too many open files</code>), phân mảnh I/O trên hàng chục nghìn tệp mở, hoặc cạn inode phân vùng đĩa.</td>
    </tr>
    <tr>
      <td><strong>Vỡ lô gom (batching) &amp; tốn RAM Producer</strong></td>
      <td>Producer cấp bộ đệm gửi <em>theo từng partition</em> (mặc định <code>batch.size=16384</code> = 16 KiB, <code>linger.ms=5</code> từ Kafka 4.0). Trải cùng một lượng tin ra gấp 100 lần số partition làm từng partition đói tin.</td>
      <td>Hết <code>linger.ms</code> mà mỗi lô chỉ có đúng 1 bản ghi: lô nhỏ, nén kém, mỗi request gửi tới broker phải mang nhiều lô vụn hơn nên tốn thêm overhead đóng gói, trong khi RAM đệm producer vẫn bị phình to.</td>
    </tr>
    <tr>
      <td><strong>Bộ nhớ Consumer &amp; tải Rebalance</strong></td>
      <td>Mỗi consumer cần bộ đệm nhận (fetch buffer) cho từng partition được giao, và mỗi đợt rebalance phải đóng gói và phân phối toàn bộ bảng ánh xạ partition (<a href="/courses/kafka/learn?lessonSlug=kafka-3-4-rebalance">Bài 3.4</a>).</td>
      <td>Consumer ngốn RAM hơn, đợt rebalance khi rolling deploy chậm hơn, bảng giám sát lag theo từng partition trở nên rối mắt.</td>
    </tr>
    <tr>
      <td><strong>Độ trễ bầu Leader khi broker sập (Failover)</strong></td>
      <td>Khi một broker khởi động lại hoặc chết đột ngột, controller KRaft phải bầu lại leader và đồng bộ ISR cho từng leader partition nằm trên broker đó.</td>
      <td>Khoảng gián đoạn ghi rõ rệt mỗi lần nâng cấp cuốn chiếu hoặc mất node; độ trễ đầu cuối (end-to-end latency) nhảy vọt trong lúc chuyển leader.</td>
    </tr>
  </tbody>
</table>

<h4>Demo 1 (mô phỏng chạy thật): định cỡ theo thông lượng, độ lệch khi scale consumer và cái giá 100× của over-partitioning</h4>
<p>Chạy script mô phỏng thuần Node.js sau ngay trên máy bạn (không cần broker Kafka) để nhìn rõ cả hai mặt của bài toán bằng con số thật:</p>

<pre><code class="language-bash">node chay/kafka-5-2-so-partition/01-mo-phong-dinh-co-partition.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-5-2-so-partition/01-mo-phong-dinh-co-partition.mjs</span>
<span class="tok-comment">// Phần A: tính N_min = max(ceil(T / P), ceil(T / C)), làm tròn lên bội số broker</span>
const targetMsgS = Math.ceil(PEAK_MSG_PER_SEC * HEADROOM);
const targetMbS = (targetMsgS * AVG_RECORD_BYTES) / (1024 * 1024);
const minByProducer = Math.ceil(targetMbS / PRODUCER_MB_S);
const minByConsumer = Math.ceil(targetMsgS / CONSUMER_MSG_S);
const nMin = Math.max(minByProducer, minByConsumer);
const nRecommended = Math.ceil(nMin / BROKERS) * BROKERS;

<span class="tok-comment">// Phần B: tính tệp mở (.log/.index/.timeindex), mật độ gom lô ở linger.ms=5 và RAM đệm</span>
const openFilesCluster = totalReplicas * SEGMENTS_PER_PART * 3; <span class="tok-comment">// 3 tệp/segment</span>
const msgPerPartPerWindow = (targetMsgS / n) * (LINGER_MS / 1000);
const producerBufKiB = Math.round((n * BATCH_SIZE) / 1024);</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — phép tính ước lượng dựa trên giả định nêu rõ.

=== PHẦN A: ĐỊNH CỠ THEO THÔNG LƯỢNG (PEAK + DỰ PHÒNG) ===
Giả định: đỉnh=2400 msg/s × dự phòng 1.5x =&gt; mục tiêu=3600 msg/s (3.52 MB/s, TB 1024 B/rec)
Năng lực đo thử 1 partition: Producer=15 MB/s | Consumer=350 msg/s | Cụm=3 broker, RF=3
  ceil(T / P) = 1 partition (producer dư sức)
  ceil(T / C) = 11 partition (consumer là nút cổ chai thật sự)
  N_min = max(1, 11) = 11 -&gt; làm tròn bội số 3 broker =&gt; đề xuất N = 12

--- So độ đều khi scale consumer (C = 2, 3, 4, 6, 12, 16) ---
N = 10 partition:
  C=2: max=5P/c, min=5P/c, lệch=0%, rảnh=0
  C=3: max=4P/c, min=3P/c, lệch=33%, rảnh=0
  C=4: max=3P/c, min=2P/c, lệch=50%, rảnh=0
  C=6: max=2P/c, min=1P/c, lệch=100%, rảnh=0
  C=12: max=1P/c, min=1P/c, lệch=0%, rảnh=2
  C=16: max=1P/c, min=1P/c, lệch=0%, rảnh=6
N = 11 partition:
  C=2: max=6P/c, min=5P/c, lệch=20%, rảnh=0
  C=3: max=4P/c, min=3P/c, lệch=33%, rảnh=0
  C=4: max=3P/c, min=2P/c, lệch=50%, rảnh=0
  C=6: max=2P/c, min=1P/c, lệch=100%, rảnh=0
  C=12: max=1P/c, min=1P/c, lệch=0%, rảnh=1
  C=16: max=1P/c, min=1P/c, lệch=0%, rảnh=5
N = 12 partition:
  C=2: max=6P/c, min=6P/c, lệch=0%, rảnh=0
  C=3: max=4P/c, min=4P/c, lệch=0%, rảnh=0
  C=4: max=3P/c, min=3P/c, lệch=0%, rảnh=0
  C=6: max=2P/c, min=2P/c, lệch=0%, rảnh=0
  C=12: max=1P/c, min=1P/c, lệch=0%, rảnh=0
  C=16: max=1P/c, min=1P/c, lệch=0%, rảnh=4
N = 24 partition:
  C=2: max=12P/c, min=12P/c, lệch=0%, rảnh=0
  C=3: max=8P/c, min=8P/c, lệch=0%, rảnh=0
  C=4: max=6P/c, min=6P/c, lệch=0%, rảnh=0
  C=6: max=4P/c, min=4P/c, lệch=0%, rảnh=0
  C=12: max=2P/c, min=2P/c, lệch=0%, rảnh=0
  C=16: max=2P/c, min=1P/c, lệch=100%, rảnh=0

=== PHẦN B: CHI PHÍ ẨN KHI ĐẶT THỪA PARTITION (OVER-PARTITIONING) ===
Cùng lưu lượng 3600 msg/s, batch.size=16384 B, linger.ms=5 ms, RF=3, 7 segment/partition (retention 7 ngày):
Partitions | Replicas/Broker | Leader/Broker | Tệp mở (.log/.idx/.tidx) | Msg/P/5ms | TB byte/lô | RAM đệm Max (KiB)
        12 |              12 |             4 |                      756 |      1.50 |       1536 |               192
        60 |              60 |            20 |                     3780 |      0.30 |       1024 |               960
       300 |             300 |           100 |                    18900 |      0.06 |       1024 |              4800
      1200 |            1200 |           400 |                    75600 |      0.01 |       1024 |             19200

Kết luận đo từ mô phỏng:
- Tăng từ 12 lên 1200 partition (100x) làm tổng tệp mở vọt từ 756 lên 75600, số leader phải bầu lại khi 1 broker sập tăng từ 4 lên 400, RAM đệm tối đa từ 192 KiB lên 19200 KiB.
- Tại N=1200, mỗi partition chỉ nhận 3.0 msg/s =&gt; gần như mọi lô chỉ có 1 bản ghi (1024 B thay vì đầy batch.size=16384 B), lô nhỏ, nén kém, mỗi request gửi broker phải mang nhiều lô vụn hơn nên tốn thêm overhead.</div>

<p>Hãy soi kỹ hai bảng kết quả trên. Thứ nhất, dù lưu lượng đỉnh đã tới <code>3.600 msg/s</code> (3,52 MB/s), producer chỉ cần <strong>1 partition</strong> là ghi dư sức, còn phía consumer mới là thứ ép lên <strong>11 partition</strong>. Làm tròn <code>11 → 12</code> giúp bạn đạt <strong>0% lệch tải</strong> ở mọi mức scale quen thuộc (<code>2, 3, 4, 6, 12</code> consumer) — trong khi chọn <code>10</code> hoặc <code>11</code> lại lệch tới <strong>100%</strong> (máy gánh gấp đôi máy kia) ngay ở mức <code>C = 6</code>. Thứ hai, nhìn sang Phần B: nâng bừa từ <code>12</code> lên <code>1.200</code> partition (gấp 100 lần) đẩy số tệp mở trên cụm từ <strong>756 lên 75.600</strong>, đẩy số leader phải bầu lại khi 1 broker sập từ <strong>4 lên 400</strong>, RAM đệm tối đa trên <em>mỗi instance producer</em> vọt từ <strong>192 KiB lên 19.200 KiB</strong>, và mỗi partition chỉ nhận <code>0,01</code> tin trong cửa sổ <code>linger.ms = 5 ms</code> — tạo ra hàng loạt lô nhỏ 1 bản ghi, nén kém và khiến mỗi request gửi broker phải gánh nhiều lô vụn hơn với overhead cao hơn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Để mặc định <code>auto.create.topics.enable=true</code> cùng <code>num.partitions=1</code> trên production.</strong> Apache Kafka 4.x cài mặc định <code>auto.create.topics.enable=true</code>, <code>num.partitions=1</code> và <code>default.replication.factor=1</code> để bạn chạy thử trên máy cá nhân cho tiện. Nếu quên đổi <code>auto.create.topics.enable=false</code> khi lên production, producer đầu tiên gửi tin tới topic mới — hoặc thậm chí gõ sai 1 chữ cái tên topic — sẽ âm thầm sinh ra một topic <strong>1 partition, 1 bản sao</strong>. Hậu quả: không thể scale consumer theo chiều ngang; broker đó sập hoặc khởi động lại thì topic ngừng phục vụ, còn hỏng đĩa thì mất hẳn dữ liệu vì không có bản sao. Luôn tắt auto-create trên staging/production và tạo trước mọi topic với số partition rõ ràng cùng <code>replication.factor=3</code> + <code>min.insync.replicas=2</code>.</p></div>

<h3>2. Không giảm được — và cái giá thật khi tăng số partition giữa đường</h3>
<p>Giả sử đội bạn tạo topic 12 partition, chạy một tháng thấy ít tải hơn dự kiến rồi hỏi: <em>"Mình giảm xuống 6 partition cho đỡ tốn tài nguyên broker được không?"</em> Câu trả lời của Apache Kafka là <strong>TUYỆT ĐỐI KHÔNG</strong>. Cả Admin API lẫn lệnh <code>kafka-topics.sh --alter --partitions</code> đều từ chối mọi yêu cầu đặt số partition nhỏ hơn hoặc bằng số hiện tại. Còn nếu bạn muốn <strong>tăng</strong> số partition giữa đường (ví dụ từ <code>6</code> lên <code>10</code>, hoặc thậm chí nhân đôi <code>6</code> lên <code>12</code>), Kafka cho phép chạy — nhưng đi kèm ba tác dụng phụ cực kỳ hiểm hóc.</p>

<p>Hãy tưởng tượng một cuốn sổ giao ca đang chia làm 6 quyển. Bạn không thể xé trang của Quyển 5 đem dán nối vào Quyển 0 mà không làm hỏng toàn bộ số dòng (offset) mà các tổ đọc sổ đã kẹp đánh dấu. Ngược lại, nếu giữa ca trực bạn mở thêm Quyển 6 đến Quyển 11 rồi đổi luật chia từ <code>chia lấy dư 6</code> sang <code>chia lấy dư 12</code>, hồ sơ của cùng một máy đo sẽ bị xé đôi sang hai quyển khác nhau — hai nhân viên đọc song song hai quyển đó và xử lý sự kiện "Đã trả" trước cả "Đã mượn"!</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Vì sao cấm giảm partition</span><span class="lz-v">Offset là số nguyên tăng đơn điệu cục bộ trong từng <code>(topic, partition)</code>, gắn cứng vào segment bất biến trên đĩa và được lưu mốc đọc theo từng partition trong <code>__consumer_offsets</code>. Cắt bỏ hay gộp <code>P6..P11</code> sẽ hoặc làm mất vĩnh viễn dữ liệu, hoặc phá hỏng toàn bộ committed offset của mọi consumer group.</span></div>
  <div class="lz-layer"><span class="lz-k">Cái giá 1 khi tăng · Nhảy key</span><span class="lz-v">Bộ chia mặc định theo key tính <code>murmur2(key) % N</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>). Kafka <strong>không</strong> di chuyển dữ liệu cũ khi <code>N</code> tăng — chỉ các bản ghi <em>mới</em> băm theo <code>N</code> mới. Ngay cả khi <strong>nhân đôi</strong> <code>N</code> (6 → 12), vẫn có khoảng một nửa số key nhảy sang partition mới, phá vỡ thứ tự theo key trong lúc bản ghi cũ chưa đọc xong.</span></div>
  <div class="lz-layer"><span class="lz-k">Cái giá 2 khi tăng · Vỡ compaction</span><span class="lz-v">Với topic bật log compaction (nén log chỉ giữ bản ghi mới nhất cho mỗi key — <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>), Kafka chỉ gộp trùng <em>trong cùng một partition</em>. Nếu <code>EQP-0004</code> có bản cũ ở <code>P3</code> còn bản mới nhảy sang <code>P9</code> sau khi tăng 6 → 12, cả hai bản sống song song mãi mãi — consumer đọc từ đầu sẽ thấy hai trạng thái đá nhau!</span></div>
  <div class="lz-layer"><span class="lz-k">Cái giá 3 khi tăng · Bẫy latest</span><span class="lz-v">Khi partition mới vừa mọc ra, producer cập nhật metadata nhanh hơn consumer hoàn tất rebalance nên bắt đầu ghi tin vào partition mới trước. Vì partition mới chưa từng có committed offset, consumer đang để mặc định <code>auto.offset.reset=latest</code> sẽ nhảy thẳng tới cuối log và <strong>bỏ sót vĩnh viễn</strong> toàn bộ các tin ghi trong khoảng trống đó.</span></div>
</div>

<p>Chú ý điểm nối mạch: ở <a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a> ta đã thấy tăng partition làm vỡ thứ tự đơn hàng. Ở bài này ta đi sâu thêm vào <strong>lý do kỹ thuật cấm giảm partition, bóc trần lầm tưởng "nhân đôi 6 → 12 thì an toàn", hậu quả song trùng vĩnh viễn trên compacted topic, và bẫy mất tin do <code>auto.offset.reset=latest</code></strong>.</p>

<h4>Demo 2 (mô phỏng chạy thật): từ chối giảm 12→6, so tăng 6→10 vs nhân đôi 6→12, và bẫy bỏ sót của <code>latest</code></h4>
<p>Lưu ý: mô phỏng dùng hàm băm 32-bit để chứng minh <strong>tính chất toán học</strong> của phép chia lấy dư <code>hash(key) % N</code> (cùng key luôn về cùng partition khi <code>N</code> cố định, đổi <code>N</code> là ánh xạ đổi); không dùng số partition cụ thể từ mô phỏng để khẳng định một key nhất định sẽ rơi vào đúng số đó trên mọi client/serializer Kafka thật.</p>

<pre><code class="language-bash">node chay/kafka-5-2-so-partition/02-mo-phong-khong-giam-va-tang-partition.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-5-2-so-partition/02-mo-phong-khong-giam-va-tang-partition.mjs</span>
<span class="tok-comment">// So sánh tăng 6 -&gt; 10 với nhân đôi 6 -&gt; 12 trên 200 khoá thiết bị LabFlow</span>
for (let i = 1; i &lt;= TOTAL_KEYS; i++) {
  const key = &#96;EQP-&#36;{String(i).padStart(4, '0')}&#96;;
  const pBefore = partOf(key, fromN);
  const pAfter = partOf(key, toN);
  if (pBefore !== pAfter) {
    moved++;
    splitCompactedKeys++; <span class="tok-comment">// Trạng thái cũ kẹt ở pBefore, trạng thái mới rơi vào pAfter</span>
  }
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng hành vi partition &amp; offset của Apache Kafka.

=== PHẦN A: VÌ SAO KAFKA CẤM GIẢM SỐ PARTITION (12 -&gt; 6) ===
Kết quả alter(12 -&gt; 6): TỪ CHỐI
  Lý do: InvalidPartitionsException (mô phỏng): Topic hiện có 12 partition; không thể giảm xuống 6.
  Nếu ép cắt P6..P11: mất 6 partition chứa 393 bản ghi, làm hỏng 12 mốc committed offset trong __consumer_offsets.

=== PHẦN B: TĂNG SỐ PARTITION TRÊN 200 KHOÁ THIẾT BỊ LABFLOW (EQP-0001..EQP-0200) ===
Tăng 6 -&gt; 10: nhảy partition=160/200 (80.0%), giữ nguyên=40, key bị song trùng trên compacted topic=160
  Ví dụ nhảy: EQP-0001: P4-&gt;P8 | EQP-0002: P4-&gt;P0 | EQP-0003: P2-&gt;P4
Tăng nhân đôi 6 -&gt; 12: nhảy partition=101/200 (50.5%), giữ nguyên=99, key bị song trùng trên compacted topic=101
  Ví dụ nhảy: EQP-0004: P3-&gt;P9 | EQP-0009: P4-&gt;P10 | EQP-0010: P3-&gt;P9
  =&gt; Nhân đôi số partition KHÔNG cứu được thứ tự theo key hay compacted topic (vẫn ~50% key nhảy sang P_cũ + N_cũ)!

=== PHẦN C: BẪY auto.offset.reset=latest KHI TĂNG 6 -&gt; 12 GIỮA CHỪNG ===
Producer ghi 15 bản ghi vào P6..P11 trong lúc consumer chưa kịp rebalance xong:
  Tăng trực tiếp + auto.offset.reset=latest   =&gt; đọc được=0, BỎ SÓT VĨNH VIỄN=15/15
  Di trú topic mới v2 + earliest từ offset 0  =&gt; đọc được=15, bỏ sót=0/15 (ánh xạ key khác v1 nhưng ổn định trong v2 từ offset 0)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Lầm tưởng "nhân đôi từ 6 lên 12 partition thì key cũ giữ nguyên vị trí."</strong> Nhìn thẳng vào kết quả Demo 2: khi nhân đôi <code>6 → 12</code>, một key từng có <code>hash(key) % 6 == 3</code> thì sang <code>hash(key) % 12</code> có 50% xác suất ở lại <code>P3</code> và 50% xác suất nhảy sang <code>3 + 6 = P9</code> (thực đo <code>101/200 = 50,5%</code> key bị nhảy!). Nhân đôi <em>chỉ</em> thu hẹp tập đích của <code>P3</code> về <code>{P3, P9}</code> thay vì bắn tung toé khắp nơi — nó vẫn phá vỡ thứ tự nghiêm ngặt theo key và làm hỏng vĩnh viễn compacted topic. (Thuật toán băm nhất quán — consistent hashing — dùng ở cache/CSDL phân mảnh sẽ học kỹ ở khoá <a href="/courses/distributed-systems">Distributed Systems</a>.)</p></div>

<h4>Vậy khi nào <code>--alter --partitions</code> an toàn, và khi nào BẮT BUỘC phải di trú sang topic mới?</h4>
<ul>
  <li><strong>Có thể tăng trực tiếp tại chỗ:</strong> Topic <strong>không yêu cầu giữ thứ tự theo key</strong> (<code>key = null</code>, ví dụ log sự kiện thô, clickstream, cảm biến không phụ thuộc thứ tự) và dùng <code>cleanup.policy=delete</code>, <em>với điều kiện</em> consumer đặt <code>auto.offset.reset=earliest</code> để không bỏ sót tin đầu tiên rơi vào các partition mới mở.</li>
  <li><strong>Bắt buộc di trú sang topic mới (<code>v1 → v2</code>):</strong> Mọi topic cần <strong>giữ thứ tự chặt theo key</strong>, topic bật <strong>log compaction</strong> (<code>cleanup.policy=compact</code>), topic dùng để join trong Kafka Streams (đòi hỏi đồng số partition — co-partitioning, Chương 8), hoặc khi bạn cần <strong>giảm</strong> số partition.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Mở v2</span><span class="lz-t">Tạo v2, chưa cho consumer đọc</span><span class="lz-d">Tạo <code>labflow.loan.events.v2</code> với số partition mục tiêu (ví dụ <code>24</code>) và <code>RF=3</code>. Chưa cho consumer xử lý <code>v2</code> khi <code>v1</code> vẫn còn tồn lag.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Dừng &amp; xả v1</span><span class="lz-t">Dừng ghi v1 tới khi LAG=0</span><span class="lz-d">Tạm dừng ghi vào <code>v1</code> (giữ sự kiện mới trong bảng transactional outbox) và chờ mọi consumer group xả sạch <code>v1</code> về <code>LAG = 0</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Chuyển sang v2</span><span class="lz-t">Mở producer và consumer v2</span><span class="lz-d">Chỉ sau khi mọi group đạt <code>LAG = 0</code> trên <code>v1</code> mới cho producer ghi vào <code>v2</code> và cho consumer xử lý <code>v2</code> từ <code>earliest</code> (offset 0), giữ trọn thứ tự theo key và không bỏ sót bản ghi nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Thu hồi v1</span><span class="lz-t">Hết retention rồi xoá v1</span><span class="lz-d">Giữ <code>v1</code> ở chế độ chỉ đọc tới khi hết hạn retention (hoặc lưu trữ sang Object Storage), sau đó xoá <code>v1</code> để trả lại partition và file descriptor cho cụm.</span></div>
</div>

<h3>3. Quy ước đặt tên topic theo miền: sạch sẽ cho con người, an toàn cho broker và ACL</h3>
<p>Hãy hình dung bạn mở một thư mục Google Drive chung của công ty và thấy hàng trăm thư mục tên <code>an_temp</code>, <code>folder_cho_service_minh</code>, <code>Final_V2_THIET</code> và <code>bookings_test</code>. Sáu tháng sau, không ai dám xoá thư mục nào vì sợ làm sập bảng lương, cũng chẳng ai biết thư mục nào mới là bản chuẩn. Sự hỗn loạn y hệt xảy ra trên cụm Kafka khi các đội đặt tên topic theo tên dịch vụ đọc (<code>email-service-queue</code>) hoặc theo mã ticket Jira làm vội.</p>

<p>Một quy ước đặt tên topic bài bản giải quyết <strong>cùng lúc bốn bài toán kỹ thuật</strong>: (1) bất kỳ kỹ sư nào liếc qua cũng biết ngay <strong>miền sở hữu</strong> và <strong>bản chất dữ liệu</strong>, (2) tuân thủ mọi luật cứng của broker và hệ thống đo JMX, (3) đội bảo mật cấp <strong>ACL theo tiền tố (Prefix ACL)</strong> gọn gàng mà không bị lọt quyền sang topic kế bên (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), và (4) bảng giám sát tự động gom nhóm chỉ số theo miền (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</p>

<h4>Ba luật cứng của broker Apache Kafka và quy ước tiền tố <code>__</code></h4>
<table>
  <thead>
    <tr>
      <th>Luật / Quy ước</th>
      <th>Ràng buộc kỹ thuật</th>
      <th>Vì sao có quy tắc này?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Ký tự hợp lệ</strong> (Luật cứng broker)</td>
      <td>Chữ cái ASCII, chữ số, dấu chấm, gạch dưới, gạch ngang: <code>[a-zA-Z0-9._-]</code></td>
      <td>Tên topic trở thành tên thư mục trên đĩa broker (<code>&lt;topic&gt;-&lt;partition&gt;</code>); dấu cách, dấu gạch chéo hay chữ có dấu sẽ làm vỡ đường dẫn hệ điều hành và script CLI.</td>
    </tr>
    <tr>
      <td><strong>Độ dài tối đa</strong> (Luật cứng broker)</td>
      <td>Tối đa <strong>249 ký tự</strong> (không được rỗng, không được là <code>.</code> hay <code>..</code>)</td>
      <td>Hệ thống tệp Linux phổ biến (ext4/XFS) giới hạn tên thư mục 255 byte; Kafka chừa sẵn chỗ cho hậu tố <code>-&lt;số-partition&gt;</code>.</td>
    </tr>
    <tr>
      <td><strong>Xung đột JMX metric giữa <code>.</code> và <code>_</code></strong> (Luật cứng broker)</td>
      <td>Kafka đổi toàn bộ dấu <code>.</code> thành <code>_</code> khi xuất tên JMX metric!</td>
      <td>Hai topic khác nhau là <code>labflow.loan_events</code> và <code>labflow_loan.events</code> bị đè chung vào một metric <code>labflow_loan_events</code> — broker cảnh báo hoặc từ chối tạo tên trùng metric. <strong>Cấm trộn <code>.</code> và <code>_</code> trong cùng một cụm.</strong></td>
    </tr>
    <tr>
      <td><strong>Tiền tố nội bộ <code>__</code></strong> (Quy ước — <code>QUY-UOC</code>)</td>
      <td>Kafka chỉ dành riêng một số tên nội bộ cụ thể (<code>__consumer_offsets</code>, <code>__transaction_state</code>, <code>__cluster_metadata</code>); broker <em>không</em> tự từ chối tên tuỳ ý như <code>__labflow.audit</code>.</td>
      <td>Tránh đặt tiền tố <code>__</code> cho topic nghiệp vụ là quy ước kỹ thuật (nên chặn bằng CI linter) để tách rạch ròi với các topic nội bộ và bộ lọc của công cụ vận hành.</td>
    </tr>
  </tbody>
</table>

<h4>Giải phẫu một tên topic theo miền chuẩn công ty (và tên Consumer Group đi kèm)</h4>
<p>Đa số đội kỹ thuật chuyên nghiệp chốt mẫu <strong>toàn chữ thường, ngăn phân đoạn bằng dấu chấm <code>.</code>, nối từ trong phân đoạn bằng gạch ngang <code>-</code> và cấm tuyệt đối dấu gạch dưới <code>_</code></strong>: <code>&lt;miền&gt;.&lt;thực-thể&gt;.&lt;loại&gt;[.v&lt;N&gt;]</code>.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><code>&lt;domain&gt;</code> — Miền sản phẩm / ngữ cảnh giới hạn (vd: <code>labflow</code>, <code>billing</code>, <code>catalog</code>)</div><div class="lz-nsub">Xác định rõ đội chủ quản và làm ranh giới gốc cho phân quyền Prefix ACL cũng như bảng giám sát Grafana.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><code>&lt;entity&gt;</code> — Danh từ thực thể nghiệp vụ (vd: <code>booking</code>, <code>loan</code>, <code>equipment</code>, <code>room-booking</code>)</div><div class="lz-nsub">Đặt theo <em>dữ liệu</em>, không bao giờ đặt theo tên app phát hay dịch vụ đọc. Trong năm năm tới sẽ có nhiều dịch vụ khác nhau cùng đăng ký đọc <code>labflow.loan.events</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><code>&lt;category&gt;</code> — Vai trò ngữ nghĩa (<code>events</code> · <code>state</code> · <code>raw</code> · <code>commands</code> · <code>retry-1m</code> · <code>dlq</code>)</div><div class="lz-nsub">Nhìn vào đuôi là biết ngay chính sách lưu trữ: <code>events</code> = nhật ký sự kiện bất biến; <code>state</code> = ảnh chụp mới nhất bật compaction (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>); <code>raw</code> = dòng cảm biến/click thô; <code>dlq</code> / <code>retry-1m</code> = luồng thử lại và thư chết (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><code>[.v&lt;N&gt;]</code> — Hậu tố di trú tuỳ chọn &amp; quy ước Consumer Group đồng bộ</div><div class="lz-nsub">Bỏ <code>.v1</code> khi bạn tiến hoá schema tương thích bằng Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>), chỉ gắn <code>.v2</code> lúc bắt buộc đổi số partition hoặc đổi key. Đi kèm quy ước tên consumer group <code>cg.&lt;dịch-vụ&gt;.&lt;mục-đích&gt;</code> (vd: <code>cg.notify.loan-receipt</code>) để khi cảnh báo lag nổ lên là biết ngay gọi đội nào!</div></div></div>
</div>

<h4>Tên tốt vs Tên dở (6 lỗi hay bị bắt nhất khi review PR)</h4>
<table>
  <thead>
    <tr>
      <th>Tên dở</th>
      <th>Gây hoạ gì về sau?</th>
      <th>Tên theo miền tốt hơn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>email-service-topic</code></td>
      <td>Đặt theo tên một consumer. Khi dịch vụ Push Notification và Analytics cùng đăng ký đọc, tên topic trở nên vô nghĩa.</td>
      <td><code>labflow.booking.events</code></td>
    </tr>
    <tr>
      <td><code>LabFlow.Loan_Events</code></td>
      <td>Chữ hoa/thường dễ gõ nhầm trên broker phân biệt hoa–thường; trộn <code>.</code> với <code>_</code> gây xung đột JMX metric.</td>
      <td><code>labflow.loan.events</code></td>
    </tr>
    <tr>
      <td><code>send-late-fee-email</code></td>
      <td>Động từ mệnh lệnh giả danh topic sự kiện dùng chung (<a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a>).</td>
      <td><code>labflow.loan.events</code> (hoặc topic lệnh riêng <code>labflow.notification.commands</code>)</td>
    </tr>
    <tr>
      <td><code>dev.labflow.loan.events</code> (trên cụm prod dùng chung)</td>
      <td>Trộn môi trường bằng tiền tố trên <em>cùng một cụm</em> cực dễ dính lỗi gõ nhầm ghi đè prod và hàng xóm ồn ào kéo sập broker prod. Hãy tách cụm riêng theo môi trường!</td>
      <td>Tách hẳn cụm dev/staging/prod, giữ tên sạch <code>labflow.loan.events</code></td>
    </tr>
    <tr>
      <td><code>all-events</code></td>
      <td>"Topic thập cẩm" trộn lẫn thời hạn retention, số partition, kiểu key và ranh giới ACL hoàn toàn khác nhau.</td>
      <td>Tách theo thực thể: <code>labflow.booking.events</code>, <code>labflow.equipment.events</code></td>
    </tr>
    <tr>
      <td><code>__labflow.audit</code></td>
      <td>Dùng tiền tố <code>__</code> vốn theo quy ước dành cho topic nội bộ của Kafka (broker không tự chặn nên cần CI linter chặn).</td>
      <td><code>labflow.audit.events</code></td>
    </tr>
  </tbody>
</table>

<h4>Dự án xuyên suốt: Bản đồ Topic &amp; Định cỡ Partition hoàn chỉnh cho LabFlow</h4>
<p>Nối tiếp dự án xuyên suốt <strong>LabFlow</strong> từ <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a> (giả định cụm production 3 broker, <code>replication.factor=3</code>, <code>min.insync.replicas=2</code>), hãy nhìn cách mỗi topic nhận một số partition <strong>khác nhau</strong> đúng theo tải và bản chất dữ liệu thay vì áp bừa một con số cho tất cả:</p>

<table>
  <thead>
    <tr>
      <th>Tên Topic</th>
      <th>Key</th>
      <th>Số Partition (cụm 3 broker)</th>
      <th>Chính sách dọn</th>
      <th>Lý do định cỡ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>labflow.booking.events</code></td>
      <td><code>bookingId</code></td>
      <td><strong>6</strong></td>
      <td><code>delete</code> (7 ngày)</td>
      <td>Tải đỉnh vừa phải vào đầu học kỳ; 6 chia đều cho 1, 2, 3, 6 consumer và 3 broker mà không phung phí tệp mở.</td>
    </tr>
    <tr>
      <td><code>labflow.loan.events</code></td>
      <td><code>loanId</code></td>
      <td><strong>12</strong></td>
      <td><code>delete</code> (7 ngày)</td>
      <td>Luồng mượn/trả thiết bị cốt lõi, consumer xử lý nặng hơn (ghi DB + kho + tính phí phạt); 12 chia tròn ở 1, 2, 3, 4, 6, 12 consumer.</td>
    </tr>
    <tr>
      <td><code>labflow.equipment.state</code></td>
      <td><code>equipmentId</code></td>
      <td><strong>6</strong></td>
      <td><code>compact</code></td>
      <td>Bảng trạng thái mới nhất của từng thiết bị lab; tốc độ ghi thấp nhưng đòi chặt tính duy nhất theo key (không bao giờ tăng partition tại chỗ).</td>
    </tr>
    <tr>
      <td><code>labflow.telemetry.raw</code></td>
      <td><code>deviceId</code></td>
      <td><strong>24</strong></td>
      <td><code>delete</code> (3 ngày)</td>
      <td>Dữ liệu nhiệt độ/công suất IoT bắn liên tục từ hàng trăm cảm biến phòng lab; cần độ song song consumer cao và retention ngắn để bảo vệ đĩa.</td>
    </tr>
    <tr>
      <td><code>labflow.notification.dlq</code></td>
      <td><code>originalKey</code></td>
      <td><strong>3</strong></td>
      <td><code>delete</code> (30 ngày)</td>
      <td>Topic thư chết (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>) lưu lượng cực thấp; 3 partition (1 leader/broker) là dư sức, giữ lâu 30 ngày để điều tra và phát lại.</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 (mô phỏng chạy thật): Bộ kiểm định tên topic CI, dò xung đột JMX và kiểm rò rỉ Prefix ACL</h4>
<p>Bạn có thể đưa nguyên bộ kiểm định kiểu này vào GitHub Actions của đồ án nhóm hay công ty để chặn đứng mọi tên topic sai chuẩn ngay lúc mở Pull Request. Chạy thử ngay:</p>

<pre><code class="language-bash">node chay/kafka-5-2-so-partition/03-mo-phong-kiem-dinh-ten-topic.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-5-2-so-partition/03-mo-phong-kiem-dinh-ten-topic.mjs</span>
<span class="tok-comment">// Kiểm xung đột JMX metric khi Kafka đổi dấu "." thành "_"</span>
const jmxName = t.replace(/&#92;./g, '_');
if (!metricBuckets.has(jmxName)) metricBuckets.set(jmxName, []);
metricBuckets.get(jmxName).push(t);

<span class="tok-comment">// So ACL tiền tố lỏng ("labflow.loan") với tiền tố chặt kết thúc bằng dấu chấm ("labflow.loan.")</span>
const matchedLoose = clusterTopics.filter((t) =&gt; t.startsWith('labflow.loan'));
const matchedStrict = clusterTopics.filter((t) =&gt; t.startsWith('labflow.loan.'));</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — Bộ kiểm định (Topic Naming Linter) chạy được ngay trong CI.

=== PHẦN A: KIỂM ĐỊNH 12 TÊN TOPIC (REQUIRE_ENV_PREFIX=0) ===
  [DAT] labflow.booking.events
  [DAT] labflow.room-booking.events.v2
  [DAT] labflow.equipment.state
  [DAT] labflow.notification.dlq
  [DAT] labflow.loan.retry-1m
  [LOI] labflow.loan_events
        - QUY-UOC: chứa "_" (cấm trộn với "." vì xung đột JMX metric)
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
  [LOI] labflow_loan.events
        - QUY-UOC: chứa "_" (cấm trộn với "." vì xung đột JMX metric)
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
  [LOI] LabFlow.Booking.Events
        - QUY-UOC: chứa chữ hoa (phải lowercase)
        - QUY-UOC: phân đoạn loại "Events" không thuộc danh mục chuẩn (events/commands/state/raw/dlq/retry-1m/retry-5m)
  [LOI] email-service.send-mail
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
        - QUY-UOC: chứa tên dịch vụ/worker ("service") thay vì tên miền dữ liệu
  [LOI] __labflow.internal
        - QUY-UOC: tránh tiền tố "__" (quy ước tách khỏi topic nội bộ Kafka như __consumer_offsets)
        - QUY-UOC: chứa "_" (cấm trộn với "." vì xung đột JMX metric)
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
  [LOI] labflow.booking events!
        - BROKER: chứa ký tự ngoài [a-zA-Z0-9._-]
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
  [LOI] labflow.aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa...
        - BROKER: vượt trần 249 ký tự (253)
        - QUY-UOC: cần tối thiểu 3 phân đoạn ngăn bằng "."
Tổng kết kiểm định: ĐẠT=5/12, LỖI=7/12

=== PHẦN B: PHÁT HIỆN XUNG ĐỘT JMX METRIC ("." BỊ ĐỔI THÀNH "_") ===
  [XUNG DOT JMX] metric="labflow_loan_events" bị trùng giữa: labflow.loan_events  &lt;==&gt;  labflow_loan.events
Tổng số cặp xung đột JMX phát hiện được: 1

=== PHẦN C: RÀ SOÁT ACL TIỀN TỐ (PREFIX ACL) ===
Danh sách topic trên cụm (5 topic): labflow.loan.events, labflow.loan.retry-1m, labflow.loan-audit.internal, labflow.loan-billing.secret, labflow.booking.events
  ACL tiền tố lỏng "labflow.loan"  =&gt; khớp 4 topic: labflow.loan.events, labflow.loan.retry-1m, labflow.loan-audit.internal, labflow.loan-billing.secret (LỌT 2 topic nội bộ!)
  ACL tiền tố chặt "labflow.loan." =&gt; khớp 2 topic: labflow.loan.events, labflow.loan.retry-1m (lọt=0)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Trộn dấu chấm với gạch dưới, hoặc dùng tiền tố <code>dev.</code> trên cụm production dùng chung.</strong> Demo 3 Phần B chỉ rõ <code>labflow.loan_events</code> và <code>labflow_loan.events</code> va thẳng vào đúng một tên JMX metric <code>labflow_loan_events</code>. Nguy hiểm hơn nữa là tin tưởng tiền tố <code>dev.</code> để bảo vệ dữ liệu thật trên cụm chạy chung: chỉ một lần quên đặt biến môi trường là <code>&#36;{ENV}.labflow.loan.events</code> bắn thẳng rác sang production hoặc làm nghẽn broker thật. Hãy luôn tách cụm vật lý theo môi trường và thống nhất một chuẩn chữ thường dùng dấu chấm + gạch ngang.</p></div>

<h3>4. Lệnh CLI và mã cấu hình thật trên Apache Kafka 4.x (Node.js KafkaJS &amp; Spring Kafka)</h3>
<p><em>(Các lệnh CLI và đoạn mã client dưới đây không chạy trong bài — cần cụm broker Kafka đang chạy trên máy bạn, dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; hành vi định cỡ, cấm giảm partition và kiểm định tên tương đương đã chạy ở Demo 1–3 phía trên.)</em></p>

<h4>4.1 Lệnh CLI Apache Kafka 4.4.0 (<code>kafka-topics.sh</code>)</h4>
<p>Khi chạy <code>--describe</code> trên cụm Kafka ở máy bạn, dòng tiêu đề sẽ in các cột <code>Topic</code>, <code>PartitionCount</code>, <code>ReplicationFactor</code>, <code>Configs</code>, và bên dưới là từng dòng cho mỗi partition với cột <code>Partition</code>, <code>Leader</code>, <code>Replicas</code>, <code>Isr</code>. Lưu ý: trên cụm Docker 1 node ở máy cá nhân bạn đặt <code>--replication-factor 1</code>; trên cụm production 3 broker mới đặt <code>--replication-factor 3</code> cùng <code>min.insync.replicas=2</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo topic chuẩn production: 12 partition, RF=3, min.insync.replicas=2</span>
kafka-topics.sh --bootstrap-server broker1:9092 --create &#92;
  --topic labflow.loan.events &#92;
  --partitions 12 &#92;
  --replication-factor 3 &#92;
  --config min.insync.replicas=2 &#92;
  --config retention.ms=604800000

<span class="tok-comment"># 2. Kiểm tra số partition, phân bố leader trên các broker và trạng thái ISR</span>
kafka-topics.sh --bootstrap-server broker1:9092 --describe &#92;
  --topic labflow.loan.events

<span class="tok-comment"># 3. Tăng partition (CHỈ an toàn cho topic không key / delete, TUYỆT ĐỐI tránh với topic có key / compact)</span>
kafka-topics.sh --bootstrap-server broker1:9092 --alter &#92;
  --topic labflow.telemetry.raw &#92;
  --partitions 36

<span class="tok-comment"># 4. Thử giảm partition (12 -&gt; 6): broker từ chối ngay với InvalidPartitionsException</span>
kafka-topics.sh --bootstrap-server broker1:9092 --alter &#92;
  --topic labflow.loan.events &#92;
  --partitions 6</code></pre>

<h4>4.2 Node.js (KafkaJS Admin API) &amp; Java / Spring Boot (<code>TopicBuilder</code>)</h4>
<p>Trên production, bạn nên tạo topic qua pipeline hạ tầng thay vì để app tự tạo lúc khởi động — còn ở môi trường dev, test tích hợp hoặc công cụ di trú có kiểm soát, đây là API thật ở cả Node.js (KafkaJS) lẫn Spring Boot (Spring for Apache Kafka):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js (KafkaJS) — tạo topic với số partition và cấu hình tường minh</span>
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-admin', brokers: ['localhost:9092'] });
const admin = kafka.admin();

async function ensureLabFlowTopics() {
  await admin.connect();
  try {
    await admin.createTopics({
      waitForLeaders: true,
      topics: [
        {
          topic: 'labflow.loan.events',
          numPartitions: 12,
          replicationFactor: 3, <span class="tok-comment">// Đổi thành 1 khi chạy Docker 1 node ở máy cá nhân</span>
          configEntries: [
            { name: 'min.insync.replicas', value: '2' },
            { name: 'retention.ms', value: '604800000' }, <span class="tok-comment">// 7 ngày</span>
          ],
        },
        {
          topic: 'labflow.equipment.state',
          numPartitions: 6,
          replicationFactor: 3,
          configEntries: [
            { name: 'cleanup.policy', value: 'compact' },
            { name: 'min.insync.replicas', value: '2' },
          ],
        },
      ],
    });
  } finally {
    await admin.disconnect();
  }
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java / Spring Boot (Spring for Apache Kafka) — khai báo NewTopic bằng TopicBuilder</span>
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.config.TopicConfig;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.config.TopicBuilder;

@Configuration
public class LabFlowTopicConfig {

  @Bean
  public NewTopic loanEventsTopic() {
    return TopicBuilder.name("labflow.loan.events")
        .partitions(12)
        .replicas(3)
        .config(TopicConfig.MIN_IN_SYNC_REPLICAS_CONFIG, "2")
        .config(TopicConfig.RETENTION_MS_CONFIG, "604800000")
        .build();
  }

  @Bean
  public NewTopic equipmentStateTopic() {
    return TopicBuilder.name("labflow.equipment.state")
        .partitions(6)
        .replicas(3)
        .compact()
        .config(TopicConfig.MIN_IN_SYNC_REPLICAS_CONFIG, "2")
        .build();
  }
}</code></pre>

<h4>4.3 Khai báo Topic bằng mã kiểu GitOps (cách đội nền tảng duyệt thay đổi qua Pull Request)</h4>
<p>Thay vì để lập trình viên SSH vào broker gõ tay <code>kafka-topics.sh</code> trên production, công ty khai báo topic trong tệp YAML hoặc Terraform lưu trong Git (Infrastructure as Code sẽ học kỹ ở khoá <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>), cho CI chạy bộ linter như Demo 3 rồi mới tự động áp lên cụm sau khi PR được duyệt:</p>

<pre><code class="language-yaml"><span class="tok-comment"># topics/labflow.yaml — mở Pull Request duyệt trước khi áp lên cụm Kafka</span>
domain: labflow
owner_team: team-campus-platform
acl_prefix: "labflow.loan."
topics:
  - name: labflow.loan.events
    partitions: 12
    replication_factor: 3
    configs:
      min.insync.replicas: "2"
      retention.ms: "604800000"
      cleanup.policy: "delete"
  - name: labflow.notification.dlq
    partitions: 3
    replication_factor: 3
    configs:
      min.insync.replicas: "2"
      retention.ms: "2592000000"</code></pre>

<h3>5. "Nếu… thì sao", bằng chứng thực tế có nguồn, bài học từ cuongthai.com và góc kẻ xấu</h3>

<h4>Bốn tình huống "Nếu… thì sao" dev backend nào rồi cũng gặp</h4>
<ol>
  <li><strong>Nếu khởi đầu một topic có key bằng đúng <code>1</code> partition ("lúc đầu ít tải") rồi 6 tháng sau tải tăng gấp 10 thì sao?</strong> Bạn không thể chạy quá 1 consumer hoạt động trong consumer group, và cũng không thể tăng <code>1 → 12</code> tại chỗ mà không làm vỡ thứ tự key và compaction. Khởi đầu topic nhỏ ở mức <strong>3 hoặc 6 partition</strong> (trên cụm 3 broker) gần như không tốn bao nhiêu tài nguyên trên broker KRaft hiện đại nhưng cho bạn sẵn dư địa scale ngang.</li>
  <li><strong>Nếu triển khai 10 pod consumer cho một topic chỉ có 6 partition thì sao?</strong> Kafka chỉ giao tối đa 1 consumer cho mỗi partition trong cùng một consumer group (<a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Bài 3.2</a>), nên <strong>4 pod ngồi chơi hoàn toàn</strong>, đốt tiền server vô ích — trừ phi bạn cố tình giữ 1–2 pod dự phòng nóng để failover nhanh.</li>
  <li><strong>Nếu phân vân có nên gắn <code>.v1</code> vào đuôi mọi tên topic ngay từ ngày đầu hay không thì sao?</strong> Có hai trường phái: gắn <code>.v1</code> từ đầu giúp lần di trú <code>.v2</code> về sau đồng bộ hình thức, còn bỏ <code>.v1</code> giúp tên gọn hơn vì đa số thay đổi trường dữ liệu đều xử lý tương thích ngược bằng Schema Registry mà không cần đổi topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>). Hãy chốt <em>một</em> quy tắc cho cả công ty và tuân theo đồng nhất (xem thêm <a href="/courses/doc-code-cu-va-refactor/learn?lessonSlug=lgc-8-1-quy-uoc">Legacy Code — Bài 8.1</a>).</li>
  <li><strong>Nếu hệ thống có 5.000 doanh nghiệp khách hàng (multi-tenant) — tạo 1 topic riêng cho từng khách (<code>tenant-42.events</code>) hay dùng chung 1 topic có key theo <code>tenantId</code>?</strong> Tạo 5.000 topic riêng × 6 partition × RF 3 sẽ nổ thành <strong>90.000 bản sao partition</strong>, đập vỡ giới hạn file descriptor của broker và biến danh sách subscribe của consumer thành ác mộng. Hãy dùng chung một topic theo miền định cỡ tốt với key là <code>tenantId</code> (hoặc <code>tenantId:entityId</code>), và chỉ tách topic riêng (bulkhead — vách ngăn) cho số ít khách hàng "cá voi" quá lớn có nguy cơ gây nghẽn hàng xóm (<a href="/courses/kafka/learn?lessonSlug=kafka-2-2-key-partition">Bài 2.2</a>).</li>
</ol>

<h4>Bằng chứng thực tế có nguồn chính thức</h4>
<div class="callout ok">
  <p><strong>Blog kỹ thuật Cloudflare (19/07/2022) — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>:</strong> Vận hành Kafka trên production từ năm 2014, Cloudflare chạy <strong>14 cụm Kafka riêng (~330 node)</strong> trải nhiều trung tâm dữ liệu, xử lý hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong tám năm, trong đó cụm Messagebus ép chặt một kiểu thông điệp Protobuf cho mỗi topic. <em>Rút ra cho bài học (suy luận kiến trúc của bài, không phải tiêu chí chia cụm do bài viết Cloudflare nêu trực tiếp):</em> kết hợp nhiều cụm tách biệt với kỷ luật mỗi topic một schema giúp giữ ranh giới topic sạch và thu hẹp vùng ảnh hưởng khi tải tăng đột biến.</p>
  <p><strong>Blog kỹ thuật Cloudflare (24/01/2023) — <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>:</strong> Khi chạy consumer Kafka trên Kubernetes, Cloudflare nhận ra kiểm tra sống (liveness) kiểu cũ chỉ nhìn kết nối tới broker vẫn báo "khoẻ" dù consumer đã kẹt cứng; họ chuyển sang theo dõi tiến triển committed offset và lag ở mức từng partition. Khi số partition được định cỡ gọn gàng và rõ chủ sở hữu, việc giám sát sức khoẻ từng partition mới thật sự sắc bén thay vì chìm trong hàng nghìn partition trống.</p>
</div>

<h4>Bài học thật từ chính <code>cuongthai.com</code></h4>
<div class="note-ct">
  <p><strong>1. Sự cố ngày 18/08/2026 (deploy chết vì <code>no space left on device</code> khi build Next.js):</strong> Trên <code>cuongthai.com</code>, một đợt deploy ngày 18/08/2026 chết giữa chừng vì <code>no space left on device</code> khi đĩa VPS tụt còn 1,8 GB lúc build Next.js. (Trong một câu chuyện vận hành riêng khác trên cùng VPS đó, cache build Docker cũng từng phình tới 7,6 GB trên chính ổ đĩa chứa PostgreSQL — một trong các lý do sau này phải chuyển việc build về một máy build riêng và thêm job dọn đĩa hằng tuần.) <em>Liên hệ sang Kafka:</em> over-partitioning nhân bội số tệp segment/index trên các broker và khuếch đại dung lượng lưu trữ qua cửa sổ retention — luôn tính ngân sách đĩa và số tệp mở song song với số partition.</p>
  <p><strong>2. Sự cố hay gặp (chạy test/dev với khoá R2 thật để lại tệp rác trên bucket production và bắn email thật tới địa chỉ giả):</strong> Trông chờ vào trí nhớ hay quy ước đặt tên để dùng chung một hạ tầng production cho cả dev/test sớm muộn cũng gặp tai nạn. <em>Liên hệ sang Kafka:</em> đừng bao giờ dùng chung cụm Kafka production cho dev/staging rồi hy vọng tiền tố <code>dev.</code> bảo vệ được bạn — hãy tách hẳn cụm vật lý theo môi trường.</p>
  <p><strong>3. Sự cố ngày 19–20/08/2026 (nhiều phiên phát hành app desktop chạy chồng làm tăng 11 phiên bản trong 4,5 giờ):</strong> Không có một cổng kiểm soát duy nhất thì thao tác tay song song lập tức sinh ra rác trùng lặp và bản dựng mồ côi. <em>Liên hệ sang Kafka:</em> để <code>auto.create.topics.enable=true</code> chẳng khác gì mở cửa cho mọi lỗi gõ nhầm tạo ra topic "ma" 1 partition không ai đọc; hãy gom mọi thao tác tạo/sửa topic qua một luồng PR GitOps duy nhất.</p>
</div>

<h4>Góc kẻ xấu (kịch bản giả định &amp; cách phòng)</h4>
<div class="callout danger">
  <p><strong>Kịch bản giả định 1 — Tấn công rải topic (Topic Spraying DoS) khi bật <code>auto.create.topics.enable=true</code>:</strong> Giả sử một backend ghép trực tiếp dữ liệu người dùng vào tên topic Kafka (ví dụ <code>events.&#36;{req.body.workspaceSlug}</code>) trên cụm đang để mặc định <code>auto.create.topics.enable=true</code>. Kẻ xấu bắn 5.000 request với 5.000 chuỗi ngẫu nhiên khác nhau. Broker ngoan ngoãn sinh ra 5.000 topic mới kéo theo hàng chục nghìn bản sao partition, làm quá tải metadata controller KRaft, ngốn RAM và cạn file descriptor Linux cho tới khi dịch vụ hợp lệ treo cứng. <strong>Cách phòng:</strong> đặt <code>auto.create.topics.enable=false</code> trên mọi broker, tuyệt đối không lấy đầu vào người dùng làm tên topic động, và chỉ cấp quyền ACL <code>CREATE</code> cho tài khoản dịch vụ GitOps/CI.</p>
  <p><strong>Kịch bản giả định 2 — Vượt rào phân quyền do tiền tố ACL mơ hồ (Prefix ACL Confusion):</strong> Như đã chứng minh ở Demo 3 Phần C, kỹ sư hạ tầng cấp quyền <code>WRITE</code> cho đối tác theo tiền tố <code>labflow.loan</code> (quên dấu chấm cuối <code>.</code>). Vì một đội khác đặt tên thiếu nhất quán, đúng quy tắc ACL đó âm thầm mở luôn cửa ghi vào <code>labflow.loan-audit.internal</code> và <code>labflow.loan-billing.secret</code>, giúp kẻ tấn công chiếm được tài khoản đối tác tiêm bản ghi giả vào luồng kiểm toán hoặc tính tiền. <strong>Cách phòng:</strong> ép cấu trúc phân đoạn dấu chấm bằng CI linter, luôn kết thúc Prefix ACL bằng dấu chấm (<code>labflow.loan.</code>), và rà soát ACL tự động qua GitOps (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</p>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Tắt <code>auto.create.topics.enable</code> ở mọi môi trường trên dev cục bộ:</strong> Staging và production luôn đặt <code>auto.create.topics.enable=false</code> để một lỗi gõ sai tên topic trong cấu hình dịch vụ báo lỗi ngay lúc khởi động/deploy thay vì đẻ ra một topic "ma" 1 partition không ai giám sát.</li>
  <li><strong>Quản lý Topic bằng mã (GitOps / Terraform) kèm review Pull Request bắt buộc:</strong> Lập trình viên không bấm giao diện hay SSH gõ tay trên production. Mọi topic mới là một Pull Request khai báo đủ <code>name</code>, <code>owner_team</code>, <code>partitions</code>, <code>replication_factor</code>, <code>retention.ms</code>, <code>cleanup.policy</code> và phép tính tải đỉnh — có CI tự chạy linter như Demo 3 trước khi merge.</li>
  <li><strong>Duy trì Danh mục Topic (Topic Catalog) sống:</strong> Mỗi topic ghi rõ đội chủ sở hữu (kênh Slack / trực sự cố), quy ước partition key, liên kết Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) và danh sách consumer group đang đọc để tự tin dọn bỏ topic cũ không còn dùng.</li>
  <li><strong>Chia lại partition khi mở rộng thêm broker:</strong> Thêm broker mới vào cụm <em>không</em> tự động kéo các partition cũ sang máy mới — đội nền tảng phải chạy công cụ phân bổ lại partition (học ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-3-mo-rong">Bài 9.3</a>) và chọn số partition của topic mới theo bội số của số broker mới.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Bạn quyết định một topic Kafka mới cần bao nhiêu partition bằng cách nào?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Xuất phát từ lưu lượng đỉnh có nhân dự phòng tăng trưởng (<code>T</code>) và đo năng lực thực tế trên 1 partition của cả producer (<code>P</code>) lẫn consumer (<code>C</code>). Áp công thức <code>max(ceil(T/P), ceil(T/C))</code> — trong ứng dụng nghiệp vụ thường <code>C</code> là nút cổ chai thật vì consumer phải gọi DB/API — sau đó làm tròn lên bội số đẹp của số broker (như 6, 12, 24) để chia đều trên các broker và các bậc scale consumer.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Sao không đặt sẵn 500 partition cho mọi topic khỏi lo sau này phải tăng?" — Vì mỗi partition nhân lên theo replication factor tạo hàng loạt tệp segment/index (<code>.log</code>, <code>.index</code>, <code>.timeindex</code>), xé vụn lô batching dưới <code>batch.size</code>/<code>linger.ms</code>, ngốn RAM đệm producer/consumer và làm chậm thời gian bầu leader khi broker sập.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "số partition bằng số microservice" thay vì dựa trên thông lượng và độ song song consumer trong từng consumer group.</li>
    </ul>
  </li>
  <li><strong>[Junior] Có giảm được số partition của một topic Kafka đang chạy không? Nếu tăng số partition thì chuyện gì xảy ra?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <strong>Không bao giờ giảm được</strong> số partition trong Kafka vì offset là số thứ tự cục bộ của từng partition; xoá hay gộp partition sẽ làm mất dữ liệu và hỏng toàn bộ mốc trong <code>__consumer_offsets</code>. Ta <em>có thể</em> tăng số partition, nhưng Kafka không tự chia lại dữ liệu cũ; bản ghi có key mới sẽ băm theo <code>murmur2(key) % N_mới</code> làm vỡ thứ tự theo key và phá hỏng compacted topic, đồng thời consumer đặt <code>auto.offset.reset=latest</code> có thể bỏ sót các tin đầu tiên ghi vào partition mới trước khi rebalance xong.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu nhân đôi từ 6 lên 12 partition thì key cũ có giữ nguyên vị trí không?" — Không! Vẫn có khoảng 50% key nhảy từ partition <code>p</code> sang <code>p + 6</code>, đủ để phá thứ tự và tạo bản ghi song trùng vĩnh viễn trên compacted topic.</li>
      <li><em>Lỗi hay gặp:</em> Khẳng định Kafka sẽ tự động di chuyển bản ghi cũ sang các partition mới tạo sau lệnh <code>--alter --partitions</code>.</li>
    </ul>
  </li>
  <li><strong>[Mid-level · 1–2 năm] Một topic quan trọng có key đang chạy 6 partition bị tụt consumer lag, bạn cần lên 24 partition mà không vỡ thứ tự và không mất một sự kiện nào. Hãy nêu kế hoạch di trú.</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Tuyệt đối <strong>không</strong> chạy <code>--alter --partitions 24</code> tại chỗ. Tạo topic mới (vd <code>labflow.loan.events.v2</code>) với 24 partition, <code>RF=3</code>, và chưa cho consumer xử lý <code>v2</code> khi <code>v1</code> còn tồn lag. Trong cửa sổ chuyển đổi ngắn có kế hoạch, tạm dừng ghi vào <code>v1</code> (giữ sự kiện mới trong bảng transactional outbox), chờ mọi consumer group xả sạch <code>v1</code> về <code>LAG = 0</code>, rồi mới chuyển producer sang <code>v2</code> và cho consumer xử lý <code>v2</code> từ <code>earliest</code>; giữ <code>v1</code> tới hết hạn retention mới xoá.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Nếu nghiệp vụ không chịu nổi dù chỉ 30 giây dừng ghi producer thì sao?" — Bạn vẫn có thể chuyển producer sang ghi thẳng vào <code>v2</code> ngay để không dừng phía ghi, nhưng giữ consumer chưa xử lý <code>v2</code> cho tới khi mọi group xả sạch <code>v1</code> về <code>LAG = 0</code> rồi mới bắt đầu đọc <code>v2</code> từ <code>earliest</code> — chỉ chịu trễ nhẹ phía đọc mà không mất sự kiện nào. (Không dùng cách đọc song song <code>v1</code>/<code>v2</code> rồi chặn bằng <code>aggregateVersion</code> trong bài toán này, vì nếu bản ghi v2 mang version 5 được xử lý trước thì sự kiện v1 mang version 4 bị từ chối, tức mất sự kiện; kiểm version chỉ hợp với topic trạng thái kiểu "bản mới nhất thắng".)</li>
      <li><em>Lỗi hay gặp:</em> Chạy thẳng <code>--alter --partitions 24</code> lên production rồi hy vọng khoảng lệch thứ tự ngắn "chắc không ai để ý".</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] Hãy thiết kế chuẩn đặt tên topic và quản trị cho công ty 40 microservice dùng Kafka có phân quyền ACL nghiêm ngặt và giám sát Prometheus/JMX.</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Chuẩn hoá tên theo miền toàn chữ thường ngăn bằng dấu chấm (<code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;[.v&lt;N&gt;]</code>, gạch ngang trong phân đoạn, cấm tuyệt đối gạch dưới để tránh xung đột JMX <code>.</code>→<code>_</code>, ≤ 249 ký tự, cấm tiền tố <code>__</code>). Tách cụm riêng cho dev/staging/prod thay vì dùng tiền tố môi trường chung cụm. Tắt <code>auto.create.topics.enable</code>, quản lý mọi topic và Prefix ACL kết thúc bằng dấu chấm (<code>labflow.loan.</code>) qua GitOps Pull Request có CI linter tự động, kèm Topic Catalog gắn rõ chủ sở hữu, key và Schema Registry subject.</li>
      <li><em>Câu hỏi đào sâu "vì sao":</em> "Tại sao lại cấm dấu gạch dưới trong khi broker Kafka vẫn cho phép?" — Vì JMX metric của Kafka đổi dấu <code>.</code> thành <code>_</code>; cấm hẳn một trong hai dấu trên toàn cụm giúp triệt tiêu nguy cơ hai topic khác tên đè chung một metric.</li>
      <li><em>Lỗi hay gặp:</em> Đặt tên topic theo tên đội hoặc tên microservice, khiến tên topic lạc hậu ngay khi tách đội hoặc có thêm consumer mới đăng ký.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Định cỡ một topic flash-sale trên cụm 6 broker:</strong> Chạy lại Demo 1 với tải đỉnh <code>6.000 msg/s</code>, consumer xử lý chậm hơn (<code>250 msg/s</code> vì gọi cổng thanh toán) và cụm 6 broker: <code>PEAK_MSG_PER_SEC=6000 CONSUMER_MSG_S=250 BROKERS=6 node chay/kafka-5-2-so-partition/01-mo-phong-dinh-co-partition.mjs</code>. Xác nhận producer vẫn chỉ cần <code>1</code> partition trong khi consumer đẩy <code>N_min = 36</code>, chia tròn cho cụm 6 broker.</li>
    <li><strong>Kiểm chứng nhân đôi 12 → 24 trên 500 khoá thiết bị:</strong> Chạy lại Demo 2 với <code>OLD_P=12 NEW_P_ALT=18 NEW_P_DOUBLE=24 TOTAL_KEYS=500 node chay/kafka-5-2-so-partition/02-mo-phong-khong-giam-va-tang-partition.mjs</code>. So tỉ lệ key nhảy partition giữa <code>12 → 18</code> (<code>343/500 = 68.6%</code>) và nhân đôi <code>12 → 24</code> (<code>248/500 = 49.6%</code>) để thấy nhân đôi vẫn xé đôi gần nửa số khoá trên compacted topic.</li>
    <li><strong>Thử bật luật tiền tố môi trường trên CI linter:</strong> Chạy lại Demo 3 với <code>REQUIRE_ENV_PREFIX=1 node chay/kafka-5-2-so-partition/03-mo-phong-kiem-dinh-ten-topic.mjs</code>. Quan sát toàn bộ <code>12/12</code> tên ứng viên đều báo lỗi khi ép 4 phân đoạn, và viết 2 câu giải thích vì sao tách cụm vật lý theo môi trường an toàn hơn nhét <code>dev.</code>/<code>prod.</code> lên cùng một broker.</li>
    <li><strong>Phác thảo bản khai báo GitOps 3 topic cho dự án cuối khoá của bạn:</strong> Chọn 3 topic theo miền (1 <code>events</code> chính, 1 <code>state</code> compacted, 1 <code>dlq</code>), tính số partition cho cụm 3 broker (ghi rõ giả định <code>T / C</code>), ghi Prefix ACL có dấu chấm cuối, và đặt tên <code>cg.&lt;dịch-vụ&gt;.&lt;mục-đích&gt;</code> tương ứng.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 biến thể lệnh chạy xanh trên máy bạn ra khớp các con số trên (<code>N = 36</code> ở Demo 1; <code>343/500</code> và <code>248/500</code> key nhảy ở Demo 2; <code>ĐẠT=0/12, LỖI=12/12</code> ở Demo 3), và bản nháp GitOps 3 topic của bạn vượt qua đủ mọi luật Mục 3: không gạch dưới, không tên dịch vụ, và số partition là bội số đẹp của 3.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Throughput-based Partition Sizing (Định cỡ partition theo thông lượng)</span><span class="v">Tính số partition tối thiểu bằng <code>max(ceil(T/P), ceil(T/C))</code> từ tải đỉnh có dự phòng, rồi làm tròn lên bội số đẹp của số broker.</span></div>
  <div class="kv"><span class="k">Over-partitioning (Đặt thừa partition)</span><span class="v">Tạo quá nhiều partition vượt xa nhu cầu, gây tràn tệp mở trên đĩa, vỡ lô gom batching, ngốn RAM đệm và kéo dài thời gian bầu leader.</span></div>
  <div class="kv"><span class="k">Partition Immutability / No Shrink (Không thể giảm partition)</span><span class="v">Apache Kafka cấm giảm số partition của topic đã tạo vì offset và vị trí commit gắn chặt cục bộ vào từng partition.</span></div>
  <div class="kv"><span class="k">Topic Migration v1 → v2 (Di trú sang topic mới)</span><span class="v">Tạo topic mới đủ số partition, xả sạch lag trên topic cũ rồi chuyển producer/consumer sang topic mới để giữ trọn thứ tự key và compaction.</span></div>
  <div class="kv"><span class="k">JMX Metric Collision (Xung đột chỉ số JMX . vs _)</span><span class="v">Kafka đổi dấu chấm thành gạch dưới trong tên JMX metric, khiến việc trộn <code>.</code> và <code>_</code> trên cụm có thể làm hai topic đè chung một chỉ số.</span></div>
  <div class="kv"><span class="k">Domain-Driven Topic Naming (Đặt tên topic theo miền)</span><span class="v">Đặt tên theo miền nghiệp vụ và vai trò dữ liệu (<code>&lt;miền&gt;.&lt;thực-thể&gt;.&lt;loại&gt;</code>) thay vì tên microservice nhất thời.</span></div>
  <div class="kv"><span class="k">Prefix ACL (Phân quyền theo tiền tố)</span><span class="v">Quy tắc cấp quyền Kafka cho mọi topic bắt đầu bằng một tiền tố — luôn kết thúc bằng dấu chấm (<code>labflow.loan.</code>) để tránh khớp lọt topic kế bên.</span></div>
  <div class="kv"><span class="k">auto.create.topics.enable (Tự động tạo topic)</span><span class="v">Cấu hình broker (mặc định <code>true</code>) tự sinh topic lạ với <code>num.partitions=1</code> và <code>default.replication.factor=1</code>; bắt buộc đặt <code>false</code> trên production.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Định cỡ partition từ <strong>lưu lượng đỉnh có dự phòng</strong> theo công thức <code>max(ceil(T/P), ceil(T/C))</code> — ở đa số ứng dụng backend, tốc độ xử lý của consumer (<code>C</code>) mới là nút cổ chai thật — rồi làm tròn lên bội số chia đều đẹp của số broker (như <code>6</code>, <code>12</code>, <code>24</code>).</li>
  <li>Không đặt thừa partition "cho chắc ăn": ngay cả khi Kafka 4.0 bỏ ZooKeeper sang KRaft, đặt quá nhiều partition vẫn nhân bội tệp mở (<code>.log</code>/<code>.index</code>/<code>.timeindex</code> × RF), phá vỡ gom lô dưới <code>batch.size=16384</code> và <code>linger.ms=5</code>, phình RAM đệm và làm chậm failover bầu leader.</li>
  <li>Apache Kafka <strong>cấm giảm</strong> số partition, còn <strong>tăng</strong> partition giữa đường (kể cả nhân đôi <code>6 → 12</code>) vẫn làm ~50% key nhảy partition, phá vỡ thứ tự theo key và compacted topic, đồng thời dễ mất tin đầu ở partition mới với <code>auto.offset.reset=latest</code> — hãy di trú sang topic <code>v2</code> mới.</li>
  <li>Đặt tên topic theo <strong>miền nghiệp vụ và vai trò dữ liệu</strong> (<code>&lt;miền&gt;.&lt;thực-thể&gt;.&lt;loại&gt;</code>), toàn chữ thường, phân đoạn bằng dấu chấm và nối từ bằng gạch ngang, cấm gạch dưới (tránh xung đột JMX), tối đa 249 ký tự và không dùng tiền tố nội bộ <code>__</code>.</li>
  <li>Tắt <code>auto.create.topics.enable</code> trên production, quản trị topic bằng GitOps Pull Request có CI linter tự động, tách cụm vật lý theo môi trường thay vì tiền tố <code>dev.</code>, và luôn đặt dấu chấm cuối ở Prefix ACL (<code>labflow.loan.</code>).</li>
  <li>Bước tiếp theo trong Chương 5: khoá chặt cấu trúc và độ tương thích dữ liệu bằng Avro, Protobuf và Schema Registry ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>, rồi làm chủ chính sách lưu trữ retention và log compaction ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Nguồn chuẩn xác cho bảng cấu hình broker/topic (<code>num.partitions</code>, <code>default.replication.factor</code>, <code>auto.create.topics.enable</code>, <code>segment.bytes</code>, <code>min.insync.replicas</code>) và <code>kafka-topics.sh</code>.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Thiết kế Topic &amp; Định cỡ Partition</span><span class="lc-sub">Hướng dẫn thực chiến về cách tính số partition từ thông lượng đo thử, đánh đổi over-partitioning và quy ước đặt tên topic doanh nghiệp.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Xử lý 1 nghìn tỉ tin nhắn bằng Apache Kafka (2022)</span><span class="lc-sub">Kiến trúc vận hành thật 14 cụm Kafka (~330 node) tách biệt cùng kỷ luật chặt chẽ một kiểu Protobuf mỗi topic.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Tự khởi động lại consumer Kafka bị kẹt (2023)</span><span class="lc-sub">Cách Cloudflare theo dõi tiến triển committed offset và consumer lag theo từng partition trên Kubernetes.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟨</span>
  <span class="lc-body"><span class="lc-title">Tài liệu KafkaJS (Node.js)</span><span class="lc-sub">Tài liệu API chính thức cho KafkaJS Admin client (<code>createTopics</code>, <code>createPartitions</code>, <code>configEntries</code>) trong Node.js và TypeScript.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham khảo Spring for Apache Kafka</span><span class="lc-sub">Hướng dẫn chính thức khai báo topic bằng <code>TopicBuilder</code>, <code>NewTopic</code> và <code>KafkaAdmin</code> trong Spring Boot.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Schemas: JSON, Avro, Protobuf and Schema Registry|||5.3 — Schema: JSON, Avro, Protobuf và Schema Registry",
      slug: "kafka-5-3-schema",
      type: "LESSON",
      isFreePreview: true,
      description: "So sánh JSON, JSON Schema, Apache Avro và Protocol Buffers trên Apache Kafka, hiểu chuẩn khung dây 5 byte của Schema Registry, các chế độ tương thích xuôi/ngược/toàn phần và bẫy transitive, thứ tự nâng cấp cuốn chiếu và Subject Name Strategy.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · Designing topics and events</span>
<h2>Schemas are the living contract between producers and consumers — choosing JSON, Avro, or Protobuf and keeping them unbroken with Schema Registry</h2>
<p class="lead">In <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a> you designed what fields belong inside an event record, and in <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a> you sized partitions and named your topics. Now comes the silent failure mode that breaks real microservices in production: <strong>Apache Kafka brokers do not understand your payload — to a broker, every key and value is just an opaque array of bytes (<code>byte[]</code>)</strong>. If the Loan service renames <code>depositVnd</code> to <code>depositAmountVnd</code> or changes a field from an integer to a string on Friday afternoon, the broker happily appends those bytes to disk, and five downstream consumer groups crash at once. In this lesson you will compare plain JSON, JSON Schema, Apache Avro, and Protocol Buffers on real byte budgets, unpack the 5-byte Schema Registry wire format, prove how <code>BACKWARD</code>, <code>FORWARD</code>, <code>FULL</code>, and <code>*_TRANSITIVE</code> compatibility modes control rolling-upgrade order, and pick the right Subject Name Strategy for multi-event topics.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">API &amp; System Design — Lesson 4.2 (Versioning strategies: URL, header, media type, date-based)</a> and <a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">Lesson 2.2 (Validating input at the edge with schemas)</a>: how synchronous HTTP APIs serve <code>/v1</code> and <code>/v2</code> side by side on a shared router and validate request bodies at the HTTP boundary. This lesson does <strong>not</strong> repeat HTTP versioning — instead we focus on why Kafka's persistent multi-day log makes versioning fundamentally different, and dive deep into <strong>Avro, Protobuf, JSON Schema, Schema Registry, compatibility evolution rules, transitive traps, and Subject Name Strategies</strong>.</p></div>

<h3>1. Why Kafka only sees raw bytes — and comparing JSON, JSON Schema, Avro, and Protobuf</h3>
<p>In a synchronous REST API, if you deploy a new endpoint representation, old requests vanish as soon as the HTTP response finishes. In Kafka, old bytes <strong>stay on disk</strong> for 7 days (default <code>log.retention.hours=168</code>) or even indefinitely on compacted topics (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>). A single topic partition routinely holds v1 records at offset 0–500,000, v2 records at offset 500,001–900,000, and v3 records at the tail — all read by multiple independent consumer groups deployed by different teams on different schedules.</p>

<p>Think of the four serialization formats like writing entries in a shared warehouse shift logbook:</p>
<ul>
  <li><strong>Plain JSON (schemaless):</strong> Every worker writes out the full label on every single line — <code>"loanId": "LOAN-10001", "equipmentId": "EQP-002", ...</code>. Easy for a human to read at a glance, but nobody stops a new intern from misspelling <code>depositVnd</code> as <code>deposit_vnd</code> or writing <code>"200000"</code> as text instead of a number.</li>
  <li><strong>JSON Schema (with Schema Registry):</strong> Still writes JSON text with full field names, but every line must pass a strict printed template registered in a central office before it is allowed into the logbook.</li>
  <li><strong>Apache Avro (binary, schema-driven):</strong> Workers agree on a numbered table template beforehand (column 1 is always <code>eventId</code>, column 2 is <code>loanId</code>, column 6 is a ZigZag-varint timestamp). On the page itself, they write <strong>only the values in exact column order — zero field names, zero field tags</strong>. Tiny on disk and fast to scan, but without the exact writer template, decoding may throw an error — or worse, silently return wrong values.</li>
  <li><strong>Protocol Buffers / Protobuf (binary, tag-driven):</strong> Each field on the template gets a permanent box number (<code>1 = eventId</code>, <code>2 = loanId</code>, <code>7 = depositVnd</code>). On the page, workers write <code>box number + value</code> and simply skip empty/default boxes. Slightly larger than Avro because of the 1-byte tags, great for cross-language RPC (gRPC) and strongly typed code generation in Go, Java, and TypeScript.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Byte 0 · Magic byte</span><span class="lz-v">Always <code>0x00</code> in Confluent Schema Registry wire format. Signals to the deserializer: "this record carries a registered Schema ID, do not parse it as raw text."</span></div>
  <div class="lz-layer"><span class="lz-k">Bytes 1–4 · Schema ID</span><span class="lz-v">4-byte big-endian unsigned integer (e.g., <code>00 00 00 07</code> = schema ID 7). Instead of embedding a 2 KB schema in every message, the producer pays only 5 bytes.</span></div>
  <div class="lz-layer"><span class="lz-k">Protobuf only · Msg index</span><span class="lz-v">A variable-length integer array identifying which message inside a <code>.proto</code> file is encoded (for the first top-level message, a single <code>0x00</code> byte). Omitted for Avro and JSON Schema.</span></div>
  <div class="lz-layer"><span class="lz-k">Remaining bytes · Payload</span><span class="lz-v">UTF-8 JSON text (for JSON Schema), compact positional binary (for Avro), or <code>(fieldNumber &lt;&lt; 3 | wireType) + value</code> binary (for Protobuf).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Plain JSON</th>
      <th>JSON Schema (+ Registry)</th>
      <th>Apache Avro (+ Registry)</th>
      <th>Protobuf (+ Registry)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Human readability on wire</strong></td>
      <td>High (plain text)</td>
      <td>High (after 5-byte prefix)</td>
      <td>Low (binary; requires Registry lookup)</td>
      <td>Low (binary; tags visible with tools)</td>
    </tr>
    <tr>
      <td><strong>Wire &amp; disk footprint</strong></td>
      <td>Largest (repeats every key name)</td>
      <td>Largest (+5-byte prefix)</td>
      <td>Smallest (no field names, no tags)</td>
      <td>Very small (1-byte tags, omits defaults)</td>
    </tr>
    <tr>
      <td><strong>Contract enforcement</strong></td>
      <td>None at broker/producer boundary</td>
      <td>Strong via Registry + validator</td>
      <td>Very strong via Registry (wrong writer schema may throw an error, or worse, silently return wrong values)</td>
      <td>Very strong (strict types &amp; field numbers)</td>
    </tr>
    <tr>
      <td><strong>Evolution anchor</strong></td>
      <td>Ad-hoc (by field name)</td>
      <td>Field name + defaults/optionality</td>
      <td>Field name + <code>default</code> + <code>aliases</code></td>
      <td><strong>Field number</strong> (never reuse deleted numbers)</td>
    </tr>
    <tr>
      <td><strong>Ecosystem fit</strong></td>
      <td>Quick prototypes, small internal scripts</td>
      <td>Web/Node.js teams already using JSON/OpenAPI</td>
      <td>Kafka + Kafka Connect + data lakehouses (Spark/Hive/Iceberg)</td>
      <td>Polyglot microservices (Java/Go/Node/gRPC)</td>
    </tr>
  </tbody>
</table>

<p>Notice one subtle detail often missed in blog posts: Kafka compresses entire record batches on the wire and on disk (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Lesson 2.4</a>, e.g. <code>lz4</code> or <code>zstd</code>). Compression shrinks repeated JSON key names significantly, so the raw <code>2.5×–3×</code> gap narrows after compression — yet binary formats still save noticeable disk/network bytes AND avoid the CPU/heap overhead of parsing UTF-8 text and key strings on every message.</p>

<h4>Demo 1 (real runnable simulation): 5-byte wire header, raw vs gzip size across 2,000 LabFlow records, and Avro schema mismatch</h4>
<p>Run this standalone Node.js simulation on your machine (no Kafka broker needed) to inspect the exact 5-byte prefix and compare raw, <code>RF=3</code> replicated, and <code>gzip</code>-compressed footprints for 2,000 <code>labflow.loan.events</code> records:</p>

<pre><code class="language-bash">node chay/kafka-5-3-schema/01-mo-phong-wire-format-json-avro-protobuf.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-5-3-schema/01-mo-phong-wire-format-json-avro-protobuf.mjs</span>
function makeWireHeader(schemaId) {
  const hdr = Buffer.alloc(5);
  hdr[0] = 0x00; <span class="tok-comment">// Confluent wire format magic byte</span>
  hdr.writeUInt32BE(schemaId, 1);
  return hdr;
}

<span class="tok-comment">// Avro-style positional encoding: NO field names, NO tags — values strictly in schema order</span>
function encodeAvroStyle(rec, schemaId) {
  return Buffer.concat([
    makeWireHeader(schemaId),
    encodeStrAvro(rec.eventId), encodeStrAvro(rec.loanId),
    encodeStrAvro(rec.equipmentId), encodeStrAvro(rec.studentId),
    encodeStrAvro(rec.labRoom), encodeVarint(encodeZigZag(rec.checkedOutAtMs)),
    encodeVarint(encodeZigZag(rec.depositVnd)), encodeStrAvro(rec.note),
  ]);
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mã hoá mô phỏng chuẩn dây Confluent, không phải thư viện avsc/protobufjs.

=== PHẦN A: SO SÁNH KÍCH THƯỚC DÂY (2000 bản ghi labflow.loan.events, schemaId=7) ===
Tiền tố 5 byte bản ghi đầu (Avro): 00 00 00 00 07 (magic=0x00, schemaId=7)
Tiền tố 6 byte bản ghi đầu (Protobuf): 00 00 00 00 07 00 (magic=0x00, schemaId=7, msgIdx=0x00)
  JSON thuần (không schema)    | TB=174.3 B/rec | raw= 348700 B | RF=3:  1046100 B | gzip= 29937 B
  JSON Schema (+5B header)     | TB=179.3 B/rec | raw= 358700 B | RF=3:  1076100 B | gzip= 30124 B
  Avro-style (+5B header)      | TB= 63.1 B/rec | raw= 126200 B | RF=3:   378600 B | gzip= 22153 B
  Protobuf-style (+6B hdr)     | TB= 70.0 B/rec | raw= 140000 B | RF=3:   420000 B | gzip= 23095 B
Tỉ lệ JSON thuần / Avro-style: raw=2.76x | sau nén gzip=1.35x

=== PHẦN B: GIẢI MÃ ĐÚNG SCHEMA vs LỆCH SCHEMA (AVRO-STYLE) ===
Giải mã đúng schemaId=7: khớp=2000/2000, lỗi=0
Giải mã LỆCH thứ tự schema (20 bản ghi mẫu): ngoại lệ=20, đọc ra dữ liệu rác=0 (chế độ USE_WRONG_SCHEMA=0)</div>

<p>Read those measurements carefully. Uncompressed, plain JSON takes <code>174.3 B/rec</code> vs <code>63.1 B/rec</code> for Avro-style (<code>2.76×</code> larger; across <code>RF=3</code> replicas that is <code>1,046,100 B</code> vs <code>378,600 B</code>). After <code>gzip</code> compression, the ratio narrows to <code>1.35×</code> (<code>29,937 B</code> vs <code>22,153 B</code>) because gzip deduplicates repeated JSON key names — yet binary still saves 26% compressed bytes and eliminates JSON key parsing. Look also at Part B: all <code>20/20</code> sample records threw an exception here only because the demo intentionally created a type mismatch (reading a varint integer where a string was written). In real Avro, decoding with the wrong writer schema <strong>may throw an error, or worse, silently return wrong values</strong> without raising any exception (for example, if two adjacent <code>string</code> fields such as <code>loanId</code> and <code>equipmentId</code> are swapped, Avro decodes both cleanly into the wrong fields!). That is why every record must carry the exact writer <code>schemaId</code>.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Plain JSON is faster to ship, we can add schemas later."</strong> Once three downstream services and a data warehouse start consuming schemaless JSON from a production topic, every team builds silent assumptions about undocumented fields (<code>"200000"</code> vs <code>200000</code>, <code>null</code> vs omitted key). Retrofitting a Schema Registry onto a live topic later requires creating a brand-new topic and migrating every producer and consumer. Even if you start with JSON for readability on a small team, register a JSON Schema (or use Avro/Protobuf from day one) before your second consumer team subscribes.</p></div>

<h3>2. How Schema Registry works: caching, Subject Name Strategy, and the record lifecycle</h3>
<p>Many beginners picture Schema Registry as a proxy sitting in the middle of every Kafka message, slowing everything down. That is <strong>not</strong> how it works. Think of Schema Registry as a <strong>factory blueprint notary office</strong>: the warehouse workers (Kafka brokers) never open the boxes and never phone the notary. Before shipping the first box of a new model, the producer visits the notary once, registers Blueprint #7, caches <code>7</code> in local RAM, and stamps <code>00 00 00 00 07</code> on the next million boxes. Each receiving station (consumer) sees stamp <code>7</code>, calls the notary <em>once</em> to fetch Blueprint #7, caches it in local RAM, and decodes the next million boxes with zero network calls to the registry.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Producer</span><span class="lz-t">Lookup / cache Schema ID</span><span class="lz-d">Serializer checks local cache for the subject's schema. On cache miss, it calls Schema Registry over HTTP to fetch (or register in dev) the integer <code>schemaId</code> and validates compatibility.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Serialize</span><span class="lz-t">Prepend 5-byte header</span><span class="lz-d">Producer writes <code>0x00</code> + 4-byte <code>schemaId</code> + encoded payload into <code>byte[]</code> and sends it to the Kafka broker as usual.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Kafka Broker</span><span class="lz-t">Store opaque bytes</span><span class="lz-d">Broker never parses payloads or talks to Schema Registry on the hot path. It simply appends bytes to the partition segment and replicates to ISR.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Consumer</span><span class="lz-t">Extract ID &amp; fetch once</span><span class="lz-d">Deserializer reads bytes 1–4 to extract <code>schemaId</code>. On first sight, it calls <code>GET /schemas/ids/{id}</code> on Schema Registry and caches the writer schema in memory.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · Resolve</span><span class="lz-t">Decode writer → reader</span><span class="lz-d">Using both the writer schema (from Registry) and the consumer's local reader schema, the deserializer maps fields, applies defaults, and returns a typed object.</span></div>
</div>

<p>Where does Schema Registry itself store all registered schemas so it never forgets them on restart? Inside Kafka itself! Confluent Schema Registry is a stateless HTTP service backed by an internal <strong>compacted Kafka topic</strong> named <code>_schemas</code> (usually with <code>1</code> partition and <code>replication.factor=3</code>; you will study compacted topics in <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>). Because clients cache schemas in memory, a brief 30-second restart of Schema Registry does <strong>not</strong> interrupt already-running producers and consumers handling known schema IDs — it only affects registering new schemas or cold-starting consumers encountering an unseen ID.</p>

<h4>Subject Name Strategy: how a topic maps to a schema namespace</h4>
<p>Schema Registry groups schema versions under a namespace called a <strong>subject</strong> (chủ thể đăng ký schema), and enforces compatibility rules <em>within each subject</em>. How the serializer derives that subject name is controlled by the <strong>Subject Name Strategy</strong> — a critical design decision that connects directly to <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a> (putting multiple lifecycle events of one aggregate on one topic) and <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a> (topic naming):</p>

<table>
  <thead>
    <tr>
      <th>Strategy</th>
      <th>Subject name format</th>
      <th>When to use</th>
      <th>Trade-off / Watch-out</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>TopicNameStrategy</code> <em>(default)</em></td>
      <td><code>&lt;topic&gt;-key</code> and <code>&lt;topic&gt;-value</code> (e.g. <code>labflow.loan.events-value</code>)</td>
      <td><strong>One schema per topic</strong> (like Cloudflare's Messagebus enforcing 1 Protobuf type per topic), or an envelope/union schema wrapping subtypes.</td>
      <td>Trying to register two unrelated event records (<code>LoanCheckedOut</code> and <code>LoanReturned</code>) directly on the same topic collides under one subject and fails compatibility!</td>
    </tr>
    <tr>
      <td><code>RecordNameStrategy</code></td>
      <td><code>&lt;fully.qualified.RecordName&gt;</code> (e.g. <code>com.labflow.LoanCheckedOut</code>)</td>
      <td>Multiple event types share one topic AND the exact same record type is reused across several topics.</td>
      <td>Subject is <strong>global across topics</strong>: evolving <code>com.labflow.LoanCheckedOut</code> affects every topic using that record name; harder to inspect "what schemas live on topic X?"</td>
    </tr>
    <tr>
      <td><code>TopicRecordNameStrategy</code></td>
      <td><code>&lt;topic&gt;-&lt;RecordName&gt;</code> (e.g. <code>labflow.loan.events-com.labflow.LoanCheckedOut</code>)</td>
      <td><strong>Aggregate topics with multiple event types</strong> (like LabFlow's <code>labflow.loan.events</code> holding <code>LoanCheckedOut</code>, <code>LoanReturned</code>, <code>LoanOverdue</code>) where you want strict per-topic scoping.</td>
      <td>Consumers must handle polymorphic event dispatching by record type; some downstream Kafka Connect sink connectors expect a single schema per topic (<code>TopicNameStrategy</code>).</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Leaving <code>auto.register.schemas=true</code> enabled in production.</strong> Many Schema Registry serializers default to auto-registering any schema the producer sends if it is not yet in the registry. In development that feels convenient; in production it means a developer who accidentally edits a local DTO or points a staging script at production silently registers a broken or unwanted schema version under your live subject! Always set <code>auto.register.schemas=false</code> and <code>use.latest.version=true</code> (or pin an explicit schema version) in production, and let only your CI/CD pipeline register approved schemas after code review.</p></div>

<h3>3. Schema evolution and compatibility modes: BACKWARD, FORWARD, FULL, NONE, and *_TRANSITIVE</h3>
<p>In real life, requirements change every sprint. LabFlow launches with <code>LoanCheckedOut</code> v1, then next month the university opens a second campus so you need <code>campusCode</code>, and later you retire an old <code>note</code> field. Changing a schema over time without breaking live producers or consumers is called <strong>schema evolution</strong> (tiến hoá schema). Schema Registry automates the safety check using <strong>compatibility modes</strong> (chế độ tương thích), with <strong><code>BACKWARD</code></strong> as the default.</p>

<p>To remember the direction without ever getting confused in an interview, anchor on one simple sentence: <strong>"Who is reading whose data?"</strong></p>
<ul>
  <li><strong><code>BACKWARD</code> (tương thích ngược — default):</strong> A <strong>NEW consumer</strong> (reader v2) can read <strong>OLD data</strong> (written by producer v1). Why is this the default? Because Kafka lets you replay history from offset 0 or add a brand-new analytics consumer group today that must read 7 days of old records already sitting on disk.</li>
  <li><strong><code>FORWARD</code> (tương thích xuôi):</strong> An <strong>OLD consumer</strong> (reader v1) can read <strong>NEW data</strong> (written by producer v2) without crashing. Useful when many slow-moving consumer teams cannot upgrade before the producer deploys.</li>
  <li><strong><code>FULL</code> (tương thích toàn phần):</strong> Both <code>BACKWARD</code> <strong>and</strong> <code>FORWARD</code> hold simultaneously — new consumers read old data AND old consumers read new data. You can deploy producers and consumers in <strong>any order</strong>, and roll back safely.</li>
  <li><strong><code>NONE</code>:</strong> Registry performs zero compatibility checks (effectively only a schema storage catalog — dangerous on shared production topics).</li>
  <li><strong><code>*_TRANSITIVE</code> (<code>BACKWARD_TRANSITIVE</code>, <code>FORWARD_TRANSITIVE</code>, <code>FULL_TRANSITIVE</code>):</strong> Plain <code>BACKWARD</code> only compares candidate <code>vN</code> against <code>v(N-1)</code>! The <code>*_TRANSITIVE</code> variants compare candidate <code>vN</code> against <strong>every previous version <code>v1..v(N-1)</code></strong>. If your topic keeps 7 days of events or uses log compaction, older versions like <code>v1</code> are still on disk — so non-transitive <code>BACKWARD</code> can let a silent time bomb slip through!</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Compatibility Mode</th>
      <th>Rule ("Who reads whom?")</th>
      <th>Safe changes allowed</th>
      <th>Mandatory upgrade order</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>BACKWARD</code> <em>(default)</em></td>
      <td>New consumer reads old data (vs <code>v(N-1)</code>)</td>
      <td>Add optional field <strong>with default</strong>; delete any field</td>
      <td><strong>Upgrade Consumers FIRST</strong>, then Producers</td>
    </tr>
    <tr>
      <td><code>BACKWARD_TRANSITIVE</code></td>
      <td>New consumer reads ALL old versions (<code>v1..v(N-1)</code>)</td>
      <td>Same as <code>BACKWARD</code>, verified across entire version history</td>
      <td><strong>Upgrade Consumers FIRST</strong>, then Producers</td>
    </tr>
    <tr>
      <td><code>FORWARD</code></td>
      <td>Old consumer reads new data (vs <code>v(N-1)</code>)</td>
      <td>Add any field (even required); delete optional field <strong>with default</strong></td>
      <td><strong>Upgrade Producers FIRST</strong>, then Consumers</td>
    </tr>
    <tr>
      <td><code>FORWARD_TRANSITIVE</code></td>
      <td>ALL old consumers (<code>v1..v(N-1)</code>) read new data</td>
      <td>Same as <code>FORWARD</code>, verified across entire version history</td>
      <td><strong>Upgrade Producers FIRST</strong>, then Consumers</td>
    </tr>
    <tr>
      <td><code>FULL</code> / <code>FULL_TRANSITIVE</code></td>
      <td>Both directions hold</td>
      <td><strong>Only</strong> add optional field with default, or delete optional field that had a default</td>
      <td><strong>Any order</strong> (safe for independent teams &amp; rollbacks)</td>
    </tr>
    <tr>
      <td><code>NONE</code></td>
      <td>No check</td>
      <td>Anything (risk of immediate consumer crashes)</td>
      <td>Coordinated stop-the-world / new topic only</td>
    </tr>
  </tbody>
</table>

<h4>What safe evolution looks like in real Avro (.avsc) and Protobuf (.proto)</h4>
<p>Compare <strong>v1</strong> and <strong>v2</strong> of <code>LoanCheckedOut</code> in Avro and Protobuf under <code>FULL</code> compatibility — adding an optional <code>campusCode</code> with a default value, and safely retiring the old optional field <code>legacy_room_floor</code>:</p>

<pre><code class="language-json"><span class="tok-comment">// Avro v1 (LoanCheckedOut-v1.avsc) — notice namespace "com.labflow" and default on legacy_room_floor</span>
{
  "type": "record",
  "name": "LoanCheckedOut",
  "namespace": "com.labflow",
  "fields": [
    { "name": "loanId", "type": "string" },
    { "name": "equipmentId", "type": "string" },
    { "name": "studentId", "type": "string" },
    { "name": "depositVnd", "type": "int" },
    { "name": "legacy_room_floor", "type": ["null", "int"], "default": null },
    { "name": "note", "type": ["null", "string"], "default": null }
  ]
}</code></pre>

<pre><code class="language-json"><span class="tok-comment">// Avro v2 (LoanCheckedOut-v2.avsc) — retires legacy_room_floor (allowed under FULL because v1 had a default) and adds campusCode with a default</span>
{
  "type": "record",
  "name": "LoanCheckedOut",
  "namespace": "com.labflow",
  "fields": [
    { "name": "loanId", "type": "string" },
    { "name": "equipmentId", "type": "string" },
    { "name": "studentId", "type": "string" },
    { "name": "depositVnd", "type": "int" },
    { "name": "campusCode", "type": "string", "default": "HN" },
    { "name": "note", "type": ["null", "string"], "default": null }
  ]
}</code></pre>

<pre><code class="language-text"><span class="tok-comment">// Protocol Buffers (proto3) — v1 had "int32 legacy_room_floor = 5;"; v2 retires field 5 and locks it with reserved!</span>
syntax = "proto3";
package labflow.loan.v1;

message LoanCheckedOut {
  reserved 5;                      // NEVER reuse retired field number 5!
  reserved "legacy_room_floor";

  string loan_id = 1;
  string equipment_id = 2;
  string student_id = 3;
  int32 deposit_vnd = 4;
  string campus_code = 6;          // New optional field gets a fresh number
  string note = 7;
}</code></pre>

<p>Look closely at three sharp details in those snippets: (1) The Avro record's full name is <code>com.labflow.LoanCheckedOut</code> (<code>namespace</code> + <code>name</code>), which is what <code>TopicRecordNameStrategy</code> appends to the topic name. (2) In Avro, retiring <code>legacy_room_floor</code> in v2 only passes <code>FULL</code> compatibility because v1 already declared a <code>"default": null</code> for it (so v1 consumers reading v2 records fall back to <code>null</code>); and for any nullable union with <code>"default": null</code>, <strong><code>"null"</code> MUST be the first type in the union array</strong> — writing <code>["string", "null"]</code> with <code>"default": null</code> is rejected by the Avro specification! (3) In Protobuf, field names are not sent on the wire — only field numbers (<code>1</code>, <code>2</code>, <code>3</code>, <code>4</code>, <code>6</code>, <code>7</code>; fields holding their default value are omitted) are sent. If you delete field <code>5</code> (<code>int32 legacy_room_floor</code>) and six months later assign field number <code>5</code> to <code>string campus_code</code>, old records on disk still tagged <code>5</code> as an integer will corrupt every reader! Always mark retired numbers with <code>reserved 5;</code> so the compiler forbids reuse forever.</p>

<h4>Demo 2 (real runnable simulation): 6 evolution proposals across 4 modes + the 3-version <code>BACKWARD</code> vs <code>BACKWARD_TRANSITIVE</code> trap</h4>
<p>Run this simulation to verify all 6 classic schema edits and watch a subtle 3-version change slip right past plain <code>BACKWARD</code> while <code>BACKWARD_TRANSITIVE</code> catches it:</p>

<pre><code class="language-bash">node chay/kafka-5-3-schema/02-mo-phong-schema-registry-tuong-thich.mjs</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng bộ kiểm tương thích Schema Registry trên subject labflow.loan.events-value.

=== PHẦN A: MA TRẬN TƯƠNG THÍCH CHO 6 ĐỀ XUẤT TIẾN HOÁ TỪ v1 (chế độ: BACKWARD, FORWARD, FULL, NONE) ===
1. Thêm trường mới CÓ default (campusCode="HN")
  -&gt; BACKWARD=ĐẠT | FORWARD=ĐẠT | FULL=ĐẠT | NONE=ĐẠT
2. Thêm trường bắt buộc KHÔNG default (semester)
  -&gt; BACKWARD=CHẶN | FORWARD=ĐẠT | FULL=CHẶN | NONE=ĐẠT
3. Xoá trường tuỳ chọn CÓ default (note)
  -&gt; BACKWARD=ĐẠT | FORWARD=ĐẠT | FULL=ĐẠT | NONE=ĐẠT
4. Xoá trường bắt buộc KHÔNG default (studentId)
  -&gt; BACKWARD=ĐẠT | FORWARD=CHẶN | FULL=CHẶN | NONE=ĐẠT
5. Đổi tên depositVnd -&gt; depositAmountVnd (không alias)
  -&gt; BACKWARD=CHẶN | FORWARD=CHẶN | FULL=CHẶN | NONE=ĐẠT
6. Đổi kiểu depositVnd: int -&gt; string
  -&gt; BACKWARD=CHẶN | FORWARD=CHẶN | FULL=CHẶN | NONE=ĐẠT

=== PHẦN B: BẪY 3 PHIÊN BẢN — BACKWARD vs BACKWARD_TRANSITIVE ===
Đăng ký v1 -&gt; v2 (xoá priority:int):             BACKWARD=ĐẠT
Đăng ký v2 -&gt; v3 (thêm priority:string="NORMAL"):
  - Chế độ BACKWARD (chỉ so v3 với v2):           ĐẠT (LỌT BẪY!) — ĐẠT
  - Chế độ BACKWARD_TRANSITIVE (so v3 với v1,v2): CHẶN AN TOÀN — đọc dữ liệu v1 thất bại (lệch kiểu trường 'priority': writer=int, reader=string)
Hệ quả nếu dùng BACKWARD thường: consumer v3 chạy replay đọc lại bản ghi v1 trên đĩa 7 ngày -&gt; NỔ LỖI LỆCH KIỂU!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming default <code>BACKWARD</code> protects you across a 7-day or compacted log.</strong> Look at Part B above: deleting <code>priority: int</code> in v2 passed <code>BACKWARD</code>, and adding <code>priority: string = "NORMAL"</code> in v3 also passed <code>BACKWARD</code> because Registry only compared v3 against v2! The moment a v3 consumer replays from offset 0 and hits a 4-day-old v1 record containing <code>priority: 1</code> (int), deserialization crashes. For long-retention topics and compacted topics, configure <code>BACKWARD_TRANSITIVE</code> or <code>FULL_TRANSITIVE</code> instead of plain <code>BACKWARD</code>.</p></div>

<h3>4. How things break on wrong upgrade order or wrong Subject Strategy — plus real Kafka 4.x code</h3>
<p>Even when Schema Registry approves your v2 schema under <code>BACKWARD</code>, you can still break production on deploy day if you upgrade services in the wrong order. During a rolling deployment, old and new versions coexist for minutes (or hours across teams). Under <code>BACKWARD</code>, new consumers understand old data, but <strong>old consumers do NOT necessarily understand new data</strong> (for example, when v2 deleted a required field <code>roomFloor</code> that v1 consumers still expect).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Under BACKWARD / BACKWARD_TRANSITIVE</div><div class="lz-nsub"><strong>Upgrade ALL Consumers to v2 FIRST</strong> (they read v1 data cleanly). Only after zero v1 consumers remain, deploy Producer v2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Under FORWARD / FORWARD_TRANSITIVE</div><div class="lz-nsub"><strong>Upgrade ALL Producers to v2 FIRST</strong> (old v1 consumers read v2 cleanly). Wait until old v1 data expires (or consumers handle both) before upgrading Consumers to v2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Under FULL / FULL_TRANSITIVE</div><div class="lz-nsub"><strong>Deploy Producer or Consumer in ANY order</strong> — and if a bug forces a rollback to v1, neither side breaks. This is why many multi-team orgs standardize on <code>FULL_TRANSITIVE</code>.</div></div></div>
</div>

<h4>Demo 3 (real runnable simulation): wrong vs right rolling-upgrade order + <code>TopicNameStrategy</code> vs <code>TopicRecordNameStrategy</code></h4>
<p>Run this simulation to see the exact error count when a deploy swaps Producer and Consumer order under <code>BACKWARD</code> and <code>FORWARD</code>, and watch what happens when LabFlow registers three event types on <code>labflow.loan.events</code>:</p>

<pre><code class="language-bash">node chay/kafka-5-3-schema/03-mo-phong-rolling-upgrade-va-subject-strategy.mjs</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng nâng cấp cuốn chiếu 3 pha và đăng ký Subject Name Strategy.

=== PHẦN A: THỨ TỰ NÂNG CẤP CUỐN CHIẾU (3 PHA: TRƯỚC -&gt; GIỮA DEPLOY -&gt; SAU) ===
1. BACKWARD — SAI thứ tự (nâng Producer v2 TRƯỚC, Consumer còn v1 ở pha giữa):
  Kết quả: thành công=20/30 | lỗi giải mã (DLQ/kẹt)=10 | lỗi đầu: Missing required field 'roomFloor' in schemaId=2
2. BACKWARD — ĐÚNG thứ tự (nâng Consumer v2 TRƯỚC, rồi mới nâng Producer v2):
  Kết quả: thành công=30/30 | lỗi giải mã (DLQ/kẹt)=0 
3. FORWARD — SAI thứ tự (nâng Consumer v2 TRƯỚC, Producer còn v1 ở pha giữa):
  Kết quả: thành công=20/30 | lỗi giải mã (DLQ/kẹt)=10 | lỗi đầu: Missing required field 'semester' (no default) in schemaId=1
4. FORWARD — ĐÚNG thứ tự (nâng Producer v2 TRƯỚC, rồi mới nâng Consumer v2):
  Kết quả: thành công=30/30 | lỗi giải mã (DLQ/kẹt)=0 

=== PHẦN B: SUBJECT NAME STRATEGY CHO TOPIC NHIỀU LOẠI SỰ KIỆN (labflow.loan.events) ===
Chiến lược: TopicNameStrategy
  [ĐẠT]  subject=labflow.loan.events-value (v1)
  [CHẶN] subject=labflow.loan.events-value — xung đột BACKWARD với com.labflow.LoanCheckedOut (thiếu: returnedAtMs, condition)
  [CHẶN] subject=labflow.loan.events-value — xung đột BACKWARD với com.labflow.LoanCheckedOut (thiếu: overdueMinutes, fineVnd)
  Tổng kết TopicNameStrategy: ĐẠT=1/3, CHẶN=2/3
Chiến lược: TopicRecordNameStrategy
  [ĐẠT]  subject=labflow.loan.events-com.labflow.LoanCheckedOut (v1)
  [ĐẠT]  subject=labflow.loan.events-com.labflow.LoanReturned (v1)
  [ĐẠT]  subject=labflow.loan.events-com.labflow.LoanOverdue (v1)
  Tổng kết TopicRecordNameStrategy: ĐẠT=3/3, CHẶN=0/3</div>

<h4>Real Schema Registry REST API, Spring Kafka (Java), and Node.js configuration</h4>
<p><em>(The commands and code snippets below do not run inside this lesson — they require a local Apache Kafka 4.x broker from <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> plus a Confluent Schema Registry instance on port <code>8081</code>; the equivalent logic ran in Demos 1–3 above.)</em></p>

<p>Schema Registry's REST API expects the schema definition wrapped as an <strong>escaped JSON string</strong> inside a <code>payload-v2.json</code> body (in CI you generate it automatically with <code>jq -Rs '{schemaType:"AVRO", schema:.}' LoanCheckedOut-v2.avsc &gt; payload-v2.json</code>):</p>

<pre><code class="language-json"><span class="tok-comment">// payload-v2.json — request body sent with --data @payload-v2.json</span>
{
  "schemaType": "AVRO",
  "schema": "{&#92;"type&#92;":&#92;"record&#92;",&#92;"name&#92;":&#92;"LoanCheckedOut&#92;",&#92;"namespace&#92;":&#92;"com.labflow&#92;",&#92;"fields&#92;":[{&#92;"name&#92;":&#92;"loanId&#92;",&#92;"type&#92;":&#92;"string&#92;"},{&#92;"name&#92;":&#92;"equipmentId&#92;",&#92;"type&#92;":&#92;"string&#92;"},{&#92;"name&#92;":&#92;"studentId&#92;",&#92;"type&#92;":&#92;"string&#92;"},{&#92;"name&#92;":&#92;"depositVnd&#92;",&#92;"type&#92;":&#92;"int&#92;"},{&#92;"name&#92;":&#92;"campusCode&#92;",&#92;"type&#92;":&#92;"string&#92;",&#92;"default&#92;":&#92;"HN&#92;"},{&#92;"name&#92;":&#92;"note&#92;",&#92;"type&#92;":[&#92;"null&#92;",&#92;"string&#92;"],&#92;"default&#92;":null}]}"
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># 1. Set subject compatibility to BACKWARD_TRANSITIVE (matching TopicRecordNameStrategy below!)</span>
curl -X PUT -H "Content-Type: application/vnd.schemaregistry.v1+json" --data '{"compatibility":"BACKWARD_TRANSITIVE"}' http://localhost:8081/config/labflow.loan.events-com.labflow.LoanCheckedOut

<span class="tok-comment"># 2. CI compatibility dry-run BEFORE merging a PR — use /versions (NOT /versions/latest!)</span>
curl -X POST -H "Content-Type: application/vnd.schemaregistry.v1+json" --data @payload-v2.json http://localhost:8081/compatibility/subjects/labflow.loan.events-com.labflow.LoanCheckedOut/versions

<span class="tok-comment"># 3. Register an approved schema from CI (returns {"id": 7})</span>
curl -X POST -H "Content-Type: application/vnd.schemaregistry.v1+json" --data @payload-v2.json http://localhost:8081/subjects/labflow.loan.events-com.labflow.LoanCheckedOut/versions</code></pre>

<p>Notice two critical details in those three <code>curl</code> commands: (1) All three target subject <code>labflow.loan.events-com.labflow.LoanCheckedOut</code> to match <code>TopicRecordNameStrategy</code> in the Spring and Node.js configs below — setting <code>BACKWARD_TRANSITIVE</code> on <code>labflow.loan.events-value</code> would protect nothing because producers never register under that subject! (2) Command #2 calls <code>POST /compatibility/subjects/{subject}/versions</code> (<strong>without</strong> <code>/latest</code>), which checks according to the subject's full compatibility mode — including every prior version under <code>*_TRANSITIVE</code>. By contrast, calling <code>.../versions/latest</code> compares the new schema <strong>only against the single latest version</strong>, letting the 3-version trap slip straight past CI even when the subject is configured as <code>BACKWARD_TRANSITIVE</code>.</p>

<p>In <strong>Spring Boot / Spring Kafka</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>), you point the Confluent Avro (or Protobuf / JSON Schema) serializer and deserializer at Schema Registry, disable auto-registration in production, and wrap the consumer deserializer in <code>ErrorHandlingDeserializer</code> so malformed bytes do not crash-loop the poll loop forever. Be careful: <strong><code>ErrorHandlingDeserializer</code> alone does NOT send anything to a DLQ</strong> — Spring's default <code>DefaultErrorHandler</code> simply logs deserialization exceptions and skips the record, which silently drops the message! To actually route malformed bytes to a DLQ, you must also declare a <code>DefaultErrorHandler(new DeadLetterPublishingRecoverer(template))</code> bean backed by a properly typed <code>KafkaTemplate</code>: when only the value fails deserialization, the key is already decoded as a <code>String</code>, so the DLQ template must use <code>StringSerializer</code> for the key and <code>ByteArraySerializer</code> for the value (putting <code>ByteArraySerializer</code> on the key would throw <code>ClassCastException</code> and fail to publish to the DLQ). If the key can also fail deserialization or the listener itself fails after decoding (leaving an Avro object as the value), use <code>DelegatingByTypeSerializer</code> (which picks the serializer by runtime type) or separate <code>KafkaTemplate</code> instances; see <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a> for the complete Java configuration:</p>

<pre><code class="language-yaml"><span class="tok-comment"># application-prod.yml (Spring Boot + Spring Kafka + Confluent Schema Registry)</span>
spring:
  kafka:
    bootstrap-servers: kafka-1:9092,kafka-2:9092,kafka-3:9092
    properties:
      schema.registry.url: https://schema-registry.internal:8081
    producer:
      acks: all
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: io.confluent.kafka.serializers.KafkaAvroSerializer
      properties:
        auto.register.schemas: false
        use.latest.version: true
        value.subject.name.strategy: io.confluent.kafka.serializers.subject.TopicRecordNameStrategy
    consumer:
      group-id: cg.notification.loan-alerts
      key-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.key.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
        spring.deserializer.value.delegate.class: io.confluent.kafka.serializers.KafkaAvroDeserializer
        specific.avro.reader: true</code></pre>

<p>In <strong>Node.js / TypeScript</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a> — remember to check project maintenance activity on GitHub/npm when picking between KafkaJS and Confluent's official <code>@confluentinc/kafka-javascript</code> client), the exact same 5-byte wire format applies. Create and connect <strong>one shared producer at application startup</strong>, reuse it for every event (never create/connect/disconnect a producer per message in production — that destroys batching and hammers brokers with TCP handshakes), and disconnect only on graceful shutdown:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Node.js / TypeScript pattern — long-lived producer + Schema Registry (illustrative API)</span>
import { SchemaRegistry } from '@kafkajs/confluent-schema-registry';
import { Kafka } from 'kafkajs';

const registry = new SchemaRegistry({ host: 'http://localhost:8081' });
const kafka = new Kafka({ clientId: 'labflow-loan-svc', brokers: ['localhost:9092'] });
const producer = kafka.producer({ idempotent: true });

let loanCheckedOutSchemaId: number;

export async function startLoanPublisher() {
  <span class="tok-comment">// Connect ONCE at startup and resolve the pre-registered ID (do NOT auto-register in prod)</span>
  await producer.connect();
  loanCheckedOutSchemaId = await registry.getLatestSchemaId('labflow.loan.events-com.labflow.LoanCheckedOut');
}

export async function publishLoanCheckedOut(loan: {
  loanId: string; equipmentId: string; studentId: string; depositVnd: number; campusCode: string;
}) {
  <span class="tok-comment">// Reuse the connected producer for every event; encode() produces 0x00 + 4B schemaId + Avro bytes</span>
  const encodedValue = await registry.encode(loanCheckedOutSchemaId, loan);
  await producer.send({
    topic: 'labflow.loan.events',
    messages: [{ key: loan.loanId, value: encodedValue }],
  });
}

export async function stopLoanPublisher() {
  <span class="tok-comment">// Disconnect ONLY when the application shuts down (e.g. SIGTERM/SIGINT)</span>
  await producer.disconnect();
}</code></pre>

<h3>5. "What if…", real-world evidence with sources, lessons from cuongthai.com, and the attacker's angle</h3>

<h4>Four "What if…" scenarios every backend engineer hits</h4>
<ol>
  <li><strong>What if Schema Registry goes down for 5 minutes while Kafka brokers are healthy?</strong> Already-running producers and consumers keep working smoothly for every schema ID already cached in memory. However, a newly scaled-out consumer pod (cold cache) or a deploy using a brand-new schema ID will fail to fetch the schema. Production setups run at least 2–3 stateless Schema Registry instances behind a load balancer, all backed by the same replicated <code>_schemas</code> topic.</li>
  <li><strong>What if a team needs a truly breaking change (like changing <code>depositVnd</code> from <code>int</code> to a nested <code>Money</code> object with currency)?</strong> Never flip compatibility to <code>NONE</code> on a live topic! Use one of two safe patterns: (a) <strong>Expand-Contract (dual-field)</strong> — add a new optional field <code>depositMoney</code> with a default in v2 and dual-write both fields until every consumer migrates. Watch two strict conditions before dropping the old field in v3: first, under <code>FULL_TRANSITIVE</code> you can only delete the old field if it <strong>already had a default in every version</strong> (if v1 declared <code>depositVnd</code> required with no default, you cannot delete it — keep it deprecated or move to a new topic); second, on a <strong>compacted topic</strong>, older v1 records for inactive keys remain on disk without <code>depositMoney</code>, so if readers drop the old field early they lose those v1 values — you must <strong>backfill (rewrite) every key</strong> in the new format before dropping the old field; or (b) create a new versioned topic (<code>labflow.loan.events.v2</code>) using the zero-loss migration flow from <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>.</li>
  <li><strong>What if we add a new value to an Avro <code>enum</code> (e.g., adding <code>MAINTENANCE</code> to equipment status)?</strong> Old consumers that do not know the new enum symbol will throw a deserialization error unless your Avro enum schema declared a fallback <code>"default": "UNKNOWN"</code> symbol from v1 (in Protobuf, always reserve value <code>0</code> as <code>STATUS_UNSPECIFIED = 0</code> and code consumers to handle unknown enum values gracefully).</li>
  <li><strong>What if a consumer receives raw JSON or corrupted bytes on an Avro topic?</strong> Bytes that do not start with magic byte <code>0x00</code> fail deserialization immediately. Without an error-handling wrapper (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>), the consumer fails before committing the offset, retries the exact same offset forever, and stalls the entire partition!</li>
</ol>

<h4>Real-world evidence (official engineering source)</h4>
<p>In its official engineering blog post <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (July 19, 2022), <strong>Cloudflare</strong> shared lessons from running Kafka in production since 2014 across 14 separate clusters (~330 nodes, more than one trillion inter-service messages over eight years). On their core inter-service "Messagebus" cluster, Cloudflare explicitly enforces <strong>one Protobuf message type per topic</strong>. That real-world choice shows why strict schema-per-topic discipline pays off at massive scale: every team knows the exact strongly typed contract of a topic without guessing what mixed JSON shapes might hide inside.</p>

<div class="note-ct">
  <p><strong>Real lessons from cuongthai.com (exact operational incidents):</strong></p>
  <ul>
    <li><strong>Schema vs code race (03/07/2026):</strong> Two auto-deploy workflows raced after a push to <code>main</code>, leaving the PostgreSQL schema behind the newly deployed backend image and causing the feed to return HTTP <code>500</code>. That is the exact same failure class as upgrading a Kafka Producer to v2 before Consumers upgrade under <code>BACKWARD</code> compatibility — data shape and reader code must follow a strict deploy order.</li>
    <li><strong>"Build green does not mean runtime compatible" (18/08/2026):</strong> A wrong Dockerfile (Alpine/musl vs Prisma glibc) built green, pushed green, and swapped green — then the backend crash-looped and the API returned <code>502</code> for ~7 minutes. In Kafka, unit tests passing locally do not prove your new DTO is compatible with 7 days of old records on disk; only a CI gate calling Schema Registry's compatibility endpoint catches that before deploy.</li>
    <li><strong>Dev/test leaking into production:</strong> Running dev/test locally with production Cloudflare R2 keys left junk files in the production bucket and sent real emails. The Kafka equivalent is running local code with <code>auto.register.schemas=true</code> pointed at a shared Schema Registry — always isolate dev/staging/prod registries and disable auto-registration in production.</li>
  </ul>
</div>

<h4>The attacker's angle (hypothetical scenarios — not attributed to any named company)</h4>
<ul>
  <li><strong>Hypothetical Scenario 1 — Rogue Schema Registration &amp; Compatibility Downgrade (Schema Poisoning):</strong> Suppose an internal Schema Registry runs on HTTP without authentication and leaves <code>auto.register.schemas=true</code>. A compromised internal service or misconfigured script calls <code>PUT /config/labflow.loan.events-com.labflow.LoanCheckedOut</code> to lower compatibility to <code>NONE</code> and publishes a breaking v2 schema. Within seconds, downstream consumer groups crash-loop on deserialization errors, halting billing and notifications. <strong>Defense:</strong> Enforce TLS + authentication/RBAC on Schema Registry, set <code>auto.register.schemas=false</code> in production, restrict <code>POST/PUT</code> schema mutations strictly to a dedicated CI/CD service account, and alert on any compatibility config change.</li>
  <li><strong>Hypothetical Scenario 2 — Deserialization DoS via Bogus Schema IDs or Malformed Bytes:</strong> An attacker who gains produce access to a topic (missing Kafka ACLs — <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>) floods records starting with <code>0x00</code> followed by random nonexistent 4-byte IDs (<code>999999</code>, <code>999998</code>, …) or deeply nested JSON payloads. Every consumer misses its local schema cache, hammers Schema Registry with thousands of 404 lookups per second, and stalls past <code>max.poll.interval.ms</code> (default <code>300000</code> ms), triggering a rebalance storm. <strong>Defense:</strong> Lock down topic write ACLs per service principal, enable negative caching / rate limiting on unknown schema IDs, cap payload sizes at the API edge (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>), and pair <code>ErrorHandlingDeserializer</code> with a <code>DefaultErrorHandler(new DeadLetterPublishingRecoverer(template))</code> bean backed by a DLQ <code>KafkaTemplate</code> using <code>StringSerializer</code> for the key and <code>ByteArraySerializer</code> for the value when only the value is malformed — or <code>DelegatingByTypeSerializer</code> (selecting the serializer by runtime type) / multiple templates if the key can also fail or listener errors leave an Avro object as the value (remember: <code>ErrorHandlingDeserializer</code> alone does not publish to a DLQ — the default <code>DefaultErrorHandler</code> only logs and skips bad records, losing them; see <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>).</li>
</ul>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Schemas live in Git with PR review (Schema-as-Code):</strong> Teams store <code>.avsc</code>, <code>.proto</code>, or <code>.schema.json</code> files in a dedicated schema repository (or alongside the owning service) with <code>CODEOWNERS</code>. Nobody registers schemas by hand via <code>curl</code> in production.</li>
  <li><strong>Automated CI compatibility gate:</strong> On every pull request, CI runs <code>POST /compatibility/subjects/{subject}/versions</code> (<strong>not</strong> <code>/versions/latest</code>, which checks only against the single newest version and would let the 3-version trap slip past even under <code>BACKWARD_TRANSITIVE</code>!) against staging/prod Schema Registry (or an ephemeral Testcontainers registry). A breaking change fails the PR immediately — before a single line merges.</li>
  <li><strong>Org-wide default of <code>BACKWARD_TRANSITIVE</code> or <code>FULL_TRANSITIVE</code>:</strong> While Confluent Schema Registry defaults to non-transitive <code>BACKWARD</code>, mature platform teams switch production defaults to <code>BACKWARD_TRANSITIVE</code> (or <code>FULL_TRANSITIVE</code> for multi-team domains) so 7-day replays and compacted topics never hit the 3-version trap you saw in Demo 2.</li>
  <li><strong><code>auto.register.schemas=false</code> + Event Catalog:</strong> Production apps only read/use pre-registered schemas. Platform teams publish an internal event catalog listing topic name, owner, Subject Strategy, compatibility mode, and retention so data engineers (you will study data contracts further in <a href="/courses/data-engineering">Data Engineering</a>) can subscribe safely without asking on Slack.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] Why not just send plain JSON to Kafka, and does Schema Registry store every Kafka message?</strong>
    <br><em>Model answer:</em> Plain JSON carries no enforced contract (a silent field rename or type change breaks every downstream consumer) and repeats field names on every record. Schema Registry does <strong>not</strong> store messages or sit in the broker data path — it only stores schema definitions mapped to integer IDs. Producers prepend a 5-byte header (<code>0x00</code> + 4-byte ID) and both sides cache schemas in memory.
    <br><em>Follow-up "why":</em> "If Schema Registry goes down for 2 minutes, do running producers stop?" → No, cached schema IDs keep flowing; only new schema registrations or cold-starting consumers seeing an unseen ID are affected.
    <br><em>Common mistake:</em> Saying "Kafka brokers validate JSON against Schema Registry on every write" (standard Kafka brokers are schema-agnostic and only see <code>byte[]</code>).</li>
  <li><strong>[Junior] Explain <code>BACKWARD</code>, <code>FORWARD</code>, and <code>FULL</code> compatibility — and which side deploys first for each?</strong>
    <br><em>Model answer:</em> <code>BACKWARD</code> (default) means new consumers can read old data (safe: add optional field with default, delete any field) → <strong>upgrade Consumers first</strong>, then Producers. <code>FORWARD</code> means old consumers can read new data (safe: add any field, delete optional field with default) → <strong>upgrade Producers first</strong>, then Consumers. <code>FULL</code> guarantees both (only add/delete fields with defaults) → upgrade in any order.
    <br><em>Follow-up "why":</em> "Why is <code>BACKWARD</code> the default in Kafka?" → Because Kafka is an append-only log that consumers replay from historical offsets; a new consumer version must always be able to read older records still on disk.
    <br><em>Common mistake:</em> Mixing up upgrade order — upgrading Producer first under <code>BACKWARD</code> crashes v1 consumers during the rolling deploy.</li>
  <li><strong>[Mid-level, 1–2 years] Compare Avro vs Protobuf in Kafka, explain why Protobuf field numbers cannot be reused, and explain why plain <code>BACKWARD</code> still fails on a 3-version log.</strong>
    <br><em>Model answer:</em> Avro encodes values positionally with zero field tags (smallest wire footprint, deep Kafka Connect/data-lake ecosystem, evolves via names/defaults/aliases); Protobuf encodes <code>(field number + wire type)</code> tags (omits defaults, great for polyglot/gRPC services, evolves via field numbers). Reusing a retired Protobuf field number makes old records on disk decode with the wrong type — always mark deleted numbers <code>reserved</code>. Plain <code>BACKWARD</code> only checks <code>v3</code> against <code>v2</code>, so deleting <code>priority: int</code> in v2 and re-adding <code>priority: string</code> with a default in v3 passes <code>BACKWARD</code> yet crashes when v3 replays v1 records; <code>BACKWARD_TRANSITIVE</code> prevents this.
    <br><em>Follow-up "why":</em> "Does Avro beat JSON by 3× even after Kafka batch compression?" → No; batch compression (<code>lz4</code>/<code>zstd</code>) shrinks repeated JSON key names, narrowing the disk gap, though Avro/Protobuf still win on compressed size, CPU parsing cost, and strict contracts.
    <br><em>Common mistake:</em> Claiming Avro is self-describing inside each Kafka record (the Avro Object Container File format for disk files embeds the schema, but Kafka Avro records with Schema Registry only embed the 5-byte ID!).</li>
  <li><strong>[Senior, 3+ years] You own a compacted topic holding 3 event types consumed by 5 independent teams, and you must change a field's type from <code>int</code> to <code>string</code> with zero downtime. Design the schema strategy and migration.</strong>
    <br><em>Model answer:</em> For 3 event types on one topic, use <code>TopicRecordNameStrategy</code> (or an Avro union/Protobuf <code>oneof</code> envelope under <code>TopicNameStrategy</code> if downstream sinks require one schema per topic). Because the topic is compacted, historical v1 records can live forever, so enforce <code>FULL_TRANSITIVE</code> (or at least <code>BACKWARD_TRANSITIVE</code>). Never mutate the field type in place: run an <strong>Expand-Contract</strong> migration — add a new optional field (e.g. <code>depositText</code> with default) in v2, dual-write both fields, and migrate all 5 consumer teams to read <code>depositText</code> with fallback to the old field. Before dropping the old field in v3, check two mandatory conditions: (1) under <code>FULL_TRANSITIVE</code>, deleting the old field is only allowed if it had a default in <strong>every</strong> prior version (if v1 had no default, you cannot delete it in place); and (2) on a compacted topic, untouched v1 keys still lack <code>depositText</code>, so readers dropping the old field would lose those values — you must <strong>backfill (rewrite) every existing key</strong> in the new v2 format first, or migrate cleanly to a new <code>.v2</code> topic.
    <br><em>Follow-up "why":</em> "Why not just use <code>RecordNameStrategy</code> instead of <code>TopicRecordNameStrategy</code>?" → <code>RecordNameStrategy</code> shares one global subject across all topics, coupling independent topics' evolution lifecycles.
    <br><em>Common mistake:</em> Temporarily switching compatibility to <code>NONE</code> to push the breaking change "just this once" — permanently poisoning the compacted log for any future consumer replay.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Inspect 5-byte wire headers and Avro failure on larger volume:</strong> Run <code>RECORD_COUNT=5000 SCHEMA_ID=42 USE_WRONG_SCHEMA=1 node chay/kafka-5-3-schema/01-mo-phong-wire-format-json-avro-protobuf.mjs</code>. Verify that <code>schemaId=42</code> encodes as <code>00 00 00 00 2a</code> in hex, compare raw vs <code>gzip</code> ratios across 5,000 records, and read the exact exception thrown when decoding with a mismatched field order.</li>
    <li><strong>Test strict <code>FULL</code> compatibility:</strong> Run <code>MODE=FULL node chay/kafka-5-3-schema/02-mo-phong-schema-registry-tuong-thich.mjs</code>. Count how many of the 6 proposals pass under <code>FULL</code> (only proposals #1 and #3!) and trace why proposal #4 (deleting required <code>studentId</code>) passes <code>BACKWARD</code> yet fails <code>FULL</code>.</li>
    <li><strong>Double the rolling-deploy traffic and test multi-event registration:</strong> Run <code>TOTAL_EVENTS=60 STRATEGY=TopicRecordNameStrategy node chay/kafka-5-3-schema/03-mo-phong-rolling-upgrade-va-subject-strategy.mjs</code>. Confirm that wrong deploy order turns <code>20/60</code> mid-deploy events into deserialization failures while right order hits <code>60/60</code> with <code>0</code> errors, and <code>TopicRecordNameStrategy</code> registers all <code>3/3</code> LabFlow loan event schemas cleanly.</li>
    <li><strong>Author a v1 → v2 schema evolution on paper (or in a local <code>.avsc</code> / <code>.proto</code> file):</strong> Start from this LabFlow <code>EquipmentDamaged</code> v1 schema (namespace <code>com.labflow</code>): required fields <code>equipmentId</code> (<code>string</code>), <code>reportedBy</code> (<code>string</code>), <code>severity</code> (<code>string</code>), plus an optional field <code>note</code> with a default (Avro: <code>["null", "string"]</code>, <code>"default": null</code>; Protobuf proto3: <code>string note = 4;</code>). Evolve it to v2 under <code>FULL_TRANSITIVE</code> by adding an optional <code>repairEstimateVnd</code> field with a default (e.g. Avro <code>["null", "int"]</code>, <code>"default": null</code>; Protobuf <code>int32 repair_estimate_vnd = 5;</code>) and retiring <code>note</code> safely (valid under <code>FULL_TRANSITIVE</code> because v1 had a default — write both the Avro v2 schema and the Protobuf <code>reserved</code> lines), then check against the sample solution below.</li>
  </ol>
  <p><strong>Done when:</strong> Step 1 prints <code>00 00 00 00 2a</code> and <code>Avro string length invalid: -51</code>; Step 2 shows only proposals 1 and 3 passing <code>FULL=ĐẠT</code> while <code>BACKWARD_TRANSITIVE</code> blocks the 3-version trap; Step 3 prints <code>40/60</code> (wrong order) vs <code>60/60</code> (right order) and <code>ĐẠT=3/3</code>; Step 4 matches the sample solution below (<code>"null"</code> first in Avro union with <code>"default": null</code>, plus <code>reserved 4;</code> and <code>reserved "note";</code> in Protobuf); and you can explain without notes why <code>BACKWARD</code> requires upgrading consumers first.</p>
</div>

<h4>Sample solution for Step 4 (check after writing yours)</h4>
<pre><code class="language-json"><span class="tok-comment">// EquipmentDamaged-v2.avsc (FULL_TRANSITIVE: note removed because v1 had default null; repairEstimateVnd added with default null)</span>
{
  "type": "record",
  "name": "EquipmentDamaged",
  "namespace": "com.labflow",
  "fields": [
    { "name": "equipmentId", "type": "string" },
    { "name": "reportedBy", "type": "string" },
    { "name": "severity", "type": "string" },
    { "name": "repairEstimateVnd", "type": ["null", "int"], "default": null }
  ]
}</code></pre>

<pre><code class="language-text"><span class="tok-comment">// equipment_damaged.proto (v2 under FULL_TRANSITIVE: lock retired field 4 forever, assign fresh tag 5)</span>
syntax = "proto3";
package labflow.equipment.v1;

message EquipmentDamaged {
  reserved 4;
  reserved "note";

  string equipment_id = 1;
  string reported_by = 2;
  string severity = 3;
  int32 repair_estimate_vnd = 5;
}</code></pre>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Schema Registry</span><span class="v">A central HTTP service (backed by the compacted <code>_schemas</code> topic) that stores versioned schemas, assigns integer IDs, and enforces compatibility rules.</span></div>
  <div class="kv"><span class="k">Wire format (5-byte prefix)</span><span class="v">Confluent's framing prepended to every serialized Kafka record: 1 magic byte (<code>0x00</code>) + 4-byte big-endian Schema ID (plus message index array for Protobuf).</span></div>
  <div class="kv"><span class="k">Schema evolution</span><span class="v">Safely changing an event's fields over time without breaking existing producers, live consumers, or historical log replays.</span></div>
  <div class="kv"><span class="k">BACKWARD compatibility</span><span class="v">Default mode: new consumers (v2) can read data written by old producers (v1). Requires upgrading consumers before producers.</span></div>
  <div class="kv"><span class="k">FORWARD compatibility</span><span class="v">Old consumers (v1) can read data written by new producers (v2). Requires upgrading producers before consumers.</span></div>
  <div class="kv"><span class="k">FULL compatibility</span><span class="v">Both BACKWARD and FORWARD hold at once (only adding/removing optional fields with defaults), allowing rolling upgrades in any order.</span></div>
  <div class="kv"><span class="k">Transitive compatibility</span><span class="v"><code>BACKWARD_TRANSITIVE</code> / <code>FORWARD_TRANSITIVE</code> / <code>FULL_TRANSITIVE</code> — checks a new schema against ALL prior versions, not just the immediately preceding one.</span></div>
  <div class="kv"><span class="k">Subject Name Strategy</span><span class="v">Rule mapping a topic/record to a Registry subject: <code>TopicNameStrategy</code> (1 schema/topic), <code>RecordNameStrategy</code> (global), or <code>TopicRecordNameStrategy</code> (multi-event topic).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Kafka brokers store opaque <code>byte[]</code> and never inspect payloads — without an enforced schema contract, a silent field rename or type change breaks every downstream consumer group.</li>
  <li>Avro (positional, smallest) and Protobuf (field-number tags, great for polyglot/gRPC) shrink raw record size by ~2.5×–3× over JSON and still win after batch compression, while JSON Schema preserves text readability at the cost of repeating field names.</li>
  <li>Schema Registry stays off the broker hot path: producers prepend a 5-byte header (<code>0x00</code> + 4-byte ID) and both producers and consumers cache schema IDs in local RAM.</li>
  <li>Compatibility mode dictates rolling-upgrade order: <code>BACKWARD</code> (default) = Consumers first; <code>FORWARD</code> = Producers first; <code>FULL</code> = either order.</li>
  <li>For 7-day retention or compacted topics, prefer <code>BACKWARD_TRANSITIVE</code> or <code>FULL_TRANSITIVE</code> so a 3-version delete-then-readd change cannot poison historical replays; always set <code>auto.register.schemas=false</code> in production and check compatibility in CI.</li>
  <li>Next, in <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>, you will see how Kafka cleans up old logs with <code>retention.ms</code> and turns a topic (including Schema Registry's own <code>_schemas</code> topic!) into a key-value state table using log compaction.</li>
</ul>

<a class="link-card" href="https://docs.confluent.io/platform/current/schema-registry/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Confluent Schema Registry Documentation</span><span class="lc-sub">Official guide to the 5-byte wire format, compatibility modes (BACKWARD/FORWARD/FULL &amp; *_TRANSITIVE), REST API, and Subject Name Strategies.</span></span>
</a>
<a class="link-card" href="https://avro.apache.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Apache Avro Official Documentation</span><span class="lc-sub">Specification for Avro schemas, binary encoding (ZigZag varint), union defaults, aliases, and schema resolution rules.</span></span>
</a>
<a class="link-card" href="https://protobuf.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Protocol Buffers (Protobuf) Official Documentation</span><span class="lc-sub">Guide to proto3 syntax, wire types, field numbering, reserved tags, and safe schema evolution across languages.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Core reference for Kafka 4.x serializer/deserializer interfaces, record format, retention, and log compaction.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Configuring <code>ErrorHandlingDeserializer</code>, custom serializers, and Schema Registry properties in Spring Boot.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to process 1 trillion inter-service messages</span><span class="lc-sub">Real-world production architecture across 14 clusters and ~330 nodes, including enforcing one Protobuf message type per topic on Messagebus.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Thiết kế topic và sự kiện</span>
<h2>Schema là bản hợp đồng sống giữa producer và consumer — chọn JSON, Avro hay Protobuf và giữ chúng không vỡ bằng Schema Registry</h2>
<p class="lead">Ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a> bạn đã thiết kế các trường bên trong một bản ghi sự kiện, còn ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a> bạn đã tính số partition và đặt tên topic. Giờ ta chạm tới lỗi âm thầm hay đánh sập hệ microservices nhất ngoài production: <strong>broker Apache Kafka hoàn toàn KHÔNG hiểu nội dung sự kiện — trong mắt broker, mọi key và value chỉ là một mảng byte vô hồn (<code>byte[]</code>)</strong>. Nếu dịch vụ Mượn thiết bị (Loan) lẳng lặng đổi tên trường <code>depositVnd</code> thành <code>depositAmountVnd</code> hoặc đổi kiểu từ số nguyên sang chuỗi vào chiều thứ Sáu, broker vẫn vui vẻ ghi nối các byte đó xuống đĩa, còn năm nhóm consumer phía sau đồng loạt sập. Trong bài này, bạn sẽ so sánh JSON thuần, JSON Schema, Apache Avro và Protocol Buffers bằng số đo byte thật, bóc tách chuẩn khung dây 5 byte (wire format) của Schema Registry, chứng minh các chế độ tương thích <code>BACKWARD</code>, <code>FORWARD</code>, <code>FULL</code> cùng bẫy <code>*_TRANSITIVE</code> quyết định thứ tự nâng cấp cuốn chiếu ra sao, và chọn đúng Subject Name Strategy cho topic nhiều loại sự kiện.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">API &amp; System Design — Bài 4.2 (Chiến lược đánh phiên bản: URL, header, media type, theo ngày)</a> và <a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">Bài 2.2 (Kiểm dữ liệu vào ngay cửa bằng lược đồ)</a>: cách API HTTP đồng bộ phục vụ song song <code>/v1</code> và <code>/v2</code> trên một router dùng chung và kiểm tra payload ở cổng vào (xem thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-6-3-validate-schema">Node.js — Bài 6.3</a> và <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design — Bài 10.3</a>). Bài này <strong>không</strong> giảng lại việc đánh phiên bản HTTP — mà đi sâu vào đặc thù nhật ký lưu nhiều ngày của Kafka: <strong>Avro, Protobuf, JSON Schema, Schema Registry, luật tiến hoá tương thích xuôi/ngược/toàn phần, bẫy transitive và Subject Name Strategy</strong>.</p></div>

<h3>1. Vì sao Kafka chỉ thấy mảng byte — và so sánh JSON, JSON Schema, Avro, Protobuf</h3>
<p>Với một API REST đồng bộ, khi bạn đổi hình dạng response, request cũ biến mất ngay sau khi máy chủ trả lời xong. Trong Kafka, dữ liệu cũ <strong>nằm yên trên đĩa</strong> suốt 7 ngày (mặc định <code>log.retention.hours=168</code>) hoặc thậm chí giữ mãi trên compacted topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>). Một partition duy nhất thường xuyên chứa lẫn bản ghi v1 ở offset 0–500.000, bản ghi v2 ở offset 500.001–900.000 và bản ghi v3 ở đuôi — tất cả cùng lúc được đọc bởi nhiều consumer group độc lập do các đội khác nhau triển khai theo lịch khác nhau.</p>

<p>Hãy liên tưởng bốn cách đóng gói dữ liệu (serialization — tuần tự hoá) như bốn kiểu ghi chép vào cuốn sổ giao ca dùng chung ở kho thiết bị:</p>
<ul>
  <li><strong>JSON thuần (không schema / schemaless):</strong> Mỗi nhân viên tự viết tay đầy đủ cả tên nhãn trên từng dòng — <code>"loanId": "LOAN-10001", "equipmentId": "EQP-002", ...</code>. Người đọc bằng mắt thấy ngay, nhưng chẳng ai cản một bạn thực tập gõ nhầm <code>depositVnd</code> thành <code>deposit_vnd</code> hay ghi nhầm <code>"200000"</code> dạng chữ thay vì số.</li>
  <li><strong>JSON Schema (kèm Schema Registry):</strong> Vẫn viết chữ JSON đầy đủ tên trường, nhưng mỗi dòng trước khi ghi vào sổ phải khớp tuyệt đối với một biểu mẫu chuẩn đã đăng ký ở phòng lưu trữ trung tâm.</li>
  <li><strong>Apache Avro (nhị phân, theo thứ tự cột của schema):</strong> Mọi người thống nhất sẵn mẫu bảng đánh số cột (cột 1 luôn là <code>eventId</code>, cột 2 là <code>loanId</code>, cột 6 là mốc thời gian mã hoá ZigZag-varint). Trong sổ, nhân viên <strong>chỉ ghi đúng giá trị theo thứ tự cột — không ghi tên trường, không ghi nhãn số</strong>. Rất gọn trên đĩa và quét nhanh, nhưng nếu thiếu đúng mẫu bảng writer thì bộ giải mã có thể ném lỗi, hoặc tệ hơn là trả giá trị sai trong im lặng.</li>
  <li><strong>Protocol Buffers / Protobuf (nhị phân, gắn số hiệu trường — tag):</strong> Mỗi ô trên mẫu có một mã số cố định (<code>1 = eventId</code>, <code>2 = loanId</code>, <code>7 = depositVnd</code>). Khi ghi, nhân viên viết <code>mã số ô + giá trị</code> và bỏ qua luôn những ô đang để trống hoặc bằng 0. Nặng hơn Avro đôi chút vì thêm 1 byte mã số mỗi trường, rất mạnh cho hệ nhiều ngôn ngữ (Java, Go, Node.js, gRPC) và sinh code tĩnh chặt chẽ.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Byte 0 · Magic byte</span><span class="lz-v">Luôn là <code>0x00</code> trong chuẩn khung dây (wire format) của Confluent Schema Registry. Báo cho deserializer: "bản ghi này có gắn Schema ID, đừng đọc như văn bản thô."</span></div>
  <div class="lz-layer"><span class="lz-k">Byte 1–4 · Schema ID</span><span class="lz-v">Số nguyên không dấu 4 byte theo thứ tự big-endian (vd <code>00 00 00 07</code> = schema ID 7). Thay vì nhét cả bản schema 2 KB vào mỗi tin, producer chỉ tốn đúng 5 byte.</span></div>
  <div class="lz-layer"><span class="lz-k">Riêng Protobuf · Msg index</span><span class="lz-v">Một mảng số nguyên biến độ dài chỉ ra message nào trong tệp <code>.proto</code> đang được mã hoá (với message đầu tiên chỉ tốn 1 byte <code>0x00</code>). Avro và JSON Schema không có ngăn này.</span></div>
  <div class="lz-layer"><span class="lz-k">Phần còn lại · Payload</span><span class="lz-v">Văn bản JSON UTF-8 (với JSON Schema), chuỗi nhị phân theo thứ tự cột (với Avro), hoặc các cặp <code>(fieldNumber &lt;&lt; 3 | wireType) + value</code> (với Protobuf).</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>JSON thuần</th>
      <th>JSON Schema (+ Registry)</th>
      <th>Apache Avro (+ Registry)</th>
      <th>Protobuf (+ Registry)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Đọc trực tiếp bằng mắt</strong></td>
      <td>Cao (văn bản thuần)</td>
      <td>Cao (sau tiền tố 5 byte)</td>
      <td>Thấp (nhị phân; cần tra Registry)</td>
      <td>Thấp (nhị phân; cần công cụ soi tag)</td>
    </tr>
    <tr>
      <td><strong>Kích thước trên dây &amp; đĩa</strong></td>
      <td>Lớn nhất (lặp tên mọi trường)</td>
      <td>Lớn nhất (+5 byte đầu)</td>
      <td>Nhỏ nhất (không tên trường, không tag)</td>
      <td>Rất nhỏ (tag 1 byte, bỏ trường mặc định)</td>
    </tr>
    <tr>
      <td><strong>Ép tuân thủ hợp đồng</strong></td>
      <td>Không có ở cổng broker/producer</td>
      <td>Chặt qua Registry + bộ kiểm</td>
      <td>Rất chặt (cưỡng chế qua Registry; sai writer schema có thể ném lỗi, hoặc tệ hơn là trả giá trị sai trong im lặng)</td>
      <td>Rất chặt (kiểu cứng &amp; mã số trường)</td>
    </tr>
    <tr>
      <td><strong>Điểm neo tiến hoá schema</strong></td>
      <td>Tự phát (theo tên trường)</td>
      <td>Tên trường + default/tuỳ chọn</td>
      <td>Tên trường + <code>default</code> + <code>aliases</code></td>
      <td><strong>Mã số trường</strong> (cấm tái sử dụng số đã xoá)</td>
    </tr>
    <tr>
      <td><strong>Hệ sinh thái phù hợp nhất</strong></td>
      <td>Thử nghiệm nhanh, script nội bộ nhỏ</td>
      <td>Đội web/Node.js quen JSON/OpenAPI</td>
      <td>Kafka + Kafka Connect + kho dữ liệu lớn (Spark/Hive/Iceberg)</td>
      <td>Microservices đa ngôn ngữ (Java/Go/Node/gRPC)</td>
    </tr>
  </tbody>
</table>

<p>Có một chi tiết thực tế nhiều bài blog hay bỏ qua: trên Kafka thật, producer gom nhiều bản ghi thành lô rồi <strong>nén cả lô</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-2-4-idempotent-batch">Bài 2.4</a>, ví dụ <code>lz4</code> hay <code>zstd</code>). Khi nén, các tên trường JSON lặp đi lặp lại được thu gọn rất mạnh, nên khoảng cách thô <code>2,5×–3×</code> sẽ thu hẹp lại sau khi nén — tuy vậy định dạng nhị phân vẫn tiết kiệm thêm băng thông/đĩa đáng kể VÀ giảm hẳn tải CPU/RAM giải mã chuỗi văn bản UTF-8 trên từng bản ghi.</p>

<h4>Demo 1 (mô phỏng chạy thật): tiền tố 5 byte, so kích thước thô vs nén gzip trên 2.000 bản ghi LabFlow, và lỗi lệch schema Avro</h4>
<p>Chạy chương trình mô phỏng thuần Node.js dưới đây trên máy bạn (không cần broker Kafka) để nhìn tận mắt 5 byte tiền tố, so dung lượng thô, dung lượng nhân bản <code>RF=3</code>, dung lượng sau nén <code>gzip</code> trên 2.000 sự kiện <code>labflow.loan.events</code>, và xem điều gì xảy ra khi giải mã Avro bằng nhầm thứ tự trường:</p>

<pre><code class="language-bash">node chay/kafka-5-3-schema/01-mo-phong-wire-format-json-avro-protobuf.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-5-3-schema/01-mo-phong-wire-format-json-avro-protobuf.mjs</span>
function makeWireHeader(schemaId) {
  const hdr = Buffer.alloc(5);
  hdr[0] = 0x00; <span class="tok-comment">// Magic byte chuẩn wire format của Confluent</span>
  hdr.writeUInt32BE(schemaId, 1);
  return hdr;
}

<span class="tok-comment">// Mã hoá kiểu Avro theo vị trí: KHÔNG ghi tên trường, KHÔNG ghi tag — chỉ ghi giá trị đúng thứ tự schema</span>
function encodeAvroStyle(rec, schemaId) {
  return Buffer.concat([
    makeWireHeader(schemaId),
    encodeStrAvro(rec.eventId), encodeStrAvro(rec.loanId),
    encodeStrAvro(rec.equipmentId), encodeStrAvro(rec.studentId),
    encodeStrAvro(rec.labRoom), encodeVarint(encodeZigZag(rec.checkedOutAtMs)),
    encodeVarint(encodeZigZag(rec.depositVnd)), encodeStrAvro(rec.note),
  ]);
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mã hoá mô phỏng chuẩn dây Confluent, không phải thư viện avsc/protobufjs.

=== PHẦN A: SO SÁNH KÍCH THƯỚC DÂY (2000 bản ghi labflow.loan.events, schemaId=7) ===
Tiền tố 5 byte bản ghi đầu (Avro): 00 00 00 00 07 (magic=0x00, schemaId=7)
Tiền tố 6 byte bản ghi đầu (Protobuf): 00 00 00 00 07 00 (magic=0x00, schemaId=7, msgIdx=0x00)
  JSON thuần (không schema)    | TB=174.3 B/rec | raw= 348700 B | RF=3:  1046100 B | gzip= 29937 B
  JSON Schema (+5B header)     | TB=179.3 B/rec | raw= 358700 B | RF=3:  1076100 B | gzip= 30124 B
  Avro-style (+5B header)      | TB= 63.1 B/rec | raw= 126200 B | RF=3:   378600 B | gzip= 22153 B
  Protobuf-style (+6B hdr)     | TB= 70.0 B/rec | raw= 140000 B | RF=3:   420000 B | gzip= 23095 B
Tỉ lệ JSON thuần / Avro-style: raw=2.76x | sau nén gzip=1.35x

=== PHẦN B: GIẢI MÃ ĐÚNG SCHEMA vs LỆCH SCHEMA (AVRO-STYLE) ===
Giải mã đúng schemaId=7: khớp=2000/2000, lỗi=0
Giải mã LỆCH thứ tự schema (20 bản ghi mẫu): ngoại lệ=20, đọc ra dữ liệu rác=0 (chế độ USE_WRONG_SCHEMA=0)</div>

<p>Hãy đọc kỹ bảng số đo trên. Khi chưa nén, JSON thuần tốn <code>174,3 B/bản ghi</code> so với <code>63,1 B/bản ghi</code> của Avro-style (nặng hơn <code>2,76×</code>; nhân bản <code>RF=3</code> trên cụm là <code>1.046.100 B</code> so với <code>378.600 B</code>). Sau khi nén <code>gzip</code>, khoảng cách rút xuống còn <code>1,35×</code> (<code>29.937 B</code> so với <code>22.153 B</code>) vì thuật toán nén gộp các tên trường JSON lặp lại — nhưng định dạng nhị phân vẫn tiết kiệm thêm 26% dung lượng sau nén và khỏi tốn CPU phân tích tên khoá chuỗi. Nhìn sang Phần B: cả <code>20/20</code> bản ghi mẫu ném ngoại lệ ở đây chỉ vì demo cố ý tạo ra lệch kiểu (đọc số nguyên varint tại vị trí chuỗi). Trong Avro thật, giải mã nhầm writer schema <strong>có thể ném lỗi, hoặc tệ hơn là trả giá trị sai trong im lặng</strong> mà không hề báo ngoại lệ (ví dụ đảo nhầm hai trường cùng kiểu <code>string</code> đứng cạnh nhau như <code>loanId</code> và <code>equipmentId</code> thì Avro vẫn đọc trơn tru nhưng gán chéo toàn bộ dữ liệu!). Vì vậy mỗi bản ghi bắt buộc gắn đúng <code>schemaId</code> của writer.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Cứ bắn JSON thuần cho nhanh, sau này thêm schema cũng được."</strong> Một khi ba dịch vụ phía sau và kho dữ liệu đã đọc JSON không schema từ topic production, mỗi đội sẽ tự ngầm giả định về các trường không có tài liệu (<code>"200000"</code> hay <code>200000</code>, <code>null</code> hay bỏ trống khoá). Lúc muốn lắp Schema Registry lên topic đang chạy, bạn buộc phải mở topic mới và di trú toàn bộ producer lẫn consumer. Ngay cả khi đội nhỏ chọn JSON cho dễ đọc, hãy đăng ký JSON Schema (hoặc dùng Avro/Protobuf từ đầu) trước khi đội consumer thứ hai nối vào.</p></div>

<h3>2. Schema Registry hoạt động ra sao: bộ nhớ đệm, Subject Name Strategy và đường đi một bản ghi</h3>
<p>Nhiều người mới học tưởng Schema Registry là một trạm trung gian đứng chắn trước broker, mọi tin nhắn đều phải đi xuyên qua nó nên sợ chậm. Thực tế <strong>KHÔNG phải vậy</strong>. Hãy liên tưởng Schema Registry giống <strong>phòng công chứng bản vẽ của nhà máy</strong>: nhân viên kho (broker Kafka) không bao giờ mở thùng hàng và không bao giờ gọi điện lên phòng công chứng. Trước khi xuất lô đầu tiên của mẫu mới, producer lên phòng công chứng một lần, lấy số bản vẽ <code>#7</code>, nhớ vào bộ nhớ đệm (cache) trong RAM, rồi đóng dấu <code>00 00 00 00 07</code> lên một triệu thùng hàng tiếp theo. Trạm nhận hàng (consumer) thấy dấu <code>#7</code> thì gọi phòng công chứng <em>đúng một lần</em> để tải bản vẽ #7, lưu vào RAM, rồi giải mã một triệu thùng tiếp theo mà không cần gọi mạng thêm lần nào.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Producer</span><span class="lz-t">Tra cache lấy Schema ID</span><span class="lz-d">Serializer kiểm tra cache cục bộ theo subject. Nếu chưa có, nó gọi HTTP tới Schema Registry để lấy (hoặc đăng ký ở môi trường dev) số nguyên <code>schemaId</code> và kiểm tương thích.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Tuần tự hoá</span><span class="lz-t">Gắn tiền tố 5 byte</span><span class="lz-d">Producer ghép <code>0x00</code> + 4 byte <code>schemaId</code> + payload đã mã hoá thành <code>byte[]</code> rồi gửi lên broker Kafka như bình thường.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Broker Kafka</span><span class="lz-t">Lưu mảng byte vô hồn</span><span class="lz-d">Broker không phân tích nội dung và không gọi Schema Registry trên đường ghi nóng. Nó chỉ ghi nối byte vào segment và nhân bản sang ISR.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Consumer</span><span class="lz-t">Tách ID &amp; tải một lần</span><span class="lz-d">Deserializer đọc byte 1–4 để lấy <code>schemaId</code>. Lần đầu thấy ID này, nó gọi <code>GET /schemas/ids/{id}</code> lên Schema Registry rồi lưu writer schema vào RAM.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · Đối chiếu</span><span class="lz-t">Giải mã writer → reader</span><span class="lz-d">Dựa trên cả writer schema (tải từ Registry) và reader schema cục bộ của consumer, deserializer khớp trường, điền giá trị mặc định và trả về đối tượng đúng kiểu.</span></div>
</div>

<p>Schema Registry tự lưu danh sách schema ở đâu để không quên khi khởi động lại? Ngay trong chính cụm Kafka! Confluent Schema Registry là dịch vụ HTTP không trạng thái (stateless) lưu toàn bộ lịch sử schema vào một <strong>compacted topic nội bộ</strong> tên <code>_schemas</code> (thường <code>1</code> partition, <code>replication.factor=3</code>; bạn sẽ học kỹ compacted topic ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>). Nhờ client cache schema trong RAM, nếu Schema Registry khởi động lại mất 30 giây, các producer/consumer đang chạy với những <code>schemaId</code> quen thuộc vẫn chạy <strong>không gián đoạn</strong> — chỉ việc đăng ký schema hoàn toàn mới hoặc consumer mới khởi động (cache rỗng) gặp ID lạ mới bị ảnh hưởng tạm thời.</p>

<h4>Subject Name Strategy (chiến lược đặt tên chủ thể): ánh xạ topic sang không gian schema</h4>
<p>Schema Registry gom các phiên bản của một hợp đồng vào một không gian gọi là <strong>subject</strong> (chủ thể đăng ký schema), và áp luật tương thích <em>trong phạm vi từng subject</em>. Cách serializer tự sinh tên subject gọi là <strong>Subject Name Strategy</strong> — quyết định này nối thẳng với <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a> (gom nhiều loại sự kiện của cùng thực thể vào một topic) và <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a> (đặt tên topic):</p>

<table>
  <thead>
    <tr>
      <th>Chiến lược</th>
      <th>Cú pháp tên subject</th>
      <th>Khi nào nên dùng</th>
      <th>Đánh đổi / Điểm cần chú ý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>TopicNameStrategy</code> <em>(mặc định)</em></td>
      <td><code>&lt;topic&gt;-key</code> và <code>&lt;topic&gt;-value</code> (vd <code>labflow.loan.events-value</code>)</td>
      <td><strong>Mỗi topic đúng một kiểu schema</strong> (giống cụm Messagebus của Cloudflare ép 1 kiểu Protobuf mỗi topic), hoặc dùng một schema bao ngoài (union/oneof).</td>
      <td>Nếu cố đăng ký trực tiếp hai loại sự kiện khác nhau (<code>LoanCheckedOut</code> và <code>LoanReturned</code>) lên cùng một topic, chúng đụng nhau trong cùng subject và bị chặn tương thích!</td>
    </tr>
    <tr>
      <td><code>RecordNameStrategy</code></td>
      <td><code>&lt;tên.đầy.đủ.RecordName&gt;</code> (vd <code>com.labflow.LoanCheckedOut</code>)</td>
      <td>Nhiều loại sự kiện chung một topic VÀ cùng một kiểu record dùng lại trên nhiều topic khác nhau.</td>
      <td>Subject mang tính <strong>toàn cục xuyên topic</strong>: sửa <code>com.labflow.LoanCheckedOut</code> ảnh hưởng mọi topic dùng tên đó; khó tra nhanh "topic X đang chứa những schema nào?"</td>
    </tr>
    <tr>
      <td><code>TopicRecordNameStrategy</code></td>
      <td><code>&lt;topic&gt;-&lt;RecordName&gt;</code> (vd <code>labflow.loan.events-com.labflow.LoanCheckedOut</code>)</td>
      <td><strong>Topic theo thực thể chứa nhiều loại sự kiện</strong> (như <code>labflow.loan.events</code> của LabFlow có <code>LoanCheckedOut</code>, <code>LoanReturned</code>, <code>LoanOverdue</code>) mà vẫn cô lập theo từng topic.</td>
      <td>Consumer phải phân nhánh xử lý theo kiểu bản ghi; một số sink connector của Kafka Connect kỳ vọng mỗi topic chỉ có một schema duy nhất (<code>TopicNameStrategy</code>).</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Để mặc định <code>auto.register.schemas=true</code> trên production.</strong> Nhiều serializer của Schema Registry mặc định tự động đăng ký bất kỳ schema nào producer gửi lên nếu chưa tồn tại. Ở máy dev thì tiện; nhưng trên production, chỉ cần một lập trình viên sửa nhầm DTO hoặc chạy nhầm script staging trỏ vào cụm thật là Registry tự sinh ra phiên bản schema rác ngay trên subject sống! Trên production hãy luôn đặt <code>auto.register.schemas=false</code> kết hợp <code>use.latest.version=true</code> (hoặc ghim phiên bản tường minh), và chỉ cho phép đường ống CI/CD đăng ký schema sau khi PR đã được review.</p></div>

<h3>3. Tiến hoá schema và các chế độ tương thích: BACKWARD, FORWARD, FULL, NONE và bản *_TRANSITIVE</h3>
<p>Thực tế dự án đổi yêu cầu mỗi sprint. LabFlow ra mắt với <code>LoanCheckedOut</code> v1, tháng sau trường mở thêm cơ sở nên cần thêm trường <code>campusCode</code>, vài tháng nữa bỏ bớt trường <code>note</code> cũ. Việc thay đổi cấu trúc sự kiện theo thời gian mà không đánh sập producer hay consumer đang chạy gọi là <strong>schema evolution</strong> (tiến hoá schema). Schema Registry tự động gác cổng việc này bằng các <strong>compatibility modes</strong> (chế độ tương thích), với mặc định là <strong><code>BACKWARD</code></strong>.</p>

<p>Để không bao giờ nhầm chiều xuôi/ngược khi đi phỏng vấn, hãy neo đúng một câu hỏi: <strong>"Ai đang đọc dữ liệu của ai?"</strong></p>
<ul>
  <li><strong><code>BACKWARD</code> (tương thích ngược — mặc định):</strong> <strong>Consumer MỚI</strong> (bản đọc v2) đọc được <strong>dữ liệu CŨ</strong> (do producer v1 ghi). Vì sao đây là mặc định? Vì Kafka là nhật ký cho phép phát lại từ offset 0 hoặc gắn thêm một consumer group phân tích hoàn toàn mới hôm nay để đọc lại 7 ngày dữ liệu cũ đang nằm trên đĩa.</li>
  <li><strong><code>FORWARD</code> (tương thích xuôi):</strong> <strong>Consumer CŨ</strong> (bản đọc v1) đọc được <strong>dữ liệu MỚI</strong> (do producer v2 ghi) mà không sập. Hữu ích khi có nhiều đội consumer nâng cấp chậm hơn producer.</li>
  <li><strong><code>FULL</code> (tương thích toàn phần):</strong> Thoả mãn đồng thời cả <code>BACKWARD</code> <strong>lẫn</strong> <code>FORWARD</code> — consumer mới đọc được dữ liệu cũ VÀ consumer cũ đọc được dữ liệu mới. Bạn được phép triển khai producer hay consumer trước theo <strong>bất kỳ thứ tự nào</strong>, và lùi bản (rollback) an toàn.</li>
  <li><strong><code>NONE</code>:</strong> Registry tắt hoàn toàn kiểm tra tương thích (chỉ còn là kho lưu trữ — rất nguy hiểm trên topic production dùng chung).</li>
  <li><strong><code>*_TRANSITIVE</code> (<code>BACKWARD_TRANSITIVE</code>, <code>FORWARD_TRANSITIVE</code>, <code>FULL_TRANSITIVE</code>):</strong> Chế độ <code>BACKWARD</code> thường chỉ so bản mới <code>vN</code> với đúng bản ngay trước <code>v(N-1)</code>! Bản <code>*_TRANSITIVE</code> (bắc cầu) so bản mới <code>vN</code> với <strong>TOÀN BỘ mọi phiên bản lịch sử <code>v1..v(N-1)</code></strong>. Nếu topic lưu 7 ngày hoặc bật compaction, các bản ghi v1 cũ vẫn còn trên đĩa — chế độ không bắc cầu có thể để lọt một quả bom nổ chậm!</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Chế độ tương thích</th>
      <th>Quy tắc ("Ai đọc dữ liệu ai?")</th>
      <th>Thay đổi an toàn được phép</th>
      <th>Thứ tự nâng cấp BẮT BUỘC</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>BACKWARD</code> <em>(mặc định)</em></td>
      <td>Consumer mới đọc dữ liệu cũ (so với <code>v(N-1)</code>)</td>
      <td>Thêm trường tuỳ chọn <strong>có default</strong>; xoá bất kỳ trường nào</td>
      <td><strong>Nâng Consumer TRƯỚC</strong>, Producer sau</td>
    </tr>
    <tr>
      <td><code>BACKWARD_TRANSITIVE</code></td>
      <td>Consumer mới đọc được MỌI bản cũ (<code>v1..v(N-1)</code>)</td>
      <td>Như <code>BACKWARD</code>, kiểm xuyên suốt toàn bộ lịch sử phiên bản</td>
      <td><strong>Nâng Consumer TRƯỚC</strong>, Producer sau</td>
    </tr>
    <tr>
      <td><code>FORWARD</code></td>
      <td>Consumer cũ đọc dữ liệu mới (so với <code>v(N-1)</code>)</td>
      <td>Thêm bất kỳ trường nào (kể cả bắt buộc); xoá trường tuỳ chọn <strong>có default</strong></td>
      <td><strong>Nâng Producer TRƯỚC</strong>, Consumer sau</td>
    </tr>
    <tr>
      <td><code>FORWARD_TRANSITIVE</code></td>
      <td>MỌI consumer cũ (<code>v1..v(N-1)</code>) đọc được dữ liệu mới</td>
      <td>Như <code>FORWARD</code>, kiểm xuyên suốt toàn bộ lịch sử phiên bản</td>
      <td><strong>Nâng Producer TRƯỚC</strong>, Consumer sau</td>
    </tr>
    <tr>
      <td><code>FULL</code> / <code>FULL_TRANSITIVE</code></td>
      <td>Thoả mãn cả hai chiều</td>
      <td><strong>Chỉ được</strong> thêm trường tuỳ chọn có default, hoặc xoá trường tuỳ chọn vốn đã có default</td>
      <td><strong>Thứ tự nào cũng được</strong> (an toàn cho nhiều đội &amp; rollback)</td>
    </tr>
    <tr>
      <td><code>NONE</code></td>
      <td>Không kiểm tra</td>
      <td>Mọi thay đổi (rủi ro sập consumer ngay lập tức)</td>
      <td>Chỉ khi dừng toàn bộ hoặc mở topic mới</td>
    </tr>
  </tbody>
</table>

<h4>Tiến hoá an toàn trông ra sao trong tệp Avro (.avsc) và Protobuf (.proto) thật?</h4>
<p>So sánh bản <strong>v1</strong> và <strong>v2</strong> của <code>LoanCheckedOut</code> trong Avro và Protobuf theo chuẩn tương thích <code>FULL</code> — thêm trường tuỳ chọn <code>campusCode</code> có giá trị mặc định và cho nghỉ hưu an toàn trường tuỳ chọn cũ <code>legacy_room_floor</code>:</p>

<pre><code class="language-json"><span class="tok-comment">// Avro v1 (LoanCheckedOut-v1.avsc) — chú ý namespace "com.labflow" và default trên legacy_room_floor</span>
{
  "type": "record",
  "name": "LoanCheckedOut",
  "namespace": "com.labflow",
  "fields": [
    { "name": "loanId", "type": "string" },
    { "name": "equipmentId", "type": "string" },
    { "name": "studentId", "type": "string" },
    { "name": "depositVnd", "type": "int" },
    { "name": "legacy_room_floor", "type": ["null", "int"], "default": null },
    { "name": "note", "type": ["null", "string"], "default": null }
  ]
}</code></pre>

<pre><code class="language-json"><span class="tok-comment">// Avro v2 (LoanCheckedOut-v2.avsc) — bỏ legacy_room_floor (hợp lệ dưới FULL vì v1 có default) và thêm campusCode có default</span>
{
  "type": "record",
  "name": "LoanCheckedOut",
  "namespace": "com.labflow",
  "fields": [
    { "name": "loanId", "type": "string" },
    { "name": "equipmentId", "type": "string" },
    { "name": "studentId", "type": "string" },
    { "name": "depositVnd", "type": "int" },
    { "name": "campusCode", "type": "string", "default": "HN" },
    { "name": "note", "type": ["null", "string"], "default": null }
  ]
}</code></pre>

<pre><code class="language-text"><span class="tok-comment">// Protocol Buffers (proto3) — bản v1 có "int32 legacy_room_floor = 5;"; bản v2 bỏ trường 5 và khoá bằng reserved!</span>
syntax = "proto3";
package labflow.loan.v1;

message LoanCheckedOut {
  reserved 5;                      // TUYỆT ĐỐI KHÔNG tái sử dụng mã số 5 đã xoá!
  reserved "legacy_room_floor";

  string loan_id = 1;
  string equipment_id = 2;
  string student_id = 3;
  int32 deposit_vnd = 4;
  string campus_code = 6;          // Trường tuỳ chọn mới lấy một mã số mới tinh
  string note = 7;
}</code></pre>

<p>Hãy để ý ba điểm sắc bén trong các đoạn định nghĩa trên: (1) Tên đầy đủ của record Avro là <code>com.labflow.LoanCheckedOut</code> (<code>namespace</code> + <code>name</code>), đúng chuỗi mà <code>TopicRecordNameStrategy</code> ghép sau tên topic. (2) Trong Avro, việc bỏ <code>legacy_room_floor</code> ở v2 chỉ đạt <code>FULL</code> vì v1 đã khai báo sẵn <code>"default": null</code> (nên consumer v1 đọc dữ liệu v2 vẫn điền được <code>null</code>); và với mọi trường cho phép <code>null</code> có <code>"default": null</code>, <strong><code>"null"</code> BẮT BUỘC đứng đầu mảng union</strong> — viết đảo ngược <code>["string", "null"]</code> kèm <code>"default": null</code> sẽ bị đặc tả Avro từ chối! (3) Trong Protobuf, tên trường không hề đi trên dây — chỉ mã số trường (<code>1</code>, <code>2</code>, <code>3</code>, <code>4</code>, <code>6</code>, <code>7</code>; trường mang giá trị mặc định thì không gửi) được gửi đi. Nếu bạn xoá trường số <code>5</code> (<code>int32 legacy_room_floor</code>) rồi sáu tháng sau gán lại số <code>5</code> cho <code>string campus_code</code>, các bản ghi cũ trên đĩa gắn thẻ số <code>5</code> dạng số nguyên sẽ làm vỡ mọi trình đọc! Luôn khoá mã số đã bỏ bằng từ khoá <code>reserved 5;</code> để trình biên dịch cấm tái sử dụng vĩnh viễn.</p>

<h4>Demo 2 (mô phỏng chạy thật): 6 đề xuất tiến hoá trên 4 chế độ + bẫy 3 phiên bản <code>BACKWARD</code> vs <code>BACKWARD_TRANSITIVE</code></h4>
<p>Chạy mô phỏng sau để kiểm chứng cả 6 thay đổi kinh điển và tận mắt thấy một cú sửa 3 phiên bản lọt qua <code>BACKWARD</code> thường nhưng bị <code>BACKWARD_TRANSITIVE</code> chặn đứng:</p>

<pre><code class="language-bash">node chay/kafka-5-3-schema/02-mo-phong-schema-registry-tuong-thich.mjs</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng bộ kiểm tương thích Schema Registry trên subject labflow.loan.events-value.

=== PHẦN A: MA TRẬN TƯƠNG THÍCH CHO 6 ĐỀ XUẤT TIẾN HOÁ TỪ v1 (chế độ: BACKWARD, FORWARD, FULL, NONE) ===
1. Thêm trường mới CÓ default (campusCode="HN")
  -&gt; BACKWARD=ĐẠT | FORWARD=ĐẠT | FULL=ĐẠT | NONE=ĐẠT
2. Thêm trường bắt buộc KHÔNG default (semester)
  -&gt; BACKWARD=CHẶN | FORWARD=ĐẠT | FULL=CHẶN | NONE=ĐẠT
3. Xoá trường tuỳ chọn CÓ default (note)
  -&gt; BACKWARD=ĐẠT | FORWARD=ĐẠT | FULL=ĐẠT | NONE=ĐẠT
4. Xoá trường bắt buộc KHÔNG default (studentId)
  -&gt; BACKWARD=ĐẠT | FORWARD=CHẶN | FULL=CHẶN | NONE=ĐẠT
5. Đổi tên depositVnd -&gt; depositAmountVnd (không alias)
  -&gt; BACKWARD=CHẶN | FORWARD=CHẶN | FULL=CHẶN | NONE=ĐẠT
6. Đổi kiểu depositVnd: int -&gt; string
  -&gt; BACKWARD=CHẶN | FORWARD=CHẶN | FULL=CHẶN | NONE=ĐẠT

=== PHẦN B: BẪY 3 PHIÊN BẢN — BACKWARD vs BACKWARD_TRANSITIVE ===
Đăng ký v1 -&gt; v2 (xoá priority:int):             BACKWARD=ĐẠT
Đăng ký v2 -&gt; v3 (thêm priority:string="NORMAL"):
  - Chế độ BACKWARD (chỉ so v3 với v2):           ĐẠT (LỌT BẪY!) — ĐẠT
  - Chế độ BACKWARD_TRANSITIVE (so v3 với v1,v2): CHẶN AN TOÀN — đọc dữ liệu v1 thất bại (lệch kiểu trường 'priority': writer=int, reader=string)
Hệ quả nếu dùng BACKWARD thường: consumer v3 chạy replay đọc lại bản ghi v1 trên đĩa 7 ngày -&gt; NỔ LỖI LỆCH KIỂU!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng mặc định <code>BACKWARD</code> đã bảo vệ hết cả nhật ký 7 ngày hay compacted topic.</strong> Nhìn Phần B phía trên: xoá <code>priority: int</code> ở v2 lọt qua <code>BACKWARD</code>, rồi thêm lại <code>priority: string = "NORMAL"</code> ở v3 cũng lọt qua <code>BACKWARD</code> vì Registry chỉ so v3 với đúng v2! Ngay lúc consumer v3 chạy phát lại từ offset 0 và đụng bản ghi v1 nằm trên đĩa từ 4 ngày trước mang <code>priority: 1</code> (kiểu số nguyên), bộ giải mã nổ lỗi ngay lập tức. Với topic lưu nhiều ngày hoặc compacted topic, hãy đặt <code>BACKWARD_TRANSITIVE</code> hoặc <code>FULL_TRANSITIVE</code> thay cho <code>BACKWARD</code> thường.</p></div>

<h3>4. Hỏng thế nào nếu nâng cấp sai thứ tự hoặc chọn sai Subject Strategy — và mã thật trên Kafka 4.x</h3>
<p>Ngay cả khi Schema Registry đã duyệt bản v2 theo chế độ <code>BACKWARD</code>, bạn vẫn có thể làm sập production vào ngày deploy nếu nâng cấp dịch vụ sai thứ tự. Trong quá trình nâng cấp cuốn chiếu (rolling upgrade), bản cũ và bản mới luôn chạy song song vài phút (hoặc vài giờ giữa các đội). Dưới chế độ <code>BACKWARD</code>, consumer mới hiểu được dữ liệu cũ, nhưng <strong>consumer cũ CHƯA CHẮC hiểu được dữ liệu mới</strong> (ví dụ v2 vừa xoá trường bắt buộc <code>roomFloor</code> mà consumer v1 vẫn đòi phải có).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dưới chế độ BACKWARD / BACKWARD_TRANSITIVE</div><div class="lz-nsub"><strong>Nâng TOÀN BỘ Consumer lên v2 TRƯỚC</strong> (consumer v2 đọc ngon dữ liệu v1). Chỉ sau khi không còn một bản consumer v1 nào chạy, mới deploy Producer v2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dưới chế độ FORWARD / FORWARD_TRANSITIVE</div><div class="lz-nsub"><strong>Nâng TOÀN BỘ Producer lên v2 TRƯỚC</strong> (consumer v1 đọc ngon dữ liệu v2). Chờ dữ liệu v1 cũ hết hạn (hoặc consumer xử lý được cả hai) rồi mới nâng Consumer lên v2.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dưới chế độ FULL / FULL_TRANSITIVE</div><div class="lz-nsub"><strong>Deploy Producer hay Consumer trước đều ĐƯỢC</strong> — và nếu có lỗi buộc phải lùi về v1 (rollback), không bên nào vỡ. Đó là lý do nhiều công ty có nhiều đội chọn chuẩn <code>FULL_TRANSITIVE</code>.</div></div></div>
</div>

<h4>Demo 3 (mô phỏng chạy thật): nâng cấp cuốn chiếu đúng vs sai thứ tự + <code>TopicNameStrategy</code> vs <code>TopicRecordNameStrategy</code></h4>
<p>Chạy mô phỏng dưới đây để đếm chính xác số bản ghi vỡ khi đảo thứ tự deploy dưới <code>BACKWARD</code> và <code>FORWARD</code>, đồng thời xem chuyện gì xảy ra khi LabFlow đăng ký ba loại sự kiện lên cùng topic <code>labflow.loan.events</code>:</p>

<pre><code class="language-bash">node chay/kafka-5-3-schema/03-mo-phong-rolling-upgrade-va-subject-strategy.mjs</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng nâng cấp cuốn chiếu 3 pha và đăng ký Subject Name Strategy.

=== PHẦN A: THỨ TỰ NÂNG CẤP CUỐN CHIẾU (3 PHA: TRƯỚC -&gt; GIỮA DEPLOY -&gt; SAU) ===
1. BACKWARD — SAI thứ tự (nâng Producer v2 TRƯỚC, Consumer còn v1 ở pha giữa):
  Kết quả: thành công=20/30 | lỗi giải mã (DLQ/kẹt)=10 | lỗi đầu: Missing required field 'roomFloor' in schemaId=2
2. BACKWARD — ĐÚNG thứ tự (nâng Consumer v2 TRƯỚC, rồi mới nâng Producer v2):
  Kết quả: thành công=30/30 | lỗi giải mã (DLQ/kẹt)=0 
3. FORWARD — SAI thứ tự (nâng Consumer v2 TRƯỚC, Producer còn v1 ở pha giữa):
  Kết quả: thành công=20/30 | lỗi giải mã (DLQ/kẹt)=10 | lỗi đầu: Missing required field 'semester' (no default) in schemaId=1
4. FORWARD — ĐÚNG thứ tự (nâng Producer v2 TRƯỚC, rồi mới nâng Consumer v2):
  Kết quả: thành công=30/30 | lỗi giải mã (DLQ/kẹt)=0 

=== PHẦN B: SUBJECT NAME STRATEGY CHO TOPIC NHIỀU LOẠI SỰ KIỆN (labflow.loan.events) ===
Chiến lược: TopicNameStrategy
  [ĐẠT]  subject=labflow.loan.events-value (v1)
  [CHẶN] subject=labflow.loan.events-value — xung đột BACKWARD với com.labflow.LoanCheckedOut (thiếu: returnedAtMs, condition)
  [CHẶN] subject=labflow.loan.events-value — xung đột BACKWARD với com.labflow.LoanCheckedOut (thiếu: overdueMinutes, fineVnd)
  Tổng kết TopicNameStrategy: ĐẠT=1/3, CHẶN=2/3
Chiến lược: TopicRecordNameStrategy
  [ĐẠT]  subject=labflow.loan.events-com.labflow.LoanCheckedOut (v1)
  [ĐẠT]  subject=labflow.loan.events-com.labflow.LoanReturned (v1)
  [ĐẠT]  subject=labflow.loan.events-com.labflow.LoanOverdue (v1)
  Tổng kết TopicRecordNameStrategy: ĐẠT=3/3, CHẶN=0/3</div>

<h4>Lệnh REST API của Schema Registry và mã cấu hình thật cho Spring Kafka (Java) &amp; Node.js</h4>
<p><em>(Các lệnh và đoạn mã dưới đây không chạy trong bài — cần cụm Apache Kafka 4.x dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a> kèm một dịch vụ Confluent Schema Registry chạy ở cổng <code>8081</code> trên máy bạn; hành vi tương đương đã chạy ở Demo 1–3 phía trên.)</em></p>

<p>REST API của Schema Registry đòi phần định nghĩa schema phải được bọc dưới dạng <strong>chuỗi JSON đã escape</strong> bên trong tệp <code>payload-v2.json</code> (trong CI bạn tạo tự động bằng lệnh <code>jq -Rs '{schemaType:"AVRO", schema:.}' LoanCheckedOut-v2.avsc &gt; payload-v2.json</code>):</p>

<pre><code class="language-json"><span class="tok-comment">// payload-v2.json — nội dung gửi lên qua --data @payload-v2.json</span>
{
  "schemaType": "AVRO",
  "schema": "{&#92;"type&#92;":&#92;"record&#92;",&#92;"name&#92;":&#92;"LoanCheckedOut&#92;",&#92;"namespace&#92;":&#92;"com.labflow&#92;",&#92;"fields&#92;":[{&#92;"name&#92;":&#92;"loanId&#92;",&#92;"type&#92;":&#92;"string&#92;"},{&#92;"name&#92;":&#92;"equipmentId&#92;",&#92;"type&#92;":&#92;"string&#92;"},{&#92;"name&#92;":&#92;"studentId&#92;",&#92;"type&#92;":&#92;"string&#92;"},{&#92;"name&#92;":&#92;"depositVnd&#92;",&#92;"type&#92;":&#92;"int&#92;"},{&#92;"name&#92;":&#92;"campusCode&#92;",&#92;"type&#92;":&#92;"string&#92;",&#92;"default&#92;":&#92;"HN&#92;"},{&#92;"name&#92;":&#92;"note&#92;",&#92;"type&#92;":[&#92;"null&#92;",&#92;"string&#92;"],&#92;"default&#92;":null}]}"
}</code></pre>

<pre><code class="language-bash"><span class="tok-comment"># 1. Đổi chế độ tương thích của subject sang BACKWARD_TRANSITIVE (khớp TopicRecordNameStrategy ở dưới!)</span>
curl -X PUT -H "Content-Type: application/vnd.schemaregistry.v1+json" --data '{"compatibility":"BACKWARD_TRANSITIVE"}' http://localhost:8081/config/labflow.loan.events-com.labflow.LoanCheckedOut

<span class="tok-comment"># 2. Chạy kiểm thử tương thích trong CI TRƯỚC KHI merge PR — dùng /versions (KHÔNG dùng /versions/latest!)</span>
curl -X POST -H "Content-Type: application/vnd.schemaregistry.v1+json" --data @payload-v2.json http://localhost:8081/compatibility/subjects/labflow.loan.events-com.labflow.LoanCheckedOut/versions

<span class="tok-comment"># 3. Đăng ký bản schema đã duyệt từ CI (trả về {"id": 7})</span>
curl -X POST -H "Content-Type: application/vnd.schemaregistry.v1+json" --data @payload-v2.json http://localhost:8081/subjects/labflow.loan.events-com.labflow.LoanCheckedOut/versions</code></pre>

<p>Hãy chú ý hai điểm sống còn trong ba lệnh <code>curl</code> trên: (1) Cả ba đều trỏ tới subject <code>labflow.loan.events-com.labflow.LoanCheckedOut</code> cho khớp với <code>TopicRecordNameStrategy</code> trong YAML Spring và mã Node.js bên dưới — đặt <code>BACKWARD_TRANSITIVE</code> lên <code>labflow.loan.events-value</code> sẽ không bảo vệ được gì vì producer không ghi vào subject đó! (2) Lệnh số 2 gọi <code>POST /compatibility/subjects/{subject}/versions</code> (<strong>không có</strong> <code>/latest</code>), giúp Registry kiểm theo đúng chế độ của subject bao gồm cả kiểm bắc cầu <code>*_TRANSITIVE</code> trên mọi phiên bản cũ. Ngược lại, gọi <code>.../versions/latest</code> chỉ so schema mới với <strong>đúng một bản mới nhất</strong>, nên CI sẽ để lọt thẳng bẫy 3 phiên bản dù subject đã đặt <code>BACKWARD_TRANSITIVE</code>.</p>

<p>Trong <strong>Spring Boot / Spring Kafka</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>), bạn trỏ bộ serializer/deserializer Avro (hoặc Protobuf / JSON Schema) của Confluent về Schema Registry, tắt tự đăng ký trên production, và bọc deserializer của consumer trong <code>ErrorHandlingDeserializer</code> để byte lỗi không làm kẹt vòng lặp poll vô hạn. Tuy nhiên hãy nhớ: <strong>bản thân <code>ErrorHandlingDeserializer</code> KHÔNG tự đẩy gì sang DLQ</strong> — bộ xử lý lỗi mặc định <code>DefaultErrorHandler</code> chỉ ghi log lỗi giải mã rồi bỏ qua bản ghi, tức làm <strong>mất tin</strong>! Để thực sự đẩy byte hỏng sang DLQ, bạn bắt buộc khai thêm bean <code>DefaultErrorHandler(new DeadLetterPublishingRecoverer(template))</code> dùng <code>KafkaTemplate</code> cấu hình đúng serializer theo từng phần: khi chỉ value hỏng, key đã được giải mã thành <code>String</code> nên key phải dùng <code>StringSerializer</code> còn value dùng <code>ByteArraySerializer</code> (đặt <code>ByteArraySerializer</code> cho cả key sẽ ném <code>ClassCastException</code> và bản ghi không vào được DLQ). Nếu cả key cũng có thể lỗi giải mã, hoặc lỗi xảy ra trong listener (value đã là đối tượng Avro), bạn cần <code>DelegatingByTypeSerializer</code> (chọn serializer theo kiểu) hoặc nhiều template riêng; xem cấu hình Java đầy đủ ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># application-prod.yml (Spring Boot + Spring Kafka + Confluent Schema Registry)</span>
spring:
  kafka:
    bootstrap-servers: kafka-1:9092,kafka-2:9092,kafka-3:9092
    properties:
      schema.registry.url: https://schema-registry.internal:8081
    producer:
      acks: all
      key-serializer: org.apache.kafka.common.serialization.StringSerializer
      value-serializer: io.confluent.kafka.serializers.KafkaAvroSerializer
      properties:
        auto.register.schemas: false
        use.latest.version: true
        value.subject.name.strategy: io.confluent.kafka.serializers.subject.TopicRecordNameStrategy
    consumer:
      group-id: cg.notification.loan-alerts
      key-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      value-deserializer: org.springframework.kafka.support.serializer.ErrorHandlingDeserializer
      properties:
        spring.deserializer.key.delegate.class: org.apache.kafka.common.serialization.StringDeserializer
        spring.deserializer.value.delegate.class: io.confluent.kafka.serializers.KafkaAvroDeserializer
        specific.avro.reader: true</code></pre>

<p>Trong <strong>Node.js / TypeScript</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a> — nhớ kiểm tra tình trạng bảo trì dự án trên GitHub/npm khi chọn giữa KafkaJS và client chính thức <code>@confluentinc/kafka-javascript</code> của Confluent), khung dây 5 byte áp dụng y hệt. Hãy tạo và kết nối <strong>một producer dùng chung ngay lúc khởi động ứng dụng</strong>, dùng lại cho mọi lần gửi (tuyệt đối không tạo, <code>connect</code> rồi <code>disconnect</code> một producer cho từng sự kiện trên production vì sẽ mất gom lô và bào mòn broker bằng bắt tay TCP liên tục), và chỉ <code>disconnect</code> khi tắt ứng dụng:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Mẫu Node.js / TypeScript — producer sống suốt vòng đời ứng dụng + Schema Registry (minh hoạ API)</span>
import { SchemaRegistry } from '@kafkajs/confluent-schema-registry';
import { Kafka } from 'kafkajs';

const registry = new SchemaRegistry({ host: 'http://localhost:8081' });
const kafka = new Kafka({ clientId: 'labflow-loan-svc', brokers: ['localhost:9092'] });
const producer = kafka.producer({ idempotent: true });

let loanCheckedOutSchemaId: number;

export async function startLoanPublisher() {
  <span class="tok-comment">// Kết nối MỘT LẦN lúc khởi động và tra ID đã được CI đăng ký sẵn (KHÔNG tự đăng ký ở prod)</span>
  await producer.connect();
  loanCheckedOutSchemaId = await registry.getLatestSchemaId('labflow.loan.events-com.labflow.LoanCheckedOut');
}

export async function publishLoanCheckedOut(loan: {
  loanId: string; equipmentId: string; studentId: string; depositVnd: number; campusCode: string;
}) {
  <span class="tok-comment">// Dùng lại producer đã kết nối cho mọi sự kiện; encode() tạo 0x00 + 4B schemaId + byte Avro</span>
  const encodedValue = await registry.encode(loanCheckedOutSchemaId, loan);
  await producer.send({
    topic: 'labflow.loan.events',
    messages: [{ key: loan.loanId, value: encodedValue }],
  });
}

export async function stopLoanPublisher() {
  <span class="tok-comment">// Chỉ ngắt kết nối khi tắt ứng dụng (vd nhận tín hiệu SIGTERM/SIGINT)</span>
  await producer.disconnect();
}</code></pre>

<h3>5. "Nếu… thì sao", bằng chứng thực tế có nguồn, bài học từ cuongthai.com và góc kẻ xấu</h3>

<h4>Bốn tình huống "Nếu… thì sao" hay gặp khi làm backend</h4>
<ol>
  <li><strong>Nếu Schema Registry sập 5 phút trong khi cụm broker Kafka vẫn khoẻ?</strong> Các producer và consumer đang chạy với những <code>schemaId</code> đã nằm trong cache RAM vẫn truyền và nhận tin bình thường. Tuy nhiên, một pod consumer vừa scale thêm (cache trống) hoặc bản deploy dùng <code>schemaId</code> mới tinh sẽ lỗi khi tải schema. Vì vậy production luôn chạy ít nhất 2–3 bản Schema Registry sau bộ cân bằng tải, cùng đọc chung topic <code>_schemas</code> đã nhân bản.</li>
  <li><strong>Nếu buộc phải đổi phá vỡ hoàn toàn (ví dụ đổi <code>depositVnd</code> từ <code>int</code> sang đối tượng <code>Money</code> có thêm loại tiền tệ)?</strong> Tuyệt đối không hạ chế độ tương thích về <code>NONE</code> trên topic đang chạy! Hãy dùng một trong hai cách an toàn: (a) <strong>Mở rộng rồi thu gọn (Expand-Contract / trường song song)</strong> — thêm trường mới tuỳ chọn <code>depositMoney</code> có default ở v2 và ghi song song cả hai trường tới khi mọi consumer chuyển sang trường mới. Trước khi bỏ trường cũ ở v3, phải kiểm đủ hai điều kiện: thứ nhất, dưới <code>FULL_TRANSITIVE</code> bạn chỉ được xoá trường cũ nếu trường đó <strong>đã có default ở mọi phiên bản</strong> (nếu v1 khai báo <code>depositVnd</code> bắt buộc không default thì không thể xoá dưới <code>FULL_TRANSITIVE</code> — chỉ giữ lại dạng lỗi thời hoặc mở topic mới); thứ hai, trên <strong>compacted topic</strong>, các bản ghi v1 của những key lâu chưa cập nhật vẫn nằm trên đĩa mà chưa có <code>depositMoney</code>, nên nếu reader bỏ trường cũ sớm sẽ mất giá trị của các bản ghi v1 đó — buộc phải <strong>ghi lại (backfill) mọi key</strong> theo dạng mới trước khi bỏ trường cũ; hoặc (b) mở topic phiên bản mới (<code>labflow.loan.events.v2</code>) theo quy trình di trú không mất tin ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>.</li>
  <li><strong>Nếu thêm một giá trị mới vào <code>enum</code> trong Avro (ví dụ thêm trạng thái <code>MAINTENANCE</code> cho thiết bị)?</strong> Consumer cũ chưa biết tên enum mới sẽ ném lỗi giải mã, trừ phi schema enum từ bản v1 đã khai báo sẵn ký hiệu dự phòng <code>"default": "UNKNOWN"</code> (còn trong Protobuf, luôn dành số <code>0</code> cho <code>STATUS_UNSPECIFIED = 0</code> và viết consumer chịu được giá trị enum lạ).</li>
  <li><strong>Nếu ai đó bắn nhầm JSON thô hoặc byte hỏng vào topic đang chạy Avro?</strong> Dãy byte không bắt đầu bằng magic byte <code>0x00</code> sẽ hỏng ngay ở bước giải mã. Nếu không bọc bộ xử lý lỗi (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>), consumer ném lỗi trước khi commit offset, đọc lại mãi đúng offset hỏng đó và làm tắc cứng cả partition!</li>
</ol>

<h4>Bằng chứng thực tế có nguồn chính thống</h4>
<p>Trong bài blog kỹ thuật chính thức <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (19/07/2022), <strong>Cloudflare</strong> chia sẻ kinh nghiệm vận hành Kafka trên production từ năm 2014 qua 14 cụm riêng (~330 node, hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong tám năm). Trên cụm "Messagebus" giao tiếp liên dịch vụ, Cloudflare đặt quy định cứng: <strong>mỗi topic chỉ chứa đúng MỘT kiểu thông điệp Protobuf</strong>. Thực tế ở quy mô nghìn tỉ tin nhắn này cho thấy kỷ luật schema nghiêm ngặt giúp hàng chục đội kỹ sư biết chắc hình dạng dữ liệu của từng topic mà không bao giờ phải đoán mò cấu trúc JSON trộn lẫn.</p>

<div class="note-ct">
  <p><strong>Bài học thật từ vận hành cuongthai.com (đúng sự cố đã ghi nhận):</strong></p>
  <ul>
    <li><strong>Đua deploy làm lệch schema và code (03/07/2026):</strong> Hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau khiến feed trả lỗi HTTP <code>500</code> vì schema CSDL đi sau ảnh backend mới. Đây là cùng một họ lỗi với việc nâng Producer Kafka lên v2 trước Consumer v2 dưới chế độ <code>BACKWARD</code> — hình dạng dữ liệu và mã đọc phải tuân thủ đúng trình tự triển khai.</li>
    <li><strong>"Build xanh không có nghĩa là chạy tương thích" (18/08/2026):</strong> Dựng nhầm Dockerfile (nền Alpine/musl trong khi engine Prisma dùng glibc) khiến build xanh, đẩy xanh, tráo container xanh rồi backend khởi động lại vô tận, API chết <code>502</code> khoảng bảy phút. Với Kafka cũng vậy: test cục bộ xanh chưa chứng minh DTO mới tương thích với 7 ngày dữ liệu cũ trên đĩa; chỉ chốt kiểm tự động gọi API tương thích của Schema Registry trong CI mới chặn được lỗi này trước lúc deploy.</li>
    <li><strong>Môi trường dev/test tràn sang production:</strong> Chạy test ở máy cá nhân với khoá Cloudflare R2 thật đã để lại tệp rác trên bucket production và bắn email thật. Bản sao của sự cố này trong Kafka là để <code>auto.register.schemas=true</code> trên máy dev nhưng trỏ nhầm vào Schema Registry production — hãy tách hẳn Registry theo từng môi trường và tắt tự đăng ký ở production.</li>
  </ul>
</div>

<h4>Góc kẻ xấu (kịch bản giả định — không gán cho công ty có tên)</h4>
<ul>
  <li><strong>Kịch bản giả định 1 — Đầu độc Schema (Schema Poisoning) &amp; hạ mức tương thích:</strong> Giả sử Schema Registry nội bộ chạy HTTP không xác thực và bật <code>auto.register.schemas=true</code>. Một dịch vụ bị chiếm quyền hoặc script cấu hình sai gọi <code>PUT /config/labflow.loan.events-com.labflow.LoanCheckedOut</code> hạ chế độ xuống <code>NONE</code> rồi đẩy một bản v2 phá vỡ cấu trúc. Chỉ vài giây sau, các consumer group phía sau rơi vào vòng lặp sập giải mã, làm tê liệt thanh toán và thông báo. <strong>Cách phòng:</strong> Bật TLS + xác thực/phân quyền (RBAC) cho Schema Registry, đặt <code>auto.register.schemas=false</code> trên production, chỉ cấp quyền <code>POST/PUT</code> cho tài khoản CI/CD chuyên biệt, và đặt cảnh báo mọi thay đổi cấu hình tương thích.</li>
  <li><strong>Kịch bản giả định 2 — Tấn công từ chối dịch vụ tầng giải mã (Deserialization DoS):</strong> Kẻ xấu chiếm được quyền ghi vào một topic (do thiếu phân quyền ACL — <a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>) rồi xả hàng loạt bản ghi bắt đầu bằng <code>0x00</code> kèm 4 byte <code>schemaId</code> giả không tồn tại (<code>999999</code>, <code>999998</code>, …) hoặc JSON lồng nhau quá sâu. Mỗi consumer hụt cache cục bộ, bắn hàng nghìn request 404/giây vào Schema Registry và xử lý chậm quá <code>max.poll.interval.ms</code> (mặc định <code>300000</code> ms), kích hoạt bão rebalance. <strong>Cách phòng:</strong> Siết ACL quyền ghi topic theo từng dịch vụ, bật negative cache / giới hạn tốc độ tra cứu ID lạ, giới hạn kích thước payload ngay cửa API (<a href="/courses/api-design/learn?lessonSlug=api-2-2-validation">API Design 2.2</a>), và kết hợp <code>ErrorHandlingDeserializer</code> với bean <code>DefaultErrorHandler(new DeadLetterPublishingRecoverer(template))</code> dùng <code>KafkaTemplate</code> cấu hình key <code>StringSerializer</code> và value <code>ByteArraySerializer</code> khi chỉ value hỏng — hoặc dùng <code>DelegatingByTypeSerializer</code> (chọn serializer theo kiểu) / nhiều template nếu cả key lỗi hay listener lỗi (value là đối tượng Avro) (lưu ý: chỉ riêng <code>ErrorHandlingDeserializer</code> không tự đẩy sang DLQ — <code>DefaultErrorHandler</code> mặc định chỉ log rồi bỏ qua bản ghi lỗi giải mã, làm mất tin; xem <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Lưu schema trong Git và review qua PR (Schema-as-Code):</strong> Các tệp <code>.avsc</code>, <code>.proto</code> hay <code>.schema.json</code> nằm trong repo Git có <code>CODEOWNERS</code>. Không ai bấm tay hay gõ <code>curl</code> đăng ký schema trực tiếp lên production.</li>
  <li><strong>Cổng kiểm tương thích tự động trong CI:</strong> Mỗi Pull Request sửa schema đều kích hoạt bước CI gọi <code>POST /compatibility/subjects/{subject}/versions</code> (<strong>không</strong> dùng <code>/versions/latest</code> vì đường dẫn đó chỉ so với đúng một bản mới nhất và sẽ để lọt bẫy 3 phiên bản ngay cả khi subject đặt <code>BACKWARD_TRANSITIVE</code>!) lên Schema Registry staging/production (hoặc Registry dựng tạm bằng Testcontainers). Thay đổi phá vỡ làm đỏ CI ngay trước khi kịp merge.</li>
  <li><strong>Đặt chuẩn công ty là <code>BACKWARD_TRANSITIVE</code> hoặc <code>FULL_TRANSITIVE</code>:</strong> Dù mặc định của Confluent Schema Registry là <code>BACKWARD</code> không bắc cầu, các đội nền tảng giàu kinh nghiệm thường nâng mặc định production lên <code>BACKWARD_TRANSITIVE</code> (hoặc <code>FULL_TRANSITIVE</code> với miền nhiều đội) để việc phát lại 7 ngày và compacted topic không bao giờ vướng bẫy 3 phiên bản ở Demo 2.</li>
  <li><strong><code>auto.register.schemas=false</code> + Danh mục sự kiện (Event Catalog):</strong> Ứng dụng production chỉ đọc/dùng schema đã đăng ký trước. Đội nền tảng công bố danh mục sự kiện ghi rõ tên topic, chủ sở hữu, Subject Strategy, chế độ tương thích và thời gian lưu để đội dữ liệu (bạn sẽ học kỹ hơn về hợp đồng dữ liệu ở <a href="/courses/data-engineering">Data Engineering</a>) tự nối vào an toàn mà không cần hỏi dò trên Slack.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Sao không bắn luôn JSON thuần vào Kafka cho gọn? Schema Registry có lưu toàn bộ tin nhắn Kafka không?</strong>
    <br><em>Trả lời mẫu:</em> JSON thuần không có cổng ép hợp đồng (đổi tên trường hay lệch kiểu là consumer phía sau sập) và lặp lại toàn bộ tên trường trên từng bản ghi. Schema Registry <strong>không</strong> lưu tin nhắn và không nằm chắn giữa producer với broker — nó chỉ lưu định nghĩa schema gắn với một số nguyên ID. Producer ghép tiền tố 5 byte (<code>0x00</code> + 4 byte ID), còn cả hai phía cache schema trong RAM.
    <br><em>Câu đào sâu "vì sao":</em> "Nếu Schema Registry sập 2 phút thì producer đang chạy có dừng không?" → Không, mọi <code>schemaId</code> đã có trong cache RAM vẫn chảy bình thường; chỉ việc đăng ký schema mới hoặc consumer mới bật gặp ID chưa từng thấy mới bị lỗi tạm thời.
    <br><em>Lỗi hay gặp:</em> Trả lời "broker Kafka kiểm tra JSON với Schema Registry mỗi lần ghi" (broker Kafka chuẩn không đọc payload, chỉ thấy <code>byte[]</code>).</li>
  <li><strong>[Junior] Phân biệt <code>BACKWARD</code>, <code>FORWARD</code> và <code>FULL</code> compatibility — mỗi chế độ phải nâng cấp bên nào trước?</strong>
    <br><em>Trả lời mẫu:</em> <code>BACKWARD</code> (mặc định): consumer mới đọc được dữ liệu cũ (an toàn khi thêm trường tuỳ chọn có default, hoặc xoá trường) ⇒ <strong>nâng Consumer trước</strong>, Producer sau. <code>FORWARD</code>: consumer cũ đọc được dữ liệu mới (an toàn khi thêm trường, hoặc xoá trường vốn có default) ⇒ <strong>nâng Producer trước</strong>, Consumer sau. <code>FULL</code>: thoả mãn cả hai chiều (chỉ thêm/xoá trường có default) ⇒ nâng cấp bên nào trước cũng được.
    <br><em>Câu đào sâu "vì sao":</em> "Vì sao <code>BACKWARD</code> là mặc định trong Kafka?" → Vì Kafka là nhật ký chỉ ghi thêm cho phép phát lại lịch sử; một consumer phiên bản mới phải luôn đọc được các bản ghi cũ đang nằm trên đĩa.
    <br><em>Lỗi hay gặp:</em> Nhầm thứ tự deploy — nâng Producer trước dưới chế độ <code>BACKWARD</code> làm consumer v1 sập hàng loạt trong lúc nâng cấp cuốn chiếu.</li>
  <li><strong>[Mid-level, 1–2 năm] So sánh Avro và Protobuf trên Kafka, giải thích vì sao không được tái sử dụng mã số trường đã xoá của Protobuf, và vì sao <code>BACKWARD</code> thường vẫn hỏng trên nhật ký 3 phiên bản?</strong>
    <br><em>Trả lời mẫu:</em> Avro mã hoá theo vị trí cột, không có tag nên gọn nhất, hợp hệ Kafka Connect/kho dữ liệu và tiến hoá theo tên/default/alias; Protobuf gắn tag <code>(mã số trường + wire type)</code>, bỏ qua giá trị mặc định, rất mạnh cho hệ đa ngôn ngữ/gRPC và tiến hoá theo mã số trường. Tái sử dụng mã số đã xoá của Protobuf khiến bản ghi cũ trên đĩa mang kiểu cũ bị đọc nhầm sang kiểu mới — phải luôn khoá bằng <code>reserved</code>. Còn <code>BACKWARD</code> thường chỉ so <code>v3</code> với <code>v2</code> nên cú xoá <code>priority: int</code> ở v2 rồi thêm lại <code>priority: string</code> có default ở v3 vẫn lọt qua, nhưng consumer v3 phát lại bản ghi v1 sẽ nổ lỗi lệch kiểu; cần <code>BACKWARD_TRANSITIVE</code> để chặn.
    <br><em>Câu đào sâu "vì sao":</em> "Bật nén lô (<code>lz4</code>/<code>zstd</code>) rồi thì Avro có còn nhỏ hơn JSON 3 lần không?" → Không, nén lô thu hẹp mạnh khoảng cách do gom tên trường JSON lặp lại, nhưng Avro/Protobuf vẫn nhỏ hơn sau nén, đỡ tốn CPU giải mã văn bản và có hợp đồng kiểu chặt.
    <br><em>Lỗi hay gặp:</em> Tưởng mỗi bản ghi Avro trên Kafka tự đính kèm toàn bộ schema bên trong (đó là tệp Avro Object Container File trên đĩa, còn bản ghi Kafka qua Schema Registry chỉ đính 5 byte ID!).</li>
  <li><strong>[Senior, 3+ năm] Bạn sở hữu một compacted topic chứa 3 loại sự kiện có 5 đội consumer độc lập, giờ cần đổi kiểu một trường từ <code>int</code> sang <code>string</code> không gián đoạn dịch vụ. Bạn thiết kế chiến lược schema và lộ trình di trú ra sao?</strong>
    <br><em>Trả lời mẫu:</em> Với 3 loại sự kiện trên một topic, chọn <code>TopicRecordNameStrategy</code> (hoặc vỏ Avro union / Protobuf <code>oneof</code> dưới <code>TopicNameStrategy</code> nếu sink phía sau đòi 1 schema/topic). Vì là compacted topic nên bản ghi v1 có thể tồn tại vĩnh viễn, buộc đặt <code>FULL_TRANSITIVE</code> (tối thiểu <code>BACKWARD_TRANSITIVE</code>). Không sửa kiểu tại chỗ: đi theo lộ trình <strong>Expand-Contract</strong> — thêm trường mới tuỳ chọn (vd <code>depositText</code> có default) ở v2, ghi song song cả hai trường, rồi chuyển cả 5 đội consumer sang đọc <code>depositText</code> (có dự phòng đọc trường cũ). Trước khi bỏ trường cũ ở v3, phải thoả hai điều kiện bắt buộc: (1) dưới <code>FULL_TRANSITIVE</code> chỉ được bỏ trường cũ nếu trường đó có default ở <strong>mọi</strong> phiên bản (nếu v1 không có default thì không xoá tại chỗ được); và (2) trên compacted topic, các key v1 chưa cập nhật vẫn chưa có <code>depositText</code> nên nếu reader bỏ trường cũ sẽ mất giá trị của chúng — phải <strong>ghi lại (backfill) mọi key</strong> theo dạng mới trước khi bỏ trường cũ, hoặc chuyển hẳn sang topic <code>.v2</code> sạch.
    <br><em>Câu đào sâu "vì sao":</em> "Sao không chọn <code>RecordNameStrategy</code> cho gọn?" → Vì <code>RecordNameStrategy</code> gom subject toàn cục xuyên mọi topic, làm các topic độc lập bị dính chùm vòng đời tiến hoá schema với nhau.
    <br><em>Lỗi hay gặp:</em> Đề xuất "tạm đổi sang <code>NONE</code> để đẩy bản sửa rồi bật lại" — sẽ đầu độc vĩnh viễn compacted log cho mọi lần consumer phát lại sau này.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Soi tiền tố 5 byte và lỗi lệch schema Avro trên lượng bản ghi lớn hơn:</strong> Chạy <code>RECORD_COUNT=5000 SCHEMA_ID=42 USE_WRONG_SCHEMA=1 node chay/kafka-5-3-schema/01-mo-phong-wire-format-json-avro-protobuf.mjs</code>. Xác nhận <code>schemaId=42</code> mã hoá thành <code>00 00 00 00 2a</code> ở hệ thập lục phân, so tỉ lệ thô vs <code>gzip</code> trên 5.000 bản ghi, và đọc thông báo lỗi cụ thể khi giải mã lệch thứ tự trường.</li>
    <li><strong>Kiểm tra độ chặt của chế độ <code>FULL</code>:</strong> Chạy <code>MODE=FULL node chay/kafka-5-3-schema/02-mo-phong-schema-registry-tuong-thich.mjs</code>. Đếm xem chỉ còn bao nhiêu đề xuất trong 6 đề xuất vượt qua <code>FULL</code> (chỉ đề xuất #1 và #3!) và tự giải thích vì sao đề xuất #4 (xoá trường bắt buộc <code>studentId</code>) qua được <code>BACKWARD</code> nhưng bị <code>FULL</code> chặn.</li>
    <li><strong>Tăng gấp đôi lưu lượng nâng cấp cuốn chiếu và kiểm chiến lược nhiều sự kiện:</strong> Chạy <code>TOTAL_EVENTS=60 STRATEGY=TopicRecordNameStrategy node chay/kafka-5-3-schema/03-mo-phong-rolling-upgrade-va-subject-strategy.mjs</code>. Xác nhận nâng sai thứ tự làm hỏng <code>20/60</code> bản ghi pha giữa còn nâng đúng thứ tự đạt <code>60/60</code> (<code>0</code> lỗi), và <code>TopicRecordNameStrategy</code> đăng ký gọn <code>3/3</code> loại sự kiện phiếu mượn LabFlow.</li>
    <li><strong>Tự viết bản tiến hoá v1 → v2 cho sự kiện LabFlow:</strong> Cho sẵn bản v1 của sự kiện <code>EquipmentDamaged</code> (namespace <code>com.labflow</code>) gồm các trường bắt buộc <code>equipmentId</code> (<code>string</code>), <code>reportedBy</code> (<code>string</code>), <code>severity</code> (<code>string</code>) và một trường tuỳ chọn có default là <code>note</code> (Avro: <code>["null", "string"]</code>, <code>"default": null</code>; Protobuf proto3: <code>string note = 4;</code>). Hãy tiến hoá nó lên v2 theo chuẩn <code>FULL_TRANSITIVE</code> bằng cách thêm trường tuỳ chọn <code>repairEstimateVnd</code> có default (vd Avro <code>["null", "int"]</code>, <code>"default": null</code>; Protobuf <code>int32 repair_estimate_vnd = 5;</code>) và cho nghỉ hưu an toàn trường <code>note</code> (hợp lệ dưới <code>FULL_TRANSITIVE</code> nhờ v1 đã có default — viết đủ cả Avro v2 lẫn dòng <code>reserved</code> của Protobuf), rồi đối chiếu với lời giải mẫu bên dưới.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bước 1 in ra <code>00 00 00 00 2a</code> và <code>Avro string length invalid: -51</code>; Bước 2 chỉ có đề xuất 1 và 3 đạt <code>FULL=ĐẠT</code> còn <code>BACKWARD_TRANSITIVE</code> chặn bẫy 3 phiên bản; Bước 3 in ra <code>40/60</code> (sai thứ tự) so với <code>60/60</code> (đúng thứ tự) và <code>ĐẠT=3/3</code>; Bước 4 khớp lời giải mẫu bên dưới (<code>"null"</code> đứng đầu union Avro kèm <code>"default": null</code>, và Protobuf có <code>reserved 4;</code> cùng <code>reserved "note";</code>); và bạn giải thích trôi chảy không cần nhìn giấy vì sao <code>BACKWARD</code> bắt buộc nâng consumer trước.</p>
</div>

<h4>Lời giải mẫu cho Bước 4 (tự viết xong mới đối chiếu)</h4>
<pre><code class="language-json"><span class="tok-comment">// EquipmentDamaged-v2.avsc (FULL_TRANSITIVE: bỏ note hợp lệ vì v1 có default null; thêm repairEstimateVnd có default null)</span>
{
  "type": "record",
  "name": "EquipmentDamaged",
  "namespace": "com.labflow",
  "fields": [
    { "name": "equipmentId", "type": "string" },
    { "name": "reportedBy", "type": "string" },
    { "name": "severity", "type": "string" },
    { "name": "repairEstimateVnd", "type": ["null", "int"], "default": null }
  ]
}</code></pre>

<pre><code class="language-text"><span class="tok-comment">// equipment_damaged.proto (v2 dưới FULL_TRANSITIVE: khoá vĩnh viễn mã số 4 đã bỏ, cấp mã số 5 mới)</span>
syntax = "proto3";
package labflow.equipment.v1;

message EquipmentDamaged {
  reserved 4;
  reserved "note";

  string equipment_id = 1;
  string reported_by = 2;
  string severity = 3;
  int32 repair_estimate_vnd = 5;
}</code></pre>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Schema Registry (Kho đăng ký lược đồ)</span><span class="v">Dịch vụ HTTP trung tâm (lưu trạng thái trên compacted topic <code>_schemas</code>) quản lý phiên bản schema, cấp mã số ID và gác cổng kiểm tương thích.</span></div>
  <div class="kv"><span class="k">Wire format (Chuẩn khung dây 5 byte)</span><span class="v">Tiền tố Confluent gắn đầu mỗi bản ghi Kafka: 1 magic byte (<code>0x00</code>) + 4 byte Schema ID (Protobuf thêm mảng chỉ mục message).</span></div>
  <div class="kv"><span class="k">Schema evolution (Tiến hoá lược đồ)</span><span class="v">Thay đổi cấu trúc sự kiện theo thời gian mà không đánh sập producer đang chạy, consumer cũ hay tác vụ phát lại lịch sử.</span></div>
  <div class="kv"><span class="k">BACKWARD compatibility (Tương thích ngược)</span><span class="v">Chế độ mặc định: consumer mới (v2) đọc được dữ liệu do producer cũ (v1) ghi. Bắt buộc nâng consumer trước producer.</span></div>
  <div class="kv"><span class="k">FORWARD compatibility (Tương thích xuôi)</span><span class="v">Consumer cũ (v1) đọc được dữ liệu do producer mới (v2) ghi. Bắt buộc nâng producer trước consumer.</span></div>
  <div class="kv"><span class="k">FULL compatibility (Tương thích toàn phần)</span><span class="v">Đạt đồng thời cả ngược lẫn xuôi (chỉ thêm/xoá trường tuỳ chọn có default), cho phép nâng cấp cuốn chiếu theo mọi thứ tự.</span></div>
  <div class="kv"><span class="k">Transitive compatibility (Tương thích bắc cầu)</span><span class="v">Các chế độ <code>BACKWARD_TRANSITIVE</code> / <code>FORWARD_TRANSITIVE</code> / <code>FULL_TRANSITIVE</code> — đối chiếu bản mới với TOÀN BỘ lịch sử thay vì chỉ bản liền kề.</span></div>
  <div class="kv"><span class="k">Subject Name Strategy (Chiến lược đặt tên chủ thể)</span><span class="v">Quy tắc ánh xạ topic/bản ghi sang subject trong Registry: <code>TopicNameStrategy</code> (1 schema/topic), <code>RecordNameStrategy</code> (toàn cục), hoặc <code>TopicRecordNameStrategy</code> (nhiều loại sự kiện/topic).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Broker Kafka chỉ lưu mảng <code>byte[]</code> và không đọc nội dung bản ghi — thiếu hợp đồng schema được cưỡng chế, chỉ một cú đổi tên hay đổi kiểu âm thầm sẽ đánh sập mọi consumer group phía sau.</li>
  <li>Avro (theo vị trí cột, gọn nhất) và Protobuf (gắn mã số trường, mạnh cho hệ đa ngôn ngữ/gRPC) giảm kích thước thô ~2,5×–3× so với JSON và vẫn lợi thế sau khi nén lô, còn JSON Schema giữ ưu điểm đọc bằng mắt nhưng phải trả giá lặp tên trường.</li>
  <li>Schema Registry không đứng chắn đường ghi của broker: producer gắn tiền tố 5 byte (<code>0x00</code> + 4 byte ID) và cả producer lẫn consumer đều cache schema theo ID trong RAM.</li>
  <li>Chế độ tương thích quyết định thứ tự nâng cấp cuốn chiếu: <code>BACKWARD</code> (mặc định) = Consumer trước; <code>FORWARD</code> = Producer trước; <code>FULL</code> = thứ tự nào cũng an toàn.</li>
  <li>Với topic lưu 7 ngày hoặc compacted topic, ưu tiên <code>BACKWARD_TRANSITIVE</code> hoặc <code>FULL_TRANSITIVE</code> để tránh bẫy 3 phiên bản; luôn đặt <code>auto.register.schemas=false</code> trên production và kiểm tương thích tự động trong CI.</li>
  <li>Kế tiếp ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>, bạn sẽ học cách Kafka dọn nhật ký cũ bằng <code>retention.ms</code> và biến một topic (bao gồm chính topic <code>_schemas</code> của Schema Registry!) thành bảng trạng thái khoá–giá trị bằng log compaction.</li>
</ul>

<a class="link-card" href="https://docs.confluent.io/platform/current/schema-registry/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Confluent Schema Registry Documentation</span><span class="lc-sub">Tài liệu chính thức về chuẩn dây 5 byte, các chế độ tương thích (BACKWARD/FORWARD/FULL &amp; *_TRANSITIVE), REST API và Subject Name Strategy.</span></span>
</a>
<a class="link-card" href="https://avro.apache.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">Apache Avro Official Documentation</span><span class="lc-sub">Đặc tả chính thức về lược đồ Avro, mã hoá nhị phân (ZigZag varint), giá trị mặc định của union, aliases và luật đối chiếu schema.</span></span>
</a>
<a class="link-card" href="https://protobuf.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Protocol Buffers (Protobuf) Official Documentation</span><span class="lc-sub">Hướng dẫn chính thức về cú pháp proto3, wire type, mã số trường, từ khoá reserved và tiến hoá schema an toàn đa ngôn ngữ.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Tài liệu gốc Kafka 4.x về giao diện Serializer/Deserializer, định dạng bản ghi, thời gian lưu trữ và log compaction.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Hướng dẫn cấu hình <code>ErrorHandlingDeserializer</code>, serializer/deserializer và thuộc tính Schema Registry trong Spring Boot.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Using Apache Kafka to process 1 trillion inter-service messages</span><span class="lc-sub">Bài viết kỹ thuật chính thức của Cloudflare về 14 cụm (~330 node) và quy định một kiểu Protobuf mỗi topic trên cụm Messagebus.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Retention and log compaction|||5.4 — Thời gian lưu và log compaction",
      slug: "kafka-5-4-retention-compaction",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ retention.ms và retention.bytes theo từng segment/partition, biến compacted topic thành bảng trạng thái, hiểu vòng đời 2 pha của tombstone (value=null) cùng delete.retention.ms để tránh bản ghi ma (zombie record), và cách cấu hình thật trên Apache Kafka 4.x.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · Designing topics and events</span>
<h2>Retention caps disk growth by segment, log compaction turns a topic into a state table, and tombstones make deletion safe</h2>
<p class="lead">Across <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>, you designed event payloads, sized partitions, named topics, and enforced schemas — and you even saw Schema Registry store its own definitions in a compacted topic called <code>_schemas</code>. Now we answer the storage lifecycle question every backend engineer faces on day one in production: <strong>if Kafka is an append-only log that never deletes a record just because a consumer read it, what stops broker disks from filling up — and how can an append-only log act as an up-to-date state table that still supports deleting keys?</strong> In this lesson you will master time- and size-based retention (<code>retention.ms</code> / <code>retention.bytes</code>), dissect how the Log Cleaner compacts partitions into state tables, trace the two-phase lifecycle of <strong>tombstones</strong> (<code>value = null</code>) so offline consumers do not end up with zombie records, and run three real Node.js simulations on disk.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-8-5-logrotate">Logs A–Z — Lesson 8.5 (logrotate)</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-5-phien-ban-vong-doi">Cloud Fundamentals (AWS) — Lesson 2.5 (Versioning, lifecycle rules, and storage classes)</a>: how host-level application logs rotate/compress by size or age, and how object storage expires old objects automatically. This lesson does <strong>not</strong> repeat <code>logrotate</code> or S3 lifecycle rules — instead we dive straight into Kafka's own partition-segment storage engine: <strong>per-partition <code>retention.ms</code>/<code>retention.bytes</code>, <code>cleanup.policy=compact</code> (Clean Tail, Dirty Head, Active Segment), two-phase tombstones with <code>delete.retention.ms</code>, and the hybrid <code>compact,delete</code> trap</strong>.</p></div>

<h3>1. Delete retention: <code>retention.ms</code>, <code>retention.bytes</code>, and segment-level expiration</h3>
<p>Think of a Kafka partition like a lab shift logbook bound in fixed-size volumes (remember <strong>Log Segments</strong> from <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>). Clerks never tear individual lines out of a sealed notebook — instead, once a volume is closed and every entry inside it is older than 7 days, the supervisor discards the entire sealed volume in one motion (an <code>O(1)</code> file <code>unlink()</code>). By default in Apache Kafka 4.x, every topic uses <code>cleanup.policy=delete</code> with:</p>
<ul>
  <li><strong><code>log.retention.hours=168</code> (7 days; topic-level <code>retention.ms=604800000</code>):</strong> How long Kafka keeps closed segments before marking them eligible for deletion. Crucially, Kafka judges a segment's age by its <strong>largest (newest) record timestamp (<code>maxTimestamp</code>)</strong>, NOT its oldest record! A closed segment holding records from Day 1 through Day 3 will <em>not</em> be deleted until Day 3 + <code>retention.ms</code> passes, because deleting it earlier would erase records that have not yet expired.</li>
  <li><strong><code>retention.bytes=-1</code> (unlimited by default):</strong> Optional maximum size in bytes <strong>per partition</strong> (not per topic!). When both <code>retention.ms</code> and <code>retention.bytes</code> are configured, <strong>whichever threshold hits first wins</strong>.</li>
  <li><strong><code>segment.bytes=1073741824</code> (1 GiB default) &amp; <code>segment.ms=604800000</code> (7 days default; broker <code>log.roll.hours=168</code>):</strong> <code>segment.bytes</code> controls how big the Active Segment grows before Kafka seals it and rolls a new segment, while <code>segment.ms</code> forces a roll once a new record arrives at least 7 days after the segment's first record. Because a closed segment's age is judged by its <code>maxTimestamp</code>, a record on a low-volume topic can survive up to roughly <strong><code>segment.ms + retention.ms</code></strong> before expiring.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Periodic retention scan</span><span class="lz-d">A background broker task periodically inspects every partition's list of closed (immutable) segments from oldest to newest.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Check retention.ms</span><span class="lz-d">If <code>now - segment.maxTimestamp &gt; retention.ms</code>, the whole segment (<code>.log</code>, <code>.index</code>, <code>.timeindex</code>) is scheduled for deletion. (If an entire topic goes idle past <code>retention.ms</code>, Kafka rolls a fresh empty Active Segment first and then deletes the expired one.)</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Check retention.bytes</span><span class="lz-d">If configured (<code>&gt; 0</code>), Kafka only deletes the oldest closed segment when the excess (<code>total - retention.bytes</code>) &ge; that segment's size, so the remaining log stays &ge; <code>retention.bytes</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">O(1) unlink &amp; advance Log-Start-Offset</span><span class="lz-d">Deleted segment files vanish in O(1); <code>Log-Start-Offset</code> advances to the next surviving segment's base offset while existing offsets never reset to 0.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Topic config</th>
      <th>Kafka 4.x default</th>
      <th>Scope &amp; behavior</th>
      <th>Common production surprise</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>retention.ms</code></td>
      <td><code>604800000</code> (7 days; broker <code>log.retention.hours=168</code>)</td>
      <td>Time cap per segment based on <code>maxTimestamp</code>; <code>-1</code> means keep forever.</td>
      <td>Low-volume topics can keep records up to roughly <code>segment.ms + retention.ms</code> (e.g., ~10 days when <code>retention.ms=3d</code> and <code>segment.ms=7d</code>).</td>
    </tr>
    <tr>
      <td><code>retention.bytes</code></td>
      <td><code>-1</code> (unlimited)</td>
      <td>Size cap <strong>per partition replica</strong> (not whole topic!); Kafka only deletes the oldest closed segment when <code>total - retention.bytes &ge; segment.size</code>, keeping at least <code>retention.bytes</code>.</td>
      <td>Operators set <code>5 GiB</code> thinking it caps the topic, forgetting to multiply by <code>partitions &times; RF</code> plus 1 Active Segment.</td>
    </tr>
    <tr>
      <td><code>segment.bytes</code></td>
      <td><code>1073741824</code> (1 GiB)</td>
      <td>Max size of one segment before rolling to a new Active Segment.</td>
      <td>Too small &rArr; file-descriptor explosion (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Lesson 1.4</a>); too large on quiet topics &rArr; delayed deletion and compaction.</td>
    </tr>
    <tr>
      <td><code>segment.ms</code></td>
      <td><code>604800000</code> (7 days; broker <code>log.roll.hours=168</code>)</td>
      <td>Forces the Active Segment to roll once a new write arrives past the elapsed time window even if it has not reached <code>segment.bytes</code>.</td>
      <td>Essential to tighten on low-traffic compacted or short-retention topics; otherwise records can live up to ~<code>segment.ms + retention.ms</code>.</td>
    </tr>
  </tbody>
</table>

<h4>Demo 1 (real runnable simulation): Segment-level <code>retention.ms</code> + <code>retention.bytes</code>, the low-volume Active Segment trap, and real cluster disk ceiling</h4>
<p>Run this standalone Node.js simulation on your machine. It creates real <code>.log</code> segment files for <code>labflow.telemetry.raw-0</code> inside <code>tmp/kafka-5-4-retention-compaction/</code> (scaled down to <code>SEGMENT_BYTES=1024</code> so you see multiple segments immediately), runs time + size retention, reproduces the low-volume Active Segment trap, calculates the true cluster disk ceiling, and cleans up in <code>finally</code>:</p>

<pre><code class="language-bash">node chay/kafka-5-4-retention-compaction/01-mo-phong-retention-thoi-gian-va-dung-luong.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-5-4-retention-compaction/01-mo-phong-retention-thoi-gian-va-dung-luong.mjs</span>
<span class="tok-comment">// Phase 1: retention.ms — only delete CLOSED segments whose maxTimestamp expired</span>
while (this.segments.length &gt; 1) {
  const oldest = this.segments[0];
  if (!oldest.closed) break;
  if (nowMs - oldest.maxTs &gt; retentionMs) {
    fs.unlinkSync(oldest.filePath);
    deletedByTime.push(this.segments.shift());
  } else break;
}
<span class="tok-comment">// Phase 2: retention.bytes — Kafka only deletes oldest CLOSED segment when excess &gt;= oldest.sizeBytes</span>
while (retentionBytes &gt; 0 &amp;&amp; this.segments.length &gt; 1) {
  const oldest = this.segments[0];
  if (!oldest.closed) break;
  if (totalBytes() - retentionBytes &gt;= oldest.sizeBytes) {
    fs.unlinkSync(oldest.filePath);
    deletedByBytes.push(this.segments.shift());
  } else break;
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng cơ chế retention theo segment trên đĩa thật.

=== PHẦN A: RETENTION THEO SEGMENT (retention.ms=3d, retention.bytes=2048 B, segment.bytes=1024 B) ===
Trước khi dọn (thời điểm hiện tại = Ngày 5.0): 5 segment, tổng 3940 B
  - 00000000000000000000.log | 1017 B | 13 rec | tuổi(maxTs)=3.92d | CLOSED
  - 00000000000000000013.log |  948 B | 12 rec | tuổi(maxTs)=2.83d | CLOSED
  - 00000000000000000025.log |  948 B | 12 rec | tuổi(maxTs)=1.75d | CLOSED
  - 00000000000000000037.log |  948 B | 12 rec | tuổi(maxTs)=0.67d | CLOSED
  - 00000000000000000049.log |   79 B |  1 rec | tuổi(maxTs)=0.63d | ACTIVE

Sau khi chạy bộ dọn retention:
  Đã unlink do quá retention.ms (3d)     : 1 segment (000000.log)
  Đã unlink thêm do vượt retention.bytes  : 0 segment (không) (phần vượt 875 B &lt; 948 B của 000013.log =&gt; giữ nguyên để log &gt;= 2048 B)
  Còn lại trên đĩa                        : 4 segment (2923 B) | Log-Start-Offset=13 | Log-End-Offset=50
  - 00000000000000000013.log |  948 B | 12 rec | tuổi(maxTs)=2.83d | CLOSED
  - 00000000000000000025.log |  948 B | 12 rec | tuổi(maxTs)=1.75d | CLOSED
  - 00000000000000000037.log |  948 B | 12 rec | tuổi(maxTs)=0.67d | CLOSED
  - 00000000000000000049.log |   79 B |  1 rec | tuổi(maxTs)=0.63d | ACTIVE

=== PHẦN B: BẪY ACTIVE SEGMENT TRÊN TOPIC ÍT GHI (segment.ms mặc định = 7 ngày = 604800000 ms) ===
  Tại Ngày 6.5: 4 bản ghi (Ngày 0, 2, 4, 6) nằm gọn trong 1 ACTIVE segment (268 B &lt; 4096 B, &lt; 7d).
  Số segment bị xoá dù retention.ms=3d : 0 | Tuổi bản ghi Ngày 0 vẫn trên đĩa: 6.5 ngày!
  Tại Ngày 7.0: bản ghi mới làm roll segment (đủ segment.ms=7d), nhưng segment đóng có maxTs=Ngày 6.
  Tại Ngày 8.5: tuổi(maxTs)=2.5d &lt;= 3d =&gt; vẫn xoá 0 segment; bản ghi Ngày 0 sống 8.5 ngày (tối đa tới ~segment.ms + retention.ms = 10 ngày)!

=== PHẦN C: TÍNH TRẦN DUNG LƯỢNG CỤM (retention.bytes LÀ TRÊN MỖI PARTITION) ===
  Cấu hình: topic có 24 partition, RF=3, retention.bytes=5 GiB/partition, segment.bytes=1 GiB
  Trần mỗi bản sao partition (retention + 1 active segment): 6 GiB
  Tổng trần toàn cụm (24 x 3 x 6 GiB)            : 432 GiB (~144.0 GiB/broker trên 3 broker)
  So với lầm tưởng "5 GiB cho cả topic"                  : lớn gấp 86.4x!</div>

<p>Look closely at all three results (measured on the authoring machine: macOS arm64, Node v26.8.1 — deterministic counts on any machine):</p>
<ol>
  <li><strong>How <code>retention.ms</code> and <code>retention.bytes</code> really work together (Part A):</strong> Only <code>00000000000000000000.log</code> had <code>age(maxTs) = 3.92d &gt; 3d</code>, so <code>retention.ms</code> deleted 1 segment, leaving <code>2,923 B</code>. Even though <code>2,923 B &gt; 2,048 B</code>, the excess is only <code>2,923 - 2,048 = 875 B</code>, which is <em>smaller</em> than the oldest surviving closed segment (<code>00000000000000000013.log</code> = <code>948 B</code>). Deleting <code>000013.log</code> would drop the log below <code>2,048 B</code>, so Kafka <strong>keeps it</strong> — leaving <code>4</code> segments (<code>2,923 B</code>) and <code>Log-Start-Offset = 13</code>! (In Practice Step 1, you will see <code>retention.bytes</code> unlink a segment once the excess reaches &ge; <code>948 B</code>.)</li>
  <li><strong>The quiet-topic Active Segment trap with default <code>segment.ms = 7 days</code> (Part B):</strong> Four tiny records written within a 7-day window (Days 0, 2, 4, 6) stayed inside one open Active Segment (<code>268 B &lt; 4,096 B</code> and elapsed time <code>&lt; 7d</code>), so at Day 6.5 <strong>0 segments were deleted</strong> even with <code>retention.ms=3d</code> (the Day 0 record was already <code>6.5 days</code> old). When a new write arrived on Day 7.0, <code>segment.ms=7d</code> finally rolled the segment — but the closed segment's <code>maxTimestamp</code> was Day 6, so at Day 8.5 (<code>age(maxTs)=2.5d &le; 3d</code>) it was <em>still</em> alive! Thus a record on a quiet topic can survive up to roughly <strong><code>segment.ms + retention.ms</code></strong> (~10 days here).</li>
  <li><strong>The per-partition math (Part C):</strong> On <code>labflow.telemetry.raw</code> (<code>24</code> partitions from <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>, <code>RF=3</code>), setting <code>retention.bytes=5 GiB</code> means <em>5 GiB per partition replica</em> plus up to <code>1 GiB</code> of the current Active Segment (<code>6 GiB</code> peak per replica). Across the cluster that is <code>24 &times; 3 &times; 6 = 432 GiB</code> (~<code>144.0 GiB/broker</code>) — <strong>86.4&times;</strong> larger than the naive "5 GiB for the whole topic" assumption!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming <code>retention.bytes</code> caps the whole topic (or leaving it at <code>-1</code> unlimited).</strong> If you leave <code>retention.bytes=-1</code> and rely only on <code>retention.ms=7 days</code>, a runaway producer loop or traffic spike can fill every broker disk in three hours — days before <code>retention.ms</code> ever triggers! Conversely, if you set <code>retention.bytes=5 GiB</code> on a 24-partition, <code>RF=3</code> topic without multiplying by <code>P &times; RF</code>, you silently commit <code>432 GiB</code> of cluster storage. Always compute <code>P &times; RF &times; (retention.bytes + segment.bytes)</code> against real broker disk capacity, and pair <code>retention.ms</code> with a deliberate <code>retention.bytes</code> safety brake.</p></div>

<h3>2. Log compaction (<code>cleanup.policy=compact</code>): turning a log into a state table</h3>
<p>Time-based deletion works great for event streams (bookings, telemetry, audit logs), where you only care about the last few days. But what if you need a topic that always preserves the <strong>current state of every entity forever</strong> — for example:</p>
<ul>
  <li>Kafka's own internal <code>__consumer_offsets</code> topic (stores the latest committed offset for every <code>(group, topic, partition)</code>, paired with <code>offsets.retention.minutes=10080</code>).</li>
  <li>Schema Registry's internal <code>_schemas</code> topic (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>), which must never lose a registered schema ID even if nobody edited it for three years.</li>
  <li>Our LabFlow topic <code>labflow.equipment.state</code> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>), which holds the current status, room, and battery level of every lab instrument keyed by <code>equipmentId</code>.</li>
</ul>
<p>If <code>EQP-001</code> changes status 5,000 times over a semester, you cannot use <code>cleanup.policy=delete</code> with 7-day retention — an instrument that sat untouched in a cabinet for 10 days would vanish completely! Instead, Kafka gives you <strong>Log Compaction (<code>cleanup.policy=compact</code>)</strong>. Think of it like a lab equipment directory binder: instead of keeping every historical change slip forever, a clerk periodically copies the binder into a neat volume keeping <strong>only the latest entry for each <code>equipmentId</code></strong>.</p>

<p>Inside every compacted partition, Kafka divides the segments into three distinct regions:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Active Segment (tail)</span><span class="lz-v">Currently accepting new appends. <strong>NEVER touched by log compaction</strong> — so keys written here can temporarily have duplicates alongside older segments until this segment rolls.</span></div>
  <div class="lz-layer"><span class="lz-k">Dirty Head (closed, uncompacted)</span><span class="lz-v">Closed segments appended since the last compaction pass. Holds multiple superseded updates per key. Measured by <code>dirtyBytes</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Clean Tail (closed, compacted)</span><span class="lz-v">Segments already rewritten by the Log Cleaner. Holds at most one surviving record per key (within this region), keeping original offsets (now with gaps) and relative order intact.</span></div>
</div>

<p>How does Kafka's background <strong>Log Cleaner</strong> thread pool decide when and how to compact a partition?</p>
<ol>
  <li><strong>Dirty ratio trigger (<code>min.cleanable.dirty.ratio=0.5</code> default):</strong> The cleaner calculates <code>dirtyRatio = dirtyBytes / (cleanBytes + dirtyBytes)</code> across closed segments (excluding the Active Segment). Once <code>dirtyRatio &gt;= min.cleanable.dirty.ratio</code> (default <code>0.5</code>, i.e., 50% dirty), the partition becomes eligible for cleaning. Lower ratio = cleaner disk, more broker I/O; higher ratio = less I/O, more stale duplicates sitting on disk. You can also delay compaction for a minimum window via <code>min.compaction.lag.ms</code> (default <code>0</code>) or enforce an upper bound via <code>max.compaction.lag.ms</code> (default <code>Long.MAX_VALUE</code> / unlimited).</li>
  <li><strong>Phase 1 — Build an in-memory Offset Map:</strong> The cleaner scans the <em>Dirty Head</em> and builds a compact hash map storing <code>hash(key) &rarr; highestOffset</code>.</li>
  <li><strong>Phase 2 — Recopy segments cleanly:</strong> The cleaner scans from the start of the <em>Clean Tail</em> through the <em>Dirty Head</em> and writes new compacted segment files, keeping a record only if its offset equals the highest offset seen for that key (or the key was not updated in the Dirty Head). Then it atomically swaps the new clean segments in and unlinks the old ones.</li>
</ol>

<p>Memorize these <strong>three golden rules (and limits)</strong> of compacted topics:</p>
<ul>
  <li><strong>Non-null key is mandatory:</strong> Every record sent to a compacted topic <em>must</em> have a non-null key; otherwise the broker rejects the write (compaction cannot deduplicate keys that do not exist!).</li>
  <li><strong>Offsets never renumber, and temporary duplicates are normal:</strong> After compaction, offsets have gaps (e.g. <code>[4, 8, 9, 10, 11]</code>) — Kafka never resets them to <code>0, 1, 2, 3, 4</code>, so existing consumer committed offsets remain valid. And because compaction runs asynchronously and never touches the Active Segment, compaction guarantees <em>"at least the latest value for every key"</em>, NOT <em>"strictly one record per key at every millisecond"</em>. Consumers reading a compacted topic must always apply records idempotently by key (e.g. <code>stateMap.set(key, value)</code> or SQL <code>UPSERT</code>).</li>
  <li><strong>Not a drop-in replacement for PostgreSQL:</strong> You cannot run <code>SELECT * FROM labflow.equipment.state WHERE room = 'B204'</code> against a Kafka broker. To query state fast, a consumer reads the compacted partition from <code>offset = 0</code> on startup to materialize a local <strong>State Table</strong> (in memory, RocksDB, or PostgreSQL) — which is the exact foundation of <strong>KTable</strong> in <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a> and read-model rebuilding in <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Lesson 8.4</a>.</li>
</ul>

<h4>Demo 2 (real runnable simulation): Clean Tail + Dirty Head + Active Segment, offset gaps, state-table rebuild, and misconfiguration failures</h4>
<p>Run Demo 2 to watch real segment files in <code>tmp/kafka-5-4-retention-compaction/labflow.equipment.state-0/</code> go through Log Compaction:</p>

<pre><code class="language-bash">node chay/kafka-5-4-retention-compaction/02-mo-phong-log-compaction-bang-trang-thai.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-5-4-retention-compaction/02-mo-phong-log-compaction-bang-trang-thai.mjs</span>
<span class="tok-comment">// Phase 1: Build Offset Map from Dirty Head (closed uncompacted segment)</span>
const offsetMap = new Map();
for (const r of segments[1].records) offsetMap.set(r.key, r.offset);

<span class="tok-comment">// Phase 2: Recopy Clean Tail + Dirty Head keeping ONLY newest offset per key (original offsets preserved!)</span>
const kept = [];
for (const s of closedSegs) {
  for (const r of s.records) {
    const newestInDirty = offsetMap.get(r.key);
    if (newestInDirty === undefined || r.offset === newestInDirty) kept.push(r);
  }
  fs.unlinkSync(s.filePath);
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng Log Cleaner trên compacted topic labflow.equipment.state.

=== PHẦN A: 3 VÙNG TRƯỚC COMPACTION (min.cleanable.dirty.ratio=0.5) ===
  - 00000000000000000000.log | CLEAN_TAIL |  5 bản ghi (offset 0..4) | 387 B
  - 00000000000000000005.log | DIRTY_HEAD |  7 bản ghi (offset 5..11) | 533 B
  - 00000000000000000012.log | ACTIVE     |  6 bản ghi (offset 12..17) | 461 B
  Tổng trước nén: 18 bản ghi, 1381 B | dirtyRatio=0.58 (533/920 B)

=== PHẦN B: SAU LƯỢT LOG COMPACTION (dirtyRatio 0.58 &gt;= 0.5 =&gt; CHẠY) ===
  - 00000000000000000000.log | CLEAN_TAIL |  5 bản ghi | offsets=[4,8,9,10,11] | 387 B
  - 00000000000000000012.log | ACTIVE     |  6 bản ghi | offsets=[12,13,14,15,16,17] | 461 B
  Tổng sau lượt : 11 bản ghi (đã dọn 7 bản cũ), 848 B (giảm 38.6%)
  Key tạm có &gt;1 bản ghi (do ACTIVE không bị nén): EQP-005(x3), EQP-003(x2), EQP-002(x2), EQP-004(x2), EQP-001(x2)

=== PHẦN C: CONSUMER MỚI ĐỌC TỪ OFFSET 0 ĐỂ DỰNG BẢNG TRẠNG THÁI (STATE TABLE) ===
  EQP-001 =&gt; offset=17 | status=LOANED      | room=B204 | battery=94%
  EQP-002 =&gt; offset=12 | status=AVAILABLE   | room=B201 | battery=99%
  EQP-003 =&gt; offset=14 | status=AVAILABLE   | room=B202 | battery=100%
  EQP-004 =&gt; offset=15 | status=RETURNED    | room=B203 | battery=60%
  EQP-005 =&gt; offset=16 | status=RETURNED    | room=B204 | battery=80%

=== PHẦN D: LƯU Ý HÀNH VI TRÊN KAFKA THẬT (chỉ mô tả, không chạy kiểm trong lượt này) ===
  1) Ghi bản ghi key=null vào compacted topic =&gt; broker Kafka thật từ chối (InvalidRecordException: Compacted topic requires non-null key).
  2) Chạy lại script này với MIN_DIRTY_RATIO=0.80 (xem Thực hành bước 2) =&gt; dirtyRatio=0.58 &lt; 0.80 =&gt; compaction sẽ KHÔNG CHẠY.</div>

<p>Notice the subtle gems in that output:</p>
<ul>
  <li>Compaction merged <code>CLEAN_TAIL</code> (5 records) + <code>DIRTY_HEAD</code> (7 records) down to <strong>5 records</strong> at original offsets <code>[4, 8, 9, 10, 11]</code> — notice offset <code>4</code> (<code>EQP-005</code>, never updated in Dirty Head) survived intact, while offsets <code>0, 1, 2, 3, 5, 6, 7</code> disappeared and total bytes dropped by <strong>38.6%</strong> (<code>1,381 B &rarr; 848 B</code>). Notice also the compacted filename: Kafka keeps the base offset of the first segment in the cleaned group (<code>00000000000000000000.log</code>), even though the first surviving record inside it now sits at offset <code>4</code>!</li>
  <li>Every key still appeared 2–3 times across the whole partition (<code>EQP-005(x3)</code>) because <code>ACTIVE</code> (offsets <code>12..17</code>) was left untouched — yet when a fresh consumer scanned from offset 0 (Part C), overwriting each key in order produced the exact, authoritative 5-device State Table!</li>
  <li><strong>Part D only describes behavior and does not execute those checks in this run:</strong> on a real Kafka broker, sending <code>key=null</code> to a compacted topic fails with <code>InvalidRecordException</code>; to actually run the <code>MIN_DIRTY_RATIO=0.80</code> case (where <code>dirtyRatio=0.58 &lt; 0.80</code> skips compaction), execute <strong>Practice Step 2</strong> at the end of this lesson.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming a compacted topic guarantees "strictly 1 record per key right now," OR increasing partitions on a compacted topic in place.</strong> First, never write a consumer that throws an error if it sees the same key twice on a compacted topic — Active Segment records and uncompacted Dirty Head records routinely produce duplicate keys until compaction catches up. Second, remember <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>: Log Compaction operates strictly <em>within a single partition</em>. If you increase <code>labflow.equipment.state</code> from 6 to 12 partitions in place, new updates for <code>EQP-001</code> hash to a different partition while the old <code>EQP-001</code> state remains forever in the original partition — creating permanent split-brain duplicates! Never alter partition counts on a compacted topic in place; migrate to a new <code>.v2</code> topic instead.</p></div>

<h3>3. Tombstones (<code>value = null</code>), <code>delete.retention.ms</code>, and the Zombie Record trap</h3>
<p>Here is the next puzzle: suppose oscilloscope <code>EQP-003</code> breaks beyond repair and the lab manager permanently decommissions it. Because Kafka is an append-only log, you cannot run <code>DELETE FROM topic WHERE key = 'EQP-003'</code>. So how do you remove a key from a compacted topic AND tell every downstream consumer to delete <code>EQP-003</code> from its local cache or database?</p>
<p>You append a special record called a <strong>Tombstone</strong>: the exact same key (<code>"EQP-003"</code>) with a <strong><code>null</code> value (<code>value = null</code>)</strong>. Think of a tombstone like pinning a red <em>"DECOMMISSIONED — REMOVE THIS ITEM"</em> slip into the lab directory binder. The clerk does <strong>not</strong> throw the red slip away immediately! Instead, the red slip stays pinned in the binder for a grace window — <strong><code>delete.retention.ms</code> (default <code>86400000</code> ms = 24 hours)</strong> — so every branch office (consumer) has time to read it and cross <code>EQP-003</code> off its own board; only after that grace window expires does the clerk throw the red slip away too.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Producer writes Tombstone: <code>{ key: "EQP-003", value: null }</code></div><div class="lz-nsub">Must be true binary <code>null</code> (0-length payload marked null in the record frame) — NOT empty string <code>""</code> or empty JSON <code>"{}"</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Compaction Pass 1 — drop old values, KEEP the Tombstone</div><div class="lz-nsub">Older versions of <code>EQP-003</code> are removed, while the Tombstone stays in the Clean Tail and is stamped with a delete horizon (<code>t_compact + delete.retention.ms</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Grace window (<code>delete.retention.ms=86400000</code>, 24h default) for live consumers</div><div class="lz-nsub">Every online consumer reads <code>{ key: "EQP-003", value: null }</code> and executes <code>DELETE</code> on its local State Table / cache / search index.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Compaction Pass 2 (after horizon) — purge the Tombstone forever</div><div class="lz-nsub">Once past the delete horizon, the next compaction removes the Tombstone itself so deleted keys do not leak disk space forever.</div></div></div>
</div>

<p>Now ask the crucial "what if" question: <strong>what happens if Consumer C was offline (maintenance, bug, or severe lag) for LONGER than <code>delete.retention.ms</code>?</strong> Consumer C already stored <code>EQP-003</code> in its local database before going down. While it slept, Compaction Pass 1 kept the tombstone, the grace window expired, and Compaction Pass 2 purged the tombstone completely. When Consumer C wakes up and resumes from its last committed offset, offset 6 (the tombstone) no longer exists — Consumer C skips right past it and <strong>never receives the delete signal</strong>. Inside Consumer C's local table, <code>EQP-003</code> lives on forever as a <strong>Zombie Record</strong>!</p>

<p>And what about the hybrid setting <strong><code>cleanup.policy=compact,delete</code></strong>? Kafka lets you combine both policies on one topic: Log Compaction deduplicates keys inside closed segments, <em>and</em> the <code>delete</code> policy still unlinks entire closed segments once they age past <code>retention.ms</code> or exceed <code>retention.bytes</code>. That hybrid mode is genuinely useful for <em>bounded-lifetime state</em> (such as temporary shopping carts or 30-day active user sessions) or strict legal retention limits (you will explore data retention laws in depth in <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>) — just remember to tighten <code>segment.ms</code> (since it defaults to 7 days, otherwise a "48-hour" draft can linger for ~9 days) and still validate an <code>expiresAt</code> field in application code because Kafka retention is segment-granular, not exact to the hour. Enabling <code>compact,delete</code> on a long-lived entity catalog like <code>labflow.equipment.state</code>, however, is a silent data-loss bomb: any active piece of equipment that has not been updated within <code>retention.ms</code> gets deleted along with its old segment!</p>

<table>
  <thead>
    <tr>
      <th>Compaction / Tombstone config</th>
      <th>Kafka 4.x default</th>
      <th>What it controls</th>
      <th>Practical tuning rule</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>min.cleanable.dirty.ratio</code></td>
      <td><code>0.5</code> (50%)</td>
      <td>Minimum <code>dirtyBytes / (cleanBytes + dirtyBytes)</code> before Log Cleaner compacts closed segments.</td>
      <td>Lower (e.g. <code>0.1–0.3</code>) for tighter disk at higher I/O; raising too high leaves stale duplicates on disk.</td>
    </tr>
    <tr>
      <td><code>delete.retention.ms</code></td>
      <td><code>86400000</code> (24 hours)</td>
      <td>How long a Tombstone (<code>value = null</code>) is preserved after compaction sees it before being purged.</td>
      <td>Set longer than your worst consumer downtime/maintenance window (e.g. <code>604800000</code> = 7 days for critical state topics).</td>
    </tr>
    <tr>
      <td><code>segment.ms</code></td>
      <td><code>604800000</code> (7 days)</td>
      <td>Max time before a new write rolls the Active Segment so it becomes eligible for compaction/deletion.</td>
      <td>Tighten to <code>86400000</code> (1 day) on quiet compacted topics or <code>3600000</code> (1 hour) on short-lived <code>compact,delete</code> topics.</td>
    </tr>
    <tr>
      <td><code>min.compaction.lag.ms</code> / <code>max.compaction.lag.ms</code></td>
      <td><code>0</code> / <code>Long.MAX_VALUE</code></td>
      <td>Minimum / maximum wait before a record becomes eligible for compaction.</td>
      <td>Increase <code>min.compaction.lag.ms</code> if downstream consumers need time to read intermediate state transitions.</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 (real runnable simulation): Two-phase Tombstone lifecycle, Zombie Record on Consumer C, and the <code>compact,delete</code> data-loss trap</h4>
<p>Run Demo 3 to watch Consumer A, Consumer B, and Consumer C diverge — and watch <code>compact,delete</code> wipe two active lab instruments:</p>

<pre><code class="language-bash">node chay/kafka-5-4-retention-compaction/03-mo-phong-tombstone-va-zombie-record.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/kafka-5-4-retention-compaction/03-mo-phong-tombstone-va-zombie-record.mjs</span>
if (r.value === null) {
  <span class="tok-comment">// First compaction stamps deleteHorizon = now + delete.retention.ms</span>
  const horizon = r.deleteHorizonHour ?? nowHour + deleteRetentionHours;
  if (nowHour &gt;= horizon) {
    purgedTombstone++;
    continue; <span class="tok-comment">// Phase 2: past delete.retention.ms -&gt; purge tombstone permanently</span>
  }
  keptTombstone++;
  out.push({ ...r, deleteHorizonHour: horizon });
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng vòng đời Tombstone, Zombie Record và compact,delete.

=== PHẦN A: VÒNG ĐỜI 2 PHA CỦA TOMBSTONE (delete.retention.ms=24h) ===
Ban đầu: 8 bản ghi, có Tombstone cho EQP-003 ở offset=6 (t=6h).
Consumer C đã đọc tới offset 5 (có EQP-003 trong bảng cục bộ) rồi dừng bảo trì lúc t=6h.

[t=10h] Lượt Compaction 1: bỏ 3 bản cũ, GIỮ 1 tombstone (offset=6, giữ tới t=34h), xoá hẳn 0 tombstone.
[t=12h] Consumer A (online) đọc log: có EQP-003 không? KHÔNG (ĐÚNG — đã nhận tombstone offset=6)
[t=42h] Lượt Compaction 2: bỏ 0 bản cũ, giữ 0 tombstone, XOÁ VĨNH VIỄN 1 tombstone.

So sánh bảng trạng thái 3 consumer tại t=42h (sự thật: EQP-003 ĐÃ BỊ XOÁ):
  - Consumer A (online liên tục)    : [EQP-001, EQP-002, EQP-004, EQP-005] =&gt; KHỚP
  - Consumer B (mới đọc từ offset 0): [EQP-001, EQP-002, EQP-004, EQP-005] =&gt; KHỚP
  - Consumer C (offline 36h, đọc tiếp từ offset 6, nhận 0 tombstone): [EQP-001, EQP-002, EQP-003, EQP-004, EQP-005] =&gt; ZOMBIE RECORD! (EQP-003 sống ma!)

=== PHẦN B: BẪY CẤU HÌNH LAI cleanup.policy=compact,delete (retention.ms=7d) ===
  - 00000000000000000000.log | tuổi=9d &gt; 7d =&gt; BỊ CHÍNH SÁCH delete UNLINK!
  - 00000000000000000040.log | tuổi=2d &lt;= 7d =&gt; CÒN SỐNG
  Hậu quả trên bảng trạng thái ở Ngày 10: MẤT 2 thiết bị đang hoạt động (EQP-001 (tủ an toàn ít sửa), EQP-004 (máy ly tâm)), chỉ còn 2 thiết bị.</div>

<p>Compare the three consumers at <code>t = 42h</code>: <strong>Consumer A</strong> (online) saw offset 6 and deleted <code>EQP-003</code>; <strong>Consumer B</strong> (fresh boot from offset 0) never saw <code>EQP-003</code> at all — both match ground truth. Only <strong>Consumer C</strong> (offline <code>36h &gt; 24h</code>) received <code>0</code> tombstones and kept <code>EQP-003</code> alive forever! In Part B, turning on <code>compact,delete</code> with <code>retention.ms=7d</code> erased two completely healthy lab instruments (<code>EQP-001</code> and <code>EQP-004</code>) simply because nobody edited them for 9 days.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Sending <code>""</code> or <code>"{}"</code> instead of <code>null</code> as a tombstone, or setting <code>delete.retention.ms</code> shorter than your weekend maintenance window.</strong> First, in Kafka's binary protocol a tombstone is specifically a <em>null</em> value (<code>null</code> in Java/KafkaJS). Serializing an empty JSON object <code>"{}"</code> or empty string <code>""</code> writes a non-null payload of 0–2 bytes — Kafka treats it as a valid state update and keeps it forever instead of deleting the key! Second, if your team takes a consumer service offline over a 48-hour weekend upgrade while <code>delete.retention.ms</code> is only 24 hours, that service wakes up with Zombie Records. Size <code>delete.retention.ms</code> generously (e.g., 7 days for critical state topics) and alert on consumer lag well before it approaches <code>delete.retention.ms</code>.</p></div>

<h3>4. Real Apache Kafka 4.x CLI commands, Node.js (KafkaJS), and Spring Kafka code</h3>
<p><em>(The CLI commands and client code below are not executed in this lesson — they require a local Kafka 4.4.0 broker set up in <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a>; the equivalent retention, compaction, and tombstone behaviors were executed in Demos 1–3 above.)</em></p>

<h4>Creating and dynamically tuning retention &amp; compaction via Kafka 4.x CLI</h4>
<pre><code class="language-bash"><span class="tok-comment"># 1) High-volume telemetry topic: delete policy with BOTH time (3d) and per-partition size brake (5 GiB)</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.telemetry.raw --partitions 24 --replication-factor 3 &#92;
  --config cleanup.policy=delete &#92;
  --config retention.ms=259200000 &#92;
  --config retention.bytes=5368709120 &#92;
  --config min.insync.replicas=2

<span class="tok-comment"># 2) State-table topic: compact policy with smaller segment (100 MiB) &amp; 1-day roll so quiet keys compact promptly,</span>
<span class="tok-comment">#    plus 7-day tombstone retention so weekend outages do not create zombie records</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.equipment.state --partitions 6 --replication-factor 3 &#92;
  --config cleanup.policy=compact &#92;
  --config segment.bytes=104857600 &#92;
  --config segment.ms=86400000 &#92;
  --config delete.retention.ms=604800000 &#92;
  --config min.cleanable.dirty.ratio=0.5 &#92;
  --config min.insync.replicas=2

<span class="tok-comment"># 3) Inspect and dynamically alter retention WITHOUT restarting brokers (e.g., emergency disk relief)</span>
docker exec -it kafka /opt/kafka/bin/kafka-configs.sh &#92;
  --bootstrap-server localhost:9092 --describe --entity-type topics --entity-name labflow.telemetry.raw

docker exec -it kafka /opt/kafka/bin/kafka-configs.sh &#92;
  --bootstrap-server localhost:9092 --alter --entity-type topics --entity-name labflow.telemetry.raw &#92;
  --add-config retention.ms=86400000</code></pre>
<p>When you run <code>kafka-configs.sh --describe</code> on your own machine, Kafka prints a <code>Dynamic configs for topic ...</code> line listing every topic-level override (such as <code>retention.ms=259200000</code>, <code>cleanup.policy=compact</code>) along with whether each config is <code>DYNAMIC_TOPIC_CONFIG</code>. Tip: if you ever need to wipe a dev/staging <code>delete</code> topic cleanly without deleting and recreating the topic (preserving ACLs and partition count), you can temporarily alter <code>retention.ms=1000</code>, wait for the retention sweep to unlink closed segments, and then restore <code>retention.ms=604800000</code>.</p>

<h4>Node.js (TypeScript / KafkaJS): publishing state updates + Tombstones (<code>value: null</code>) and rebuilding a local State Table</h4>
<p><em>(Check KafkaJS vs <code>@confluentinc/kafka-javascript</code> maintenance activity on GitHub/npm before picking a Node.js client for production — covered in detail in <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>.)</em></p>
<pre><code class="language-typescript"><span class="tok-comment">// Not executed here — requires local Kafka broker (Lesson 0.2) + kafkajs installed</span>
import crypto from 'node:crypto';
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-equipment-svc', brokers: ['localhost:9092'] });
const producer = kafka.producer({ idempotent: true });

export async function startEquipmentProducer() {
  await producer.connect(); <span class="tok-comment">// Connect once on startup, reuse across the app lifecycle</span>
}

export async function stopEquipmentProducer() {
  await producer.disconnect();
}

export async function upsertEquipmentState(equipmentId: string, state: object) {
  await producer.send({
    topic: 'labflow.equipment.state',
    acks: -1, <span class="tok-comment">// acks=all</span>
    messages: [{ key: equipmentId, value: JSON.stringify(state) }],
  });
}

<span class="tok-comment">// Tombstone: key MUST be non-null, value MUST be literal null (NOT "" or "{}")</span>
export async function deleteEquipmentState(equipmentId: string) {
  await producer.send({
    topic: 'labflow.equipment.state',
    acks: -1,
    messages: [{ key: equipmentId, value: null }],
  });
}

<span class="tok-comment">// In-memory State Table rebuilt from offset 0 on EVERY startup:</span>
<span class="tok-comment">// Use a unique groupId per startup/instance (or explicitly seek all partitions to offset 0)</span>
<span class="tok-comment">// and disable autoCommit so ephemeral startup groups do not pollute __consumer_offsets.</span>
const stateTable = new Map&lt;string, Record&lt;string, unknown&gt;&gt;();
export async function startStateReader() {
  const instanceId = process.env.HOSTNAME ?? 'local';
  const consumer = kafka.consumer({
    groupId: 'cg.inventory-cache.' + instanceId + '-' + crypto.randomUUID(),
  });
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.equipment.state', fromBeginning: true });
  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ message }) =&gt; {
      if (!message.key) return;
      const key = message.key.toString('utf8');
      if (message.value === null) {
        stateTable.delete(key); <span class="tok-comment">// Tombstone -&gt; delete from local state</span>
      } else {
        stateTable.set(key, JSON.parse(message.value.toString('utf8')));
      }
    },
  });
}</code></pre>
<p><strong>Why NOT a fixed <code>groupId</code> for an in-memory <code>Map</code>?</strong> Two critical reasons: (1) <code>fromBeginning: true</code> only applies when a consumer group has <em>no committed offset yet</em> — after a restart, RAM is wiped empty while Kafka remembers the old committed offset, so a fixed <code>groupId</code> resumes from the tail and leaves your in-memory table almost empty; (2) when you run multiple service instances sharing one <code>groupId</code>, Kafka splits the 6 partitions across instances, so each machine holds only a partial slice of the catalog! Giving every startup/instance a unique <code>groupId</code> (with <code>autoCommit: false</code>) — or explicitly seeking every assigned partition back to offset <code>0</code> on startup — guarantees every instance rebuilds the full in-memory State Table cleanly.</p>

<h4>Java / Spring Boot (Spring for Apache Kafka): <code>TopicBuilder.compact()</code>, sending a Tombstone, and nullable <code>@Payload</code></h4>
<pre><code class="language-java"><span class="tok-comment">// Not executed here — requires Spring Boot + spring-kafka + local Kafka broker (Lessons 0.2 &amp; 6.1)</span>
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.config.TopicConfig;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Service;

@Configuration
public class EquipmentTopicConfig {
  @Bean
  public NewTopic equipmentStateTopic() {
    return TopicBuilder.name("labflow.equipment.state")
        .partitions(6)
        .replicas(3)
        .compact() <span class="tok-comment">// sets cleanup.policy=compact</span>
        .config(TopicConfig.SEGMENT_BYTES_CONFIG, "104857600")
        .config(TopicConfig.SEGMENT_MS_CONFIG, "86400000")
        .config(TopicConfig.DELETE_RETENTION_MS_CONFIG, "604800000")
        .config(TopicConfig.MIN_IN_SYNC_REPLICAS_CONFIG, "2")
        .build();
  }
}

@Service
public class EquipmentStateService {
  private final KafkaTemplate&lt;String, String&gt; kafkaTemplate;
  public EquipmentStateService(KafkaTemplate&lt;String, String&gt; kafkaTemplate) {
    this.kafkaTemplate = kafkaTemplate;
  }

  public void publishTombstone(String equipmentId) {
    <span class="tok-comment">// Passing null value emits a Kafka tombstone record for this key</span>
    kafkaTemplate.send("labflow.equipment.state", equipmentId, (String) null);
  }

  <span class="tok-comment">// Fixed groupId + auto.offset.reset=earliest: suitable when writing to a DURABLE database (e.g. PostgreSQL).</span>
  <span class="tok-comment">// Without auto.offset.reset=earliest (default is latest), a brand-new group skips all existing compacted state!</span>
  @KafkaListener(
      topics = "labflow.equipment.state",
      groupId = "cg.inventory-db.equipment-state",
      properties = "auto.offset.reset=earliest")
  public void onStateChange(
      @Header(KafkaHeaders.RECEIVED_KEY) String equipmentId,
      @Payload(required = false) String payloadJson) {
    if (payloadJson == null) {
      <span class="tok-comment">// Tombstone received -&gt; remove equipmentId from durable read DB</span>
      removeLocalEquipment(equipmentId);
      return;
    }
    upsertLocalEquipment(equipmentId, payloadJson);
  }
}</code></pre>
<p><strong>Durable DB vs. RAM cache rule for Spring <code>@KafkaListener</code>:</strong> Always set <code>properties = "auto.offset.reset=earliest"</code> (Kafka defaults to <code>latest</code>, which causes a new consumer group to skip the entire existing compacted state). And notice the architectural split: a fixed <code>groupId</code> works here <em>only</em> because <code>upsertLocalEquipment</code>/<code>removeLocalEquipment</code> persists into a shared <strong>durable database</strong> (such as PostgreSQL) that survives restarts. If your Spring service keeps state in an <strong>in-memory RAM cache</strong> instead, you must rebuild from offset <code>0</code> on every startup across all partitions (using a unique per-instance/startup <code>groupId</code> or implementing <code>ConsumerSeekAware</code> to <code>seekToBeginning</code>).</p>

<h4>LabFlow retention &amp; compaction blueprint (completing our Chapter 5 topic map)</h4>
<table>
  <thead>
    <tr>
      <th>LabFlow Topic (from Lesson 5.2)</th>
      <th><code>cleanup.policy</code></th>
      <th>Retention / Compaction tuning</th>
      <th>Reasoning</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>labflow.booking.events</code></td>
      <td><code>delete</code></td>
      <td><code>retention.ms=604800000</code> (7d), <code>retention.bytes=2 GiB/part</code></td>
      <td>Standard replay window for debugging &amp; new analytics consumers; <code>6 &times; 3 &times; 3 GiB = 54 GiB</code> max cluster ceiling.</td>
    </tr>
    <tr>
      <td><code>labflow.loan.events</code></td>
      <td><code>delete</code></td>
      <td><code>retention.ms=604800000</code> (7d), <code>retention.bytes=5 GiB/part</code></td>
      <td>Core business event stream; long-term billing/audit history is archived to PostgreSQL/object storage via Sink (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a>).</td>
    </tr>
    <tr>
      <td><code>labflow.equipment.state</code></td>
      <td><code>compact</code></td>
      <td><code>segment.bytes=100 MiB</code>, <code>segment.ms=1d</code>, <code>delete.retention.ms=7d</code></td>
      <td>Authoritative snapshot per <code>equipmentId</code>; never add <code>delete</code> policy so quiet instruments survive indefinitely; 7-day tombstone window prevents zombies.</td>
    </tr>
    <tr>
      <td><code>labflow.telemetry.raw</code></td>
      <td><code>delete</code></td>
      <td><code>retention.ms=259200000</code> (3d), <code>retention.bytes=5 GiB/part</code></td>
      <td>Highest write volume; aggressive 3-day cap + per-partition byte brake protects broker disks.</td>
    </tr>
    <tr>
      <td><code>labflow.notification.dlq</code></td>
      <td><code>delete</code></td>
      <td><code>retention.ms=2592000000</code> (30d), <code>retention.bytes=1 GiB/part</code></td>
      <td>Tiny volume; 30-day window gives engineers ample time to diagnose bugs and replay dead-letter records (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Lesson 4.4</a>).</td>
    </tr>
  </tbody>
</table>

<h3>5. "What if…", real-world evidence with sources, lessons from cuongthai.com, and the attacker's angle</h3>

<h4>Four "What if…" scenarios you will hit in backend work</h4>
<ol>
  <li><strong>What if a consumer was offline longer than <code>delete.retention.ms</code> and already has Zombie Records?</strong> Simply resuming from its committed offset cannot fix the missing tombstones. You must wipe (truncate/rebuild) that consumer's local state store and reset its consumer group offset back to <code>earliest</code> (offset <code>0</code>) so it rebuilds a clean State Table from the current compacted log.</li>
  <li><strong>What if a quiet compacted topic (say 10 MiB/week) keeps the defaults <code>segment.bytes=1 GiB</code> and <code>segment.ms=604800000</code> (7 days)?</strong> Because <code>segment.ms</code> defaults to 7 days, the Active Segment does <em>not</em> stay open for months as long as writes keep arriving — once a write lands 7 days after the segment's first record, Kafka rolls it. Still, 7 days is a long delay before the Active Segment becomes eligible for compaction (and on a <code>delete</code> topic, records can survive up to roughly <strong><code>segment.ms + retention.ms</code></strong> before deletion!). Lower both <code>segment.bytes</code> (e.g., 50–100 MiB) and <code>segment.ms</code> (e.g., <code>86400000</code> = 1 day) on low-traffic compacted topics so segments roll and compact promptly.</li>
  <li><strong>What if a user invokes "Right to be Forgotten" (GDPR / personal data deletion — you will study this in <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>) on data already inside Kafka?</strong> On a <code>delete</code> topic, you cannot delete one line out of a closed segment — you either keep retention shorter than your compliance window or avoid putting raw PII in Kafka. On a <code>compact</code> topic, you emit a Tombstone and ensure <code>segment.ms + delete.retention.ms</code> finishes inside your SLA. For long-lived immutable event logs, production teams use <strong>crypto-shredding</strong>: encrypt each user's PII with a per-user key stored in an external key vault; to erase that user, delete the encryption key so every historical Kafka record for that user becomes unreadable ciphertext without touching immutable segments.</li>
  <li><strong>What if broker disk hits 90% in production at 02:00 AM?</strong> Never manually run <code>rm -rf</code> on <code>.log</code> files inside a broker's data directory (that corrupts partition metadata and crashes the broker!). Instead, use <code>kafka-configs.sh --alter</code> to dynamically lower <code>retention.ms</code> (or set a tighter <code>retention.bytes</code>) on non-critical high-volume topics such as <code>labflow.telemetry.raw</code> so Kafka cleanly unlinks oldest closed segments within minutes while staying online.</li>
</ol>

<h4>Real-world evidence with official sources</h4>
<p>In two official Cloudflare engineering posts — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (19/07/2022, describing 14 clusters and ~330 nodes in production since 2014 processing over 1 trillion inter-service messages) and <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em> (24/01/2023) — Cloudflare reports a concrete production operational finding: for Kafka consumers running on Kubernetes, legacy liveness checks that only verify a live connection to the broker still report a stalled consumer as "healthy"; Cloudflare therefore switched liveness checks to monitor whether committed offsets/lag actually advance so Kubernetes automatically restarts stuck consumers.</p>
<p><strong>Connecting this to our lesson (lesson inference, not claimed by Cloudflare's post):</strong> once you combine that failure mode with Kafka's storage lifecycle, the downstream hazard is obvious — if a silently stalled consumer goes undetected longer than <code>retention.ms</code> on a <code>delete</code> topic, the broker unlinks unread segments and the consumer loses data permanently; on a <code>compact</code> topic, stalling past <code>delete.retention.ms</code> causes it to miss purged tombstones and accumulate Zombie Records.</p>

<div class="note-ct">
  <p><strong>Real operational lessons from cuongthai.com (exact recorded incidents):</strong></p>
  <ul>
    <li><strong>Disk exhaustion is never theoretical (18/08/2026):</strong> A production deploy failed mid-flight with <code>no space left on device</code> (VPS disk dropped to 1.8 GB during a Next.js build), and Docker build cache had previously grown to 7.6 GB on the same disk hosting PostgreSQL — forcing a weekly scheduled disk-cleanup job (GitHub Actions cron) as a safety rail. In Kafka, leaving <code>retention.bytes=-1</code> is the exact same gamble: a traffic surge can fill the broker disk long before 7 days elapse. Always pair <code>retention.ms</code> with a calculated <code>retention.bytes</code> safety cap.</li>
    <li><strong>Dev/test pollution sticks forever on compacted topics:</strong> Running local tests with production Cloudflare R2 credentials left garbage files in the production bucket until cleaned manually. On a Kafka <code>compact</code> topic (which has no time-based expiration!), test keys written to a production cluster will <em>never</em> auto-expire after 7 days — you must explicitly emit a Tombstone for every polluted key to erase them!</li>
  </ul>
</div>

<h4>The attacker's angle (hypothetical scenarios — not attributed to any named company)</h4>
<ul>
  <li><strong>Hypothetical scenario 1 — Disk Exhaustion (Log Flooding) DoS:</strong> Suppose a public API writes user telemetry into a Kafka topic whose <code>retention.bytes</code> was left at default <code>-1</code> and <code>retention.ms=7 days</code>. An attacker floods the endpoint with near-maximum-size payloads, filling 100% of broker disk in a few hours; brokers stop accepting writes across <em>all</em> topics on the cluster (not just the attacked topic). <strong>Defense:</strong> Rate-limit at the API edge, cap <code>max.message.bytes</code>, enable Kafka producer quotas, and always set <code>retention.bytes</code> (sized with <code>P &times; RF</code>) on high-volume topics so one noisy topic cannot starve critical topics of disk space.</li>
  <li><strong>Hypothetical scenario 2 — High-Cardinality Key Flooding or Forged Tombstones on a Compacted Topic:</strong> On a compacted topic without proper validation or ACLs (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>), an attacker who injects unique random UUID keys (infinite cardinality) defeats compaction completely so disk grows unbounded; worse, a compromised service with excessive <code>WRITE</code> ACLs can publish forged Tombstones (<code>{ key: "EQP-001", value: null }</code>), wiping live inventory or feature flags from every downstream service's cache! <strong>Defense:</strong> Restrict compacted topic keys to bounded domain IDs, enforce least-privilege per-topic <code>WRITE</code> ACLs so only the single owning service can write or delete keys, and alert on unexpected partition size growth or tombstone spikes (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>).</li>
</ul>

<h3>How companies do this in practice</h3>
<ul>
  <li><strong>Two-brake retention policy in GitOps:</strong> Every <code>delete</code> topic declared in Terraform/GitOps (you will study IaC workflows in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>) must specify both <code>retention.ms</code> (business replay need) and <code>retention.bytes</code> (disk safety cap reviewed against <code>P &times; RF</code>). Pull requests that leave <code>retention.bytes=-1</code> on high-volume topics are rejected in review.</li>
  <li><strong>Clear separation of Event Streams vs. State Topics:</strong> Platform teams tag every topic in the Event Catalog as either <code>delete</code> (immutable facts with bounded replay window; long-term cold storage goes to S3/R2 via Kafka Connect Sink in <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Lesson 7.4</a>) or <code>compact</code> (entity snapshots with bounded key cardinality and explicit <code>delete.retention.ms</code>).</li>
  <li><strong>Monitoring the Log Cleaner thread &amp; retention headroom:</strong> SRE dashboards (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) alert immediately if Kafka's Log Cleaner thread dies (JMX <code>kafka.log:type=LogCleaner,name=DeadThreadCount &gt; 0</code> — a notorious silent failure where compaction stops and disks quietly fill up!), if broker disk exceeds 70–75%, or if any consumer group's lag approaches a fraction of <code>retention.ms</code> or <code>delete.retention.ms</code>.</li>
  <li><strong>Pre-approved emergency disk runbook:</strong> On-call engineers keep a tiered runbook listing which non-critical topics (raw telemetry, debug logs) may have <code>retention.ms</code> lowered dynamically via <code>kafka-configs.sh</code> during a disk emergency, and which topics (<code>__consumer_offsets</code>, <code>_schemas</code>, compacted state topics) are strictly off-limits.</li>
</ul>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] If Kafka is a message queue, why doesn't a message disappear right after a consumer reads it? How does Kafka avoid running out of disk?</strong>
    <br><em>Sample answer:</em> Kafka is an append-only distributed log, not a traditional delete-on-ack queue, so multiple consumer groups can read independently and replay history. To cap disk usage, Kafka deletes expired closed segments via <code>cleanup.policy=delete</code> (<code>retention.ms</code> — default 7 days — and/or per-partition <code>retention.bytes</code>) or deduplicates old values per key via <code>cleanup.policy=compact</code>.
    <br><em>Follow-up "why":</em> "Does Kafka delete individual expired records inside a segment?" &rarr; No, it deletes whole closed segments in O(1) via file <code>unlink()</code> only after the segment's newest record (<code>maxTimestamp</code>) exceeds <code>retention.ms</code>.
    <br><em>Common mistake:</em> Saying "Kafka deletes messages after all consumer groups commit their offset" (broker retention is completely independent of consumer offsets!).</li>
  <li><strong>[Junior] You set <code>retention.bytes=5 GiB</code> on a topic with 24 partitions and <code>RF=3</code>. Roughly how much disk space can that topic consume across the cluster?</strong>
    <br><em>Sample answer:</em> <code>retention.bytes</code> is enforced <strong>per partition replica</strong>, and Kafka also keeps the current Active Segment (up to <code>segment.bytes</code>, default 1 GiB) on top. So each replica can reach ~<code>6 GiB</code>, meaning <code>24 &times; 3 &times; 6 = 432 GiB</code> across the cluster (~<code>144 GiB</code> per broker on a 3-broker cluster).
    <br><em>Follow-up "why":</em> "Why can a record on a quiet topic with <code>retention.ms=3 days</code> still sit on disk for up to ~9–10 days?" &rarr; Because <code>segment.bytes</code> defaults to 1 GiB and <code>segment.ms</code> defaults to <strong>7 days</strong> (<code>604800000</code> ms). While occasional writes keep arriving inside the 7-day window without filling 1 GiB, the Active Segment stays open; when it finally rolls around Day 7, its <code>maxTimestamp</code> is near Day 7, so <code>retention.ms=3 days</code> counts 3 more days from that <code>maxTimestamp</code> — meaning a record can live up to roughly <strong><code>segment.ms + retention.ms</code></strong> (~10 days). Lowering <code>segment.ms</code> shrinks that bound.
    <br><em>Common mistake:</em> Treating <code>retention.bytes</code> as a topic-wide total (underestimating disk by 10&times;–100&times;!).</li>
  <li><strong>[Mid-level, 1–2 years] How does log compaction work internally, what is a tombstone, and why does <code>delete.retention.ms</code> exist?</strong>
    <br><em>Sample answer:</em> A compacted partition has a Clean Tail, a Dirty Head, and an Active Segment (never compacted). When <code>dirtyBytes / (cleanBytes + dirtyBytes) &gt;= min.cleanable.dirty.ratio</code> (default <code>0.5</code>), the Log Cleaner builds an offset map of the Dirty Head and rewrites closed segments keeping only the latest offset per key (preserving original offsets with gaps and keeping the first cleaned segment's base offset filename). Deleting a key requires producing a <strong>tombstone</strong> (same key, literal <code>null</code> value). Compaction runs in two phases: first it removes old values while keeping the tombstone for <code>delete.retention.ms</code> (default <code>86400000</code> ms = 24 hours) so online consumers can observe the delete; after that horizon expires, a later compaction purges the tombstone itself.
    <br><em>Follow-up "why":</em> "What happens if a consumer stays down longer than <code>delete.retention.ms</code>?" &rarr; It misses the purged tombstone and retains a <strong>Zombie Record</strong> in its local state store; recovery requires wiping local state and replaying from offset 0.
    <br><em>Common mistake:</em> Claiming a compacted topic guarantees strictly 1 record per key at all times (Active Segment and uncompacted Dirty Head can hold duplicates), or suggesting sending <code>""</code>/<code>"{}"</code> as a tombstone.</li>
  <li><strong>[Senior, 3+ years] A team proposes enabling <code>cleanup.policy=compact,delete</code> with <code>retention.ms=7 days</code> on a user-profile topic to save disk, AND wants to scale it from 6 to 12 partitions next month. What two architectural failures will hit them, and how would you redesign it?</strong>
    <br><em>Sample answer:</em> Failure 1: With <code>compact,delete</code> and 7-day retention, any active user who does not edit their profile for 7 days sits inside an old closed segment that <code>delete</code> unlinks — silently erasing valid user profiles! Failure 2: Increasing partitions from 6 to 12 in place changes <code>murmur2(userId) % N</code>, routing future updates to a new partition while old state stays forever in the old partition — breaking per-partition compaction and causing split-brain state. Redesign: keep pure <code>cleanup.policy=compact</code> (with tuned <code>segment.bytes</code>, <code>segment.ms</code>, and generous <code>delete.retention.ms</code>), never alter partition count in place (migrate via a clean <code>.v2</code> topic if scaling is truly required), and if data privacy demands deletion, emit tombstones or use crypto-shredding rather than time-expiring live profiles.
    <br><em>Follow-up "why":</em> "When IS <code>compact,delete</code> actually the right choice?" &rarr; Only for bounded-lifetime state where keys older than <code>retention.ms</code> are genuinely supposed to expire (such as temporary sessions, ephemeral caches, or short-lived cart state) — paired with a tight <code>segment.ms</code> and an application-level <code>expiresAt</code> check since segment retention is not exact to the hour.
    <br><em>Common mistake:</em> Thinking <code>compact,delete</code> only deletes superseded duplicate versions after 7 days (in reality, <code>delete</code> drops entire aged segments, including the sole surviving latest value of quiet keys!).</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Tighten retention and test the exact <code>retention.bytes</code> threshold:</strong> First run <code>RETENTION_DAYS=2 RETENTION_BYTES=1500 PARTITIONS=12 RF=3 RETENTION_GB_PER_PART=10 node chay/kafka-5-4-retention-compaction/01-mo-phong-retention-thoi-gian-va-dung-luong.mjs</code>. Observe that <code>retention.ms=2d</code> deletes 2 segments leaving <code>1975 B</code>, and because the excess (<code>1975 - 1500 = 475 B</code>) is smaller than <code>000025.log</code> (<code>948 B</code>), <code>retention.bytes=1500</code> deletes <strong>0</strong> segments — leaving <code>3</code> segments (<code>1975 B</code>, <code>Log-Start-Offset=25</code>) while the cluster ceiling reaches <code>12 &times; 3 &times; (10+1) = 396 GiB</code> (<code>39.6x</code>). Next, lower <code>RETENTION_BYTES=1000</code> (so excess <code>975 B &ge; 948 B</code>) and re-run to watch <code>retention.bytes</code> unlink <code>000025.log</code>, leaving <code>2</code> segments (<code>1027 B</code>, <code>Log-Start-Offset=37</code>).</li>
    <li><strong>Trigger the misconfigured dirty-ratio trap:</strong> Run <code>MIN_DIRTY_RATIO=0.80 node chay/kafka-5-4-retention-compaction/02-mo-phong-log-compaction-bang-trang-thai.mjs</code>. Confirm that because <code>dirtyRatio=0.58 &lt; 0.8</code>, compaction is skipped completely (<code>0</code> old records removed, <code>0.0%</code> saved) and stale records stay on disk.</li>
    <li><strong>Fix the Zombie Record and the <code>compact,delete</code> loss:</strong> Run <code>DELETE_RETENTION_HOURS=48 CONSUMER_C_DOWN_HOURS=36 HYBRID_RETENTION_DAYS=14 node chay/kafka-5-4-retention-compaction/03-mo-phong-tombstone-va-zombie-record.mjs</code>. Verify that extending <code>delete.retention.ms</code> to <code>48h</code> lets Consumer C wake up at <code>36h</code>, receive <code>1</code> tombstone, and match Consumer A and B (zero zombies!), while raising hybrid retention to <code>14d</code> saves the 9-day-old segment (<code>0</code> lost instruments on Day 10 — though still risky past Day 14!).</li>
    <li><strong>Design exercise (3 new LabFlow topics):</strong> On paper or in a scratch file, pick <code>cleanup.policy</code>, key, <code>retention.ms</code>, <code>retention.bytes</code> (and <code>delete.retention.ms</code>/<code>segment.ms</code> if compacted) for: (a) <code>labflow.room.config</code> (50 lab rooms, updated rarely, must always reflect latest capacity/rules + support closing a room); (b) <code>labflow.access.logs</code> (high-volume card-swipe audit stream, 12 partitions, RF=3, broker disk budget for this topic is 180 GiB total); and (c) <code>labflow.cart.temp</code> (temporary equipment reservation drafts valid for 48 hours). Compare with the reference answer below.</li>
  </ol>
  <p><strong>Done when:</strong> Step 1 prints <code>3 segment (1975 B) | Log-Start-Offset=25</code> and <code>396 GiB</code> at <code>RETENTION_BYTES=1500</code>, then drops to <code>2 segment (1027 B) | Log-Start-Offset=37</code> at <code>RETENTION_BYTES=1000</code>; Step 2 prints <code>KHÔNG CHẠY</code> and <code>giảm 0.0%</code>; Step 3 prints <code>nhận 1 tombstone</code> with <code>KHỚP</code> for Consumer C and <code>MẤT 0 thiết bị</code>; Step 4 matches the design rules below (pure <code>compact</code> with <code>segment.ms</code> for room config, <code>retention.bytes &le; 4 GiB/part</code> because <code>12 &times; 3 &times; (4+1) = 180 GiB</code> for access logs, and <code>compact,delete</code> 48h + tight <code>segment.ms</code> + app-level <code>expiresAt</code> check for temporary drafts).</p>
</div>

<h4>Reference answer for Step 4 (check only after writing your own)</h4>
<ul>
  <li><strong><code>labflow.room.config</code>:</strong> <code>cleanup.policy=compact</code> (never add <code>delete</code>), key=<code>roomId</code>, small <code>segment.bytes</code> (e.g. 50 MiB) + <code>segment.ms=86400000</code> (1 day) so rare room edits/closures roll promptly, <code>delete.retention.ms=604800000</code> (7 days) so tombstones for closed rooms reach offline consumers cleanly.</li>
  <li><strong><code>labflow.access.logs</code>:</strong> <code>cleanup.policy=delete</code>, key=<code>cardId</code> (or <code>roomId</code>), <code>retention.ms=604800000</code> (7 days). With <code>12</code> partitions, <code>RF=3</code>, and <code>segment.bytes=1 GiB</code>, total cluster ceiling is <code>12 &times; 3 &times; (R + 1) &le; 180 GiB</code> &rArr; <code>R + 1 &le; 5 GiB</code> &rArr; set <code>retention.bytes &le; 4 GiB</code> per partition!</li>
  <li><strong><code>labflow.cart.temp</code>:</strong> <code>cleanup.policy=compact,delete</code>, key=<code>studentId</code>, <code>retention.ms=172800000</code> (48 hours), AND a tight <code>segment.ms=3600000</code> (1 hour, plus small <code>segment.bytes</code>) — without lowering <code>segment.ms</code> from its 7-day default, a "48-hour" draft can remain on disk for up to ~9 days! Also, because Kafka retention only deletes whole closed segments periodically (not exact to the hour/minute), the application must still store and check an <code>expiresAt</code> field in the draft payload.</li>
</ul>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Retention (<code>cleanup.policy=delete</code>)</span><span class="v">Default cleanup policy that unlinks whole closed segments once they exceed <code>retention.ms</code> (7d default) or per-partition <code>retention.bytes</code> (<code>-1</code> default; deletes only when excess &ge; segment size).</span></div>
  <div class="kv"><span class="k">Log Compaction (<code>cleanup.policy=compact</code>)</span><span class="v">Background Log Cleaner process that rewrites closed segments keeping at least the latest record per non-null key while preserving original offsets.</span></div>
  <div class="kv"><span class="k">Active Segment</span><span class="v">The single tail segment currently accepting writes; rolls at <code>segment.bytes</code> (1 GiB default) or <code>segment.ms</code> (<code>604800000</code> ms = 7d default) and is never touched by compaction.</span></div>
  <div class="kv"><span class="k">Clean Tail / Dirty Head</span><span class="v">The two closed regions of a compacted partition: already-compacted segments (Clean Tail) vs. uncompacted closed segments awaiting cleaning (Dirty Head).</span></div>
  <div class="kv"><span class="k"><code>min.cleanable.dirty.ratio</code></span><span class="v">Threshold (default <code>0.5</code>) on <code>dirtyBytes / (cleanBytes + dirtyBytes)</code> that triggers Log Compaction, balancing disk cleanliness against broker I/O.</span></div>
  <div class="kv"><span class="k">Tombstone (<code>value = null</code>)</span><span class="v">A record with a non-null key and literal <code>null</code> value that signals deletion of that key in a compacted topic.</span></div>
  <div class="kv"><span class="k"><code>delete.retention.ms</code></span><span class="v">Grace window (default <code>86400000</code> ms = 24 hours) during which a Tombstone survives in the compacted log before being purged, giving offline consumers time to observe the delete.</span></div>
  <div class="kv"><span class="k">Zombie Record</span><span class="v">A deleted key that stays alive in a consumer's local state store because the consumer was offline longer than <code>delete.retention.ms</code> and missed the purged tombstone.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Kafka deletes data at <strong>segment granularity</strong> (<code>O(1)</code> file unlink) judged by each closed segment's <code>maxTimestamp</code> — never by rewriting inside a file to remove one expired line.</li>
  <li><code>retention.bytes</code> is a limit <strong>per partition replica</strong>, not per topic; always budget cluster disk as <code>partitions &times; RF &times; (retention.bytes + segment.bytes)</code> and pair <code>retention.ms</code> with a <code>retention.bytes</code> safety brake.</li>
  <li><code>cleanup.policy=compact</code> turns a topic into an append-only state table (like <code>__consumer_offsets</code>, <code>_schemas</code>, and <code>labflow.equipment.state</code>) by keeping the newest offset per non-null key across closed segments while preserving original offset numbers.</li>
  <li>Compaction runs asynchronously and never touches the Active Segment, so consumers must handle temporary duplicate keys idempotently — and you must never increase partition counts on a compacted topic in place.</li>
  <li>Deleting a key from a compacted topic requires a literal <code>null</code>-value <strong>Tombstone</strong> (never <code>""</code> or <code>"{}"</code>), retained for <code>delete.retention.ms</code> before permanent purge; consumers offline past that window risk <strong>Zombie Records</strong> and must rebuild from offset 0.</li>
  <li>Use <code>compact,delete</code> only for bounded-lifetime state — never for long-lived entity catalogs; next in <a href="/courses/kafka/learn?lessonSlug=kafka-5-5-lab">Lab 5.5</a> you will combine payload design, partition sizing, schemas, and retention/compaction into your Chapter 5 LabFlow milestone, and in <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Lesson 8.1</a> you will see Kafka Streams turn compacted topics into live <code>KTable</code> state stores automatically.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Log Compaction &amp; Topic Configs</span><span class="lc-sub">Authoritative reference for <code>cleanup.policy</code>, <code>retention.ms</code>, <code>retention.bytes</code>, <code>segment.bytes</code>, <code>delete.retention.ms</code>, and <code>min.cleanable.dirty.ratio</code> defaults in Kafka 4.x.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📙</span>
  <span class="lc-body"><span class="lc-title">Confluent Documentation — Apache Kafka Storage &amp; Log Compaction</span><span class="lc-sub">Clear architectural walkthrough of log segments, compaction internals, tombstones, and topic lifecycle tuning.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Tutorials &amp; Patterns</span><span class="lc-sub">Hands-on guides comparing event streams vs. compacted state topics and building event-driven microservices.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official documentation for <code>TopicBuilder.compact()</code>, <code>KafkaTemplate</code> null-value tombstones, and <code>@Payload(required = false)</code> listeners.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation</span><span class="lc-sub">Node.js client API reference for topic admin configs, producing null-value tombstones, and consuming compacted topics from beginning.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers</span><span class="lc-sub">Real production write-up on why legacy broker-connection liveness checks miss stalled Kubernetes Kafka consumers and how Cloudflare switched to checking committed offset/lag progress for automatic restarts.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Thiết kế topic và sự kiện</span>
<h2>Retention chặn đĩa phình theo từng segment, log compaction biến topic thành bảng trạng thái, và tombstone giúp xoá bản ghi an toàn</h2>
<p class="lead">Qua <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>, bạn đã biết thiết kế nội dung sự kiện, tính số partition, đặt tên topic và giữ hợp đồng bằng Schema Registry — thậm chí đã thấy chính Schema Registry lưu lược đồ của mình trong một compacted topic tên <code>_schemas</code>. Giờ là câu hỏi vòng đời lưu trữ mà mọi kỹ sư backend phải trả lời ngay khi đưa Kafka lên production: <strong>nếu Kafka là cuốn sổ chỉ ghi thêm và không hề xoá tin sau khi consumer đọc xong, điều gì ngăn ổ đĩa broker nổ tung — và làm sao một nhật ký chỉ ghi thêm lại đóng vai bảng trạng thái tra cứu mới nhất mà vẫn xoá được dữ liệu?</strong> Trong bài này bạn sẽ làm chủ thời gian và dung lượng lưu trữ (<code>retention.ms</code> / <code>retention.bytes</code>), mổ xẻ cách Log Cleaner nén nhật ký thành bảng trạng thái, theo dõi vòng đời 2 pha của <strong>tombstone</strong> (bản ghi bia mộ <code>value = null</code>) để consumer offline không dính "bản ghi ma" (zombie record), và tự tay chạy ba mô phỏng Node.js ghi tệp thật trên đĩa.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-8-5-logrotate">Đọc &amp; làm chủ Log A–Z — Bài 8.5 (logrotate)</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-5-phien-ban-vong-doi">Cloud AWS — Bài 2.5 (Phiên bản, luật vòng đời và lớp lưu trữ)</a>: cách xoay/nén log tệp cục bộ trên máy chủ theo ngày hoặc dung lượng, và cách lưu trữ đối tượng tự huỷ tệp cũ theo luật vòng đời. Bài này <strong>không</strong> giảng lại <code>logrotate</code> hay vòng đời S3 — thay vào đó ta đi thẳng vào cơ chế riêng của Apache Kafka: <strong><code>retention.ms</code>/<code>retention.bytes</code> theo từng segment trên mỗi partition, <code>cleanup.policy=compact</code> (Clean Tail, Dirty Head, Active Segment), tombstone 2 pha với <code>delete.retention.ms</code> và cái bẫy chính sách lai <code>compact,delete</code></strong>.</p></div>

<h3>1. Chính sách xoá (<code>cleanup.policy=delete</code>): <code>retention.ms</code>, <code>retention.bytes</code> và quy tắc xoá theo segment</h3>
<p>Hãy liên tưởng một partition Kafka như cuốn sổ giao ca của phòng lab được đóng thành nhiều tập có độ dày cố định (nhớ lại khái niệm <strong>Log Segment</strong> ở <a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>). Nhân viên không bao giờ ngồi xé lẻ từng dòng trong một quyển sổ đã niêm phong — thay vào đó, hễ một quyển sổ đã đóng tập và <em>mọi dòng</em> trong quyển đó đều quá 7 ngày thì người quản lý đem huỷ cả quyển trong một động tác (lệnh <code>unlink()</code> độ phức tạp <code>O(1)</code>). Mặc định trên Apache Kafka 4.x, mọi topic dùng <code>cleanup.policy=delete</code> với các tham số cốt lõi:</p>
<ul>
  <li><strong><code>log.retention.hours=168</code> (7 ngày; cấp topic là <code>retention.ms=604800000</code>):</strong> Thời gian Kafka giữ các segment đã đóng trước khi đưa vào diện xoá. Điểm cực kỳ quan trọng: Kafka tính tuổi của một segment theo <strong>dấu thời gian của bản ghi MỚI NHẤT trong segment đó (<code>maxTimestamp</code>)</strong>, KHÔNG phải bản ghi cũ nhất! Một segment đóng chứa dữ liệu trải từ Ngày 1 tới Ngày 3 sẽ <em>chưa</em> bị xoá cho tới khi qua mốc Ngày 3 + <code>retention.ms</code>, vì xoá sớm hơn sẽ làm mất oan các bản ghi chưa hết hạn.</li>
  <li><strong><code>retention.bytes=-1</code> (mặc định không giới hạn):</strong> Trần dung lượng tối đa tính bằng byte <strong>trên mỗi partition</strong> (KHÔNG phải cho cả topic!). Khi bật đồng thời cả <code>retention.ms</code> lẫn <code>retention.bytes</code>, <strong>điều kiện nào chạm ngưỡng trước thì xoá trước</strong>.</li>
  <li><strong><code>segment.bytes=1073741824</code> (mặc định 1 GiB) &amp; <code>segment.ms=604800000</code> (mặc định 7 ngày; broker <code>log.roll.hours=168</code>):</strong> <code>segment.bytes</code> kiểm soát kích thước tối đa của Active Segment trước khi Kafka đóng nó lại (thành bất biến — immutable) và mở Active Segment mới, còn <code>segment.ms</code> ép đóng segment khi có bản ghi mới đến cách bản ghi đầu tiên của segment từ 7 ngày trở lên. Vì tuổi segment đóng tính theo <code>maxTimestamp</code>, bản ghi trên topic ít ghi có thể sống tới khoảng <strong><code>segment.ms + retention.ms</code></strong> trước khi bị xoá.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Quét retention định kỳ</span><span class="lz-d">Luồng nền trên broker định kỳ rà danh sách các segment đã đóng (immutable) của từng partition theo thứ tự từ cũ nhất tới mới nhất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm retention.ms</span><span class="lz-d">Nếu <code>hiện_tại - segment.maxTimestamp &gt; retention.ms</code>, toàn bộ bộ tệp của segment (<code>.log</code>, <code>.index</code>, <code>.timeindex</code>) bị đưa vào diện xoá. (Nếu cả topic im ắng quá <code>retention.ms</code>, Kafka roll một Active Segment trống mới trước rồi mới xoá segment quá hạn đó.)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Kiểm retention.bytes</span><span class="lz-d">Nếu có đặt trần (<code>&gt; 0</code>), Kafka chỉ xoá thêm segment đã đóng cũ nhất khi phần vượt (<code>tổng - retention.bytes</code>) &ge; kích thước segment đó, nên dung lượng log còn lại vẫn được giữ &ge; <code>retention.bytes</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Unlink O(1) &amp; đẩy Log-Start-Offset</span><span class="lz-d">Tệp segment cũ biến mất trong O(1); <code>Log-Start-Offset</code> tiến lên base offset của segment sống sót kế tiếp, còn số offset của các bản ghi còn lại không bao giờ bị reset về 0.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Tham số cấp topic</th>
      <th>Mặc định Kafka 4.x</th>
      <th>Phạm vi &amp; cách hoạt động</th>
      <th>Cú bất ngờ hay gặp trên production</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>retention.ms</code></td>
      <td><code>604800000</code> (7 ngày; broker <code>log.retention.hours=168</code>)</td>
      <td>Trần thời gian cho mỗi segment dựa theo <code>maxTimestamp</code>; đặt <code>-1</code> nghĩa là giữ vô hạn.</td>
      <td>Topic ít ghi có thể giữ bản ghi tới khoảng <code>segment.ms + retention.ms</code> (vd ~10 ngày khi <code>retention.ms=3d</code> và <code>segment.ms=7d</code>).</td>
    </tr>
    <tr>
      <td><code>retention.bytes</code></td>
      <td><code>-1</code> (không giới hạn)</td>
      <td>Trần dung lượng <strong>trên từng bản sao partition</strong> (không phải cả topic!); Kafka chỉ xoá segment cũ nhất khi <code>tổng - retention.bytes &ge; kích_thước_segment</code>, giữ log &ge; <code>retention.bytes</code>.</td>
      <td>Đặt <code>5 GiB</code> tưởng là trần của cả topic, quên nhân <code>số partition &times; RF</code> cộng thêm 1 Active Segment.</td>
    </tr>
    <tr>
      <td><code>segment.bytes</code></td>
      <td><code>1073741824</code> (1 GiB)</td>
      <td>Kích thước tối đa một segment trước khi roll sang Active Segment mới.</td>
      <td>Quá nhỏ &rArr; bùng nổ file descriptor (<a href="/courses/kafka/learn?lessonSlug=kafka-1-4-luu-tru">Bài 1.4</a>); quá lớn trên topic ít ghi &rArr; chậm xoá và chậm compaction.</td>
    </tr>
    <tr>
      <td><code>segment.ms</code></td>
      <td><code>604800000</code> (7 ngày; broker <code>log.roll.hours=168</code>)</td>
      <td>Ép đóng Active Segment khi có bản ghi mới đến vượt quá cửa sổ thời gian này dù chưa đầy <code>segment.bytes</code>.</td>
      <td>Cần hạ thấp trên topic ít ghi (compacted hoặc retention ngắn); nếu giữ mặc định 7 ngày thì bản ghi sống tới ~<code>segment.ms + retention.ms</code>.</td>
    </tr>
  </tbody>
</table>

<h4>Demo 1 (mô phỏng chạy thật): <code>retention.ms</code> + <code>retention.bytes</code> theo segment, bẫy Active Segment ít ghi và trần dung lượng cụm</h4>
<p>Chạy mô phỏng Node.js thuần dưới đây trên máy bạn. Chương trình tạo các tệp <code>.log</code> thật cho <code>labflow.telemetry.raw-0</code> trong <code>tmp/kafka-5-4-retention-compaction/</code> (thu nhỏ <code>SEGMENT_BYTES=1024</code> để thấy ngay nhiều segment), chạy bộ dọn theo thời gian và dung lượng, tái hiện bẫy Active Segment ít ghi, tính trần đĩa toàn cụm rồi tự dọn sạch trong <code>finally</code>:</p>

<pre><code class="language-bash">node chay/kafka-5-4-retention-compaction/01-mo-phong-retention-thoi-gian-va-dung-luong.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-5-4-retention-compaction/01-mo-phong-retention-thoi-gian-va-dung-luong.mjs</span>
<span class="tok-comment">// Pha 1: retention.ms — chỉ xoá segment CLOSED có maxTimestamp quá hạn</span>
while (this.segments.length &gt; 1) {
  const oldest = this.segments[0];
  if (!oldest.closed) break;
  if (nowMs - oldest.maxTs &gt; retentionMs) {
    fs.unlinkSync(oldest.filePath);
    deletedByTime.push(this.segments.shift());
  } else break;
}
<span class="tok-comment">// Pha 2: retention.bytes — Kafka chỉ xoá segment CLOSED cũ nhất khi phần vượt &gt;= oldest.sizeBytes</span>
while (retentionBytes &gt; 0 &amp;&amp; this.segments.length &gt; 1) {
  const oldest = this.segments[0];
  if (!oldest.closed) break;
  if (totalBytes() - retentionBytes &gt;= oldest.sizeBytes) {
    fs.unlinkSync(oldest.filePath);
    deletedByBytes.push(this.segments.shift());
  } else break;
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng cơ chế retention theo segment trên đĩa thật.

=== PHẦN A: RETENTION THEO SEGMENT (retention.ms=3d, retention.bytes=2048 B, segment.bytes=1024 B) ===
Trước khi dọn (thời điểm hiện tại = Ngày 5.0): 5 segment, tổng 3940 B
  - 00000000000000000000.log | 1017 B | 13 rec | tuổi(maxTs)=3.92d | CLOSED
  - 00000000000000000013.log |  948 B | 12 rec | tuổi(maxTs)=2.83d | CLOSED
  - 00000000000000000025.log |  948 B | 12 rec | tuổi(maxTs)=1.75d | CLOSED
  - 00000000000000000037.log |  948 B | 12 rec | tuổi(maxTs)=0.67d | CLOSED
  - 00000000000000000049.log |   79 B |  1 rec | tuổi(maxTs)=0.63d | ACTIVE

Sau khi chạy bộ dọn retention:
  Đã unlink do quá retention.ms (3d)     : 1 segment (000000.log)
  Đã unlink thêm do vượt retention.bytes  : 0 segment (không) (phần vượt 875 B &lt; 948 B của 000013.log =&gt; giữ nguyên để log &gt;= 2048 B)
  Còn lại trên đĩa                        : 4 segment (2923 B) | Log-Start-Offset=13 | Log-End-Offset=50
  - 00000000000000000013.log |  948 B | 12 rec | tuổi(maxTs)=2.83d | CLOSED
  - 00000000000000000025.log |  948 B | 12 rec | tuổi(maxTs)=1.75d | CLOSED
  - 00000000000000000037.log |  948 B | 12 rec | tuổi(maxTs)=0.67d | CLOSED
  - 00000000000000000049.log |   79 B |  1 rec | tuổi(maxTs)=0.63d | ACTIVE

=== PHẦN B: BẪY ACTIVE SEGMENT TRÊN TOPIC ÍT GHI (segment.ms mặc định = 7 ngày = 604800000 ms) ===
  Tại Ngày 6.5: 4 bản ghi (Ngày 0, 2, 4, 6) nằm gọn trong 1 ACTIVE segment (268 B &lt; 4096 B, &lt; 7d).
  Số segment bị xoá dù retention.ms=3d : 0 | Tuổi bản ghi Ngày 0 vẫn trên đĩa: 6.5 ngày!
  Tại Ngày 7.0: bản ghi mới làm roll segment (đủ segment.ms=7d), nhưng segment đóng có maxTs=Ngày 6.
  Tại Ngày 8.5: tuổi(maxTs)=2.5d &lt;= 3d =&gt; vẫn xoá 0 segment; bản ghi Ngày 0 sống 8.5 ngày (tối đa tới ~segment.ms + retention.ms = 10 ngày)!

=== PHẦN C: TÍNH TRẦN DUNG LƯỢNG CỤM (retention.bytes LÀ TRÊN MỖI PARTITION) ===
  Cấu hình: topic có 24 partition, RF=3, retention.bytes=5 GiB/partition, segment.bytes=1 GiB
  Trần mỗi bản sao partition (retention + 1 active segment): 6 GiB
  Tổng trần toàn cụm (24 x 3 x 6 GiB)            : 432 GiB (~144.0 GiB/broker trên 3 broker)
  So với lầm tưởng "5 GiB cho cả topic"                  : lớn gấp 86.4x!</div>

<p>Đọc kỹ ba kết quả chạy thật trên máy soạn (macOS arm64, Node v26.8.1 — số đếm tất định trên mọi máy):</p>
<ol>
  <li><strong>Hai điều kiện <code>retention.ms</code> và <code>retention.bytes</code> phối hợp thật ra sao (Phần A):</strong> Chỉ có <code>00000000000000000000.log</code> đạt <code>tuổi(maxTs) = 3.92d &gt; 3d</code> nên <code>retention.ms</code> unlink 1 segment, còn lại <code>2.923 B</code>. Tuy <code>2.923 B &gt; 2.048 B</code>, phần vượt chỉ là <code>2.923 - 2.048 = 875 B</code> — <em>nhỏ hơn</em> kích thước segment đóng cũ nhất (<code>00000000000000000013.log</code> = <code>948 B</code>). Nếu xoá <code>000013.log</code> thì log sẽ tụt xuống dưới <code>2.048 B</code>, nên Kafka <strong>không xoá</strong> — giữ lại <code>4</code> segment (<code>2.923 B</code>) và <code>Log-Start-Offset = 13</code>! (Ở Thực hành bước 1, bạn sẽ thấy <code>retention.bytes</code> unlink thật khi phần vượt đạt &ge; <code>948 B</code>.)</li>
  <li><strong>Bẫy Active Segment trên topic ít ghi với <code>segment.ms</code> mặc định 7 ngày (Phần B):</strong> Bốn bản ghi nhỏ nằm trong một cửa sổ 7 ngày (Ngày 0, 2, 4, 6) ở chung một Active Segment đang mở (<code>268 B &lt; 4.096 B</code> và chưa chạm <code>7d</code>), nên tại Ngày 6.5 có <strong>0 segment bị xoá</strong> dù <code>retention.ms=3d</code> (bản ghi Ngày 0 đã <code>6,5 ngày</code> tuổi). Sang Ngày 7.0 có bản ghi mới làm roll segment (đủ <code>segment.ms=7d</code>), nhưng segment vừa đóng có <code>maxTimestamp = Ngày 6</code> nên tại Ngày 8.5 (<code>tuổi(maxTs)=2,5d &le; 3d</code>) nó <em>vẫn chưa bị xoá</em>! Vì vậy bản ghi trên topic ít ghi có thể sống tới khoảng <strong><code>segment.ms + retention.ms</code></strong> (~10 ngày trong ví dụ này).</li>
  <li><strong>Phép nhân toàn cụm (Phần C):</strong> Với <code>labflow.telemetry.raw</code> (<code>24</code> partition từ <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>, <code>RF=3</code>), đặt <code>retention.bytes=5 GiB</code> nghĩa là <em>5 GiB cho mỗi bản sao partition</em> cộng tối đa <code>1 GiB</code> của Active Segment đang mở (<code>6 GiB</code> trần/bản sao). Cả cụm tốn tới <code>24 &times; 3 &times; 6 = 432 GiB</code> (~<code>144,0 GiB/broker</code>) — lớn gấp <strong>86,4&times;</strong> lầm tưởng "5 GiB cho cả topic"!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng <code>retention.bytes</code> là trần cho cả topic (hoặc để mặc định <code>-1</code> không giới hạn).</strong> Nếu bạn để <code>retention.bytes=-1</code> và chỉ tin vào <code>retention.ms=7 ngày</code>, chỉ cần một producer bị lặp vô hạn hoặc đợt tải đột biến là đĩa broker có thể đầy 100% trong vòng ba tiếng — trước cả khi hết hạn 7 ngày! Ngược lại, đặt <code>retention.bytes=5 GiB</code> trên topic 24 partition, <code>RF=3</code> mà quên nhân <code>P &times; RF</code> sẽ âm thầm cam kết tới <code>432 GiB</code> dung lượng cụm. Luôn tính <code>P &times; RF &times; (retention.bytes + segment.bytes)</code> đối chiếu với ổ đĩa broker thật, và đặt song song cả <code>retention.ms</code> lẫn phanh cứng <code>retention.bytes</code>.</p></div>

<h3>2. Log compaction (<code>cleanup.policy=compact</code> — nén nhật ký theo khoá): biến topic thành bảng trạng thái</h3>
<p>Chính sách xoá theo thời gian (<code>delete</code>) rất hợp với dòng sự kiện (đặt phòng, cảm biến, nhật ký kiểm toán) nơi ta chỉ cần phát lại vài ngày gần nhất. Nhưng chuyện gì xảy ra nếu bạn cần một topic luôn giữ <strong>trạng thái hiện tại mới nhất của từng thực thể mãi mãi</strong> — ví dụ:</p>
<ul>
  <li>Topic nội bộ <code>__consumer_offsets</code> của chính Kafka (lưu offset commit mới nhất của từng bộ <code>(group, topic, partition)</code>, kết hợp thời hạn nhóm không hoạt động <code>offsets.retention.minutes=10080</code>).</li>
  <li>Topic nội bộ <code>_schemas</code> của Schema Registry (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>) — tuyệt đối không được mất một Schema ID đã đăng ký dù ba năm nay không ai sửa nó.</li>
  <li>Topic <code>labflow.equipment.state</code> trong dự án LabFlow (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>) — lưu trạng thái hiện hành, phòng đặt và phần trăm pin của từng thiết bị lab với khoá là <code>equipmentId</code>.</li>
</ul>
<p>Nếu thiết bị <code>EQP-001</code> đổi trạng thái 5.000 lần trong một học kỳ, bạn không thể dùng <code>cleanup.policy=delete</code> 7 ngày — vì một thiết bị cất trong tủ 10 ngày không ai đụng tới sẽ bị xoá mất khỏi topic! Giải pháp của Kafka là <strong>Log Compaction (<code>cleanup.policy=compact</code> — nén nhật ký theo khoá)</strong>. Hãy liên tưởng tới cuốn danh bạ tài sản phòng lab: thay vì giữ lại cả nghìn tờ phiếu đổi phòng cũ, định kỳ thủ kho chép lại cuốn danh bạ sang tập mới sạch sẽ, <strong>chỉ giữ đúng dòng mới nhất của mỗi <code>equipmentId</code></strong>.</p>

<p>Bên trong mỗi partition bật compaction, Kafka chia các segment thành đúng ba vùng:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Active Segment (đuôi đang ghi)</span><span class="lz-v">Đang tiếp nhận bản ghi mới. <strong>KHÔNG BAO GIỜ bị log compaction chạm tới</strong> — vì vậy các key mới ghi ở đây có thể tạm thời trùng lặp với bản cũ hơn ở phía trước cho tới khi segment này đóng lại.</span></div>
  <div class="lz-layer"><span class="lz-k">Dirty Head (vùng bẩn — đã đóng, chưa nén)</span><span class="lz-v">Các segment đã đóng kể từ lượt nén gần nhất. Chứa nhiều phiên bản cập nhật cũ chồng lên nhau của cùng một key. Dung lượng vùng này là <code>dirtyBytes</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Clean Tail (vùng sạch — đã đóng, đã nén)</span><span class="lz-v">Các segment đã được Log Cleaner viết lại. Mỗi key chỉ còn tối đa một bản ghi sống sót (trong phạm vi vùng sạch), giữ nguyên số offset gốc (giờ có khoảng trống) và giữ nguyên thứ tự tương đối.</span></div>
</div>

<p>Nhóm luồng nền <strong>Log Cleaner (bộ dọn nhật ký)</strong> trên broker quyết định khi nào và cách nén một partition ra sao?</p>
<ol>
  <li><strong>Ngưỡng tỉ lệ bẩn (<code>min.cleanable.dirty.ratio=0.5</code> mặc định):</strong> Log Cleaner tính <code>dirtyRatio = dirtyBytes / (cleanBytes + dirtyBytes)</code> trên các segment đã đóng (trừ Active Segment). Khi <code>dirtyRatio &gt;= min.cleanable.dirty.ratio</code> (mặc định <code>0.5</code>, tức 50% bẩn), partition lọt vào hàng đợi nén. Ngưỡng thấp = đĩa gọn hơn nhưng tốn I/O broker hơn; ngưỡng cao = đỡ I/O nhưng dữ liệu cũ nằm lâu trên đĩa. Bạn cũng có thể hoãn nén tối thiểu bao lâu để consumer kịp đọc các bước trung gian bằng <code>min.compaction.lag.ms</code> (mặc định <code>0</code>), hoặc ép nén sau tối đa bao lâu bằng <code>max.compaction.lag.ms</code> (mặc định <code>Long.MAX_VALUE</code> / không giới hạn).</li>
  <li><strong>Pha 1 — Dựng Offset Map trong RAM:</strong> Cleaner quét <em>Dirty Head</em> để lập bảng băm gọn lưu <code>hash(key) &rarr; highestOffset</code> (offset cao nhất của mỗi khoá).</li>
  <li><strong>Pha 2 — Chép lại segment sạch:</strong> Cleaner quét lại từ đầu <em>Clean Tail</em> qua hết <em>Dirty Head</em>, ghi ra tệp segment mới và chỉ giữ một bản ghi nếu offset của nó khớp offset cao nhất của key đó (hoặc key đó không có bản cập nhật mới trong Dirty Head). Xong xuôi, broker tráo nguyên tử segment mới vào và <code>unlink()</code> segment cũ.</li>
</ol>

<p>Hãy thuộc lòng <strong>ba nguyên tắc vàng (và giới hạn)</strong> của compacted topic:</p>
<ul>
  <li><strong>Bắt buộc phải có key khác <code>null</code>:</strong> Mọi bản ghi gửi vào compacted topic <em>bắt buộc</em> có key; nếu gửi <code>key = null</code>, broker từ chối ngay (không có khoá thì không thể nén theo khoá!).</li>
  <li><strong>Offset không bao giờ đánh số lại, và trùng key tạm thời là bình thường:</strong> Sau nén, dãy offset có lỗ hổng (ví dụ <code>[4, 8, 9, 10, 11]</code>) — Kafka không bao giờ đánh lại từ <code>0, 1, 2, 3, 4</code> để mọi committed offset của consumer vẫn hợp lệ. Và vì compaction chạy bất đồng bộ lại bỏ qua Active Segment, compaction chỉ đảm bảo <em>"ít nhất còn giá trị mới nhất của mỗi key"</em>, KHÔNG đảm bảo <em>"tại mọi mili-giây chỉ có đúng 1 bản ghi/key"</em>. Consumer đọc compacted topic phải luôn áp dụng idempotent theo key (ví dụ <code>stateMap.set(key, value)</code> hoặc <code>UPSERT</code> SQL).</li>
  <li><strong>Không thay thế được PostgreSQL:</strong> Bạn không thể gửi câu truy vấn <code>SELECT * FROM labflow.equipment.state WHERE room = 'B204'</code> trực tiếp tới broker Kafka. Muốn tra cứu nhanh, một consumer khi khởi động sẽ đọc partition từ <code>offset = 0</code> để dựng một <strong>Bảng trạng thái (State Table)</strong> cục bộ (trong RAM, RocksDB hoặc PostgreSQL) — đây chính là nền tảng của <strong>KTable</strong> ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a> và dựng mô hình đọc ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-4-event-sourcing">Bài 8.4</a>.</li>
</ul>

<h4>Demo 2 (mô phỏng chạy thật): Clean Tail + Dirty Head + Active Segment, lỗ hổng offset, dựng State Table và lỗi cấu hình sai</h4>
<p>Chạy Demo 2 để tận mắt thấy các tệp segment thật trong <code>tmp/kafka-5-4-retention-compaction/labflow.equipment.state-0/</code> đi qua quá trình Log Compaction:</p>

<pre><code class="language-bash">node chay/kafka-5-4-retention-compaction/02-mo-phong-log-compaction-bang-trang-thai.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-5-4-retention-compaction/02-mo-phong-log-compaction-bang-trang-thai.mjs</span>
<span class="tok-comment">// Pha 1: Quét DIRTY_HEAD dựng Offset Map (key -&gt; offset mới nhất trong vùng bẩn)</span>
const offsetMap = new Map();
for (const r of segments[1].records) offsetMap.set(r.key, r.offset);

<span class="tok-comment">// Pha 2: Chép lại CLEAN_TAIL + DIRTY_HEAD, chỉ giữ offset mới nhất mỗi key (GIỮ NGUYÊN offset gốc!)</span>
const kept = [];
for (const s of closedSegs) {
  for (const r of s.records) {
    const newestInDirty = offsetMap.get(r.key);
    if (newestInDirty === undefined || r.offset === newestInDirty) kept.push(r);
  }
  fs.unlinkSync(s.filePath);
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng Log Cleaner trên compacted topic labflow.equipment.state.

=== PHẦN A: 3 VÙNG TRƯỚC COMPACTION (min.cleanable.dirty.ratio=0.5) ===
  - 00000000000000000000.log | CLEAN_TAIL |  5 bản ghi (offset 0..4) | 387 B
  - 00000000000000000005.log | DIRTY_HEAD |  7 bản ghi (offset 5..11) | 533 B
  - 00000000000000000012.log | ACTIVE     |  6 bản ghi (offset 12..17) | 461 B
  Tổng trước nén: 18 bản ghi, 1381 B | dirtyRatio=0.58 (533/920 B)

=== PHẦN B: SAU LƯỢT LOG COMPACTION (dirtyRatio 0.58 &gt;= 0.5 =&gt; CHẠY) ===
  - 00000000000000000000.log | CLEAN_TAIL |  5 bản ghi | offsets=[4,8,9,10,11] | 387 B
  - 00000000000000000012.log | ACTIVE     |  6 bản ghi | offsets=[12,13,14,15,16,17] | 461 B
  Tổng sau lượt : 11 bản ghi (đã dọn 7 bản cũ), 848 B (giảm 38.6%)
  Key tạm có &gt;1 bản ghi (do ACTIVE không bị nén): EQP-005(x3), EQP-003(x2), EQP-002(x2), EQP-004(x2), EQP-001(x2)

=== PHẦN C: CONSUMER MỚI ĐỌC TỪ OFFSET 0 ĐỂ DỰNG BẢNG TRẠNG THÁI (STATE TABLE) ===
  EQP-001 =&gt; offset=17 | status=LOANED      | room=B204 | battery=94%
  EQP-002 =&gt; offset=12 | status=AVAILABLE   | room=B201 | battery=99%
  EQP-003 =&gt; offset=14 | status=AVAILABLE   | room=B202 | battery=100%
  EQP-004 =&gt; offset=15 | status=RETURNED    | room=B203 | battery=60%
  EQP-005 =&gt; offset=16 | status=RETURNED    | room=B204 | battery=80%

=== PHẦN D: LƯU Ý HÀNH VI TRÊN KAFKA THẬT (chỉ mô tả, không chạy kiểm trong lượt này) ===
  1) Ghi bản ghi key=null vào compacted topic =&gt; broker Kafka thật từ chối (InvalidRecordException: Compacted topic requires non-null key).
  2) Chạy lại script này với MIN_DIRTY_RATIO=0.80 (xem Thực hành bước 2) =&gt; dirtyRatio=0.58 &lt; 0.80 =&gt; compaction sẽ KHÔNG CHẠY.</div>

<p>Nhìn kỹ những chi tiết đắt giá trong kết quả trên:</p>
<ul>
  <li>Lượt compaction gộp <code>CLEAN_TAIL</code> (5 bản ghi) + <code>DIRTY_HEAD</code> (7 bản ghi) xuống còn đúng <strong>5 bản ghi</strong> ở các offset gốc <code>[4, 8, 9, 10, 11]</code> — để ý offset <code>4</code> (<code>EQP-005</code>, không hề thay đổi trong Dirty Head) sống sót nguyên vẹn, còn các offset cũ <code>0, 1, 2, 3, 5, 6, 7</code> đã bị dọn sạch, tiết kiệm <strong>38,6%</strong> dung lượng đĩa (<code>1.381 B &rarr; 848 B</code>). Chú ý thêm tên tệp sau nén: Kafka giữ nguyên base offset của segment đầu tiên trong nhóm được nén (<code>00000000000000000000.log</code>), dù bản ghi sống sót đầu tiên bên trong giờ bắt đầu từ offset <code>4</code>!</li>
  <li>Mọi key vẫn xuất hiện 2–3 lần trên toàn partition (như <code>EQP-005(x3)</code>) vì <code>ACTIVE</code> (offset <code>12..17</code>) không hề bị đụng tới — nhưng khi consumer mới đọc từ offset 0 (Phần C), việc ghi đè tuần tự theo key lập tức dựng lại Bảng trạng thái 5 thiết bị khớp tuyệt đối!</li>
  <li><strong>Phần D chỉ mô tả hành vi, không chạy kiểm trong lượt mặc định này:</strong> trên broker Kafka thật, gửi <code>key=null</code> vào compacted topic bị từ chối bằng <code>InvalidRecordException</code>; còn để tự tay chạy kiểm trường hợp <code>MIN_DIRTY_RATIO=0.80</code> (khi <code>dirtyRatio=0.58 &lt; 0.80</code> làm compaction bỏ qua), bạn sẽ chạy thật ở <strong>Thực hành bước 2</strong> cuối bài.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng compacted topic đảm bảo "chỉ có đúng 1 bản ghi/key ngay lập tức", HOẶC tăng số partition tại chỗ trên compacted topic.</strong> Thứ nhất, tuyệt đối không viết consumer ném lỗi khi gặp cùng một key hai lần trên compacted topic — các bản ghi ở Active Segment và Dirty Head chưa nén luôn tạo ra bản trùng tạm thời. Thứ hai, nhớ lại <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>: Log Compaction chỉ chạy <em>bên trong từng partition riêng lẻ</em>. Nếu bạn tăng <code>labflow.equipment.state</code> từ 6 lên 12 partition tại chỗ, các cập nhật mới của <code>EQP-001</code> sẽ băm sang một partition khác trong khi trạng thái cũ của <code>EQP-001</code> vẫn sống vĩnh viễn ở partition ban đầu — gây ra trạng thái song trùng mâu thuẫn vĩnh viễn! Không bao giờ tăng số partition tại chỗ cho compacted topic; hãy di trú sang topic <code>.v2</code> mới.</p></div>

<h3>3. Tombstone (bản ghi bia mộ <code>value = null</code>), <code>delete.retention.ms</code> và bẫy "bản ghi ma" (Zombie Record)</h3>
<p>Bài toán tiếp theo: giả sử máy hiện sóng <code>EQP-003</code> hỏng không sửa được và phòng lab đem thanh lý vĩnh viễn. Vì Kafka là nhật ký chỉ ghi thêm, bạn không thể gõ <code>DELETE FROM topic WHERE key = 'EQP-003'</code>. Vậy làm sao vừa xoá <code>EQP-003</code> khỏi compacted topic, vừa báo cho mọi consumer phía sau xoá nó khỏi cache hay CSDL cục bộ của họ?</p>
<p>Bạn ghi thêm một bản ghi đặc biệt gọi là <strong>Tombstone (bản ghi bia mộ)</strong>: giữ nguyên đúng khoá đó (<code>"EQP-003"</code>) nhưng để <strong>giá trị là <code>null</code> (<code>value = null</code>)</strong>. Hãy liên tưởng như việc kẹp một tờ phiếu đỏ đóng dấu <em>"ĐÃ THANH LÝ — GẠCH TÊN"</em> vào cuốn danh bạ phòng lab. Thủ kho <strong>không</strong> vứt tờ phiếu đỏ đi ngay lập tức! Tờ phiếu đỏ được giữ lại trên sổ suốt một cửa sổ ân hạn — <strong><code>delete.retention.ms</code> (mặc định <code>86400000</code> ms = 24 giờ)</strong> — để mọi chi nhánh (consumer) kịp đọc và gạch <code>EQP-003</code> khỏi bảng của họ; chỉ khi hết thời hạn ân hạn đó, thủ kho mới vứt nốt tờ phiếu đỏ đi cho nhẹ sổ.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Producer ghi Tombstone: <code>{ key: "EQP-003", value: null }</code></div><div class="lz-nsub">Phải là giá trị <code>null</code> thật sự trong khung nhị phân — TUYỆT ĐỐI KHÔNG phải chuỗi rỗng <code>""</code> hay JSON rỗng <code>"{}"</code>!</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lượt Compaction 1 — xoá bản cũ, GIỮ Tombstone</div><div class="lz-nsub">Mọi phiên bản giá trị cũ của <code>EQP-003</code> bị dọn sạch, còn bản ghi Tombstone ở lại trong Clean Tail và được đóng dấu mốc hết hạn (<code>t_nén + delete.retention.ms</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cửa sổ ân hạn (<code>delete.retention.ms=86400000</code>, mặc định 24 giờ) cho consumer đang chạy</div><div class="lz-nsub">Mọi consumer đang online đọc tới <code>{ key: "EQP-003", value: null }</code> và chạy lệnh <code>DELETE</code> trên State Table / cache / chỉ mục tìm kiếm cục bộ của nó.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lượt Compaction 2 (sau mốc hết hạn) — xoá vĩnh viễn Tombstone</div><div class="lz-nsub">Khi đã qua mốc hết hạn, lượt compaction kế tiếp xoá luôn chính bản ghi Tombstone để thu hồi đĩa, không để xác các khoá đã xoá tích tụ vĩnh viễn.</div></div></div>
</div>

<p>Giờ hãy đặt câu hỏi "nếu… thì sao" quan trọng nhất: <strong>chuyện gì xảy ra nếu Consumer C bị offline (bảo trì, lỗi, hoặc lag nặng) LÂU HƠN <code>delete.retention.ms</code>?</strong> Trước khi tắt, Consumer C đã lưu <code>EQP-003</code> vào bảng cục bộ của nó. Trong lúc nó ngủ, Lượt Compaction 1 giữ tombstone, hết cửa sổ ân hạn, rồi Lượt Compaction 2 xoá vĩnh viễn tombstone. Lúc Consumer C tỉnh dậy và đọc tiếp từ offset đã commit, offset 6 (tombstone) không còn tồn tại trên đĩa nữa — Consumer C lướt thẳng qua mà <strong>không bao giờ nhận được tín hiệu xoá</strong>. Trong bảng cục bộ của Consumer C, <code>EQP-003</code> sống dai vĩnh viễn thành một <strong>Zombie Record (bản ghi ma)</strong>!</p>

<p>Còn chính sách lai <strong><code>cleanup.policy=compact,delete</code></strong> thì sao? Kafka cho phép bật đồng thời cả hai chính sách trên cùng một topic: Log Compaction nén trùng theo key trên các segment đóng, <em>đồng thời</em> chính sách <code>delete</code> vẫn unlink cả segment đóng khi quá <code>retention.ms</code> hoặc vượt <code>retention.bytes</code>. Chế độ lai này thật sự hữu ích cho <em>trạng thái có hạn sử dụng</em> (như giỏ hàng tạm hay phiên hoạt động 30 ngày) hoặc yêu cầu trần lưu trữ pháp lý (bạn sẽ học kỹ hơn ở khoá <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>) — nhưng nhớ siết <code>segment.ms</code> (vì mặc định là 7 ngày, nếu không bản nháp "48 giờ" có thể sống tới ~9 ngày) và ứng dụng vẫn phải tự kiểm trường <code>expiresAt</code> vì retention của Kafka chỉ xoá theo segment đóng, không chính xác tới từng giờ. Ngược lại, bật <code>compact,delete</code> cho một bảng danh mục thực thể sống lâu năm như <code>labflow.equipment.state</code> là quả bom mất dữ liệu âm thầm: mọi thiết bị đang hoạt động bình thường nhưng ít khi sửa đổi sẽ bị chính sách <code>delete</code> xoá mất cùng segment cũ!</p>

<table>
  <thead>
    <tr>
      <th>Tham số Compaction / Tombstone</th>
      <th>Mặc định Kafka 4.x</th>
      <th>Vai trò kiểm soát</th>
      <th>Kinh nghiệm tinh chỉnh thực tế</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>min.cleanable.dirty.ratio</code></td>
      <td><code>0.5</code> (50%)</td>
      <td>Ngưỡng tối thiểu của <code>dirtyBytes / (cleanBytes + dirtyBytes)</code> để Log Cleaner bắt đầu nén segment đóng.</td>
      <td>Hạ thấp (vd <code>0.1–0.3</code>) nếu muốn đĩa gọn hơn (đổi lấy nhiều I/O hơn); đặt quá cao khiến dữ liệu cũ nằm lâu trên đĩa.</td>
    </tr>
    <tr>
      <td><code>delete.retention.ms</code></td>
      <td><code>86400000</code> (24 giờ)</td>
      <td>Thời gian giữ Tombstone (<code>value = null</code>) sau khi compaction gặp lần đầu trước khi xoá hẳn.</td>
      <td>Đặt dài hơn thời gian bảo trì/downtime lớn nhất của consumer (vd <code>604800000</code> = 7 ngày cho topic trạng thái quan trọng).</td>
    </tr>
    <tr>
      <td><code>segment.ms</code></td>
      <td><code>604800000</code> (7 ngày)</td>
      <td>Khoảng thời gian tối đa trước khi bản ghi mới ép roll Active Segment để nó đủ điều kiện nén/xoá.</td>
      <td>Hạ xuống <code>86400000</code> (1 ngày) cho compacted topic ít ghi hoặc <code>3600000</code> (1 giờ) cho topic <code>compact,delete</code> hạn ngắn.</td>
    </tr>
    <tr>
      <td><code>min.compaction.lag.ms</code> / <code>max.compaction.lag.ms</code></td>
      <td><code>0</code> / <code>Long.MAX_VALUE</code></td>
      <td>Độ trễ tối thiểu / tối đa trước khi bản ghi được phép (hoặc bắt buộc) đem nén.</td>
      <td>Tăng <code>min.compaction.lag.ms</code> khi consumer phía sau cần kịp đọc các trạng thái trung gian trước khi bị gộp.</td>
    </tr>
  </tbody>
</table>

<h4>Demo 3 (mô phỏng chạy thật): Vòng đời 2 pha của Tombstone, lỗi Zombie Record trên Consumer C và bẫy <code>compact,delete</code></h4>
<p>Chạy Demo 3 để thấy bảng trạng thái của Consumer A, B, C tách lệch nhau ra sao — và thấy <code>compact,delete</code> làm bay mất 2 thiết bị đang hoạt động:</p>

<pre><code class="language-bash">node chay/kafka-5-4-retention-compaction/03-mo-phong-tombstone-va-zombie-record.mjs</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/kafka-5-4-retention-compaction/03-mo-phong-tombstone-va-zombie-record.mjs</span>
if (r.value === null) {
  <span class="tok-comment">// Lần đầu compaction thấy tombstone: đóng dấu mốc deleteHorizon = hiện_tại + delete.retention.ms</span>
  const horizon = r.deleteHorizonHour ?? nowHour + deleteRetentionHours;
  if (nowHour &gt;= horizon) {
    purgedTombstone++;
    continue; <span class="tok-comment">// Pha 2: đã quá delete.retention.ms -&gt; xoá vĩnh viễn tombstone</span>
  }
  keptTombstone++;
  out.push({ ...r, deleteHorizonHour: horizon });
}</code></pre>

<div class="out">[MÔ PHỎNG — không phải Kafka thật]
Đo trên máy soạn (macOS arm64, Node 26.8.1) — mô phỏng vòng đời Tombstone, Zombie Record và compact,delete.

=== PHẦN A: VÒNG ĐỜI 2 PHA CỦA TOMBSTONE (delete.retention.ms=24h) ===
Ban đầu: 8 bản ghi, có Tombstone cho EQP-003 ở offset=6 (t=6h).
Consumer C đã đọc tới offset 5 (có EQP-003 trong bảng cục bộ) rồi dừng bảo trì lúc t=6h.

[t=10h] Lượt Compaction 1: bỏ 3 bản cũ, GIỮ 1 tombstone (offset=6, giữ tới t=34h), xoá hẳn 0 tombstone.
[t=12h] Consumer A (online) đọc log: có EQP-003 không? KHÔNG (ĐÚNG — đã nhận tombstone offset=6)
[t=42h] Lượt Compaction 2: bỏ 0 bản cũ, giữ 0 tombstone, XOÁ VĨNH VIỄN 1 tombstone.

So sánh bảng trạng thái 3 consumer tại t=42h (sự thật: EQP-003 ĐÃ BỊ XOÁ):
  - Consumer A (online liên tục)    : [EQP-001, EQP-002, EQP-004, EQP-005] =&gt; KHỚP
  - Consumer B (mới đọc từ offset 0): [EQP-001, EQP-002, EQP-004, EQP-005] =&gt; KHỚP
  - Consumer C (offline 36h, đọc tiếp từ offset 6, nhận 0 tombstone): [EQP-001, EQP-002, EQP-003, EQP-004, EQP-005] =&gt; ZOMBIE RECORD! (EQP-003 sống ma!)

=== PHẦN B: BẪY CẤU HÌNH LAI cleanup.policy=compact,delete (retention.ms=7d) ===
  - 00000000000000000000.log | tuổi=9d &gt; 7d =&gt; BỊ CHÍNH SÁCH delete UNLINK!
  - 00000000000000000040.log | tuổi=2d &lt;= 7d =&gt; CÒN SỐNG
  Hậu quả trên bảng trạng thái ở Ngày 10: MẤT 2 thiết bị đang hoạt động (EQP-001 (tủ an toàn ít sửa), EQP-004 (máy ly tâm)), chỉ còn 2 thiết bị.</div>

<p>So sánh cả 3 consumer lúc <code>t = 42h</code>: <strong>Consumer A</strong> (online) nhận được offset 6 nên xoá gọn <code>EQP-003</code>; <strong>Consumer B</strong> (mới bật đọc từ offset 0) không hề thấy <code>EQP-003</code> — cả hai đều khớp sự thật. Duy nhất <strong>Consumer C</strong> (offline <code>36h &gt; 24h</code>) nhận <code>0</code> tombstone và giữ <code>EQP-003</code> sống ma vĩnh viễn! Còn ở Phần B, bật <code>compact,delete</code> với <code>retention.ms=7d</code> đã xoá sạch hai thiết bị đang chạy ngon lành (<code>EQP-001</code> và <code>EQP-004</code>) chỉ vì 9 ngày không ai cập nhật chúng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gửi chuỗi rỗng <code>""</code> hoặc <code>"{}"</code> thay vì <code>null</code> làm tombstone, hoặc đặt <code>delete.retention.ms</code> ngắn hơn kỳ bảo trì cuối tuần.</strong> Thứ nhất, trong giao thức nhị phân của Kafka, tombstone bắt buộc là giá trị <code>null</code> thật sự (<code>null</code> trong Java/KafkaJS). Nếu bạn tuần tự hoá một đối tượng rỗng <code>"{}"</code> hay chuỗi rỗng <code>""</code>, Kafka thấy payload 0–2 byte khác <code>null</code> nên coi đó là một bản cập nhật trạng thái bình thường và giữ mãi mãi chứ không bao giờ xoá khoá! Thứ hai, nếu dịch vụ consumer dừng bảo trì cuối tuần 48 tiếng trong khi <code>delete.retention.ms</code> chỉ để 24 tiếng, khi bật lại nó sẽ dính Zombie Record. Hãy đặt <code>delete.retention.ms</code> đủ rộng (vd 7 ngày cho topic trạng thái quan trọng) và cảnh báo lag từ rất sớm trước ngưỡng đó.</p></div>

<h3>4. Lệnh CLI và mã cấu hình thật trên Apache Kafka 4.x (CLI, Node.js KafkaJS &amp; Spring Kafka)</h3>
<p><em>(Các đoạn lệnh và mã thật dưới đây không chạy trực tiếp trong bài — cần broker Kafka 4.4.0 dựng ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>; hành vi retention, compaction và tombstone tương đương đã chạy kiểm ở Demo 1–3 phía trên.)</em></p>

<h4>Tạo và chỉnh động retention &amp; compaction bằng CLI của Kafka 4.x</h4>
<pre><code class="language-bash"><span class="tok-comment"># 1) Topic cảm biến lưu lượng cao: chính sách delete có ĐỦ phanh thời gian (3 ngày) và phanh dung lượng/partition (5 GiB)</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.telemetry.raw --partitions 24 --replication-factor 3 &#92;
  --config cleanup.policy=delete &#92;
  --config retention.ms=259200000 &#92;
  --config retention.bytes=5368709120 &#92;
  --config min.insync.replicas=2

<span class="tok-comment"># 2) Topic bảng trạng thái: chính sách compact, hạ segment (100 MiB) + roll mỗi 1 ngày để key ít sửa sớm được nén,</span>
<span class="tok-comment">#    kèm giữ tombstone 7 ngày tránh zombie record khi bảo trì cuối tuần</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.equipment.state --partitions 6 --replication-factor 3 &#92;
  --config cleanup.policy=compact &#92;
  --config segment.bytes=104857600 &#92;
  --config segment.ms=86400000 &#92;
  --config delete.retention.ms=604800000 &#92;
  --config min.cleanable.dirty.ratio=0.5 &#92;
  --config min.insync.replicas=2

<span class="tok-comment"># 3) Xem và sửa ĐỘNG retention KHÔNG cần khởi động lại broker (vd hạ khẩn cấp khi đĩa đầy)</span>
docker exec -it kafka /opt/kafka/bin/kafka-configs.sh &#92;
  --bootstrap-server localhost:9092 --describe --entity-type topics --entity-name labflow.telemetry.raw

docker exec -it kafka /opt/kafka/bin/kafka-configs.sh &#92;
  --bootstrap-server localhost:9092 --alter --entity-type topics --entity-name labflow.telemetry.raw &#92;
  --add-config retention.ms=86400000</code></pre>
<p>Khi bạn chạy <code>kafka-configs.sh --describe</code> trên máy mình, Kafka in ra dòng <code>Dynamic configs for topic ...</code> liệt kê từng cấu hình đã ghi đè ở cấp topic (như <code>retention.ms=259200000</code>, <code>cleanup.policy=compact</code>) kèm nhãn nguồn <code>DYNAMIC_TOPIC_CONFIG</code>. Mẹo nhỏ: nếu cần xoá sạch dữ liệu cũ trên một topic <code>delete</code> ở môi trường dev/staging mà không muốn xoá rồi tạo lại topic (giữ nguyên ACL và số partition), bạn chỉ cần tạm hạ <code>retention.ms=1000</code>, chờ luồng retention quét dọn sạch segment đóng, rồi trả lại <code>retention.ms=604800000</code>.</p>

<h4>Node.js (TypeScript / KafkaJS): ghi trạng thái + gửi Tombstone (<code>value: null</code>) và dựng Bảng trạng thái cục bộ</h4>
<p><em>(Nhớ kiểm tra tình trạng bảo trì trên GitHub/npm giữa KafkaJS và <code>@confluentinc/kafka-javascript</code> trước khi chọn client Node.js cho dự án production — xem kỹ ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>.)</em></p>
<pre><code class="language-typescript"><span class="tok-comment">// Không chạy trong bài — cần broker Kafka cục bộ (Bài 0.2) + đã cài kafkajs</span>
import crypto from 'node:crypto';
import { Kafka } from 'kafkajs';

const kafka = new Kafka({ clientId: 'labflow-equipment-svc', brokers: ['localhost:9092'] });
const producer = kafka.producer({ idempotent: true });

export async function startEquipmentProducer() {
  await producer.connect(); <span class="tok-comment">// Kết nối một lần lúc khởi động, tái sử dụng suốt vòng đời ứng dụng</span>
}

export async function stopEquipmentProducer() {
  await producer.disconnect();
}

export async function upsertEquipmentState(equipmentId: string, state: object) {
  await producer.send({
    topic: 'labflow.equipment.state',
    acks: -1, <span class="tok-comment">// acks=all</span>
    messages: [{ key: equipmentId, value: JSON.stringify(state) }],
  });
}

<span class="tok-comment">// Tombstone: key BẮT BUỘC khác null, value BẮT BUỘC là null thật sự (KHÔNG dùng "" hay "{}")</span>
export async function deleteEquipmentState(equipmentId: string) {
  await producer.send({
    topic: 'labflow.equipment.state',
    acks: -1,
    messages: [{ key: equipmentId, value: null }],
  });
}

<span class="tok-comment">// Bảng trạng thái trong RAM dựng lại từ offset 0 sau MỖI lần khởi động:</span>
<span class="tok-comment">// Dùng groupId riêng cho mỗi lần khởi động/instance (hoặc chủ động seek mọi partition về 0)</span>
<span class="tok-comment">// và tắt autoCommit để không làm rác __consumer_offsets bằng các group tạm thời.</span>
const stateTable = new Map&lt;string, Record&lt;string, unknown&gt;&gt;();
export async function startStateReader() {
  const instanceId = process.env.HOSTNAME ?? 'local';
  const consumer = kafka.consumer({
    groupId: 'cg.inventory-cache.' + instanceId + '-' + crypto.randomUUID(),
  });
  await consumer.connect();
  await consumer.subscribe({ topic: 'labflow.equipment.state', fromBeginning: true });
  await consumer.run({
    autoCommit: false,
    eachMessage: async ({ message }) =&gt; {
      if (!message.key) return;
      const key = message.key.toString('utf8');
      if (message.value === null) {
        stateTable.delete(key); <span class="tok-comment">// Tombstone -&gt; xoá khỏi bảng trạng thái cục bộ</span>
      } else {
        stateTable.set(key, JSON.parse(message.value.toString('utf8')));
      }
    },
  });
}</code></pre>
<p><strong>Vì sao KHÔNG được dùng <code>groupId</code> cố định cho <code>Map</code> trong RAM?</strong> Có hai lý do sống còn: (1) <code>fromBeginning: true</code> chỉ có tác dụng khi nhóm <em>chưa từng có committed offset</em> — sau khi restart, <code>Map</code> trong RAM mất sạch nhưng Kafka vẫn nhớ offset cũ nên consumer đọc tiếp từ đuôi, khiến bảng gần như rỗng; (2) khi chạy nhiều instance chung một <code>groupId</code>, Kafka chia 6 partition ra nhiều máy nên mỗi máy chỉ nắm một phần danh mục thiết bị! Đặt <code>groupId</code> riêng cho mỗi lần khởi động/instance (kèm <code>autoCommit: false</code>) — hoặc tự gọi <code>seek</code> đưa từng partition được gán về offset <code>0</code> khi khởi động — đảm bảo mọi instance đều dựng lại đủ toàn bộ bảng trạng thái trong RAM.</p>

<h4>Java / Spring Boot (Spring for Apache Kafka): <code>TopicBuilder.compact()</code>, bắn Tombstone và <code>@Payload(required = false)</code></h4>
<pre><code class="language-java"><span class="tok-comment">// Không chạy trong bài — cần Spring Boot + spring-kafka + broker Kafka cục bộ (Bài 0.2 &amp; 6.1)</span>
import org.apache.kafka.clients.admin.NewTopic;
import org.apache.kafka.common.config.TopicConfig;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import org.springframework.kafka.annotation.KafkaListener;
import org.springframework.kafka.config.TopicBuilder;
import org.springframework.kafka.core.KafkaTemplate;
import org.springframework.kafka.support.KafkaHeaders;
import org.springframework.messaging.handler.annotation.Header;
import org.springframework.messaging.handler.annotation.Payload;
import org.springframework.stereotype.Service;

@Configuration
public class EquipmentTopicConfig {
  @Bean
  public NewTopic equipmentStateTopic() {
    return TopicBuilder.name("labflow.equipment.state")
        .partitions(6)
        .replicas(3)
        .compact() <span class="tok-comment">// đặt cleanup.policy=compact</span>
        .config(TopicConfig.SEGMENT_BYTES_CONFIG, "104857600")
        .config(TopicConfig.SEGMENT_MS_CONFIG, "86400000")
        .config(TopicConfig.DELETE_RETENTION_MS_CONFIG, "604800000")
        .config(TopicConfig.MIN_IN_SYNC_REPLICAS_CONFIG, "2")
        .build();
  }
}

@Service
public class EquipmentStateService {
  private final KafkaTemplate&lt;String, String&gt; kafkaTemplate;
  public EquipmentStateService(KafkaTemplate&lt;String, String&gt; kafkaTemplate) {
    this.kafkaTemplate = kafkaTemplate;
  }

  public void publishTombstone(String equipmentId) {
    <span class="tok-comment">// Truyền value = null để phát bản ghi Tombstone xoá key này</span>
    kafkaTemplate.send("labflow.equipment.state", equipmentId, (String) null);
  }

  <span class="tok-comment">// groupId cố định + auto.offset.reset=earliest: chỉ phù hợp khi ghi vào CSDL BỀN (vd PostgreSQL).</span>
  <span class="tok-comment">// Nếu không đặt auto.offset.reset=earliest (mặc định là latest), group mới sẽ bỏ qua toàn bộ trạng thái đã có!</span>
  @KafkaListener(
      topics = "labflow.equipment.state",
      groupId = "cg.inventory-db.equipment-state",
      properties = "auto.offset.reset=earliest")
  public void onStateChange(
      @Header(KafkaHeaders.RECEIVED_KEY) String equipmentId,
      @Payload(required = false) String payloadJson) {
    if (payloadJson == null) {
      <span class="tok-comment">// Nhận Tombstone -&gt; xoá equipmentId khỏi CSDL đọc bền vững</span>
      removeLocalEquipment(equipmentId);
      return;
    }
    upsertLocalEquipment(equipmentId, payloadJson);
  }
}</code></pre>
<p><strong>Phân biệt CSDL bền vs cache RAM khi dùng Spring <code>@KafkaListener</code>:</strong> Luôn khai báo <code>properties = "auto.offset.reset=earliest"</code> (mặc định Kafka là <code>latest</code>, khiến consumer group mới bỏ qua toàn bộ trạng thái đã tồn tại). Đồng thời cần phân biệt rõ đích lưu: dùng <code>groupId</code> cố định như ví dụ trên <em>chỉ hợp</em> khi <code>upsertLocalEquipment</code>/<code>removeLocalEquipment</code> ghi xuống một <strong>CSDL bền</strong> (như PostgreSQL) còn nguyên sau khi restart. Còn nếu bạn dựng <strong>cache trong RAM</strong> trên từng pod, bạn bắt buộc phải đọc lại toàn bộ mọi partition từ offset <code>0</code> mỗi lần khởi động (dùng <code>groupId</code> riêng cho mỗi lần khởi động/instance hoặc cài <code>ConsumerSeekAware</code> để <code>seekToBeginning</code>).</p>

<h4>Bản thiết kế retention &amp; compaction cho 5 topic LabFlow (hoàn thiện bản đồ Chương 5)</h4>
<table>
  <thead>
    <tr>
      <th>Topic LabFlow (từ Bài 5.2)</th>
      <th><code>cleanup.policy</code></th>
      <th>Cấu hình Retention / Compaction</th>
      <th>Lý do chọn</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>labflow.booking.events</code></td>
      <td><code>delete</code></td>
      <td><code>retention.ms=604800000</code> (7d), <code>retention.bytes=2 GiB/part</code></td>
      <td>Đủ cửa sổ 7 ngày để gỡ lỗi &amp; chạy consumer phân tích mới; trần toàn cụm <code>6 &times; 3 &times; 3 GiB = 54 GiB</code>.</td>
    </tr>
    <tr>
      <td><code>labflow.loan.events</code></td>
      <td><code>delete</code></td>
      <td><code>retention.ms=604800000</code> (7d), <code>retention.bytes=5 GiB/part</code></td>
      <td>Luồng nghiệp vụ chính; lịch sử thanh toán/đối soát dài hạn được đổ xuống PostgreSQL/object storage qua Sink (<a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>).</td>
    </tr>
    <tr>
      <td><code>labflow.equipment.state</code></td>
      <td><code>compact</code></td>
      <td><code>segment.bytes=100 MiB</code>, <code>segment.ms=1d</code>, <code>delete.retention.ms=7d</code></td>
      <td>Ảnh chụp trạng thái chuẩn cho mỗi <code>equipmentId</code>; không thêm <code>delete</code> để thiết bị ít sửa sống mãi; giữ tombstone 7 ngày tránh bản ghi ma.</td>
    </tr>
    <tr>
      <td><code>labflow.telemetry.raw</code></td>
      <td><code>delete</code></td>
      <td><code>retention.ms=259200000</code> (3d), <code>retention.bytes=5 GiB/part</code></td>
      <td>Lưu lượng ghi lớn nhất; cắt ngắn 3 ngày kèm phanh byte/partition để bảo vệ ổ đĩa broker.</td>
    </tr>
    <tr>
      <td><code>labflow.notification.dlq</code></td>
      <td><code>delete</code></td>
      <td><code>retention.ms=2592000000</code> (30d), <code>retention.bytes=1 GiB/part</code></td>
      <td>Lưu lượng rất nhỏ; giữ 30 ngày để đội kỹ thuật có đủ thời gian mổ lỗi và phát lại thư chết (<a href="/courses/kafka/learn?lessonSlug=kafka-4-4-thu-tu-dlq">Bài 4.4</a>).</td>
    </tr>
  </tbody>
</table>

<h3>5. "Nếu… thì sao", bằng chứng thực tế có nguồn, bài học từ cuongthai.com và góc kẻ xấu</h3>

<h4>Bốn tình huống "Nếu… thì sao" hay gặp khi đi làm backend</h4>
<ol>
  <li><strong>Nếu một consumer đã offline lâu hơn <code>delete.retention.ms</code> và bị dính Zombie Record thì sửa thế nào?</strong> Chỉ cho nó chạy tiếp từ offset đã commit sẽ không bao giờ sửa được những tombstone đã biến mất. Cách duy nhất sạch sẽ là xoá trắng bảng trạng thái cục bộ (truncate/rebuild state store) rồi đặt lại offset của consumer group về <code>earliest</code> (offset <code>0</code>) để nó dựng lại toàn bộ State Table từ đầu.</li>
  <li><strong>Nếu một compacted topic ít ghi (vd chỉ 10 MiB/tuần) mà giữ nguyên mặc định <code>segment.bytes=1 GiB</code> và <code>segment.ms=604800000</code> (7 ngày)?</strong> Vì <code>segment.ms</code> mặc định là 7 ngày, Active Segment <em>không</em> mở suốt nhiều tháng khi vẫn có bản ghi mới — hễ có bản ghi đến cách bản ghi đầu tiên của segment từ 7 ngày trở lên thì Kafka sẽ roll segment. Dù vậy, 7 ngày vẫn là độ trễ lớn trước khi Active Segment đủ điều kiện nén/dọn tombstone (còn trên topic <code>delete</code>, bản ghi có thể sống tới khoảng <strong><code>segment.ms + retention.ms</code></strong>!). Hãy hạ cả <code>segment.bytes</code> (vd 50–100 MiB) lẫn <code>segment.ms</code> (vd <code>86400000</code> = 1 ngày) cho các compacted topic lưu lượng thấp để segment đóng và nén đều đặn.</li>
  <li><strong>Nếu người dùng yêu cầu "Quyền được xoá dữ liệu cá nhân" (GDPR / luật bảo vệ dữ liệu — bạn sẽ học kỹ ở <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>) đối với dữ liệu đã lỡ ghi vào Kafka?</strong> Trên topic <code>delete</code>, không thể xoá lẻ 1 dòng trong segment đóng — chỉ có thể đặt retention ngắn hơn thời hạn cam kết hoặc tránh ghi PII thô vào Kafka. Trên topic <code>compact</code>, gửi Tombstone và đảm bảo <code>segment.ms + delete.retention.ms</code> nhỏ hơn hạn SLA. Với nhật ký sự kiện bất biến lưu lâu dài, các công ty dùng kỹ thuật <strong>Crypto-shredding (huỷ khoá mã hoá)</strong>: mã hoá phần PII bằng một khoá riêng của từng người dùng lưu trong kho khoá ngoài; khi cần xoá người dùng đó, chỉ cần huỷ khoá mã hoá thì mọi bản ghi cũ trong Kafka lập tức biến thành mảng byte vô nghĩa mà không phải đụng vào segment bất biến.</li>
  <li><strong>Nếu ổ đĩa broker chạm mốc 90% lúc 2 giờ sáng trên production?</strong> Tuyệt đối không chạy tay <code>rm -rf</code> trên các tệp <code>.log</code> trong thư mục dữ liệu của broker (sẽ làm hỏng siêu dữ liệu partition và đánh sập broker!). Thay vào đó, chạy <code>kafka-configs.sh --alter</code> giảm động <code>retention.ms</code> (hoặc đặt <code>retention.bytes</code> chặt hơn) trên các topic ít quan trọng lưu lượng lớn như <code>labflow.telemetry.raw</code> để Kafka tự <code>unlink()</code> sạch các segment đóng cũ nhất chỉ sau vài phút mà cụm vẫn chạy bình thường.</li>
</ol>

<h4>Bằng chứng thực tế có nguồn chính thống</h4>
<p>Trong hai bài blog kỹ thuật chính thức của <strong>Cloudflare</strong> — <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em> (19/07/2022, vận hành 14 cụm với ~330 node trên production từ năm 2014, xử lý hơn một nghìn tỉ tin nhắn giữa các dịch vụ) và <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em> (24/01/2023) — Cloudflare ghi nhận một bài học vận hành cụ thể: với các ứng dụng Kafka chạy trên Kubernetes, kiểm tra sống (liveness) kiểu cũ chỉ kiểm xem consumer còn kết nối tới broker hay không khiến consumer bị kẹt vẫn báo "khoẻ"; vì vậy họ đổi sang kiểm dựa trên việc committed offset/lag có tiến lên hay không để Kubernetes tự khởi động lại consumer bị kẹt.</p>
<p><strong>Liên hệ với bài này (suy luận của bài, không phải nội dung bài viết Cloudflare nêu trực tiếp):</strong> đặt sự cố consumer kẹt đó vào cơ chế lưu trữ vừa học, hệ quả hiện ra ngay — nếu consumer kẹt quá <code>retention.ms</code> trên topic <code>delete</code>, broker sẽ xoá segment trước khi consumer kịp đọc gây mất dữ liệu vĩnh viễn; còn trên topic <code>compact</code>, kẹt quá <code>delete.retention.ms</code> sẽ bỏ lỡ tombstone đã bị xoá và tích tụ Zombie Record.</p>

<div class="note-ct">
  <p><strong>Bài học thật từ vận hành cuongthai.com (đúng sự cố đã ghi nhận):</strong></p>
  <ul>
    <li><strong>Hết đĩa chưa bao giờ là chuyện lý thuyết (18/08/2026):</strong> Một lần deploy trên <code>cuongthai.com</code> chết giữa chừng với lỗi <code>no space left on device</code> (đĩa VPS tụt còn 1,8 GB khi build Next.js), và trước đó cache build Docker từng phình 7,6 GB ngay trên chính ổ đĩa chứa PostgreSQL — buộc phải gắn thêm job dọn đĩa tự động hằng tuần (GitHub Actions cron) làm lá chắn. Trong Kafka, để <code>retention.bytes=-1</code> cũng là canh bạc y hệt: một đợt tải vọt có thể làm đầy ổ đĩa broker trước cả khi chạm mốc 7 ngày. Luôn đi kèm <code>retention.bytes</code> tính đủ theo <code>P &times; RF</code>.</li>
    <li><strong>Rác dev/test bám vĩnh viễn trên compacted topic:</strong> Chạy test cục bộ với khoá Cloudflare R2 thật đã để lại tệp rác trên bucket production phải dọn tay. Trên một <code>compact</code> topic của Kafka (vốn không tự xoá theo thời gian!), key rác từ môi trường dev bắn nhầm vào cụm production sẽ <em>không</em> tự biến mất sau 7 ngày — bạn bắt buộc phải bắn đúng từng bản ghi Tombstone để dọn sạch!</li>
  </ul>
</div>

<h4>Góc kẻ xấu (kịch bản giả định — không gán cho công ty có tên)</h4>
<ul>
  <li><strong>Kịch bản giả định 1 — Tấn công làm cạn đĩa broker (Disk Exhaustion / Log Flooding):</strong> Giả sử một API công khai đẩy telemetry vào topic Kafka để mặc định <code>retention.bytes=-1</code> và <code>retention.ms=7 ngày</code>. Kẻ tấn công xả liên tục các payload sát ngưỡng kích thước tối đa, lấp đầy 100% ổ đĩa broker chỉ trong vài giờ; cả cụm broker ngừng nhận ghi cho <em>mọi</em> topic khác (không riêng gì topic bị tấn công). <strong>Cách phòng:</strong> Giới hạn tốc độ (rate limit) ngay cửa API, khoá trần <code>max.message.bytes</code>, bật hạn mức producer quota trên broker và luôn đặt phanh <code>retention.bytes</code> (tính theo <code>P &times; RF</code>) cho topic lưu lượng cao để một topic ồn ào không thể kéo sập toàn cụm.</li>
  <li><strong>Kịch bản giả định 2 — Bơm khoá độ phân tán vô hạn (High-Cardinality Key Flooding) hoặc bắn Tombstone giả vào Compacted Topic:</strong> Trên một compacted topic không kiểm soát chặt đầu vào hoặc thiếu ACL (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>), nếu kẻ xấu bơm các key dạng UUID ngẫu nhiên mới tinh liên tục, Log Compaction không gộp được bản nào khiến đĩa phình vô hạn; tệ hơn, nếu một dịch vụ bị lộ quyền <code>WRITE</code> quá rộng, kẻ xấu có thể bắn hàng loạt Tombstone giả (<code>{ key: "EQP-001", value: null }</code>), xoá sạch danh mục thiết bị hoặc cờ tính năng khỏi cache của mọi dịch vụ phía sau! <strong>Cách phòng:</strong> Chỉ dùng tập khoá miền hữu hạn cho compacted topic, siết ACL quyền <code>WRITE</code> theo nguyên tắc tối thiểu (chỉ đúng dịch vụ chủ sở hữu mới được ghi/xoá key), và đặt cảnh báo dung lượng partition cũng như đột biến số lượng tombstone (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>).</li>
</ul>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Chính sách "hai lớp phanh" khai báo bằng GitOps:</strong> Mọi topic <code>delete</code> khai báo trong Terraform/GitOps (bạn sẽ học kỹ hơn ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>) đều phải ghi rõ cả <code>retention.ms</code> (nhu cầu phát lại của nghiệp vụ) lẫn <code>retention.bytes</code> (trần an toàn tính theo <code>P &times; RF</code>). Pull Request nào để <code>retention.bytes=-1</code> cho topic lưu lượng cao sẽ bị chặn ngay lúc review.</li>
  <li><strong>Phân tách rạch ròi Event Stream vs State Topic:</strong> Đội nền tảng gắn nhãn rõ trên Danh mục sự kiện (Event Catalog): topic <code>delete</code> dùng cho dòng sự kiện bất biến (lưu lạnh dài hạn thì đổ sang S3/R2 qua Kafka Connect Sink ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-4-sink">Bài 7.4</a>), còn topic <code>compact</code> dành riêng cho ảnh chụp trạng thái có tập key hữu hạn và <code>delete.retention.ms</code> rõ ràng.</li>
  <li><strong>Giám sát luồng Log Cleaner &amp; khoảng an toàn retention:</strong> Bảng điều khiển SRE (<a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) đặt cảnh báo đỏ ngay nếu luồng Log Cleaner chết (JMX <code>kafka.log:type=LogCleaner,name=DeadThreadCount &gt; 0</code> — lỗi âm thầm kinh điển khiến compaction dừng hẳn và đĩa phình không ai hay!), nếu ổ đĩa broker vượt 70–75%, hoặc nếu consumer lag tiến gần ngưỡng <code>retention.ms</code> / <code>delete.retention.ms</code>.</li>
  <li><strong>Runbook khẩn cấp khi đĩa sắp đầy:</strong> Đội trực on-call luôn có sẵn danh sách ưu tiên những topic nào được phép hạ động <code>retention.ms</code> bằng <code>kafka-configs.sh</code> (cảm biến thô, log debug) và những topic nào bị cấm tuyệt đối (<code>__consumer_offsets</code>, <code>_schemas</code>, các topic bảng trạng thái).</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Nếu Kafka là hệ nhắn tin, vì sao tin nhắn không biến mất ngay sau khi consumer đọc xong? Và Kafka làm gì để không đầy đĩa?</strong>
    <br><em>Trả lời mẫu:</em> Kafka là nhật ký phân tán chỉ ghi thêm chứ không phải hàng đợi xoá-sau-khi-ack truyền thống, nhờ vậy nhiều consumer group đọc độc lập và phát lại được. Để khống chế dung lượng đĩa, Kafka xoá nguyên các segment đã đóng theo chính sách <code>cleanup.policy=delete</code> (<code>retention.ms</code> — mặc định 7 ngày — và/hoặc <code>retention.bytes</code> trên mỗi partition) hoặc gộp trùng theo khoá bằng <code>cleanup.policy=compact</code>.
    <br><em>Câu đào sâu "vì sao":</em> "Kafka có xoá lẻ từng bản ghi quá hạn trong một segment không?" &rarr; Không, nó xoá nguyên segment đã đóng trong O(1) bằng <code>unlink()</code> chỉ khi bản ghi mới nhất (<code>maxTimestamp</code>) trong segment đó đã quá <code>retention.ms</code>.
    <br><em>Lỗi hay gặp:</em> Trả lời "Kafka xoá tin sau khi mọi consumer group đều đã commit offset" (retention trên broker hoàn toàn độc lập với vị trí đọc của consumer!).</li>
  <li><strong>[Junior] Bạn đặt <code>retention.bytes=5 GiB</code> trên một topic có 24 partition và <code>RF=3</code>. Cả cụm có thể tốn tối đa khoảng bao nhiêu dung lượng đĩa cho topic này?</strong>
    <br><em>Trả lời mẫu:</em> <code>retention.bytes</code> áp dụng <strong>trên mỗi bản sao partition</strong>, cộng thêm tối đa 1 Active Segment đang mở (<code>segment.bytes</code> mặc định 1 GiB). Vậy mỗi bản sao có thể tới ~<code>6 GiB</code>, tổng toàn cụm là <code>24 &times; 3 &times; 6 = 432 GiB</code> (~<code>144 GiB</code> mỗi broker trên cụm 3 broker).
    <br><em>Câu đào sâu "vì sao":</em> "Vì sao một bản ghi trên topic ít ghi đặt <code>retention.ms=3 ngày</code> vẫn có thể nằm trên đĩa tới khoảng 9–10 ngày?" &rarr; Vì <code>segment.bytes</code> mặc định 1 GiB còn <code>segment.ms</code> mặc định <strong>7 ngày</strong> (<code>604800000</code> ms). Khi bản ghi lác đác đến trong cửa sổ 7 ngày chưa đầy 1 GiB, Active Segment vẫn mở; tới khoảng Ngày 7 segment mới roll, lúc đó <code>maxTimestamp</code> của segment đóng nằm sát Ngày 7 nên <code>retention.ms=3 ngày</code> lại đếm thêm 3 ngày từ mốc đó &rArr; bản ghi có thể sống tới khoảng <strong><code>segment.ms + retention.ms</code></strong> (~10 ngày). Hạ <code>segment.ms</code> sẽ rút ngắn trần này.
    <br><em>Lỗi hay gặp:</em> Tưởng <code>retention.bytes</code> là tổng cho cả topic (tính thiếu dung lượng gấp 10–100 lần!).</li>
  <li><strong>[Mid-level, 1–2 năm] Trình bày cơ chế bên trong của log compaction, tombstone là gì, và vì sao cần <code>delete.retention.ms</code>?</strong>
    <br><em>Trả lời mẫu:</em> Một compacted partition gồm Clean Tail, Dirty Head và Active Segment (không bao giờ bị nén). Khi <code>dirtyBytes / (cleanBytes + dirtyBytes) &gt;= min.cleanable.dirty.ratio</code> (mặc định <code>0.5</code>), Log Cleaner dựng Offset Map trên Dirty Head rồi chép lại các segment đóng, chỉ giữ offset mới nhất của mỗi key (giữ nguyên số offset gốc có lỗ hổng và giữ base offset làm tên tệp của segment đầu nhóm được nén). Muốn xoá một key, producer phải gửi <strong>tombstone</strong> (cùng key, giá trị <code>null</code> thật sự). Compaction chạy 2 pha: pha 1 xoá các bản giá trị cũ nhưng giữ lại tombstone trong suốt cửa sổ <code>delete.retention.ms</code> (mặc định <code>86400000</code> ms = 24 giờ) để consumer đang chạy kịp nhận lệnh xoá; qua mốc đó, pha 2 mới xoá vĩnh viễn chính bản ghi tombstone.
    <br><em>Câu đào sâu "vì sao":</em> "Nếu consumer dừng lâu hơn <code>delete.retention.ms</code> thì sao?" &rarr; Nó bỏ lỡ tombstone đã bị xoá và dính <strong>Zombie Record</strong> trong bảng cục bộ; muốn sửa phải xoá sạch state cục bộ và phát lại từ offset 0.
    <br><em>Lỗi hay gặp:</em> Khẳng định compacted topic lúc nào cũng chỉ có đúng 1 bản ghi/key (sai vì Active Segment và Dirty Head chưa nén vẫn chứa trùng tạm thời), hoặc đề xuất gửi <code>""</code>/<code>"{}"</code> làm tombstone.</li>
  <li><strong>[Senior, 3+ năm] Một đội đề xuất bật <code>cleanup.policy=compact,delete</code> với <code>retention.ms=7 ngày</code> cho topic hồ sơ người dùng để tiết kiệm đĩa, ĐỒNG THỜI tháng sau sẽ tăng từ 6 lên 12 partition. Hai lỗi kiến trúc nghiêm trọng nào sẽ xảy ra và bạn thiết kế lại ra sao?</strong>
    <br><em>Trả lời mẫu:</em> Lỗi 1: Bật <code>compact,delete</code> 7 ngày khiến mọi người dùng đang hoạt động nhưng không sửa hồ sơ trong 7 ngày nằm trong segment cũ bị chính sách <code>delete</code> unlink sạch &rArr; âm thầm mất hồ sơ người dùng thật! Lỗi 2: Tăng từ 6 lên 12 partition tại chỗ làm thay đổi <code>murmur2(userId) % N</code>, cập nhật mới đi sang partition mới trong khi hồ sơ cũ vẫn nằm vĩnh viễn ở partition cũ &rArr; compaction chỉ chạy trong từng partition nên sinh trạng thái song trùng mâu thuẫn. Thiết kế lại: dùng thuần <code>cleanup.policy=compact</code> (tinh chỉnh <code>segment.bytes</code>, <code>segment.ms</code> và <code>delete.retention.ms</code> đủ rộng), tuyệt đối không tăng partition tại chỗ (muốn mở rộng phải di trú sang topic <code>.v2</code> sạch), và nếu cần xoá dữ liệu theo luật thì phát Tombstone hoặc dùng crypto-shredding chứ không đặt hạn thời gian xoá hồ sơ sống.
    <br><em>Câu đào sâu "vì sao":</em> "Vậy khi nào <code>compact,delete</code> mới thật sự đúng chỗ?" &rarr; Chỉ khi trạng thái có tuổi thọ hữu hạn mà bản ghi quá <code>retention.ms</code> vốn <em>nên</em> tự biến mất (vd phiên tạm, giỏ hàng tạm, cache ngắn hạn) — kèm siết chặt <code>segment.ms</code> và tự kiểm <code>expiresAt</code> ở tầng ứng dụng vì retention theo segment không chính xác tới từng giờ.
    <br><em>Lỗi hay gặp:</em> Tưởng <code>compact,delete</code> chỉ xoá các bản ghi cũ bị trùng sau 7 ngày (thực tế <code>delete</code> xoá nguyên cả segment quá hạn, bao gồm cả giá trị mới nhất duy nhất của các key lâu không sửa!).</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Siết retention và kiểm chứng đúng ngưỡng xoá của <code>retention.bytes</code>:</strong> Chạy trước <code>RETENTION_DAYS=2 RETENTION_BYTES=1500 PARTITIONS=12 RF=3 RETENTION_GB_PER_PART=10 node chay/kafka-5-4-retention-compaction/01-mo-phong-retention-thoi-gian-va-dung-luong.mjs</code>. Quan sát <code>retention.ms=2d</code> xoá 2 segment còn <code>1975 B</code>; vì phần vượt (<code>1975 - 1500 = 475 B</code>) nhỏ hơn <code>000025.log</code> (<code>948 B</code>) nên <code>retention.bytes=1500</code> xoá <strong>0</strong> segment — còn <code>3</code> segment (<code>1975 B</code>, <code>Log-Start-Offset=25</code>), còn trần cụm đạt <code>12 &times; 3 &times; (10+1) = 396 GiB</code> (gấp <code>39.6x</code>). Tiếp theo, hạ <code>RETENTION_BYTES=1000</code> (phần vượt <code>975 B &ge; 948 B</code>) và chạy lại để thấy <code>retention.bytes</code> unlink thật <code>000025.log</code>, còn <code>2</code> segment (<code>1027 B</code>, <code>Log-Start-Offset=37</code>).</li>
    <li><strong>Tái hiện bẫy đặt ngưỡng dirty ratio quá cao:</strong> Chạy <code>MIN_DIRTY_RATIO=0.80 node chay/kafka-5-4-retention-compaction/02-mo-phong-log-compaction-bang-trang-thai.mjs</code>. Xác nhận vì <code>dirtyRatio=0.58 &lt; 0.8</code> nên compaction bị bỏ qua hoàn toàn (dọn <code>0</code> bản cũ, giảm <code>0.0%</code>) và dữ liệu cũ nằm mãi trên đĩa.</li>
    <li><strong>Chữa lỗi Zombie Record và lỗi mất thiết bị của <code>compact,delete</code>:</strong> Chạy <code>DELETE_RETENTION_HOURS=48 CONSUMER_C_DOWN_HOURS=36 HYBRID_RETENTION_DAYS=14 node chay/kafka-5-4-retention-compaction/03-mo-phong-tombstone-va-zombie-record.mjs</code>. Xác nhận nâng <code>delete.retention.ms</code> lên <code>48h</code> giúp Consumer C tỉnh dậy ở giờ <code>36h</code> nhận đủ <code>1</code> tombstone và khớp Consumer A, B (không còn zombie!), đồng thời nâng hạn lai lên <code>14d</code> cứu được segment 9 ngày tuổi ở Ngày 10 (<code>MẤT 0 thiết bị</code> — dù vẫn rủi ro nếu quá Ngày 14!).</li>
    <li><strong>Bài tập tự thiết kế (3 topic mới cho LabFlow):</strong> Viết ra giấy hoặc tệp nháp lựa chọn <code>cleanup.policy</code>, key, <code>retention.ms</code>, <code>retention.bytes</code> (và <code>delete.retention.ms</code>/<code>segment.ms</code> nếu compact) cho: (a) <code>labflow.room.config</code> (50 phòng lab, rất ít sửa, luôn phải giữ cấu hình mới nhất và hỗ trợ đóng phòng); (b) <code>labflow.access.logs</code> (luồng quẹt thẻ vào phòng tải cao, 12 partition, RF=3, ngân sách ổ đĩa cả cụm tối đa 180 GiB); và (c) <code>labflow.cart.temp</code> (phiếu giữ chỗ thiết bị tạm chỉ có hiệu lực 48 giờ). Làm xong mới đối chiếu lời giải mẫu bên dưới.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Bước 1 in ra <code>3 segment (1975 B) | Log-Start-Offset=25</code> và <code>396 GiB</code> với <code>RETENTION_BYTES=1500</code>, rồi giảm xuống <code>2 segment (1027 B) | Log-Start-Offset=37</code> khi hạ <code>RETENTION_BYTES=1000</code>; Bước 2 in ra <code>KHÔNG CHẠY</code> và <code>giảm 0.0%</code>; Bước 3 in ra <code>nhận 1 tombstone</code> với <code>KHỚP</code> ở Consumer C và <code>MẤT 0 thiết bị</code>; Bước 4 khớp nguyên tắc lời giải mẫu bên dưới (thuần <code>compact</code> kèm <code>segment.ms</code> cho cấu hình phòng, <code>retention.bytes &le; 4 GiB/part</code> vì <code>12 &times; 3 &times; (4+1) = 180 GiB</code> cho access logs, và <code>compact,delete</code> 48 giờ kèm <code>segment.ms</code> nhỏ + kiểm <code>expiresAt</code> ở ứng dụng cho phiếu tạm).</p>
</div>

<h4>Lời giải mẫu cho Bước 4 (tự thiết kế xong mới đối chiếu)</h4>
<ul>
  <li><strong><code>labflow.room.config</code>:</strong> <code>cleanup.policy=compact</code> (tuyệt đối không thêm <code>delete</code>), key=<code>roomId</code>, hạ <code>segment.bytes</code> (vd 50 MiB) + <code>segment.ms=86400000</code> (1 ngày) để các cập nhật/đóng phòng hiếm hoi sớm đóng segment và được nén, kèm <code>delete.retention.ms=604800000</code> (7 ngày) để tombstone đóng phòng tới kịp các consumer bảo trì.</li>
  <li><strong><code>labflow.access.logs</code>:</strong> <code>cleanup.policy=delete</code>, key=<code>cardId</code> (hoặc <code>roomId</code>), <code>retention.ms=604800000</code> (7 ngày). Với <code>12</code> partition, <code>RF=3</code> và <code>segment.bytes=1 GiB</code>, trần toàn cụm là <code>12 &times; 3 &times; (R + 1) &le; 180 GiB</code> &rArr; <code>R + 1 &le; 5 GiB</code> &rArr; phải đặt <code>retention.bytes &le; 4 GiB</code> trên mỗi partition!</li>
  <li><strong><code>labflow.cart.temp</code>:</strong> <code>cleanup.policy=compact,delete</code>, key=<code>studentId</code>, <code>retention.ms=172800000</code> (48 giờ), ĐỒNG THỜI siết <code>segment.ms=3600000</code> (1 giờ, kèm <code>segment.bytes</code> nhỏ) — nếu không đặt <code>segment.ms</code>, segment roll theo mặc định 7 ngày khiến bản nháp "48 giờ" có thể sống tới khoảng 9 ngày! Ngoài ra, vì retention của Kafka chỉ xoá theo segment đóng định kỳ (không chính xác tới từng giờ/phút), ứng dụng vẫn bắt buộc lưu và tự kiểm trường <code>expiresAt</code> khi đọc bản nháp.</li>
</ul>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Retention (Thời gian/dung lượng lưu trữ — <code>delete</code>)</span><span class="v">Chính sách dọn mặc định: <code>unlink()</code> nguyên các segment đã đóng khi vượt <code>retention.ms</code> (mặc định 7 ngày) hoặc <code>retention.bytes</code> trên từng partition (mặc định <code>-1</code>; chỉ xoá khi phần vượt &ge; kích thước segment).</span></div>
  <div class="kv"><span class="k">Log Compaction (Nén nhật ký theo khoá — <code>compact</code>)</span><span class="v">Tiến trình Log Cleaner chạy nền viết lại segment đóng, giữ ít nhất bản ghi mới nhất cho mỗi key khác <code>null</code> và giữ nguyên số offset gốc.</span></div>
  <div class="kv"><span class="k">Active Segment (Segment đang ghi)</span><span class="v">Segment duy nhất ở đuôi partition đang nhận ghi mới; roll theo <code>segment.bytes</code> (mặc định 1 GiB) hoặc <code>segment.ms</code> (mặc định <code>604800000</code> ms = 7 ngày) và không bao giờ bị compaction chạm tới.</span></div>
  <div class="kv"><span class="k">Clean Tail / Dirty Head (Vùng sạch / Vùng bẩn)</span><span class="v">Hai vùng segment đã đóng của compacted partition: phần đã nén sạch (Clean Tail) và phần mới đóng còn chứa bản ghi cũ chồng lặp chờ nén (Dirty Head).</span></div>
  <div class="kv"><span class="k"><code>min.cleanable.dirty.ratio</code> (Ngưỡng tỉ lệ bẩn)</span><span class="v">Ngưỡng (mặc định <code>0.5</code>) của tỉ lệ <code>dirtyBytes / (cleanBytes + dirtyBytes)</code> để kích hoạt Log Compaction, cân bằng giữa độ gọn đĩa và tải I/O broker.</span></div>
  <div class="kv"><span class="k">Tombstone (Bản ghi bia mộ — <code>value = null</code>)</span><span class="v">Bản ghi có key khác <code>null</code> và giá trị <code>null</code> thật sự dùng để phát lệnh xoá key đó trên compacted topic.</span></div>
  <div class="kv"><span class="k"><code>delete.retention.ms</code> (Cửa sổ giữ bia mộ)</span><span class="v">Khoảng thời gian ân hạn (mặc định <code>86400000</code> ms = 24 giờ) một Tombstone được giữ lại trong compacted log trước khi bị xoá hẳn, cho consumer offline kịp nhận lệnh xoá.</span></div>
  <div class="kv"><span class="k">Zombie Record (Bản ghi ma)</span><span class="v">Bản ghi lẽ ra đã bị xoá nhưng vẫn sống dai trong bảng cục bộ của một consumer vì consumer đó offline lâu hơn <code>delete.retention.ms</code> và bỏ lỡ tombstone đã bị dọn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kafka xoá dữ liệu theo <strong>từng segment đã đóng</strong> (<code>unlink()</code> O(1)) căn cứ vào <code>maxTimestamp</code> của segment — không bao giờ sửa ruột tệp để xoá lẻ một dòng quá hạn.</li>
  <li><code>retention.bytes</code> là trần <strong>trên mỗi bản sao partition</strong> chứ không phải cả topic; luôn tính ngân sách đĩa theo công thức <code>số partition &times; RF &times; (retention.bytes + segment.bytes)</code> và đặt song song phanh thời gian lẫn phanh dung lượng.</li>
  <li><code>cleanup.policy=compact</code> biến topic thành bảng trạng thái chỉ ghi thêm (như <code>__consumer_offsets</code>, <code>_schemas</code> và <code>labflow.equipment.state</code>) bằng cách giữ lại offset mới nhất của mỗi key khác <code>null</code> trên các segment đã đóng mà vẫn giữ nguyên số offset gốc.</li>
  <li>Compaction chạy bất đồng bộ và không chạm Active Segment nên consumer vẫn có thể thấy key trùng tạm thời (phải xử lý idempotent theo key) — và tuyệt đối không tăng số partition tại chỗ trên compacted topic.</li>
  <li>Muốn xoá key trên compacted topic phải phát <strong>Tombstone</strong> có giá trị <code>null</code> thật sự (cấm dùng <code>""</code> hay <code>"{}"</code>), giữ lại trong cửa sổ <code>delete.retention.ms</code> trước khi xoá hẳn; consumer offline quá cửa sổ này có nguy cơ dính <strong>Zombie Record</strong> và phải dựng lại state từ offset 0.</li>
  <li>Chỉ dùng <code>compact,delete</code> cho trạng thái có tuổi thọ hữu hạn, tuyệt đối không dùng cho bảng danh mục lâu năm; kế tiếp ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-5-lab">Lab 5.5</a> bạn sẽ ráp toàn bộ thiết kế sự kiện, định cỡ partition, schema và retention/compaction vào Mốc dự án Chương 5 cho LabFlow, và ở <a href="/courses/kafka/learn?lessonSlug=kafka-8-1-kafka-streams">Bài 8.1</a> bạn sẽ thấy Kafka Streams tự biến compacted topic thành <code>KTable</code> sống động.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Log Compaction &amp; Topic Configs</span><span class="lc-sub">Tài liệu gốc Kafka 4.x về <code>cleanup.policy</code>, <code>retention.ms</code>, <code>retention.bytes</code>, <code>segment.bytes</code>, <code>delete.retention.ms</code> và <code>min.cleanable.dirty.ratio</code>.</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/kafka/introduction.html" target="_blank" rel="noopener">
  <span class="lc-ico">📙</span>
  <span class="lc-body"><span class="lc-title">Confluent Documentation — Apache Kafka Storage &amp; Log Compaction</span><span class="lc-sub">Hướng dẫn kiến trúc rõ ràng về segment, cơ chế Log Cleaner, tombstone và tinh chỉnh vòng đời topic.</span></span>
</a>
<a class="link-card" href="https://developer.confluent.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Confluent Developer — Kafka Tutorials &amp; Patterns</span><span class="lc-sub">Chuỗi bài mẫu so sánh topic dòng sự kiện vs compacted topic bảng trạng thái trong hệ microservices.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Tài liệu chính thức về <code>TopicBuilder.compact()</code>, gửi tombstone <code>null</code> qua <code>KafkaTemplate</code> và nhận <code>@Payload(required = false)</code>.</span></span>
</a>
<a class="link-card" href="https://kafka.js.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">KafkaJS Official Documentation</span><span class="lc-sub">Tài liệu API client Node.js về cấu hình topic, gửi bản ghi tombstone <code>value: null</code> và đọc compacted topic từ đầu.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/intelligent-automatic-restarts-for-unhealthy-kafka-consumers/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Intelligent, automatic restarts for unhealthy Kafka consumers</span><span class="lc-sub">Bài viết kỹ thuật thực tế của Cloudflare về consumer Kafka chạy trên Kubernetes bị kẹt vẫn qua liveness kiểu cũ và cách họ chuyển sang kiểm tiến độ committed offset/lag để tự khởi động lại.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — 🧪 Lab 5: Audit LabFlow's Event Catalog, Schemas & Retention (Milestone 5)|||5.5 — 🧪 Lab 5: Kiểm toán Danh mục Sự kiện, Schema & Vòng đời LabFlow (Mốc 5)",
      slug: "kafka-5-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab tổng hợp Chương 5 (thiết kế sự kiện Event vs Command, Fat/Thin, Key/Headers/Claim-Check, định cỡ & đặt tên topic, Schema Registry & tương thích bắc cầu, retention/compaction/tombstone) kèm hướng dẫn hoàn thành Mốc dự án 5.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · Lab &amp; Project Milestone 5</span>
<h2>Lab 5: Auditing LabFlow's Event Catalog, Partition Topology, Schemas &amp; Retention (Project Milestone 5)</h2>
<p class="lead">Before connecting real Spring Boot and Node.js microservices to Kafka in Chapter 6, every backend team must freeze a clean, enforceable data contract. A single misnamed topic, hot partition key, non-transitive schema rule, or miscalculated <code>retention.bytes</code> cap can corrupt downstream state or fill broker disks overnight. In this capstone lab for Chapter 5, you will take on a real architecture review ticket (<strong>Ticket LF-501</strong>) on <strong>LabFlow</strong>, fix all four broken governance layers in a runnable Node.js simulation, and ship a CI-verified event catalog for all five LabFlow topics to complete <strong>Project Milestone 5</strong>.</p>

<div class="callout ok">
  <p>↪ Previously covered in <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3</a> (CloudEvents envelopes &amp; AsyncAPI contracts), <a href="/courses/api-design/learn?lessonSlug=api-1-4-dat-ten">API Design 1.4</a> (consistent REST naming), <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">API Design 4.2</a> (HTTP API versioning), <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a> (back-of-the-envelope estimation), <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-8-5-logrotate">Logs A–Z 8.5</a> (<code>logrotate</code>), and <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-5-phien-ban-vong-doi">Cloud AWS 2.5</a> (S3 lifecycle rules): this lab does not repeat HTTP versioning, CloudEvents basics, or local log rotation. Instead, it fuses the four Kafka-specific design pillars from <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a>, and <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a> into one end-to-end audit and Milestone 5 deliverable.</p>
</div>

<h3>1. Incident Context &amp; Real-World Brief (Ticket LF-501)</h3>
<p>Think of Chapter 5 as writing the <strong>master filing manual for a university lab archive before hiring clerks</strong>: (1) every slip uses a standardized past-tense form, carries enough facts that clerks do not phone the front desk 600 times, uses a balanced filing key, stamps its type on the outer envelope (Kafka Headers) for fast sorting, and clips a small photo pickup ticket (Claim-Check) instead of stuffing thick prints into the binder; (2) each subject gets the right number of filing cabinets (partitions) evenly divisible across rooms (brokers), labeled with collision-free names and narrow passkeys (Prefix ACLs); (3) every form revision is notarized in a central registry (Schema Registry) with transitive compatibility so no clerk misreads a 3-day-old slip during a shift handover; and (4) each binder has a crystal-clear archiving rule — shred event logs after 3–7 days (<code>delete</code>), keep only the latest card per device in the equipment directory (<code>compact</code>), and pin red "DECOMMISSIONED" cards (<code>null</code> Tombstones) long enough for clerks returning from weekend maintenance.</p>

<p>Right before LabFlow's Chapter 6 microservice rollout, an architecture review caught a hasty Pull Request violating all four governance stations at once:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Station 1 · 5.1</span>
    <span class="lz-t">Event Payload &amp; Key</span>
    <span class="lz-d">Three command topics fired <code>150</code> records and <code>5</code> false emails; thin payloads triggered <code>600</code> HTTP callbacks under lag; keying by <code>labRoom</code> piled <code>88%</code> traffic on one hot partition; skipping headers forced <code>1,000/1,000</code> JSON parses; inline Base64 photos got <code>5/20</code> rejected and leaked <code>20/20</code> raw PII emails.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 2 · 5.2</span>
    <span class="lz-t">Partitions &amp; Naming</span>
    <span class="lz-d">Left <code>auto.create.topics.enable=true</code>; sized <code>labflow.loan.events</code> to <code>10</code> partitions (<code>100%</code> skew at 6 consumers); attempted shrinking partitions and scaling a compacted topic in-place (<code>101/200</code> key jumps); mixed <code>.</code> and <code>_</code> causing a JMX metric collision; granted a loose Prefix ACL <code>"labflow.loan"</code> leaking <code>2</code> internal topics.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 3 · 5.3</span>
    <span class="lz-t">Schemas &amp; Registry</span>
    <span class="lz-d">Published raw JSON (<code>133 B/rec</code> on the sample <code>LoanCheckedOut</code> record) with <code>auto.register.schemas=true</code>; used <code>TopicNameStrategy</code> blocking 2 of 3 event types on <code>labflow.loan.events</code>; left non-transitive <code>BACKWARD</code> letting a 3-version <code>priority: int &rarr; string</code> trap slip past CI; upgraded Producers before Consumers (<code>10/30</code> decode errors) and crash-looped on corrupt frames.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Station 4 · 5.4</span>
    <span class="lz-t">Retention &amp; Compaction</span>
    <span class="lz-d">Set <code>retention.bytes=20 GiB</code> per partition on 24 partitions &times; RF=3 (<code>1,512 GiB</code> ceiling vs <code>500 GiB</code> budget!); left <code>segment.ms=168h</code> on a quiet compliance topic (<code>240h</code> max age); put <code>compact,delete</code> on <code>labflow.equipment.state</code> (losing <code>2/5</code> quiet devices); emitted <code>"{}"</code> instead of <code>null</code> Tombstone; set <code>delete.retention.ms=12h</code> causing a Zombie Record after 36h maintenance.</span>
  </div>
</div>

<p><strong>Your assignment (Ticket LF-501 — 5 numbered requirements):</strong></p>
<ol>
  <li><strong>Requirement 1 (Lesson 5.1 — Event Design, Keys, Headers &amp; Claim-Check — 2.0 pts):</strong> Switch from per-service command topics to a single past-tense domain event topic (<code>0</code> false emails), use Fat (ECST) payloads to eliminate lag-era HTTP callbacks (<code>0</code> callbacks), key by <code>loanId</code> (<code>0/24</code> split loans, hot partition &le; <code>35%</code>), pre-filter by Kafka Headers (<code>50/1,000</code> JSON parses), move inspection images to Cloudflare R2 Claim-Check with SHA-256 verification (<code>0/20</code> over-1-MiB rejections), and strip raw student PII (<code>0/20</code> leaks).</li>
  <li><strong>Requirement 2 (Lesson 5.2 — Partition Sizing, Immutability, Topic Naming &amp; Prefix ACL — 2.0 pts):</strong> Disable <code>auto.create.topics.enable</code>, size <code>labflow.loan.events</code> to a clean broker multiple for <code>2,400 msg/s &times; 1.5</code> headroom at <code>350 msg/s</code> per consumer on 3 brokers (<code>0%</code> skew at 6 consumers), reject partition shrinking, migrate compacted topics via a new <code>.v2</code> topic instead of altering in-place (<code>0/200</code> key jumps), enforce canonical dot-separated <code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;</code> naming (<code>0</code> invalid names, <code>0</code> JMX collisions), and tighten Prefix ACL with a trailing dot (<code>0</code> leaked topics).</li>
  <li><strong>Requirement 3 (Lesson 5.3 — Binary Wire Format, Schema Registry &amp; Rolling Upgrade — 2.0 pts):</strong> Adopt Avro with the 5-byte Confluent wire prefix (measured in the simulation on a sample <code>LoanCheckedOut</code> record: <code>66 B</code> vs <code>133 B</code> raw JSON, <code>2.02x</code> slimmer — real-world ratios vary with schema and data), set <code>auto.register.schemas=false</code> in production, select <code>TopicRecordNameStrategy</code> so all <code>3/3</code> event types coexist cleanly on <code>labflow.loan.events</code>, enforce transitive compatibility (<code>BACKWARD_TRANSITIVE</code> or <code>FULL_TRANSITIVE</code>) to block the 3-version type-reuse trap, roll out Consumers before Producers (<code>0/30</code> decode errors), and isolate malformed frames with <code>ErrorHandlingDeserializer</code> + DLT (<code>0</code> crash loops).</li>
  <li><strong>Requirement 4 (Lesson 5.4 — Retention Ceiling, Compaction, Tombstones &amp; Zombie Guard — 2.0 pts):</strong> Size <code>labflow.telemetry.raw</code> per-partition <code>retention.bytes</code> so <strong>each partition keeps at least <code>3 GiB</code></strong> (lab assumption: enough to hold 3 days of telemetry data) while <code>24 &times; 3 &times; (retention + 1 GiB active)</code> stays within the <code>500 GiB</code> cluster budget, tighten <code>segment.ms</code> on the quiet compliance topic to &le; <code>24h</code> (max age &le; <code>96h</code>), switch <code>labflow.equipment.state</code> to pure <code>compact</code> (<code>0/5</code> lost active devices), emit a real <code>null</code> Tombstone, and set <code>delete.retention.ms</code> strictly above the <code>36h</code> maintenance window (<code>0</code> Zombie Records).</li>
  <li><strong>Requirement 5 (Project Milestone 5 — Complete Event Catalog &amp; CI Validator — 2.0 pts):</strong> Deliver the 5-topic catalog (<code>catalog/topics.yaml</code>), versioned Avro/Protobuf schema files (<code>schemas/*.avsc</code>), runnable CI catalog validator adapted to your registered course-project topic, architecture specification (<code>docs/milestone-5-event-catalog.md</code>), and real run proof (<code>docs/milestone-5-proof.txt</code>) tagged <code>milestone-5</code> in Git.</li>
</ol>

<h3>2. Starter Code — Run Immediately to See All 4 Checks FAIL</h3>
<p>Open <code>chay/kafka-5-5-lab/01-khoi-dau-lab-5.mjs</code> and run it with plain Node.js (Node 22+, zero external packages — uses only built-in <code>node:crypto</code>). This is a <strong>simulation</strong> of Apache Kafka 4.x and Schema Registry governance rules (not a real Kafka broker). <strong>Edit ONLY the 4 <code>TODO</code> blocks at the top</strong> until all 4 checks report <code>[PASS]</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-5-5-lab/01-khoi-dau-lab-5.mjs</span>
<span class="tok-comment">// Plain Node.js SIMULATION (no npm packages, not a real Kafka broker).</span>
<span class="tok-comment">// Context: Ticket LF-501 — Chapter 5 Event Catalog, Partition, Schema &amp; Lifecycle Audit (LabFlow).</span>
<span class="tok-comment">// Edit ONLY the 4 TODO blocks at the top until all 4 checks print PASS (8.0/8.0 code score).</span>

import crypto from 'node:crypto';

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: exceeded 15 seconds');
  process.exit(1);
}, 15000);
guard.unref();

<span class="tok-comment">// TODO 1 (Lesson 5.1 — Event Design: Event vs Command, Fat/Thin, Key, Headers, Claim-Check &amp; PII):</span>
const EVENT_PAYLOAD_CONFIG = {
  topicStyle: 'command-per-service', <span class="tok-comment">// Options: 'command-per-service' | 'domain-event'</span>
  payloadStyle: 'thin-id-only',      <span class="tok-comment">// Options: 'thin-id-only' | 'fat-ecst'</span>
  partitionKeyField: 'labRoom',      <span class="tok-comment">// Options: 'eventId' | 'labRoom' | 'loanId'</span>
  filterByKafkaHeaders: false,       <span class="tok-comment">// true = pre-filter by eventType header before JSON.parse()</span>
  largePhotoMode: 'inline-base64',   <span class="tok-comment">// Options: 'inline-base64' | 'claim-check-r2'</span>
  stripRawPii: false,                <span class="tok-comment">// true = use anonymous studentRefId, no raw email/phone</span>
};

<span class="tok-comment">// TODO 2 (Lesson 5.2 — Partition Sizing, Immutability, Topic Naming &amp; Prefix ACL):</span>
const PARTITION_NAMING_CONFIG = {
  autoCreateTopicsEnable: true,      <span class="tok-comment">// Production must be false (prevent 1-partition typo topics)</span>
  loanTopicPartitions: 10,           <span class="tok-comment">// 3 brokers, 2400 msg/s peak * 1.5 headroom, 350 msg/s consumer -&gt; clean multiple?</span>
  allowShrinkPartitions: true,       <span class="tok-comment">// Can Kafka shrink partitions from 24 -&gt; 12?</span>
  compactedScaleStrategy: 'alter-in-place', <span class="tok-comment">// Options: 'alter-in-place' | 'migrate-new-v2-topic'</span>
  topicNamingPattern: 'mixed-dot-underscore', <span class="tok-comment">// Options: 'mixed-dot-underscore' | 'domain-dot-canonical'</span>
  loanPrefixAcl: 'labflow.loan',     <span class="tok-comment">// Prefix ACL for loan readers (watch the trailing dot!)</span>
};

<span class="tok-comment">// TODO 3 (Lesson 5.3 — Binary Wire Format, Schema Registry, Transitive Compatibility &amp; Rolling Upgrade):</span>
const SCHEMA_REGISTRY_CONFIG = {
  wireFormat: 'raw-json',            <span class="tok-comment">// Options: 'raw-json' | 'avro-5byte-id'</span>
  autoRegisterSchemasProd: true,     <span class="tok-comment">// Should apps auto-register schemas in production?</span>
  subjectNameStrategy: 'TopicNameStrategy', <span class="tok-comment">// Options: 'TopicNameStrategy' | 'TopicRecordNameStrategy'</span>
  compatibilityMode: 'BACKWARD',     <span class="tok-comment">// Options: 'NONE' | 'BACKWARD' | 'BACKWARD_TRANSITIVE' | 'FULL_TRANSITIVE'</span>
  rollingUpgradeOrder: 'producers-first', <span class="tok-comment">// Options: 'producers-first' | 'consumers-first'</span>
  deserializationErrorMode: 'crash-loop', <span class="tok-comment">// Options: 'crash-loop' | 'error-handling-dlt'</span>
};

<span class="tok-comment">// TODO 4 (Lesson 5.4 — Segment/Size Retention, Log Compaction, Tombstone &amp; Zombie Record):</span>
const RETENTION_COMPACTION_CONFIG = {
  telemetryRetentionPerPartGiB: 20,  <span class="tok-comment">// Each partition must keep &gt;= 3 GiB (lab assumption: 3 days of telemetry) AND 24 * RF=3 * (X + 1 GiB active) &lt;= 500 GiB</span>
  quietTopicSegmentHours: 168,       <span class="tok-comment">// Default 168h (7d) lets records live segment.ms + retention.ms -&gt; tighten &lt;= 24h</span>
  equipmentCleanupPolicy: 'compact,delete', <span class="tok-comment">// Options: 'delete' | 'compact' | 'compact,delete'</span>
  tombstonePayload: '{}',            <span class="tok-comment">// Options: '{}' | null (true Kafka tombstone)</span>
  deleteRetentionHours: 12,          <span class="tok-comment">// Must exceed the 36h weekend consumer maintenance window</span>
};

<span class="tok-comment">// ==================== AUTOMATED AUDITOR (DO NOT MODIFY BELOW) ====================</span>
<span class="tok-comment">// Paste the grader from the box below here.</span></code></pre>

<details><summary><strong>Full grader for <code>01-khoi-dau-lab-5.mjs</code> (paste it under the TODO blocks, do not edit it)</strong></summary>
<p>This part only measures your choices and prints PASS or FAIL.</p>
<pre><code class="language-javascript">function hashBucket(key, partitions) {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % partitions;
}

<span class="tok-comment">// Check 1</span>
function check1EventDesign(cfg) {
  const falseEmails = cfg.topicStyle === 'domain-event' ? 0 : 5;
  const emittedRecords = cfg.topicStyle === 'domain-event' ? 45 : 150;

  const httpCallbacks = cfg.payloadStyle === 'fat-ecst' ? 0 : 600;
  const staleLagReads = cfg.payloadStyle === 'fat-ecst' ? 0 : 60;

  const PARTITIONS = 6;
  const counts = Array(PARTITIONS).fill(0);
  const loanParts = new Map();
  let splitLoans = 0;
  for (let i = 1; i &lt;= 24; i++) {
    const loanId = &#96;LOAN-&#36;{8000 + i}&#96;;
    const room = i &lt;= 20 ? 'ROOM-A301' : &#96;ROOM-B20&#36;{i - 20}&#96;;
    const seen = new Set();
    for (let step = 1; step &lt;= 3; step++) {
      const eventId = &#96;&#36;{loanId}-evt-&#36;{step}&#96;;
      const key =
        cfg.partitionKeyField === 'loanId'
          ? loanId
          : cfg.partitionKeyField === 'labRoom'
            ? room
            : eventId;
      const p = hashBucket(key, PARTITIONS);
      counts[p]++;
      seen.add(p);
    }
    loanParts.set(loanId, seen.size);
    if (seen.size &gt; 1) splitLoans++;
  }
  const hotPct = Math.round((Math.max(...counts) / 72) * 100);

  const jsonParses = cfg.filterByKafkaHeaders ? 50 : 1000;

  const MAX_BYTES = 1048576;
  let rejectedTooLarge = 0;
  let totalLogBytes = 0;
  let sha256Verified = 0;
  for (let i = 1; i &lt;= 20; i++) {
    const rawPhotoBytes = i &lt;= 15 ? 300_000 : 900_000;
    const digest = crypto.createHash('sha256').update(&#96;photo-&#36;{i}-&#36;{rawPhotoBytes}&#96;).digest('hex');
    if (cfg.largePhotoMode === 'claim-check-r2') {
      const rec = JSON.stringify({
        eventId: &#96;INSP-&#36;{i}&#96;,
        equipmentId: &#96;EQP-&#36;{200 + i}&#96;,
        studentRef: cfg.stripRawPii ? &#96;usr_hash_&#36;{i}&#96; : &#96;sv&#36;{i}@sv.example&#96;,
        photoRef: { bucket: 'labflow-r2', key: &#96;insp/&#36;{i}.jpg&#96;, sha256: digest },
      });
      const len = Buffer.byteLength(rec);
      if (len &gt; MAX_BYTES) rejectedTooLarge++;
      else {
        totalLogBytes += len;
        sha256Verified++;
      }
    } else {
      const base64Len = Math.ceil((rawPhotoBytes * 4) / 3) + 180;
      if (base64Len &gt; MAX_BYTES) rejectedTooLarge++;
      else totalLogBytes += base64Len;
    }
  }
  const rawPiiLeaks = cfg.stripRawPii ? 0 : 20;

  const pass =
    falseEmails === 0 &amp;&amp;
    httpCallbacks === 0 &amp;&amp;
    staleLagReads === 0 &amp;&amp;
    splitLoans === 0 &amp;&amp;
    hotPct &lt;= 35 &amp;&amp;
    jsonParses === 50 &amp;&amp;
    rejectedTooLarge === 0 &amp;&amp;
    rawPiiLeaks === 0 &amp;&amp;
    sha256Verified === 20;

  return {
    pass,
    detail: &#96;email_sai=&#36;{falseEmails} | rec=&#36;{emittedRecords} | http_gọi_ngược=&#36;{httpCallbacks} | xé_phiếu=&#36;{splitLoans}/24 | nóng=&#36;{hotPct}% | parse=&#36;{jsonParses}/1000 | vượt_1MB=&#36;{rejectedTooLarge}/20 | lộ_PII=&#36;{rawPiiLeaks}/20 | log=&#36;{totalLogBytes}B&#96;,
  };
}

<span class="tok-comment">// Check 2</span>
function check2PartitionsAndNaming(cfg) {
  const requiredMin = Math.ceil((2400 * 1.5) / 350);
  const p = cfg.loanTopicPartitions;
  const meetsThroughput = p &gt;= requiredMin &amp;&amp; p &lt;= 36;
  const balancedAcross3Brokers = p % 3 === 0;
  const minPerC = Math.floor(p / 6);
  const maxPerC = Math.ceil(p / 6);
  const skewAt6 = minPerC === 0 ? 100 : Math.round(((maxPerC - minPerC) / minPerC) * 100);

  const shrinkBlocked = cfg.allowShrinkPartitions === false;
  let compactedKeyJumps = 0;
  if (cfg.compactedScaleStrategy !== 'migrate-new-v2-topic') {
    for (let i = 1; i &lt;= 200; i++) {
      const k = &#96;EQP-&#36;{String(i).padStart(4, '0')}&#96;;
      if (hashBucket(k, 6) !== hashBucket(k, 12)) compactedKeyJumps++;
    }
  }

  const candidateNames =
    cfg.topicNamingPattern === 'domain-dot-canonical'
      ? [
          'labflow.booking.events',
          'labflow.loan.events',
          'labflow.equipment.state',
          'labflow.telemetry.raw',
          'labflow.notification.dlq',
        ]
      : [
          'labflow.loan_events',
          'labflow_loan.events',
          'LabFlow-Booking',
          '__labflow_internal',
          'labflow.telemetry.raw',
        ];
  const canonicalRe = /^[a-z0-9]+(&#92;.[a-z0-9-]+){2,3}$/;
  const invalidNames = candidateNames.filter((n) =&gt; !canonicalRe.test(n) || n.startsWith('__')).length;
  const jmxNormalized = new Set(candidateNames.map((n) =&gt; n.replace(/&#92;./g, '_')));
  const jmxCollisions = candidateNames.length - jmxNormalized.size;

  const allTopics = [
    'labflow.loan.events',
    'labflow.loan.retry-30s',
    'labflow.loan-audit-secret.internal',
    'labflow.loan_legacy.temp',
  ];
  const matched = allTopics.filter((t) =&gt; t.startsWith(cfg.loanPrefixAcl));
  const leakedAclTopics = matched.filter((t) =&gt; !t.startsWith('labflow.loan.')).length;

  const pass =
    cfg.autoCreateTopicsEnable === false &amp;&amp;
    meetsThroughput &amp;&amp;
    balancedAcross3Brokers &amp;&amp;
    skewAt6 === 0 &amp;&amp;
    shrinkBlocked &amp;&amp;
    compactedKeyJumps === 0 &amp;&amp;
    invalidNames === 0 &amp;&amp;
    jmxCollisions === 0 &amp;&amp;
    leakedAclTopics === 0 &amp;&amp;
    matched.length === 2;

  return {
    pass,
    detail: &#96;autoCreate=&#36;{cfg.autoCreateTopicsEnable} | P=&#36;{p} (lệch@6C=&#36;{skewAt6}%) | chặn_giảm=&#36;{shrinkBlocked ? 'OK' : 'SAI'} | nhảy_key_compact=&#36;{compactedKeyJumps}/200 | tên_lỗi=&#36;{invalidNames} | đụng_JMX=&#36;{jmxCollisions} | lọt_ACL=&#36;{leakedAclTopics}&#96;,
  };
}

function encodeAvroZigZagInt(n) {
  let u = ((n &lt;&lt; 1) ^ (n &gt;&gt; 31)) &gt;&gt;&gt; 0;
  const out = [];
  while ((u &amp; ~0x7f) !== 0) {
    out.push((u &amp; 0x7f) | 0x80);
    u &gt;&gt;&gt;= 7;
  }
  out.push(u);
  return Buffer.from(out);
}

function encodeAvroString(s) {
  const utf8 = Buffer.from(s, 'utf8');
  return Buffer.concat([encodeAvroZigZagInt(utf8.length), utf8]);
}

function encodeAvroNullableString(s) {
  if (s === null) return encodeAvroZigZagInt(0);
  return Buffer.concat([encodeAvroZigZagInt(1), encodeAvroString(s)]);
}

function encodeLoanCheckedOutAvroFrame(rec, schemaId = 42) {
  const header = Buffer.alloc(5);
  header[0] = 0x00;
  header.writeUInt32BE(schemaId, 1);
  return Buffer.concat([
    header,
    encodeAvroString(rec.loanId),
    encodeAvroString(rec.equipmentId),
    encodeAvroString(rec.studentRef),
    encodeAvroZigZagInt(rec.priority),
    encodeAvroNullableString(rec.photoClaimRef),
  ]);
}

<span class="tok-comment">// Check 3</span>
function check3SchemaRegistry(cfg) {
  const sampleLoanRecord = {
    loanId: 'LOAN-8001',
    equipmentId: 'EQP-0201',
    studentRef: 'usr_a8f21',
    priority: 1,
    photoClaimRef: 'r2://labflow-r2/insp/8001.jpg',
  };
  const jsonBytesPerRec = Buffer.byteLength(JSON.stringify(sampleLoanRecord), 'utf8');
  const avroBytesPerRec = encodeLoanCheckedOutAvroFrame(sampleLoanRecord, 42).length;
  const bytesPerRec = cfg.wireFormat === 'avro-5byte-id' ? avroBytesPerRec : jsonBytesPerRec;
  const wireRatio = Number((jsonBytesPerRec / bytesPerRec).toFixed(2));

  const registeredEventTypes = cfg.subjectNameStrategy === 'TopicRecordNameStrategy' ? 3 : 1;

  const blocksThreeVersionTrap =
    cfg.compatibilityMode === 'BACKWARD_TRANSITIVE' || cfg.compatibilityMode === 'FULL_TRANSITIVE';

  let rollingDecodeErrors = 0;
  if (cfg.compatibilityMode === 'FULL_TRANSITIVE') {
    rollingDecodeErrors = 0;
  } else if (cfg.compatibilityMode === 'BACKWARD' || cfg.compatibilityMode === 'BACKWARD_TRANSITIVE') {
    rollingDecodeErrors = cfg.rollingUpgradeOrder === 'consumers-first' ? 0 : 10;
  } else {
    rollingDecodeErrors = 10;
  }

  const poisonCrashLoops = cfg.deserializationErrorMode === 'error-handling-dlt' ? 0 : 2;

  const pass =
    cfg.wireFormat === 'avro-5byte-id' &amp;&amp;
    cfg.autoRegisterSchemasProd === false &amp;&amp;
    registeredEventTypes === 3 &amp;&amp;
    blocksThreeVersionTrap &amp;&amp;
    rollingDecodeErrors === 0 &amp;&amp;
    poisonCrashLoops === 0;

  return {
    pass,
    detail: &#96;gọn=&#36;{wireRatio}x (&#36;{bytesPerRec}B/rec) | autoReg=&#36;{cfg.autoRegisterSchemasProd} | loại_sự_kiện=&#36;{registeredEventTypes}/3 | chặn_bẫy_3_bản=&#36;{blocksThreeVersionTrap ? 'OK' : 'LỌT'} | lỗi_nâng_cấp=&#36;{rollingDecodeErrors}/30 | crash_loop=&#36;{poisonCrashLoops}&#96;,
  };
}

<span class="tok-comment">// Check 4</span>
function check4RetentionCompaction(cfg) {
  const PARTITIONS = 24;
  const RF = 3;
  const ACTIVE_SEG_GIB = 1;
  const clusterCeilingGiB = PARTITIONS * RF * (cfg.telemetryRetentionPerPartGiB + ACTIVE_SEG_GIB);
  const withinDiskBudget = cfg.telemetryRetentionPerPartGiB &gt;= 3 &amp;&amp; clusterCeilingGiB &lt;= 500;

  const maxQuietRecordAgeHours = cfg.quietTopicSegmentHours + 72;
  const quietTopicCompliant = maxQuietRecordAgeHours &lt;= 96;

  const lostActiveDevices =
    cfg.equipmentCleanupPolicy === 'compact' ? 0 : cfg.equipmentCleanupPolicy === 'compact,delete' ? 2 : 5;

  const isRealTombstone = cfg.tombstonePayload === null;
  const deletedRemovedOnFreshConsumer = isRealTombstone ? 1 : 0;
  const zombieRecordsOnConsumerC = !isRealTombstone || cfg.deleteRetentionHours &lt;= 36 ? 1 : 0;

  const pass =
    withinDiskBudget &amp;&amp;
    quietTopicCompliant &amp;&amp;
    lostActiveDevices === 0 &amp;&amp;
    isRealTombstone &amp;&amp;
    deletedRemovedOnFreshConsumer === 1 &amp;&amp;
    zombieRecordsOnConsumerC === 0;

  return {
    pass,
    detail: &#96;trần_đĩa=&#36;{clusterCeilingGiB}GiB (min=3GiB/part, ngân_sách=500GiB) | tuổi_tối_đa=&#36;{maxQuietRecordAgeHours}h | mất_thiết_bị=&#36;{lostActiveDevices}/5 | tombstone_null=&#36;{isRealTombstone ? 'OK' : 'SAI'} | zombie_36h=&#36;{zombieRecordsOnConsumerC}&#96;,
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Lab 5 (Khởi đầu): Kiểm toán kiến trúc Topic, Sự kiện, Schema &amp; Vòng đời LabFlow (Ticket LF-501) ===&#92;n');

const checks = [
  ['Kiểm tra 1 (Bài 5.1 — Thiết kế sự kiện, Key, Headers &amp; Claim-Check)', check1EventDesign(EVENT_PAYLOAD_CONFIG)],
  ['Kiểm tra 2 (Bài 5.2 — Định cỡ partition, bất biến, tên topic &amp; ACL)', check2PartitionsAndNaming(PARTITION_NAMING_CONFIG)],
  ['Kiểm tra 3 (Bài 5.3 — Wire format, Schema Registry &amp; nâng cấp)', check3SchemaRegistry(SCHEMA_REGISTRY_CONFIG)],
  ['Kiểm tra 4 (Bài 5.4 — Retention, Compaction, Tombstone &amp; Zombie)', check4RetentionCompaction(RETENTION_COMPACTION_CONFIG)],
];

let passed = 0;
for (const [label, res] of checks) {
  if (res.pass) passed++;
  console.log(&#96;[&#36;{res.pass ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
  console.log(&#96;       &#36;{res.detail}&#96;);
}

const score = (passed * 2).toFixed(1);
console.log(&#96;&#92;nTỔNG KẾT LAB 5: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{score}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 5 = 10.0)&#96;);</code></pre>
</details>

<p>Real output when running <code>node chay/kafka-5-5-lab/01-khoi-dau-lab-5.mjs</code> on the authoring machine (<code>macOS arm64, Node v26.8.1</code> — your machine produces the same deterministic counts):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 5 (Khởi đầu): Kiểm toán kiến trúc Topic, Sự kiện, Schema &amp; Vòng đời LabFlow (Ticket LF-501) ===

[FAIL] Kiểm tra 1 (Bài 5.1 — Thiết kế sự kiện, Key, Headers &amp; Claim-Check)
       email_sai=5 | rec=150 | http_gọi_ngược=600 | xé_phiếu=0/24 | nóng=88% | parse=1000/1000 | vượt_1MB=5/20 | lộ_PII=20/20 | log=6002700B
[FAIL] Kiểm tra 2 (Bài 5.2 — Định cỡ partition, bất biến, tên topic &amp; ACL)
       autoCreate=true | P=10 (lệch@6C=100%) | chặn_giảm=SAI | nhảy_key_compact=101/200 | tên_lỗi=4 | đụng_JMX=1 | lọt_ACL=2
[FAIL] Kiểm tra 3 (Bài 5.3 — Wire format, Schema Registry &amp; nâng cấp)
       gọn=1x (133B/rec) | autoReg=true | loại_sự_kiện=1/3 | chặn_bẫy_3_bản=LỌT | lỗi_nâng_cấp=10/30 | crash_loop=2
[FAIL] Kiểm tra 4 (Bài 5.4 — Retention, Compaction, Tombstone &amp; Zombie)
       trần_đĩa=1512GiB (min=3GiB/part, ngân_sách=500GiB) | tuổi_tối_đa=240h | mất_thiết_bị=2/5 | tombstone_null=SAI | zombie_36h=1

TỔNG KẾT LAB 5: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 5 = 10.0)</div>

<p>Pause and study two deceptive traps right inside that failure output: in Check 1, keying by <code>labRoom</code> reported <code>xé_phiếu=0/24</code> (zero split loans), which tricks beginners into thinking it is safe — yet because 85% of bookings happen in Room A301, <code>88%</code> of all traffic slammed into one hot partition! (Conversely, keying by random <code>eventId</code> flattens the hot partition but splits nearly every loan across multiple partitions, destroying per-loan ordering.) And in Check 4, setting <code>telemetryRetentionPerPartGiB: 20</code> looks tiny until you multiply <code>24 partitions &times; RF=3 &times; (20 + 1 GiB active segment) = 1,512 GiB</code> — triple the cluster's <code>500 GiB</code> disk budget!</p>

<h3>3. Three-Tier Hints (Try First, Read One Tier at a Time)</h3>
<p>Edit a copy of the starter file and fix the TODO blocks yourself first. Open one hint at a time, and only when you are stuck.</p>

<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li><strong>TODO 1:</strong> A command topic tells another service what to do <em>before</em> the owning service confirms success — if inventory rejects 5 loans, notification already emailed 5 students a lie. Thin events force every lagging consumer group to call back over HTTP and read <em>future</em> state. Keying by a popular room creates a hot partition, while keying by a per-event UUID destroys per-loan ordering. Large binaries break batching (<code>batch.size=16384</code>) and hit Kafka's ~1 MB record limit.</li>
  <li><strong>TODO 2:</strong> Peak throughput <code>2,400 &times; 1.5 = 3,600 msg/s</code> divided by <code>350 msg/s</code> per consumer requires at least <code>11</code> partitions — rounding up to a multiple of <code>3</code> brokers that also divides cleanly by <code>2, 3, 4, 6, 12</code> consumers gives zero skew. Kafka forbids shrinking partitions, and increasing partitions in-place on a compacted topic splits the same key across two partitions so compaction can no longer deduplicate it. Finally, prefix <code>"labflow.loan"</code> without a trailing dot matches <code>labflow.loan-audit-secret.internal</code>!</li>
  <li><strong>TODO 3:</strong> Default <code>TopicNameStrategy</code> binds an entire topic to a single schema subject (<code>&lt;topic&gt;-value</code>), blocking multi-event topics like <code>labflow.loan.events</code>. Default <code>BACKWARD</code> only checks version <code>N</code> against <code>N-1</code>, so deleting <code>priority: int</code> in v2 and re-adding <code>priority: string</code> in v3 slips right through and crashes any consumer replaying v1! Under <code>BACKWARD*</code>, new Consumers can read old + new data, whereas old Consumers cannot read new data — so Consumers must upgrade first.</li>
  <li><strong>TODO 4:</strong> With <code>24</code> partitions and <code>RF=3</code>, there are <code>72</code> partition replicas on disk; each replica holds up to <code>retention.bytes + 1 active segment</code>. Each partition must hold <strong>at least <code>3 GiB</code></strong> (the lab's 3-day telemetry requirement), while <code>72 &times; 6 = 432 GiB &le; 500 GiB</code> and <code>72 &times; 7 = 504 GiB &gt; 500 GiB</code>. Work out the range that is left. On a quiet topic with 72h retention, default <code>segment.ms=168h</code> keeps records alive up to <code>240h</code>. On a state topic, <code>compact,delete</code> erases quiet active devices, <code>"{}"</code> is just an ordinary non-null value (not a Tombstone), and <code>delete.retention.ms</code> must beat the 36h maintenance window.</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — settings to use and lessons to reread</strong></summary>
<p>Check 1 comes from <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a>, Check 2 from <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a>, Check 3 from <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a> and Check 4 from <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a>. The fields map to real Kafka 4.x and Schema Registry settings like this:</p>
<table>
  <thead>
    <tr>
      <th>Lab 5 Simulation Field</th>
      <th>Real Kafka 4.x / Schema Registry Setting</th>
      <th>Kafka 4.x Default &amp; Safe LabFlow Rule</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>filterByKafkaHeaders</code></td><td><code>RecordHeaders</code> (<code>eventId</code>, <code>eventType</code>, <code>traceparent</code>)</td><td>Inspect lightweight header bytes before deserializing/parsing the full value payload.</td></tr>
    <tr><td><code>largePhotoMode</code></td><td>Claim-Check on Cloudflare R2/S3 + <code>max.message.bytes</code></td><td>Keep Kafka records tiny (URL + SHA-256) so <code>batch.size=16384</code> and <code>RF=3</code> stay fast.</td></tr>
    <tr><td><code>autoCreateTopicsEnable</code></td><td>Broker <code>auto.create.topics.enable</code></td><td>Kafka 4.x default: <code>true</code> (with <code>num.partitions=1</code>). Always set <code>false</code> in production.</td></tr>
    <tr><td><code>loanTopicPartitions</code></td><td>Topic <code>--partitions</code></td><td><code>max(ceil(3600/350))</code>, then round up to a multiple of the 3 brokers.</td></tr>
    <tr><td><code>autoRegisterSchemasProd</code></td><td>Serializer <code>auto.register.schemas</code></td><td>Confluent default: <code>true</code>. Always set <code>false</code> in production; register schemas via CI/CD only.</td></tr>
    <tr><td><code>subjectNameStrategy</code></td><td><code>value.subject.name.strategy</code></td><td>Default: <code>TopicNameStrategy</code>. Use <code>TopicRecordNameStrategy</code> for multi-event topics.</td></tr>
    <tr><td><code>compatibilityMode</code></td><td>Schema Registry compatibility level</td><td>Default: <code>BACKWARD</code> (non-transitive). Use <code>BACKWARD_TRANSITIVE</code> or <code>FULL_TRANSITIVE</code>.</td></tr>
    <tr><td><code>telemetryRetentionPerPartGiB</code></td><td>Topic <code>retention.bytes</code> (per partition replica!)</td><td>Kafka 4.x default: <code>-1</code> (unlimited). Always budget <code>P &times; RF &times; (retention.bytes + segment.bytes)</code>.</td></tr>
    <tr><td><code>quietTopicSegmentHours</code></td><td>Topic <code>segment.ms</code></td><td>Kafka 4.x default: <code>604800000</code> ms (7d). Tighten to <code>86400000</code> ms (24h) on quiet compliance topics.</td></tr>
    <tr><td><code>tombstonePayload</code> &amp; <code>deleteRetentionHours</code></td><td><code>value = null</code> + Topic <code>delete.retention.ms</code></td><td>Default <code>delete.retention.ms=86400000</code> ms (24h). Raise to <code>172800000</code> ms (48h+) for 36h maintenance.</td></tr>
  </tbody>
</table>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>This frame has the right shape but no decisions. Replace each <code>undefined</code> with your value and be ready to explain it in one sentence. As it stands, the checks do not pass.</p>
<pre><code class="language-javascript">const EVENT_PAYLOAD_CONFIG = {
  topicStyle: undefined, <span class="tok-comment">// TODO: who may announce a loan, and when? 'command-per-service' | 'domain-event'</span>
  payloadStyle: undefined, <span class="tok-comment">// TODO: must lagging consumers call back over HTTP? 'thin-id-only' | 'fat-ecst'</span>
  partitionKeyField: undefined, <span class="tok-comment">// TODO: keep order per loan AND spread the load: 'eventId' | 'labRoom' | 'loanId'</span>
  filterByKafkaHeaders: undefined, <span class="tok-comment">// TODO: must you parse 1000 bodies to use 50?</span>
  largePhotoMode: undefined, <span class="tok-comment">// TODO: does a 1 MB photo belong in the log? 'inline-base64' | 'claim-check-r2'</span>
  stripRawPii: undefined, <span class="tok-comment">// TODO: can you delete an email from an immutable log later?</span>
};
const PARTITION_NAMING_CONFIG = {
  autoCreateTopicsEnable: undefined, <span class="tok-comment">// TODO: what does a typo in a topic name create?</span>
  loanTopicPartitions: undefined, <span class="tok-comment">// TODO: peak x headroom / one consumer, rounded up to a multiple of the brokers</span>
  allowShrinkPartitions: undefined, <span class="tok-comment">// TODO: does Kafka support this at all?</span>
  compactedScaleStrategy: undefined, <span class="tok-comment">// TODO: what happens to old keys when the partition count changes? 'alter-in-place' | 'migrate-new-v2-topic'</span>
  topicNamingPattern: undefined, <span class="tok-comment">// TODO: why do . and _ collide in metrics? 'mixed-dot-underscore' | 'domain-dot-canonical'</span>
  loanPrefixAcl: undefined, <span class="tok-comment">// TODO: which other topics start with the same letters?</span>
};
const SCHEMA_REGISTRY_CONFIG = {
  wireFormat: undefined, <span class="tok-comment">// TODO: how does a reader find the schema? 'raw-json' | 'avro-5byte-id'</span>
  autoRegisterSchemasProd: undefined, <span class="tok-comment">// TODO: who should register schemas: the app or CI?</span>
  subjectNameStrategy: undefined, <span class="tok-comment">// TODO: three event types share one topic: 'TopicNameStrategy' | 'TopicRecordNameStrategy'</span>
  compatibilityMode: undefined, <span class="tok-comment">// TODO: compare with one old version or all of them? 'NONE' | 'BACKWARD' | 'BACKWARD_TRANSITIVE' | 'FULL_TRANSITIVE'</span>
  rollingUpgradeOrder: undefined, <span class="tok-comment">// TODO: who must understand both formats first? 'producers-first' | 'consumers-first'</span>
  deserializationErrorMode: undefined, <span class="tok-comment">// TODO: can a restart fix a broken record? 'crash-loop' | 'error-handling-dlt'</span>
};
const RETENTION_COMPACTION_CONFIG = {
  telemetryRetentionPerPartGiB: undefined, <span class="tok-comment">// TODO: at least 3, and 24 x 3 x (X + 1) must stay within 500</span>
  quietTopicSegmentHours: undefined, <span class="tok-comment">// TODO: the open segment is never deleted. How long may it stay open?</span>
  equipmentCleanupPolicy: undefined, <span class="tok-comment">// TODO: may a quiet device disappear? 'delete' | 'compact' | 'compact,delete'</span>
  tombstonePayload: undefined, <span class="tok-comment">// TODO: which value means deleted? '{}' | null</span>
  deleteRetentionHours: undefined, <span class="tok-comment">// TODO: longer than the longest time a consumer is off</span>
};</code></pre>
</details>

<h3>4. Lab 5 Grading Rubric (10.0 Points Total)</h3>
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
      <td><strong>1. Event Payload, Key, Headers &amp; Claim-Check</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">5.1</a>)</td>
      <td>2.0</td>
      <td><code>[PASS]</code> Check 1: <code>0</code> false emails, <code>0</code> HTTP callbacks, <code>0/24</code> split loans, hot partition &le; <code>35%</code>, <code>50/1000</code> parses, <code>0/20</code> over-1MB rejections, <code>0/20</code> raw PII leaks.</td>
      <td>1.0 if payload/key are fixed but Base64 photos or raw PII remain; 0 if command topics or hot-room key remains.</td>
    </tr>
    <tr>
      <td><strong>2. Partition Sizing, Immutability &amp; Naming</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">5.2</a>)</td>
      <td>2.0</td>
      <td><code>[PASS]</code> Check 2: <code>autoCreate=false</code>, <code>P=12</code> (<code>0%</code> skew at 6 consumers), shrink blocked, <code>0/200</code> compacted key jumps, <code>0</code> naming/JMX errors, <code>0</code> leaked ACLs.</td>
      <td>1.0 if partition math passes but JMX collision or loose Prefix ACL remains; 0 if compacted topic is altered in-place.</td>
    </tr>
    <tr>
      <td><strong>3. Schemas, Registry &amp; Rolling Upgrade</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">5.3</a>)</td>
      <td>2.0</td>
      <td><code>[PASS]</code> Check 3: Avro 5-byte ID (measured <code>2.02x</code> on sample record: <code>66 B</code> vs <code>133 B</code> JSON), <code>autoReg=false</code>, <code>3/3</code> event types, 3-version trap blocked, <code>0/30</code> upgrade errors, <code>0</code> crash loops.</td>
      <td>1.0 if Avro + strategy pass but non-transitive <code>BACKWARD</code> or wrong upgrade order remains; 0 if raw JSON + <code>autoReg=true</code> remains.</td>
    </tr>
    <tr>
      <td><strong>4. Retention, Compaction &amp; Tombstones</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">5.4</a>)</td>
      <td>2.0</td>
      <td><code>[PASS]</code> Check 4: <code>&ge; 3 GiB/part</code> and cluster ceiling &le; <code>500 GiB</code>, quiet max age &le; <code>96h</code>, <code>0/5</code> lost active devices, real <code>null</code> Tombstone, <code>0</code> Zombie Records after 36h maintenance.</td>
      <td>1.0 if retention budget passes but <code>compact,delete</code> or <code>"{}"</code> fake tombstone remains; 0 if cluster disk blows budget and Zombie Record persists.</td>
    </tr>
    <tr>
      <td><strong>5. Project Milestone 5</strong> (Course Project)</td>
      <td>2.0</td>
      <td>5-topic GitOps catalog YAML + versioned Avro/Protobuf schemas + CI validator passes with <code>0</code> violations + <code>docs/milestone-5-event-catalog.md</code> &amp; proof tagged <code>milestone-5</code>.</td>
      <td>1.0 if validator runs without schema files or disk-budget calculation; 0 if not applied to your registered project topic.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Project Milestone 5 — Event Catalog, Topic Topology &amp; Versioned Schemas for LabFlow</h3>
<p>In <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Lesson 0.8</a>, we scheduled <strong>Project Milestone 5</strong> right here: <em>design the event catalog, topic naming conventions, and versioned schemas</em> — building directly on top of your <code>milestone-4</code> repository from <a href="/courses/kafka/learn?lessonSlug=kafka-4-5-lab">Lab 4.5</a> and freezing the exact contracts that your Spring Boot and Node.js services will code against in <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Chapter 6</a>.</p>

<p><strong>What Milestone 5 means for each registered project topic (from Lesson 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Course Project Topic (Lesson 0.8)</th>
      <th>Canonical Topics &amp; Compacted State Topic</th>
      <th>Schema, Claim-Check &amp; Lifecycle Decisions</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Event-Driven LabFlow (default)</strong></td>
      <td><code>labflow.booking.events</code> (6P), <code>labflow.loan.events</code> (12P), <code>labflow.equipment.state</code> (6P, <code>compact</code>), <code>labflow.telemetry.raw</code> (24P), <code>labflow.notification.dlq</code> (3P)</td>
      <td>Avro + <code>TopicRecordNameStrategy</code> + <code>BACKWARD_TRANSITIVE</code>; Claim-Check R2 for inspection photos; <code>delete.retention.ms=48h</code> on state topic; <code>600.3 GiB</code> cluster disk budget total (including <code>~10.8 GiB</code> compact estimate).</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (E-commerce)</strong></td>
      <td><code>shop.order.events</code> (12P), <code>shop.payment.events</code> (6P), <code>shop.product.state</code> (6P, <code>compact</code>), <code>shop.clickstream.raw</code> (24P), <code>shop.fulfillment.dlq</code> (3P)</td>
      <td>Product catalog in pure <code>compact</code> topic with <code>null</code> Tombstone on delisting; Claim-Check R2 for product media; <code>shop.order.</code> trailing-dot Prefix ACL.</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Mini ride-hailing)</strong></td>
      <td><code>ride.trip.events</code> (12P), <code>ride.fare.events</code> (6P), <code>ride.driver.state</code> (12P, <code>compact</code>), <code>ride.gps.raw</code> (24P, 24h retention), <code>ride.payout.dlq</code> (3P)</td>
      <td>Protobuf for high-frequency GPS pings; tight <code>retention.bytes</code> budget on <code>ride.gps.raw</code>; strip rider phone/name PII from event logs.</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Wallet &amp; audit)</strong></td>
      <td><code>bank.transfer.events</code> (12P), <code>bank.account.state</code> (6P, <code>compact</code>), <code>bank.fraud.events</code> (6P), <code>bank.audit.dlq</code> (3P, 30d)</td>
      <td>Strict <code>FULL_TRANSITIVE</code> compatibility; <code>auto.register.schemas=false</code>; tokenized account refs (no raw national ID/email); <code>segment.ms=24h</code> on compliance streams.</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Extended <code>cuongthai.com</code> feed)</strong></td>
      <td><code>campus.post.events</code> (6P), <code>campus.moderation.events</code> (6P), <code>campus.user-profile.state</code> (6P, <code>compact</code>), <code>campus.analytics.raw</code> (12P), <code>campus.email.dlq</code> (3P)</td>
      <td>Claim-Check R2 for post images/videos; <code>null</code> Tombstone on deleted accounts + crypto-shredding note; Avro v1 &rarr; v2 evolution checked in CI.</td>
    </tr>
    <tr>
      <td><strong>6. Self-chosen topic</strong></td>
      <td>At least 4–5 canonical <code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;</code> topics including 1 pure <code>compact</code> state topic and 1 <code>.dlq</code> topic</td>
      <td>Full partition sizing formula, Schema Registry strategy &amp; transitive mode, Claim-Check/PII boundary, and <code>P &times; RF &times; (retention + active)</code> disk budget.</td>
    </tr>
  </tbody>
</table>

<p><strong>Complete LabFlow 5-Topic Architecture Blueprint (3-broker production cluster, <code>RF=3</code>, <code>min.insync.replicas=2</code>, <code>auto.create.topics.enable=false</code>):</strong></p>
<table>
  <thead>
    <tr>
      <th>Topic Name</th>
      <th>Key</th>
      <th>P</th>
      <th>Schema &amp; Strategy</th>
      <th>Cleanup Policy &amp; Lifecycle</th>
      <th>Cluster Disk Ceiling / Estimate (<code>P&times;3&times;(ret+seg)</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>labflow.booking.events</code></td><td><code>bookingId</code></td><td><strong>6</strong></td><td>Avro · <code>TopicRecordName</code> · <code>BACKWARD_TRANSITIVE</code></td><td><code>delete</code> · 7d · <code>1 GiB/part</code> + <code>1 GiB</code> seg</td><td><code>36.0 GiB</code></td></tr>
    <tr><td><code>labflow.loan.events</code></td><td><code>loanId</code></td><td><strong>12</strong></td><td>Avro · <code>TopicRecordName</code> · <code>BACKWARD_TRANSITIVE</code></td><td><code>delete</code> · 7d · <code>2 GiB/part</code> + <code>1 GiB</code> seg</td><td><code>108.0 GiB</code></td></tr>
    <tr><td><code>labflow.equipment.state</code></td><td><code>equipmentId</code></td><td><strong>6</strong></td><td>Avro · <code>TopicName</code> · <code>FULL_TRANSITIVE</code></td><td><code>compact</code> · <code>segment.bytes=100 MiB</code> · <code>delete.retention.ms=48h</code></td><td><code>~10.8 GiB</code> (estimate: assumes &le; <code>0.5 GiB</code> live data/part + <code>0.1 GiB</code> seg — not a hard cap)</td></tr>
    <tr><td><code>labflow.telemetry.raw</code></td><td><code>deviceId</code></td><td><strong>24</strong></td><td>Protobuf · <code>TopicName</code> · <code>BACKWARD_TRANSITIVE</code></td><td><code>delete</code> · 3d · <code>5 GiB/part</code> + <code>1 GiB</code> seg</td><td><code>432.0 GiB</code></td></tr>
    <tr><td><code>labflow.notification.dlq</code></td><td><code>originalKey</code></td><td><strong>3</strong></td><td>Raw bytes + error headers</td><td><code>delete</code> · 30d · <code>1 GiB/part</code> + <code>0.5 GiB</code> seg</td><td><code>13.5 GiB</code></td></tr>
  </tbody>
</table>
<p><strong>Total across 5 LabFlow topics:</strong> <code>51</code> partitions (<code>17</code> leaders per broker) and <code>600.3 GiB</code> total planned cluster storage (~<code>200.1 GiB/broker</code>) — well inside a <code>650 GiB</code> cluster budget. Note the distinction: a pure <code>compact</code> topic (<code>labflow.equipment.state</code>) is <strong>not</strong> capped by <code>retention.bytes</code>; its real size depends on active key count, average value size, and Log Cleaner progress, so its <code>~10.8 GiB</code> figure is a capacity <em>estimate</em> (assuming &le; <code>0.5 GiB</code> live data/partition + <code>0.1 GiB</code> active segment), and the <code>600.3 GiB</code> total combines <code>589.5 GiB</code> of hard <code>delete</code> ceilings plus this <code>10.8 GiB</code> estimate.</p>
<p><em>Scope note on Chapter 6 supplementary DLQ:</em> the Spring Boot frame in the self-check section introduces an extra 6-partition DLQ (<code>labflow.equipment.dlq</code>, <code>1 GiB/part</code> + <code>0.5 GiB</code> seg = <code>27.0 GiB</code> hard ceiling) for Chapter 6's <code>EquipmentStateConsumer</code>. It is <strong>not</strong> yet counted in the 5 topics, <code>51</code> partitions, or <code>600.3 GiB</code> total above (nor in Milestone 5's <code>CATALOG</code>); before using it in production, add it to <code>catalog/topics.yaml</code> and <code>CATALOG</code> and recalculate the cluster budget (<code>57</code> partitions, <code>627.3 GiB</code> total).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. GitOps Catalog &amp; Schemas</span><span class="lz-v"><code>catalog/topics.yaml</code> (declarative topic configs, owners, Prefix ACLs, disk budgets) + <code>schemas/com.labflow.LoanCheckedOut.avsc</code> (v1 &amp; v2) and <code>schemas/equipment_state.proto</code> (or <code>.avsc</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Executable CI Validator</span><span class="lz-v"><code>catalog/validate-catalog.mjs</code> (built from the frame below) — proves <code>MODE=safe</code> reports <code>0</code> violations while <code>MODE=unsafe</code> catches <code>21</code> governance violations and blocks PR merge.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Event Catalog Spec</span><span class="lz-v"><code>docs/milestone-5-event-catalog.md</code> — topic table, throughput sizing math, mandatory headers (<code>eventId</code>, <code>eventType</code>, <code>traceparent</code>), PII &amp; Claim-Check policy, rolling-upgrade order, and Tombstone retention SLA.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Proof &amp; Git Tag</span><span class="lz-v"><code>docs/milestone-5-proof.txt</code> — real outputs of Lab 5 (<code>4/4 PASS</code>), Milestone 5 validator (<code>MODE=safe</code>, <code>MODE=unsafe</code>, and tighter budget/maintenance test), plus CLI creation output from your local Kafka 4.4.0 Docker setup, tagged <code>milestone-5</code>.</span></div>
</div>

<p><strong>Requirements for <code>catalog/validate-catalog.mjs</code>.</strong> CI runs this script on every pull request. It reads the catalog, prints each broken rule and refuses the merge.</p>
<ul>
  <li>On your catalog it prints <code>Vi phạm phát hiện: 0</code>, <code>51</code> partitions and <code>600.3 GiB</code>.</li>
  <li>On the broken pull request it finds all <code>21</code> violations in one run.</li>
  <li>It compares the newest schema with every older version, not only the previous one.</li>
  <li>With <code>MAINTENANCE_HOURS=72 CLUSTER_DISK_BUDGET_GIB=550</code> it reports exactly two violations.</li>
  <li>Add a non-zero exit code when a rule is broken, so CI really stops.</li>
</ul>
<details><summary><strong>Hint 1 of 3 — how to think</strong></summary>
<ul>
  <li>Write each rule from this chapter as one sentence that is true or false for a topic. Each sentence becomes one <code>if</code>.</li>
  <li>Which rules look at one topic, and which need the whole catalog?</li>
  <li>A schema went <code>int</code>, then removed, then <code>string</code>. Which two versions must you compare to see the problem?</li>
</ul>
</details>

<details><summary><strong>Hint 2 of 3 — APIs and lessons to reread</strong></summary>
<p>You need a regular expression for names, a <code>Map</code> for metric names after replacing <code>.</code> with <code>_</code>, <code>endsWith</code>, <code>Buffer.byteLength</code> and <code>Object.entries</code>. Reread <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Lesson 5.1</a> for headers and personal data, <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Lesson 5.2</a> for names and partitions, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Lesson 5.3</a> for compatibility and <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Lesson 5.4</a> for disk and tombstones.</p>
</details>

<details><summary><strong>Hint 3 of 3 — code frame with TODOs</strong></summary>
<p>The broken pull request and the report are ready. The script stops with a <code>TODO</code> error until you write the catalog and the checks. Delete the <code>throw</code> line when you finish.</p>
<pre><code class="language-javascript"><span class="tok-comment">// catalog/validate-catalog.mjs — frame</span>
const SAFE = (process.env.MODE ?? 'safe') !== 'unsafe';
const CLUSTER_DISK_BUDGET_GIB = Number(process.env.CLUSTER_DISK_BUDGET_GIB ?? 650);
const MAINTENANCE_HOURS = Number(process.env.MAINTENANCE_HOURS ?? 36);
const BROKERS = 3;

<span class="tok-comment">// A broken pull request, used to test your checks.</span>
const BAD_PR = {
  topics: [
    { name: 'labflow.booking.events', key: 'bookingId', partitions: 6, rf: 3, minIsr: 2, policy: 'delete', retentionDays: 7, retentionPerPartGiB: 1, segmentGiB: 1, aclPrefix: 'labflow.booking' },
    { name: 'labflow.loan_events', key: 'labRoom', partitions: 10, rf: 3, minIsr: 1, policy: 'delete', retentionDays: 7, retentionPerPartGiB: 2, segmentGiB: 1, aclPrefix: 'labflow.loan' },
    { name: 'labflow_loan.events', key: 'equipmentId', partitions: 6, rf: 3, minIsr: 2, policy: 'compact,delete', retentionDays: 7, retentionPerPartGiB: 0.5, segmentGiB: 1, deleteRetentionHours: 12, aclPrefix: 'labflow.equipment' },
    { name: 'labflow.telemetry.raw', key: 'deviceId', partitions: 24, rf: 3, minIsr: 2, policy: 'delete', retentionDays: 3, retentionPerPartGiB: 12, segmentGiB: 1, aclPrefix: 'labflow.telemetry' },
    { name: 'labflow.notification.dlq', key: 'originalKey', partitions: 3, rf: 3, minIsr: 2, policy: 'delete', retentionDays: 30, retentionPerPartGiB: 1, segmentGiB: 0.5, aclPrefix: 'labflow.notification' },
  ],
  schemaPolicy: {
    format: 'RAW_JSON',
    autoRegisterSchemas: true,
    subjectStrategy: 'TopicNameStrategy',
    compatibility: 'BACKWARD',
    loanEventVersions: [
      { version: 1, fields: { loanId: 'string', equipmentId: 'string', priority: 'int' } },
      { version: 2, fields: { loanId: 'string', equipmentId: 'string' } },
      { version: 3, fields: { loanId: 'string', equipmentId: 'string', priority: 'string="NORMAL"' } },
    ],
  },
  sampleEnvelope: {
    headers: {},
    payload: { loanId: 'LOAN-9001', studentEmail: 'an@sv.example', photoBase64: 'A'.repeat(1_200_000) },
  },
  tombstoneValue: '{}',
};

const MY_CATALOG = {
  topics: [
    { name: 'labflow.booking.events', key: 'bookingId', partitions: 6, rf: 3, minIsr: 2, policy: 'delete', retentionDays: 7, retentionPerPartGiB: 1, segmentGiB: 1, aclPrefix: 'labflow.booking.' },
    <span class="tok-comment">// TODO 1: add the other four topics from the blueprint table</span>
    <span class="tok-comment">// a compact topic uses estimatedLivePerPartGiB and deleteRetentionHours instead of retentionPerPartGiB</span>
  ],
  schemaPolicy: {
    format: 'AVRO',
    autoRegisterSchemas: undefined, <span class="tok-comment">// TODO 2</span>
    subjectStrategy: undefined,     <span class="tok-comment">// TODO 2</span>
    compatibility: undefined,       <span class="tok-comment">// TODO 2</span>
    loanEventVersions: [
      { version: 1, fields: { loanId: 'string', equipmentId: 'string', priority: 'int' } },
      <span class="tok-comment">// TODO 3: version 2 adds photoClaimRef without breaking readers of version 1</span>
    ],
  },
  sampleEnvelope: {
    headers: {}, <span class="tok-comment">// TODO 4: the three mandatory headers</span>
    payload: {}, <span class="tok-comment">// TODO 4: no raw email, no photo bytes</span>
  },
  tombstoneValue: undefined, <span class="tok-comment">// TODO 4</span>
};

const CATALOG = SAFE ? MY_CATALOG : BAD_PR;
const violations = [];
let totalPartitions = 0;
let totalClusterDiskGiB = 0;
let compactEstimatedDiskGiB = 0;

for (const t of CATALOG.topics) {
  totalPartitions += t.partitions;
  <span class="tok-comment">// TODO 5: push one message for each broken rule</span>
  <span class="tok-comment">//   TEN_TOPIC, DUNG_JMX, PARTITION_LECH, DO_BEN_YEU, ACL_LONG</span>
  <span class="tok-comment">// TODO 6: add the disk of this topic: partitions x rf x (data + one open segment)</span>
}
<span class="tok-comment">// TODO 7: TRAN_DIA when the total is over CLUSTER_DISK_BUDGET_GIB</span>
<span class="tok-comment">// TODO 8: THIEU_HEADER, PAYLOAD_QUA_LON, LO_PII</span>
<span class="tok-comment">// TODO 9: AUTO_REGISTER, SUBJECT_STRATEGY, TUONG_THICH, and VO_SCHEMA_BAC_CAU (compare the newest version with EVERY older one)</span>
<span class="tok-comment">// TODO 10: CHINH_SACH_STATE, TOMBSTONE_GIA, ZOMBIE_RECORD (compare with MAINTENANCE_HOURS)</span>
throw new Error('TODO 1-10: validate-catalog');

const sp = CATALOG.schemaPolicy;
console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;=== Mốc dự án 5 (MODE=&#36;{SAFE ? 'safe' : 'unsafe'} | ngân_sách_đĩa=&#36;{CLUSTER_DISK_BUDGET_GIB}GiB | bảo_trì=&#36;{MAINTENANCE_HOURS}h) ===&#96;);
console.log(&#96;Danh mục LabFlow: &#36;{CATALOG.topics.length} topic | tổng_partition=&#36;{totalPartitions} | tổng_đĩa_cụm=&#36;{totalClusterDiskGiB} GiB (gồm &#36;{compactEstimatedDiskGiB} GiB ước lượng compact | ~&#36;{(totalClusterDiskGiB / BROKERS).toFixed(1)} GiB/broker)&#96;);
console.log(&#96;Schema Registry: format=&#36;{sp.format} | strategy=&#36;{sp.subjectStrategy} | compatibility=&#36;{sp.compatibility} | autoReg=&#36;{sp.autoRegisterSchemas}&#96;);

if (violations.length === 0) {
  console.log('Vi phạm phát hiện: 0');
  console.log('KẾT LUẬN: ĐẠT CHUẨN MỐC 5 (danh mục 5 topic sạch chuẩn, schema bắc cầu an toàn, trần đĩa và vòng đời tombstone hợp lệ)');
} else {
  console.log(&#96;Vi phạm phát hiện: &#36;{violations.length}&#96;);
  for (const v of violations) console.log(&#96;  - [VI_PHAM] &#36;{v}&#96;);
  console.log('KẾT LUẬN: VI PHẠM HỢP ĐỒNG CHƯƠNG 5 (CI chặn merge Pull Request)');
}</code></pre>
</details>

<p>Run the three cases:</p>
<pre><code class="language-bash">node catalog/validate-catalog.mjs
MODE=unsafe node catalog/validate-catalog.mjs
MAINTENANCE_HOURS=72 CLUSTER_DISK_BUDGET_GIB=550 node catalog/validate-catalog.mjs</code></pre>

<p><strong>Reference result, your catalog</strong> (from an earlier real run):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 5 (MODE=safe | ngân_sách_đĩa=650GiB | bảo_trì=36h) ===
Danh mục LabFlow: 5 topic | tổng_partition=51 | tổng_đĩa_cụm=600.3 GiB (gồm 10.8 GiB ước lượng compact | ~200.1 GiB/broker)
Schema Registry: format=AVRO | strategy=TopicRecordNameStrategy | compatibility=BACKWARD_TRANSITIVE | autoReg=false
Vi phạm phát hiện: 0
KẾT LUẬN: ĐẠT CHUẨN MỐC 5 (danh mục 5 topic sạch chuẩn, schema bắc cầu an toàn, trần đĩa và vòng đời tombstone hợp lệ)</div>

<p><strong>Reference result, <code>MODE=unsafe</code></strong> (21 violations, some lines are cut here):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 5 (MODE=unsafe | ngân_sách_đĩa=650GiB | bảo_trì=36h) ===
Danh mục LabFlow: 5 topic | tổng_partition=49 | tổng_đĩa_cụm=1102.5 GiB (gồm 0 GiB ước lượng compact | ~367.5 GiB/broker)
Schema Registry: format=RAW_JSON | strategy=TopicNameStrategy | compatibility=BACKWARD | autoReg=true
Vi phạm phát hiện: 21
  - [VI_PHAM] ACL_LONG: "labflow.booking.events" dùng tiền tố "labflow.booking" thiếu dấu chấm cuối
  - [VI_PHAM] TEN_TOPIC: "labflow.loan_events" vi phạm chuẩn &lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;
  - [VI_PHAM] PARTITION_LECH: "labflow.loan_events" có P=10 không chia hết cho 3 broker
  - [VI_PHAM] DO_BEN_YEU: "labflow.loan_events" có RF=3, min.insync.replicas=1 (&lt; 2)
  - [VI_PHAM] ACL_LONG: "labflow.loan_events" dùng tiền tố "labflow.loan" thiếu dấu chấm cuối
  - [VI_PHAM] TEN_TOPIC: "labflow_loan.events" vi phạm chuẩn &lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;
  - [VI_PHAM] DUNG_JMX: "labflow_loan.events" xung đột metric JMX "labflow_loan_events" với "labflow.loan_events"
…
  - [VI_PHAM] TRAN_DIA: tổng dung lượng cụm 1102.5 GiB (gồm 0 GiB ước lượng compact) vượt ngân sách 650 GiB
  - [VI_PHAM] THIEU_HEADER: thiếu eventId / eventType / traceparent trong Kafka Headers
  - [VI_PHAM] PAYLOAD_QUA_LON: kích thước 1200073 B &gt; 1 MiB (chưa dùng Claim-Check)
  - [VI_PHAM] LO_PII: phát hiện email thô trong payload sự kiện bất biến
  - [VI_PHAM] AUTO_REGISTER: auto.register.schemas=true bị cấm trên production
  - [VI_PHAM] SUBJECT_STRATEGY: "TopicNameStrategy" chặn nhiều loại sự kiện trên labflow.loan.events
  - [VI_PHAM] TUONG_THICH: "BACKWARD" không kiểm bắc cầu toàn lịch sử (dễ lọt bẫy 3 phiên bản)
  - [VI_PHAM] VO_SCHEMA_BAC_CAU: trường "priority" đổi kiểu từ v1(int) sang v3(string="NORMAL")
  - [VI_PHAM] CHINH_SACH_STATE: topic trạng thái dùng "compact,delete" sẽ xoá mất thiết bị đứng yên lâu ngày
  - [VI_PHAM] TOMBSTONE_GIA: dùng "{}" thay vì null -&gt; thiết bị đã xoá sống mãi
  - [VI_PHAM] ZOMBIE_RECORD: delete.retention.ms=12h &lt;= bảo trì consumer 36h
KẾT LUẬN: VI PHẠM HỢP ĐỒNG CHƯƠNG 5 (CI chặn merge Pull Request)</div>

<h4>Common mistakes</h4>
<ul>
  <li>Forgetting the open segment in the disk sum. The real disk is larger than <code>retention.bytes</code> says.</li>
  <li>Treating the size of a compacted topic as a hard limit. It is only an estimate.</li>
  <li>Changing <code>topics.yaml</code> but not the object the script reads. The result stays the same and you trust the wrong file.</li>
  <li>Checking the new schema only against the previous version.</li>
</ul>

<p><strong>Catalog and schema files for your repository.</strong> Fill <code>catalog/topics.yaml</code> from the blueprint table and write <code>schemas/com.labflow.LoanCheckedOut.avsc</code>. Version 2 needs five fields: <code>loanId</code>, <code>equipmentId</code>, <code>studentRef</code>, <code>priority</code> (a number) and <code>photoClaimRef</code> (may be empty, so an old record can still be read). They pass when the Schema Registry command below answers <code>{"is_compatible":true}</code>. The frame above reads the object inside the script. If you want one source of truth, load the file with <code>fs.readFileSync</code>.</p>
<details><summary><strong>Frames for topics.yaml and the Avro schema</strong></summary>
<p>Replace each <code>null</code>. In the schema, add the three missing fields and think about which one needs a default value.</p>
<pre><code class="language-yaml"><span class="tok-comment"># catalog/topics.yaml — frame, 2 of 5 topics. Add the other three from the blueprint table.</span>
cluster:
  brokers: 3
  auto_create_topics_enable: false
  disk_budget_gib: 650

topics:
  - name: labflow.loan.events
    owner: team-labflow-core
    key: loanId
    partitions: 12
    replication_factor: 3
    acl_prefix: "labflow.loan."
    schema:
      format: AVRO
      subject_strategy: null           <span class="tok-comment"># TODO: several event types share this topic</span>
      compatibility: null              <span class="tok-comment"># TODO: one old version or all of them?</span>
      auto_register_schemas: null      <span class="tok-comment"># TODO</span>
    config:
      min.insync.replicas: 2
      cleanup.policy: delete
      retention.ms: null               <span class="tok-comment"># TODO: 7 days in ms</span>
      retention.bytes: null            <span class="tok-comment"># TODO: per partition copy</span>
      segment.bytes: null              <span class="tok-comment"># TODO</span>

  - name: labflow.equipment.state
    owner: team-labflow-inventory
    key: equipmentId
    partitions: 6
    replication_factor: 3
    acl_prefix: "labflow.equipment."
    schema:
      format: AVRO
      subject_strategy: TopicNameStrategy
      compatibility: FULL_TRANSITIVE
      auto_register_schemas: null      <span class="tok-comment"># TODO</span>
    config:
      min.insync.replicas: 2
      cleanup.policy: null             <span class="tok-comment"># TODO: may a quiet device disappear?</span>
      segment.bytes: null              <span class="tok-comment"># TODO</span>
      segment.ms: null                 <span class="tok-comment"># TODO</span>
      min.cleanable.dirty.ratio: 0.5
      delete.retention.ms: null        <span class="tok-comment"># TODO: longer than the 36h maintenance</span></code></pre>

<pre><code class="language-json">{
  "type": "record",
  "name": "LoanCheckedOut",
  "namespace": "com.labflow",
  "fields": [
    { "name": "loanId", "type": "string" },
    { "name": "equipmentId", "type": "string" }
  ]
}</code></pre>
</details>

<p><strong>Real Apache Kafka 4.4.0 CLI &amp; Confluent Schema Registry REST API commands</strong> to materialize the catalog and run the CI compatibility check on your own machine (not executed here — requires local Docker Kafka <code>apache/kafka:4.4.0</code> + Schema Registry; run locally to observe <code>Created topic ...</code>, <code>Dynamic configs for topic ...</code>, and <code>{"is_compatible":true}</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Create the compacted state topic (on 1-node local Docker from Lesson 0.2, use --replication-factor 1 and min.insync.replicas=1)</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.equipment.state --partitions 6 --replication-factor 1 &#92;
  --config cleanup.policy=compact &#92;
  --config segment.bytes=104857600 &#92;
  --config segment.ms=86400000 &#92;
  --config delete.retention.ms=172800000

<span class="tok-comment"># 2) Verify dynamic topic configs without touching broker defaults</span>
docker exec -it kafka /opt/kafka/bin/kafka-configs.sh &#92;
  --bootstrap-server localhost:9092 --describe &#92;
  --entity-type topics --entity-name labflow.equipment.state

<span class="tok-comment"># 3) CI Schema Registry gate: enforce BACKWARD_TRANSITIVE and test against ALL historical versions</span>
curl -s -X PUT http://127.0.0.1:8081/config/labflow.loan.events-com.labflow.LoanCheckedOut &#92;
  -H "Content-Type: application/vnd.schemaregistry.v1+json" &#92;
  -d '{"compatibility":"BACKWARD_TRANSITIVE"}'

jq -Rs '{schemaType:"AVRO", schema:.}' schemas/com.labflow.LoanCheckedOut.avsc &gt; payload-v2.json
curl -s -X POST http://127.0.0.1:8081/compatibility/subjects/labflow.loan.events-com.labflow.LoanCheckedOut/versions &#92;
  -H "Content-Type: application/vnd.schemaregistry.v1+json" &#92;
  -d @payload-v2.json</code></pre>
<p>Notice we call <code>POST /compatibility/subjects/{subject}/versions</code> (plural, without <code>/latest</code>) so Schema Registry validates the candidate schema against <em>every</em> historical version when <code>BACKWARD_TRANSITIVE</code> is enabled — preventing the 3-version type-reuse trap from Lesson 5.3.</p>

<div class="callout ok">
  <p><strong>🎯 Done when (Milestone 5) &amp; Submit:</strong></p>
  <ul>
    <li><code>01-khoi-dau-lab-5.mjs</code> prints <code>4/4 kiểm tra ĐẠT</code> after your edits (without changing the auditor harness).</li>
    <li>Your Milestone 5 validator prints <code>Vi phạm phát hiện: 0</code> (<code>ĐẠT CHUẨN MỐC 5</code>) on your project's catalog and blocks a deliberate <code>MODE=unsafe</code> regression.</li>
    <li>Your repository contains <code>catalog/topics.yaml</code>, versioned <code>schemas/*.avsc</code> (or <code>.proto</code>), <code>docs/milestone-5-event-catalog.md</code>, and <code>docs/milestone-5-proof.txt</code>, tagged <code>milestone-5</code>.</li>
  </ul>
  <p>Paste your repository link + tag <code>milestone-5</code> into the submission box below this lesson once every item is verified.</p>
</div>

<h3>6. Production Traps, Real-World Evidence &amp; Attacker Angle</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on Kafka &amp; Schema Registry defaults (<code>auto.create.topics.enable=true</code>, <code>auto.register.schemas=true</code>, non-transitive <code>BACKWARD</code>, <code>TopicNameStrategy</code>) in production.</strong> Those defaults optimize for 5-minute quickstarts, not multi-team production clusters. One typo in a producer creates an unintended 1-partition topic; one unreviewed PR auto-registers an incompatible schema and breaks every downstream consumer; and non-transitive <code>BACKWARD</code> quietly approves reusing an old field name with a new type after an intermediate version deleted it, breaking 7-day replays and compacted topics.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating <code>retention.bytes</code> as a topic-wide cap, or putting <code>compact,delete</code> and <code>"{}"</code> payloads on a compacted state topic.</strong> In Kafka, <code>retention.bytes</code> applies <em>per partition replica</em>, and Kafka also keeps an uncounted Active Segment — so "5 GiB" on 24 partitions with <code>RF=3</code> can consume up to <code>432 GiB</code> across the cluster. Meanwhile, adding <code>delete</code> to a state topic like <code>labflow.equipment.state</code> silently deletes active devices that simply had no status change for 7 days, and writing <code>"{}"</code> instead of <code>value = null</code> is NOT a Tombstone — deleted entities stay alive in the state table forever.</p></div>

<p><strong>Four "what if…" scenarios to test your Chapter 5 judgment:</strong></p>
<ul>
  <li><strong>What if your team must double <code>labflow.equipment.state</code> from 6 to 12 partitions next semester because campus inventory grew 10&times;?</strong> Never run <code>kafka-topics.sh --alter --partitions 12</code> in-place on a compacted topic — roughly half of all keys will hash to new partitions, creating duplicate surviving records for the same <code>equipmentId</code> across two partitions. Instead, create <code>labflow.equipment.state.v2</code> with <code>12</code> partitions, dual-write or mirror state cleanly from v1, cut consumers over to v2 with <code>auto.offset.reset=earliest</code>, and retire v1.</li>
  <li><strong>What if a consumer group stays offline for 60 hours during a holiday outage while <code>delete.retention.ms=48h</code> on <code>labflow.equipment.state</code>?</strong> Any Tombstones emitted and compacted before the consumer went down may have already been purged from the clean tail by the time it reconnects — leaving deleted devices as Zombie Records in its local cache/DB. Recovery requires wiping the consumer's local state table and rebuilding from <code>offset = 0</code> (or sizing <code>delete.retention.ms</code> comfortably above maximum outage SLAs, e.g., 7 days).</li>
  <li><strong>What if a quiet compliance topic has <code>retention.ms=3 days</code> (72h) and default <code>segment.ms=7 days</code> (168h), and a privacy audit checks whether 5-day-old records are gone?</strong> <code>retention.bytes</code> never deletes the Active Segment; by time, an Active Segment is rolled and deleted only when even its newest record exceeds <code>retention.ms</code>. Therefore, a quiet topic that still receives occasional writes keeps refreshing the Active Segment's <code>maxTimestamp</code> until it rolls at <code>segment.ms</code>, letting old records survive up to roughly <code>segment.ms + retention.ms</code> (~10 days!). Lower <code>segment.ms</code> to <code>24h</code> (or <code>12h</code>) and avoid putting raw PII in immutable Kafka topics altogether (you will study legal compliance and erasure obligations in <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>).</li>
  <li><strong>What if a bug pushes 100 raw JSON messages onto an Avro topic?</strong> Without defensive deserialization, Spring Kafka's default consumer retries the same corrupt offset in an infinite crash loop, blocking the entire partition. Wrap the value deserializer in <code>ErrorHandlingDeserializer</code> backed by a <code>DefaultErrorHandler</code> + <code>DeadLetterPublishingRecoverer</code> (using <code>StringSerializer</code> for key and <code>ByteArraySerializer</code> for raw corrupt value bytes, or <code>DelegatingByTypeSerializer</code> if both keys and listener errors go to DLT — built in full in <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Lesson 6.2</a>).</li>
</ul>

<p><strong>Real-world engineering evidence (official sources):</strong></p>
<ul>
  <li><strong>Cloudflare Engineering Blog (19/07/2022):</strong> In <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>, Cloudflare shared operating Kafka in production since 2014 across 14 separate clusters (~330 nodes, multiple data centers) handling over one trillion inter-service messages in eight years. Notably, their "Messagebus" cluster enforces <strong>one Protobuf message type per topic</strong> — proving that strict schema discipline and clear topic-level contracts are foundational at trillion-message scale.</li>
  <li><strong>Cloudflare Engineering Blog (24/01/2023):</strong> In <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare explained moving Kubernetes liveness checks from broker connectivity to committed-offset progress so stalled consumers restart automatically. <em>Lesson inference:</em> in Chapter 5, if a consumer gets silently stuck on a corrupt schema frame or stalls longer than <code>delete.retention.ms</code> / <code>retention.ms</code>, automatic detection + DLT isolation prevents both silent data loss and Zombie Records.</li>
</ul>

<div class="note-ct">
  <p><strong>Real lessons from <code>cuongthai.com</code> (our own production system):</strong> Three real-world incidents mirror the exact governance traps of Chapter 5:</p>
  <ul>
    <li><strong>Schema lagging behind new code (03/07/2026):</strong> Two concurrent deploy workflows raced on push to <code>main</code>, causing the feed to return HTTP 500 because the database schema lagged behind the new container image — the exact failure mode of upgrading Kafka Producers before Consumers under <code>BACKWARD</code> compatibility!</li>
    <li><strong>Disk exhaustion &amp; runtime mismatch (18/08/2026):</strong> One deploy failed mid-flight with <code>no space left on device</code> (VPS free disk dropped to 1.8 GB during a Next.js build; separately, Docker build cache once grew to 7.6 GB on the same disk as PostgreSQL), and another incident the same day pushed a wrong Alpine/musl Dockerfile image that passed build yet caused ~7 minutes of 502s. Both prove why disk ceilings (<code>P &times; RF &times; (retention + segment)</code>) and CI contract validators must run <em>before</em> anything hits production.</li>
    <li><strong>Dev/test leaking into production:</strong> Running dev/test with live Cloudflare R2 credentials left test files on the production bucket and sent real emails to fake addresses. Never share topics, Schema Registry namespaces, or R2 Claim-Check buckets between dev and prod!</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Attacker angle (two hypothetical scenarios — not attributed to any named company):</strong></p>
  <ul>
    <li><strong>Scenario 1 — Unauthenticated Schema Poisoning &amp; Immutable PII Harvesting (hypothetical):</strong> If Schema Registry lacks authentication and <code>auto.register.schemas=true</code> stays enabled, a compromised staging service can register a breaking schema or pollute a subject. Meanwhile, if raw student emails, phone numbers, or national IDs are embedded directly in 7-day or compacted event payloads, any insider or compromised analytics consumer with read ACLs harvests PII across the entire retention window. <em>Defense:</em> lock down Schema Registry auth + <code>auto.register.schemas=false</code>, enforce CI-only registration, replace PII with opaque reference IDs (or crypto-shredding), and scope ACLs strictly with trailing-dot prefixes (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Lesson 9.2</a>).</li>
    <li><strong>Scenario 2 — Topic Spraying Disk DoS &amp; Forged Tombstones (hypothetical):</strong> On a cluster with <code>auto.create.topics.enable=true</code> and permissive write ACLs, a buggy or malicious client can spray thousands of random topic names (exhausting KRaft metadata and file descriptors) or flood a compacted topic with forged <code>value = null</code> Tombstones to wipe legitimate equipment entries out of every downstream State Table. <em>Defense:</em> set <code>auto.create.topics.enable=false</code>, restrict <code>WRITE</code> ACLs on compacted state topics exclusively to the owning inventory service principal, and cap every topic with explicit <code>retention.bytes</code>.</li>
  </ul>
</div>

<h3>How Companies Do It in Production</h3>
<ul>
  <li><strong>Topics-as-Code (GitOps) + PR CI Linter:</strong> Engineers never click "Create Topic" in a UI on production. Every topic lives in a Git YAML/Terraform repository (you will practice Infrastructure as Code in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>) gated by a CI script just like <code>catalog/validate-catalog.mjs</code> that rejects bad names, JMX collisions, broker-skewed partition counts, missing owners, and disk-budget overruns.</li>
  <li><strong>CI Schema Registry Gate:</strong> Every <code>.avsc</code> / <code>.proto</code> PR runs <code>POST /compatibility/subjects/{subject}/versions</code> against a staging/prod Schema Registry before merge. Production apps always boot with <code>auto.register.schemas=false</code> and <code>use.latest.version=true</code> (or pinned IDs) so runtime code can never mutate contracts.</li>
  <li><strong>Explicit Event Catalog Portal:</strong> Every topic documents its owning team, Slack/on-call channel, key field, Avro/Protobuf subject, retention/compaction SLA, and PII classification so downstream data teams (see <a href="/courses/data-engineering">Data Engineering</a>) never guess what a field means.</li>
  <li><strong>Automated Disk &amp; Cleaner Monitoring:</strong> SRE teams monitor per-broker disk usage against the sum of <code>P &times; RF &times; (retention.bytes + segment.bytes)</code> and alert immediately if Kafka's Log Cleaner thread dies (<code>DeadThreadCount &gt; 0</code> — covered in <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Lesson 9.1</a>) so compacted topics never silently swell until the disk fills.</li>
  <li><strong>Expand-Contract &amp; <code>.v2</code> Migration Runbooks:</strong> For breaking schema changes or re-partitioning a compacted topic, teams follow a documented two-step Expand-Contract (or dual-write <code>.v1 &rarr; .v2</code> topic migration) checklist instead of mutating live production topics in-place.</li>
</ul>

<h3>What Interviewers Will Ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "You need to send a 3 MB equipment inspection photo along with a LabFlow loan event. Should you raise Kafka's max message size to 5 MB and put the photo in JSON Base64?"</strong><br>
    <em>Sample answer:</em> "No. Base64 expands the 3 MB image to ~4 MB, shatters producer batching (<code>batch.size=16384</code>), triples broker network and disk traffic under <code>RF=3</code> (12 MB per event), and inflates consumer memory and poll processing time. Instead, we use the Claim-Check pattern: upload the photo to Object Storage (Cloudflare R2 / S3), compute its SHA-256 checksum, and publish only a tiny ~400-byte Kafka event containing the bucket/key reference and hash."<br>
    <em>Follow-up "why":</em> "What if the database write succeeds and Kafka event publishes, but someone later deletes the R2 object?" → Use lifecycle policies and orphan-cleanup rules on Object Storage (<a href="/courses/object-storage/learn?lessonSlug=os-3-3-signed">Object Storage 3.3</a>) aligned strictly longer than Kafka retention.<br>
    <em>Common mistake:</em> Suggesting "just raise <code>message.max.bytes</code> on the broker" (forgetting <code>max.request.size</code>, <code>replica.fetch.max.bytes</code>, <code>max.partition.fetch.bytes</code>, and batching degradation).</li>

  <li><strong>[Junior — ~1 year] "Our topic currently has 12 partitions. Traffic dropped, so can we shrink it to 6? And if traffic doubles on our compacted <code>equipment.state</code> topic, can we double it from 6 to 12 in-place?"</strong><br>
    <em>Sample answer:</em> "No to both. Kafka completely forbids shrinking partitions because existing offsets and <code>__consumer_offsets</code> are bound to specific partition IDs. And while Kafka technically allows increasing partitions on a topic, doubling 6 &rarr; 12 still remaps roughly 50% of keys under <code>murmur2(key) % N</code>. On a compacted topic, that splits the same <code>equipmentId</code> across two partitions so Log Compaction can no longer deduplicate old vs new records. The safe path is migrating to a new <code>.v2</code> topic with the target partition count."<br>
    <em>Follow-up "why":</em> "Why did doubling <code>6 &rarr; 12</code> still move ~50% of keys instead of keeping them in place?" → Because <code>h % 12</code> equals <code>h % 6</code> only when <code>Math.floor(h / 6)</code> is even; whenever it is odd, the key jumps to <code>oldPartition + 6</code>.<br>
    <em>Common mistake:</em> Believing "doubling partitions preserves key-to-partition mapping" or "partition count can be tuned up and down freely like Kubernetes replicas."</li>

  <li><strong>[Mid-level — 1–2 years] "Your team enabled Schema Registry with default <code>BACKWARD</code> compatibility and <code>TopicNameStrategy</code>. What two production bugs can still bite you?"</strong><br>
    <em>Sample answer:</em> "First, <code>TopicNameStrategy</code> binds the whole topic to a single schema subject (<code>&lt;topic&gt;-value</code>), so a multi-event domain topic like <code>labflow.loan.events</code> cannot hold <code>LoanCheckedOut</code> and <code>LoanReturned</code> cleanly unless you switch to <code>TopicRecordNameStrategy</code> (or wrap a union). Second, non-transitive <code>BACKWARD</code> only validates v3 against v2 — if v1 had <code>priority: int</code>, v2 removed it, and v3 re-added <code>priority: string</code>, default <code>BACKWARD</code> approves v3, crashing any consumer that replays 7-day-old v1 records! Switching to <code>BACKWARD_TRANSITIVE</code> (or <code>FULL_TRANSITIVE</code>) and testing against <code>/compatibility/subjects/{subject}/versions</code> closes that hole."<br>
    <em>Follow-up "why":</em> "Under <code>BACKWARD_TRANSITIVE</code>, which side must you deploy first — Producers or Consumers?" → Always upgrade <strong>Consumers first</strong>, because new Consumers can read both old and new schemas, while old Consumers would crash if new Producers emitted v2 early.<br>
    <em>Common mistake:</em> Assuming default <code>BACKWARD</code> validates against the entire history of the topic, or deploying Producers first during a <code>BACKWARD</code> upgrade.</li>

  <li><strong>[Senior — 3+ years] "An engineer set <code>retention.bytes=5 GiB</code> on a 24-partition topic (<code>RF=3</code>) thinking the topic will cap at 5 GiB, and set <code>cleanup.policy=compact,delete</code> with <code>delete.retention.ms=24h</code> on an entity state topic. Walk through every production failure waiting to happen."</strong><br>
    <em>Sample answer:</em> "Three failures. First, <code>retention.bytes</code> is enforced <em>per partition replica</em> and excludes the active segment (<code>segment.bytes=1 GiB</code> default), so the real cluster disk ceiling is <code>24 &times; 3 &times; (5 + 1) = 432 GiB</code> (~<code>144 GiB/broker</code>) — 86&times; larger than 5 GiB, risking broker disk exhaustion. Second, <code>compact,delete</code> on an entity state topic deletes closed segments older than <code>retention.ms</code> even if they hold the latest value of quiet active entities — silently erasing valid records from the state table. Pure <code>compact</code> should be used instead. Third, if a consumer stays down for 36 hours over a weekend while <code>delete.retention.ms=24h</code>, compacted Tombstones (<code>value = null</code>) may be purged before the consumer reconnects, creating Zombie Records in its local store; fix by raising <code>delete.retention.ms</code> strictly above max consumer outage SLA (e.g., 48h–7d) and rebuilding from offset 0 if ever breached."<br>
    <em>Follow-up "why":</em> "How do you safely free disk at 02:00 AM if broker storage hits 90%?" → Never manually <code>rm</code> <code>.log</code> files; dynamically lower <code>retention.ms</code> or <code>retention.bytes</code> on high-volume non-critical topics via <code>kafka-configs.sh --alter</code> so Kafka cleanly unlinks oldest closed segments.<br>
    <em>Common mistake:</em> Recommending manual deletion of broker log files or sending <code>"{}"</code> as a tombstone payload.</li>
</ol>

<h3>✅ Self-check: requirements, pass criteria and common mistakes</h3>
<p>LabFlow is your own project, so this lesson gives you requirements, reference numbers and hints, not a finished solution. Your proof is a run on your machine that meets the criteria below.</p>

<h4>Requirements and pass criteria</h4>
<table>
  <thead><tr><th>Check</th><th>Requirement</th><th>Pass when the report shows</th></tr></thead>
  <tbody>
    <tr><td>Check 1</td><td>No false email, no HTTP call back, order per loan, load spread out, small records, no personal data</td><td><code>0</code> false emails, <code>0</code> calls, <code>0/24</code> split, hot partition at most <code>35%</code>, <code>50/1000</code> parsed, <code>0</code> leaks</td></tr>
    <tr><td>Check 2</td><td>Enough partitions, even split, no shrink, clean names, ACL matches only loan topics</td><td>skew <code>0%</code>, <code>0/200</code> key jumps, <code>0</code> name errors, <code>0</code> ACL leaks</td></tr>
    <tr><td>Check 3</td><td>Small binary records, three event types on one topic, the three-version trap is blocked, safe upgrade</td><td><code>3/3</code> types, trap <code>OK</code>, <code>0/30</code> errors, <code>0</code> crash loops</td></tr>
    <tr><td>Check 4</td><td>Disk within the budget, old records removed in time, no lost device, no zombie</td><td>at most <code>500GiB</code>, at most <code>96h</code>, <code>0/5</code> lost, <code>zombie_36h=0</code></td></tr>
  </tbody>
</table>

<p>Run your edited copy:</p>
<pre><code class="language-bash">node chay/kafka-5-5-lab/01-khoi-dau-lab-5.mjs</code></pre>

<p><strong>Reference result</strong> (from an earlier real run, Node.js, macOS arm64; use it to compare, your numbers may differ where the note says so):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 5 (Khởi đầu): Kiểm toán kiến trúc Topic, Sự kiện, Schema &amp; Vòng đời LabFlow (Ticket LF-501) ===

[PASS] Kiểm tra 1 (Bài 5.1 — Thiết kế sự kiện, Key, Headers &amp; Claim-Check)
       email_sai=0 | rec=45 | http_gọi_ngược=0 | xé_phiếu=0/24 | nóng=21% | parse=50/1000 | vượt_1MB=0/20 | lộ_PII=0/20 | log=4033B
[PASS] Kiểm tra 2 (Bài 5.2 — Định cỡ partition, bất biến, tên topic &amp; ACL)
       autoCreate=false | P=12 (lệch@6C=0%) | chặn_giảm=OK | nhảy_key_compact=0/200 | tên_lỗi=0 | đụng_JMX=0 | lọt_ACL=0
[PASS] Kiểm tra 3 (Bài 5.3 — Wire format, Schema Registry &amp; nâng cấp)
       gọn=2.02x (66B/rec) | autoReg=false | loại_sự_kiện=3/3 | chặn_bẫy_3_bản=OK | lỗi_nâng_cấp=0/30 | crash_loop=0
[PASS] Kiểm tra 4 (Bài 5.4 — Retention, Compaction, Tombstone &amp; Zombie)
       trần_đĩa=432GiB (min=3GiB/part, ngân_sách=500GiB) | tuổi_tối_đa=96h | mất_thiết_bị=0/5 | tombstone_null=OK | zombie_36h=0

TỔNG KẾT LAB 5: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 5 = 10.0)</div>
<p>The disk number and the maximum age in Check 4 depend on the values you choose. Other values can pass too if they stay inside the limits.</p>

<details><summary><strong>Client frames: Node.js producer and Spring consumer, with TODOs</strong></summary>
<p>These frames need your own Kafka cluster and installed client packages, so they were not run while writing this lesson. Each <code>TODO</code> is one decision you already made in the simulation.</p>
<p>The consumer keeps its table in memory, one map per partition. After a restart it must rebuild the table, and after a rebalance it must forget the partitions it lost. If every instance needs the whole table, use PostgreSQL or a <code>GlobalKTable</code> instead. <code>labflow.equipment.dlq</code> is extra: add it to your catalog and count its <code>27.0 GiB</code> before you use it. You will wire this in <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a>.</p>
<pre><code class="language-typescript"><span class="tok-comment">// Node.js / TypeScript (KafkaJS + Confluent Schema Registry) — LabFlow Chapter 5 Contract Producer</span>
import { Kafka } from 'kafkajs';
import { SchemaRegistry } from '@kafkajs/confluent-schema-registry';

const kafka = new Kafka({ clientId: 'labflow-catalog-publisher', brokers: ['127.0.0.1:9092'] });
const producer = kafka.producer({ idempotent: undefined /* TODO */ });
const registry = new SchemaRegistry({ host: 'http://127.0.0.1:8081' });

let loanCheckedOutSchemaId: number;

export async function startPublisher() {
  <span class="tok-comment">// TODO 1: connect once, then look up the schema ID that CI registered. Which subject name does the strategy give?</span>
  throw new Error('TODO 1');
}

export async function publishLoanCheckedOut(
  loanId: string,
  equipmentId: string,
  studentRef: string,
  photoClaimRef: string | null,
  traceparent: string
) {
  <span class="tok-comment">// TODO 2: encode the value; the photo is only a reference</span>
  <span class="tok-comment">// TODO 3: send with the right key, acks and the three mandatory headers</span>
  throw new Error('TODO 2-3');
}

export async function decommissionEquipment(equipmentId: string) {
  <span class="tok-comment">// TODO 4: tell the compacted topic that this device is gone</span>
  throw new Error('TODO 4');
}

export async function stopPublisher() {
  <span class="tok-comment">// TODO 5</span>
  throw new Error('TODO 5');
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java / Spring for Apache Kafka — Compacted State Topic + Supplementary DLQ + Partition-Scoped Seek-Aware Listener</span>
@Configuration
public class LabFlowCatalogConfig {

  @Bean
  public NewTopic equipmentStateTopic() {
    <span class="tok-comment">// TODO 1: 6 partitions, RF=3, compact. Which segment and delete.retention values fit the 36h maintenance?</span>
    throw new UnsupportedOperationException("TODO");
  }

  @Bean
  public NewTopic equipmentDlqTopic() {
    <span class="tok-comment">// TODO 2: create it first, because auto-create is off. Give it a size limit</span>
    throw new UnsupportedOperationException("TODO");
  }

  @Bean
  public DefaultErrorHandler kafkaErrorHandler(KafkaTemplate&lt;String, byte[]&gt; dltTemplate) {
    <span class="tok-comment">// TODO 3: DeadLetterPublishingRecoverer with an explicit destination, plus a back-off</span>
    throw new UnsupportedOperationException("TODO");
  }
}

@Component
public class EquipmentStateConsumer implements ConsumerSeekAware {
  <span class="tok-comment">// Partition-keyed map: holds ONLY the partitions currently assigned to THIS instance.</span>
  <span class="tok-comment">// For a shared global view across multiple instances, persist into a durable DB (PostgreSQL/Redis) instead.</span>
  private final Map&lt;Integer, Map&lt;String, Object&gt;&gt; stateTable = new ConcurrentHashMap&lt;&gt;();

  @Override
  public void onPartitionsAssigned(
      Map&lt;TopicPartition, Long&gt; assignments, ConsumerSeekCallback callback) {
    <span class="tok-comment">// TODO 4: the map lives in memory. Where must reading start to rebuild it?</span>
    throw new UnsupportedOperationException("TODO");
  }

  @Override
  public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions) {
    <span class="tok-comment">// TODO 5: drop what this instance no longer owns</span>
    throw new UnsupportedOperationException("TODO");
  }

  @KafkaListener(topics = "labflow.equipment.state", groupId = "cg.labflow-ui.equipment-state")
  public void onStateChange(
      @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
      @Header(KafkaHeaders.RECEIVED_KEY) String equipmentId,
      @Payload(required = false) Object avroRecord) {
    <span class="tok-comment">// TODO 6: null means deleted, anything else is an upsert</span>
    throw new UnsupportedOperationException("TODO");
  }
}</code></pre>
</details>

<h4>Common mistakes</h4>
<ul>
  <li>Choosing the room as the key because no loan is split. Look at the hot partition number too.</li>
  <li>Reading <code>retention.bytes</code> as the limit for the whole topic. It applies to each partition copy.</li>
  <li>Writing the ACL prefix without the final dot. Other topics with the same first letters become readable.</li>
  <li>Sending <code>"{}"</code> to delete a key. Only a <code>null</code> value removes it.</li>
  <li>Upgrading producers first under <code>BACKWARD</code>. Old consumers cannot read the new records.</li>
</ul>

<h3>🚀 Stretch Challenges</h3>
<ol>
  <li><strong>Test every key strategy in Check 1:</strong> In your copy that already passes, temporarily change <code>partitionKeyField</code> to <code>'eventId'</code> and run it. Observe how <code>nóng</code> stays low while <code>xé_phiếu</code> explodes — proving that <code>loanId</code> is the only key balancing both per-entity ordering and partition spread.</li>
  <li><strong>Tighten the cluster disk budget &amp; holiday outage SLA:</strong> Run <code>MAINTENANCE_HOURS=72 CLUSTER_DISK_BUDGET_GIB=550 node catalog/validate-catalog.mjs</code>. Watch CI immediately flag both <code>TRAN_DIA</code> (<code>600.3 GiB &gt; 550 GiB</code>) and <code>ZOMBIE_RECORD</code> (<code>48h &le; 72h</code>), then calculate the exact <code>retention.bytes</code> per partition on <code>labflow.telemetry.raw</code> and <code>delete.retention.ms</code> on <code>labflow.equipment.state</code> needed to pass again, and update <code>CATALOG</code> inside <code>catalog/validate-catalog.mjs</code> (alongside <code>catalog/topics.yaml</code>) to verify <code>0</code> violations.</li>
  <li><strong>Live Schema Registry drill on Docker:</strong> If you have Docker running locally, add Confluent Schema Registry to your <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Lesson 0.2</a> Compose stack, register <code>LoanCheckedOut</code> v1 (<code>priority: int</code>), v2 (drop <code>priority</code>), and attempt registering v3 (<code>priority: string</code>) under <code>BACKWARD</code> vs <code>BACKWARD_TRANSITIVE</code> using <code>curl</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run the starter audit <code>node chay/kafka-5-5-lab/01-khoi-dau-lab-5.mjs</code> and confirm all four checks print <code>[FAIL]</code> (<code>0/4</code>).</li>
    <li>Edit only the 4 <code>TODO</code> blocks in <code>01-khoi-dau-lab-5.mjs</code> until all four checks print <code>[PASS]</code> (<code>8.0/8.0</code>).</li>
    <li>Finish <code>catalog/validate-catalog.mjs</code>, then run it across all three scenarios: <code>node catalog/validate-catalog.mjs</code>, then <code>MODE=unsafe node catalog/validate-catalog.mjs</code>, and finally <code>MAINTENANCE_HOURS=72 CLUSTER_DISK_BUDGET_GIB=550 node catalog/validate-catalog.mjs</code>. Note the exact violation counts (<code>0</code> vs <code>21</code> vs <code>2</code>) and explain why tightening the disk budget by 100 GiB forces adjusting <code>labflow.telemetry.raw</code> first (it accounts for <code>432 / 600.3 GiB = 72%</code> of the cluster disk budget total). Remember to edit <code>CATALOG</code> in the validator script if you want to verify your tightened values!</li>
    <li>Adapt <code>catalog/topics.yaml</code> (including all 5 topics of your project), <code>schemas/*.avsc</code>, and <code>CATALOG</code> inside <code>catalog/validate-catalog.mjs</code> (or wire a YAML/JSON file reader so the validator reads your catalog file directly), write <code>docs/milestone-5-event-catalog.md</code>, save outputs into <code>docs/milestone-5-proof.txt</code>, and tag your Git commit <code>milestone-5</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-khoi-dau-lab-5.mjs</code> prints <code>4/4 kiểm tra ĐẠT</code>, your Milestone 5 validator prints <code>Vi phạm phát hiện: 0</code> (<code>ĐẠT CHUẨN MỐC 5</code>) in safe mode and blocks <code>MODE=unsafe</code>, and your repository is tagged <code>milestone-5</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event-Carried State Transfer (Fat Event)</span><span class="v">Including enough snapshot fields in an event payload so lagging consumers process it locally without calling back to the producer over HTTP.</span></div>
  <div class="kv"><span class="k">Claim-Check Pattern</span><span class="v">Storing bulky payloads (images/PDFs) in Object Storage (R2/S3) and sending only a lightweight URI + SHA-256 hash inside the Kafka record.</span></div>
  <div class="kv"><span class="k">JMX Metric Collision</span><span class="v">Kafka replacing dots (<code>.</code>) with underscores (<code>_</code>) in JMX metrics, making names like <code>a.b_c</code> and <code>a_b.c</code> collide on monitoring dashboards.</span></div>
  <div class="kv"><span class="k">Trailing-Dot Prefix ACL</span><span class="v">Scoping a prefix ACL to <code>labflow.loan.</code> instead of <code>labflow.loan</code> so sibling topics like <code>labflow.loan-audit-secret.internal</code> are never exposed.</span></div>
  <div class="kv"><span class="k">TopicRecordNameStrategy</span><span class="v">Schema Registry naming strategy (<code>&lt;topic&gt;-&lt;FullRecordName&gt;</code>) allowing multiple distinct event schemas to coexist cleanly inside one domain topic.</span></div>
  <div class="kv"><span class="k">Transitive Compatibility</span><span class="v">Validating a new schema against <em>every</em> historical version in the subject (<code>BACKWARD_TRANSITIVE</code> / <code>FULL_TRANSITIVE</code>), blocking 3-version type-reuse traps.</span></div>
  <div class="kv"><span class="k">Per-Partition-Replica Disk Ceiling</span><span class="v">True worst-case disk formula <code>Partitions &times; RF &times; (retention.bytes + segment.bytes)</code>, accounting for every replica and its uncounted Active Segment.</span></div>
  <div class="kv"><span class="k">Tombstone &amp; Zombie Record</span><span class="v">A <code>value = null</code> record that deletes a key on a compacted topic; if a consumer stays offline past <code>delete.retention.ms</code>, the deleted key survives as a ghost Zombie Record.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Design topics around past-tense domain events keyed by aggregate ID (<code>loanId</code>), filter cheaply via Kafka Headers, offload large binaries via Claim-Check + SHA-256, and keep raw PII out of immutable logs.</li>
  <li>Size partitions using <code>max(ceil(T/P), ceil(T/C))</code> rounded to a clean multiple of brokers, disable <code>auto.create.topics.enable</code>, never shrink partitions or alter compacted topics in-place, and enforce canonical dot-separated names plus trailing-dot Prefix ACLs.</li>
  <li>Use Avro/Protobuf 5-byte Schema IDs with <code>auto.register.schemas=false</code>, <code>TopicRecordNameStrategy</code> for multi-event topics, <code>*_TRANSITIVE</code> compatibility checked against <code>/versions</code> in CI, Consumers-first rolling upgrades for <code>BACKWARD*</code>, and <code>ErrorHandlingDeserializer</code> + DLT for corrupt frames.</li>
  <li>Always calculate disk budgets as <code>P &times; RF &times; (retention.bytes + segment.bytes)</code>, tighten <code>segment.ms</code> on quiet compliance topics, keep state topics on pure <code>compact</code>, emit real <code>value = null</code> Tombstones, and size <code>delete.retention.ms</code> strictly above maximum consumer downtime.</li>
  <li>Treat your Kafka topic catalog and schemas as GitOps code verified by automated CI validators before any Pull Request merges.</li>
  <li>Next step: verify your Chapter 5 mastery in <a href="/courses/kafka/learn?lessonSlug=kafka-5-6-quiz">Quiz 5.6</a>, then move into Chapter 6 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Lesson 6.3</a>) to implement these exact LabFlow contracts in Spring Boot and Node.js.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation</span><span class="lc-sub">Authoritative broker and topic configuration tables (<code>auto.create.topics.enable</code>, <code>retention.ms</code>, <code>retention.bytes</code>, <code>segment.ms</code>, <code>cleanup.policy</code>, <code>delete.retention.ms</code>).</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/platform/current/schema-registry/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Confluent Schema Registry Documentation</span><span class="lc-sub">Official reference for wire format, Subject Name Strategies, transitive compatibility rules, and REST API compatibility checks.</span></span>
</a>
<a class="link-card" href="https://avro.apache.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Apache Avro Specification &amp; Docs</span><span class="lc-sub">Schema resolution rules (writer vs reader schema), union defaults, and binary encoding details.</span></span>
</a>
<a class="link-card" href="https://protobuf.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Protocol Buffers Official Documentation</span><span class="lc-sub">Field numbering rules, <code>reserved</code> tags/names, and safe schema evolution guidelines.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference</span><span class="lc-sub">Official guide for <code>TopicBuilder</code>, <code>ErrorHandlingDeserializer</code>, <code>DefaultErrorHandler</code>, and Tombstone handling with <code>@Payload(required = false)</code>.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog — Processing 1 Trillion Messages with Kafka</span><span class="lc-sub">Real production architecture (2022) showing why enforcing strict Protobuf schemas per topic matters across 14 Kafka clusters.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Lab &amp; Mốc dự án 5</span>
<h2>Lab 5: Kiểm toán Danh mục Sự kiện, Phân vùng, Schema &amp; Vòng đời lưu trữ LabFlow (Mốc dự án 5)</h2>
<p class="lead">Trước khi nối các dịch vụ Spring Boot và Node.js thật vào Kafka ở Chương 6, mọi đội backend đều phải chốt một bản hợp đồng dữ liệu sạch sẽ và kiểm tự động được. Chỉ một tên topic sai chuẩn, một khoá chia partition (phân vùng) lệch nóng, một chế độ tương thích schema (lược đồ dữ liệu) thiếu bắc cầu, hay một phép tính nhầm <code>retention.bytes</code> (giới hạn dung lượng lưu giữ) đều có thể làm hỏng trạng thái toàn hệ thống hoặc làm đầy sạch đĩa broker qua đêm. Trong bài lab tổng hợp Chương 5 này, bạn sẽ nhận phiếu duyệt kiến trúc thực chiến (<strong>Ticket LF-501</strong>) trên <strong>LabFlow</strong>, sửa cả bốn tầng quản trị đang lỗi trong mô phỏng thuần Node.js chạy thật, và bàn giao bộ kiểm định danh mục 5 topic cho CI để hoàn thành <strong>Mốc dự án 5</strong>.</p>

<div class="callout ok">
  <p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3</a> (phong bì CloudEvents &amp; AsyncAPI), <a href="/courses/api-design/learn?lessonSlug=api-1-4-dat-ten">API Design 1.4</a> (quy ước đặt tên REST), <a href="/courses/api-design/learn?lessonSlug=api-4-2-chien-luoc">API Design 4.2</a> (đánh phiên bản HTTP API), <a href="/courses/system-design/learn?lessonSlug=sysd-1-1-uoc-luong">System Design 1.1</a> (ước lượng nhanh), <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-8-5-logrotate">Log từ A đến Z 8.5</a> (<code>logrotate</code>) và <a href="/courses/cloud-aws/learn?lessonSlug=aws-2-5-phien-ban-vong-doi">Cloud AWS 2.5</a> (vòng đời lưu trữ S3): bài lab này không giảng lại phiên bản HTTP, CloudEvents cơ bản hay xoay log cục bộ. Toàn bộ bài tập trung ghép bốn trụ cột đặc thù của Apache Kafka từ <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a> thành một cuộc kiểm toán đầu-cuối và sản phẩm Mốc dự án 5.</p>
</div>

<h3>1. Bối cảnh sự cố &amp; Đề bài thực tế (Ticket LF-501)</h3>
<p>Hãy hình dung Chương 5 giống như việc viết <strong>cuốn sổ tay lưu trữ chuẩn cho phòng văn thư lab đại học trước khi tuyển nhân viên</strong>: (1) mọi phiếu đều ghi sự thật ở thì quá khứ theo mẫu thống nhất, đủ thông tin để nhân viên không phải gọi điện hỏi lại quầy lễ tân 600 lần, có mã kẹp hồ sơ chia đều tủ, đóng dấu loại phiếu ngay ngoài phong bì (Kafka Headers — phần đầu thư) để lọc nhanh, và đính một phiếu nhận ảnh nhỏ (Claim-Check — phiếu gửi đồ) thay vì nhét xấp ảnh dày cộp vào sổ; (2) mỗi chủ đề có đúng số ngăn tủ (partition) chia đều cho các phòng (broker), dán nhãn sạch sẽ không đụng tên đo đạc và cấp chìa khoá hành lang vừa khít (Prefix ACL — quyền truy cập theo tiền tố); (3) mọi lần sửa mẫu phiếu đều công chứng tại phòng đăng ký tập trung (Schema Registry — sổ đăng ký lược đồ) theo luật tương thích bắc cầu để nhân viên ca mới không bao giờ đọc sai phiếu của 3 ngày trước; và (4) mỗi tập sổ có luật lưu trữ rạch ròi — tập nhật ký sự kiện huỷ sau 3–7 ngày (<code>delete</code>), cuốn danh bạ thiết bị chỉ giữ tờ mới nhất của từng mã máy (<code>compact</code> — nén nhật ký theo khoá), và phiếu đỏ "ĐÃ THANH LÝ" (Tombstone — bản ghi bia mộ mang <code>value = null</code>) treo đủ lâu để nhân viên đi nghỉ cuối tuần về vẫn thấy mà xoá khỏi sổ tay của mình.</p>

<p>Ngay trước đợt triển khai microservices LabFlow ở Chương 6, hội đồng duyệt kiến trúc phát hiện một Pull Request vội vàng vi phạm đồng loạt cả bốn trạm quản trị:</p>

<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Trạm 1 · 5.1</span>
    <span class="lz-t">Payload &amp; Key sự kiện</span>
    <span class="lz-d">Ba topic lệnh bắn <code>150</code> bản ghi và gửi <code>5</code> email sai sự thật; payload mỏng kéo theo <code>600</code> lượt gọi ngược HTTP lúc có lag; chọn key là <code>labRoom</code> dồn <code>88%</code> tải vào một partition nóng; bỏ qua Header ép chạy <code>1.000/1.000</code> lượt <code>JSON.parse()</code>; nhét ảnh Base64 bị từ chối <code>5/20</code> và lộ <code>20/20</code> email PII thô.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 2 · 5.2</span>
    <span class="lz-t">Partition &amp; Đặt tên</span>
    <span class="lz-d">Để <code>auto.create.topics.enable=true</code>; đặt <code>labflow.loan.events</code> ở <code>10</code> partition (lệch tải <code>100%</code> khi chạy 6 consumer); đòi giảm partition và tăng partition tại chỗ cho topic <code>compact</code> (nhảy <code>101/200</code> khoá); trộn dấu <code>.</code> và <code>_</code> gây xung đột metric JMX; cấp Prefix ACL lỏng <code>"labflow.loan"</code> làm lọt <code>2</code> topic nội bộ.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 3 · 5.3</span>
    <span class="lz-t">Schema &amp; Registry</span>
    <span class="lz-d">Bắn JSON thuần (<code>133 B/rec</code> đo trên bản ghi mẫu <code>LoanCheckedOut</code>) kèm <code>auto.register.schemas=true</code>; dùng <code>TopicNameStrategy</code> chặn mất 2/3 loại sự kiện trên <code>labflow.loan.events</code>; để mặc định <code>BACKWARD</code> không bắc cầu làm lọt bẫy 3 phiên bản <code>priority: int &rarr; string</code>; nâng cấp Producer trước Consumer (nổ <code>10/30</code> lỗi giải mã) và treo vòng lặp sập khi gặp bản ghi hỏng.</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Trạm 4 · 5.4</span>
    <span class="lz-t">Retention &amp; Compaction</span>
    <span class="lz-d">Đặt <code>retention.bytes=20 GiB</code> trên 24 partition &times; RF=3 (trần <code>1.512 GiB</code> vượt ngân sách <code>500 GiB</code>!); để <code>segment.ms=168h</code> trên topic ít ghi (tin sống tới <code>240h</code>); đặt <code>compact,delete</code> lên <code>labflow.equipment.state</code> (xoá mất <code>2/5</code> thiết bị đang dùng); gửi <code>"{}"</code> thay vì <code>null</code> làm Tombstone; đặt <code>delete.retention.ms=12h</code> gây Zombie Record (bản ghi ma) sau 36h bảo trì.</span>
  </div>
</div>

<p><strong>Nhiệm vụ của bạn (Ticket LF-501 — 5 yêu cầu đánh số):</strong></p>
<ol>
  <li><strong>Yêu cầu 1 (Bài 5.1 — Thiết kế sự kiện, Key, Headers &amp; Claim-Check — 2,0 điểm):</strong> Chuyển từ 3 topic lệnh sang 1 topic sự kiện miền ở thì quá khứ (<code>0</code> email sai), dùng payload đầy đủ Fat / ECST để xoá sạch lời gọi ngược HTTP lúc có lag (<code>0</code> gọi ngược), chọn khoá <code>loanId</code> (<code>0/24</code> phiếu bị xé, partition nóng &le; <code>35%</code>), lọc trước bằng Kafka Headers (<code>50/1.000</code> lượt <code>JSON.parse</code>), đưa ảnh kiểm tra lên Cloudflare R2 theo mẫu Claim-Check có kiểm SHA-256 (<code>0/20</code> bản ghi vượt 1 MiB), và loại bỏ PII thô (<code>0/20</code> rò rỉ).</li>
  <li><strong>Yêu cầu 2 (Bài 5.2 — Định cỡ partition, tính bất biến, đặt tên &amp; Prefix ACL — 2,0 điểm):</strong> Tắt <code>auto.create.topics.enable</code>, định cỡ <code>labflow.loan.events</code> theo bội số đẹp của 3 broker cho tải đỉnh <code>2.400 msg/s &times; 1,5</code> dự phòng với consumer <code>350 msg/s</code> (lệch <code>0%</code> ở 6 consumer), chặn giảm số partition, di trú topic <code>compact</code> sang topic <code>.v2</code> mới thay vì tăng tại chỗ (<code>0/200</code> khoá nhảy), chuẩn hoá tên <code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;</code> toàn dấu chấm (<code>0</code> tên lỗi, <code>0</code> xung đột JMX), và siết Prefix ACL có dấu chấm cuối (<code>0</code> topic lọt).</li>
  <li><strong>Yêu cầu 3 (Bài 5.3 — Khung dây nhị phân, Schema Registry &amp; Nâng cấp cuốn chiếu — 2,0 điểm):</strong> Dùng Avro khung dây 5 byte (đo trực tiếp trong mô phỏng trên bản ghi mẫu <code>LoanCheckedOut</code>: <code>66 B</code> so với <code>133 B</code> JSON thô, gọn hơn <code>2,02x</code> — tỉ lệ thực tế tuỳ schema và dữ liệu), tắt <code>auto.register.schemas=false</code> trên production, chọn <code>TopicRecordNameStrategy</code> để cả <code>3/3</code> loại sự kiện cùng sống trên <code>labflow.loan.events</code>, bật tương thích bắc cầu (<code>BACKWARD_TRANSITIVE</code> hoặc <code>FULL_TRANSITIVE</code>) chặn bẫy 3 phiên bản, nâng cấp Consumer trước Producer (<code>0/30</code> lỗi giải mã), và cô lập bản ghi hỏng bằng <code>ErrorHandlingDeserializer</code> + DLT (<code>0</code> crash loop).</li>
  <li><strong>Yêu cầu 4 (Bài 5.4 — Trần đĩa retention, Compaction, Tombstone &amp; Chặn Zombie — 2,0 điểm):</strong> Đặt <code>retention.bytes</code> trên <code>labflow.telemetry.raw</code> sao cho <strong>mỗi partition cần giữ tối thiểu <code>3 GiB</code></strong> (giả định của lab để đủ chứa 3 ngày dữ liệu telemetry) đồng thời <code>24 &times; 3 &times; (retention + 1 GiB active)</code> nằm trong ngân sách <code>500 GiB</code>, siết <code>segment.ms</code> của topic ít ghi xuống &le; <code>24h</code> (tuổi tối đa &le; <code>96h</code>), chuyển <code>labflow.equipment.state</code> về <code>compact</code> thuần (<code>0/5</code> thiết bị hoạt động bị mất), phát Tombstone chuẩn <code>value = null</code>, và đặt <code>delete.retention.ms</code> lớn hơn hẳn cửa sổ bảo trì <code>36h</code> (<code>0</code> Zombie Record).</li>
  <li><strong>Yêu cầu 5 (Mốc dự án 5 — Danh mục sự kiện hoàn chỉnh &amp; Bộ kiểm định CI — 2,0 điểm):</strong> Bàn giao tệp danh mục 5 topic (<code>catalog/topics.yaml</code>), tệp schema Avro/Protobuf có phiên bản (<code>schemas/*.avsc</code>), script kiểm định CI chạy thật áp vào đề tài dự án xuyên suốt bạn đã chọn, tài liệu đặc tả <code>docs/milestone-5-event-catalog.md</code> và bằng chứng chạy thật <code>docs/milestone-5-proof.txt</code> gắn tag Git <code>milestone-5</code>.</li>
</ol>

<h3>2. Mã khởi đầu — chạy ngay để thấy cả 4 kiểm tra đều FAIL</h3>
<p>Mở tệp <code>chay/kafka-5-5-lab/01-khoi-dau-lab-5.mjs</code> và chạy bằng Node.js thuần (Node 22+, không cần cài gói ngoài — chỉ dùng mô-đun có sẵn <code>node:crypto</code>). Đây là <strong>mô phỏng</strong> luật quản trị của Apache Kafka 4.x và Schema Registry (không phải broker Kafka thật). <strong>CHỈ sửa 4 khối <code>TODO</code> ở đầu tệp</strong> cho tới khi cả 4 kiểm tra đều in <code>[PASS]</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/kafka-5-5-lab/01-khoi-dau-lab-5.mjs</span>
<span class="tok-comment">// Mô phỏng thuần Node.js (không cài gói ngoài, không phải broker Kafka thật).</span>
<span class="tok-comment">// Bối cảnh: Ticket LF-501 — Kiểm toán kiến trúc Topic, Sự kiện, Schema &amp; Vòng đời lưu trữ Chương 5 (LabFlow).</span>
<span class="tok-comment">// CHỈ sửa 4 khối TODO ở đầu tệp cho tới khi cả 4 kiểm tra đều [PASS] (8.0/8.0 điểm phần mã).</span>

import crypto from 'node:crypto';

const guard = setTimeout(() =&gt; {
  console.error('TIMEOUT: quá 15 giây');
  process.exit(1);
}, 15000);
guard.unref();

<span class="tok-comment">// TODO 1 (Bài 5.1 — Thiết kế sự kiện: Event vs Command, Fat/Thin, Key, Headers, Claim-Check &amp; PII):</span>
const EVENT_PAYLOAD_CONFIG = {
  topicStyle: 'command-per-service', <span class="tok-comment">// Chọn: 'command-per-service' | 'domain-event'</span>
  payloadStyle: 'thin-id-only',      <span class="tok-comment">// Chọn: 'thin-id-only' | 'fat-ecst'</span>
  partitionKeyField: 'labRoom',      <span class="tok-comment">// Chọn: 'eventId' | 'labRoom' | 'loanId'</span>
  filterByKafkaHeaders: false,       <span class="tok-comment">// true = lọc theo header eventType trước khi JSON.parse()</span>
  largePhotoMode: 'inline-base64',   <span class="tok-comment">// Chọn: 'inline-base64' | 'claim-check-r2'</span>
  stripRawPii: false,                <span class="tok-comment">// true = dùng studentRefId ẩn danh, không nhét email/SĐT thô</span>
};

<span class="tok-comment">// TODO 2 (Bài 5.2 — Định cỡ partition, tính bất biến, đặt tên topic &amp; Prefix ACL):</span>
const PARTITION_NAMING_CONFIG = {
  autoCreateTopicsEnable: true,      <span class="tok-comment">// Production phải đặt false (tránh tự sinh topic 1 partition)</span>
  loanTopicPartitions: 10,           <span class="tok-comment">// 3 broker, peak 2400 msg/s × 1.5 headroom, consumer 350 msg/s -&gt; bội số đẹp của 3?</span>
  allowShrinkPartitions: true,       <span class="tok-comment">// Có cho phép giảm partition 24 -&gt; 12 không?</span>
  compactedScaleStrategy: 'alter-in-place', <span class="tok-comment">// Chọn: 'alter-in-place' | 'migrate-new-v2-topic'</span>
  topicNamingPattern: 'mixed-dot-underscore', <span class="tok-comment">// Chọn: 'mixed-dot-underscore' | 'domain-dot-canonical'</span>
  loanPrefixAcl: 'labflow.loan',     <span class="tok-comment">// Tiền tố ACL cho nhóm đọc luồng loan (chú ý dấu chấm cuối!)</span>
};

<span class="tok-comment">// TODO 3 (Bài 5.3 — Định dạng nhị phân, Schema Registry, tương thích bắc cầu &amp; thứ tự nâng cấp):</span>
const SCHEMA_REGISTRY_CONFIG = {
  wireFormat: 'raw-json',            <span class="tok-comment">// Chọn: 'raw-json' | 'avro-5byte-id'</span>
  autoRegisterSchemasProd: true,     <span class="tok-comment">// Production có nên tự đăng ký schema từ app không?</span>
  subjectNameStrategy: 'TopicNameStrategy', <span class="tok-comment">// Chọn: 'TopicNameStrategy' | 'TopicRecordNameStrategy'</span>
  compatibilityMode: 'BACKWARD',     <span class="tok-comment">// Chọn: 'NONE' | 'BACKWARD' | 'BACKWARD_TRANSITIVE' | 'FULL_TRANSITIVE'</span>
  rollingUpgradeOrder: 'producers-first', <span class="tok-comment">// Chọn: 'producers-first' | 'consumers-first'</span>
  deserializationErrorMode: 'crash-loop', <span class="tok-comment">// Chọn: 'crash-loop' | 'error-handling-dlt'</span>
};

<span class="tok-comment">// TODO 4 (Bài 5.4 — Retention theo segment/dung lượng, Log Compaction, Tombstone &amp; Zombie Record):</span>
const RETENTION_COMPACTION_CONFIG = {
  telemetryRetentionPerPartGiB: 20,  <span class="tok-comment">// Mỗi partition cần giữ tối thiểu 3 GiB (giả định lab đủ 3 ngày telemetry) và 24 × RF=3 × (X + 1 GiB active) &lt;= 500 GiB</span>
  quietTopicSegmentHours: 168,       <span class="tok-comment">// Mặc định 168h (7 ngày) làm tin sống tới segment.ms + retention.ms -&gt; siết &lt;= 24h</span>
  equipmentCleanupPolicy: 'compact,delete', <span class="tok-comment">// Chọn: 'delete' | 'compact' | 'compact,delete'</span>
  tombstonePayload: '{}',            <span class="tok-comment">// Chọn: '{}' | null (bản ghi bia mộ chuẩn Kafka)</span>
  deleteRetentionHours: 12,          <span class="tok-comment">// Phải dài hơn cửa sổ bảo trì consumer cuối tuần (36 giờ)</span>
};

<span class="tok-comment">// ==================== BỘ KIỂM TOÁN TỰ ĐỘNG (KHÔNG SỬA PHẦN DƯỚI) ====================</span>
<span class="tok-comment">// Dán bộ chấm trong khung bên dưới vào đây.</span></code></pre>

<details><summary><strong>Bộ chấm đầy đủ của <code>01-khoi-dau-lab-5.mjs</code> (dán dưới các khối TODO, không sửa)</strong></summary>
<p>Phần này chỉ đo lựa chọn của bạn rồi in PASS hoặc FAIL.</p>
<pre><code class="language-javascript">function hashBucket(key, partitions) {
  let h = 2166136261;
  for (let i = 0; i &lt; key.length; i++) {
    h ^= key.charCodeAt(i);
    h = Math.imul(h, 16777619);
  }
  return (h &gt;&gt;&gt; 0) % partitions;
}

<span class="tok-comment">// Kiểm tra 1: Bài 5.1 — Thiết kế nội dung sự kiện, Key, Headers, Claim-Check &amp; PII</span>
function check1EventDesign(cfg) {
  <span class="tok-comment">// A) Event vs Command: 50 yêu cầu mượn, 5 phiếu bị kho từ chối</span>
  const falseEmails = cfg.topicStyle === 'domain-event' ? 0 : 5;
  const emittedRecords = cfg.topicStyle === 'domain-event' ? 45 : 150;

  <span class="tok-comment">// B) Fat vs Thin trên 150 sự kiện, 4 consumer group, 40% có lag</span>
  const httpCallbacks = cfg.payloadStyle === 'fat-ecst' ? 0 : 600;
  const staleLagReads = cfg.payloadStyle === 'fat-ecst' ? 0 : 60;

  <span class="tok-comment">// C) Key partitioning trên 24 phiếu mượn (3 sự kiện/phiếu = 72 bản ghi), 85% thuộc phòng A301</span>
  const PARTITIONS = 6;
  const counts = Array(PARTITIONS).fill(0);
  const loanParts = new Map();
  let splitLoans = 0;
  for (let i = 1; i &lt;= 24; i++) {
    const loanId = &#96;LOAN-&#36;{8000 + i}&#96;;
    const room = i &lt;= 20 ? 'ROOM-A301' : &#96;ROOM-B20&#36;{i - 20}&#96;;
    const seen = new Set();
    for (let step = 1; step &lt;= 3; step++) {
      const eventId = &#96;&#36;{loanId}-evt-&#36;{step}&#96;;
      const key =
        cfg.partitionKeyField === 'loanId'
          ? loanId
          : cfg.partitionKeyField === 'labRoom'
            ? room
            : eventId;
      const p = hashBucket(key, PARTITIONS);
      counts[p]++;
      seen.add(p);
    }
    loanParts.set(loanId, seen.size);
    if (seen.size &gt; 1) splitLoans++;
  }
  const hotPct = Math.round((Math.max(...counts) / 72) * 100);

  <span class="tok-comment">// D) Header filter trên 1000 sự kiện (chỉ 50 là EquipmentDamaged cần parse)</span>
  const jsonParses = cfg.filterByKafkaHeaders ? 50 : 1000;

  <span class="tok-comment">// E) Claim-Check + PII trên 20 ảnh kiểm tra thiết bị (5 ảnh &gt; 1 MiB khi Base64)</span>
  const MAX_BYTES = 1048576;
  let rejectedTooLarge = 0;
  let totalLogBytes = 0;
  let sha256Verified = 0;
  for (let i = 1; i &lt;= 20; i++) {
    const rawPhotoBytes = i &lt;= 15 ? 300_000 : 900_000;
    const digest = crypto.createHash('sha256').update(&#96;photo-&#36;{i}-&#36;{rawPhotoBytes}&#96;).digest('hex');
    if (cfg.largePhotoMode === 'claim-check-r2') {
      const rec = JSON.stringify({
        eventId: &#96;INSP-&#36;{i}&#96;,
        equipmentId: &#96;EQP-&#36;{200 + i}&#96;,
        studentRef: cfg.stripRawPii ? &#96;usr_hash_&#36;{i}&#96; : &#96;sv&#36;{i}@sv.example&#96;,
        photoRef: { bucket: 'labflow-r2', key: &#96;insp/&#36;{i}.jpg&#96;, sha256: digest },
      });
      const len = Buffer.byteLength(rec);
      if (len &gt; MAX_BYTES) rejectedTooLarge++;
      else {
        totalLogBytes += len;
        sha256Verified++;
      }
    } else {
      const base64Len = Math.ceil((rawPhotoBytes * 4) / 3) + 180;
      if (base64Len &gt; MAX_BYTES) rejectedTooLarge++;
      else totalLogBytes += base64Len;
    }
  }
  const rawPiiLeaks = cfg.stripRawPii ? 0 : 20;

  const pass =
    falseEmails === 0 &amp;&amp;
    httpCallbacks === 0 &amp;&amp;
    staleLagReads === 0 &amp;&amp;
    splitLoans === 0 &amp;&amp;
    hotPct &lt;= 35 &amp;&amp;
    jsonParses === 50 &amp;&amp;
    rejectedTooLarge === 0 &amp;&amp;
    rawPiiLeaks === 0 &amp;&amp;
    sha256Verified === 20;

  return {
    pass,
    detail: &#96;email_sai=&#36;{falseEmails} | rec=&#36;{emittedRecords} | http_gọi_ngược=&#36;{httpCallbacks} | xé_phiếu=&#36;{splitLoans}/24 | nóng=&#36;{hotPct}% | parse=&#36;{jsonParses}/1000 | vượt_1MB=&#36;{rejectedTooLarge}/20 | lộ_PII=&#36;{rawPiiLeaks}/20 | log=&#36;{totalLogBytes}B&#96;,
  };
}

<span class="tok-comment">// Kiểm tra 2: Bài 5.2 — Định cỡ partition, bất biến, quy ước tên &amp; Prefix ACL</span>
function check2PartitionsAndNaming(cfg) {
  <span class="tok-comment">// A) Thông lượng: peak 2400 × 1.5 = 3600 msg/s; consumer = 350 msg/s</span>
  const requiredMin = Math.ceil((2400 * 1.5) / 350);
  const p = cfg.loanTopicPartitions;
  const meetsThroughput = p &gt;= requiredMin &amp;&amp; p &lt;= 36;
  const balancedAcross3Brokers = p % 3 === 0;
  <span class="tok-comment">// Kiểm tra độ lệch khi scale C = 6 consumer</span>
  const minPerC = Math.floor(p / 6);
  const maxPerC = Math.ceil(p / 6);
  const skewAt6 = minPerC === 0 ? 100 : Math.round(((maxPerC - minPerC) / minPerC) * 100);

  <span class="tok-comment">// B) Không giảm partition &amp; không tăng tại chỗ compacted topic</span>
  const shrinkBlocked = cfg.allowShrinkPartitions === false;
  <span class="tok-comment">// Mô phỏng tăng tại chỗ 6 -&gt; 12 trên 200 khoá thiết bị</span>
  let compactedKeyJumps = 0;
  if (cfg.compactedScaleStrategy !== 'migrate-new-v2-topic') {
    for (let i = 1; i &lt;= 200; i++) {
      const k = &#96;EQP-&#36;{String(i).padStart(4, '0')}&#96;;
      if (hashBucket(k, 6) !== hashBucket(k, 12)) compactedKeyJumps++;
    }
  }

  <span class="tok-comment">// C) Linter tên topic &amp; xung đột JMX (. vs _)</span>
  const candidateNames =
    cfg.topicNamingPattern === 'domain-dot-canonical'
      ? [
          'labflow.booking.events',
          'labflow.loan.events',
          'labflow.equipment.state',
          'labflow.telemetry.raw',
          'labflow.notification.dlq',
        ]
      : [
          'labflow.loan_events',
          'labflow_loan.events',
          'LabFlow-Booking',
          '__labflow_internal',
          'labflow.telemetry.raw',
        ];
  const canonicalRe = /^[a-z0-9]+(&#92;.[a-z0-9-]+){2,3}$/;
  const invalidNames = candidateNames.filter((n) =&gt; !canonicalRe.test(n) || n.startsWith('__')).length;
  const jmxNormalized = new Set(candidateNames.map((n) =&gt; n.replace(/&#92;./g, '_')));
  const jmxCollisions = candidateNames.length - jmxNormalized.size;

  <span class="tok-comment">// D) Prefix ACL trên 4 topic</span>
  const allTopics = [
    'labflow.loan.events',
    'labflow.loan.retry-30s',
    'labflow.loan-audit-secret.internal',
    'labflow.loan_legacy.temp',
  ];
  const matched = allTopics.filter((t) =&gt; t.startsWith(cfg.loanPrefixAcl));
  const leakedAclTopics = matched.filter((t) =&gt; !t.startsWith('labflow.loan.')).length;

  const pass =
    cfg.autoCreateTopicsEnable === false &amp;&amp;
    meetsThroughput &amp;&amp;
    balancedAcross3Brokers &amp;&amp;
    skewAt6 === 0 &amp;&amp;
    shrinkBlocked &amp;&amp;
    compactedKeyJumps === 0 &amp;&amp;
    invalidNames === 0 &amp;&amp;
    jmxCollisions === 0 &amp;&amp;
    leakedAclTopics === 0 &amp;&amp;
    matched.length === 2;

  return {
    pass,
    detail: &#96;autoCreate=&#36;{cfg.autoCreateTopicsEnable} | P=&#36;{p} (lệch@6C=&#36;{skewAt6}%) | chặn_giảm=&#36;{shrinkBlocked ? 'OK' : 'SAI'} | nhảy_key_compact=&#36;{compactedKeyJumps}/200 | tên_lỗi=&#36;{invalidNames} | đụng_JMX=&#36;{jmxCollisions} | lọt_ACL=&#36;{leakedAclTopics}&#96;,
  };
}

<span class="tok-comment">// Mã hoá nhị phân Avro thật theo đặc tả Apache Avro (zigzag varint + length-prefixed UTF-8 + union index)</span>
<span class="tok-comment">// kèm 5-byte Confluent Schema Registry wire header (0x00 + 4-byte schemaId) để đo kích thước thật trên bản ghi mẫu.</span>
function encodeAvroZigZagInt(n) {
  let u = ((n &lt;&lt; 1) ^ (n &gt;&gt; 31)) &gt;&gt;&gt; 0;
  const out = [];
  while ((u &amp; ~0x7f) !== 0) {
    out.push((u &amp; 0x7f) | 0x80);
    u &gt;&gt;&gt;= 7;
  }
  out.push(u);
  return Buffer.from(out);
}

function encodeAvroString(s) {
  const utf8 = Buffer.from(s, 'utf8');
  return Buffer.concat([encodeAvroZigZagInt(utf8.length), utf8]);
}

function encodeAvroNullableString(s) {
  if (s === null) return encodeAvroZigZagInt(0); <span class="tok-comment">// nhánh union 0 = null</span>
  return Buffer.concat([encodeAvroZigZagInt(1), encodeAvroString(s)]); <span class="tok-comment">// nhánh union 1 = string</span>
}

function encodeLoanCheckedOutAvroFrame(rec, schemaId = 42) {
  const header = Buffer.alloc(5);
  header[0] = 0x00;
  header.writeUInt32BE(schemaId, 1);
  return Buffer.concat([
    header,
    encodeAvroString(rec.loanId),
    encodeAvroString(rec.equipmentId),
    encodeAvroString(rec.studentRef),
    encodeAvroZigZagInt(rec.priority),
    encodeAvroNullableString(rec.photoClaimRef),
  ]);
}

<span class="tok-comment">// Kiểm tra 3: Bài 5.3 — Wire format, Schema Registry, Transitive compatibility &amp; Rolling upgrade</span>
function check3SchemaRegistry(cfg) {
  <span class="tok-comment">// A) Đo thật trên 1 bản ghi mẫu LoanCheckedOut v2: JSON thô vs Avro nhị phân + khung dây 5 byte</span>
  <span class="tok-comment">//    (Tỉ lệ tiết kiệm thật ngoài production còn phụ thuộc schema và độ dài dữ liệu từng bản ghi)</span>
  const sampleLoanRecord = {
    loanId: 'LOAN-8001',
    equipmentId: 'EQP-0201',
    studentRef: 'usr_a8f21',
    priority: 1,
    photoClaimRef: 'r2://labflow-r2/insp/8001.jpg',
  };
  const jsonBytesPerRec = Buffer.byteLength(JSON.stringify(sampleLoanRecord), 'utf8');
  const avroBytesPerRec = encodeLoanCheckedOutAvroFrame(sampleLoanRecord, 42).length;
  const bytesPerRec = cfg.wireFormat === 'avro-5byte-id' ? avroBytesPerRec : jsonBytesPerRec;
  const wireRatio = Number((jsonBytesPerRec / bytesPerRec).toFixed(2));

  <span class="tok-comment">// B) Subject Name Strategy trên topic đa sự kiện labflow.loan.events (3 loại record)</span>
  const registeredEventTypes = cfg.subjectNameStrategy === 'TopicRecordNameStrategy' ? 3 : 1;

  <span class="tok-comment">// C) Bẫy tương thích 3 phiên bản: v1(priority:int) -&gt; v2(xoá priority) -&gt; v3(priority:string="NORMAL")</span>
  const blocksThreeVersionTrap =
    cfg.compatibilityMode === 'BACKWARD_TRANSITIVE' || cfg.compatibilityMode === 'FULL_TRANSITIVE';

  <span class="tok-comment">// D) Thứ tự nâng cấp cuốn chiếu (30 sự kiện gửi xen kẽ trong lúc rolling upgrade)</span>
  let rollingDecodeErrors = 0;
  if (cfg.compatibilityMode === 'FULL_TRANSITIVE') {
    rollingDecodeErrors = 0;
  } else if (cfg.compatibilityMode === 'BACKWARD' || cfg.compatibilityMode === 'BACKWARD_TRANSITIVE') {
    rollingDecodeErrors = cfg.rollingUpgradeOrder === 'consumers-first' ? 0 : 10;
  } else {
    rollingDecodeErrors = 10;
  }

  <span class="tok-comment">// E) Bản ghi hỏng wire frame (2 bản ghi gửi nhầm JSON thô vào topic Avro)</span>
  const poisonCrashLoops = cfg.deserializationErrorMode === 'error-handling-dlt' ? 0 : 2;

  const pass =
    cfg.wireFormat === 'avro-5byte-id' &amp;&amp;
    cfg.autoRegisterSchemasProd === false &amp;&amp;
    registeredEventTypes === 3 &amp;&amp;
    blocksThreeVersionTrap &amp;&amp;
    rollingDecodeErrors === 0 &amp;&amp;
    poisonCrashLoops === 0;

  return {
    pass,
    detail: &#96;gọn=&#36;{wireRatio}x (&#36;{bytesPerRec}B/rec) | autoReg=&#36;{cfg.autoRegisterSchemasProd} | loại_sự_kiện=&#36;{registeredEventTypes}/3 | chặn_bẫy_3_bản=&#36;{blocksThreeVersionTrap ? 'OK' : 'LỌT'} | lỗi_nâng_cấp=&#36;{rollingDecodeErrors}/30 | crash_loop=&#36;{poisonCrashLoops}&#96;,
  };
}

<span class="tok-comment">// Kiểm tra 4: Bài 5.4 — Retention, Compaction, Tombstone &amp; Zombie Record</span>
function check4RetentionCompaction(cfg) {
  <span class="tok-comment">// A) Trần đĩa cụm cho labflow.telemetry.raw (24 partition, RF=3, active segment 1 GiB, ngân sách 500 GiB)</span>
  const PARTITIONS = 24;
  const RF = 3;
  const ACTIVE_SEG_GIB = 1;
  const clusterCeilingGiB = PARTITIONS * RF * (cfg.telemetryRetentionPerPartGiB + ACTIVE_SEG_GIB);
  const withinDiskBudget = cfg.telemetryRetentionPerPartGiB &gt;= 3 &amp;&amp; clusterCeilingGiB &lt;= 500;

  <span class="tok-comment">// B) Topic ít ghi tuân thủ 3 ngày (72h): tuổi tối đa ~ segment.ms + retention.ms phải &lt;= 96h (4 ngày)</span>
  const maxQuietRecordAgeHours = cfg.quietTopicSegmentHours + 72;
  const quietTopicCompliant = maxQuietRecordAgeHours &lt;= 96;

  <span class="tok-comment">// C) Compacted topic labflow.equipment.state: 5 thiết bị, 2 thiết bị đứng yên 10 ngày</span>
  const lostActiveDevices =
    cfg.equipmentCleanupPolicy === 'compact' ? 0 : cfg.equipmentCleanupPolicy === 'compact,delete' ? 2 : 5;

  <span class="tok-comment">// D) Tombstone cho EQP-003 (thanh lý) &amp; Consumer C tắt bảo trì cuối tuần 36 giờ</span>
  const isRealTombstone = cfg.tombstonePayload === null;
  const deletedRemovedOnFreshConsumer = isRealTombstone ? 1 : 0;
  const zombieRecordsOnConsumerC = !isRealTombstone || cfg.deleteRetentionHours &lt;= 36 ? 1 : 0;

  const pass =
    withinDiskBudget &amp;&amp;
    quietTopicCompliant &amp;&amp;
    lostActiveDevices === 0 &amp;&amp;
    isRealTombstone &amp;&amp;
    deletedRemovedOnFreshConsumer === 1 &amp;&amp;
    zombieRecordsOnConsumerC === 0;

  return {
    pass,
    detail: &#96;trần_đĩa=&#36;{clusterCeilingGiB}GiB (min=3GiB/part, ngân_sách=500GiB) | tuổi_tối_đa=&#36;{maxQuietRecordAgeHours}h | mất_thiết_bị=&#36;{lostActiveDevices}/5 | tombstone_null=&#36;{isRealTombstone ? 'OK' : 'SAI'} | zombie_36h=&#36;{zombieRecordsOnConsumerC}&#96;,
  };
}

console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log('=== Lab 5 (Khởi đầu): Kiểm toán kiến trúc Topic, Sự kiện, Schema &amp; Vòng đời LabFlow (Ticket LF-501) ===&#92;n');

const checks = [
  ['Kiểm tra 1 (Bài 5.1 — Thiết kế sự kiện, Key, Headers &amp; Claim-Check)', check1EventDesign(EVENT_PAYLOAD_CONFIG)],
  ['Kiểm tra 2 (Bài 5.2 — Định cỡ partition, bất biến, tên topic &amp; ACL)', check2PartitionsAndNaming(PARTITION_NAMING_CONFIG)],
  ['Kiểm tra 3 (Bài 5.3 — Wire format, Schema Registry &amp; nâng cấp)', check3SchemaRegistry(SCHEMA_REGISTRY_CONFIG)],
  ['Kiểm tra 4 (Bài 5.4 — Retention, Compaction, Tombstone &amp; Zombie)', check4RetentionCompaction(RETENTION_COMPACTION_CONFIG)],
];

let passed = 0;
for (const [label, res] of checks) {
  if (res.pass) passed++;
  console.log(&#96;[&#36;{res.pass ? 'PASS' : 'FAIL'}] &#36;{label}&#96;);
  console.log(&#96;       &#36;{res.detail}&#96;);
}

const score = (passed * 2).toFixed(1);
console.log(&#96;&#92;nTỔNG KẾT LAB 5: &#36;{passed}/4 kiểm tra ĐẠT (&#36;{score}/8.0 điểm phần mã; cộng 2.0 điểm Mốc 5 = 10.0)&#96;);</code></pre>
</details>

<p>Output chạy thật của lệnh <code>node chay/kafka-5-5-lab/01-khoi-dau-lab-5.mjs</code> trên máy soạn (<code>macOS arm64, Node v26.8.1</code> — máy bạn sẽ cho cùng số đếm tất định):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 5 (Khởi đầu): Kiểm toán kiến trúc Topic, Sự kiện, Schema &amp; Vòng đời LabFlow (Ticket LF-501) ===

[FAIL] Kiểm tra 1 (Bài 5.1 — Thiết kế sự kiện, Key, Headers &amp; Claim-Check)
       email_sai=5 | rec=150 | http_gọi_ngược=600 | xé_phiếu=0/24 | nóng=88% | parse=1000/1000 | vượt_1MB=5/20 | lộ_PII=20/20 | log=6002700B
[FAIL] Kiểm tra 2 (Bài 5.2 — Định cỡ partition, bất biến, tên topic &amp; ACL)
       autoCreate=true | P=10 (lệch@6C=100%) | chặn_giảm=SAI | nhảy_key_compact=101/200 | tên_lỗi=4 | đụng_JMX=1 | lọt_ACL=2
[FAIL] Kiểm tra 3 (Bài 5.3 — Wire format, Schema Registry &amp; nâng cấp)
       gọn=1x (133B/rec) | autoReg=true | loại_sự_kiện=1/3 | chặn_bẫy_3_bản=LỌT | lỗi_nâng_cấp=10/30 | crash_loop=2
[FAIL] Kiểm tra 4 (Bài 5.4 — Retention, Compaction, Tombstone &amp; Zombie)
       trần_đĩa=1512GiB (min=3GiB/part, ngân_sách=500GiB) | tuổi_tối_đa=240h | mất_thiết_bị=2/5 | tombstone_null=SAI | zombie_36h=1

TỔNG KẾT LAB 5: 0/4 kiểm tra ĐẠT (0.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 5 = 10.0)</div>

<p>Hãy soi kỹ hai cái bẫy cực tinh vi nằm ngay trong output lỗi trên: ở Kiểm tra 1, chọn key là <code>labRoom</code> vẫn báo <code>xé_phiếu=0/24</code> khiến người mới tưởng là an toàn — nhưng vì 85% lượt mượn rơi vào Phòng A301 nên <code>88%</code> lưu lượng dồn nghẹt vào đúng một partition nóng! (Ngược lại, nếu đổi sang <code>eventId</code> thì partition hết nóng nhưng gần như mọi phiếu bị xé ra nhiều partition, mất sạch thứ tự theo từng phiếu.) Còn ở Kiểm tra 4, con số <code>telemetryRetentionPerPartGiB: 20</code> nhìn tưởng nhỏ, tới lúc nhân đúng công thức <code>24 partition &times; RF=3 &times; (20 + 1 GiB active segment) = 1.512 GiB</code> mới giật mình thấy vượt gấp 3 lần ngân sách đĩa <code>500 GiB</code> của cả cụm!</p>

<h3>3. Gợi ý theo 3 bậc (tự làm trước, kẹt mới đọc tiếp)</h3>
<p>Hãy sửa trên một bản sao của tệp khởi đầu và tự làm các khối TODO trước. Kẹt ở đâu thì mở từng nấc một, đừng mở cả ba cùng lúc.</p>

<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li><strong>TODO 1:</strong> Topic lệnh ra lệnh cho dịch vụ khác <em>trước khi</em> dịch vụ chủ xác nhận xong — nên khi kho từ chối 5 phiếu, bên thông báo đã lỡ gửi 5 email báo mượn thành công. Payload mỏng ép mọi consumer group đang lag gọi ngược HTTP và đọc nhầm trạng thái tương lai. Key theo phòng tạo hot partition, key theo <code>eventId</code> lại xé thứ tự. Ảnh nhị phân nhét thẳng làm vỡ gom lô (<code>batch.size=16384</code>) và đụng trần ~1 MB của broker.</li>
  <li><strong>TODO 2:</strong> Tải đỉnh <code>2.400 &times; 1,5 = 3.600 msg/s</code> chia cho <code>350 msg/s</code> mỗi consumer cần tối thiểu <code>11</code> partition — làm tròn lên bội số của <code>3</code> broker mà chia hết luôn cho <code>2, 3, 4, 6, 12</code> consumer sẽ cho độ lệch 0%. Kafka cấm giảm partition; còn tăng partition tại chỗ trên topic <code>compact</code> làm một mã thiết bị nằm ở hai partition khác nhau khiến Log Compaction không khử trùng được nữa. Cuối cùng, tiền tố <code>"labflow.loan"</code> thiếu dấu chấm cuối sẽ khớp nhầm sang cả <code>labflow.loan-audit-secret.internal</code>!</li>
  <li><strong>TODO 3:</strong> Mặc định <code>TopicNameStrategy</code> khoá cứng cả topic vào một subject duy nhất (<code>&lt;topic&gt;-value</code>), nên topic đa sự kiện <code>labflow.loan.events</code> bị chặn từ loại sự kiện thứ 2. Mặc định <code>BACKWARD</code> chỉ so bản <code>N</code> với <code>N-1</code>, nên xoá <code>priority: int</code> ở v2 rồi thêm <code>priority: string</code> ở v3 vẫn lọt qua và đánh sập consumer khi đọc lại bản ghi v1! Với <code>BACKWARD*</code>, Consumer mới đọc được cả tin cũ lẫn tin mới, còn Consumer cũ không đọc được tin mới — nên bắt buộc nâng cấp Consumer trước.</li>
  <li><strong>TODO 4:</strong> Với <code>24</code> partition và <code>RF=3</code>, cụm có tới <code>72</code> bản sao partition trên đĩa; mỗi bản sao chiếm tối đa <code>retention.bytes + 1 active segment</code>. Mỗi partition cần giữ <strong>tối thiểu <code>3 GiB</code></strong> (giả định lab đủ chứa 3 ngày dữ liệu telemetry), trong khi <code>72 &times; 6 = 432 GiB &le; 500 GiB</code> còn <code>72 &times; 7 = 504 GiB &gt; 500 GiB</code>. Hãy tự tính khoảng còn lại. Trên topic ít ghi có retention 72h, mặc định <code>segment.ms=168h</code> khiến tin sống tới <code>240h</code>. Trên topic trạng thái, <code>compact,delete</code> xoá mất thiết bị ít đổi trạng thái, <code>"{}"</code> chỉ là chuỗi thường (không phải Tombstone), và <code>delete.retention.ms</code> phải thắng mốc bảo trì 36h.</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — khoá cấu hình cần dùng và bài cần ôn</strong></summary>
<p>Kiểm tra 1 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a>, Kiểm tra 2 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a>, Kiểm tra 3 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a>, Kiểm tra 4 thuộc <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a>. Các trường ứng với cấu hình Kafka 4.x và Schema Registry thật như sau:</p>
<table>
  <thead>
    <tr>
      <th>Trường mô phỏng Lab 5</th>
      <th>Cấu hình thật trên Kafka 4.x / Schema Registry</th>
      <th>Mặc định Kafka 4.x &amp; Luật an toàn LabFlow</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>filterByKafkaHeaders</code></td><td><code>RecordHeaders</code> (<code>eventId</code>, <code>eventType</code>, <code>traceparent</code>)</td><td>Đọc vài chục byte Header trước khi tốn CPU giải mã/parse toàn bộ Value.</td></tr>
    <tr><td><code>largePhotoMode</code></td><td>Claim-Check trên Cloudflare R2/S3 + <code>max.message.bytes</code></td><td>Giữ bản ghi Kafka gọn nhẹ (URL + SHA-256) để <code>batch.size=16384</code> và <code>RF=3</code> chạy mượt.</td></tr>
    <tr><td><code>autoCreateTopicsEnable</code></td><td>Broker <code>auto.create.topics.enable</code></td><td>Mặc định Kafka 4.x: <code>true</code> (kèm <code>num.partitions=1</code>). Production luôn đặt <code>false</code>.</td></tr>
    <tr><td><code>loanTopicPartitions</code></td><td>Topic <code>--partitions</code></td><td><code>max(ceil(3600/350))</code>, rồi làm tròn lên bội số của 3 broker.</td></tr>
    <tr><td><code>autoRegisterSchemasProd</code></td><td>Serializer <code>auto.register.schemas</code></td><td>Mặc định Confluent: <code>true</code>. Production luôn đặt <code>false</code>; chỉ CI/CD được đăng ký schema.</td></tr>
    <tr><td><code>subjectNameStrategy</code></td><td><code>value.subject.name.strategy</code></td><td>Mặc định: <code>TopicNameStrategy</code>. Dùng <code>TopicRecordNameStrategy</code> cho topic đa sự kiện.</td></tr>
    <tr><td><code>compatibilityMode</code></td><td>Chế độ tương thích Schema Registry</td><td>Mặc định: <code>BACKWARD</code> (không bắc cầu). Chọn <code>BACKWARD_TRANSITIVE</code> hoặc <code>FULL_TRANSITIVE</code>.</td></tr>
    <tr><td><code>telemetryRetentionPerPartGiB</code></td><td>Topic <code>retention.bytes</code> (tính theo TỪNG bản sao partition!)</td><td>Mặc định Kafka 4.x: <code>-1</code> (không giới hạn). Luôn tính <code>P &times; RF &times; (retention.bytes + segment.bytes)</code>.</td></tr>
    <tr><td><code>quietTopicSegmentHours</code></td><td>Topic <code>segment.ms</code></td><td>Mặc định Kafka 4.x: <code>604800000</code> ms (7 ngày). Siết còn <code>86400000</code> ms (24h) trên topic ít ghi.</td></tr>
    <tr><td><code>tombstonePayload</code> &amp; <code>deleteRetentionHours</code></td><td><code>value = null</code> + Topic <code>delete.retention.ms</code></td><td>Mặc định <code>delete.retention.ms=86400000</code> ms (24h). Nâng lên <code>172800000</code> ms (48h+) cho bảo trì 36h.</td></tr>
  </tbody>
</table>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Khung dưới đây đúng hình dạng nhưng chưa có quyết định nào. Thay từng <code>undefined</code> bằng giá trị của bạn và giải thích được mỗi giá trị trong một câu. Để nguyên thì các kiểm tra không đạt.</p>
<pre><code class="language-javascript">const EVENT_PAYLOAD_CONFIG = {
  topicStyle: undefined, <span class="tok-comment">// TODO: ai được báo là đã mượn xong, và lúc nào? 'command-per-service' | 'domain-event'</span>
  payloadStyle: undefined, <span class="tok-comment">// TODO: consumer đang lag có phải gọi ngược HTTP không? 'thin-id-only' | 'fat-ecst'</span>
  partitionKeyField: undefined, <span class="tok-comment">// TODO: giữ thứ tự từng phiếu VÀ chia đều tải: 'eventId' | 'labRoom' | 'loanId'</span>
  filterByKafkaHeaders: undefined, <span class="tok-comment">// TODO: có cần đọc 1000 nội dung để dùng 50 không?</span>
  largePhotoMode: undefined, <span class="tok-comment">// TODO: ảnh 1 MB có nên nằm trong log không? 'inline-base64' | 'claim-check-r2'</span>
  stripRawPii: undefined, <span class="tok-comment">// TODO: sau này có xoá được email khỏi log bất biến không?</span>
};
const PARTITION_NAMING_CONFIG = {
  autoCreateTopicsEnable: undefined, <span class="tok-comment">// TODO: gõ sai tên topic thì sinh ra cái gì?</span>
  loanTopicPartitions: undefined, <span class="tok-comment">// TODO: tải đỉnh x dự phòng / một consumer, làm tròn lên bội số của số broker</span>
  allowShrinkPartitions: undefined, <span class="tok-comment">// TODO: Kafka có hỗ trợ việc này không?</span>
  compactedScaleStrategy: undefined, <span class="tok-comment">// TODO: đổi số partition thì khoá cũ ra sao? 'alter-in-place' | 'migrate-new-v2-topic'</span>
  topicNamingPattern: undefined, <span class="tok-comment">// TODO: vì sao . và _ đụng nhau trong metric? 'mixed-dot-underscore' | 'domain-dot-canonical'</span>
  loanPrefixAcl: undefined, <span class="tok-comment">// TODO: những topic nào khác cũng bắt đầu bằng các chữ này?</span>
};
const SCHEMA_REGISTRY_CONFIG = {
  wireFormat: undefined, <span class="tok-comment">// TODO: bên đọc tìm schema bằng cách nào? 'raw-json' | 'avro-5byte-id'</span>
  autoRegisterSchemasProd: undefined, <span class="tok-comment">// TODO: ai nên đăng ký schema: ứng dụng hay CI?</span>
  subjectNameStrategy: undefined, <span class="tok-comment">// TODO: ba loại sự kiện chung một topic: 'TopicNameStrategy' | 'TopicRecordNameStrategy'</span>
  compatibilityMode: undefined, <span class="tok-comment">// TODO: so với một bản cũ hay mọi bản cũ? 'NONE' | 'BACKWARD' | 'BACKWARD_TRANSITIVE' | 'FULL_TRANSITIVE'</span>
  rollingUpgradeOrder: undefined, <span class="tok-comment">// TODO: ai phải hiểu cả hai định dạng trước? 'producers-first' | 'consumers-first'</span>
  deserializationErrorMode: undefined, <span class="tok-comment">// TODO: khởi động lại có sửa được bản ghi hỏng không? 'crash-loop' | 'error-handling-dlt'</span>
};
const RETENTION_COMPACTION_CONFIG = {
  telemetryRetentionPerPartGiB: undefined, <span class="tok-comment">// TODO: ít nhất 3, và 24 x 3 x (X + 1) không vượt 500</span>
  quietTopicSegmentHours: undefined, <span class="tok-comment">// TODO: segment đang mở không bao giờ bị xoá. Nên để nó mở bao lâu?</span>
  equipmentCleanupPolicy: undefined, <span class="tok-comment">// TODO: thiết bị ít đổi có được biến mất không? 'delete' | 'compact' | 'compact,delete'</span>
  tombstonePayload: undefined, <span class="tok-comment">// TODO: giá trị nào nghĩa là đã xoá? '{}' | null</span>
  deleteRetentionHours: undefined, <span class="tok-comment">// TODO: dài hơn thời gian lâu nhất một consumer nghỉ</span>
};</code></pre>
</details>

<h3>4. Rubric chấm điểm Lab 5 (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr>
      <th>Tiêu chí &amp; Bài nguồn</th>
      <th>Điểm tối đa</th>
      <th>Đạt điểm tối đa (Pass)</th>
      <th>Một phần / 0 điểm</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Payload, Key, Headers &amp; Claim-Check</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">5.1</a>)</td>
      <td>2,0</td>
      <td><code>[PASS]</code> Kiểm tra 1: <code>0</code> email sai, <code>0</code> gọi ngược HTTP, <code>0/24</code> xé phiếu, nóng &le; <code>35%</code>, <code>50/1000</code> parse, <code>0/20</code> vượt 1 MB, <code>0/20</code> lộ PII.</td>
      <td>1,0 nếu sửa được sự kiện/key nhưng vẫn nhét ảnh Base64 hoặc lộ PII; 0 nếu giữ topic lệnh hoặc key phòng nóng.</td>
    </tr>
    <tr>
      <td><strong>2. Định cỡ partition, bất biến &amp; đặt tên</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">5.2</a>)</td>
      <td>2,0</td>
      <td><code>[PASS]</code> Kiểm tra 2: <code>autoCreate=false</code>, <code>P=12</code> (lệch <code>0%</code> ở 6 consumer), chặn giảm, <code>0/200</code> nhảy key compact, <code>0</code> lỗi tên/JMX, <code>0</code> lọt ACL.</td>
      <td>1,0 nếu tính đúng partition nhưng còn xung đột JMX hoặc Prefix ACL lỏng; 0 nếu tăng partition tại chỗ cho topic <code>compact</code>.</td>
    </tr>
    <tr>
      <td><strong>3. Schema, Registry &amp; nâng cấp</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">5.3</a>)</td>
      <td>2,0</td>
      <td><code>[PASS]</code> Kiểm tra 3: Avro 5 byte (đo <code>2,02x</code> trên bản ghi mẫu: <code>66 B</code> vs <code>133 B</code> JSON), <code>autoReg=false</code>, <code>3/3</code> loại sự kiện, chặn bẫy 3 bản, <code>0/30</code> lỗi nâng cấp, <code>0</code> crash loop.</td>
      <td>1,0 nếu bật Avro/strategy nhưng giữ <code>BACKWARD</code> không bắc cầu hoặc sai thứ tự deploy; 0 nếu giữ JSON thô + <code>autoReg=true</code>.</td>
    </tr>
    <tr>
      <td><strong>4. Retention, Compaction &amp; Tombstone</strong> (<a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">5.4</a>)</td>
      <td>2,0</td>
      <td><code>[PASS]</code> Kiểm tra 4: giữ <code>&ge; 3 GiB/part</code> và trần đĩa &le; <code>500 GiB</code>, tuổi topic ít ghi &le; <code>96h</code>, <code>0/5</code> mất thiết bị, Tombstone <code>null</code>, <code>0</code> Zombie Record sau bảo trì 36h.</td>
      <td>1,0 nếu đúng ngân sách đĩa nhưng còn <code>compact,delete</code> hoặc tombstone giả <code>"{}"</code>; 0 nếu tràn ngân sách đĩa và còn Zombie Record.</td>
    </tr>
    <tr>
      <td><strong>5. Mốc dự án 5</strong> (Dự án xuyên suốt)</td>
      <td>2,0</td>
      <td>Tệp danh mục GitOps YAML + tệp schema Avro/Protobuf + bộ kiểm định CI báo <code>0</code> vi phạm + <code>docs/milestone-5-event-catalog.md</code> &amp; bằng chứng gắn tag <code>milestone-5</code>.</td>
      <td>1,0 nếu chạy được script nhưng thiếu tệp schema hoặc phép tính trần đĩa; 0 nếu chưa áp vào đề tài dự án bạn đã đăng ký.</td>
    </tr>
  </tbody>
</table>

<h3>5. 🛠 Mốc dự án 5 — Danh mục sự kiện, quy ước topic và schema có phiên bản cho LabFlow</h3>
<p>Ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-8-bat-dau-tai-day">Bài 0.8</a>, chúng ta đã lên lịch cho <strong>Mốc dự án 5</strong> ngay tại đây: <em>xây danh mục sự kiện, quy ước đặt tên topic và schema có phiên bản</em> — kế thừa trực tiếp kho mã <code>milestone-4</code> từ <a href="/courses/kafka/learn?lessonSlug=kafka-4-5-lab">Lab 4.5</a> và chốt cứng toàn bộ hợp đồng dữ liệu để hai dịch vụ Spring Boot và Node.js bám theo trong <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Chương 6</a>.</p>

<p><strong>Mốc dự án 5 nghĩa là gì với từng đề tài dự án xuyên suốt (từ Bài 0.8):</strong></p>
<table>
  <thead>
    <tr>
      <th>Đề tài dự án cuối khoá (Bài 0.8)</th>
      <th>Danh sách Topic chuẩn &amp; Topic trạng thái Compact</th>
      <th>Quyết định Schema, Claim-Check &amp; Vòng đời lưu trữ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. LabFlow hướng sự kiện (mặc định)</strong></td>
      <td><code>labflow.booking.events</code> (6P), <code>labflow.loan.events</code> (12P), <code>labflow.equipment.state</code> (6P, <code>compact</code>), <code>labflow.telemetry.raw</code> (24P), <code>labflow.notification.dlq</code> (3P)</td>
      <td>Avro + <code>TopicRecordNameStrategy</code> + <code>BACKWARD_TRANSITIVE</code>; Claim-Check R2 cho ảnh kiểm tra; <code>delete.retention.ms=48h</code> cho topic trạng thái; tổng dự toán đĩa cụm <code>600,3 GiB</code> (gồm <code>~10,8 GiB</code> ước lượng cho topic <code>compact</code>).</td>
    </tr>
    <tr>
      <td><strong>2. FlashSaleShop (Thương mại điện tử)</strong></td>
      <td><code>shop.order.events</code> (12P), <code>shop.payment.events</code> (6P), <code>shop.product.state</code> (6P, <code>compact</code>), <code>shop.clickstream.raw</code> (24P), <code>shop.fulfillment.dlq</code> (3P)</td>
      <td>Danh mục sản phẩm trên topic <code>compact</code> thuần kèm Tombstone <code>null</code> khi ngừng bán; Claim-Check R2 cho ảnh sản phẩm; Prefix ACL <code>shop.order.</code> có dấu chấm cuối.</td>
    </tr>
    <tr>
      <td><strong>3. RidePulse (Đặt xe mini)</strong></td>
      <td><code>ride.trip.events</code> (12P), <code>ride.fare.events</code> (6P), <code>ride.driver.state</code> (12P, <code>compact</code>), <code>ride.gps.raw</code> (24P, lưu 24h), <code>ride.payout.dlq</code> (3P)</td>
      <td>Protobuf cho luồng toạ độ GPS mật độ cao; siết chặt <code>retention.bytes</code> trên <code>ride.gps.raw</code>; loại bỏ SĐT/tên hành khách thô khỏi nhật ký sự kiện.</td>
    </tr>
    <tr>
      <td><strong>4. MiniBank Ledger (Ví &amp; sổ cái kiểm toán)</strong></td>
      <td><code>bank.transfer.events</code> (12P), <code>bank.account.state</code> (6P, <code>compact</code>), <code>bank.fraud.events</code> (6P), <code>bank.audit.dlq</code> (3P, 30 ngày)</td>
      <td>Ép cứng <code>FULL_TRANSITIVE</code>; tắt <code>auto.register.schemas=false</code>; mã hoá/ẩn danh số CCCD và email; siết <code>segment.ms=24h</code> trên luồng tuân thủ.</td>
    </tr>
    <tr>
      <td><strong>5. CampusPulse (Mở rộng bảng tin <code>cuongthai.com</code>)</strong></td>
      <td><code>campus.post.events</code> (6P), <code>campus.moderation.events</code> (6P), <code>campus.user-profile.state</code> (6P, <code>compact</code>), <code>campus.analytics.raw</code> (12P), <code>campus.email.dlq</code> (3P)</td>
      <td>Claim-Check R2 cho ảnh/video bài viết; Tombstone <code>null</code> khi xoá tài khoản kèm ghi chú crypto-shredding; kiểm tiến hoá Avro v1 &rarr; v2 trong CI.</td>
    </tr>
    <tr>
      <td><strong>6. Đề tài tự chọn</strong></td>
      <td>Ít nhất 4–5 topic chuẩn <code>&lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;</code> gồm tối thiểu 1 topic trạng thái <code>compact</code> thuần và 1 topic <code>.dlq</code></td>
      <td>Đủ công thức định cỡ partition, chiến lược Schema Registry &amp; chế độ bắc cầu, ranh giới Claim-Check/PII và bảng tính trần đĩa <code>P &times; RF &times; (retention + active)</code>.</td>
    </tr>
  </tbody>
</table>

<p><strong>Bản vẽ kiến trúc hoàn chỉnh 5 Topic của LabFlow (cụm production 3 broker, <code>RF=3</code>, <code>min.insync.replicas=2</code>, <code>auto.create.topics.enable=false</code>):</strong></p>
<table>
  <thead>
    <tr>
      <th>Tên Topic</th>
      <th>Key</th>
      <th>P</th>
      <th>Schema &amp; Chiến lược</th>
      <th>Chính sách dọn &amp; Vòng đời</th>
      <th>Trần đĩa / Ước lượng cụm (<code>P&times;3&times;(ret+seg)</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr><td><code>labflow.booking.events</code></td><td><code>bookingId</code></td><td><strong>6</strong></td><td>Avro · <code>TopicRecordName</code> · <code>BACKWARD_TRANSITIVE</code></td><td><code>delete</code> · 7 ngày · <code>1 GiB/part</code> + <code>1 GiB</code> seg</td><td><code>36,0 GiB</code></td></tr>
    <tr><td><code>labflow.loan.events</code></td><td><code>loanId</code></td><td><strong>12</strong></td><td>Avro · <code>TopicRecordName</code> · <code>BACKWARD_TRANSITIVE</code></td><td><code>delete</code> · 7 ngày · <code>2 GiB/part</code> + <code>1 GiB</code> seg</td><td><code>108,0 GiB</code></td></tr>
    <tr><td><code>labflow.equipment.state</code></td><td><code>equipmentId</code></td><td><strong>6</strong></td><td>Avro · <code>TopicName</code> · <code>FULL_TRANSITIVE</code></td><td><code>compact</code> · <code>segment.bytes=100 MiB</code> · <code>delete.retention.ms=48h</code></td><td><code>~10,8 GiB</code> (ước lượng: giả định &le; <code>0,5 GiB</code> dữ liệu sống/partition + <code>0,1 GiB</code> seg — không phải trần cứng)</td></tr>
    <tr><td><code>labflow.telemetry.raw</code></td><td><code>deviceId</code></td><td><strong>24</strong></td><td>Protobuf · <code>TopicName</code> · <code>BACKWARD_TRANSITIVE</code></td><td><code>delete</code> · 3 ngày · <code>5 GiB/part</code> + <code>1 GiB</code> seg</td><td><code>432,0 GiB</code></td></tr>
    <tr><td><code>labflow.notification.dlq</code></td><td><code>originalKey</code></td><td><strong>3</strong></td><td>Raw bytes + error headers</td><td><code>delete</code> · 30 ngày · <code>1 GiB/part</code> + <code>0,5 GiB</code> seg</td><td><code>13,5 GiB</code></td></tr>
  </tbody>
</table>
<p><strong>Tổng cộng trên 5 topic LabFlow:</strong> <code>51</code> partition (đúng <code>17</code> leader mỗi broker) và tổng dự toán đĩa cụm là <code>600,3 GiB</code> (~<code>200,1 GiB/broker</code>) — nằm gọn trong ngân sách <code>650 GiB</code>. Cần phân biệt rõ: topic <code>compact</code> thuần (<code>labflow.equipment.state</code>) <strong>không</strong> bị <code>retention.bytes</code> giới hạn; dung lượng thật phụ thuộc số khoá sống, kích thước giá trị và tiến độ Log Cleaner nên con số <code>~10,8 GiB</code> là <em>ước lượng</em> (giả định &le; <code>0,5 GiB</code> dữ liệu sống/partition + <code>0,1 GiB</code> active segment), không phải trần cứng; tổng <code>600,3 GiB</code> gồm <code>589,5 GiB</code> trần cứng của 4 topic <code>delete</code> cộng thêm phần ước lượng <code>10,8 GiB</code> này.</p>
<p><em>Lưu ý phạm vi về DLQ bổ sung cho Chương 6:</em> khung Spring Boot ở phần tự kiểm có thêm topic <code>labflow.equipment.dlq</code> (6 partition, <code>1 GiB/part</code> + <code>0,5 GiB</code> seg = trần cứng <code>27,0 GiB</code>) làm DLQ bổ sung cho <code>EquipmentStateConsumer</code> của Chương 6. Topic này <strong>chưa</strong> được tính vào danh mục 5 topic, <code>51</code> partition hay tổng <code>600,3 GiB</code> ở trên (cũng như đối tượng <code>CATALOG</code> của Mốc 5); khi đưa vào dùng thật, bạn phải thêm nó vào <code>catalog/topics.yaml</code> và <code>CATALOG</code> trước rồi tính lại ngân sách cụm (<code>57</code> partition, tổng <code>627,3 GiB</code>).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Danh mục GitOps &amp; Schema</span><span class="lz-v"><code>catalog/topics.yaml</code> (cấu hình khai báo topic, chủ sở hữu, Prefix ACL, ngân sách đĩa) + <code>schemas/com.labflow.LoanCheckedOut.avsc</code> (v1 &amp; v2) và <code>schemas/equipment_state.proto</code> (hoặc <code>.avsc</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">2. Bộ kiểm định CI chạy thật</span><span class="lz-v"><code>catalog/validate-catalog.mjs</code> (viết tiếp từ khung bên dưới) — chứng minh <code>MODE=safe</code> báo <code>0</code> vi phạm còn <code>MODE=unsafe</code> bắt trọn <code>21</code> vi phạm và chặn merge Pull Request.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Đặc tả danh mục sự kiện</span><span class="lz-v"><code>docs/milestone-5-event-catalog.md</code> — bảng topic, phép tính định cỡ theo thông lượng, danh sách Header bắt buộc (<code>eventId</code>, <code>eventType</code>, <code>traceparent</code>), quy định PII/Claim-Check, thứ tự nâng cấp cuốn chiếu và SLA Tombstone.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Bằng chứng &amp; Tag Git</span><span class="lz-v"><code>docs/milestone-5-proof.txt</code> — output thật của Lab 5 (<code>4/4 PASS</code>), bộ kiểm định Mốc 5 (<code>MODE=safe</code>, <code>MODE=unsafe</code> và bài thử siết đĩa/bảo trì), kèm kết quả tạo topic bằng CLI trên Docker Kafka 4.4.0 cục bộ, gắn tag <code>milestone-5</code>.</span></div>
</div>

<p><strong>Yêu cầu cho <code>catalog/validate-catalog.mjs</code>.</strong> CI chạy script này ở mỗi Pull Request. Nó đọc danh mục, in từng luật bị phạm và từ chối merge.</p>
<ul>
  <li>Với danh mục của bạn, script in <code>Vi phạm phát hiện: 0</code>, <code>51</code> partition và <code>600.3 GiB</code>.</li>
  <li>Với Pull Request hỏng, script tìm đủ <code>21</code> vi phạm trong một lần chạy.</li>
  <li>Script so schema mới nhất với mọi phiên bản cũ, không chỉ bản liền trước.</li>
  <li>Với <code>MAINTENANCE_HOURS=72 CLUSTER_DISK_BUDGET_GIB=550</code>, script báo đúng hai vi phạm.</li>
  <li>Thêm mã thoát khác 0 khi có vi phạm để CI dừng thật.</li>
</ul>
<details><summary><strong>Gợi ý nấc 1/3 — hướng nghĩ</strong></summary>
<ul>
  <li>Viết mỗi luật của chương thành một câu chỉ có đúng hoặc sai với một topic. Mỗi câu thành một lệnh <code>if</code>.</li>
  <li>Luật nào chỉ cần nhìn một topic, luật nào cần cả danh mục?</li>
  <li>Một trường đi từ <code>int</code>, bị xoá, rồi quay lại là <code>string</code>. Phải so hai phiên bản nào mới thấy lỗi?</li>
</ul>
</details>

<details><summary><strong>Gợi ý nấc 2/3 — API cần dùng và bài cần ôn</strong></summary>
<p>Bạn cần biểu thức chính quy cho tên, một <code>Map</code> cho tên metric sau khi đổi <code>.</code> thành <code>_</code>, <code>endsWith</code>, <code>Buffer.byteLength</code> và <code>Object.entries</code>. Ôn <a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Bài 5.1</a> về header và dữ liệu cá nhân, <a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Bài 5.2</a> về tên và partition, <a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Bài 5.3</a> về tương thích, <a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Bài 5.4</a> về đĩa và tombstone.</p>
</details>

<details><summary><strong>Gợi ý nấc 3/3 — khung mã có TODO</strong></summary>
<p>Pull Request hỏng và phần in báo cáo đã có sẵn. Script dừng ở lỗi <code>TODO</code> cho tới khi bạn viết danh mục và các kiểm tra. Viết xong thì xoá dòng <code>throw</code>.</p>
<pre><code class="language-javascript"><span class="tok-comment">// catalog/validate-catalog.mjs — khung</span>
const SAFE = (process.env.MODE ?? 'safe') !== 'unsafe';
const CLUSTER_DISK_BUDGET_GIB = Number(process.env.CLUSTER_DISK_BUDGET_GIB ?? 650);
const MAINTENANCE_HOURS = Number(process.env.MAINTENANCE_HOURS ?? 36);
const BROKERS = 3;

<span class="tok-comment">// Một Pull Request hỏng, dùng để thử các kiểm tra của bạn.</span>
const BAD_PR = {
  topics: [
    { name: 'labflow.booking.events', key: 'bookingId', partitions: 6, rf: 3, minIsr: 2, policy: 'delete', retentionDays: 7, retentionPerPartGiB: 1, segmentGiB: 1, aclPrefix: 'labflow.booking' },
    { name: 'labflow.loan_events', key: 'labRoom', partitions: 10, rf: 3, minIsr: 1, policy: 'delete', retentionDays: 7, retentionPerPartGiB: 2, segmentGiB: 1, aclPrefix: 'labflow.loan' },
    { name: 'labflow_loan.events', key: 'equipmentId', partitions: 6, rf: 3, minIsr: 2, policy: 'compact,delete', retentionDays: 7, retentionPerPartGiB: 0.5, segmentGiB: 1, deleteRetentionHours: 12, aclPrefix: 'labflow.equipment' },
    { name: 'labflow.telemetry.raw', key: 'deviceId', partitions: 24, rf: 3, minIsr: 2, policy: 'delete', retentionDays: 3, retentionPerPartGiB: 12, segmentGiB: 1, aclPrefix: 'labflow.telemetry' },
    { name: 'labflow.notification.dlq', key: 'originalKey', partitions: 3, rf: 3, minIsr: 2, policy: 'delete', retentionDays: 30, retentionPerPartGiB: 1, segmentGiB: 0.5, aclPrefix: 'labflow.notification' },
  ],
  schemaPolicy: {
    format: 'RAW_JSON',
    autoRegisterSchemas: true,
    subjectStrategy: 'TopicNameStrategy',
    compatibility: 'BACKWARD',
    loanEventVersions: [
      { version: 1, fields: { loanId: 'string', equipmentId: 'string', priority: 'int' } },
      { version: 2, fields: { loanId: 'string', equipmentId: 'string' } },
      { version: 3, fields: { loanId: 'string', equipmentId: 'string', priority: 'string="NORMAL"' } },
    ],
  },
  sampleEnvelope: {
    headers: {},
    payload: { loanId: 'LOAN-9001', studentEmail: 'an@sv.example', photoBase64: 'A'.repeat(1_200_000) },
  },
  tombstoneValue: '{}',
};

const MY_CATALOG = {
  topics: [
    { name: 'labflow.booking.events', key: 'bookingId', partitions: 6, rf: 3, minIsr: 2, policy: 'delete', retentionDays: 7, retentionPerPartGiB: 1, segmentGiB: 1, aclPrefix: 'labflow.booking.' },
    <span class="tok-comment">// TODO 1: thêm bốn topic còn lại theo bảng kiến trúc</span>
    <span class="tok-comment">// topic compact dùng estimatedLivePerPartGiB và deleteRetentionHours thay cho retentionPerPartGiB</span>
  ],
  schemaPolicy: {
    format: 'AVRO',
    autoRegisterSchemas: undefined, <span class="tok-comment">// TODO 2</span>
    subjectStrategy: undefined,     <span class="tok-comment">// TODO 2</span>
    compatibility: undefined,       <span class="tok-comment">// TODO 2</span>
    loanEventVersions: [
      { version: 1, fields: { loanId: 'string', equipmentId: 'string', priority: 'int' } },
      <span class="tok-comment">// TODO 3: phiên bản 2 thêm photoClaimRef mà không làm hỏng bên đọc phiên bản 1</span>
    ],
  },
  sampleEnvelope: {
    headers: {}, <span class="tok-comment">// TODO 4: ba header bắt buộc</span>
    payload: {}, <span class="tok-comment">// TODO 4: không email thô, không nhét ảnh</span>
  },
  tombstoneValue: undefined, <span class="tok-comment">// TODO 4</span>
};

const CATALOG = SAFE ? MY_CATALOG : BAD_PR;
const violations = [];
let totalPartitions = 0;
let totalClusterDiskGiB = 0;
let compactEstimatedDiskGiB = 0;

for (const t of CATALOG.topics) {
  totalPartitions += t.partitions;
  <span class="tok-comment">// TODO 5: mỗi luật bị phạm thì push một dòng</span>
  <span class="tok-comment">//   TEN_TOPIC, DUNG_JMX, PARTITION_LECH, DO_BEN_YEU, ACL_LONG</span>
  <span class="tok-comment">// TODO 6: cộng dung lượng đĩa của topic: partition x rf x (dữ liệu + một segment đang mở)</span>
}
<span class="tok-comment">// TODO 7: TRAN_DIA khi tổng vượt CLUSTER_DISK_BUDGET_GIB</span>
<span class="tok-comment">// TODO 8: THIEU_HEADER, PAYLOAD_QUA_LON, LO_PII</span>
<span class="tok-comment">// TODO 9: AUTO_REGISTER, SUBJECT_STRATEGY, TUONG_THICH, và VO_SCHEMA_BAC_CAU (so bản mới nhất với MỌI bản cũ)</span>
<span class="tok-comment">// TODO 10: CHINH_SACH_STATE, TOMBSTONE_GIA, ZOMBIE_RECORD (so với MAINTENANCE_HOURS)</span>
throw new Error('TODO 1-10: validate-catalog');

const sp = CATALOG.schemaPolicy;
console.log('[MÔ PHỎNG — không phải Kafka thật]');
console.log(&#96;=== Mốc dự án 5 (MODE=&#36;{SAFE ? 'safe' : 'unsafe'} | ngân_sách_đĩa=&#36;{CLUSTER_DISK_BUDGET_GIB}GiB | bảo_trì=&#36;{MAINTENANCE_HOURS}h) ===&#96;);
console.log(&#96;Danh mục LabFlow: &#36;{CATALOG.topics.length} topic | tổng_partition=&#36;{totalPartitions} | tổng_đĩa_cụm=&#36;{totalClusterDiskGiB} GiB (gồm &#36;{compactEstimatedDiskGiB} GiB ước lượng compact | ~&#36;{(totalClusterDiskGiB / BROKERS).toFixed(1)} GiB/broker)&#96;);
console.log(&#96;Schema Registry: format=&#36;{sp.format} | strategy=&#36;{sp.subjectStrategy} | compatibility=&#36;{sp.compatibility} | autoReg=&#36;{sp.autoRegisterSchemas}&#96;);

if (violations.length === 0) {
  console.log('Vi phạm phát hiện: 0');
  console.log('KẾT LUẬN: ĐẠT CHUẨN MỐC 5 (danh mục 5 topic sạch chuẩn, schema bắc cầu an toàn, trần đĩa và vòng đời tombstone hợp lệ)');
} else {
  console.log(&#96;Vi phạm phát hiện: &#36;{violations.length}&#96;);
  for (const v of violations) console.log(&#96;  - [VI_PHAM] &#36;{v}&#96;);
  console.log('KẾT LUẬN: VI PHẠM HỢP ĐỒNG CHƯƠNG 5 (CI chặn merge Pull Request)');
}</code></pre>
</details>

<p>Chạy ba trường hợp:</p>
<pre><code class="language-bash">node catalog/validate-catalog.mjs
MODE=unsafe node catalog/validate-catalog.mjs
MAINTENANCE_HOURS=72 CLUSTER_DISK_BUDGET_GIB=550 node catalog/validate-catalog.mjs</code></pre>

<p><strong>Kết quả tham khảo, danh mục của bạn</strong> (lấy từ một lần chạy thật trước đó):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 5 (MODE=safe | ngân_sách_đĩa=650GiB | bảo_trì=36h) ===
Danh mục LabFlow: 5 topic | tổng_partition=51 | tổng_đĩa_cụm=600.3 GiB (gồm 10.8 GiB ước lượng compact | ~200.1 GiB/broker)
Schema Registry: format=AVRO | strategy=TopicRecordNameStrategy | compatibility=BACKWARD_TRANSITIVE | autoReg=false
Vi phạm phát hiện: 0
KẾT LUẬN: ĐẠT CHUẨN MỐC 5 (danh mục 5 topic sạch chuẩn, schema bắc cầu an toàn, trần đĩa và vòng đời tombstone hợp lệ)</div>

<p><strong>Kết quả tham khảo, <code>MODE=unsafe</code></strong> (21 vi phạm, ở đây lược bớt vài dòng):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Mốc dự án 5 (MODE=unsafe | ngân_sách_đĩa=650GiB | bảo_trì=36h) ===
Danh mục LabFlow: 5 topic | tổng_partition=49 | tổng_đĩa_cụm=1102.5 GiB (gồm 0 GiB ước lượng compact | ~367.5 GiB/broker)
Schema Registry: format=RAW_JSON | strategy=TopicNameStrategy | compatibility=BACKWARD | autoReg=true
Vi phạm phát hiện: 21
  - [VI_PHAM] ACL_LONG: "labflow.booking.events" dùng tiền tố "labflow.booking" thiếu dấu chấm cuối
  - [VI_PHAM] TEN_TOPIC: "labflow.loan_events" vi phạm chuẩn &lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;
  - [VI_PHAM] PARTITION_LECH: "labflow.loan_events" có P=10 không chia hết cho 3 broker
  - [VI_PHAM] DO_BEN_YEU: "labflow.loan_events" có RF=3, min.insync.replicas=1 (&lt; 2)
  - [VI_PHAM] ACL_LONG: "labflow.loan_events" dùng tiền tố "labflow.loan" thiếu dấu chấm cuối
  - [VI_PHAM] TEN_TOPIC: "labflow_loan.events" vi phạm chuẩn &lt;domain&gt;.&lt;entity&gt;.&lt;category&gt;
  - [VI_PHAM] DUNG_JMX: "labflow_loan.events" xung đột metric JMX "labflow_loan_events" với "labflow.loan_events"
…
  - [VI_PHAM] TRAN_DIA: tổng dung lượng cụm 1102.5 GiB (gồm 0 GiB ước lượng compact) vượt ngân sách 650 GiB
  - [VI_PHAM] THIEU_HEADER: thiếu eventId / eventType / traceparent trong Kafka Headers
  - [VI_PHAM] PAYLOAD_QUA_LON: kích thước 1200073 B &gt; 1 MiB (chưa dùng Claim-Check)
  - [VI_PHAM] LO_PII: phát hiện email thô trong payload sự kiện bất biến
  - [VI_PHAM] AUTO_REGISTER: auto.register.schemas=true bị cấm trên production
  - [VI_PHAM] SUBJECT_STRATEGY: "TopicNameStrategy" chặn nhiều loại sự kiện trên labflow.loan.events
  - [VI_PHAM] TUONG_THICH: "BACKWARD" không kiểm bắc cầu toàn lịch sử (dễ lọt bẫy 3 phiên bản)
  - [VI_PHAM] VO_SCHEMA_BAC_CAU: trường "priority" đổi kiểu từ v1(int) sang v3(string="NORMAL")
  - [VI_PHAM] CHINH_SACH_STATE: topic trạng thái dùng "compact,delete" sẽ xoá mất thiết bị đứng yên lâu ngày
  - [VI_PHAM] TOMBSTONE_GIA: dùng "{}" thay vì null -&gt; thiết bị đã xoá sống mãi
  - [VI_PHAM] ZOMBIE_RECORD: delete.retention.ms=12h &lt;= bảo trì consumer 36h
KẾT LUẬN: VI PHẠM HỢP ĐỒNG CHƯƠNG 5 (CI chặn merge Pull Request)</div>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Quên segment đang mở khi cộng đĩa. Đĩa thật lớn hơn con số <code>retention.bytes</code>.</li>
  <li>Coi dung lượng của topic compact là trần cứng. Đó chỉ là ước lượng.</li>
  <li>Sửa <code>topics.yaml</code> mà quên đối tượng script đang đọc. Kết quả không đổi và bạn tin nhầm tệp.</li>
  <li>Chỉ so schema mới với bản liền trước.</li>
</ul>

<p><strong>Tệp danh mục và schema cho kho mã của bạn.</strong> Điền <code>catalog/topics.yaml</code> theo bảng kiến trúc và viết <code>schemas/com.labflow.LoanCheckedOut.avsc</code>. Phiên bản 2 cần năm trường: <code>loanId</code>, <code>equipmentId</code>, <code>studentRef</code>, <code>priority</code> (kiểu số) và <code>photoClaimRef</code> (được để trống, để bản ghi cũ vẫn đọc được). Đạt khi lệnh Schema Registry bên dưới trả <code>{"is_compatible":true}</code>. Khung ở trên đọc đối tượng nằm trong script. Nếu muốn chỉ có một nguồn sự thật, hãy đọc tệp bằng <code>fs.readFileSync</code>.</p>
<details><summary><strong>Khung topics.yaml và schema Avro</strong></summary>
<p>Thay từng <code>null</code>. Trong schema, thêm ba trường còn thiếu và nghĩ xem trường nào cần giá trị mặc định.</p>
<pre><code class="language-yaml"><span class="tok-comment"># catalog/topics.yaml — khung, 2/5 topic. Thêm ba topic còn lại theo bảng kiến trúc.</span>
cluster:
  brokers: 3
  auto_create_topics_enable: false
  disk_budget_gib: 650

topics:
  - name: labflow.loan.events
    owner: team-labflow-core
    key: loanId
    partitions: 12
    replication_factor: 3
    acl_prefix: "labflow.loan."
    schema:
      format: AVRO
      subject_strategy: null           <span class="tok-comment"># TODO: nhiều loại sự kiện chung topic này</span>
      compatibility: null              <span class="tok-comment"># TODO: một bản cũ hay mọi bản cũ?</span>
      auto_register_schemas: null      <span class="tok-comment"># TODO</span>
    config:
      min.insync.replicas: 2
      cleanup.policy: delete
      retention.ms: null               <span class="tok-comment"># TODO: 7 ngày tính bằng ms</span>
      retention.bytes: null            <span class="tok-comment"># TODO: tính trên mỗi bản sao partition</span>
      segment.bytes: null              <span class="tok-comment"># TODO</span>

  - name: labflow.equipment.state
    owner: team-labflow-inventory
    key: equipmentId
    partitions: 6
    replication_factor: 3
    acl_prefix: "labflow.equipment."
    schema:
      format: AVRO
      subject_strategy: TopicNameStrategy
      compatibility: FULL_TRANSITIVE
      auto_register_schemas: null      <span class="tok-comment"># TODO</span>
    config:
      min.insync.replicas: 2
      cleanup.policy: null             <span class="tok-comment"># TODO: thiết bị ít đổi có được biến mất không?</span>
      segment.bytes: null              <span class="tok-comment"># TODO</span>
      segment.ms: null                 <span class="tok-comment"># TODO</span>
      min.cleanable.dirty.ratio: 0.5
      delete.retention.ms: null        <span class="tok-comment"># TODO: dài hơn 36 giờ bảo trì</span></code></pre>

<pre><code class="language-json">{
  "type": "record",
  "name": "LoanCheckedOut",
  "namespace": "com.labflow",
  "fields": [
    { "name": "loanId", "type": "string" },
    { "name": "equipmentId", "type": "string" }
  ]
}</code></pre>
</details>

<p><strong>Lệnh CLI Apache Kafka 4.4.0 &amp; REST API Schema Registry thật</strong> để tạo topic và chạy chốt kiểm tương thích trên máy bạn (không chạy trong bài — cần Docker Kafka <code>apache/kafka:4.4.0</code> + Schema Registry ở máy bạn; chạy trực tiếp để thấy các dòng <code>Created topic ...</code>, <code>Dynamic configs for topic ...</code> và <code>{"is_compatible":true}</code>):</p>

<pre><code class="language-bash"><span class="tok-comment"># 1) Tạo topic trạng thái compacted (trên cụm Docker 1 node ở Bài 0.2, dùng --replication-factor 1)</span>
docker exec -it kafka /opt/kafka/bin/kafka-topics.sh &#92;
  --bootstrap-server localhost:9092 --create &#92;
  --topic labflow.equipment.state --partitions 6 --replication-factor 1 &#92;
  --config cleanup.policy=compact &#92;
  --config segment.bytes=104857600 &#92;
  --config segment.ms=86400000 &#92;
  --config delete.retention.ms=172800000

<span class="tok-comment"># 2) Kiểm tra cấu hình động ở cấp topic mà không đụng mặc định toàn broker</span>
docker exec -it kafka /opt/kafka/bin/kafka-configs.sh &#92;
  --bootstrap-server localhost:9092 --describe &#92;
  --entity-type topics --entity-name labflow.equipment.state

<span class="tok-comment"># 3) Cửa kiểm Schema Registry trong CI: bật BACKWARD_TRANSITIVE và kiểm với MỌI phiên bản lịch sử</span>
curl -s -X PUT http://127.0.0.1:8081/config/labflow.loan.events-com.labflow.LoanCheckedOut &#92;
  -H "Content-Type: application/vnd.schemaregistry.v1+json" &#92;
  -d '{"compatibility":"BACKWARD_TRANSITIVE"}'

jq -Rs '{schemaType:"AVRO", schema:.}' schemas/com.labflow.LoanCheckedOut.avsc &gt; payload-v2.json
curl -s -X POST http://127.0.0.1:8081/compatibility/subjects/labflow.loan.events-com.labflow.LoanCheckedOut/versions &#92;
  -H "Content-Type: application/vnd.schemaregistry.v1+json" &#92;
  -d @payload-v2.json</code></pre>
<p>Chú ý chúng ta gọi <code>POST /compatibility/subjects/{subject}/versions</code> (số nhiều, không thêm <code>/latest</code>) để Schema Registry đối chiếu bản mới với <em>toàn bộ</em> các phiên bản lịch sử khi đã bật <code>BACKWARD_TRANSITIVE</code> — bịt kín bẫy tái sử dụng tên trường qua 3 phiên bản ở Bài 5.3.</p>

<div class="callout ok">
  <p><strong>🎯 Đạt khi (Mốc dự án 5) &amp; Nộp bài:</strong></p>
  <ul>
    <li><code>01-khoi-dau-lab-5.mjs</code> in <code>4/4 kiểm tra ĐẠT</code> sau khi bạn sửa 4 khối <code>TODO</code> (không sửa bộ kiểm toán).</li>
    <li>Bộ kiểm định Mốc 5 in <code>Vi phạm phát hiện: 0</code> (<code>ĐẠT CHUẨN MỐC 5</code>) trên danh mục đề tài của bạn và chặn được PR lỗi khi chạy <code>MODE=unsafe</code>.</li>
    <li>Kho mã có đủ <code>catalog/topics.yaml</code>, tệp schema có phiên bản <code>schemas/*.avsc</code> (hoặc <code>.proto</code>), <code>docs/milestone-5-event-catalog.md</code> và <code>docs/milestone-5-proof.txt</code>, gắn tag Git <code>milestone-5</code>.</li>
  </ul>
  <p>Dán link repo kèm tag <code>milestone-5</code> vào ô nộp bài bên dưới sau khi kiểm đủ các mục trên.</p>
</div>

<h3>6. Bẫy thực chiến, sự cố thật và góc nhìn kẻ xấu</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tin vào giá trị mặc định của Kafka &amp; Schema Registry (<code>auto.create.topics.enable=true</code>, <code>auto.register.schemas=true</code>, <code>BACKWARD</code> không bắc cầu, <code>TopicNameStrategy</code>) trên production.</strong> Những mặc định đó được chọn để người mới chạy thử trong 5 phút, không phải cho cụm nhiều đội dùng chung. Một lỗi gõ nhầm tên topic trong code sẽ tự đẻ ra topic 1 partition; một PR chưa duyệt sẽ tự đăng ký schema mới đánh sập hàng loạt consumer; và <code>BACKWARD</code> không bắc cầu âm thầm cho phép dùng lại tên trường cũ với kiểu mới sau khi một phiên bản trung gian xoá nó đi, làm nổ tung mọi lượt đọc lại nhật ký 7 ngày hay topic <code>compact</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hiểu nhầm <code>retention.bytes</code> là giới hạn của cả topic, hoặc gắn <code>compact,delete</code> và gửi <code>"{}"</code> trên topic trạng thái.</strong> Trong Kafka, <code>retention.bytes</code> tính trên <em>từng bản sao partition</em> và còn cộng thêm Active Segment (tập đang ghi dở) — nên "5 GiB" trên 24 partition với <code>RF=3</code> có thể phình tới <code>432 GiB</code> trên cả cụm. Trong khi đó, gắn thêm <code>delete</code> vào topic trạng thái <code>labflow.equipment.state</code> sẽ âm thầm xoá sạch những thiết bị đang dùng bình thường nhưng 7 ngày không đổi trạng thái, còn gửi <code>"{}"</code> thay vì <code>value = null</code> KHÔNG phải là Tombstone — thiết bị đã thanh lý sẽ sống mãi trong bảng trạng thái.</p></div>

<p><strong>Bốn tình huống "nếu… thì sao" để rèn phản xạ Chương 5:</strong></p>
<ul>
  <li><strong>Nếu học kỳ tới trường mua gấp 10 lần thiết bị và nhóm muốn nhân đôi <code>labflow.equipment.state</code> từ 6 lên 12 partition thì sao?</strong> Tuyệt đối không chạy <code>kafka-topics.sh --alter --partitions 12</code> tại chỗ trên topic <code>compact</code> — xấp xỉ một nửa số khoá sẽ đổi partition theo <code>murmur2(key) % N</code>, tạo ra hai bản ghi sống song song cho cùng một <code>equipmentId</code> khiến Log Compaction không khử trùng được nữa. Cách đúng là tạo topic mới <code>labflow.equipment.state.v2</code> với <code>12</code> partition, chép/ghi song song dữ liệu trạng thái sang v2, chuyển consumer sang v2 với <code>auto.offset.reset=earliest</code> rồi mới đóng v1.</li>
  <li><strong>Nếu một consumer group nghỉ bảo trì lễ dài 60 giờ trong khi <code>delete.retention.ms=48h</code> trên <code>labflow.equipment.state</code> thì sao?</strong> Các Tombstone đã được nén trước lúc consumer tắt có thể đã bị dọn vĩnh viễn khỏi vùng Clean Tail trước khi consumer bật lại — khiến thiết bị đã thanh lý vẫn sống ma (Zombie Record) trong cache/DB cục bộ của nó. Cách xử lý là xoá bảng trạng thái cục bộ đó và dựng lại từ <code>offset = 0</code> (đồng thời nâng <code>delete.retention.ms</code> cao hơn hẳn mốc sự cố dài nhất, ví dụ 7 ngày).</li>
  <li><strong>Nếu một topic ít ghi đặt <code>retention.ms=3 ngày</code> (72h) nhưng giữ mặc định <code>segment.ms=7 ngày</code> (168h), và kiểm toán bảo mật kiểm tra xem dữ liệu 5 ngày trước đã bị xoá chưa thì sao?</strong> <code>retention.bytes</code> không xoá Active Segment; theo thời gian, Active Segment chỉ bị roll (cuộn sang segment mới) và xoá khi ngay cả bản ghi mới nhất trong nó đã quá <code>retention.ms</code>. Do đó, một topic ít ghi nhưng vẫn có ghi rải rác sẽ liên tục kéo dài <code>maxTimestamp</code> của Active Segment cho tới khi cuộn ở mốc <code>segment.ms</code>, khiến bản ghi cũ có thể tồn tại tới khoảng <code>segment.ms + retention.ms</code> (~10 ngày!). Hãy hạ <code>segment.ms</code> xuống <code>24h</code> (hoặc <code>12h</code>) và tuyệt đối không nhét PII thô vào nhật ký bất biến (bạn sẽ học kỹ nghĩa vụ pháp lý về xoá dữ liệu cá nhân ở <a href="/courses/privacy-data-law">Privacy &amp; Data Protection Law</a>).</li>
  <li><strong>Nếu một dịch vụ bị lỗi bắn 100 bản ghi JSON thuần lên một topic đang dùng Avro thì sao?</strong> Nếu không có lớp giải mã phòng thủ, consumer mặc định của Spring Kafka sẽ thử giải mã đi giải mã lại đúng offset hỏng đó trong vòng lặp sập vô tận, chặn đứng cả partition. Cần bọc deserializer trong <code>ErrorHandlingDeserializer</code> đi kèm <code>DefaultErrorHandler</code> + <code>DeadLetterPublishingRecoverer</code> (dùng <code>StringSerializer</code> cho key và <code>ByteArraySerializer</code> cho mảng byte value hỏng, hoặc <code>DelegatingByTypeSerializer</code> nếu cả key hỏng lẫn lỗi listener cùng đẩy về DLT — sẽ thực hành đầy đủ ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-2-spring-loi">Bài 6.2</a>).</li>
</ul>

<p><strong>Bằng chứng kỹ thuật thực tế (nguồn chính thống):</strong></p>
<ul>
  <li><strong>Blog kỹ thuật Cloudflare (19/07/2022):</strong> Trong bài <em>"Using Apache Kafka to process 1 trillion inter-service messages"</em>, Cloudflare công bố vận hành Kafka trên production từ năm 2014 với 14 cụm riêng (~330 node, nhiều trung tâm dữ liệu), xử lý hơn một nghìn tỉ tin nhắn giữa các dịch vụ trong tám năm. Đáng chú ý, cụm "Messagebus" của họ ép chặt quy ước <strong>một kiểu thông điệp Protobuf cho mỗi topic</strong> — minh chứng thực tế rằng kỷ luật schema và hợp đồng topic rõ ràng là xương sống ở quy mô nghìn tỉ tin nhắn.</li>
  <li><strong>Blog kỹ thuật Cloudflare (24/01/2023):</strong> Trong bài <em>"Intelligent, automatic restarts for unhealthy Kafka consumers"</em>, Cloudflare mô tả việc chuyển kiểm tra sống (liveness) trên Kubernetes từ kiểm kết nối broker sang kiểm tiến triển committed offset để tự khởi động lại consumer bị kẹt. <em>Suy luận của bài:</em> đặt vào Chương 5, nếu consumer kẹt âm thầm do lỗi giải mã schema hoặc dừng lâu hơn <code>delete.retention.ms</code> / <code>retention.ms</code>, cơ chế phát hiện tiến độ kết hợp cô lập DLT giúp chặn cả mất tin lẫn Zombie Record.</li>
</ul>

<div class="note-ct">
  <p><strong>Bài học thật từ chính <code>cuongthai.com</code>:</strong> Ba sự cố thật từng xảy ra trên <code>cuongthai.com</code> phản chiếu y hệt các bẫy quản trị của Chương 5:</p>
  <ul>
    <li><strong>Schema đi sau code mới (03/07/2026):</strong> Hai quy trình deploy tự chạy khi push lên <code>main</code> đua nhau khiến feed trả lỗi 500 vì schema CSDL đi sau ảnh container mới — đúng bản chất của việc nâng cấp Kafka Producer trước Consumer dưới chế độ <code>BACKWARD</code>!</li>
    <li><strong>Cạn đĩa &amp; ảnh dựng xanh nhưng chạy lỗi (18/08/2026):</strong> Một lần deploy chết giữa chừng vì <code>no space left on device</code> (đĩa VPS tụt còn 1,8 GB khi build Next.js; ở một câu chuyện vận hành riêng trên cùng VPS, cache build Docker từng phình 7,6 GB ngay trên đĩa chứa PostgreSQL), và cũng ngày đó một ảnh dựng nhầm Dockerfile (Alpine/musl vs engine Prisma glibc) build xanh nhưng làm API chết 502 khoảng bảy phút. Cả hai chứng minh vì sao phép tính trần đĩa (<code>P &times; RF &times; (retention + segment)</code>) và bộ kiểm định CI phải chạy chặn <em>trước</em> khi đụng vào production.</li>
    <li><strong>Môi trường dev/test tràn sang production:</strong> Chạy test với khoá Cloudflare R2 thật đã để lại tệp rác trên bucket production và bắn email thật tới địa chỉ giả. Tuyệt đối không dùng chung topic, không gian Schema Registry hay bucket Claim-Check R2 giữa dev và prod!</li>
  </ul>
</div>

<div class="callout danger">
  <p><strong>Góc kẻ xấu (hai kịch bản giả định — không gán cho công ty có tên):</strong></p>
  <ul>
    <li><strong>Kịch bản giả định 1 — Đầu độc Schema không xác thực &amp; Gom PII trên nhật ký bất biến:</strong> Nếu Schema Registry mở không xác thực và ứng dụng vẫn để <code>auto.register.schemas=true</code>, một dịch vụ staging bị chiếm quyền có thể đăng ký schema phá vỡ hoặc làm bẩn subject. Đồng thời, nếu email, SĐT hay số CCCD sinh viên nằm thô trong payload sự kiện lưu 7 ngày hoặc topic <code>compact</code>, bất kỳ tài khoản nội bộ hay consumer phân tích nào bị lộ quyền đọc đều gom trọn dữ liệu cá nhân suốt cửa sổ lưu trữ. <em>Cách phòng:</em> bật xác thực Schema Registry + đặt <code>auto.register.schemas=false</code>, chỉ cho CI đăng ký schema, thay PII bằng mã tham chiếu ẩn danh (hoặc crypto-shredding — huỷ khoá mã hoá), và siết ACL theo tiền tố có dấu chấm cuối (<a href="/courses/kafka/learn?lessonSlug=kafka-9-2-bao-mat">Bài 9.2</a>).</li>
    <li><strong>Kịch bản giả định 2 — Rải rác Topic làm cạn tài nguyên (Topic Spraying) &amp; Giả mạo Tombstone:</strong> Trên cụm bật <code>auto.create.topics.enable=true</code> và cấp quyền ghi quá rộng, một client lỗi hoặc kẻ tấn công có thể xả hàng nghìn tên topic ngẫu nhiên làm phình metadata KRaft và cạn bộ mô tả tệp, hoặc bắn hàng loạt Tombstone giả (<code>value = null</code>) vào topic trạng thái để xoá sạch thiết bị hợp lệ khỏi mọi bảng trạng thái phía sau. <em>Cách phòng:</em> đặt <code>auto.create.topics.enable=false</code>, chỉ cấp quyền <code>WRITE</code> vào topic trạng thái <code>compact</code> cho duy nhất dịch vụ chủ kho thiết bị, và đặt trần <code>retention.bytes</code> cho mọi topic.</li>
  </ul>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Quản trị Topic bằng mã (GitOps) + Linter trong CI:</strong> Kỹ sư không bao giờ bấm tay tạo topic trên giao diện UI của production. Mọi topic khai báo trong kho Git YAML/Terraform (bạn sẽ học bài bản ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>) và đi qua bộ kiểm định CI giống hệt <code>catalog/validate-catalog.mjs</code> để chặn tên sai chuẩn, xung đột JMX, số partition lệch broker, thiếu chủ sở hữu và vượt ngân sách đĩa.</li>
  <li><strong>Chốt kiểm Schema Registry trong CI:</strong> Mọi Pull Request sửa <code>.avsc</code> / <code>.proto</code> đều chạy lệnh <code>POST /compatibility/subjects/{subject}/versions</code> vào Schema Registry trước khi merge. Ứng dụng production luôn bật <code>auto.register.schemas=false</code> để mã chạy thật không bao giờ tự ý sửa hợp đồng.</li>
  <li><strong>Cổng danh mục sự kiện nội bộ (Event Catalog):</strong> Mỗi topic ghi rõ đội sở hữu, kênh trực sự cố, trường key, subject Avro/Protobuf, SLA lưu trữ/nén và mức phân loại PII để các đội dữ liệu phía sau (xem thêm khoá <a href="/courses/data-engineering">Data Engineering</a>) đọc hiểu ngay mà không phải đoán mò.</li>
  <li><strong>Giám sát ngân sách đĩa &amp; luồng Log Cleaner:</strong> Đội SRE đối chiếu dung lượng đĩa từng broker với tổng <code>P &times; RF &times; (retention.bytes + segment.bytes)</code> và đặt cảnh báo ngay khi luồng Log Cleaner chết (<code>DeadThreadCount &gt; 0</code> — sẽ học ở <a href="/courses/kafka/learn?lessonSlug=kafka-9-1-giam-sat">Bài 9.1</a>) để topic <code>compact</code> không âm thầm phình cho tới khi hết sạch ổ cứng.</li>
  <li><strong>Runbook Expand-Contract &amp; Di trú <code>.v2</code>:</strong> Khi buộc phải thay đổi phá vỡ schema hoặc tăng partition cho topic <code>compact</code>, đội kỹ thuật chạy đúng quy trình Expand-Contract hai bước (hoặc di trú sang topic <code>.v2</code>) thay vì sửa nóng trực tiếp trên topic đang chạy.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Sự kiện kiểm tra thiết bị LabFlow cần kèm ảnh chụp 3 MB. Có nên nâng trần kích thước tin nhắn của Kafka lên 5 MB rồi nhét ảnh dạng Base64 vào JSON không?"</strong><br>
    <em>Câu trả lời mẫu:</em> "Không nên. Mã hoá Base64 làm ảnh 3 MB phình lên ~4 MB, phá vỡ gom lô của producer (<code>batch.size=16384</code>), nhân ba lưu lượng mạng và đĩa khi <code>RF=3</code> (12 MB mỗi sự kiện), đồng thời làm consumer ngốn RAM và kéo dài thời gian xử lý mỗi vòng poll. Thay vào đó, ta dùng mẫu Claim-Check: đẩy ảnh lên Object Storage (Cloudflare R2 / S3), tính mã băm SHA-256, rồi chỉ gửi một bản ghi Kafka nhẹ ~400 byte chứa đường dẫn tệp và mã băm."<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Nếu sự kiện đã vào Kafka nhưng ai đó lỡ xoá mất tệp ảnh trên R2 thì sao?" &rarr; Đặt chính sách vòng đời và luật dọn tệp mồ côi trên Object Storage (<a href="/courses/object-storage/learn?lessonSlug=os-3-3-signed">Object Storage 3.3</a>) giữ lâu hơn hẳn thời gian lưu của Kafka.<br>
    <em>Lỗi hay gặp:</em> Chỉ trả lời "tăng <code>message.max.bytes</code> trên broker là xong" (quên <code>max.request.size</code>, <code>replica.fetch.max.bytes</code>, <code>max.partition.fetch.bytes</code> và hệ luỵ vỡ batching).</li>

  <li><strong>[Junior — ~1 năm] "Topic hiện có 12 partition nhưng lưu lượng giảm, ta giảm xuống 6 được không? Và nếu topic <code>compact</code> <code>equipment.state</code> tăng tải, ta nhân đôi 6 lên 12 tại chỗ có an toàn không?"</strong><br>
    <em>Câu trả lời mẫu:</em> "Cả hai đều không. Kafka cấm hoàn toàn việc giảm số partition vì offset và <code>__consumer_offsets</code> gắn chặt theo từng số thứ tự partition. Còn việc nhân đôi 6 &rarr; 12 tại chỗ tuy Kafka cho chạy lệnh, nhưng theo <code>murmur2(key) % N</code> vẫn có khoảng 50% khoá nhảy sang partition mới. Trên topic <code>compact</code>, điều đó làm cùng một <code>equipmentId</code> tồn tại ở hai partition khác nhau khiến Log Compaction không thể khử trùng bản cũ. Cách an toàn là di trú sang topic <code>.v2</code> mới có đúng 12 partition."<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao nhân đôi <code>6 &rarr; 12</code> vẫn có ~50% khoá nhảy chỗ?" &rarr; Vì <code>h % 12</code> chỉ bằng <code>h % 6</code> khi phần nguyên <code>Math.floor(h / 6)</code> là số chẵn; khi lẻ, khoá nhảy sang <code>oldPartition + 6</code>.<br>
    <em>Lỗi hay gặp:</em> Lầm tưởng "nhân đôi partition thì khoá giữ nguyên chỗ" hoặc nghĩ số partition tăng giảm tự do như số pod Kubernetes.</li>

  <li><strong>[Mid-level — 1–2 năm] "Đội bạn bật Schema Registry với mặc định <code>BACKWARD</code> và <code>TopicNameStrategy</code>. Còn hai lỗi production nào vẫn có thể cắn bạn?"</strong><br>
    <em>Câu trả lời mẫu:</em> "Thứ nhất, <code>TopicNameStrategy</code> gắn cả topic với một subject duy nhất (<code>&lt;topic&gt;-value</code>), nên topic đa sự kiện như <code>labflow.loan.events</code> không chứa sạch sẽ nhiều loại sự kiện (<code>LoanCheckedOut</code>, <code>LoanReturned</code>) trừ khi đổi sang <code>TopicRecordNameStrategy</code>. Thứ hai, <code>BACKWARD</code> mặc định không bắc cầu — chỉ kiểm v3 với v2: nếu v1 có <code>priority: int</code>, v2 xoá đi và v3 thêm lại <code>priority: string</code>, <code>BACKWARD</code> vẫn cho đậu nhưng consumer đọc lại bản ghi v1 từ 7 ngày trước sẽ nổ lỗi! Cần nâng lên <code>BACKWARD_TRANSITIVE</code> (hoặc <code>FULL_TRANSITIVE</code>) và kiểm CI qua <code>/compatibility/subjects/{subject}/versions</code>."<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "Dưới <code>BACKWARD_TRANSITIVE</code>, phải nâng cấp bên nào trước — Producer hay Consumer?" &rarr; Luôn nâng cấp <strong>Consumer trước</strong>, vì Consumer mới đọc được cả schema cũ lẫn mới, còn Consumer cũ sẽ lỗi nếu Producer mới phát v2 sớm.<br>
    <em>Lỗi hay gặp:</em> Tưởng mặc định <code>BACKWARD</code> kiểm hết toàn bộ lịch sử topic, hoặc deploy Producer trước dưới <code>BACKWARD</code>.</li>

  <li><strong>[Senior — 3+ năm] "Một kỹ sư đặt <code>retention.bytes=5 GiB</code> trên topic 24 partition (<code>RF=3</code>) vì tưởng cả topic tốn tối đa 5 GiB, và đặt <code>cleanup.policy=compact,delete</code> kèm <code>delete.retention.ms=24h</code> trên topic bảng trạng thái. Hãy chỉ ra mọi lỗi production chực chờ xảy ra."</strong><br>
    <em>Câu trả lời mẫu:</em> "Có ba lỗi lớn. Một là <code>retention.bytes</code> áp cho <em>từng bản sao partition</em> và chưa tính Active Segment (mặc định <code>segment.bytes=1 GiB</code>), nên trần đĩa thật của cụm là <code>24 &times; 3 &times; (5 + 1) = 432 GiB</code> (~<code>144 GiB/broker</code>) — gấp 86 lần con số 5 GiB, rất dễ làm cạn ổ đĩa broker. Hai là <code>compact,delete</code> trên topic bảng trạng thái sẽ xoá các segment đóng quá hạn <code>retention.ms</code> kể cả khi chúng giữ trạng thái mới nhất của những thực thể ít thay đổi — làm bốc hơi dữ liệu đang hoạt động; phải dùng <code>compact</code> thuần. Ba là nếu một consumer nghỉ 36 giờ cuối tuần trong khi <code>delete.retention.ms=24h</code>, các Tombstone (<code>value = null</code>) có thể đã bị dọn sạch trước khi nó bật lại, sinh ra Zombie Record trong kho cục bộ; cần nâng <code>delete.retention.ms</code> cao hơn hẳn SLA downtime tối đa (ví dụ 48h–7 ngày) và dựng lại từ offset 0 nếu đã lỡ dính."<br>
    <em>Câu hỏi đào sâu "vì sao":</em> "2 giờ sáng đĩa broker chạm 90%, bạn giải phóng đĩa thế nào cho an toàn?" &rarr; Không bao giờ tự tay <code>rm</code> tệp <code>.log</code>; dùng <code>kafka-configs.sh --alter</code> hạ động <code>retention.ms</code> hoặc <code>retention.bytes</code> trên các topic lưu lượng lớn không tối quan trọng để broker tự xoá sạch các segment cũ nhất.<br>
    <em>Lỗi hay gặp:</em> Khuyên xoá tay tệp <code>.log</code> trong thư mục dữ liệu broker hoặc gửi <code>"{}"</code> làm Tombstone.</li>
</ol>

<h3>✅ Tự kiểm: yêu cầu, tiêu chí đạt và lỗi hay gặp</h3>
<p>LabFlow là dự án của chính bạn, nên bài này chỉ đưa yêu cầu, con số tham khảo và gợi ý, không đưa lời giải hoàn chỉnh. Bằng chứng bạn làm được là một lần chạy trên máy bạn đạt đủ các tiêu chí bên dưới.</p>

<h4>Yêu cầu và tiêu chí đạt</h4>
<table>
  <thead><tr><th>Kiểm tra</th><th>Yêu cầu</th><th>Đạt khi báo cáo in</th></tr></thead>
  <tbody>
    <tr><td>Kiểm tra 1</td><td>Không email sai, không gọi ngược HTTP, đúng thứ tự từng phiếu, tải chia đều, bản ghi nhỏ, không lộ dữ liệu cá nhân</td><td>email sai <code>0</code>, gọi ngược <code>0</code>, xé phiếu <code>0/24</code>, nóng tối đa <code>35%</code>, parse <code>50/1000</code>, lộ <code>0</code></td></tr>
    <tr><td>Kiểm tra 2</td><td>Đủ partition, chia đều, không giảm partition, tên sạch, ACL chỉ khớp topic loan</td><td>lệch <code>0%</code>, nhảy key <code>0/200</code>, tên lỗi <code>0</code>, lọt ACL <code>0</code></td></tr>
    <tr><td>Kiểm tra 3</td><td>Bản ghi nhị phân gọn, ba loại sự kiện chung một topic, chặn bẫy ba phiên bản, nâng cấp an toàn</td><td>loại sự kiện <code>3/3</code>, bẫy <code>OK</code>, lỗi <code>0/30</code>, crash loop <code>0</code></td></tr>
    <tr><td>Kiểm tra 4</td><td>Đĩa trong ngân sách, tin cũ bị xoá đúng hạn, không mất thiết bị, không có zombie</td><td>tối đa <code>500GiB</code>, tối đa <code>96h</code>, mất <code>0/5</code>, <code>zombie_36h=0</code></td></tr>
  </tbody>
</table>

<p>Chạy bản bạn đã sửa:</p>
<pre><code class="language-bash">node chay/kafka-5-5-lab/01-khoi-dau-lab-5.mjs</code></pre>

<p><strong>Kết quả tham khảo</strong> (lấy từ một lần chạy thật trước đó, Node.js, macOS arm64; dùng để so, số của bạn có thể khác ở chỗ có ghi chú):</p>
<div class="out">[MÔ PHỎNG — không phải Kafka thật]
=== Lab 5 (Khởi đầu): Kiểm toán kiến trúc Topic, Sự kiện, Schema &amp; Vòng đời LabFlow (Ticket LF-501) ===

[PASS] Kiểm tra 1 (Bài 5.1 — Thiết kế sự kiện, Key, Headers &amp; Claim-Check)
       email_sai=0 | rec=45 | http_gọi_ngược=0 | xé_phiếu=0/24 | nóng=21% | parse=50/1000 | vượt_1MB=0/20 | lộ_PII=0/20 | log=4033B
[PASS] Kiểm tra 2 (Bài 5.2 — Định cỡ partition, bất biến, tên topic &amp; ACL)
       autoCreate=false | P=12 (lệch@6C=0%) | chặn_giảm=OK | nhảy_key_compact=0/200 | tên_lỗi=0 | đụng_JMX=0 | lọt_ACL=0
[PASS] Kiểm tra 3 (Bài 5.3 — Wire format, Schema Registry &amp; nâng cấp)
       gọn=2.02x (66B/rec) | autoReg=false | loại_sự_kiện=3/3 | chặn_bẫy_3_bản=OK | lỗi_nâng_cấp=0/30 | crash_loop=0
[PASS] Kiểm tra 4 (Bài 5.4 — Retention, Compaction, Tombstone &amp; Zombie)
       trần_đĩa=432GiB (min=3GiB/part, ngân_sách=500GiB) | tuổi_tối_đa=96h | mất_thiết_bị=0/5 | tombstone_null=OK | zombie_36h=0

TỔNG KẾT LAB 5: 4/4 kiểm tra ĐẠT (8.0/8.0 điểm phần mã; cộng 2.0 điểm Mốc 5 = 10.0)</div>
<p>Số đĩa và tuổi tối đa ở Kiểm tra 4 phụ thuộc giá trị bạn chọn. Giá trị khác vẫn đạt nếu nằm trong giới hạn.</p>

<details><summary><strong>Khung client: producer Node.js và consumer Spring, có TODO</strong></summary>
<p>Các khung này cần cụm Kafka ở máy bạn và gói client đã cài, nên không chạy khi soạn bài. Mỗi <code>TODO</code> là một quyết định bạn đã đưa ra ở phần mô phỏng.</p>
<p>Consumer giữ bảng trạng thái trong RAM, mỗi partition một map. Khởi động lại thì phải dựng lại bảng, còn sau rebalance thì phải quên các partition đã mất. Nếu mọi instance cần cả bảng, hãy dùng PostgreSQL hoặc <code>GlobalKTable</code>. <code>labflow.equipment.dlq</code> là topic thêm: đưa nó vào danh mục và cộng <code>27,0 GiB</code> trước khi dùng. Bạn sẽ nối phần này ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a>.</p>
<pre><code class="language-typescript"><span class="tok-comment">// Node.js / TypeScript (KafkaJS + Confluent Schema Registry) — Producer theo hợp đồng Chương 5 LabFlow</span>
import { Kafka } from 'kafkajs';
import { SchemaRegistry } from '@kafkajs/confluent-schema-registry';

const kafka = new Kafka({ clientId: 'labflow-catalog-publisher', brokers: ['127.0.0.1:9092'] });
const producer = kafka.producer({ idempotent: undefined /* TODO */ });
const registry = new SchemaRegistry({ host: 'http://127.0.0.1:8081' });

let loanCheckedOutSchemaId: number;

export async function startPublisher() {
  <span class="tok-comment">// TODO 1: kết nối một lần, rồi tra ID schema do CI đã đăng ký. Chiến lược đặt tên cho ra subject nào?</span>
  throw new Error('TODO 1');
}

export async function publishLoanCheckedOut(
  loanId: string,
  equipmentId: string,
  studentRef: string,
  photoClaimRef: string | null,
  traceparent: string
) {
  <span class="tok-comment">// TODO 2: mã hoá giá trị; ảnh chỉ là tham chiếu</span>
  <span class="tok-comment">// TODO 3: gửi với key đúng, acks đúng và ba header bắt buộc</span>
  throw new Error('TODO 2-3');
}

export async function decommissionEquipment(equipmentId: string) {
  <span class="tok-comment">// TODO 4: báo cho topic compact biết thiết bị này không còn</span>
  throw new Error('TODO 4');
}

export async function stopPublisher() {
  <span class="tok-comment">// TODO 5</span>
  throw new Error('TODO 5');
}</code></pre>

<pre><code class="language-java"><span class="tok-comment">// Java / Spring for Apache Kafka — Topic trạng thái Compact + DLQ bổ sung có trần đĩa + Listener tách trạng thái theo partition</span>
@Configuration
public class LabFlowCatalogConfig {

  @Bean
  public NewTopic equipmentStateTopic() {
    <span class="tok-comment">// TODO 1: 6 partition, RF=3, compact. Giá trị segment và delete.retention nào hợp với 36 giờ bảo trì?</span>
    throw new UnsupportedOperationException("TODO");
  }

  @Bean
  public NewTopic equipmentDlqTopic() {
    <span class="tok-comment">// TODO 2: tạo trước vì auto-create đã tắt. Đặt giới hạn dung lượng</span>
    throw new UnsupportedOperationException("TODO");
  }

  @Bean
  public DefaultErrorHandler kafkaErrorHandler(KafkaTemplate&lt;String, byte[]&gt; dltTemplate) {
    <span class="tok-comment">// TODO 3: DeadLetterPublishingRecoverer với đích rõ ràng, kèm back-off</span>
    throw new UnsupportedOperationException("TODO");
  }
}

@Component
public class EquipmentStateConsumer implements ConsumerSeekAware {
  <span class="tok-comment">// Bản đồ tách theo partition: CHỈ giữ các partition đang được gán cho CHÍNH instance này.</span>
  <span class="tok-comment">// Nếu chạy nhiều instance cần nhìn đủ toàn bộ thiết bị, hãy lưu bảng vào DB bền (PostgreSQL/Redis).</span>
  private final Map&lt;Integer, Map&lt;String, Object&gt;&gt; stateTable = new ConcurrentHashMap&lt;&gt;();

  @Override
  public void onPartitionsAssigned(
      Map&lt;TopicPartition, Long&gt; assignments, ConsumerSeekCallback callback) {
    <span class="tok-comment">// TODO 4: map nằm trong RAM. Phải đọc lại từ đâu để dựng lại?</span>
    throw new UnsupportedOperationException("TODO");
  }

  @Override
  public void onPartitionsRevoked(Collection&lt;TopicPartition&gt; partitions) {
    <span class="tok-comment">// TODO 5: bỏ phần instance này không còn giữ</span>
    throw new UnsupportedOperationException("TODO");
  }

  @KafkaListener(topics = "labflow.equipment.state", groupId = "cg.labflow-ui.equipment-state")
  public void onStateChange(
      @Header(KafkaHeaders.RECEIVED_PARTITION) int partition,
      @Header(KafkaHeaders.RECEIVED_KEY) String equipmentId,
      @Payload(required = false) Object avroRecord) {
    <span class="tok-comment">// TODO 6: null nghĩa là đã xoá, còn lại là ghi đè theo khoá</span>
    throw new UnsupportedOperationException("TODO");
  }
}</code></pre>
</details>

<h4>Lỗi hay gặp</h4>
<ul>
  <li>Chọn phòng làm key vì thấy không phiếu nào bị xé. Hãy nhìn thêm số partition nóng.</li>
  <li>Tưởng <code>retention.bytes</code> là trần của cả topic. Nó áp cho từng bản sao partition.</li>
  <li>Viết tiền tố ACL thiếu dấu chấm cuối. Topic khác có cùng các chữ đầu cũng đọc được.</li>
  <li>Gửi <code>"{}"</code> để xoá một khoá. Chỉ giá trị <code>null</code> mới xoá được.</li>
  <li>Nâng cấp producer trước khi dùng <code>BACKWARD</code>. Consumer cũ không đọc được bản ghi mới.</li>
</ul>

<h3>🚀 Thử thách thêm</h3>
<ol>
  <li><strong>So sánh trực tiếp cả 3 chiến lược Key ở Kiểm tra 1:</strong> Trong bản của bạn đã đạt đủ, tạm đổi <code>partitionKeyField</code> sang <code>'eventId'</code> rồi chạy lại. Quan sát chỉ số <code>nóng</code> hạ xuống nhưng <code>xé_phiếu</code> tăng vọt — chứng minh <code>loanId</code> là điểm cân bằng duy nhất vừa giữ thứ tự theo phiếu vừa phân tải đều.</li>
  <li><strong>Siết ngân sách đĩa cụm &amp; kéo dài cửa sổ bảo trì lễ:</strong> Chạy <code>MAINTENANCE_HOURS=72 CLUSTER_DISK_BUDGET_GIB=550 node catalog/validate-catalog.mjs</code>. Xem CI báo ngay 2 vi phạm <code>TRAN_DIA</code> (<code>600.3 GiB &gt; 550 GiB</code>) và <code>ZOMBIE_RECORD</code> (<code>48h &le; 72h</code>), sau đó tự tính xem cần hạ <code>retention.bytes</code> của <code>labflow.telemetry.raw</code> và nâng <code>delete.retention.ms</code> của <code>labflow.equipment.state</code> lên bao nhiêu, rồi sửa trực tiếp đối tượng <code>CATALOG</code> trong <code>catalog/validate-catalog.mjs</code> (song song với <code>catalog/topics.yaml</code>) để chạy lại kiểm chứng <code>0</code> vi phạm.</li>
  <li><strong>Thực chiến Schema Registry trên Docker:</strong> Nếu máy bạn đang có Docker, hãy thêm dịch vụ Confluent Schema Registry vào tệp Compose ở <a href="/courses/kafka/learn?lessonSlug=kafka-0-2-cai-dat">Bài 0.2</a>, đăng ký <code>LoanCheckedOut</code> v1 (<code>priority: int</code>), v2 (xoá <code>priority</code>), rồi thử đẩy v3 (<code>priority: string</code>) bằng <code>curl</code> dưới hai chế độ <code>BACKWARD</code> và <code>BACKWARD_TRANSITIVE</code> để tận mắt thấy phản hồi từ máy chủ thật.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy bài kiểm khởi đầu <code>node chay/kafka-5-5-lab/01-khoi-dau-lab-5.mjs</code> và xác nhận cả 4 kiểm tra đều in <code>[FAIL]</code> (<code>0/4</code>).</li>
    <li>Chỉ sửa 4 khối <code>TODO</code> trong <code>01-khoi-dau-lab-5.mjs</code> cho tới khi cả 4 kiểm tra in <code>[PASS]</code> (<code>8.0/8.0</code>).</li>
    <li>Viết xong <code>catalog/validate-catalog.mjs</code> rồi chạy theo cả 3 kịch bản: <code>node catalog/validate-catalog.mjs</code>, tiếp theo <code>MODE=unsafe node catalog/validate-catalog.mjs</code>, và cuối cùng <code>MAINTENANCE_HOURS=72 CLUSTER_DISK_BUDGET_GIB=550 node catalog/validate-catalog.mjs</code>. Ghi lại số vi phạm (<code>0</code> vs <code>21</code> vs <code>2</code>) và giải thích vì sao khi cắt ngân sách đĩa đi 100 GiB thì <code>labflow.telemetry.raw</code> là topic cần cân chỉnh đầu tiên (chiếm tới <code>432 / 600,3 GiB = 72%</code> tổng dự toán đĩa cụm). Nhớ sửa đối tượng <code>CATALOG</code> trong script validator nếu muốn tự chạy kiểm lại mức thông số mới!</li>
    <li>Áp <code>catalog/topics.yaml</code> (khai báo đủ cả 5 topic của đề tài bạn), <code>schemas/*.avsc</code> và sửa đối tượng <code>CATALOG</code> trong <code>catalog/validate-catalog.mjs</code> cho khớp (hoặc viết thêm phần đọc YAML/JSON trực tiếp từ tệp), viết <code>docs/milestone-5-event-catalog.md</code>, lưu bằng chứng vào <code>docs/milestone-5-proof.txt</code> và gắn tag Git <code>milestone-5</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-khoi-dau-lab-5.mjs</code> in <code>4/4 kiểm tra ĐẠT</code>, bộ kiểm định Mốc 5 in <code>Vi phạm phát hiện: 0</code> (<code>ĐẠT CHUẨN MỐC 5</code>) ở chế độ chuẩn và chặn lỗi ở <code>MODE=unsafe</code>, và kho mã của bạn đã gắn tag <code>milestone-5</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Event-Carried State Transfer / Fat Event (Sự kiện mang kèm trạng thái)</span><span class="v">Đưa đủ các trường ảnh chụp cần thiết vào payload để consumer đang lag tự xử lý được mà không cần gọi ngược HTTP về producer.</span></div>
  <div class="kv"><span class="k">Claim-Check Pattern (Mẫu phiếu gửi đồ)</span><span class="v">Lưu tệp nặng (ảnh/PDF) lên Object Storage (R2/S3) và chỉ gửi đường dẫn gọn nhẹ kèm mã băm SHA-256 trong bản ghi Kafka.</span></div>
  <div class="kv"><span class="k">JMX Metric Collision (Xung đột chỉ số JMX)</span><span class="v">Kafka đổi dấu chấm (<code>.</code>) thành gạch dưới (<code>_</code>) trong tên metric JMX, khiến hai tên như <code>a.b_c</code> và <code>a_b.c</code> ghi đè nhau trên bảng giám sát.</span></div>
  <div class="kv"><span class="k">Trailing-Dot Prefix ACL (Quyền tiền tố có dấu chấm cuối)</span><span class="v">Khoanh vùng ACL theo tiền tố <code>labflow.loan.</code> thay vì <code>labflow.loan</code> để không mở nhầm sang các topic nội bộ như <code>labflow.loan-audit-secret.internal</code>.</span></div>
  <div class="kv"><span class="k">TopicRecordNameStrategy (Chiến lược đặt tên subject theo Topic + Record)</span><span class="v">Quy tắc đặt tên subject dạng <code>&lt;topic&gt;-&lt;FullRecordName&gt;</code> cho phép nhiều loại sự kiện khác nhau cùng nằm gọn trong một topic miền.</span></div>
  <div class="kv"><span class="k">Transitive Compatibility (Tương thích bắc cầu)</span><span class="v">Kiểm tra schema mới với <em>toàn bộ</em> các phiên bản lịch sử của subject (<code>BACKWARD_TRANSITIVE</code> / <code>FULL_TRANSITIVE</code>), chặn bẫy đổi kiểu qua 3 phiên bản.</span></div>
  <div class="kv"><span class="k">Per-Partition-Replica Disk Ceiling (Trần đĩa theo bản sao partition)</span><span class="v">Công thức dung lượng xấu nhất thật sự: <code>Partitions &times; RF &times; (retention.bytes + segment.bytes)</code>, tính đủ mọi bản sao và Active Segment chưa đóng.</span></div>
  <div class="kv"><span class="k">Tombstone &amp; Zombie Record (Bản ghi bia mộ &amp; Bản ghi ma)</span><span class="v">Bản ghi mang <code>value = null</code> dùng để xoá một khoá trên topic <code>compact</code>; nếu consumer tắt lâu hơn <code>delete.retention.ms</code>, khoá đã xoá vẫn sống ma ở kho cục bộ.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Thiết kế topic xoay quanh sự kiện miền ở thì quá khứ gắn khoá thực thể (<code>loanId</code>), lọc nhẹ bằng Kafka Headers, tách tệp nặng bằng Claim-Check + SHA-256, và giữ PII thô ngoài nhật ký bất biến.</li>
  <li>Định cỡ partition bằng công thức <code>max(ceil(T/P), ceil(T/C))</code> làm tròn bội số đẹp của số broker, tắt <code>auto.create.topics.enable</code>, không bao giờ giảm partition hay tăng tại chỗ topic <code>compact</code>, chuẩn hoá tên toàn dấu chấm và siết Prefix ACL có dấu chấm cuối.</li>
  <li>Dùng Avro/Protobuf kèm khung dây 5 byte, đặt <code>auto.register.schemas=false</code> trên production, dùng <code>TopicRecordNameStrategy</code> cho topic đa sự kiện, bật <code>*_TRANSITIVE</code> kiểm qua <code>/versions</code> trong CI, nâng Consumer trước Producer với <code>BACKWARD*</code>, và cô lập bản ghi hỏng bằng <code>ErrorHandlingDeserializer</code> + DLT.</li>
  <li>Luôn tính trần đĩa theo <code>P &times; RF &times; (retention.bytes + segment.bytes)</code>, siết <code>segment.ms</code> trên topic ít ghi, giữ topic bảng trạng thái ở <code>compact</code> thuần, phát Tombstone <code>value = null</code>, và đặt <code>delete.retention.ms</code> lớn hơn hẳn thời gian bảo trì consumer.</li>
  <li>Quản trị danh mục topic và schema như mã nguồn (GitOps) được bộ kiểm định CI rà soát tự động trước khi merge bất kỳ Pull Request nào.</li>
  <li>Bước tiếp theo: kiểm tra lại kiến thức Chương 5 ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-6-quiz">Bài kiểm tra 5.6</a>, rồi sang Chương 6 (<a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a> &amp; <a href="/courses/kafka/learn?lessonSlug=kafka-6-3-node-kafkajs">Bài 6.3</a>) để hiện thực đúng bộ hợp đồng LabFlow này bằng Spring Boot và Node.js.</li>
</ul>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Bảng cấu hình chuẩn cho broker và topic (<code>auto.create.topics.enable</code>, <code>retention.ms</code>, <code>retention.bytes</code>, <code>segment.ms</code>, <code>cleanup.policy</code>, <code>delete.retention.ms</code>).</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/platform/current/schema-registry/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">🗂</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Confluent Schema Registry</span><span class="lc-sub">Đặc tả chính thức về khung dây nhị phân, Subject Name Strategy, tương thích bắc cầu và REST API kiểm tương thích.</span></span>
</a>
<a class="link-card" href="https://avro.apache.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Avro</span><span class="lc-sub">Quy tắc giải mã writer/reader schema, union có giá trị mặc định và mã hoá nhị phân.</span></span>
</a>
<a class="link-card" href="https://protobuf.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Protocol Buffers</span><span class="lc-sub">Quy tắc đánh số trường, từ khoá <code>reserved</code> và hướng dẫn tiến hoá schema an toàn.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Spring for Apache Kafka</span><span class="lc-sub">Hướng dẫn chuẩn cho <code>TopicBuilder</code>, <code>ErrorHandlingDeserializer</code>, <code>DefaultErrorHandler</code> và xử lý Tombstone với <code>@Payload(required = false)</code>.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Blog kỹ thuật Cloudflare — Xử lý 1 nghìn tỉ tin nhắn bằng Kafka</span><span class="lc-sub">Câu chuyện production thật (2022) cho thấy vì sao kỷ luật schema Protobuf chặt chẽ theo từng topic là nền móng trên 14 cụm Kafka.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5",
      slug: "kafka-5-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 5 về thiết kế Event vs Command, Fat/Thin/Delta, Key/Headers/Claim-Check/PII, công thức định cỡ và tính bất biến của số partition, quy ước đặt tên tránh xung đột JMX và Prefix ACL, Avro/Protobuf/Schema Registry (wire format, Subject Strategy, *_TRANSITIVE, thứ tự nâng cấp) cùng retention theo segment, trần đĩa cụm, Log Compaction, Tombstone và Zombie Record.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.6 · Quiz</span>
<h2>Check whether Topic, Event, Schema, and Compaction Design from Chapter 5 truly clicked</h2>
<p class="lead">Eight real-world architecture and code-review scenarios following the exact order of Chapter 5 (Lessons 5.1 through 5.5). Answer from memory in 12 minutes without opening your notes — every missed question pinpoints a topic-design or schema-evolution decision you should lock down before wiring Kafka into Spring Boot and Node.js applications in Chapter 6.</p>

<div class="callout ok">
  <p><strong>Target: 7/8.</strong> The two Chapter 5 reflexes that save backend teams from irreversible topic migrations and silent data corruption in production: (1) designing every topic as a long-lived contract — past-tense domain <strong>Events</strong> with the right entity <strong>Key</strong>, <strong>Headers</strong>, and <strong>Claim-Check</strong>, sized cleanly with <code>auto.create.topics.enable=false</code>, named without JMX <code>.</code>/<code>_</code> collisions or leaky ACL prefixes, and guarded by <strong>Schema Registry</strong> (<code>auto.register.schemas=false</code>, <code>TopicRecordNameStrategy</code> when a topic holds multiple event types, and <code>*_TRANSITIVE</code> compatibility checked against <em>all</em> versions); and (2) budgeting broker storage and state lifecycles accurately — computing cluster disk ceiling as <code>P × RF × (retention.bytes + segment.bytes)</code>, tightening <code>segment.ms</code> on low-volume topics, and protecting compacted state tables with pure <code>cleanup.policy=compact</code>, true <code>value = null</code> <strong>Tombstones</strong>, and <code>delete.retention.ms</code> longer than the longest consumer downtime.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
  <li><strong>I can separate Events from Commands and pick Fat (ECST), Thin, Delta, or Claim-Check deliberately (5.1):</strong> why emitting one past-tense Event topic after the owning service confirms state beats fanning out Command topics (avoiding false emails when stock rejects an order); why Thin Events trigger N×callback HTTP storms and future-state reads under consumer lag while Delta breaks mid-log replays after retention trims earlier offsets; why the 4-part Kafka record (<code>Key</code>, <code>Headers</code>, <code>Value</code>, <code>Timestamp</code>) uses entity IDs (<code>loanId</code>/<code>equipmentId</code>) as keys, puts <code>eventType</code> and tracing IDs in Headers to filter before <code>JSON.parse()</code>, keeps large files out of Kafka via Claim-Check (R2/S3 URI + SHA-256) instead of raising <code>message.max.bytes</code> to 50 MB, and avoids raw PII on an immutable log.</li>
  <li><strong>I can size partitions with headroom and respect partition-count immutability (5.2):</strong> how to apply <code>N_min = max(ceil(T/P), ceil(T/C))</code> and round to a clean multiple of broker count and consumer scaling (e.g. <code>12</code> on 3 brokers for 0% skew at <code>C = 2, 3, 4, 6, 12</code>); why over-partitioning (e.g. jumping to 1,200 partitions) hurts even on Kafka 4.x KRaft via open <code>.log/.index/.timeindex</code> file handles, fragmented batches (<code>batch.size=16384</code>, <code>linger.ms=5</code>), buffer RAM, and failover time; why Kafka forbids decreasing partition count (<code>InvalidPartitionsException</code>); and why even <em>doubling</em> partitions (<code>6 → 12</code>) remaps ~50% of keys, breaks ordering and compacted state, and risks <code>auto.offset.reset=latest</code> consumers missing early records on new partitions — requiring a <code>.v2</code> topic migration.</li>
  <li><strong>I can enforce broker-safe topic naming and ACL boundaries (5.2):</strong> why production disables <code>auto.create.topics.enable=false</code> (preventing typos from creating 1-partition, <code>RF=1</code> topics); why mixing <code>.</code> and <code>_</code> causes JMX metric collisions so the broker (KRaft controller) rejects creating a colliding second topic with <code>InvalidTopicException</code> (e.g. creating <code>labflow_loan.events</code> next to <code>labflow.loan_events</code> is rejected); why internal prefixes like <code>__</code> are reserved; and why a <code>PREFIXED</code> ACL without a trailing dot (<code>"labflow.loan"</code> instead of <code>"labflow.loan."</code>) leaks access to sibling topics such as <code>labflow.loan-audit.internal</code>.</li>
  <li><strong>I can explain Schema Registry wire format, caching, and Subject Name Strategies (5.3):</strong> how the 5-byte Confluent wire prefix (<code>0x00</code> + 4-byte Schema ID, plus Protobuf's message-index array) enables compact Avro/Protobuf binary payloads and lets both Producer and Consumer cache <code>schema &lt;-&gt; ID</code> in RAM so cached traffic survives brief Registry restarts; why production sets <code>auto.register.schemas=false</code>; and why multi-event domain topics (<code>LoanCheckedOut</code>, <code>LoanReturned</code>, <code>LoanOverdue</code> on <code>labflow.loan.events</code>) typically use <code>TopicRecordNameStrategy</code> (or <code>RecordNameStrategy</code>) instead of registering separate schemas directly under the default <code>TopicNameStrategy</code> (unless you keep <code>TopicNameStrategy</code> with a single union schema using schema references).</li>
  <li><strong>I can prevent schema-evolution traps during rolling upgrades (5.3):</strong> why Kafka's default <code>BACKWARD</code> (non-transitive) lets a 3-version trap (<code>v1: int</code> → <code>v2: removed</code> → <code>v3: string</code>) slip past and crash replays of older records — requiring both <code>BACKWARD_TRANSITIVE</code> / <code>FULL_TRANSITIVE</code> and CI checks against <code>POST /compatibility/subjects/{subject}/versions</code> (not <code>/versions/latest</code>; <code>/versions</code> alone is not enough because it evaluates under the subject's configured mode and still checks only the latest version under <code>BACKWARD</code>); why <code>BACKWARD*</code> requires deploying Consumers before Producers (and <code>FORWARD*</code> Producers before Consumers); why Avro unions put <code>"null"</code> first for <code>"default": null</code> and Protobuf uses <code>reserved</code> for retired field numbers; and why Spring's <code>ErrorHandlingDeserializer</code> still drops poison bytes silently unless wired to <code>DefaultErrorHandler</code> + <code>DeadLetterPublishingRecoverer</code>.</li>
  <li><strong>I can calculate segment-based retention ceilings and protect compacted state tables from Zombie Records (5.4–5.5):</strong> why Kafka never deletes individual records inside a segment — it deletes whole segments once <code>maxTimestamp</code> expires (an Active Segment still receiving writes has an unexpired <code>maxTimestamp</code>; if writes stop and the entire Active Segment expires past <code>retention.ms</code>, Kafka rolls a new segment first and then deletes the old one) or when <code>totalBytes - retention.bytes &gt;= oldest.sizeBytes</code> on closed segments; why worst-case cluster disk is <code>P × RF × (retention.bytes + segment.bytes)</code> and low-volume topics with default <code>segment.ms=7d</code> retain records up to <code>~segment.ms + retention.ms</code>; why compacted topics keep original offsets (with gaps) and need pure <code>cleanup.policy=compact</code> (never <code>compact,delete</code> on permanent entity catalogs); and why a true Tombstone must have <code>value = null</code> (not <code>"{}"</code>) with <code>delete.retention.ms</code> (default 24 h) exceeding the longest consumer maintenance window to prevent Zombie Records.</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — The two Chapter 5 design mistakes that lock teams into painful production migrations.</strong> First, teams treat topic creation and schema evolution casually: they double a compacted topic's partitions in place (believing "doubling preserves key mapping", when it actually remaps ~50% of keys and leaves duplicate surviving keys across partitions), or rely on Schema Registry's default non-transitive <code>BACKWARD</code> + <code>/versions/latest</code> (letting a 3-version type-change trap pass CI and crash 5-day-old replays). Second, teams misread Kafka's storage mechanics: they budget <code>retention.bytes</code> as a <em>cluster-wide</em> cap instead of multiplying by <code>P × RF</code> (+ Active Segment), or add <code>compact,delete</code> with a 7-day retention to a permanent entity catalog — silently wiping out active equipment that simply was not edited this week.</p>
</div>

<h3>Chapter 5 recap map</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Lesson 5.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Designing Event Payloads</a></span>
    <span class="lz-d">Past-tense Events vs Commands, Fat (ECST) vs Thin vs Delta under lag &amp; replay, 4-part record anatomy (<code>Key</code>/<code>Headers</code>/<code>Value</code>/<code>Timestamp</code>), Header filtering before <code>JSON.parse()</code>, Claim-Check (R2/S3 + SHA-256), and no raw PII in immutable logs (Q1–Q2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 5.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Partition Count &amp; Naming</a></span>
    <span class="lz-d">Throughput sizing <code>max(ceil(T/P), ceil(T/C))</code>, clean multiples &amp; over-partitioning costs, <code>auto.create.topics.enable=false</code>, cannot shrink partitions &amp; the doubling key-remap trap (<code>.v2</code> migration), JMX <code>.</code>/<code>_</code> collisions, and trailing-dot Prefix ACLs (Q3–Q4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 5.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Schemas &amp; Schema Registry</a></span>
    <span class="lz-d">JSON vs Avro vs Protobuf, 5-byte wire format &amp; client caching, <code>auto.register.schemas=false</code>, <code>TopicRecordNameStrategy</code> for multi-event topics, <code>*_TRANSITIVE</code> 3-version trap &amp; CI <code>/versions</code> check, rolling-upgrade order, and <code>ErrorHandlingDeserializer</code> + DLQ (Q5–Q6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 5.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Retention &amp; Log Compaction</a></span>
    <span class="lz-d">Whole-segment deletion, <code>P × RF × (retention.bytes + segment.bytes)</code> disk ceiling, Active Segment &amp; <code>segment.ms</code> trap, <code>cleanup.policy=compact</code> state tables, <code>value = null</code> Tombstones, <code>delete.retention.ms</code> Zombie Records, and <code>compact,delete</code> hazards (Q7–Q8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Lesson 5.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-5-5-lab">Lab 5 &amp; Milestone 5</a></span>
    <span class="lz-d">Four-station Chapter 5 audit + LabFlow event catalog, topic YAML, Avro schemas, and disk/tombstone validator before building real Spring Boot &amp; Node.js apps in <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1</a> (Q8).</span>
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
      <td>Your Topic, Event, Schema, and Storage design foundation is production-ready — you can author clean GitOps topic catalogs, evolve Avro/Protobuf schemas safely, and budget Kafka disk and compaction lifecycles without surprises.</td>
      <td>Move straight to <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Lesson 6.1 — Spring for Apache Kafka</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>You understand the core Chapter 5 design principles, but one or two sharp details (Claim-Check vs <code>message.max.bytes</code>, doubling-partition key remapping, <code>*_TRANSITIVE</code> vs <code>/versions/latest</code>, cluster disk formula, or Tombstone Zombie Records) need tightening.</td>
      <td>Read the explanation for every missed question carefully, revisit the matching Chapter 5 lesson above, and retake once.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Core topic-contract concepts (Event vs Command, partition immutability, Schema Registry compatibility, or segment retention/compaction) have not clicked yet — Chapters 6–8 (Spring/Node clients, CDC, Kafka Streams <code>KTable</code>) rely directly on them.</td>
      <td>Re-run the 4-station starter and Milestone 5 catalog validator in <a href="/courses/kafka/learn?lessonSlug=kafka-5-5-lab">Lab 5</a> and review Lessons 5.1–5.4 before starting Chapter 6.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Official Documentation — Topic Configs, Retention &amp; Compaction</span><span class="lc-sub">Authoritative reference for Kafka 4.x defaults (auto.create.topics.enable, num.partitions, retention.ms, retention.bytes, segment.bytes, segment.ms, cleanup.policy, delete.retention.ms, min.cleanable.dirty.ratio).</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/platform/current/schema-registry/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Confluent Schema Registry Official Documentation</span><span class="lc-sub">Reference for the 5-byte wire format, Subject Name Strategies, BACKWARD/FORWARD/FULL/*_TRANSITIVE compatibility modes, and REST API endpoints.</span></span>
</a>
<a class="link-card" href="https://avro.apache.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">Apache Avro Official Documentation</span><span class="lc-sub">Schema specification, union default rules (putting "null" first), and writer-vs-reader schema resolution rules.</span></span>
</a>
<a class="link-card" href="https://protobuf.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Protocol Buffers Official Documentation</span><span class="lc-sub">Field-number wire encoding, backward/forward evolution rules, and using reserved to prevent field-tag reuse.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (19/07/2022) — Using Apache Kafka to Process 1 Trillion Inter-Service Messages</span><span class="lc-sub">Production case study of 14 clusters (~330 nodes) since 2014, including strict single-Protobuf-per-topic schema discipline on Messagebus.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Spring for Apache Kafka Reference Documentation</span><span class="lc-sub">Official guide to TopicBuilder, ErrorHandlingDeserializer, DefaultErrorHandler, DeadLetterPublishingRecoverer, and handling null-payload tombstones.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.6 · Kiểm tra</span>
<h2>Kiểm tra xem thiết kế Topic, Sự kiện, Schema và Log Compaction ở Chương 5 đã thực sự ngấm chưa</h2>
<p class="lead">Tám câu hỏi tình huống kiến trúc và duyệt mã thực tế bám sát đúng thứ tự các bài Chương 5 (Bài 5.1 đến Bài 5.5). Hãy tự làm bằng trí nhớ trong 12 phút mà không mở lại ghi chú — mỗi câu làm sai sẽ chỉ đúng quyết định thiết kế topic (chủ đề), schema (lược đồ dữ liệu) hay lưu trữ cần chốt lại trước khi nối Kafka vào ứng dụng Spring Boot và Node.js thật ở Chương 6.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: 7/8 câu.</strong> Hai phản xạ Chương 5 giúp đội backend tránh được những cú di trú topic đau đớn và lỗi mất dữ liệu âm thầm trên production (môi trường thật): (1) coi mỗi topic là một hợp đồng sống lâu năm — dùng <strong>Sự kiện (Event)</strong> thì quá khứ kèm đúng <strong>Key</strong> thực thể, <strong>Headers</strong> (tiêu đề) và <strong>Claim-Check</strong> (phiếu gửi đồ), định cỡ partition hợp lý với <code>auto.create.topics.enable=false</code>, đặt tên tránh đụng JMX <code>.</code>/<code>_</code> lẫn rò rỉ Prefix ACL, và bọc bằng <strong>Schema Registry</strong> (<code>auto.register.schemas=false</code>, <code>TopicRecordNameStrategy</code> khi topic chở nhiều loại sự kiện, kiểm tương thích <code>*_TRANSITIVE</code> với <em>mọi</em> phiên bản); và (2) tính đúng trần đĩa lẫn vòng đời bảng trạng thái — nhớ công thức trần đĩa cụm <code>P × RF × (retention.bytes + segment.bytes)</code>, siết <code>segment.ms</code> cho topic ít ghi, và bảo vệ topic nén bằng <code>cleanup.policy=compact</code> thuần, <strong>Tombstone</strong> (bia mộ) chuẩn <code>value = null</code> cùng <code>delete.retention.ms</code> lớn hơn cửa sổ bảo trì dài nhất.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
  <li><strong>Tôi phân biệt rạch ròi Sự kiện vs Lệnh và chọn đúng Fat (ECST), Thin, Delta hay Claim-Check (5.1):</strong> vì sao phát một Event topic ở thì quá khứ sau khi dịch vụ chủ chốt xong trạng thái tốt hơn bắn rẽ nhánh sang nhiều Command topic (tránh gửi email sai sự thật khi kho từ chối đơn); vì sao Thin Event (sự kiện mỏng) gây bão gọi ngược HTTP và lỗi đọc trạng thái tương lai khi consumer bị lag (trễ), còn Delta (chỉ phần thay đổi) gãy khi đọc lại từ giữa log sau lúc retention xoá đoạn đầu; cách giải phẫu 4 ngăn bản ghi Kafka (<code>Key</code>, <code>Headers</code>, <code>Value</code>, <code>Timestamp</code>) dùng ID thực thể (<code>loanId</code>/<code>equipmentId</code>) làm Key, đặt <code>eventType</code> và mã truy vết trong Headers để lọc trước khi <code>JSON.parse()</code>, đẩy tệp nặng sang Object Storage bằng Claim-Check (URI R2/S3 + SHA-256) thay vì nâng bừa <code>message.max.bytes</code> lên 50 MB, và không nhét dữ liệu cá nhân (PII) thô vào nhật ký bất biến.</li>
  <li><strong>Tôi tính được số partition theo thông lượng và tôn trọng tính bất biến của số partition (5.2):</strong> cách áp dụng <code>N_min = max(ceil(T/P), ceil(T/C))</code> rồi làm tròn lên bội số chia đều đẹp theo số broker và bậc mở rộng consumer (vd <code>12</code> trên 3 broker cho lệch 0% tại <code>C = 2, 3, 4, 6, 12</code>); vì sao tạo dư quá nhiều partition (vd nhảy vọt lên 1.200) vẫn tốn kém ngay trên Kafka 4.x KRaft do nhân bội tệp mở <code>.log/.index/.timeindex</code>, vỡ lô gom (<code>batch.size=16384</code>, <code>linger.ms=5</code>), phình RAM đệm và kéo dài thời gian bầu leader; vì sao broker cấm giảm số partition (<code>InvalidPartitionsException</code>); và vì sao ngay cả <em>nhân đôi</em> partition (<code>6 → 12</code>) vẫn làm ~50% key nhảy sang partition khác, phá thứ tự lẫn log compaction và khiến consumer mặc định <code>auto.offset.reset=latest</code> bỏ sót tin đầu ở partition mới — phải di trú sang topic <code>.v2</code>.</li>
  <li><strong>Tôi áp đúng quy ước đặt tên topic an toàn cho broker và ACL (5.2):</strong> vì sao production phải tắt <code>auto.create.topics.enable=false</code> (tránh gõ nhầm tên tạo ra topic 1 partition, <code>RF=1</code>); vì sao trộn dấu chấm <code>.</code> và gạch dưới <code>_</code> gây xung đột chỉ số JMX khiến broker (controller KRaft) từ chối lệnh tạo topic thứ hai bằng <code>InvalidTopicException</code> (vd tạo <code>labflow_loan.events</code> cạnh <code>labflow.loan_events</code> sẽ bị từ chối); vì sao tránh tiền tố nội bộ <code>__</code>; và vì sao <code>PREFIXED</code> ACL thiếu dấu chấm cuối (<code>"labflow.loan"</code> thay vì <code>"labflow.loan."</code>) làm lọt quyền sang topic hàng xóm như <code>labflow.loan-audit.internal</code>.</li>
  <li><strong>Tôi giải thích đúng định dạng dây Schema Registry, cơ chế đệm và Subject Name Strategy (5.3):</strong> cách khung dây 5 byte chuẩn Confluent (<code>0x00</code> + 4 byte Schema ID, riêng Protobuf thêm mảng message-index) giúp Avro/Protobuf gọn nhẹ và cho phép cả Producer lẫn Consumer đệm <code>schema &lt;-&gt; ID</code> trong RAM nên lưu lượng đã đệm vẫn chạy khi Registry khởi động lại ngắn; vì sao production bắt buộc đặt <code>auto.register.schemas=false</code>; và vì sao topic miền chứa nhiều loại sự kiện (<code>LoanCheckedOut</code>, <code>LoanReturned</code>, <code>LoanOverdue</code> trên <code>labflow.loan.events</code>) thường dùng <code>TopicRecordNameStrategy</code> (hoặc <code>RecordNameStrategy</code>) thay vì đăng ký trực tiếp nhiều schema rời dưới mặc định <code>TopicNameStrategy</code> (trừ khi giữ <code>TopicNameStrategy</code> với một schema union dùng schema references).</li>
  <li><strong>Tôi chặn được bẫy tiến hoá schema khi nâng cấp cuốn chiếu (5.3):</strong> vì sao mặc định <code>BACKWARD</code> (không bắc cầu) để lọt bẫy 3 phiên bản (<code>v1: int</code> → <code>v2: xoá</code> → <code>v3: string</code>) làm nổ khi đọc lại bản ghi cũ nhiều ngày — phải có cả hai: đặt <code>BACKWARD_TRANSITIVE</code> / <code>FULL_TRANSITIVE</code> và gọi CI kiểm qua <code>POST /compatibility/subjects/{subject}/versions</code> (không phải <code>/versions/latest</code>; riêng <code>/versions</code> không đủ vì nó kiểm theo chế độ đang đặt nên với <code>BACKWARD</code> vẫn chỉ so với bản mới nhất); vì sao <code>BACKWARD*</code> phải nâng Consumer trước Producer (còn <code>FORWARD*</code> nâng Producer trước Consumer); vì sao union Avro phải đặt <code>"null"</code> đứng đầu cho <code>"default": null</code> và Protobuf phải ghi <code>reserved</code> cấm dùng lại mã số trường; và vì sao <code>ErrorHandlingDeserializer</code> của Spring vẫn âm thầm đánh rơi byte hỏng nếu không nối với <code>DefaultErrorHandler</code> + <code>DeadLetterPublishingRecoverer</code>.</li>
  <li><strong>Tôi tính đúng trần đĩa theo segment và bảo vệ bảng trạng thái compacted khỏi Zombie Record (5.4–5.5):</strong> vì sao Kafka không cắt lẻ bản ghi trong segment — nó xoá trọn từng segment khi <code>maxTimestamp</code> hết hạn (Active Segment còn nhận ghi mới nên <code>maxTimestamp</code> chưa hết hạn; nếu partition ngừng ghi làm cả segment quá hạn <code>retention.ms</code> thì Kafka roll segment mới rồi xoá segment cũ) hoặc khi <code>totalBytes - retention.bytes &gt;= oldest.sizeBytes</code> trên các segment đã đóng; vì sao trần đĩa xấu nhất của cụm là <code>P × RF × (retention.bytes + segment.bytes)</code> và topic ít ghi giữ mặc định <code>segment.ms=7 ngày</code> có thể giữ bản ghi đầu tới <code>~segment.ms + retention.ms</code>; vì sao compacted topic giữ nguyên offset gốc (có lỗ hổng) và phải dùng <code>cleanup.policy=compact</code> thuần (tuyệt đối không bật <code>compact,delete</code> cho danh mục thực thể dài hạn); và vì sao Tombstone chuẩn bắt buộc có <code>value = null</code> (không phải <code>"{}"</code>) cùng <code>delete.retention.ms</code> (mặc định 24 giờ) dài hơn cửa sổ bảo trì consumer lâu nhất để chặn Zombie Record (bản ghi ma).</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — Hai sai lầm thiết kế Chương 5 hay đẩy cả đội vào cảnh di trú đau đớn trên production nhất.</strong> Thứ nhất, nhiều đội coi nhẹ tạo topic và tiến hoá schema: nhân đôi số partition tại chỗ cho một topic nén (tưởng "nhân đôi thì key ở yên chỗ cũ", thực tế ~50% key nhảy partition để lại key song trùng khắp nơi), hoặc ỷ vào mặc định <code>BACKWARD</code> không bắc cầu kèm endpoint <code>/versions/latest</code> (để lọt bẫy đổi kiểu qua 3 phiên bản khiến consumer nổ tung lúc đọc lại dữ liệu 5 ngày trước). Thứ hai, nhiều đội hiểu sai cơ chế lưu trữ của Kafka: coi <code>retention.bytes</code> là trần cho <em>cả cụm</em> thay vì nhân <code>P × RF</code> (+ Active Segment), hoặc bật <code>compact,delete</code> 7 ngày cho bảng danh mục thiết bị dài hạn — vô tình xoá mất luôn các thiết bị đang hoạt động chỉ vì tuần đó không ai sửa thông tin của chúng.</p>
</div>

<h3>Ôn nhanh mạch Chương 5</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">Bài 5.1</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-5-1-thiet-ke-su-kien">Thiết kế nội dung sự kiện</a></span>
    <span class="lz-d">Sự kiện thì quá khứ vs Lệnh, Fat (ECST) vs Thin vs Delta khi có lag &amp; replay, giải phẫu 4 ngăn bản ghi (<code>Key</code>/<code>Headers</code>/<code>Value</code>/<code>Timestamp</code>), lọc bằng Headers trước <code>JSON.parse()</code>, Claim-Check (R2/S3 + SHA-256) và không nhét PII thô vào log bất biến (Câu 1–2).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 5.2</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-5-2-so-partition">Số partition &amp; Quy ước tên</a></span>
    <span class="lz-d">Định cỡ theo thông lượng <code>max(ceil(T/P), ceil(T/C))</code>, bội số đẹp &amp; chi phí over-partitioning, tắt <code>auto.create.topics.enable=false</code>, cấm giảm partition &amp; bẫy nhảy key khi nhân đôi (di trú <code>.v2</code>), xung đột JMX <code>.</code>/<code>_</code> và Prefix ACL có dấu chấm cuối (Câu 3–4).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 5.3</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-5-3-schema">Schema &amp; Schema Registry</a></span>
    <span class="lz-d">JSON vs Avro vs Protobuf, khung dây 5 byte &amp; đệm client, <code>auto.register.schemas=false</code>, <code>TopicRecordNameStrategy</code> cho topic nhiều sự kiện, bẫy 3 phiên bản <code>*_TRANSITIVE</code> &amp; CI <code>/versions</code>, thứ tự rolling upgrade và <code>ErrorHandlingDeserializer</code> + DLQ (Câu 5–6).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 5.4</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-5-4-retention-compaction">Thời gian lưu &amp; Log Compaction</a></span>
    <span class="lz-d">Xoá trọn từng segment, công thức trần đĩa <code>P × RF × (retention.bytes + segment.bytes)</code>, bẫy Active Segment &amp; <code>segment.ms</code>, bảng trạng thái <code>cleanup.policy=compact</code>, Tombstone <code>value = null</code>, Zombie Record do <code>delete.retention.ms</code> và rủi ro <code>compact,delete</code> (Câu 7–8).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">Bài 5.5</span>
    <span class="lz-t"><a href="/courses/kafka/learn?lessonSlug=kafka-5-5-lab">Lab 5 &amp; Mốc dự án 5</a></span>
    <span class="lz-d">Kiểm toán 4 trạm Chương 5 + danh mục sự kiện LabFlow, YAML topic, schema Avro và bộ kiểm trần đĩa/tombstone trước khi nối Kafka vào Spring Boot &amp; Node.js thật ở <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1</a> (Câu 8).</span>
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
      <td>Nền tảng thiết kế Topic, Sự kiện, Schema và Lưu trữ của bạn đã sẵn sàng chuẩn production — bạn tự tin lập danh mục topic GitOps, tiến hoá schema Avro/Protobuf an toàn và tính chuẩn trần đĩa lẫn vòng đời compaction.</td>
      <td>Chuyển thẳng sang <a href="/courses/kafka/learn?lessonSlug=kafka-6-1-spring-kafka">Bài 6.1 — Spring for Apache Kafka</a>.</td>
    </tr>
    <tr>
      <td><strong>5–6 / 8</strong></td>
      <td>Nắm được các nguyên lý thiết kế chính của Chương 5, nhưng còn một hai chi tiết sắc (Claim-Check vs <code>message.max.bytes</code>, nhảy key khi nhân đôi partition, <code>*_TRANSITIVE</code> vs <code>/versions/latest</code>, công thức trần đĩa cụm hay Zombie Record của Tombstone) cần chốt lại.</td>
      <td>Đọc kỹ giải thích từng câu làm sai, mở lại đúng bài Chương 5 tương ứng phía trên rồi làm lại một lượt.</td>
    </tr>
    <tr>
      <td><strong>0–4 / 8</strong></td>
      <td>Các khái niệm cốt lõi về hợp đồng topic (Event vs Command, bất biến số partition, tương thích Schema Registry hay retention/compaction theo segment) chưa liền mạch — Chương 6–8 (client Spring/Node, CDC, Kafka Streams <code>KTable</code>) đều xây trực tiếp lên chúng.</td>
      <td>Chạy lại mã khởi đầu 4 trạm và bộ kiểm định danh mục Mốc 5 ở <a href="/courses/kafka/learn?lessonSlug=kafka-5-5-lab">Lab 5</a>, ôn kỹ Bài 5.1–5.4 trước khi bước sang Chương 6.</td>
    </tr>
  </tbody>
</table>

<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka — Cấu hình Topic, Retention &amp; Compaction</span><span class="lc-sub">Nguồn chuẩn đối chiếu mặc định Kafka 4.x (auto.create.topics.enable, num.partitions, retention.ms, retention.bytes, segment.bytes, segment.ms, cleanup.policy, delete.retention.ms, min.cleanable.dirty.ratio).</span></span>
</a>
<a class="link-card" href="https://docs.confluent.io/platform/current/schema-registry/index.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Confluent Schema Registry</span><span class="lc-sub">Tham chiếu về khung dây 5 byte, Subject Name Strategy, các chế độ tương thích BACKWARD/FORWARD/FULL/*_TRANSITIVE và REST API.</span></span>
</a>
<a class="link-card" href="https://avro.apache.org/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Avro</span><span class="lc-sub">Đặc tả lược đồ, quy tắc đặt "null" đứng đầu union cho giá trị mặc định và luật đối chiếu writer schema với reader schema.</span></span>
</a>
<a class="link-card" href="https://protobuf.dev/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Protocol Buffers</span><span class="lc-sub">Mã hoá nhị phân theo mã số trường, luật tiến hoá tương thích và dùng từ khoá reserved để cấm tái sử dụng số trường cũ.</span></span>
</a>
<a class="link-card" href="https://blog.cloudflare.com/using-apache-kafka-to-process-1-trillion-messages/" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Cloudflare Blog (19/07/2022) — Xử lý 1 nghìn tỉ tin nhắn liên dịch vụ bằng Apache Kafka</span><span class="lc-sub">Nghiên cứu thực tế trên 14 cụm (~330 node) từ năm 2014, gồm kỷ luật chỉ một kiểu Protobuf mỗi topic trên cụm Messagebus.</span></span>
</a>
<a class="link-card" href="https://docs.spring.io/spring-kafka/reference/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tham chiếu Spring for Apache Kafka</span><span class="lc-sub">Hướng dẫn chính thức về TopicBuilder, ErrorHandlingDeserializer, DefaultErrorHandler, DeadLetterPublishingRecoverer và đọc Tombstone payload null.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "LabFlow's loan checkout service currently fans out 3 Command topics (send-email, reserve-stock, record-audit) before inventory confirms stock, so whenever stock rejects 5 out of 50 requests, students still receive false confirmation emails. Meanwhile, two teams argue over payload design: Team A wants a Thin Event (only loanId) where 4 consumer groups call back to Loan Service over HTTP, while Team B wants Delta-only patches even though new consumers sometimes replay after Kafka's 7-day retention trims the first 30% of the log. What is the right redesign?|||Dịch vụ mượn thiết bị của LabFlow hiện bắn rẽ nhánh sang 3 Command topic (send-email, reserve-stock, record-audit) trước khi kho xác nhận tồn kho, nên hễ kho từ chối 5 trên 50 lượt thì sinh viên vẫn nhận email xác nhận sai sự thật. Song song đó, hai đội tranh luận thiết kế payload: Đội A muốn Thin Event (chỉ chứa loanId) để 4 consumer group gọi ngược HTTP về Loan Service, còn Đội B muốn chỉ gửi Delta (phần thay đổi) dù đôi khi consumer mới đọc lại sau khi retention 7 ngày đã xoá 30% đầu log. Cách thiết kế lại nào là đúng?",
            "options": [
              "Keep the 3 Command topics in parallel, switch them to Thin Events so email and analytics services fetch the latest state over HTTP before acting, and rely on Delta patches whenever a new consumer replays from mid-log after retention trims earlier offsets|||Giữ nguyên 3 Command topic chạy song song, đổi sang Thin Event để dịch vụ email và phân tích gọi HTTP lấy trạng thái mới nhất trước khi hành động, rồi dùng bản vá Delta mỗi khi consumer mới đọc lại từ giữa log sau khi retention xoá đoạn đầu",
              "Emit one past-tense Event topic (labflow.loan.events) after Loan Service confirms state (or via Outbox), and send Delta-only patches so every consumer group avoids HTTP callbacks AND rebuilds full loan context even when starting at the 30% retention offset|||Phát một Event topic ở thì quá khứ (labflow.loan.events) sau khi Loan Service chốt xong trạng thái (hoặc qua Outbox), và chỉ gửi Delta để mọi consumer group tránh gọi ngược HTTP LẪN dựng đủ ngữ cảnh kể cả khi bắt đầu từ mốc 30% log",
              "Emit one past-tense Event topic (labflow.loan.events) after state is confirmed (or via Outbox) using Fat Event / ECST — avoiding N x HTTP callback storms, lag-induced future-state reads, and broken mid-log Delta replays; keep Thin for auth-gated fields|||Phát một Event topic ở thì quá khứ (labflow.loan.events) sau khi chốt trạng thái (hoặc qua Outbox) dùng Fat Event / ECST — tránh bão gọi ngược N x HTTP, đọc nhầm trạng thái tương lai khi lag và gãy replay Delta giữa log; giữ Thin cho trường cần kiểm quyền",
              "Emit one past-tense Event topic (labflow.loan.events) with a Thin Event (loanId only) because HTTP callbacks under consumer lag always return the exact historical snapshot at the event's timestamp without adding extra read load to Loan Service|||Phát một Event topic ở thì quá khứ (labflow.loan.events) với Thin Event (chỉ có loanId) vì các lượt gọi ngược HTTP khi consumer đang lag luôn trả về đúng ảnh chụp lịch sử tại thời điểm sự kiện mà không gây thêm tải đọc cho Loan Service"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: Publishing 3 imperative Command topics before the owning service commits state creates tight coupling and false side effects (5 false emails when stock rejects — so A is wrong). Instead, the owning service commits its decision (using Outbox + CDC for atomicity in Lesson 7.3) and emits ONE past-tense domain Event (LoanCheckedOut on labflow.loan.events) that independent consumer groups subscribe to. Between payload depths: Thin Events force all 4 groups to hammer Loan Service with N x HTTP callbacks and suffer temporal inconsistency under lag — a lagging consumer handling LoanCheckedOut calls HTTP and reads the FUTURE state (RETURNED) instead of the state at checkout (so D is wrong). Delta-only payloads avoid callbacks from offset 0, but break whenever retention deletes earlier segments (starting at 30% of the log loses prior fields — so B is wrong). A Fat Event (Event-Carried State Transfer) makes each event self-contained for multi-group fan-out and replay, reserving Thin Events only for highly sensitive, fast-changing, or authorization-checked data.|||C đúng: Bắn 3 Command topic mệnh lệnh trước khi dịch vụ chủ chốt trạng thái vừa gây ràng buộc chặt vừa tạo tác dụng phụ sai sự thật (5 email báo thành công dù kho đã từ chối — nên A sai). Đúng chuẩn là dịch vụ chủ chốt xong trạng thái (dùng Outbox + CDC ở Bài 7.3 để nguyên tử) rồi phát MỘT Event ở thì quá khứ (LoanCheckedOut lên labflow.loan.events) cho các consumer group độc lập tự đọc. Giữa các độ dày payload: Thin Event bắt cả 4 nhóm dội bão gọi ngược HTTP về Loan Service và dính lỗi lệch thời gian khi lag — consumer chậm xử lý LoanCheckedOut gọi HTTP lại đọc trúng trạng thái TƯƠNG LAI (RETURNED) thay vì trạng thái lúc mượn (nên D sai). Delta tránh được gọi ngược nếu đọc từ offset 0, nhưng gãy ngay khi retention cắt bớt các segment đầu (bắt đầu từ mốc 30% log sẽ thiếu các trường trước đó — nên B sai). Fat Event (ECST) giúp mỗi bản ghi tự đủ ngữ cảnh cho đa nhóm đọc và replay, chỉ giữ Thin Event khi dữ liệu quá nhạy cảm, biến đổi cực nhanh hoặc cần kiểm quyền tại nguồn."
          },
          {
            "question": "In a PR for labflow.equipment.events (carrying EquipmentDamaged, EquipmentCalibrated, EquipmentInspected), a teammate makes four choices: (1) sets the record Key to labRoom (or eventId) instead of equipmentId; (2) puts eventType only inside the JSON Value so the alert consumer must JSON.parse() 100% of records; (3) embeds 1.5 MB Base64 inspection photos directly in the Value and bumps broker message.max.bytes to 50 MB; (4) includes raw student phone numbers and national IDs (PII) in the event Value. Which review fix corrects ALL four issues?|||Trong một PR cho labflow.equipment.events (chở EquipmentDamaged, EquipmentCalibrated, EquipmentInspected), một đồng đội đưa ra bốn lựa chọn: (1) đặt Key bản ghi là labRoom (hoặc eventId) thay vì equipmentId; (2) chỉ đặt eventType bên trong JSON Value khiến consumer cảnh báo phải JSON.parse() 100% bản ghi; (3) nhúng thẳng ảnh kiểm định Base64 nặng 1,5 MB vào Value và tăng message.max.bytes của broker lên 50 MB; (4) đưa thẳng số điện thoại và CCCD (PII) của sinh viên vào Value. Phương án duyệt mã nào sửa đúng CẢ BỐN điểm?",
            "options": [
              "(1) Key by equipmentId; (2) put eventType + traceparent in Kafka Headers to skip unwanted records before JSON.parse(); (3) store photos in R2/S3 with Claim-Check URI + SHA-256; (4) avoid raw PII in immutable logs (pseudonymous IDs or Crypto-Shredding)|||(1) Đặt Key là equipmentId; (2) đưa eventType + traceparent vào Kafka Headers để lọc bỏ bản ghi không cần trước khi JSON.parse(); (3) lưu ảnh lên R2/S3 bằng Claim-Check URI + SHA-256; (4) tránh PII thô trong log bất biến (dùng ID vô danh hoặc Crypto-Shredding)",
              "(1) Key by eventId so partitions stay perfectly uniform AND per-equipment events stay strictly ordered; (2) put eventType in Kafka Headers for zero-parse filtering; (3) use Claim-Check R2/S3 URI + SHA-256 instead of 50 MB; (4) avoid raw PII in Kafka logs|||(1) Đặt Key là eventId để mọi partition chia tải đều tuyệt đối VÀ các sự kiện cùng một thiết bị vẫn giữ chặt thứ tự; (2) đưa eventType vào Kafka Headers để lọc không cần parse; (3) dùng Claim-Check URI R2/S3 + SHA-256 thay cho 50 MB; (4) tránh PII thô trong log",
              "(1) Key by equipmentId; (2) put eventType in Kafka Headers for fast filtering; (3) bumping message.max.bytes to 50 MB beats Claim-Check because Kafka auto-splits 1.5 MB records across 16 KiB batches without raising RF=3 traffic; (4) avoid raw PII in logs|||(1) Đặt Key là equipmentId; (2) đưa eventType vào Kafka Headers để lọc nhanh; (3) tăng message.max.bytes lên 50 MB tốt hơn Claim-Check vì Kafka tự tách bản ghi 1,5 MB qua nhiều lô 16 KiB mà không tăng tải RF=3; (4) tránh PII thô trong log",
              "(1) Key by equipmentId; (2) put eventType in Kafka Headers for fast filtering; (3) use Claim-Check R2/S3 URI + SHA-256; (4) raw PII in Kafka Value is harmless because Kafka lets you run UPDATE or DELETE by userId on individual offsets for erasure requests|||(1) Đặt Key là equipmentId; (2) đưa eventType vào Kafka Headers để lọc nhanh; (3) dùng Claim-Check URI R2/S3 + SHA-256; (4) PII thô trong Kafka Value vô hại vì Kafka cho phép chạy lệnh UPDATE hoặc DELETE theo userId trên từng offset khi sinh viên yêu cầu xoá"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (1) Keying by eventId scatters one device's lifecycle across different partitions and breaks per-equipment ordering (so B is wrong), while keying by labRoom concentrates traffic onto one hot partition when one lab room handles most checkouts. Keying by the entity ID (equipmentId) preserves per-device order with balanced distribution. (2) Putting eventType (alongside W3C traceparent, correlationId, causationId) in Kafka Headers lets selective consumers drop irrelevant event types before calling JSON.parse() on the Value. (3) Sending 1.5 MB records through Kafka (which requires raising message.max.bytes on the broker/topic and max.request.size on the producer) forces each record — larger than batch.size=16384 — into its own single-record batch, increasing RF=3 inter-broker replication load and buffer RAM (so C is wrong). Claim-Check stores the binary photo in Object Storage (R2/S3) and publishes only a ~400-byte URI + SHA-256 digest in Kafka. (4) Kafka is an append-only immutable log — you cannot UPDATE or DELETE an individual user's record in place by userId (so D is wrong); avoid raw PII in Kafka by passing pseudonymous IDs (and resolving PII in a protected store) or encrypting with per-subject keys (Crypto-Shredding).|||A đúng: (1) Dùng eventId làm Key sẽ xé vòng đời của một thiết bị ra nhiều partition và phá vỡ thứ tự (nên B sai), còn dùng labRoom lại dồn tải vào một hot partition khi một phòng lab chiếm phần lớn lượt mượn. Chọn ID thực thể (equipmentId) vừa giữ chặt thứ tự từng thiết bị vừa phân bố đều. (2) Đưa eventType (cùng traceparent W3C, correlationId, causationId) vào Kafka Headers cho phép consumer chọn lọc bỏ qua bản ghi không quan tâm trước khi gọi JSON.parse() trên Value. (3) Gửi bản ghi 1,5 MB qua Kafka (phải nâng message.max.bytes ở broker/topic và max.request.size ở producer) khiến mỗi bản ghi — lớn hơn batch.size=16384 — phải chiếm riêng một lô, tăng tải nhân bản RF=3 giữa các broker và tăng RAM đệm (nên C sai). Mẫu Claim-Check cất ảnh nhị phân trên Object Storage (R2/S3) và chỉ gửi URI + mã băm SHA-256 cỡ vài trăm byte qua Kafka. (4) Kafka là nhật ký chỉ ghi nối bất biến — không thể chạy UPDATE hay DELETE một dòng cụ thể theo userId tại chỗ (nên D sai); hãy tránh đưa PII thô vào Kafka bằng ID vô danh hoặc mã hoá theo khoá từng chủ thể (Crypto-Shredding)."
          },
          {
            "question": "LabFlow's labflow.loan.events runs on a 3-broker Kafka 4.x cluster (RF=3). Peak traffic is 2,400 msg/s with 1.5x headroom -> target T = 3,600 msg/s (~3.52 MiB/s at ~1 KiB/msg). One producer partition handles P = 15 MB/s (ceil(T/P) = 1), while one consumer instance processes C = 350 msg/s (ceil(T/C) = 11). Two teammates make proposals: Dev A leaves broker auto.create.topics.enable=true (Kafka 4.x default: num.partitions=1, default.replication.factor=1) so apps create topics on first send; Dev B wants 1,200 partitions upfront (or 11 partitions) claiming Kafka 4.x KRaft makes partition count free. What is the right sizing and broker configuration?|||Topic labflow.loan.events của LabFlow chạy trên cụm 3 broker Kafka 4.x (RF=3). Lưu lượng đỉnh là 2.400 msg/s kèm dự phòng 1,5 lần -> mục tiêu T = 3.600 msg/s (~3,52 MiB/s với ~1 KiB/bản ghi). Một partition phía Producer chịu được P = 15 MB/s (ceil(T/P) = 1), còn một Consumer xử lý được C = 350 msg/s (ceil(T/C) = 11). Hai đồng đội đề xuất: Dev A để nguyên auto.create.topics.enable=true (mặc định Kafka 4.x: num.partitions=1, default.replication.factor=1) để app tự tạo topic ở lần gửi đầu; Dev B đòi tạo hẳn 1.200 partition từ đầu (hoặc đúng 11) vì cho rằng Kafka 4.x KRaft làm số partition trở nên miễn phí. Cách định cỡ và cấu hình broker nào đúng?",
            "options": [
              "Keep auto.create.topics.enable=true so missing topics self-heal on first send, and pick N = 11 partitions because 11 is the exact ceil(T/C) minimum that distributes load with 0% skew across 3 brokers and 6 consumers|||Giữ auto.create.topics.enable=true để topic thiếu tự tạo ở lần gửi đầu, và chọn đúng N = 11 partition vì 11 là ngưỡng ceil(T/C) tối thiểu chia tải lệch 0% trên 3 broker và 6 consumer",
              "Set auto.create.topics.enable=false, and pick N = 1,200 partitions upfront because KRaft replaced ZooKeeper, eliminating open-file, batch.size=16384 fragmentation, buffer RAM, and leader-failover overhead|||Tắt auto.create.topics.enable=false và tạo luôn N = 1.200 partition từ đầu vì KRaft đã thay ZooKeeper, triệt tiêu hoàn toàn chi phí tệp mở, vỡ lô batch.size=16384, RAM đệm và thời gian failover",
              "Set auto.create.topics.enable=false, and pick N = 1 partition because ceil(T/P) = 1 proves one partition easily handles ~3.52 MiB/s on the Producer side, then attach 11 consumers in one group to that single partition|||Tắt auto.create.topics.enable=false và chọn N = 1 partition vì ceil(T/P) = 1 chứng minh một partition gánh dư ~3,52 MiB/s phía Producer, rồi gắn 11 consumer trong cùng một nhóm vào partition duy nhất đó",
              "Set auto.create.topics.enable=false (provision via GitOps/IaC), take max(ceil(T/P), ceil(T/C)) = 11 and round up to N = 12 (clean for 3 brokers and 2/3/4/6/12 consumers), avoiding 1,200-partition file/batch/RAM/failover overhead|||Tắt auto.create.topics.enable=false (tạo qua GitOps/IaC), lấy max(ceil(T/P), ceil(T/C)) = 11 rồi làm tròn lên N = 12 (chia đều 3 broker và 2/3/4/6/12 consumer), tránh chi phí tệp mở/vỡ lô/RAM/failover của 1.200 partition"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Consumer throughput (C = 350 msg/s) is usually the real bottleneck because each partition can be owned by at most ONE consumer in a group — attaching 11 consumers to 1 partition leaves 10 idle (so C is wrong). Using N_min = max(ceil(T/P), ceil(T/C)) = max(1, 11) = 11, rounding up to 12 partitions divides evenly across 3 brokers (4 leaders/broker) and scales cleanly with 0% skew across 2, 3, 4, 6, or 12 consumers (whereas 11 partitions gives 5 consumers 2 partitions and 1 consumer 1 partition — up to 100% imbalance at 6 consumers, so A is wrong; plus auto.create.topics.enable=true turns any typo into a 1-partition, RF=1 topic). Even with KRaft in Kafka 4.x, jumping blindly to 1,200 partitions multiplies open .log/.index/.timeindex file descriptors across RF=3 replicas, fragments producer batches across 1,200 queues (starving batch.size=16384 within linger.ms=5), inflates buffer RAM, and slows broker failover (so B is wrong).|||D đúng: Thông lượng phía Consumer (C = 350 msg/s) thường là nút cổ chai thật vì mỗi partition chỉ được tối đa MỘT consumer trong nhóm sở hữu — gắn 11 consumer vào 1 partition sẽ để 10 consumer ngồi chơi (nên C sai). Áp công thức N_min = max(ceil(T/P), ceil(T/C)) = max(1, 11) = 11 rồi làm tròn lên 12 partition vừa chia đều trên 3 broker (4 leader/broker) vừa lệch 0% ở các bậc 2, 3, 4, 6, 12 consumer (còn 11 partition khi chạy 6 consumer sẽ có người ôm 2, người ôm 1 — lệch tới 100%, nên A sai; chưa kể để auto.create.topics.enable=true khiến một lỗi gõ nhầm tự sinh topic 1 partition, RF=1). Dù Kafka 4.x đã dùng KRaft, nhảy vọt lên 1.200 partition vẫn nhân bội số tệp mở .log/.index/.timeindex trên RF=3 bản sao, xé nhỏ lưu lượng khiến từng hàng đợi không gom nổi lô đầy batch.size=16384 trong cửa sổ linger.ms=5, làm phình RAM đệm và kéo dài thời gian bầu lại leader khi broker sập (nên B sai)."
          },
          {
            "question": "Two operational proposals arrive for LabFlow: (1) labflow.equipment.state (6 partitions, cleanup.policy=compact, keyed by equipmentId) needs more capacity; a teammate suggests either shrinking an over-sized 12-partition topic down to 6, or doubling labflow.equipment.state in place from 6 -> 12 partitions claiming \"doubling keeps existing keys on their original partitions\" while consumers keep default auto.offset.reset=latest. (2) Another teammate tries to create labflow.loan_events next to existing labflow.loan.events and grants a service a PREFIXED ACL on \"labflow.loan\" (no trailing dot). What actually happens?|||Có hai đề xuất vận hành cho LabFlow: (1) labflow.equipment.state (6 partition, cleanup.policy=compact, key là equipmentId) cần mở rộng; một đồng đội đề xuất hoặc giảm một topic 12 partition dư thừa xuống 6, hoặc nhân đôi labflow.equipment.state tại chỗ từ 6 -> 12 partition với lý do \"nhân đôi sẽ giữ nguyên key ở partition cũ\" trong khi consumer vẫn để mặc định auto.offset.reset=latest. (2) Một đồng đội khác cố tạo topic labflow.loan_events bên cạnh labflow.loan.events đang có và cấp PREFIXED ACL trên \"labflow.loan\" (không có dấu chấm cuối). Chuyện gì thực sự xảy ra?",
            "options": [
              "(1) Kafka allows shrinking 12 -> 6 safely once active segments roll, and doubling 6 -> 12 preserves key placement because 12 is an exact multiple of 6; (2) creating labflow.loan_events succeeds cleanly with no JMX conflict, and PREFIXED ACL \"labflow.loan\" only matches labflow.loan.events|||(1) Kafka cho phép giảm 12 -> 6 an toàn sau khi đóng segment, và nhân đôi 6 -> 12 giữ nguyên vị trí key vì 12 là bội số của 6; (2) tạo labflow.loan_events thành công không đụng chỉ số JMX, và PREFIXED ACL \"labflow.loan\" chỉ khớp labflow.loan.events",
              "(1) Shrinking fails (InvalidPartitionsException), doubling 6 -> 12 remaps ~50% of keys (breaks order/compaction, latest misses early records -> .v2); (2) broker rejects labflow.loan_events (InvalidTopicException: JMX . / _ collision) and \"labflow.loan\" leaks sibling topics (use \"labflow.loan.\")|||(1) Giảm bị cấm (InvalidPartitionsException), nhân đôi 6 -> 12 nhảy ~50% key (vỡ thứ tự/compaction, latest sót tin đầu -> .v2); (2) broker từ chối tạo labflow.loan_events (InvalidTopicException do trùng JMX . / _) và \"labflow.loan\" lọt quyền topic hàng xóm (dùng \"labflow.loan.\")",
              "(1) Shrinking fails (InvalidPartitionsException), but doubling 6 -> 12 keeps 100% of existing keys on partitions 0..5 and routes only newly created keys to partitions 6..11; (2) broker rejects labflow.loan_events (InvalidTopicException due to JMX . / _ collision), and PREFIXED ACL needs trailing dot \"labflow.loan.\"|||(1) Giảm bị cấm (InvalidPartitionsException), nhưng nhân đôi 6 -> 12 giữ 100% key cũ ở partition 0..5 và chỉ đưa key mới tạo sang partition 6..11; (2) broker từ chối tạo labflow.loan_events (InvalidTopicException do trùng tên JMX . / _), còn PREFIXED ACL cần dấu chấm cuối \"labflow.loan.\"",
              "(1) Shrinking fails (InvalidPartitionsException), and doubling 6 -> 12 remaps ~50% of keys so you must migrate to .v2; (2) Kafka broker only enforces the 249-char limit — it allows creating labflow.loan_events next to labflow.loan.events, and PREFIXED ACL \"labflow.loan\" automatically stops at the dot boundary|||(1) Giảm bị cấm (InvalidPartitionsException), còn nhân đôi 6 -> 12 làm ~50% key nhảy partition nên phải di trú sang .v2; (2) Broker Kafka chỉ chặn giới hạn 249 ký tự — vẫn cho tạo labflow.loan_events cạnh labflow.loan.events, và PREFIXED ACL \"labflow.loan\" tự dừng ở ranh giới dấu chấm"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) Kafka brokers NEVER allow reducing a topic's partition count (InvalidPartitionsException) because local offsets and __consumer_offsets would break (so A is wrong). And contrary to a very common myth (C), doubling 6 -> 12 does NOT preserve key placement: murmur2(key) % 12 yields either r or r + 6, so roughly 50% of existing keys jump to partitions 6..11! On a keyed or compacted topic like labflow.equipment.state, that breaks per-key ordering AND leaves the same equipmentId alive in two different partitions (compaction only runs per partition), while running consumers with default auto.offset.reset=latest can miss records written to partitions 6..11 before their rebalance finishes. The safe path is creating a new .v2 topic with 12 partitions and migrating cleanly. (2) Kafka converts '.' to '_' in JMX metric names, so labflow.loan_events collides with existing labflow.loan.events under the same metric name — the broker (KRaft controller) rejects the second topic creation with InvalidTopicException (\"collides with existing topic\", so never mix '.' and '_'), and a PREFIXED ACL matches raw string prefixes without understanding dots — so \"labflow.loan\" accidentally grants access to labflow.loan-audit.internal (so D is wrong). Always end domain ACL prefixes with a dot: \"labflow.loan.\".|||B đúng: (1) Broker Kafka KHÔNG BAO GIỜ cho giảm số partition (ném InvalidPartitionsException) vì toàn bộ offset cục bộ và __consumer_offsets sẽ hỏng (nên A sai). Và trái với lầm tưởng rất phổ biến (C), nhân đôi 6 -> 12 KHÔNG hề giữ key ở chỗ cũ: phép chia murmur2(key) % 12 cho ra r hoặc r + 6, tức khoảng 50% key cũ nhảy sang các partition 6..11! Trên topic có key hoặc compacted như labflow.equipment.state, việc đó vừa phá thứ tự theo key vừa tạo ra cùng một equipmentId tồn tại song song ở hai partition khác nhau (compaction chỉ chạy độc lập trong từng partition), đồng thời consumer đang chạy với mặc định auto.offset.reset=latest có thể bỏ sót các bản ghi ghi sớm vào partition 6..11 trước khi rebalance xong. Cách an toàn là tạo topic .v2 đủ 12 partition rồi di trú có kiểm soát. (2) Kafka đổi '.' thành '_' khi xuất tên chỉ số JMX nên labflow.loan_events trùng tên chỉ số với labflow.loan.events đang có — broker (controller KRaft) từ chối luôn lệnh tạo topic thứ hai bằng InvalidTopicException (\"collides with existing topic\", nên tuyệt đối không trộn '.' và '_'), và PREFIXED ACL so khớp tiền tố chuỗi thuần chứ không hiểu dấu chấm — nên \"labflow.loan\" lọt quyền sang labflow.loan-audit.internal (nên D sai). Luôn khoá ACL tiền tố bằng dấu chấm cuối: \"labflow.loan.\"."
          },
          {
            "question": "LabFlow moves labflow.loan.events (which carries 3 event types under key loanId: LoanCheckedOut, LoanReturned, LoanOverdue) from raw JSON to Apache Avro with Confluent Schema Registry. A code review reveals three misconceptions: (a) an engineer refuses Schema Registry fearing every Kafka message triggers a synchronous HTTP call, so a 2-minute Registry restart would instantly halt all running producers and consumers; (b) auto.register.schemas is left at its default true in production; (c) the serializer keeps the default TopicNameStrategy (labflow.loan.events-value). Which assessment is accurate?|||LabFlow chuyển labflow.loan.events (chở 3 loại sự kiện dưới cùng key loanId: LoanCheckedOut, LoanReturned, LoanOverdue) từ JSON thuần sang Apache Avro kèm Confluent Schema Registry. Buổi duyệt mã phát hiện ba hiểu nhầm: (a) một kỹ sư từ chối Schema Registry vì sợ mỗi tin nhắn Kafka đều gọi HTTP đồng bộ, nên Registry khởi động lại 2 phút sẽ làm tê liệt ngay toàn bộ producer/consumer đang chạy; (b) auto.register.schemas vẫn để mặc định true trên production; (c) serializer giữ mặc định TopicNameStrategy (labflow.loan.events-value). Nhận định nào chính xác?",
            "options": [
              "(a) False — records carry a 5-byte prefix (0x00 + 4-byte Schema ID) and clients cache schema <-> ID in RAM, so cached traffic survives brief Registry restarts; (b) set auto.register.schemas=false in prod; (c) use TopicRecordNameStrategy (or RecordNameStrategy) for multi-event topics|||(a) Sai — bản ghi gắn tiền tố 5 byte (0x00 + 4 byte Schema ID) và client đệm schema <-> ID trong RAM nên lưu lượng đã đệm vẫn chạy khi Registry khởi động lại ngắn; (b) đặt auto.register.schemas=false trên prod; (c) dùng TopicRecordNameStrategy (hoặc RecordNameStrategy) cho topic nhiều sự kiện",
              "(a) True — Kafka brokers validate every record payload against Schema Registry synchronously on every produce request, so any Registry restart halts all traffic immediately; (b) set auto.register.schemas=false in prod; (c) switch to TopicRecordNameStrategy for multi-event topics|||(a) Đúng — Broker Kafka kiểm duyệt từng payload với Schema Registry đồng bộ ở mọi lệnh ghi nên Registry vừa khởi động lại là toàn bộ lưu lượng dừng ngay; (b) đặt auto.register.schemas=false trên prod; (c) đổi sang TopicRecordNameStrategy cho topic nhiều sự kiện",
              "(a) False — clients cache schema <-> ID in RAM using the 5-byte prefix so cached traffic survives short restarts; (b) keep auto.register.schemas=true in prod to skip CI registration; (c) TopicNameStrategy natively allows unrelated Avro schemas under labflow.loan.events-value|||(a) Sai — client đệm schema <-> ID trong RAM nhờ tiền tố 5 byte nên lưu lượng đã đệm chịu được restart ngắn; (b) giữ auto.register.schemas=true trên prod để khỏi đăng ký qua CI; (c) TopicNameStrategy vốn cho phép nhiều schema Avro độc lập dùng chung labflow.loan.events-value",
              "(a) False — clients cache schema <-> ID in RAM using the 5-byte prefix so cached traffic survives short restarts; (b) set auto.register.schemas=false in prod; (c) keep TopicNameStrategy because Avro binary payloads already embed the full JSON schema text inside every Kafka record|||(a) Sai — client đệm schema <-> ID trong RAM nhờ tiền tố 5 byte nên lưu lượng đã đệm chịu được restart ngắn; (b) đặt auto.register.schemas=false trên prod; (c) cứ giữ TopicNameStrategy vì payload nhị phân Avro vốn đã nhúng nguyên văn bản JSON schema vào từng bản ghi Kafka"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: (a) Kafka brokers only store raw byte[] — they do not make synchronous HTTP calls to Schema Registry per message (so B is wrong). Instead, Confluent's serializer prepends a 5-byte wire header (magic byte 0x00 + 4-byte Schema ID; Protobuf adds a message-index array) and both Producer and Consumer cache schema <-> ID locally in RAM (backed by Schema Registry's compacted _schemas topic). During a 2-minute Registry restart, already-cached schemas continue producing and consuming normally; only unseen Schema IDs or brand-new registrations fail until Registry returns. (b) Leaving auto.register.schemas=true in production lets any buggy pod or dev machine silently register unreviewed schemas (so C is wrong); set auto.register.schemas=false and register via CI/CD. (c) Avro does NOT embed the full schema text inside every Kafka record (that is why it needs the 4-byte Schema ID and is much smaller than raw JSON — so D is wrong). Default TopicNameStrategy binds one subject (labflow.loan.events-value) to one compatible schema lineage, rejecting separate LoanReturned and LoanOverdue schemas after LoanCheckedOut; multi-event domain topics typically use TopicRecordNameStrategy (labflow.loan.events-com.labflow.LoanCheckedOut) or RecordNameStrategy (unless you keep TopicNameStrategy with a single union schema using schema references).|||A đúng: (a) Broker Kafka chỉ lưu mảng byte[] thô — không hề gọi HTTP đồng bộ sang Schema Registry trên mỗi bản ghi (nên B sai). Thay vào đó, serializer chuẩn Confluent gắn đầu khung dây 5 byte (byte nhận diện 0x00 + 4 byte Schema ID; Protobuf thêm mảng message-index) và cả Producer lẫn Consumer đều đệm ánh xạ schema <-> ID ngay trong RAM (phía sau Registry lưu bền vào topic nén _schemas). Khi Registry khởi động lại 2 phút, các schema đã đệm vẫn gửi và đọc bình thường; chỉ Schema ID chưa từng thấy hoặc lượt đăng ký mới mới lỗi tạm thời. (b) Để auto.register.schemas=true trên production cho phép bất kỳ pod lỗi hay máy dev nào tự ý đăng ký schema chưa qua duyệt (nên C sai); phải đặt auto.register.schemas=false và đăng ký qua CI/CD. (c) Avro KHÔNG nhúng nguyên văn bản schema vào từng bản ghi Kafka (chính vì vậy mới cần 4 byte Schema ID và kích thước mới nhỏ hơn JSON rất nhiều — nên D sai). Mặc định TopicNameStrategy khóa chặt một subject (labflow.loan.events-value) vào một chuỗi schema duy nhất, sẽ từ chối các schema rời LoanReturned và LoanOverdue ngay sau LoanCheckedOut; topic miền chở nhiều sự kiện thường dùng TopicRecordNameStrategy (labflow.loan.events-com.labflow.LoanCheckedOut) hoặc RecordNameStrategy (trừ khi giữ TopicNameStrategy với một schema union dùng schema references)."
          },
          {
            "question": "On labflow.loan.events (7-day retention), a team evolves an Avro schema across 3 versions: v1 has priority: int (with default 1), v2 removes priority, and v3 re-adds priority: string (default \"NORMAL\"). Four shortcuts appear in the release pipeline: (1) Schema Registry keeps default BACKWARD compatibility; (2) CI runs POST /compatibility/subjects/{subject}/versions/latest; (3) the team rolls out the new v3 Producer BEFORE upgrading Consumers; (4) Spring consumers configure ErrorHandlingDeserializer without wiring a DeadLetterPublishingRecoverer into DefaultErrorHandler. What breaks, and what is the complete fix?|||Trên labflow.loan.events (lưu 7 ngày), một đội tiến hoá schema Avro qua 3 phiên bản: v1 có priority: int (mặc định 1), v2 xoá priority, rồi v3 thêm lại priority: string (mặc định \"NORMAL\"). Có bốn lối tắt trong quy trình phát hành: (1) Schema Registry giữ mặc định BACKWARD; (2) CI gọi POST /compatibility/subjects/{subject}/versions/latest; (3) đội deploy Producer v3 TRƯỚC khi nâng cấp Consumer; (4) Consumer Spring cấu hình ErrorHandlingDeserializer nhưng không gắn DeadLetterPublishingRecoverer vào DefaultErrorHandler. Điều gì sẽ vỡ, và cách sửa trọn vẹn là gì?",
            "options": [
              "(1)-(2) Default BACKWARD + /versions/latest already validates v3 against BOTH v2 and v1 to block the int->string trap; (3) under BACKWARD, upgrade Producers FIRST then Consumers; (4) ErrorHandlingDeserializer automatically publishes poison bytes to a .DLT topic with zero extra beans|||(1)-(2) Mặc định BACKWARD + /versions/latest vốn đã kiểm v3 với CẢ v2 lẫn v1 để chặn bẫy int->string; (3) dưới chế độ BACKWARD, nâng Producer TRƯỚC rồi mới nâng Consumer; (4) ErrorHandlingDeserializer tự động đẩy byte hỏng sang topic .DLT mà không cần cấu hình thêm bean nào",
              "(1)-(2) Switch to BACKWARD_TRANSITIVE (or FULL_TRANSITIVE) and check POST /compatibility/subjects/{subject}/versions in CI; (3) under BACKWARD*, upgrade Producers FIRST so old Consumers parse v3 immediately; (4) wire DefaultErrorHandler + DeadLetterPublishingRecoverer to avoid silent drops|||(1)-(2) Đổi sang BACKWARD_TRANSITIVE (hoặc FULL_TRANSITIVE) và gọi CI POST /compatibility/subjects/{subject}/versions; (3) dưới BACKWARD*, nâng Producer TRƯỚC để Consumer cũ đọc ngay v3; (4) gắn DefaultErrorHandler + DeadLetterPublishingRecoverer tránh đánh rơi âm thầm",
              "(1)-(2) BACKWARD + /versions/latest misses the int->string trap vs v1 -> use BACKWARD_TRANSITIVE (or FULL_TRANSITIVE) + CI /versions; (3) under BACKWARD*, upgrade Consumers FIRST then Producers; (4) wire DefaultErrorHandler + DeadLetterPublishingRecoverer so poison bytes go to DLQ instead of silent skips|||(1)-(2) BACKWARD + /versions/latest để lọt bẫy int->string so với v1 -> dùng BACKWARD_TRANSITIVE (hoặc FULL_TRANSITIVE) + CI /versions; (3) dưới BACKWARD*, nâng Consumer TRƯỚC rồi mới nâng Producer; (4) gắn DefaultErrorHandler + DeadLetterPublishingRecoverer đưa byte hỏng vào DLQ thay vì bỏ qua âm thầm",
              "(1)-(2) Use BACKWARD_TRANSITIVE + CI POST /compatibility/subjects/{subject}/versions; (3) under BACKWARD*, upgrade Consumers FIRST then Producers; (4) keep ErrorHandlingDeserializer alone because Spring's DefaultErrorHandler automatically retries bad bytes forever until fixed on the broker|||(1)-(2) Dùng BACKWARD_TRANSITIVE + CI POST /compatibility/subjects/{subject}/versions; (3) dưới BACKWARD*, nâng Consumer TRƯỚC rồi mới nâng Producer; (4) giữ nguyên ErrorHandlingDeserializer một mình vì DefaultErrorHandler của Spring tự thử lại byte hỏng mãi mãi tới khi sửa trên broker"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: (1)-(2) Schema Registry's default BACKWARD mode (and the /versions/latest endpoint) ONLY checks the candidate v3 against the immediately preceding version v2 — where priority no longer exists — so v3 passes! When a v3 consumer later reads or replays a 5-day-old v1 record (where priority is an int), decoding fails (so A is wrong). You MUST have both: configure BACKWARD_TRANSITIVE (or FULL_TRANSITIVE) AND run CI checks against POST /compatibility/subjects/{subject}/versions — the /versions endpoint alone is not enough because it evaluates using the subject's configured compatibility mode (under non-transitive BACKWARD it still checks only against the latest version, while /versions/latest only checks the latest version even under *_TRANSITIVE). (3) BACKWARD* means NEW consumers can read OLD producer data — NOT the reverse — so you MUST upgrade Consumers FIRST, then Producers (upgrading Producers first breaks old Consumers, so B is wrong; only FORWARD* upgrades Producers first). (4) ErrorHandlingDeserializer prevents infinite Deserializer crash loops, but it does NOT send anything to a DLQ by itself: Spring's default DefaultErrorHandler logs the failed deserialization and skips past the offset, silently losing the record (so D is wrong). Wire DefaultErrorHandler with a DeadLetterPublishingRecoverer (using ByteArraySerializer for corrupted raw value bytes, or DelegatingByTypeSerializer when keys/listener objects also route to DLQ).|||C đúng: (1)-(2) Chế độ BACKWARD mặc định (và endpoint /versions/latest) CHỈ so sánh bản đề xuất v3 với đúng bản liền trước v2 — nơi cột priority đã biến mất — nên v3 lọt qua dễ dàng! Khi consumer v3 đọc hoặc phát lại bản ghi v1 từ 5 ngày trước (priority là int), giải mã sẽ nổ lỗi (nên A sai). Phải có cả hai: đặt BACKWARD_TRANSITIVE (hoặc FULL_TRANSITIVE) VÀ gọi CI vào POST /compatibility/subjects/{subject}/versions — riêng /versions không đủ vì nó kiểm theo chế độ tương thích đang đặt (dưới BACKWARD không bắc cầu nó vẫn chỉ so với bản mới nhất, còn /versions/latest thì chỉ so bản mới nhất kể cả khi đã đặt *_TRANSITIVE). (3) BACKWARD* nghĩa là Consumer MỚI đọc được dữ liệu Producer CŨ — chứ không ngược lại — nên BẮT BUỘC nâng Consumer TRƯỚC rồi mới nâng Producer (nâng Producer trước sẽ làm Consumer cũ nổ lỗi, nên B sai; chỉ FORWARD* mới nâng Producer trước). (4) ErrorHandlingDeserializer giúp cắt vòng lặp chết đứng ở tầng giải mã nhưng tự nó KHÔNG đẩy gì sang DLQ: DefaultErrorHandler mặc định của Spring chỉ ghi log rồi bỏ qua offset đó, làm mất bản ghi âm thầm (nên D sai). Phải gắn DefaultErrorHandler kèm DeadLetterPublishingRecoverer (dùng ByteArraySerializer cho byte value thô bị hỏng, hoặc DelegatingByTypeSerializer khi cả key/đối tượng listener cũng đi sang DLQ)."
          },
          {
            "question": "On a 3-broker Kafka 4.x cluster (RF=3), LabFlow configures two cleanup.policy=delete topics: (1) labflow.telemetry.raw has 24 partitions, retention.bytes = 5 GiB, segment.bytes = 1 GiB (default), retention.ms = 3 days — an ops engineer budgets 5 GiB total cluster disk and expects Kafka to delete individual oldest records the instant a partition hits 5 GiB. (2) labflow.notification.dlq receives only a few KB/day with retention.ms = 3 days and default segment.ms = 7 days (log.roll.hours=168), yet Day 0 records are still on disk on Day 8.5. Which diagnosis and fix are right?|||Trên cụm 3 broker Kafka 4.x (RF=3), LabFlow cấu hình hai topic cleanup.policy=delete: (1) labflow.telemetry.raw có 24 partition, retention.bytes = 5 GiB, segment.bytes = 1 GiB (mặc định), retention.ms = 3 ngày — một kỹ sư vận hành dự toán 5 GiB đĩa cho toàn cụm và nghĩ Kafka sẽ xoá lẻ từng bản ghi cũ nhất ngay lúc partition chạm 5 GiB. (2) labflow.notification.dlq chỉ nhận vài KB/ngày với retention.ms = 3 ngày và mặc định segment.ms = 7 ngày (log.roll.hours=168), nhưng bản ghi từ Ngày 0 vẫn còn trên đĩa ở Ngày 8,5. Chẩn đoán và cách xử lý nào đúng?",
            "options": [
              "(1) retention.bytes = 5 GiB is cluster-wide across all 24 partitions, so budgeting 5 GiB total (plus 1 GiB active) is accurate; (2) Day 0 records survive on Day 8.5 because Kafka's background log-retention cleaner stays disabled until cleanup.policy=compact is also enabled|||(1) retention.bytes = 5 GiB là giới hạn cho toàn cụm trên cả 24 partition nên dự toán 5 GiB tổng (cộng 1 GiB active) là chính xác; (2) bản ghi Ngày 0 còn sống ở Ngày 8,5 vì luồng dọn retention của Kafka mặc định bị tắt cho tới khi bật thêm cleanup.policy=compact",
              "(1) retention.bytes is per partition and Kafka never trims individual records (+1 Active Segment) -> worst-case disk is 24 x 3 x (5 + 1) = 432 GiB; (2) ongoing writes keep maxTimestamp fresh until segment.ms (7d) rolls it, then retention.ms applies (~10d) -> lower segment.ms (e.g. 24h)|||(1) retention.bytes tính theo partition và Kafka không cắt lẻ bản ghi (+1 Active Segment) -> trần đĩa cụm là 24 x 3 x (5 + 1) = 432 GiB; (2) ghi mới giữ maxTimestamp chưa hết hạn tới khi segment.ms (7 ngày) đóng segment, rồi retention.ms mới xét (~10 ngày) -> hạ segment.ms (vd 24 giờ)",
              "(1) retention.bytes is per partition, so worst-case cluster disk is P x retention.bytes = 24 x 5 = 120 GiB because followers do not store closed segments and the Active Segment fits inside retention.bytes; (2) tighten segment.ms (e.g. 24h) on low-volume topics so segments roll daily|||(1) retention.bytes tính theo từng partition nên trần đĩa cụm là P x retention.bytes = 24 x 5 = 120 GiB vì follower không lưu segment đóng và Active Segment đã tính gộp trong retention.bytes; (2) siết segment.ms (vd 24 giờ) trên topic ít ghi để segment đóng hằng ngày",
              "(1) Worst-case cluster disk is 24 x 3 x (5 + 1) = 432 GiB (~144 GiB/broker); (2) on labflow.notification.dlq, Kafka prunes individual records inside the Active Segment the instant each record's own timestamp exceeds retention.ms = 3 days, so Day 0 surviving on Day 8.5 indicates broker clock skew|||(1) Trần đĩa xấu nhất của cụm là 24 x 3 x (5 + 1) = 432 GiB (~144 GiB/broker); (2) trên labflow.notification.dlq, Kafka cắt lẻ từng bản ghi ngay trong Active Segment hễ timestamp riêng của nó vượt retention.ms = 3 ngày, nên Ngày 0 còn ở Ngày 8,5 chứng tỏ đồng hồ broker bị lệch"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: (1) retention.bytes is enforced PER PARTITION (never cluster-wide, so A is wrong), and every replica (RF=3) stores its own full copy of the segments on disk (so C is wrong — 120 GiB forgets both RF=3 and the Active Segment!). Moreover, Kafka never deletes individual records inside a file: for retention.bytes it only unlinks the oldest closed segment once totalBytes - retention.bytes >= oldestSegment.sizeBytes (keeping the Active Segment plus at least retention.bytes). Worst-case cluster storage is therefore P x RF x (retention.bytes + segment.bytes) = 24 x 3 x (5 + 1) = 432 GiB (~144 GiB/broker) — 86.4x larger than a naive 5 GiB estimate! (2) Retention by time (retention.ms) also never trims individual records — it evaluates each whole segment's maxTimestamp (so D is wrong). Because labflow.notification.dlq keeps receiving a few KB/day, the open Active Segment's maxTimestamp stays fresh and has not expired (if a partition goes completely idle and the entire Active Segment expires past retention.ms, Kafka rolls a new empty segment first and then deletes the expired one). With ongoing low-volume writes and default segment.ms = 7 days, a segment opened on Day 0 does not roll until Day 7 (say with maxTimestamp = Day 6), so Day 0 records cannot be deleted until Day 6 + 3 = Day 9 (up to ~segment.ms + retention.ms = 10 days). Lower segment.ms (e.g. 24 hours) on low-volume topics with strict retention ceilings.|||B đúng: (1) retention.bytes áp dụng THEO TỪNG PARTITION (không phải toàn cụm, nên A sai), và mọi bản sao (RF=3) đều giữ trọn bộ segment trên đĩa của riêng mình (nên C sai — 120 GiB quên nhân RF=3 lẫn phần Active Segment!). Thêm nữa, Kafka không bao giờ cắt lẻ bản ghi trong tệp: với retention.bytes nó chỉ gỡ trọn segment đã đóng cũ nhất khi totalBytes - retention.bytes >= oldestSegment.sizeBytes (giữ Active Segment cộng tối thiểu retention.bytes). Vì vậy trần đĩa xấu nhất của cả cụm là P x RF x (retention.bytes + segment.bytes) = 24 x 3 x (5 + 1) = 432 GiB (~144 GiB/broker) — gấp 86,4 lần ước tính ngây thơ 5 GiB! (2) Xoá theo thời gian (retention.ms) cũng không cắt lẻ bản ghi mà xét theo maxTimestamp của trọn segment (nên D sai). Do labflow.notification.dlq vẫn nhận ghi mới đều vài KB/ngày nên maxTimestamp của Active Segment chưa hết hạn (nếu partition ngừng ghi khiến cả segment quá hạn retention.ms thì Kafka sẽ roll segment mới rồi xoá segment cũ). Với lượng ghi ít nhưng đều đặn và mặc định segment.ms = 7 ngày, segment mở từ Ngày 0 tới Ngày 7 mới đóng (giả sử maxTimestamp = Ngày 6), nên bản ghi Ngày 0 phải chờ quá Ngày 6 + 3 = Ngày 9 mới bị xoá (tối đa tới ~segment.ms + retention.ms = 10 ngày). Hãy hạ segment.ms (vd 24 giờ) cho topic ít ghi cần tuân thủ thời gian lưu chặt."
          },
          {
            "question": "For LabFlow Milestone 5, labflow.equipment.state acts as the compacted state catalog for lab devices (key = equipmentId). Three bugs surface during staging tests: (a) when decommissioning EQP-003, the producer sends value = \"{}\" instead of null; (b) after fixing the tombstone to null, delete.retention.ms stays at Kafka's default 86400000 ms (24 hours), while Consumer C is down for a 36-hour weekend maintenance window — EQP-003 is decommissioned right after C shuts down, the segment containing the tombstone has already rolled (closed), and two compaction passes run more than 24 hours apart while C is offline; (c) a teammate sets cleanup.policy=compact,delete with retention.ms = 7 days \"to tidy old segments\" even though active microscopes stay unchanged for months. What goes wrong and how do you fix all three?|||Cho Mốc dự án 5 của LabFlow, labflow.equipment.state đóng vai trò bảng trạng thái nén cho danh mục thiết bị phòng lab (key = equipmentId). Ba lỗi lộ ra khi kiểm thử staging: (a) khi thanh lý EQP-003, producer gửi value = \"{}\" thay vì null; (b) sau khi sửa tombstone về null, delete.retention.ms vẫn giữ mặc định Kafka 86400000 ms (24 giờ), trong khi Consumer C ngừng bảo trì cuối tuần 36 giờ — EQP-003 bị thanh lý ngay sau khi C tắt, segment chứa tombstone đã đóng, và hai lượt nén cách nhau hơn 24 giờ diễn ra trong lúc C vẫn tắt; (c) một đồng đội đặt cleanup.policy=compact,delete kèm retention.ms = 7 ngày \"cho gọn đĩa\" dù nhiều kính hiển vi đang hoạt động cả tháng không sửa đổi. Điều gì hỏng và cách sửa đủ cả ba là gì?",
            "options": [
              "(a) value = \"{}\" works identically to null as a valid Tombstone in Kafka; (b) raise delete.retention.ms above 36h (e.g. 48h-7d) so Consumer C does not keep EQP-003 as a Zombie Record; (c) switch the permanent device catalog to pure cleanup.policy=compact so active keys stay safe|||(a) value = \"{}\" được Kafka xử lý y hệt null như một Tombstone hợp lệ; (b) tăng delete.retention.ms vượt 36 giờ (vd 48 giờ-7 ngày) để Consumer C không giữ EQP-003 thành Zombie Record; (c) đổi danh mục thiết bị dài hạn sang cleanup.policy=compact thuần để giữ an toàn key đang sống",
              "(a) Send a true Tombstone with value = null (not \"{}\"); (b) keeping delete.retention.ms = 24h is safe because Kafka permanently preserves every Tombstone until all registered consumer groups commit past it; (c) switch the permanent device catalog to pure cleanup.policy=compact|||(a) Gửi đúng Tombstone value = null (không dùng \"{}\"); (b) giữ delete.retention.ms = 24 giờ vẫn an toàn vì Kafka luôn giữ vĩnh viễn mọi Tombstone tới khi mọi consumer group đã đăng ký commit vượt qua; (c) đổi danh mục thiết bị dài hạn sang cleanup.policy=compact thuần",
              "(a) Send a true Tombstone with value = null (not \"{}\"); (b) raise delete.retention.ms above 36h (e.g. 48h-7d) and rebuild from offset 0 if missed; (c) keep cleanup.policy=compact,delete with retention.ms = 7d because compaction shields the latest record of active keys from deletion|||(a) Gửi đúng Tombstone value = null (không dùng \"{}\"); (b) tăng delete.retention.ms vượt 36 giờ (vd 48 giờ-7 ngày) và dựng lại từ offset 0 nếu đã lỡ; (c) cứ giữ cleanup.policy=compact,delete 7 ngày vì compaction tự bảo vệ bản ghi mới nhất của key đang hoạt động khỏi bị xoá",
              "(a) Only value = null is a Tombstone (\"{}\" stays forever); (b) 36h downtime > delete.retention.ms (24h) purges the tombstone early -> EQP-003 becomes a Zombie Record (raise delete.retention.ms > max downtime, rebuild from offset 0 if missed); (c) compact,delete 7d wipes unchanged active devices -> use pure compact|||(a) Chỉ value = null là Tombstone (\"{}\" sống mãi); (b) nghỉ 36 giờ > delete.retention.ms (24 giờ) làm xoá sớm tombstone -> EQP-003 thành Zombie Record (tăng delete.retention.ms > cửa sổ bảo trì, lỡ thì dựng lại từ offset 0); (c) compact,delete 7 ngày xoá luôn thiết bị đang sống ít sửa -> dùng compact thuần"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: (a) Kafka's Log Cleaner ONLY recognizes a record with a non-null key and value = null as a Tombstone (deletion marker); sending \"\" or \"{}\" is a valid non-null byte payload that compaction preserves forever (so A is wrong). (b) Tombstones are NOT tracked per consumer group (so B is wrong). Because EQP-003 is decommissioned right after Consumer C shuts down, C still has the old EQP-003 entry in its local store and has not read the tombstone yet. Since the tombstone's segment has closed (compaction never compacts the Active Segment), the first compaction pass sets the delete horizon (pass1 + delete.retention.ms = 24h), and the second pass (>24h later, while C is still down during its 36h outage) purges the tombstone completely. When C wakes up at hour 36, the tombstone is gone, so C receives 0 deletion events and keeps EQP-003 forever in its local state store as a Zombie Record! Fix by raising delete.retention.ms above the longest expected outage (e.g. 48h-7d), and recover an already-affected consumer by clearing its local store and rebuilding from offset 0. (c) Under hybrid cleanup.policy=compact,delete, retention.ms does NOT spare the latest record per key — it deletes entire closed segments whose maxTimestamp exceeds 7 days, wiping active lab devices that simply had no edits that week (so C is wrong). Use pure cleanup.policy=compact for permanent entity catalogs, reserving compact,delete strictly for temporary TTL state.|||D đúng: (a) Log Cleaner của Kafka CHỈ nhận diện bản ghi có key khác null và value = null là Tombstone (bia mộ đánh dấu xoá); gửi \"\" hay \"{}\" vẫn là mảng byte hợp lệ khác null nên compaction sẽ giữ mãi mãi (nên A sai). (b) Kafka KHÔNG theo dõi từng consumer group để giữ Tombstone (nên B sai). Vì EQP-003 bị thanh lý ngay sau khi Consumer C tắt, C vẫn đang giữ bản ghi EQP-003 cũ trong kho cục bộ và chưa từng đọc tombstone. Do segment chứa tombstone đã đóng (Log Cleaner không bao giờ nén Active Segment), lượt nén đầu tiên đóng mốc delete horizon (thời điểm nén 1 + delete.retention.ms = 24 giờ), rồi lượt nén thứ hai (cách nhau hơn 24 giờ, trong lúc C vẫn tắt suốt 36 giờ) xoá sạch tombstone. Khi C tỉnh dậy ở giờ thứ 36, tombstone đã biến mất nên C nhận 0 tín hiệu xoá và giữ EQP-003 sống ma mãi trong bảng trạng thái cục bộ (Zombie Record)! Phải nâng delete.retention.ms dài hơn cửa sổ bảo trì lớn nhất (vd 48 giờ-7 ngày), và nếu đã lỡ thì xoá kho cục bộ rồi dựng lại từ offset 0. (c) Với chính sách lai cleanup.policy=compact,delete, retention.ms KHÔNG hề chừa lại bản ghi mới nhất của từng key — nó xoá nguyên cả segment đã đóng có maxTimestamp vượt 7 ngày, làm bay màu luôn các thiết bị đang hoạt động chỉ vì tuần đó không sửa đổi (nên C sai). Danh mục thực thể dài hạn phải dùng cleanup.policy=compact thuần, chỉ dùng compact,delete cho trạng thái tạm có hạn sử dụng (TTL)."
          }
        ]
      },
    },
  ],
};
