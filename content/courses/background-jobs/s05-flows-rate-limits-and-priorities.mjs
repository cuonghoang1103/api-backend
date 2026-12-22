/**
 * background-jobs — Chapter 5 — Flows, rate limits and priorities / Chương 5 — Luồng việc, giới hạn tần suất và ưu tiên
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-background-jobs/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T12:32. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 5 — Flows, rate limits and priorities|||Chương 5 — Luồng việc, giới hạn tần suất và ưu tiên",
  description: "Việc nhiều bước và gọi API bên ngoài có giới hạn.",
  lessons: [
    {
      title: "5.1 — Parent–child flows|||5.1 — Luồng cha–con",
      slug: "job-5-1-flow",
      type: "LESSON",
      isFreePreview: true,
      description: "Điều phối việc nền nhiều bước với FlowProducer trong BullMQ 5: chờ con xong qua trạng thái waiting-children, gom kết quả bằng getChildrenValues(), xử lý con thất bại và tạo flow động với moveToWaitingChildren().",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Flows, rate limits and priorities</span>
<h2>Parent–child flows: wait for every sub-job, then gather their results without polling loops</h2>
<p class="lead">Real background workflows rarely fit inside a single isolated job. When a student finishes a lab session in <strong>LabFlow Notify</strong>, the backend has to resize multiple evidence photos, render a handover PDF, and only <em>after</em> every piece finishes assemble the bundle and email the confirmation. In this lesson you will master BullMQ 5's <code>FlowProducer</code>, inspect the exact Redis keys behind <code>waiting-children</code>, choose the right child-failure policy so parents never stall forever, build dynamic flows with <code>moveToWaitingChildren()</code> + <code>WaitingChildrenError</code>, and know exactly where BullMQ flows end and sagas or DAG engines begin.</p>

<div class="callout ok"><p>↪ Already covered on this site (we will not repeat these basics):</p>
<ul>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Lesson 13.2: BullMQ basics</a> — core <code>Queue</code>/<code>Worker</code> setup and what a job looks like inside Redis.</li>
  <li><a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing — Lesson 5.3: Background jobs</a> — media job states, retries, and cleaning up orphan files.</li>
</ul>
<p>Building directly on the <code>waiting-children</code> state and small-payload discipline from Chapter 1, this lesson dives deep into <code>FlowProducer</code>, child-failure policies, dynamic flows, and multi-level trees.</p></div>
<p>If you want a quick refresher on how BullMQ transitions between all seven states or why return values must stay tiny before diving into flows, revisit <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1 (The life of a job)</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3 (Job data and results)</a>.</p>

<h3>1. Why you should not use Promise.all or polling loops — and the restaurant combo-tray model</h3>
<p>Picture a busy restaurant kitchen preparing a <strong>combo meal</strong> for Table 5: a grilled main dish (Station A), fries (Station B), and an iced tea (Station C). The expediter does <em>not</em> stand at the grill holding a tray until all three dishes are done, nor does one chef run back and forth between three stations doing everything one by one. Instead, the kitchen puts a master ticket ("Combo #5 — waiting on 3 items") on the assembly rail, sends three separate tickets to Stations A, B, and C, and each station cooks in parallel. Whenever a station finishes an item, it places the plate on the tray and crosses that item off the master ticket. The moment the <strong>last</strong> line is crossed off, the bell rings and the packing worker grabs the completed tray and delivers it.</p>

<p>That combo tray is the exact mental model of a <strong>parent–child flow (fan-out / fan-in)</strong> in BullMQ 5. Beginners building their first Node.js capstone (such as an FPTU SWP391 project) usually try three workarounds before discovering <code>FlowProducer</code> — and every one of them breaks under real load:</p>

<ul>
  <li><strong>Running <code>await Promise.all(...)</code> inside the HTTP request:</strong> The request stays open while photos resize and PDFs render. On a real site behind Cloudflare (such as <code>cuongthai.com</code>, where Cloudflare cuts requests with HTTP 524 if the origin does not respond within roughly two minutes — default 125 seconds), a burst of uploads or one slow image immediately drops the connection and leaves half-finished work behind.</li>
  <li><strong>Stuffing every step into one giant worker job:</strong> If photo #1 and #2 succeed and the PDF renderer throws a transient error, retrying the monolithic job re-runs photo #1 and #2 all over again — wasting CPU and breaking separation between CPU-bound media queues and I/O-bound email queues.</li>
  <li><strong>Letting a parent worker <code>while (true) await sleep(2000)</code> and poll the database:</strong> That ties up a precious worker <code>concurrency</code> slot doing nothing, burns database read queries and connections, and risks being interrupted mid-wait during a deploy or restart. (Note: because <code>await sleep(...)</code> is asynchronous, it does not block the event loop and BullMQ keeps renewing the job lock via <code>lockRenewTime</code> — lock expiration only happens when <em>synchronous</em> CPU-heavy code blocks the event loop — yet polling still wastes worker slots and hammers the database.)</li>
</ul>

<p>With BullMQ's <code>FlowProducer</code>, the parent job holds <strong>zero worker slots</strong> while waiting. It rests quietly in Redis inside a Sorted Set called <code>:waiting-children</code> while child jobs run independently — even across <em>different queues</em> with different <code>concurrency</code> limits, retry policies, and worker containers. When the last child finishes, an atomic Redis Lua script moves the parent into <code>:wait</code> so a worker wakes up and reads every child's result in a single call.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Fan-out</span><span class="lz-t">Atomic tree enqueue</span><span class="lz-d"><code>flowProducer.add()</code> executes one Redis <code>MULTI/EXEC</code> transaction: the parent enters <code>:waiting-children</code>, each child enters its own queue's <code>:wait</code>, and child keys are recorded in <code>:&lt;parentId&gt;:dependencies</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Parallel work</span><span class="lz-t">Specialized workers run children</span><span class="lz-d">Media workers and PDF workers process children in parallel, each with its own concurrency and retry/backoff settings. The parent consumes zero worker slots.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Check-off</span><span class="lz-t">Copy return value &amp; remove dependency</span><span class="lz-d">As each child completes, BullMQ's Lua script writes its JSON <code>returnvalue</code> into the parent's <code>HASH :processed</code> and removes that child from <code>SET :dependencies</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Fan-in</span><span class="lz-t">Parent wakes up &amp; gathers results</span><span class="lz-d">When <code>SET :dependencies</code> becomes empty, BullMQ automatically promotes the parent to <code>:wait</code>. The parent worker calls <code>await job.getChildrenValues()</code> and finalizes the workflow.</span></div>
</div>

<h3>2. FlowProducer under the microscope: atomic enqueue, Redis keys at 3 checkpoints, and getChildrenValues()</h3>
<p>Before inspecting Redis keys, keep two Redis primitives in mind — BullMQ relies on both to keep parent–child state consistent:</p>
<ul>
  <li><strong><code>MULTI/EXEC</code> (Redis transaction):</strong> bundles multiple Redis commands so they run back-to-back as one atomic batch — either all commands succeed together or none take effect.</li>
  <li><strong>Lua script:</strong> a small script executed directly inside Redis from start to finish without any other client interleaving commands in the middle.</li>
</ul>

<p>With those two primitives clear, look at what BullMQ actually stores in Redis. Every parent–child relationship is maintained by four concrete Redis structures inside your configured <code>prefix</code> (for LabFlow Notify we use <code>prefix: 'labflow'</code>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">ZSET &lt;prefix&gt;:&lt;parentQueue&gt;:waiting-children</span><span class="lz-v">Index of parent job IDs that cannot run yet because at least one child is unfinished. Workers never pop jobs from this set.</span></div>
  <div class="lz-layer"><span class="lz-k">SET &lt;prefix&gt;:&lt;parentQueue&gt;:&lt;parentId&gt;:dependencies</span><span class="lz-v">The remaining checklist: fully-qualified child job keys formatted as <code>&lt;prefix&gt;:&lt;childQueue&gt;:&lt;childId&gt;</code>. When cardinality hits 0, the parent promotes to <code>:wait</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">HASH &lt;prefix&gt;:&lt;parentQueue&gt;:&lt;parentId&gt;:processed</span><span class="lz-v">The combo tray: maps each completed child key (<code>&lt;prefix&gt;:&lt;childQueue&gt;:&lt;childId&gt;</code>) to its JSON-serialized <code>returnvalue</code>. This is what <code>job.getChildrenValues()</code> reads.</span></div>
  <div class="lz-layer"><span class="lz-k">HASH &lt;prefix&gt;:&lt;parentQueue&gt;:&lt;parentId&gt;:failed</span><span class="lz-v">Ignored-failure log: when a child fails with <code>ignoreDependencyOnFailure: true</code> (or <code>continueParentOnFailure: true</code>), its failure reason is recorded here for <code>job.getIgnoredChildrenFailures()</code>.</span></div>
</div>

<p>Notice an important detail you can verify right in <code>node_modules/bullmq/dist/esm/classes/flow-producer.js</code>: <code>flowProducer.add()</code> wraps all node insertions inside <code>client.multi()</code> and executes them with <code>multi.exec()</code>. That guarantees <strong>atomic tree creation</strong> — either the entire parent–child tree lands in Redis, or none of it does. You never end up with orphan children running when creating the parent failed (or a parent stuck waiting for children that were never enqueued).</p>

<p>Let us run <strong>Demo 1</strong> (<code>chay/job-5-1-flow/01-basic-flow-redis-keys.mjs</code>) against a real local <code>redis-server</code> for a <strong>LabFlow Notify</strong> checkout bundle (<code>BK-5101</code>): 2 photo resize jobs on <code>lf-51-media</code> + 1 handover PDF job on <code>lf-51-pdf</code>, feeding into 1 parent job on <code>lf-51-bundle</code>. We pause to inspect the Redis keys at three checkpoints.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-1-flow/01-basic-flow-redis-keys.mjs (core excerpt)</span>
import { FlowProducer, Queue, Worker, QueueEvents } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18631;
const PREFIX = 'labflow';
const Q_BUNDLE = 'lf-51-bundle';
const Q_MEDIA = 'lf-51-media';
const Q_PDF = 'lf-51-pdf';

const r = await batRedisTam(PORT);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const flowProducer = new FlowProducer({ connection, prefix: PREFIX });

<span class="tok-comment">// Enqueue the whole 2-level tree atomically via MULTI/EXEC</span>
const tree = await flowProducer.add({
  name: 'finalize-checkout',
  queueName: Q_BUNDLE,
  data: { bookingId: 'BK-5101', student: 'cuong.fptu' },
  opts: { jobId: 'bundle-BK-5101' },
  children: [
    {
      name: 'resize-photo',
      queueName: Q_MEDIA,
      data: { bookingId: 'BK-5101', file: 'oscilloscope-before.jpg' },
      opts: { jobId: 'photo-1' },
    },
    {
      name: 'resize-photo',
      queueName: Q_MEDIA,
      data: { bookingId: 'BK-5101', file: 'oscilloscope-after.jpg' },
      opts: { jobId: 'photo-2' },
    },
    {
      name: 'render-handover-pdf',
      queueName: Q_PDF,
      data: { bookingId: 'BK-5101', room: 'Lab-DE-304' },
      opts: { jobId: 'pdf-BK-5101' },
    },
  ],
});

<span class="tok-comment">// Parent worker wakes up ONLY after all 3 children complete</span>
const wBundle = new Worker(
  Q_BUNDLE,
  async (job) =&gt; {
    const childrenValues = await job.getChildrenValues();
    const sortedKeys = Object.keys(childrenValues).sort();
    const thumbs = sortedKeys.filter((k) =&gt; k.includes(Q_MEDIA)).map((k) =&gt; childrenValues[k].thumbKey);
    const pdfKey = sortedKeys.filter((k) =&gt; k.includes(Q_PDF)).map((k) =&gt; childrenValues[k].pdfKey)[0];
    return { bookingId: job.data.bookingId, status: 'READY_TO_EMAIL', photoCount: thumbs.length, pdfKey };
  },
  { connection, prefix: PREFIX },
);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — exact completion order between concurrent children can vary slightly across runs; on Node 22 LTS run <code>node chay/job-5-1-flow/01-basic-flow-redis-keys.mjs</code> directly with no flags):</p>

<div class="out">Da nap flow: parent=lf-51-bundle:bundle-BK-5101, children=3
Trang thai cha ban dau: waiting-children
getDependenciesCount() ban dau: {"processed":0,"unprocessed":3,"ignored":0,"failed":0}

=== MOC 1: Sau flowProducer.add() (chua bat worker) ===
  ZSET  labflow:lf-51-bundle:waiting-children = ["bundle-BK-5101"]
  LIST  labflow:lf-51-bundle:wait             = []
  LIST  labflow:lf-51-media:wait              = ["photo-2","photo-1"]
  LIST  labflow:lf-51-pdf:wait                = ["pdf-BK-5101"]
  SET   ...:bundle-BK-5101:dependencies            = ["labflow:lf-51-media:photo-1","labflow:lf-51-media:photo-2","labflow:lf-51-pdf:pdf-BK-5101"]
  HASH  ...:bundle-BK-5101:processed keys          = []
  ZSET  labflow:lf-51-bundle:completed        = []
[worker:pdf]    xong pdf-BK-5101 cho Lab-DE-304

Trang thai cha sau khi 1/3 con xong: waiting-children
getDependenciesCount() luc giua: {"processed":1,"unprocessed":2,"ignored":0,"failed":0}

=== MOC 2: 1 con PDF xong, 2 con anh chua chay ===
  ZSET  labflow:lf-51-bundle:waiting-children = ["bundle-BK-5101"]
  LIST  labflow:lf-51-bundle:wait             = []
  LIST  labflow:lf-51-media:wait              = ["photo-2","photo-1"]
  LIST  labflow:lf-51-pdf:wait                = []
  SET   ...:bundle-BK-5101:dependencies            = ["labflow:lf-51-media:photo-1","labflow:lf-51-media:photo-2"]
  HASH  ...:bundle-BK-5101:processed keys          = ["labflow:lf-51-pdf:pdf-BK-5101"]
  ZSET  labflow:lf-51-bundle:completed        = []
[worker:media]  xong photo-1 (oscilloscope-before.jpg) trong 80ms
[worker:media]  xong photo-2 (oscilloscope-after.jpg) trong 140ms

[worker:bundle] CHA DUOC DANH THUC: bundle-BK-5101
  &lt;- labflow:lf-51-media:photo-1 =&gt; {"thumbKey":"r2://labflow/thumbs/oscilloscope-before.jpg","width":800}
  &lt;- labflow:lf-51-media:photo-2 =&gt; {"thumbKey":"r2://labflow/thumbs/oscilloscope-after.jpg","width":800}
  &lt;- labflow:lf-51-pdf:pdf-BK-5101 =&gt; {"pdfKey":"r2://labflow/BK-5101/handover.pdf","pages":2}

Ket qua cuoi cua cha: {"bookingId":"BK-5101","status":"READY_TO_EMAIL","photoCount":2,"pdfKey":"r2://labflow/BK-5101/handover.pdf"}

=== MOC 3: Tat ca con va cha da completed ===
  ZSET  labflow:lf-51-bundle:waiting-children = []
  LIST  labflow:lf-51-bundle:wait             = []
  LIST  labflow:lf-51-media:wait              = []
  LIST  labflow:lf-51-pdf:wait                = []
  SET   ...:bundle-BK-5101:dependencies            = []
  HASH  ...:bundle-BK-5101:processed keys          = ["labflow:lf-51-media:photo-1","labflow:lf-51-media:photo-2","labflow:lf-51-pdf:pdf-BK-5101"]
  ZSET  labflow:lf-51-bundle:completed        = ["bundle-BK-5101"]</div>

<p>Read those three checkpoints carefully — everything mysterious about BullMQ flows disappears in ten seconds:</p>
<ol>
  <li><strong>At Checkpoint 1</strong>, <code>lf-51-bundle:wait</code> is empty while <code>lf-51-bundle:waiting-children</code> holds <code>bundle-BK-5101</code>. Meanwhile the three children are already sitting in two separate queues (<code>lf-51-media:wait</code> and <code>lf-51-pdf:wait</code>).</li>
  <li><strong>At Checkpoint 2</strong>, the PDF child finishes first. Immediately <code>labflow:lf-51-pdf:pdf-BK-5101</code> moves out of <code>:dependencies</code> (leaving 2 items) and into <code>HASH :processed</code>. The parent stays in <code>waiting-children</code> because <code>unprocessed</code> is still 2.</li>
  <li><strong>At Checkpoint 3</strong>, both photo jobs run concurrently (<code>concurrency: 2</code>). The instant <code>photo-2</code> finishes, <code>:dependencies</code> hits empty, BullMQ promotes <code>bundle-BK-5101</code> to <code>:wait</code>, and the parent reads all three results via <code>await job.getChildrenValues()</code>.</li>
</ol>

<div class="callout warn"><p><strong>Three runtime rules to remember about <code>getChildrenValues()</code> and parent wake-up:</strong> (1) <em>No guaranteed key order:</em> Redis Hashes are unordered maps and children finish in arbitrary order, so never rely on <code>Object.values(childrenValues)[0]</code> — identify each child by its queue name prefix, deterministic <code>jobId</code>, or an explicit <code>type</code> / <code>kind</code> field. (2) <em>Fresh execution from line 1:</em> whenever BullMQ wakes a parent out of <code>waiting-children</code>, the Worker invokes the parent processor function from the very top (which becomes essential for dynamic flows in Section 4). (3) <em>Direct children only:</em> <code>job.getChildrenValues()</code> reads only this parent's own <code>HASH :processed</code> — it never includes grandchildren from deeper levels (we will see this in the 3-level tree in Section 5).</p></div>

<h3>3. When a child job fails: 5 survival policies so the parent never stalls forever</h3>
<p>First, remember how retries and delivery guarantees interact with flows:</p>
<ul>
  <li><strong>Retries happen before parent policies fire:</strong> if a child has <code>attempts: 3</code> and fails on attempt 1, it simply moves to <code>:delayed</code> and retries as you learned in <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a>. The parent stays calmly in <code>waiting-children</code>. Child-failure policies only trigger <strong>after a child exhausts all attempts (or throws <code>UnrecoverableError</code>) and enters the final <code>failed</code> state</strong>.</li>
  <li><strong>Every child job is still at-least-once:</strong> because a child can retry or stall (for example, a worker crashes right after uploading a thumbnail to R2 or inserting a database row, before reporting completion to Redis — see <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Lesson 3.1</a>), a child can run twice. Make <strong>every child's side effects idempotent</strong> (deterministic R2 keys so overwrite is safe, unique DB constraints / <code>ON CONFLICT</code>, or email idempotency keys — see <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>), not just the parent's final aggregation step. Because <code>HASH :processed</code> is keyed by <code>&lt;prefix&gt;:&lt;childQueue&gt;:&lt;childId&gt;</code>, a second completion overwrites that single field with the latest return value — the parent sees one entry in <code>getChildrenValues()</code>, even though the child's external side effect ran twice.</li>
</ul>

<p>Now ask the most important question in flow design: <em>what happens when one child dies permanently?</em> In BullMQ 5 (verified directly in <code>types/job-options.d.ts</code> and <code>moveChildFromDependenciesIfNeeded.lua</code>), you have <strong>five distinct behaviors</strong>, controlled by boolean flags placed on the <strong>child job's <code>opts</code></strong>:</p>

<table>
  <thead>
    <tr>
      <th>Policy (on child <code>opts</code>)</th>
      <th>What happens to parent when child permanently fails</th>
      <th>What parent reads</th>
      <th>When to use</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Default</strong> (no flag)</td>
      <td>Parent stays in <code>waiting-children</code> <strong>indefinitely</strong> until an operator calls <code>child.retry()</code> (and it succeeds) or calls <code>child.removeChildDependency()</code>.</td>
      <td>Parent does not run yet.</td>
      <td>Manual-intervention workflows where a human fixes the failed child and retries it (e.g., billing export missing a tax ID).</td>
    </tr>
    <tr>
      <td><code>failParentOnFailure: true</code></td>
      <td>Parent moves to <code>failed</code>; to cascade further up to a grandparent in a multi-level tree, the parent itself must also set <code>failParentOnFailure: true</code>.</td>
      <td>Parent never runs; <code>failedReason</code> names the failed child key.</td>
      <td>All-or-nothing workflows where partial output is useless (e.g., a signed legal contract PDF requiring every page).</td>
    </tr>
    <tr>
      <td><code>ignoreDependencyOnFailure: true</code></td>
      <td>Child moves out of <code>:dependencies</code> into parent's <code>HASH :failed</code>. Parent waits for remaining children, then runs.</td>
      <td><code>getChildrenValues()</code> + <code>getIgnoredChildrenFailures()</code>.</td>
      <td><strong>Partial-success workflows</strong> (most common): 1 corrupt photo out of 3 should not block checkout — finish and flag "1 photo needs retake".</td>
    </tr>
    <tr>
      <td><code>removeDependencyOnFailure: true</code></td>
      <td>Child is silently removed from <code>:dependencies</code> without writing to <code>HASH :failed</code>. Parent runs after remaining children finish.</td>
      <td><code>getChildrenValues()</code> only; <code>getIgnoredChildrenFailures()</code> is empty.</td>
      <td>Best-effort optional enrichments (e.g., optional preview thumbnail or analytics tag where error text is unneeded).</td>
    </tr>
    <tr>
      <td><code>continueParentOnFailure: true</code></td>
      <td>Child error is written to <code>HASH :failed</code> and parent wakes up <strong>immediately</strong> without waiting for other slow/delayed children.</td>
      <td><code>getIgnoredChildrenFailures()</code> + whichever children already finished.</td>
      <td>Fail-fast cleanup or fallback orchestration (watch out for still-<code>active</code> siblings — Trap 2 below!).</td>
    </tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Need a human to fix the error and re-run the child?</div><div class="lz-nsub">Use <strong>Default (no flag)</strong> and do <em>not</em> set <code>removeOnFail: true</code>. Once fixed, call <code>await failedChild.retry()</code> — when it succeeds, BullMQ automatically unblocks and wakes the parent.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Need ALL children to succeed (1 failure invalidates the whole result)?</div><div class="lz-nsub">Set <code>failParentOnFailure: true</code> on each required child (and on middle nodes too if you want failure to propagate to a grandparent).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Partial success is fine — do you need the failure reasons?</div><div class="lz-nsub"><strong>Yes</strong> → <code>ignoreDependencyOnFailure: true</code> (read via <code>getIgnoredChildrenFailures()</code>). <strong>No (optional step)</strong> → <code>removeDependencyOnFailure: true</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Need the parent to wake IMMEDIATELY on first failure to abort queued/delayed siblings?</div><div class="lz-nsub">Set <code>continueParentOnFailure: true</code> and call <code>removeUnprocessedChildren()</code> — only when sibling jobs are waiting/delayed, not already <code>active</code>.</div></div></div>
</div>

<p><strong>How rescuing a stuck parent with <code>child.retry()</code> works:</strong> In the default mode (no failure flag), calling <code>await failedChild.retry()</code> on a failed child moves it back to <code>:wait</code>; as soon as a worker completes it, BullMQ records its result in <code>HASH :processed</code>, removes it from <code>:dependencies</code>, and automatically wakes the stuck parent (demonstrated in Scenario A2 below). <strong>Critical prerequisite:</strong> never set <code>removeOnFail: true</code> on children if you plan to rescue flows via <code>child.retry()</code> — deleting the failed job leaves nothing to retry!</p>

<p><strong>BullMQ 5 API note:</strong> Always use <code>await job.getIgnoredChildrenFailures()</code> to inspect ignored child errors. The older method name <code>job.getFailedChildrenValues()</code> is marked <code>@deprecated</code> in <code>bullmq@5.81.6</code> (<code>classes/job.d.ts</code>) and scheduled for removal in BullMQ v6.</p>

<p>Let us prove all five policies — including rescuing a stuck parent via <code>child.retry()</code>, inspecting Redis <code>HASH :failed</code> directly for both <code>ignoreDependencyOnFailure</code> and <code>continueParentOnFailure</code>, and reproducing the <code>active</code>-sibling crash (Scenario E2) — in <strong>Demo 2</strong> (<code>chay/job-5-1-flow/02-child-failure-policies.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-1-flow/02-child-failure-policies.mjs (core excerpt)</span>
const wParent = new Worker(
  qParent,
  async (job) =&gt; {
    const values = await job.getChildrenValues();
    const ignored = await job.getIgnoredChildrenFailures();
    const counts = await job.getDependenciesCount();
    console.log(&#96;  [parent] CHAY! ok=&#36;{Object.keys(values).length}, ignored=&#36;{Object.keys(ignored).length}, counts=&#36;{JSON.stringify(counts)}&#96;);
    if (counts.unprocessed &gt; 0) {
      <span class="tok-comment">// Only removes waiting/delayed children — NOT currently active ones!</span>
      await job.removeUnprocessedChildren();
    }
    return { okCount: Object.keys(values).length, failedCount: Object.keys(ignored).length };
  },
  { connection, prefix: PREFIX },
);</code></pre>

<div class="out">=== Kich ban A1: Mac dinh (khong dat co) -&gt; cuu bang removeChildDependency() ===
  Trang thai cha sau 220ms: waiting-children (parentRan=false)
  Cha bi ket! getDependenciesCount() =&gt; {"processed":1,"unprocessed":1,"ignored":0,"failed":0}
  [parent] CHAY! ok=1, ignored=0, counts={"processed":1,"unprocessed":0,"ignored":0,"failed":0}
  Sau khi goi badChild.removeChildDependency() -&gt; cha duoc giai thoat!
  Trang thai cha ket thuc: completed

=== Kich ban A2: Mac dinh (khong dat co) -&gt; cuu bang child.retry() ===
  Trang thai cha sau 220ms: waiting-children (parentRan=false)
  Cha bi ket! Goi badChild.retry() tren con da failed (khong dung removeOnFail: true)...
  [parent] CHAY! ok=2, ignored=0, counts={"processed":2,"unprocessed":0,"ignored":0,"failed":0}
  Sau khi badChild.retry() thanh cong -&gt; cha tu dong go ket va chay voi du 2 con!
  Trang thai cha ket thuc: completed

=== Kich ban B: failParentOnFailure: true ===
  Trang thai cha sau 220ms: failed (parentRan=false)
  failedReason cua cha: child labflow:lf-51-c-fpof:c-bad-lf-51-p-fpof failed
  [wParent error/failed] failed-event: child labflow:lf-51-c-fpof:c-bad-lf-51-p-fpof failed
  Trang thai cha ket thuc: failed

=== Kich ban C: ignoreDependencyOnFailure: true ===
  [parent] CHAY! ok=1, ignored=1, counts={"processed":1,"unprocessed":0,"ignored":1,"failed":0}
  [parent] getIgnoredChildrenFailures() =&gt; {"labflow:lf-51-c-idof:c-bad-lf-51-p-idof":"Anh hong dinh dang: corrupt.heic"}
  [redis]  HASH labflow:lf-51-p-idof:p-lf-51-p-idof:failed =&gt; {"labflow:lf-51-c-idof:c-bad-lf-51-p-idof":"Anh hong dinh dang: corrupt.heic"}
  Trang thai cha sau 220ms: completed (parentRan=true)
  Trang thai cha ket thuc: completed

=== Kich ban D: removeDependencyOnFailure: true ===
  [parent] CHAY! ok=1, ignored=0, counts={"processed":1,"unprocessed":0,"ignored":0,"failed":0}
  Trang thai cha sau 220ms: completed (parentRan=true)
  Trang thai cha ket thuc: completed

=== Kich ban E1: continueParentOnFailure: true (con kia dang delayed 2000ms) ===
  [parent] CHAY! ok=0, ignored=1, counts={"processed":0,"unprocessed":1,"ignored":1,"failed":0}
  [parent] getIgnoredChildrenFailures() =&gt; {"labflow:lf-51-c-cpof:c-bad-lf-51-p-cpof":"Anh hong dinh dang: corrupt.heic"}
  [redis]  HASH labflow:lf-51-p-cpof:p-lf-51-p-cpof:failed =&gt; {"labflow:lf-51-c-cpof:c-bad-lf-51-p-cpof":"Anh hong dinh dang: corrupt.heic"}
  [parent] Sau removeUnprocessedChildren() -&gt; counts={"processed":0,"unprocessed":0,"ignored":1,"failed":0}
  Trang thai cha sau 220ms: completed (parentRan=true)
  Trang thai cha ket thuc: completed

=== Kich ban E2: continueParentOnFailure: true (con kia dang ACTIVE 500ms) ===
  [parent] CHAY! ok=0, ignored=1, counts={"processed":0,"unprocessed":1,"ignored":1,"failed":0}
  [parent] getIgnoredChildrenFailures() =&gt; {"labflow:lf-51-c-cpof-act:c-bad-lf-51-p-cpof-act":"Anh hong dinh dang: corrupt.heic"}
  [parent] Sau removeUnprocessedChildren() -&gt; counts={"processed":0,"unprocessed":1,"ignored":1,"failed":0}
  Trang thai cha sau 250ms: failed (parentRan=true)
  failedReason cua cha: Job p-lf-51-p-cpof-act has pending dependencies. moveToFinished
  [wParent error/failed] Job p-lf-51-p-cpof-act has pending dependencies. moveToFinished | failed-event: Job p-lf-51-p-cpof-act has pending dependencies. moveToFinished
  Trang thai cha ket thuc: failed</div>

<div class="pitfall co-tieu-de"><p><strong>Trap 1 — forgetting a failure policy freezes parents silently forever.</strong> Look at Scenarios A1 and A2: with default options, the parent does <em>not</em> move to <code>failed</code> — it quietly sits in <code>waiting-children</code> with <code>unprocessed: 1</code>. Your "failed job" alerts stay completely silent unless you monitor the age of <code>:waiting-children</code>! Always pick an explicit policy on every child — and if you intentionally choose the default manual-rescue mode, never set <code>removeOnFail: true</code> on children so you can still call <code>child.retry()</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap 2 — <code>continueParentOnFailure: true</code> fails when a sibling child is currently <code>active</code>.</strong> Compare Scenario E1 (sibling is <code>delayed</code> for 2000 ms) with Scenario E2 (sibling is already <code>active</code> for 500 ms). In E2, <code>job.removeUnprocessedChildren()</code> <strong>cannot remove an active locked job</strong>, so <code>unprocessed</code> stays at <code>1</code>. When the parent returns to complete, BullMQ rejects <code>moveToFinished</code> with the real error shown above: <code>Job p-lf-51-p-cpof-act has pending dependencies. moveToFinished</code>! If you want the parent to wait cleanly for already-running siblings while capturing failures, use <code>ignoreDependencyOnFailure: true</code> instead.</p></div>

<h3>4. Dynamic flows (moveToWaitingChildren + WaitingChildrenError): when you do not know the children up front</h3>
<p><code>FlowProducer.add()</code> is great when you already know the exact list of children at enqueue time. But what if you do <strong>not</strong> know how many children exist until the parent starts working? Consider <strong>LabFlow Notify</strong> when a student clicks "Submit checkout" for session <code>SES-510</code>: the API only enqueues <code>{ sessionId: 'SES-510', step: 'DISCOVER' }</code> so the HTTP response returns in a few milliseconds. Only when the orchestrator worker queries PostgreSQL (or unzips an archive, or calls an external paginated API) does it discover that this session has 3 photos — or 12, or 0.</p>

<p>BullMQ 5 solves this cleanly with a <strong>step-machine pattern</strong> using two primitives on the active parent job:</p>
<ol>
  <li>Add children dynamically via <code>childQueue.add()</code> or <code>childQueue.addBulk()</code>, passing <code>opts: { parent: { id: job.id, queue: job.queueQualifiedName } }</code>. Notice <code>job.queueQualifiedName</code> — BullMQ builds the exact <code>&lt;prefix&gt;:&lt;queueName&gt;</code> string for you so you never mis-format it by hand.</li>
  <li>Persist the next phase with <code>await job.updateData({ ...job.data, step: 'AGGREGATE' })</code> <em>before</em> pausing.</li>
  <li>Call <code>const shouldWait = await job.moveToWaitingChildren(token)</code>, where <code>token</code> is the <strong>second argument</strong> of your Worker processor <code>async (job, token) =&gt; { ... }</code>. If <code>shouldWait</code> returns <code>true</code>, you <strong>must</strong> <code>throw new WaitingChildrenError()</code> so the Worker releases its lock without marking the job completed or failed. If <code>shouldWait</code> returns <code>false</code>, all children finished before you even paused — fall straight through into <code>AGGREGATE</code>!</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Parent runs step = DISCOVER</div><div class="lz-nsub">Queries the database (SQLite/PostgreSQL) for <code>sessionId = SES-510</code> and discovers 3 uploaded evidence photos.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Spawn N children with parent pointer</div><div class="lz-nsub">Calls <code>qResize.addBulk(...)</code> with deterministic <code>jobId</code>s and <code>opts.parent = { id: job.id, queue: job.queueQualifiedName }</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Update step &amp; call moveToWaitingChildren(token)</div><div class="lz-nsub">Saves <code>step: 'AGGREGATE'</code> into job data, moves itself to <code>:waiting-children</code>, and throws <code>new WaitingChildrenError()</code> if <code>shouldWait === true</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Parent sleeps (0 worker slots) while children run</div><div class="lz-nsub">The resize worker processes all 3 thumbnails concurrently and records each result in the parent's <code>:processed</code> hash.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Parent wakes up in step = AGGREGATE</div><div class="lz-nsub">BullMQ re-enqueues the parent automatically. It skips <code>DISCOVER</code>, reads <code>getChildrenValues()</code>, writes the final report to the database, and completes.</div></div></div>
</div>

<p>Let us run <strong>Demo 3</strong> (<code>chay/job-5-1-flow/03-dynamic-children-step-machine.mjs</code>), combining Node's built-in <code>node:sqlite</code> (<code>DatabaseSync</code>, available without flags since Node 22.13) with BullMQ 5 dynamic children and inspecting the completed tree via <code>flowProducer.getFlow()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-1-flow/03-dynamic-children-step-machine.mjs (core excerpt)</span>
import { Queue, Worker, QueueEvents, FlowProducer, WaitingChildrenError } from 'bullmq';

const wOrch = new Worker(
  Q_ORCH,
  async (job, token) =&gt; {
    const step = job.data.step ?? 'DISCOVER';
    console.log(&#96;[worker:orch]   job=&#36;{job.id} chay step=&#36;{step}&#96;);

    if (step === 'DISCOVER') {
      const photos = db
        .prepare('SELECT id, file_name, bytes FROM checkout_photos WHERE session_id = ? ORDER BY id')
        .all(job.data.sessionId);

      await qResize.addBulk(
        photos.map((p) =&gt; ({
          name: 'make-thumb',
          data: { photoId: p.id, fileName: p.file_name, bytes: p.bytes },
          opts: {
            jobId: &#96;dyn-&#36;{job.data.sessionId}-p&#36;{p.id}&#96;,
            parent: { id: job.id, queue: job.queueQualifiedName },
          },
        })),
      );

      await job.updateData({ ...job.data, step: 'AGGREGATE', expectedCount: photos.length });

      const shouldWait = await job.moveToWaitingChildren(token);
      if (shouldWait) {
        throw new WaitingChildrenError();
      }
    }

    const values = await job.getChildrenValues();
    const items = Object.values(values).sort((a, b) =&gt; a.photoId - b.photoId);
    const totalThumbBytes = items.reduce((s, x) =&gt; s + x.thumbBytes, 0);
    db.prepare(
      'INSERT OR REPLACE INTO checkout_reports (session_id, total_photos, total_thumb_bytes, status) VALUES (?, ?, ?, ?)',
    ).run(job.data.sessionId, items.length, totalThumbBytes, 'DONE');
    return { sessionId: job.data.sessionId, photoCount: items.length, totalThumbBytes };
  },
  { connection, prefix: PREFIX },
);</code></pre>

<div class="out">[worker:orch]   job=orch-SES-510 chay step=DISCOVER
[worker:orch]   Tim thay 3 anh trong DB -&gt; sinh 3 job con
[worker:orch]   moveToWaitingChildren() =&gt; true
[worker:resize] photo#1 (bench-left.jpg) -&gt; thumb 192000 B
[worker:resize] photo#2 (bench-right.jpg) -&gt; thumb 156000 B
[worker:resize] photo#3 (multimeter-off.jpg) -&gt; thumb 129600 B
[worker:orch]   job=orch-SES-510 chay step=AGGREGATE
[worker:orch]   Da gom 3/3 anh, tong thumb=477600 B

Ket qua cuoi flow dong: {"sessionId":"SES-510","photoCount":3,"totalThumbBytes":477600}
Dong luu trong SQLite:  {"session_id":"SES-510","total_photos":3,"total_thumb_bytes":477600,"status":"DONE"}
getFlow() snapshot: root=orch-SES-510, so con=3, id con=["dyn-SES-510-p1","dyn-SES-510-p2","dyn-SES-510-p3"]</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting <code>job.updateData()</code> or deterministic child <code>jobId</code>s turns a dynamic flow into an infinite child-spawning loop.</strong> When BullMQ wakes the parent from <code>waiting-children</code>, it runs your Worker processor function <em>from line 1 again</em>. If you forgot to advance <code>step</code>, or if the process crashed right between <code>addBulk()</code> and <code>updateData()</code>, the parent re-enters <code>DISCOVER</code>. Without deterministic <code>jobId</code>s (like <code>dyn-SES-510-p1</code>, which BullMQ deduplicates automatically as covered in <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>), it spawns a duplicate wave of children and loops forever! Always combine three guards: (1) deterministic child <code>jobId</code>s, (2) checking <code>job.data.step</code> and updating it before <code>moveToWaitingChildren(token)</code>, and (3) making the final <code>AGGREGATE</code> write idempotent (<code>INSERT OR REPLACE</code> / <code>ON CONFLICT DO UPDATE</code>, see <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</p></div>

<h3>5. Multi-level trees, Redis memory math, and two silent production traps</h3>
<p>Flows do not stop at two levels. A node in the middle of a tree can simultaneously be a <strong>parent</strong> of leaf jobs and a <strong>child</strong> of a root job. BullMQ always executes the tree strictly <strong>bottom-up (leaves → middle → root)</strong>:</p>
<ul>
  <li><strong>Level 2 (leaves on <code>lf-51-photo</code>):</strong> resize <code>p1.jpg</code> and <code>p2.jpg</code> in parallel, upload to R2, and return only lightweight metadata (<code>{ thumbUrl, kb }</code>).</li>
  <li><strong>Level 1 (middle on <code>lf-51-report</code>):</strong> wakes up after both leaves finish, calls <code>getChildrenValues()</code>, renders the PDF report, and returns <code>{ reportUrl, photoCount }</code>.</li>
  <li><strong>Level 0 (root on <code>lf-51-email</code>):</strong> wakes up after the report finishes, calls <code>getChildrenValues()</code> — seeing <strong>only its direct child</strong> <code>mid-report-51</code> (never the leaf jobs <code>leaf-p1</code> / <code>leaf-p2</code>) — and sends the summary email.</li>
</ul>

<p><strong>Back-of-the-envelope memory check (with explicit assumptions):</strong> Remember that every child's <code>returnvalue</code> is copied into its parent's <code>HASH :processed</code> in Redis RAM. Suppose a careless developer returns a 20 KB base64 thumbnail or huge JSON array from each child in a 500-child flow, and 100 such flows run concurrently (ignoring Redis hash overhead). Just the raw payloads take <code>500 × 20 KB = 10 MB</code> per parent × <code>100 flows ≈ 1 GB</code> of Redis RAM! On a single 6 GB RAM VPS like <code>cuongthai.com</code> (shared across Next.js, Express, PostgreSQL, and Redis), that quickly pushes Redis against its memory limit (see <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>). By contrast, in Demo 4 below, the entire JSON payload that the root node receives from its one middle child (<code>JSON.stringify(childVals)</code>) measures <strong>102 bytes</strong>. Assuming every child in a 500-child flow returns a similarly compact ~100-byte metadata pointer (while keeping large files on Cloudflare R2), 500 children take roughly <code>50 KB</code> — roughly 200× smaller than 20 KB per child. Re-calculate for your own project using <code>Buffer.byteLength(JSON.stringify(result), 'utf8')</code>.</p>

<p>Now run <strong>Demo 4</strong> (<code>chay/job-5-1-flow/04-multi-level-and-pitfalls.mjs</code>) to witness two subtle traps on real BullMQ 5.81.6: (1) setting <code>removeOnComplete: true</code> on leaf children, and (2) forgetting <code>prefix: 'labflow'</code> on a <code>FlowProducer</code> instance:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-1-flow/04-multi-level-and-pitfalls.mjs (core excerpt)</span>
const tree = await flow.add({
  name: 'send-checkout-email',
  queueName: Q_EMAIL,
  data: { email: 'cuong@fpt.edu.vn' },
  opts: { jobId: 'root-email-51' },
  children: [
    {
      name: 'build-lab-report',
      queueName: Q_REPORT,
      data: { bookingId: 'BK-5199' },
      opts: { jobId: 'mid-report-51' },
      children: [
        { name: 'resize', queueName: Q_PHOTO, data: { file: 'p1.jpg' }, opts: { jobId: 'leaf-p1', removeOnComplete: true } },
        { name: 'resize', queueName: Q_PHOTO, data: { file: 'p2.jpg' }, opts: { jobId: 'leaf-p2', removeOnComplete: true } },
      ],
    },
  ],
});

<span class="tok-comment">// Part 2: Forgetting prefix on FlowProducer while Worker uses prefix: 'labflow'</span>
const badFlow = new FlowProducer({ connection }); <span class="tok-comment">// defaults to prefix 'bull'!</span>
await badFlow.add({
  name: 'send-checkout-email',
  queueName: Q_EMAIL,
  opts: { jobId: 'ghost-parent' },
  children: [{ name: 'resize', queueName: Q_PHOTO, data: { file: 'ghost.jpg' }, opts: { jobId: 'ghost-leaf' } }],
});</code></pre>

<div class="out">=== PHAN 1: Cay 3 tang + removeOnComplete: true o con ===
Thu tu chay (la -&gt; giua -&gt; goc): leaf:leaf-p1 -&gt; leaf:leaf-p2 -&gt; mid:mid-report-51 -&gt; root:root-email-51
Ket qua tang goc: {"sentTo":"cuong@fpt.edu.vn","reportUrl":"r2://labflow/reports/BK-5199.pdf","childPayloadBytes":102}
getFlow() mid=mid-report-51, children=["undefined (da bi xoa)","undefined (da bi xoa)"]
  HASH leaf-p1 con ton tai? false | HASH mid:processed con ton tai? true

=== PHAN 2: Bay lech prefix giua FlowProducer va Worker ===
  LIST bull:lf-51-photo:wait    = ["ghost-leaf"] (bi bo quen!)
  LIST labflow:lf-51-photo:wait = [] (worker dang nghe o day!)</div>

<p>Look closely at Part 1 — this surprises even experienced BullMQ users:</p>
<ul>
  <li>Because BullMQ copies each child's <code>returnvalue</code> into <code>HASH mid-report-51:processed</code> <em>before</em> deleting the completed child, <code>mid-report-51</code>'s <code>getChildrenValues()</code> <strong>still succeeded</strong> even though <code>HASH leaf-p1</code> no longer exists!</li>
  <li><strong>However</strong>, when you later call <code>flow.getFlow({ id: 'root-email-51', queueName: Q_EMAIL, depth: 3 })</code> for an admin dashboard or debugging script, the <code>children</code> array contains <strong><code>undefined</code> entries</strong> for every deleted child! Calling <code>c.job.id</code> without guarding <code>if (!c)</code> throws a <code>TypeError</code>. Prefer <code>removeOnComplete: { age: 3600, count: 1000 }</code> over <code>removeOnComplete: true</code> whenever you want to inspect recent flows with <code>getFlow()</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — mismatched <code>prefix</code>, giant single-transaction trees, and Redis Cluster <code>CROSSSLOT</code> errors.</strong> (1) As Part 2 just proved, a <code>FlowProducer</code> without the exact same <code>prefix</code> as your <code>Worker</code> silently dumps the entire tree into <code>bull:*</code> with zero errors thrown — your workers stare at an empty queue forever. (2) Because <code>flowProducer.add()</code> packs every node into <em>one</em> Redis <code>MULTI/EXEC</code> transaction, dumping 10,000 children in a single call blocks Redis's single-threaded event loop and spikes client buffer memory — for huge fan-outs, chunk them into batches (see <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Lesson 5.4: Batching work</a>). (3) On Redis Cluster, Redis partitions all keys across 16,384 logical buckets called <strong>hash slots</strong> spread across nodes, and throws a <strong><code>CROSSSLOT</code></strong> error if a single <code>MULTI/EXEC</code> or Lua script touches keys in different hash slots. Wrapping the shared prefix in curly braces — a <strong>hash tag</strong> like <code>prefix: '{labflow}'</code> — tells Redis Cluster to hash <em>only</em> the text inside <code>{...}</code>, forcing every queue in that flow onto the same hash slot.</p></div>

<h3>6. "What if…" scenarios, real-world connections, and the attacker's angle</h3>
<p>Before taking <code>FlowProducer</code> into your own app, walk through four edge cases that trip up teams in real projects:</p>

<ul>
  <li><strong>What if parent and children share the exact same queue with <code>concurrency: 1</code>?</strong> It will <em>not</em> deadlock, because a parent in <code>waiting-children</code> does not occupy a worker slot. However, under heavy traffic, a parent promoted to the back of <code>:wait</code> can suffer <strong>starvation</strong> (sitting ready in the queue yet waiting indefinitely because a continuous stream of newly arrived children takes every worker turn ahead of it). Putting parent aggregators on their own queue (<code>lf-51-bundle</code>) guarantees instant fan-in and lets you scale media workers separately.</li>
  <li><strong>What if Child #1 already charged a card or booked a room, and Child #2 fails — does BullMQ roll back Child #1?</strong> <strong>No!</strong> A BullMQ flow is a dependency tree, <em>not</em> a distributed transaction. It never invents compensating actions on its own. When a multi-step business workflow requires rollback/compensation (refund payment, release room hold), you need the <strong>Saga pattern</strong> — covered in <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4: Multi-step business processes (sagas)</a>.</li>
  <li><strong>What if two requests trigger the exact same flow at the same time?</strong> Think of the real <strong>August 19–20, 2026</strong> desktop release incident on <code>cuongthai.com</code>: multiple sessions clicked release simultaneously, triggering 11 version bumps in 4.5 hours and building one version twice on top of the same release because queue concurrency only <em>queued</em> overlapping runs instead of <em>blocking</em> duplicates. The exact same rule applies to BullMQ flows: assign a deterministic root <code>jobId</code> (like <code>bundle-BK-5101</code>) AND guard the final write with a database unique constraint or state check (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</li>
  <li><strong>What if your workflow is a diamond DAG (two parents sharing one child) or a multi-day analytics pipeline?</strong> In BullMQ, each child has at most <strong>one</strong> <code>opts.parent</code> — flows are strictly <em>trees</em>, not arbitrary graphs where multiple parents wait on the same shared child. For complex multi-parent data pipelines (hundreds of SQL/ETL tables), use a dedicated DAG orchestrator such as Apache Airflow or Dagster (see the <a href="/courses/data-engineering">Data Engineering</a> course).</li>
</ul>

<div class="note-ct"><strong>Real connection to <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> runs behind Cloudflare (which drops HTTP requests with error 524 if the origin does not respond within roughly two minutes — default 125 seconds) on a single 6 GB RAM VPS running Next.js, Express, PostgreSQL, and Redis, with media files stored on Cloudflare R2 (see <a href="/courses/object-storage/learn?lessonSlug=os-1-3-multipart">Object Storage — Lesson 1.3</a>). That architecture is the textbook reason why parent–child flows store large files in R2 and pass only short object keys (~100 bytes) through Redis <code>:processed</code> hashes, keeping HTTP responses fast and Redis RAM tiny.</div>

<div class="callout danger"><p><strong>Attacker's angle — Fan-out amplification &amp; zip-bomb flows:</strong> A <strong>zip-bomb</strong> is a tiny compressed archive (e.g., 50 KB) crafted to expand into gigabytes of data or thousands of files when decompressed, exhausting memory, disk, or CPU. Imagine your LabFlow checkout endpoint lets a user upload a ZIP archive or pass a JSON array of file keys, and your dynamic flow spawns one child resize job per entry. An attacker uploads a crafted 50 KB ZIP containing 5,000 tiny valid images (or sends an array of 5,000 keys). One single HTTP request explodes into 5,000 BullMQ jobs — flooding Redis memory, saturating worker CPUs, starving legitimate students (see <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3: Fairness</a>), and burning paid third-party API quotas (see <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2: Rate-limited queues</a>).<br><strong>How to defend:</strong> (1) Enforce a hard cap <code>MAX_CHILDREN_PER_FLOW</code> (e.g., 20 photos per lab checkout) both at the HTTP validator <em>and</em> inside the <code>DISCOVER</code> step before calling <code>addBulk()</code>; (2) cap both per-file size and total uncompressed bytes when inspecting archives; (3) cap recursion depth on dynamic flows; and (4) set <code>sizeLimit</code> on job options plus bounded <code>removeOnComplete: { age, count }</code>.</p></div>

<h3>7. 🏢 How companies run parent–child flows in production</h3>
<p>In production Node.js backends, teams rarely instantiate <code>new FlowProducer(...)</code> ad hoc inside route handlers. Four conventions keep flows predictable and easy to debug at 3 AM:</p>

<ol>
  <li><strong>One shared queue-config factory:</strong> Export <code>REDIS_CONNECTION</code>, <code>QUEUE_PREFIX</code> (for example <code>'{labflow}'</code> if Redis Cluster is ever introduced), and queue names from a single module consumed by <code>Queue</code>, <code>Worker</code>, <code>FlowProducer</code>, and <code>QueueEvents</code>. A mismatched prefix becomes structurally impossible.</li>
  <li><strong>Pointer-only return values:</strong> Code review rejects any child worker that returns raw Buffers, HTML documents, or large arrays. Children persist artifacts to object storage (R2/S3) or PostgreSQL and return a tiny JSON summary (object key, byte count, checksum).</li>
  <li><strong>A stuck-flow runbook for <code>:waiting-children</code>:</strong> Alert when the oldest job in <code>:waiting-children</code> exceeds your workflow SLA (e.g., 30 minutes). Keep failed jobs in Redis (never set <code>removeOnFail: true</code>; use bounded <code>removeOnFail: { age: 86400, count: 1000 }</code> instead) so operators can inspect and retry them. The on-call runbook runs three steps: inspect <code>await parent.getDependencies({ unprocessed: {} })</code> to find which child failed or stalled, read its <code>failedReason</code>/logs (see <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Lesson 2.2</a>), then either fix the root cause and run <code>const child = await childQueue.getJob(childId); await child.retry();</code> (once it succeeds, the parent wakes automatically) or deliberately skip it with <code>await child.removeChildDependency()</code>.</li>
  <li><strong>A 4-question PR review checklist:</strong> (a) What happens to the parent if any child exhausts retries? (b) Are side effects idempotent in <em>both</em> child jobs (at-least-once) and the parent's <code>AGGREGATE</code> step? (c) Is fan-out count hard-capped against abuse? (d) Do <code>removeOnComplete</code> and <code>removeOnFail</code> retain enough history for <code>getFlow()</code> and <code>child.retry()</code>?</li>
</ol>

<p>Below is the shared factory pattern companies use (illustrative production structure — not run standalone in this lesson; the queue names match Demo 1). When you pass <code>CHECKOUT_FLOW_OPTS</code> as the second argument to <code>flowProducer.add(tree, CHECKOUT_FLOW_OPTS)</code>, each key inside <code>queuesOptions</code> is a <strong>queue name</strong> (whether used by a parent or child node) and its <code>defaultJobOptions</code> are merged into every job added to that queue through the flow:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative production factory (not run standalone — requires your app's config)</span>
import { FlowProducer, type FlowOpts } from 'bullmq';

export const BULL_PREFIX = process.env.BULL_PREFIX ?? 'labflow';
export const BULL_CONNECTION = {
  host: process.env.REDIS_HOST ?? '127.0.0.1',
  port: Number(process.env.REDIS_PORT ?? 6379),
  maxRetriesPerRequest: null as null,
};

export const flowProducer = new FlowProducer({
  connection: BULL_CONNECTION,
  prefix: BULL_PREFIX,
});

<span class="tok-comment">// Key = queue name (parent or child); defaultJobOptions merge into every job in that queue</span>
export const CHECKOUT_FLOW_OPTS: FlowOpts = {
  queuesOptions: {
    'lf-51-media': { defaultJobOptions: { attempts: 3, backoff: { type: 'exponential', delay: 1000 }, removeOnFail: { age: 86400, count: 1000 } } },
    'lf-51-pdf': { defaultJobOptions: { attempts: 3, backoff: { type: 'exponential', delay: 1000 }, removeOnFail: { age: 86400, count: 1000 } } },
    'lf-51-bundle': { defaultJobOptions: { attempts: 3, removeOnComplete: { age: 86400, count: 5000 }, removeOnFail: { age: 86400, count: 1000 } } },
  },
};</code></pre>

<h3>8. 🎯 What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] How is BullMQ <code>FlowProducer</code> different from putting <code>await Promise.all(...)</code> inside an Express route or inside one Worker?</strong><br>
    <em>Model answer:</em> In an HTTP route, <code>Promise.all</code> holds the client connection open until all slow tasks finish, risking proxy timeouts (e.g., Cloudflare 524) and lost work on crash. Inside one worker, a single failure forces re-running already-succeeded sub-tasks and mixes CPU-bound with I/O-bound work. <code>FlowProducer</code> enqueues a parent in <code>waiting-children</code> (using zero worker slots) and fans children across specialized queues with independent concurrency and retries, waking the parent automatically when all finish.<br>
    <em>Follow-up "why":</em> Why does <code>FlowProducer.add()</code> use a Redis <code>MULTI/EXEC</code> transaction?<br>
    <em>Common mistake:</em> Saying "FlowProducer runs jobs faster because JavaScript is single-threaded" without explaining process/queue isolation, crash resilience, and zero-slot waiting.</li>

  <li><strong>[Junior · 1–2 years] One of five child jobs in a BullMQ flow fails after exhausting all retries. What happens to the parent by default, and how would you handle partial success?</strong><br>
    <em>Model answer:</em> By default, the parent remains stuck in <code>waiting-children</code> indefinitely because the failed child stays in <code>:dependencies</code>. For an all-or-nothing workflow, set <code>failParentOnFailure: true</code> on the child. For partial success (e.g., 4 photos resized, 1 corrupt), set <code>ignoreDependencyOnFailure: true</code> on the child so the parent still wakes up after the other children finish, reads successes via <code>getChildrenValues()</code>, and inspects failures via <code>getIgnoredChildrenFailures()</code>.<br>
    <em>Follow-up "why":</em> What trap happens if you use <code>continueParentOnFailure: true</code> while another sibling child is currently <code>active</code>?<br>
    <em>Common mistake:</em> Assuming the parent automatically fails when a child fails, or calling the deprecated <code>getFailedChildrenValues()</code> without knowing about <code>getIgnoredChildrenFailures()</code>.</li>

  <li><strong>[Junior · 1–2 years] A child job stalls after uploading a file to R2 (or inserting a DB row) and runs a second time. What does the parent see in <code>getChildrenValues()</code>, and how do you keep the system safe?</strong><br>
    <em>Model answer:</em> Because <code>HASH :processed</code> is a map keyed by <code>&lt;prefix&gt;:&lt;childQueue&gt;:&lt;childId&gt;</code>, the second completion simply overwrites that child's single field with its latest return value — the parent still sees <strong>one</strong> entry for that child in <code>getChildrenValues()</code>, not two. However, the child's external side effect executed twice! Therefore every child must be designed idempotently (deterministic object keys on R2, unique DB constraints / upsert, or idempotency keys on third-party APIs), not just the parent's final aggregation step.<br>
    <em>Follow-up "why":</em> Why does BullMQ's flow feature not turn child jobs into exactly-once execution?<br>
    <em>Common mistake:</em> Assuming only the parent's <code>AGGREGATE</code> step needs idempotency, or expecting <code>getChildrenValues()</code> to contain two duplicate entries when a child retries.</li>

  <li><strong>[Mid · 2 years] When can you NOT use static <code>FlowProducer.add()</code>, and how do you safely implement dynamic children in BullMQ 5?</strong><br>
    <em>Model answer:</em> When the number or list of children is only known after the parent queries a database, unpacks an archive, or calls an external API. Implement a step machine in the parent worker: in <code>DISCOVER</code>, enqueue children with <code>opts.parent = { id: job.id, queue: job.queueQualifiedName }</code> and deterministic <code>jobId</code>s, call <code>await job.updateData({ ...step: 'AGGREGATE' })</code>, then call <code>const shouldWait = await job.moveToWaitingChildren(token)</code> and throw <code>new WaitingChildrenError()</code> if <code>true</code>. When woken up, the parent jumps straight to <code>AGGREGATE</code>.<br>
    <em>Follow-up "why":</em> Why must you check the boolean return value of <code>moveToWaitingChildren(token)</code> instead of unconditionally throwing <code>WaitingChildrenError</code>?<br>
    <em>Common mistake:</em> Forgetting to pass the second argument <code>token</code> to <code>moveToWaitingChildren(token)</code>, or omitting deterministic child <code>jobId</code>s and creating an infinite loop on crash recovery.</li>

  <li><strong>[Senior · 3+ years] We need to process 10,000 items and aggregate them, OR roll back Step 1 (charging a card) if Step 3 fails. Should we model either of those with a single BullMQ <code>FlowProducer</code> tree?</strong><br>
    <em>Model answer:</em> No to both. First, putting 10,000 children into a single <code>flowProducer.add()</code> packs 10,000 insertions into one Redis <code>MULTI/EXEC</code> transaction, blocking Redis and bloating <code>:dependencies</code> / <code>:processed</code> — instead, batch work into chunks (e.g., 100 chunks of 100 items) or persist state in PostgreSQL. Second, BullMQ flows do not provide automatic business rollback; reversing committed side effects requires a Saga with explicit compensating jobs and idempotency keys.<br>
    <em>Follow-up "why":</em> How do Redis Cluster hash slots affect multi-queue BullMQ flows?<br>
    <em>Common mistake:</em> Treating <code>FlowProducer</code> as a distributed ACID transaction manager or returning multi-megabyte payloads from children into Redis <code>:processed</code>.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all four demos locally</strong> (Node 22+ and <code>redis-server</code> installed): execute <code>node chay/job-5-1-flow/01-basic-flow-redis-keys.mjs</code>, then <code>02-child-failure-policies.mjs</code>, <code>03-dynamic-children-step-machine.mjs</code>, and <code>04-multi-level-and-pitfalls.mjs</code>. Watch Checkpoint 1 → 2 → 3 in Demo 1 and verify how <code>:dependencies</code> shrinks while <code>:processed</code> grows.</li>
    <li><strong>Experiment with partial failure in Demo 3:</strong> Copy <code>chay/job-5-1-flow/03-dynamic-children-step-machine.mjs</code> to a scratch copy, insert a fourth photo <code>corrupt-4.heic</code> into the SQLite table <code>checkout_photos</code>, make <code>wResize</code> throw on <code>.heic</code>, and attach <code>ignoreDependencyOnFailure: true</code> to the dynamically spawned children (<em>Hint:</em> place <code>ignoreDependencyOnFailure: true</code> inside each item's <code>opts</code> object in <code>qResize.addBulk(...)</code> right next to <code>parent</code>; since <code>attempts</code> defaults to <code>1</code>, a thrown error immediately marks that child <code>failed</code>). Update the <code>AGGREGATE</code> branch to read <code>await job.getIgnoredChildrenFailures()</code> and log both succeeded and failed counts.</li>
    <li><strong>Reproduce and fix the prefix trap in Demo 4:</strong> In your scratch copy of <code>04-multi-level-and-pitfalls.mjs</code>, add <code>prefix: PREFIX</code> to <code>badFlow</code> and verify that <code>ghost-leaf</code> no longer sits in <code>bull:lf-51-photo:wait</code> and that <code>ghost-parent</code> completes cleanly.</li>
    <li><strong>Measure your return payload size:</strong> Add a 50 KB dummy string to <code>wPhoto</code>'s return value in your scratch copy of Demo 4 and check how <code>childPayloadBytes</code> jumps — then restore metadata-only returns.</li>
  </ol>
  <p><strong>Done when:</strong> All four scripts exit with code 0 and clean up their temporary Redis processes; your modified Demo 3 logs <code>3</code> succeeded photos + <code>1</code> ignored failure from <code>getIgnoredChildrenFailures()</code> and saves a <code>DONE</code> row in <code>checkout_reports</code>; and your fixed Demo 4 leaves <code>bull:lf-51-photo:wait</code> empty (<code>[]</code>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">FlowProducer</span><span class="v">BullMQ class that enqueues a tree of parent–child jobs atomically via a Redis <code>MULTI/EXEC</code> transaction, even across different queues.</span></div>
  <div class="kv"><span class="k">waiting-children</span><span class="v">BullMQ job state (backed by <code>ZSET :waiting-children</code>) where a parent rests using zero worker slots until all required children finish.</span></div>
  <div class="kv"><span class="k">:dependencies (Redis SET)</span><span class="v">Per-parent set holding the remaining unfinished child keys (<code>&lt;prefix&gt;:&lt;childQueue&gt;:&lt;childId&gt;</code>); when empty, the parent promotes to <code>:wait</code>.</span></div>
  <div class="kv"><span class="k">:processed (Redis HASH)</span><span class="v">Per-parent hash storing each completed child's JSON <code>returnvalue</code>; read by the parent via <code>await job.getChildrenValues()</code>.</span></div>
  <div class="kv"><span class="k">Child failure policies</span><span class="v">Child options (<code>failParentOnFailure</code>, <code>ignoreDependencyOnFailure</code>, <code>removeDependencyOnFailure</code>, <code>continueParentOnFailure</code>) defining what happens to the parent when a child permanently fails.</span></div>
  <div class="kv"><span class="k">moveToWaitingChildren &amp; WaitingChildrenError</span><span class="v">Mechanism allowing an active parent job to spawn children dynamically, release its worker lock without failing, and resume once those children complete.</span></div>
  <div class="kv"><span class="k">Fan-out / Fan-in</span><span class="v">Execution pattern that splits one logical task into N parallel sub-jobs (fan-out) and gathers their outputs into a single final step (fan-in).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><code>FlowProducer.add()</code> enqueues an entire parent–child tree atomically via Redis <code>MULTI/EXEC</code>, letting specialized queues run children in parallel while the parent waits in <code>waiting-children</code> using zero worker slots.</li>
  <li>As each child completes, BullMQ copies its <code>returnvalue</code> into the parent's <code>HASH :processed</code> and removes the child from <code>SET :dependencies</code>; when <code>:dependencies</code> empties, the parent wakes up and reads results via <code>await job.getChildrenValues()</code>.</li>
  <li>Never leave child-failure behavior on default by accident: choose explicitly between <code>failParentOnFailure</code> (all-or-nothing), <code>ignoreDependencyOnFailure</code> + <code>getIgnoredChildrenFailures()</code> (partial success), <code>removeDependencyOnFailure</code>, or <code>continueParentOnFailure</code> (watching out for still-active siblings).</li>
  <li>When child count is only known at runtime, build a step machine (<code>DISCOVER</code> → <code>AGGREGATE</code>) with deterministic child <code>jobId</code>s, <code>opts.parent: { id: job.id, queue: job.queueQualifiedName }</code>, <code>job.moveToWaitingChildren(token)</code>, and <code>throw new WaitingChildrenError()</code>.</li>
  <li>Keep child return values tiny (object storage keys and IDs, never binary blobs), share one <code>prefix</code> across <code>FlowProducer</code> and <code>Worker</code>, and guard against <code>undefined</code> entries in <code>getFlow()</code> when children use <code>removeOnComplete: true</code>.</li>
  <li>Cap dynamic fan-out counts against zip-bomb abuse, chunk huge 10,000-item workloads into batches (<a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Lesson 5.4</a>), and use Sagas (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4</a>) whenever you need business rollback.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation — Guide: Flows</span><span class="lc-sub">Authoritative reference for FlowProducer, parent–child dependencies, failure policies (failParentOnFailure, ignoreDependencyOnFailure), and dynamic flows with moveToWaitingChildren.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code on GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Inspect FlowProducer, Job, and the exact Redis Lua scripts that maintain :waiting-children, :dependencies, and :processed atomically.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for MULTI/EXEC transactions, Sets, Hashes, Sorted Sets, and Cluster hash tags ({tag}) needed when running multi-queue flows on Redis Cluster.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Documentation for node:sqlite (DatabaseSync) and Buffer.byteLength used in this lesson's dynamic-flow and payload-size demos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Luồng việc, giới hạn tần suất và ưu tiên</span>
<h2>Luồng cha–con: chờ mọi việc con xong rồi tự động gom kết quả mà không cần vòng lặp hỏi thăm</h2>
<p class="lead">Quy trình chạy nền ngoài đời thực hiếm khi gói gọn trong một job đơn lẻ. Khi sinh viên trả phòng thí nghiệm trong dự án <strong>LabFlow Notify</strong>, backend phải nén nhiều ảnh minh chứng, xuất biên bản bàn giao PDF, rồi chỉ <em>sau khi</em> mọi mảnh ghép đều xong mới gom thành gói hoàn chỉnh và gửi email xác nhận. Trong bài này bạn sẽ làm chủ <code>FlowProducer</code> (bộ tạo luồng công việc) của BullMQ 5, soi tận mắt từng khoá Redis đứng sau trạng thái <code>waiting-children</code> (đang chờ việc con), chọn đúng chính sách khi job con thất bại để cha không kẹt vĩnh viễn, dựng luồng động với <code>moveToWaitingChildren()</code> + <code>WaitingChildrenError</code>, và biết rõ ranh giới khi nào dùng BullMQ Flow so với Saga hay bộ điều phối DAG chuyên dụng.</p>

<div class="callout ok"><p>↪ Đã học ở các bài trước trên web (bài này không giảng lại phần nhập môn đó):</p>
<ul>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Bài 13.2: BullMQ cơ bản</a> — cách khởi tạo <code>Queue</code>/<code>Worker</code> nền tảng và cấu trúc một job trong Redis.</li>
  <li><a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing — Bài 5.3: Job nền</a> — trạng thái job media, retry và xử lý tệp mồ côi.</li>
</ul>
<p>Kế thừa trạng thái <code>waiting-children</code> và nguyên tắc giữ payload gọn từ Chương 1, bài này đi thẳng vào <code>FlowProducer</code>, 5 chính sách khi job con thất bại, luồng sinh con động và cây nhiều tầng.</p></div>
<p>Nếu cần ôn nhanh 7 trạng thái của BullMQ (trong đó có <code>waiting-children</code>) hoặc nguyên tắc giữ payload/kết quả thật gọn trước khi vào phần luồng việc, bạn có thể xem lại <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1 (Vòng đời một job)</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3 (Dữ liệu và kết quả của job)</a>.</p>

<h3>1. Vì sao không nên dùng Promise.all hay vòng lặp chờ — và hình ảnh khay gom món (combo tray)</h3>
<p>Hãy tưởng tượng gian bếp nhà hàng đang làm một <strong>suất combo</strong> cho Bàn số 5 gồm: món nướng (Quầy A), khoai chiên (Quầy B) và trà đá (Quầy C). Người điều phối bếp <em>không</em> đứng ôm khay chờ trước lò nướng tới khi xong cả ba món, cũng không bắt một đầu bếp chạy qua chạy lại cả ba quầy làm lần lượt. Thay vào đó, bếp kẹp một phiếu tổng ("Combo #5 — đang chờ 3 món") lên thanh gom, rồi phát 3 phiếu con sang Quầy A, Quầy B, Quầy C để nấu song song. Quầy nào nấu xong món nào thì đặt lên khay và gạch tên món đó khỏi phiếu tổng. Đúng khoảnh khắc gạch xong món <strong>cuối cùng</strong>, chuông kêu để nhân viên đóng gói bê cả khay hoàn chỉnh mang ra cho khách.</p>

<p>Cái khay gom combo ấy chính là mô hình tư duy của <strong>luồng cha–con (parent–child flow / fan-out &amp; fan-in — rẽ nhánh rồi gom về)</strong> trong BullMQ 5. Sinh viên làm đồ án Node.js đầu tay (như SWP391 ở FPTU) thường thử ba cách chữa cháy trước khi biết tới <code>FlowProducer</code> — và cả ba đều gãy khi có tải thật:</p>

<ul>
  <li><strong>Gọi <code>await Promise.all(...)</code> ngay trong HTTP request:</strong> Request bị giữ mở trong suốt lúc nén ảnh và tạo PDF. Trên web thật đi qua Cloudflare (như chính <code>cuongthai.com</code>, nơi Cloudflare cắt request bằng lỗi 524 nếu origin không trả lời sau khoảng 2 phút — mặc định 125 giây), chỉ cần nhiều ảnh lớn hoặc tải cao là kết nối đứt ngang, để lại một nửa việc làm dở dang.</li>
  <li><strong>Nhồi tất cả bước vào MỘT job worker khổng lồ:</strong> Nếu ảnh 1 và ảnh 2 đã nén xong nhưng bước xuất PDF gặp lỗi mạng tạm thời, khi retry cả job to thì hệ thống phải chạy lại luôn bước nén ảnh 1 và ảnh 2 — vừa phí CPU, vừa không tách được hàng đợi nặng CPU (xử lý ảnh) khỏi hàng đợi nặng I/O (gửi mail).</li>
  <li><strong>Cho worker cha chạy <code>while (true) await sleep(2000)</code> rồi hỏi CSDL liên tục (polling):</strong> Cách này giữ chết một slot <code>concurrency</code> quý giá của worker chỉ để ngồi chờ, đốt truy vấn và kết nối đọc CSDL, đồng thời dễ bị cắt ngang giữa lúc chờ khi deploy hoặc khởi động lại. (Lưu ý: vì <code>await sleep(...)</code> là bất đồng bộ nên không chặn event loop và BullMQ vẫn tự gia hạn khoá theo <code>lockRenewTime</code> — lock chỉ hết hạn khi mã <em>đồng bộ</em> nặng CPU chặn event loop — nhưng polling vẫn lãng phí slot worker và bào mòn CSDL.)</li>
</ul>

<p>Với <code>FlowProducer</code> của BullMQ, job cha <strong>không chiếm bất kỳ slot worker nào</strong> trong lúc chờ. Nó nằm im gọn gàng trong Redis ở một Sorted Set (tập có thứ tự) tên <code>:waiting-children</code>, trong khi các job con chạy độc lập — thậm chí nằm trên <em>các hàng đợi hoàn toàn khác nhau</em> với mức <code>concurrency</code>, cấu hình retry và container worker riêng biệt. Khi con cuối cùng hoàn thành, một script Lua nguyên tử trong Redis tự đẩy cha sang <code>:wait</code> để worker tỉnh dậy và đọc toàn bộ kết quả con chỉ trong một lệnh gọi.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Rẽ nhánh (Fan-out)</span><span class="lz-t">Nạp cả cây nguyên tử</span><span class="lz-d"><code>flowProducer.add()</code> chạy MỘT giao dịch Redis <code>MULTI/EXEC</code>: cha vào <code>:waiting-children</code>, mỗi con vào <code>:wait</code> của hàng đợi riêng, và danh sách khoá con được ghi vào <code>:&lt;parentId&gt;:dependencies</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Chạy song song</span><span class="lz-t">Worker chuyên biệt xử lý con</span><span class="lz-d">Worker ảnh và worker PDF chạy các job con song song theo mức <code>concurrency</code> và <code>backoff</code> riêng. Job cha tiêu tốn 0 slot worker.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Gạch phiếu</span><span class="lz-t">Chép kết quả &amp; rút khỏi danh sách chờ</span><span class="lz-d">Mỗi khi một con xong, Lua script của BullMQ ghi JSON <code>returnvalue</code> của con vào <code>HASH :processed</code> của cha và xoá con đó khỏi <code>SET :dependencies</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Gom về (Fan-in)</span><span class="lz-t">Cha tự tỉnh dậy &amp; gom kết quả</span><span class="lz-d">Ngay khi <code>SET :dependencies</code> rỗng, BullMQ tự động chuyển cha sang <code>:wait</code>. Worker cha gọi <code>await job.getChildrenValues()</code> để gom mọi kết quả và chốt quy trình.</span></div>
</div>

<h3>2. FlowProducer dưới kính lúp: nạp nguyên tử, soi khoá Redis ở 3 mốc và gom kết quả bằng getChildrenValues()</h3>
<p>Trước khi soi từng khoá Redis, hãy nắm nhanh hai cơ chế nền tảng mà BullMQ dựa vào để giữ trạng thái cha–con luôn nhất quán:</p>
<ul>
  <li><strong><code>MULTI/EXEC</code> (giao dịch Redis):</strong> gói nhiều lệnh Redis chạy liền nhau thành một bó nguyên tử — được cả hoặc không lệnh nào có hiệu lực.</li>
  <li><strong>Lua script:</strong> một đoạn mã nhỏ chạy trọn vẹn ngay bên trong Redis từ đầu tới cuối mà không bị client khác chen ngang ở giữa.</li>
</ul>

<p>Nắm rõ hai khái niệm đó rồi, hãy nhìn thẳng vào thứ BullMQ lưu trong Redis. Mọi quan hệ cha–con được duy trì bởi bốn cấu trúc khoá Redis cụ thể dưới <code>prefix</code> (tiền tố khoá) bạn cấu hình (trong LabFlow Notify ta dùng <code>prefix: 'labflow'</code>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">ZSET &lt;prefix&gt;:&lt;parentQueue&gt;:waiting-children</span><span class="lz-v">Mục lục ID các job cha chưa được phép chạy vì vẫn còn ít nhất một con chưa xong. Worker tuyệt đối không bốc việc từ đây.</span></div>
  <div class="lz-layer"><span class="lz-k">SET &lt;prefix&gt;:&lt;parentQueue&gt;:&lt;parentId&gt;:dependencies</span><span class="lz-v">Tờ phiếu kiểm (danh sách phụ thuộc còn lại): chứa khoá đầy đủ của từng con dạng <code>&lt;prefix&gt;:&lt;childQueue&gt;:&lt;childId&gt;</code>. Khi số phần tử về 0, cha được đẩy sang <code>:wait</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">HASH &lt;prefix&gt;:&lt;parentQueue&gt;:&lt;parentId&gt;:processed</span><span class="lz-v">Khay gom kết quả: ánh xạ mỗi khoá con đã xong (<code>&lt;prefix&gt;:&lt;childQueue&gt;:&lt;childId&gt;</code>) tới chuỗi JSON <code>returnvalue</code> của nó. Hàm <code>job.getChildrenValues()</code> đọc trực tiếp từ đây.</span></div>
  <div class="lz-layer"><span class="lz-k">HASH &lt;prefix&gt;:&lt;parentQueue&gt;:&lt;parentId&gt;:failed</span><span class="lz-v">Sổ ghi lỗi con bị bỏ qua: khi con chết với <code>ignoreDependencyOnFailure: true</code> (hoặc <code>continueParentOnFailure: true</code>), lý do lỗi được lưu tại đây để cha đọc bằng <code>job.getIgnoredChildrenFailures()</code>.</span></div>
</div>

<p>Một chi tiết rất đáng giá bạn có thể kiểm chứng trực tiếp trong mã nguồn <code>node_modules/bullmq/dist/esm/classes/flow-producer.js</code>: hàm <code>flowProducer.add()</code> gói toàn bộ lệnh tạo cha và con vào một giao dịch <code>client.multi()</code> rồi chạy <code>multi.exec()</code>. Nhờ đó việc nạp cây mang tính <strong>nguyên tử (atomic — được cả hoặc không gì cả)</strong>: không bao giờ có cảnh job con chạy lẻ loi trong khi cha tạo thất bại, hoặc cha nằm chờ mãi những job con chưa hề được đẩy vào hàng đợi.</p>

<p>Hãy chạy <strong>Demo 1</strong> (<code>chay/job-5-1-flow/01-basic-flow-redis-keys.mjs</code>) trên một <code>redis-server</code> thật cho lượt trả phòng <code>BK-5101</code> của <strong>LabFlow Notify</strong>: 2 job nén ảnh trên hàng đợi <code>lf-51-media</code> + 1 job xuất biên bản PDF trên hàng đợi <code>lf-51-pdf</code>, cùng đổ về 1 job cha trên hàng đợi <code>lf-51-bundle</code>. Ta dừng lại soi khoá Redis ở đúng 3 mốc.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-1-flow/01-basic-flow-redis-keys.mjs (trích đoạn chính)</span>
import { FlowProducer, Queue, Worker, QueueEvents } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PORT = 18631;
const PREFIX = 'labflow';
const Q_BUNDLE = 'lf-51-bundle';
const Q_MEDIA = 'lf-51-media';
const Q_PDF = 'lf-51-pdf';

const r = await batRedisTam(PORT);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const flowProducer = new FlowProducer({ connection, prefix: PREFIX });

<span class="tok-comment">// Nạp cả cây 2 tầng trong 1 giao dịch nguyên tử MULTI/EXEC</span>
const tree = await flowProducer.add({
  name: 'finalize-checkout',
  queueName: Q_BUNDLE,
  data: { bookingId: 'BK-5101', student: 'cuong.fptu' },
  opts: { jobId: 'bundle-BK-5101' },
  children: [
    {
      name: 'resize-photo',
      queueName: Q_MEDIA,
      data: { bookingId: 'BK-5101', file: 'oscilloscope-before.jpg' },
      opts: { jobId: 'photo-1' },
    },
    {
      name: 'resize-photo',
      queueName: Q_MEDIA,
      data: { bookingId: 'BK-5101', file: 'oscilloscope-after.jpg' },
      opts: { jobId: 'photo-2' },
    },
    {
      name: 'render-handover-pdf',
      queueName: Q_PDF,
      data: { bookingId: 'BK-5101', room: 'Lab-DE-304' },
      opts: { jobId: 'pdf-BK-5101' },
    },
  ],
});

<span class="tok-comment">// Worker cha CHỈ được đánh thức sau khi cả 3 con đều xong</span>
const wBundle = new Worker(
  Q_BUNDLE,
  async (job) =&gt; {
    const childrenValues = await job.getChildrenValues();
    const sortedKeys = Object.keys(childrenValues).sort();
    const thumbs = sortedKeys.filter((k) =&gt; k.includes(Q_MEDIA)).map((k) =&gt; childrenValues[k].thumbKey);
    const pdfKey = sortedKeys.filter((k) =&gt; k.includes(Q_PDF)).map((k) =&gt; childrenValues[k].pdfKey)[0];
    return { bookingId: job.data.bookingId, status: 'READY_TO_EMAIL', photoCount: thumbs.length, pdfKey };
  },
  { connection, prefix: PREFIX },
);</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — thứ tự hoàn thành giữa các con chạy đồng thời có thể chênh lệch nhẹ theo từng lần chạy; trên máy bạn dùng Node 22 LTS chỉ cần gõ thẳng <code>node chay/job-5-1-flow/01-basic-flow-redis-keys.mjs</code> không cần cờ phụ):</p>

<div class="out">Da nap flow: parent=lf-51-bundle:bundle-BK-5101, children=3
Trang thai cha ban dau: waiting-children
getDependenciesCount() ban dau: {"processed":0,"unprocessed":3,"ignored":0,"failed":0}

=== MOC 1: Sau flowProducer.add() (chua bat worker) ===
  ZSET  labflow:lf-51-bundle:waiting-children = ["bundle-BK-5101"]
  LIST  labflow:lf-51-bundle:wait             = []
  LIST  labflow:lf-51-media:wait              = ["photo-2","photo-1"]
  LIST  labflow:lf-51-pdf:wait                = ["pdf-BK-5101"]
  SET   ...:bundle-BK-5101:dependencies            = ["labflow:lf-51-media:photo-1","labflow:lf-51-media:photo-2","labflow:lf-51-pdf:pdf-BK-5101"]
  HASH  ...:bundle-BK-5101:processed keys          = []
  ZSET  labflow:lf-51-bundle:completed        = []
[worker:pdf]    xong pdf-BK-5101 cho Lab-DE-304

Trang thai cha sau khi 1/3 con xong: waiting-children
getDependenciesCount() luc giua: {"processed":1,"unprocessed":2,"ignored":0,"failed":0}

=== MOC 2: 1 con PDF xong, 2 con anh chua chay ===
  ZSET  labflow:lf-51-bundle:waiting-children = ["bundle-BK-5101"]
  LIST  labflow:lf-51-bundle:wait             = []
  LIST  labflow:lf-51-media:wait              = ["photo-2","photo-1"]
  LIST  labflow:lf-51-pdf:wait                = []
  SET   ...:bundle-BK-5101:dependencies            = ["labflow:lf-51-media:photo-1","labflow:lf-51-media:photo-2"]
  HASH  ...:bundle-BK-5101:processed keys          = ["labflow:lf-51-pdf:pdf-BK-5101"]
  ZSET  labflow:lf-51-bundle:completed        = []
[worker:media]  xong photo-1 (oscilloscope-before.jpg) trong 80ms
[worker:media]  xong photo-2 (oscilloscope-after.jpg) trong 140ms

[worker:bundle] CHA DUOC DANH THUC: bundle-BK-5101
  &lt;- labflow:lf-51-media:photo-1 =&gt; {"thumbKey":"r2://labflow/thumbs/oscilloscope-before.jpg","width":800}
  &lt;- labflow:lf-51-media:photo-2 =&gt; {"thumbKey":"r2://labflow/thumbs/oscilloscope-after.jpg","width":800}
  &lt;- labflow:lf-51-pdf:pdf-BK-5101 =&gt; {"pdfKey":"r2://labflow/BK-5101/handover.pdf","pages":2}

Ket qua cuoi cua cha: {"bookingId":"BK-5101","status":"READY_TO_EMAIL","photoCount":2,"pdfKey":"r2://labflow/BK-5101/handover.pdf"}

=== MOC 3: Tat ca con va cha da completed ===
  ZSET  labflow:lf-51-bundle:waiting-children = []
  LIST  labflow:lf-51-bundle:wait             = []
  LIST  labflow:lf-51-media:wait              = []
  LIST  labflow:lf-51-pdf:wait                = []
  SET   ...:bundle-BK-5101:dependencies            = []
  HASH  ...:bundle-BK-5101:processed keys          = ["labflow:lf-51-media:photo-1","labflow:lf-51-media:photo-2","labflow:lf-51-pdf:pdf-BK-5101"]
  ZSET  labflow:lf-51-bundle:completed        = ["bundle-BK-5101"]</div>

<p>Đọc kỹ ba mốc đo trên, mọi sự "thần bí" của BullMQ Flow lập tức trở nên trong suốt:</p>
<ol>
  <li><strong>Tại Mốc 1</strong>, <code>lf-51-bundle:wait</code> hoàn toàn rỗng trong khi <code>lf-51-bundle:waiting-children</code> đang giữ <code>bundle-BK-5101</code>. Cùng lúc đó, ba job con đã chia nhau nằm trong hai hàng đợi riêng (<code>lf-51-media:wait</code> và <code>lf-51-pdf:wait</code>).</li>
  <li><strong>Tại Mốc 2</strong>, con PDF chạy xong trước. Ngay lập tức khoá <code>labflow:lf-51-pdf:pdf-BK-5101</code> biến mất khỏi <code>:dependencies</code> (còn 2 phần tử) và xuất hiện trong <code>HASH :processed</code>. Job cha vẫn nằm yên ở <code>waiting-children</code> vì <code>unprocessed</code> vẫn bằng 2.</li>
  <li><strong>Tại Mốc 3</strong>, hai con ảnh chạy song song (<code>concurrency: 2</code>). Đúng lúc <code>photo-2</code> kết thúc, <code>:dependencies</code> chạm rỗng, BullMQ tự đẩy <code>bundle-BK-5101</code> sang <code>:wait</code>, và cha đọc trọn cả ba kết quả qua <code>await job.getChildrenValues()</code>.</li>
</ol>

<div class="callout warn"><p><strong>Ba quy tắc thời gian chạy cần nhớ về <code>getChildrenValues()</code> và lúc cha tỉnh dậy:</strong> (1) <em>Không có thứ tự cố định:</em> Redis Hash không đảm bảo thứ tự phần tử và các con chạy song song cũng xong trước/sau khác nhau — đừng viết <code>Object.values(childrenValues)[0]</code>, mà hãy phân biệt con bằng tiền tố hàng đợi, <code>jobId</code> xác định hoặc trường <code>type</code> / <code>kind</code>. (2) <em>Chạy lại từ dòng đầu tiên:</em> mỗi khi BullMQ đánh thức cha ra khỏi <code>waiting-children</code>, Worker chạy lại hàm processor của cha từ đầu (chi tiết cực quan trọng cho luồng động ở Mục 4). (3) <em>Chỉ thấy con trực tiếp:</em> <code>job.getChildrenValues()</code> chỉ đọc <code>HASH :processed</code> của chính cha đó — không bao giờ chứa kết quả của cháu ở tầng sâu hơn (ta sẽ kiểm chứng ở cây 3 tầng trong Mục 5).</p></div>

<h3>3. Khi một job con thất bại: 5 chính sách sống còn để cha không kẹt vĩnh viễn</h3>
<p>Trước hết, nhớ hai nguyên tắc nền về retry và đảm bảo giao hàng trong flow:</p>
<ul>
  <li><strong>Retry xảy ra trước khi chính sách cha–con kích hoạt:</strong> nếu một con có <code>attempts: 3</code> và lỗi ở lần 1, nó chỉ đi vào <code>:delayed</code> để thử lại như bạn đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>. Job cha vẫn yên tĩnh chờ ở <code>waiting-children</code>. Các chính sách lỗi con chỉ kích hoạt <strong>sau khi con dùng hết sạch số lượt thử (hoặc ném <code>UnrecoverableError</code>) và rơi hẳn sang trạng thái <code>failed</code></strong>.</li>
  <li><strong>Job con cũng là at-least-once (giao ít nhất một lần):</strong> khi một con bị retry hoặc stalled (ví dụ worker sập ngay sau khi đẩy thumbnail lên R2 hoặc ghi một dòng vào CSDL, trước lúc kịp báo hoàn thành về Redis — xem <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Bài 3.1</a>), con đó sẽ chạy lại lần thứ hai. Vì vậy <strong>mọi tác dụng phụ của job con đều phải idempotent</strong> (đẩy R2 theo key xác định để ghi đè an toàn, ghi CSDL bằng ràng buộc duy nhất / <code>ON CONFLICT</code>, gửi mail kèm idempotency key — xem <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>), không chỉ riêng bước <code>AGGREGATE</code> của cha. Vì <code>HASH :processed</code> đánh chỉ mục theo <code>&lt;prefix&gt;:&lt;childQueue&gt;:&lt;childId&gt;</code>, lần hoàn thành thứ hai ghi đè đúng trường đó bằng giá trị trả về mới nhất — cha vẫn chỉ thấy một mục trong <code>getChildrenValues()</code>, dù tác dụng phụ bên ngoài của con đã chạy hai lần.</li>
</ul>

<p>Giờ hãy đặt câu hỏi sống còn nhất khi thiết kế flow: <em>điều gì xảy ra khi một con chết hẳn?</em> Trong BullMQ 5 (đối chiếu trực tiếp từ <code>types/job-options.d.ts</code> và <code>moveChildFromDependenciesIfNeeded.lua</code>), có <strong>năm chế độ hành xử khác nhau</strong>, điều khiển bằng các cờ boolean đặt trong <strong><code>opts</code> của job con</strong>:</p>

<table>
  <thead>
    <tr>
      <th>Chính sách (trong <code>opts</code> của con)</th>
      <th>Chuyện gì xảy ra với cha khi con chết hẳn</th>
      <th>Cha đọc được gì</th>
      <th>Khi nào nên dùng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Mặc định</strong> (không đặt cờ)</td>
      <td>Cha kẹt ở <code>waiting-children</code> <strong>vĩnh viễn</strong> cho tới khi người vận hành gọi <code>child.retry()</code> (và chạy xong) hoặc gọi <code>child.removeChildDependency()</code>.</td>
      <td>Cha chưa chạy.</td>
      <td>Quy trình cần người thật sửa lỗi rồi chạy lại con (vd: xuất hoá đơn thiếu mã số thuế cần kế toán bổ sung).</td>
    </tr>
    <tr>
      <td><code>failParentOnFailure: true</code></td>
      <td>Cha chuyển sang <code>failed</code>; muốn lỗi lan tiếp lên ông nội trong cây nhiều tầng thì chính cha cũng phải đặt <code>failParentOnFailure: true</code>.</td>
      <td>Cha không chạy; <code>failedReason</code> ghi rõ khoá con lỗi.</td>
      <td>Quy trình "được cả hoặc bỏ cả" (all-or-nothing) — thiếu 1 phần là vô nghĩa (vd: ghép hợp đồng PDF bắt buộc đủ mọi trang).</td>
    </tr>
    <tr>
      <td><code>ignoreDependencyOnFailure: true</code></td>
      <td>Con rút khỏi <code>:dependencies</code> và ghi sang <code>HASH :failed</code> của cha. Cha đợi các con khác xong rồi chạy bình thường.</td>
      <td><code>getChildrenValues()</code> + <code>getIgnoredChildrenFailures()</code>.</td>
      <td><strong>Thành công bán phần</strong> (phổ biến nhất): 1/3 ảnh hỏng không nên chặn cả lượt trả phòng — chốt phiếu kèm cảnh báo "1 ảnh cần chụp lại".</td>
    </tr>
    <tr>
      <td><code>removeDependencyOnFailure: true</code></td>
      <td>Con bị gỡ âm thầm khỏi <code>:dependencies</code> mà không ghi vào <code>HASH :failed</code>. Cha chạy sau khi các con khác xong.</td>
      <td>Chỉ có <code>getChildrenValues()</code>; <code>getIgnoredChildrenFailures()</code> rỗng.</td>
      <td>Các bước phụ làm thêm (best-effort) không cần báo lỗi chi tiết (vd: ảnh xem trước phụ hoặc thẻ phân tích).</td>
    </tr>
    <tr>
      <td><code>continueParentOnFailure: true</code></td>
      <td>Lỗi con được ghi vào <code>HASH :failed</code> và cha tỉnh dậy <strong>ngay lập tức</strong>, không chờ các con chậm hoặc đang hẹn giờ khác.</td>
      <td><code>getIgnoredChildrenFailures()</code> + các con đã kịp xong trước đó.</td>
      <td>Dừng sớm (fail-fast) để cha dọn con chưa chạy hoặc đổi phương án dự phòng (coi chừng con anh em đang <code>active</code> — Bẫy 2 bên dưới!).</td>
    </tr>
  </tbody>
</table>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Con chết: cần người sửa gốc lỗi rồi chạy lại con đó?</div><div class="lz-nsub">Dùng <strong>Mặc định (không đặt cờ)</strong> và <em>đừng</em> bật <code>removeOnFail: true</code>. Sửa xong gọi <code>await failedChild.retry()</code> — con chạy thành công là cha tự được gỡ kẹt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cần TẤT CẢ con đều thành công (thiếu 1 là hỏng cả gói)?</div><div class="lz-nsub">Đặt <code>failParentOnFailure: true</code> trên các con bắt buộc (và đặt luôn ở nút giữa nếu muốn lan lên ông nội).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chấp nhận thành công một phần — có cần đọc danh sách lý do lỗi không?</div><div class="lz-nsub"><strong>Có</strong> → <code>ignoreDependencyOnFailure: true</code> (đọc qua <code>getIgnoredChildrenFailures()</code>). <strong>Không (bước phụ tuỳ chọn)</strong> → <code>removeDependencyOnFailure: true</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cần cha tỉnh NGAY lập tức khi con đầu tiên lỗi để huỷ các con đang chờ?</div><div class="lz-nsub">Đặt <code>continueParentOnFailure: true</code> rồi gọi <code>removeUnprocessedChildren()</code> — chỉ an toàn khi các con anh em đang waiting/delayed, chưa <code>active</code>.</div></div></div>
</div>

<p><strong>Cách cứu cha bị kẹt bằng <code>child.retry()</code>:</strong> Ở chế độ mặc định (không đặt cờ), gọi <code>await failedChild.retry()</code> trên con đã <code>failed</code> sẽ đưa nó quay về hàng <code>:wait</code> để chạy lại; ngay khi con hoàn thành, BullMQ ghi kết quả vào <code>HASH :processed</code>, xoá khoá con khỏi <code>:dependencies</code> và tự động gỡ kẹt cho cha tỉnh dậy (kiểm chứng ở Kịch bản A2 bên dưới). <strong>Điều kiện bắt buộc:</strong> đừng bao giờ đặt <code>removeOnFail: true</code> trên job con nếu bạn muốn cứu flow bằng <code>child.retry()</code> — xoá mất job lỗi thì không còn gì để retry!</p>

<p><strong>Lưu ý đổi tên API ở BullMQ 5:</strong> Hãy luôn dùng <code>await job.getIgnoredChildrenFailures()</code> để đọc danh sách lỗi con bị bỏ qua. Tên hàm cũ <code>job.getFailedChildrenValues()</code> đã bị đánh dấu <code>@deprecated</code> trong <code>bullmq@5.81.6</code> (<code>classes/job.d.ts</code>) và sẽ bị xoá ở BullMQ v6.</p>

<p>Cùng kiểm chứng cả năm chính sách — gồm cả cách cứu cha bằng <code>child.retry()</code>, soi trực tiếp <code>HASH :failed</code> trong Redis cho cả <code>ignoreDependencyOnFailure</code> lẫn <code>continueParentOnFailure</code>, và tái hiện lỗi thật khi con anh em đang <code>active</code> (Kịch bản E2) — trong <strong>Demo 2</strong> (<code>chay/job-5-1-flow/02-child-failure-policies.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-1-flow/02-child-failure-policies.mjs (trích đoạn chính)</span>
const wParent = new Worker(
  qParent,
  async (job) =&gt; {
    const values = await job.getChildrenValues();
    const ignored = await job.getIgnoredChildrenFailures();
    const counts = await job.getDependenciesCount();
    console.log(&#96;  [parent] CHAY! ok=&#36;{Object.keys(values).length}, ignored=&#36;{Object.keys(ignored).length}, counts=&#36;{JSON.stringify(counts)}&#96;);
    if (counts.unprocessed &gt; 0) {
      <span class="tok-comment">// Chỉ dọn được con đang waiting/delayed — KHÔNG gỡ được con đang active!</span>
      await job.removeUnprocessedChildren();
    }
    return { okCount: Object.keys(values).length, failedCount: Object.keys(ignored).length };
  },
  { connection, prefix: PREFIX },
);</code></pre>

<div class="out">=== Kich ban A1: Mac dinh (khong dat co) -&gt; cuu bang removeChildDependency() ===
  Trang thai cha sau 220ms: waiting-children (parentRan=false)
  Cha bi ket! getDependenciesCount() =&gt; {"processed":1,"unprocessed":1,"ignored":0,"failed":0}
  [parent] CHAY! ok=1, ignored=0, counts={"processed":1,"unprocessed":0,"ignored":0,"failed":0}
  Sau khi goi badChild.removeChildDependency() -&gt; cha duoc giai thoat!
  Trang thai cha ket thuc: completed

=== Kich ban A2: Mac dinh (khong dat co) -&gt; cuu bang child.retry() ===
  Trang thai cha sau 220ms: waiting-children (parentRan=false)
  Cha bi ket! Goi badChild.retry() tren con da failed (khong dung removeOnFail: true)...
  [parent] CHAY! ok=2, ignored=0, counts={"processed":2,"unprocessed":0,"ignored":0,"failed":0}
  Sau khi badChild.retry() thanh cong -&gt; cha tu dong go ket va chay voi du 2 con!
  Trang thai cha ket thuc: completed

=== Kich ban B: failParentOnFailure: true ===
  Trang thai cha sau 220ms: failed (parentRan=false)
  failedReason cua cha: child labflow:lf-51-c-fpof:c-bad-lf-51-p-fpof failed
  [wParent error/failed] failed-event: child labflow:lf-51-c-fpof:c-bad-lf-51-p-fpof failed
  Trang thai cha ket thuc: failed

=== Kich ban C: ignoreDependencyOnFailure: true ===
  [parent] CHAY! ok=1, ignored=1, counts={"processed":1,"unprocessed":0,"ignored":1,"failed":0}
  [parent] getIgnoredChildrenFailures() =&gt; {"labflow:lf-51-c-idof:c-bad-lf-51-p-idof":"Anh hong dinh dang: corrupt.heic"}
  [redis]  HASH labflow:lf-51-p-idof:p-lf-51-p-idof:failed =&gt; {"labflow:lf-51-c-idof:c-bad-lf-51-p-idof":"Anh hong dinh dang: corrupt.heic"}
  Trang thai cha sau 220ms: completed (parentRan=true)
  Trang thai cha ket thuc: completed

=== Kich ban D: removeDependencyOnFailure: true ===
  [parent] CHAY! ok=1, ignored=0, counts={"processed":1,"unprocessed":0,"ignored":0,"failed":0}
  Trang thai cha sau 220ms: completed (parentRan=true)
  Trang thai cha ket thuc: completed

=== Kich ban E1: continueParentOnFailure: true (con kia dang delayed 2000ms) ===
  [parent] CHAY! ok=0, ignored=1, counts={"processed":0,"unprocessed":1,"ignored":1,"failed":0}
  [parent] getIgnoredChildrenFailures() =&gt; {"labflow:lf-51-c-cpof:c-bad-lf-51-p-cpof":"Anh hong dinh dang: corrupt.heic"}
  [redis]  HASH labflow:lf-51-p-cpof:p-lf-51-p-cpof:failed =&gt; {"labflow:lf-51-c-cpof:c-bad-lf-51-p-cpof":"Anh hong dinh dang: corrupt.heic"}
  [parent] Sau removeUnprocessedChildren() -&gt; counts={"processed":0,"unprocessed":0,"ignored":1,"failed":0}
  Trang thai cha sau 220ms: completed (parentRan=true)
  Trang thai cha ket thuc: completed

=== Kich ban E2: continueParentOnFailure: true (con kia dang ACTIVE 500ms) ===
  [parent] CHAY! ok=0, ignored=1, counts={"processed":0,"unprocessed":1,"ignored":1,"failed":0}
  [parent] getIgnoredChildrenFailures() =&gt; {"labflow:lf-51-c-cpof-act:c-bad-lf-51-p-cpof-act":"Anh hong dinh dang: corrupt.heic"}
  [parent] Sau removeUnprocessedChildren() -&gt; counts={"processed":0,"unprocessed":1,"ignored":1,"failed":0}
  Trang thai cha sau 250ms: failed (parentRan=true)
  failedReason cua cha: Job p-lf-51-p-cpof-act has pending dependencies. moveToFinished
  [wParent error/failed] Job p-lf-51-p-cpof-act has pending dependencies. moveToFinished | failed-event: Job p-lf-51-p-cpof-act has pending dependencies. moveToFinished
  Trang thai cha ket thuc: failed</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 1 — quên đặt chính sách lỗi làm cha treo âm thầm mãi mãi.</strong> Nhìn Kịch bản A1 và A2: ở chế độ mặc định, job cha KHÔNG chuyển sang <code>failed</code> — nó chỉ nằm im lìm trong <code>waiting-children</code> với <code>unprocessed: 1</code>. Hệ thống cảnh báo "job failed" sẽ im thin thít trừ khi bạn giám sát tuổi của <code>:waiting-children</code>! Hãy luôn đặt chính sách tường minh cho mọi job con — và nếu chủ đích chọn chế độ mặc định để người trực cứu thủ công, tuyệt đối đừng bật <code>removeOnFail: true</code> để còn gọi được <code>child.retry()</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy 2 — <code>continueParentOnFailure: true</code> sẽ làm cha <code>failed</code> nếu một con anh em đang <code>active</code>.</strong> So sánh Kịch bản E1 (con kia đang <code>delayed</code> 2000 ms) với Kịch bản E2 (con kia đang <code>active</code> 500 ms). Ở E2, <code>job.removeUnprocessedChildren()</code> <strong>không thể gỡ một con đang bị worker giữ lock chạy dở</strong>, nên <code>unprocessed</code> vẫn bằng <code>1</code>. Khi cha cố <code>return</code> để hoàn thành, BullMQ từ chối ngay bằng lỗi thật in ở trên: <code>Job p-lf-51-p-cpof-act has pending dependencies. moveToFinished</code>! Nếu bạn muốn cha chờ các con đang chạy kết thúc gọn gàng đồng thời vẫn thu thập lỗi con hỏng, hãy dùng <code>ignoreDependencyOnFailure: true</code>.</p></div>

<h3>4. Luồng động (moveToWaitingChildren + WaitingChildrenError): khi lúc đầu chưa biết có bao nhiêu job con</h3>
<p><code>FlowProducer.add()</code> rất tiện khi bạn đã biết chính xác danh sách con ngay tại lúc đẩy job. Nhưng nếu lúc nhận yêu cầu bạn <strong>chưa biết có bao nhiêu việc con</strong> thì sao? Hãy nhìn tình huống thật trong <strong>LabFlow Notify</strong>: sinh viên bấm "Hoàn tất trả phòng" cho phiên <code>SES-510</code>. Để API trả lời trong vài mili-giây, Express chỉ đẩy một job cha gọn nhẹ <code>{ sessionId: 'SES-510', step: 'DISCOVER' }</code>. Phải tới khi worker điều phối (orchestrator) truy vấn CSDL (hoặc giải nén tệp ZIP, hoặc gọi API phân trang bên ngoài), nó mới phát hiện phiên này có 3 ảnh — hay 12 ảnh, hay 0 ảnh.</p>

<p>BullMQ 5 giải bài toán này cực kỳ thanh lịch bằng <strong>mẫu máy trạng thái theo bước (step-machine pattern)</strong> kết hợp hai cơ chế trên chính job cha đang chạy:</p>
<ol>
  <li>Tạo các job con động bằng <code>childQueue.add()</code> hoặc <code>childQueue.addBulk()</code>, gắn <code>opts: { parent: { id: job.id, queue: job.queueQualifiedName } }</code>. Chú ý thuộc tính <code>job.queueQualifiedName</code> — BullMQ tự ghép sẵn chuỗi <code>&lt;prefix&gt;:&lt;queueName&gt;</code> chuẩn xác để bạn không bao giờ gõ sai định dạng.</li>
  <li>Lưu bước kế tiếp bằng <code>await job.updateData({ ...job.data, step: 'AGGREGATE' })</code> <em>trước khi</em> cho cha đi ngủ.</li>
  <li>Gọi <code>const shouldWait = await job.moveToWaitingChildren(token)</code>, trong đó <code>token</code> là <strong>tham số thứ hai</strong> của hàm xử lý Worker <code>async (job, token) =&gt; { ... }</code>. Nếu <code>shouldWait</code> trả về <code>true</code>, bạn <strong>BẮT BUỘC</strong> phải <code>throw new WaitingChildrenError()</code> để báo cho Worker nhả lock mà KHÔNG đánh dấu job là hoàn thành hay thất bại. Nếu <code>shouldWait</code> trả về <code>false</code> (nghĩa là các con chạy quá nhanh và đã xong hết trước khi cha kịp chuyển trạng thái), cha cứ đi thẳng xuống nhánh <code>AGGREGATE</code>!</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cha chạy bước DISCOVER (khám phá)</div><div class="lz-nsub">Đọc CSDL (SQLite/PostgreSQL) theo <code>sessionId = SES-510</code> và phát hiện 3 ảnh minh chứng đã tải lên.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Sinh N job con gắn con trỏ parent</div><div class="lz-nsub">Gọi <code>qResize.addBulk(...)</code> kèm <code>jobId</code> xác định và <code>opts.parent = { id: job.id, queue: job.queueQualifiedName }</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cập nhật step &amp; gọi moveToWaitingChildren(token)</div><div class="lz-nsub">Ghi <code>step: 'AGGREGATE'</code> vào <code>job.data</code>, tự chuyển về <code>:waiting-children</code>, rồi ném <code>new WaitingChildrenError()</code> khi <code>shouldWait === true</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cha ngủ (tốn 0 slot worker) lúc con chạy</div><div class="lz-nsub">Worker nén ảnh xử lý song song cả 3 thumbnail và tự ghi từng kết quả vào <code>HASH :processed</code> của cha.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Cha tỉnh dậy ở bước AGGREGATE (tổng hợp)</div><div class="lz-nsub">BullMQ tự đẩy cha lại vào <code>:wait</code>. Cha bỏ qua <code>DISCOVER</code>, gọi <code>getChildrenValues()</code>, ghi báo cáo cuối vào CSDL và hoàn thành.</div></div></div>
</div>

<p>Chạy <strong>Demo 3</strong> (<code>chay/job-5-1-flow/03-dynamic-children-step-machine.mjs</code>), kết hợp <code>node:sqlite</code> (<code>DatabaseSync</code>, có sẵn không cần cờ từ Node 22.13) với luồng con động của BullMQ 5, rồi kiểm tra lại toàn bộ cây bằng <code>flowProducer.getFlow()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-1-flow/03-dynamic-children-step-machine.mjs (trích đoạn chính)</span>
import { Queue, Worker, QueueEvents, FlowProducer, WaitingChildrenError } from 'bullmq';

const wOrch = new Worker(
  Q_ORCH,
  async (job, token) =&gt; {
    const step = job.data.step ?? 'DISCOVER';
    console.log(&#96;[worker:orch]   job=&#36;{job.id} chay step=&#36;{step}&#96;);

    if (step === 'DISCOVER') {
      const photos = db
        .prepare('SELECT id, file_name, bytes FROM checkout_photos WHERE session_id = ? ORDER BY id')
        .all(job.data.sessionId);

      await qResize.addBulk(
        photos.map((p) =&gt; ({
          name: 'make-thumb',
          data: { photoId: p.id, fileName: p.file_name, bytes: p.bytes },
          opts: {
            jobId: &#96;dyn-&#36;{job.data.sessionId}-p&#36;{p.id}&#96;,
            parent: { id: job.id, queue: job.queueQualifiedName },
          },
        })),
      );

      await job.updateData({ ...job.data, step: 'AGGREGATE', expectedCount: photos.length });

      const shouldWait = await job.moveToWaitingChildren(token);
      if (shouldWait) {
        throw new WaitingChildrenError();
      }
    }

    const values = await job.getChildrenValues();
    const items = Object.values(values).sort((a, b) =&gt; a.photoId - b.photoId);
    const totalThumbBytes = items.reduce((s, x) =&gt; s + x.thumbBytes, 0);
    db.prepare(
      'INSERT OR REPLACE INTO checkout_reports (session_id, total_photos, total_thumb_bytes, status) VALUES (?, ?, ?, ?)',
    ).run(job.data.sessionId, items.length, totalThumbBytes, 'DONE');
    return { sessionId: job.data.sessionId, photoCount: items.length, totalThumbBytes };
  },
  { connection, prefix: PREFIX },
);</code></pre>

<div class="out">[worker:orch]   job=orch-SES-510 chay step=DISCOVER
[worker:orch]   Tim thay 3 anh trong DB -&gt; sinh 3 job con
[worker:orch]   moveToWaitingChildren() =&gt; true
[worker:resize] photo#1 (bench-left.jpg) -&gt; thumb 192000 B
[worker:resize] photo#2 (bench-right.jpg) -&gt; thumb 156000 B
[worker:resize] photo#3 (multimeter-off.jpg) -&gt; thumb 129600 B
[worker:orch]   job=orch-SES-510 chay step=AGGREGATE
[worker:orch]   Da gom 3/3 anh, tong thumb=477600 B

Ket qua cuoi flow dong: {"sessionId":"SES-510","photoCount":3,"totalThumbBytes":477600}
Dong luu trong SQLite:  {"session_id":"SES-510","total_photos":3,"total_thumb_bytes":477600,"status":"DONE"}
getFlow() snapshot: root=orch-SES-510, so con=3, id con=["dyn-SES-510-p1","dyn-SES-510-p2","dyn-SES-510-p3"]</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên gọi <code>job.updateData()</code> hoặc không đặt <code>jobId</code> xác định cho con sẽ biến flow động thành vòng lặp đẻ con vô hạn.</strong> Khi BullMQ đánh thức cha từ <code>waiting-children</code>, nó chạy lại hàm xử lý Worker <em>từ dòng đầu tiên</em>. Nếu bạn quên nâng <code>step</code>, hoặc tiến trình chết đúng khe giữa <code>addBulk()</code> và <code>updateData()</code>, lần sau cha tỉnh dậy lại chui vào <code>DISCOVER</code>. Nếu các con không có <code>jobId</code> xác định (như <code>dyn-SES-510-p1</code>, nhờ cơ chế chống trùng <code>jobId</code> đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>), cha sẽ đẻ thêm một đợt con trùng nữa và lặp mãi! Luôn lắp đủ ba lớp bảo vệ: (1) <code>jobId</code> xác định cho từng con, (2) kiểm tra <code>job.data.step</code> và cập nhật trước khi gọi <code>moveToWaitingChildren(token)</code>, và (3) lệnh ghi bước <code>AGGREGATE</code> phải idempotent (chạy lại không hại, ví dụ <code>INSERT OR REPLACE</code> / <code>ON CONFLICT DO UPDATE</code> — xem <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</p></div>

<h3>5. Cây nhiều tầng (multi-level), phép tính bộ nhớ Redis và 2 cái bẫy kín trên production</h3>
<p>Luồng BullMQ không dừng lại ở 2 tầng. Một nút ở giữa cây có thể vừa là <strong>cha</strong> của các nút lá, vừa là <strong>con</strong> của nút gốc. BullMQ luôn thực thi cây theo đúng một chiều duy nhất: <strong>từ lá lên gốc (bottom-up)</strong>:</p>
<ul>
  <li><strong>Tầng 2 (lá trên <code>lf-51-photo</code>):</strong> nén <code>p1.jpg</code> và <code>p2.jpg</code> song song, đẩy lên R2, rồi chỉ trả metadata gọn nhẹ (<code>{ thumbUrl, kb }</code>).</li>
  <li><strong>Tầng 1 (giữa trên <code>lf-51-report</code>):</strong> tỉnh dậy sau khi cả hai lá xong, gọi <code>getChildrenValues()</code>, dựng biên bản PDF và trả về <code>{ reportUrl, photoCount }</code>.</li>
  <li><strong>Tầng 0 (gốc trên <code>lf-51-email</code>):</strong> tỉnh dậy sau khi tầng giữa xong, gọi <code>getChildrenValues()</code> — và <strong>chỉ thấy con trực tiếp</strong> là <code>mid-report-51</code> (không thấy hai nút lá <code>leaf-p1</code> / <code>leaf-p2</code>) — rồi gửi email tổng hợp.</li>
</ul>

<p><strong>Phép tính ước lượng bộ nhớ Redis (ghi rõ giả định để bạn tự tính lại):</strong> Nhớ rằng <code>returnvalue</code> của mọi con đều được sao chép vào <code>HASH :processed</code> của cha ngay trên RAM của Redis. Giả sử một lập trình viên bất cẩn trả về ảnh thumbnail base64 hoặc mảng JSON dài 20 KB cho mỗi con trong một flow có 500 con, và có 100 flow chạy đồng thời (chưa tính chi phí cấu trúc nội bộ của Redis). Chỉ tính riêng phần dữ liệu: <code>500 × 20 KB = 10 MB</code> mỗi cha × <code>100 flow ≈ 1 GB</code> RAM Redis chỉ để chứa các hash <code>:processed</code>! Trên một VPS 6 GB RAM như <code>cuongthai.com</code> (phải chia nhau cho Next.js, Express, PostgreSQL và Redis), Redis sẽ sớm đụng trần bộ nhớ (xem <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>). Ngược lại, trong Demo 4 dưới đây, toàn bộ payload JSON mà tầng gốc nhận từ <strong>một con giữa</strong> qua <code>JSON.stringify(childVals)</code> đo đúng <strong>102 byte</strong>. Với giả định mọi con trong một flow 500 con đều lưu tệp lớn trên Cloudflare R2 và chỉ trả con trỏ metadata gọn ~100 byte tương tự, 500 con chỉ chiếm khoảng <code>50 KB</code> — nhỏ hơn xấp xỉ 200 lần so với mức 20 KB/con. Bạn có thể tự nhân lại theo số con và kích thước object trả về của dự án mình bằng <code>Buffer.byteLength(JSON.stringify(result), 'utf8')</code>.</p>

<p>Giờ hãy chạy <strong>Demo 4</strong> (<code>chay/job-5-1-flow/04-multi-level-and-pitfalls.mjs</code>) để nhìn tận mắt 2 cái bẫy cực kín trên BullMQ 5.81.6 thật: (1) đặt <code>removeOnComplete: true</code> ở các nút lá, và (2) quên truyền <code>prefix: 'labflow'</code> vào <code>FlowProducer</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-1-flow/04-multi-level-and-pitfalls.mjs (trích đoạn chính)</span>
const tree = await flow.add({
  name: 'send-checkout-email',
  queueName: Q_EMAIL,
  data: { email: 'cuong@fpt.edu.vn' },
  opts: { jobId: 'root-email-51' },
  children: [
    {
      name: 'build-lab-report',
      queueName: Q_REPORT,
      data: { bookingId: 'BK-5199' },
      opts: { jobId: 'mid-report-51' },
      children: [
        { name: 'resize', queueName: Q_PHOTO, data: { file: 'p1.jpg' }, opts: { jobId: 'leaf-p1', removeOnComplete: true } },
        { name: 'resize', queueName: Q_PHOTO, data: { file: 'p2.jpg' }, opts: { jobId: 'leaf-p2', removeOnComplete: true } },
      ],
    },
  ],
});

<span class="tok-comment">// Phần 2: Quên truyền prefix cho FlowProducer trong khi Worker dùng prefix: 'labflow'</span>
const badFlow = new FlowProducer({ connection }); <span class="tok-comment">// mặc định dùng prefix 'bull'!</span>
await badFlow.add({
  name: 'send-checkout-email',
  queueName: Q_EMAIL,
  opts: { jobId: 'ghost-parent' },
  children: [{ name: 'resize', queueName: Q_PHOTO, data: { file: 'ghost.jpg' }, opts: { jobId: 'ghost-leaf' } }],
});</code></pre>

<div class="out">=== PHAN 1: Cay 3 tang + removeOnComplete: true o con ===
Thu tu chay (la -&gt; giua -&gt; goc): leaf:leaf-p1 -&gt; leaf:leaf-p2 -&gt; mid:mid-report-51 -&gt; root:root-email-51
Ket qua tang goc: {"sentTo":"cuong@fpt.edu.vn","reportUrl":"r2://labflow/reports/BK-5199.pdf","childPayloadBytes":102}
getFlow() mid=mid-report-51, children=["undefined (da bi xoa)","undefined (da bi xoa)"]
  HASH leaf-p1 con ton tai? false | HASH mid:processed con ton tai? true

=== PHAN 2: Bay lech prefix giua FlowProducer va Worker ===
  LIST bull:lf-51-photo:wait    = ["ghost-leaf"] (bi bo quen!)
  LIST labflow:lf-51-photo:wait = [] (worker dang nghe o day!)</div>

<p>Đọc thật kỹ Phần 1 — đây là chi tiết khiến ngay cả người từng dùng BullMQ cũng bất ngờ:</p>
<ul>
  <li>Vì BullMQ sao chép <code>returnvalue</code> của con vào <code>HASH mid-report-51:processed</code> <em>trước khi</em> xoá hash con, nên <code>getChildrenValues()</code> ở tầng giữa <strong>vẫn chạy thành công</strong> dù <code>HASH leaf-p1</code> không còn tồn tại trong Redis!</li>
  <li><strong>Tuy nhiên</strong>, khi sau đó bạn gọi <code>flow.getFlow({ id: 'root-email-51', queueName: Q_EMAIL, depth: 3 })</code> để hiển thị cây tiến độ trên màn hình quản trị hoặc gỡ lỗi, mảng <code>children</code> sẽ chứa phần tử <strong><code>undefined</code></strong> tại vị trí mọi con đã bị xoá! Nếu mã giao diện gọi thẳng <code>c.job.id</code> mà không kiểm tra <code>if (!c)</code> sẽ nổ <code>TypeError</code> ngay lập tức. Hãy ưu tiên <code>removeOnComplete: { age: 3600, count: 1000 }</code> thay vì <code>removeOnComplete: true</code> nếu bạn cần tra cứu lại cây bằng <code>getFlow()</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — lệch <code>prefix</code>, nhét hàng nghìn con vào một <code>MULTI/EXEC</code>, và lỗi <code>CROSSSLOT</code> trên Redis Cluster.</strong> (1) Như Phần 2 vừa chứng minh, một <code>FlowProducer</code> không có cùng <code>prefix</code> với <code>Worker</code> sẽ đẩy cả cây vào <code>bull:*</code> mà KHÔNG hề báo lỗi — worker của bạn cứ nhìn mãi vào hàng đợi rỗng <code>labflow:*</code>. (2) Vì <code>flowProducer.add()</code> gom mọi nút trong cây vào <em>một</em> giao dịch Redis <code>MULTI/EXEC</code> duy nhất, việc đẩy 10.000 con cùng lúc sẽ chặn vòng lặp đơn luồng của Redis và làm phình bộ đệm — với fan-out khổng lồ hãy chia lô theo <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Bài 5.4: Gom việc theo lô</a>. (3) Trên Redis Cluster (cụm nhiều nút Redis), Redis chia toàn bộ khoá vào 16.384 ngăn logic gọi là <strong>hash slot</strong> rải trên các máy, và sẽ ném lỗi <strong><code>CROSSSLOT</code></strong> nếu một lệnh <code>MULTI/EXEC</code> hay Lua script đụng tới các khoá nằm khác hash slot. Đặt phần tiền tố dùng chung trong cặp ngoặc nhọn — gọi là <strong>hash tag</strong>, ví dụ <code>prefix: '{labflow}'</code> — bảo Redis Cluster chỉ băm đúng phần chữ bên trong <code>{...}</code>, ép mọi hàng đợi trong cùng flow rơi vào cùng một hash slot.</p></div>

<h3>6. Tình huống "nếu… thì sao", liên hệ thực tế, góc kẻ xấu và ranh giới kiến trúc</h3>
<p>Trước khi áp <code>FlowProducer</code> vào dự án của mình, hãy đi qua bốn tình huống "nếu… thì sao" hay làm đội ngũ phát triển lúng túng nhất:</p>

<ul>
  <li><strong>Nếu cha và con nằm chung MỘT hàng đợi với <code>concurrency: 1</code> thì có bị deadlock (tắc cứng) không?</strong> Không deadlock, vì cha nằm ở <code>waiting-children</code> chứ không chiếm slot worker. Tuy nhiên khi tải cao, lúc cha tỉnh dậy và xếp vào cuối hàng <code>:wait</code>, nó có thể bị <strong>starvation (chết đói)</strong> — tức là job đã sẵn sàng chạy nhưng phải chờ mãi không tới lượt vì dòng job con mới liên tục chiếm hết slot worker phía trước. Tách hàng đợi riêng cho cha (<code>lf-51-bundle</code>) giúp bước gom kết quả chạy ngay lập tức và cho phép mở rộng số worker ảnh độc lập với worker gửi mail.</li>
  <li><strong>Nếu Con 1 đã trừ tiền hoặc giữ chỗ phòng xong, rồi Con 2 chết hẳn — BullMQ có tự hoàn tác (rollback) Con 1 không?</strong> <strong>KHÔNG!</strong> BullMQ Flow chỉ là cây phụ thuộc thời gian chạy, <em>không phải</em> giao dịch phân tán ACID. Nó không bao giờ tự sinh hành động hoàn tiền hay nhả phòng. Khi quy trình nghiệp vụ cần bù trừ khi hỏng giữa chừng, bạn cần mẫu <strong>Saga</strong> — sẽ học sâu ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4: Quy trình nghiệp vụ nhiều bước (saga)</a>.</li>
  <li><strong>Nếu hai request cùng lúc kích hoạt đúng một flow giống hệt nhau thì sao?</strong> Hãy nhớ sự cố thật ngày <strong>19–20/08/2026</strong> khi phát hành app desktop của <code>cuongthai.com</code>: nhiều phiên cùng bấm phát hành gây ra 11 lần tăng số phiên bản trong 4,5 giờ và dựng trùng hai lượt lên cùng một bản phát hành vì hàng đợi chỉ <em>xếp hàng</em> chứ không <em>chặn trùng</em>. Với flow nhiều bước cũng vậy: luôn đặt <code>jobId</code> gốc xác định (như <code>bundle-BK-5101</code>) CỘNG thêm chốt kiểm trạng thái hoặc ràng buộc <code>UNIQUE</code> trong CSDL (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</li>
  <li><strong>Nếu luồng công việc có dạng hình kim cương (hai cha cùng chờ chung MỘT con) hoặc pipeline phân tích dữ liệu kéo dài nhiều ngày?</strong> Trong BullMQ, mỗi con chỉ có tối đa <strong>một</strong> <code>opts.parent</code> — flow của BullMQ là <em>cây (tree)</em>, không phải đồ thị tổng quát nhiều cha chung con. Với các pipeline dữ liệu hàng trăm bảng SQL/ETL phức tạp, hãy dùng bộ điều phối DAG chuyên biệt như Apache Airflow hoặc Dagster (xem khoá <a href="/courses/data-engineering">Data Engineering</a>).</li>
</ul>

<div class="note-ct"><strong>Liên hệ trực tiếp với <code>cuongthai.com</code>:</strong> <code>cuongthai.com</code> chạy sau Cloudflare (cắt request bằng lỗi 524 nếu origin không phản hồi sau khoảng 2 phút — mặc định 125 giây) trên một VPS 6 GB RAM dùng chung cho Next.js, Express, PostgreSQL và Redis, còn ảnh/video đặt trên Cloudflare R2 (xem <a href="/courses/object-storage/learn?lessonSlug=os-1-3-multipart">Object Storage — Bài 1.3</a>). Kiến trúc thực tế đó giải thích trọn vẹn vì sao luồng cha–con phải lưu tệp lớn trên R2 và chỉ truyền khoá đường dẫn gọn (~100 byte) qua hash <code>:processed</code> trong Redis: HTTP trả lời tức thì và RAM Redis luôn thoáng.</div>

<div class="callout danger"><p><strong>Góc kẻ xấu — Tấn công khuếch đại rẽ nhánh (fan-out amplification) &amp; bom nén (zip-bomb flow):</strong> <strong>Zip-bomb (bom nén)</strong> là một tệp nén siêu nhỏ (vd 50 KB) được chế tạo có chủ đích để khi giải nén sẽ bung ra hàng GB dữ liệu hoặc hàng nghìn tệp nhỏ, làm cạn RAM, ổ đĩa hay CPU của máy chủ. Hãy tưởng tượng endpoint trả phòng LabFlow cho phép gửi tệp ZIP hoặc mảng danh sách key tệp, rồi flow động sinh ra mỗi tệp một job con nén ảnh. Kẻ xấu gửi một tệp ZIP 50 KB chứa 5.000 ảnh rỗng hợp lệ (hoặc mảng 5.000 key). Chỉ MỘT request HTTP đã khuếch đại thành 5.000 job BullMQ — làm ngập RAM Redis, vắt kiệt CPU worker nén ảnh, làm kẹt hàng đợi của sinh viên khác (xem <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3: Công bằng và ưu tiên</a>), và đốt sạch hạn mức API bên thứ ba (xem <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2: Hàng đợi giới hạn tần suất</a>).<br><strong>Cách phòng thủ 4 lớp:</strong> (1) Chặn cứng <code>MAX_CHILDREN_PER_FLOW</code> (vd tối đa 20 ảnh/lượt trả phòng) ngay ở lớp kiểm tra HTTP <em>và</em> trong bước <code>DISCOVER</code> trước khi gọi <code>addBulk()</code>; (2) giới hạn cả dung lượng từng tệp lẫn tổng dung lượng sau giải nén; (3) đặt giới hạn độ sâu đệ quy cho flow động; (4) bật <code>sizeLimit</code> trên job và đặt <code>removeOnComplete: { age, count }</code> có chặn trên.</p></div>

<h3>7. 🏢 Ở công ty làm thế nào</h3>
<p>Trong hệ thống Node.js doanh nghiệp, hiếm khi ai viết <code>new FlowProducer(...)</code> rải rác trong từng controller. Bốn quy ước dưới đây giúp flow vận hành êm và dễ cứu hộ lúc 3 giờ sáng:</p>

<ol>
  <li><strong>Một module cấu hình tập trung:</strong> Export <code>BULL_CONNECTION</code>, <code>BULL_PREFIX</code> (dùng dạng <code>'{labflow}'</code> nếu dự kiến sau này lên Redis Cluster) và bảng tên hàng đợi từ duy nhất một tệp, dùng chung cho cả <code>Queue</code>, <code>Worker</code>, <code>FlowProducer</code> và <code>QueueEvents</code>. Lỗi lệch <code>prefix</code> bị loại trừ ngay từ thiết kế.</li>
  <li><strong>Quy tắc kết quả chỉ chứa con trỏ:</strong> Khi review code, từ chối mọi job con trả về Buffer ảnh, chuỗi HTML dài hay mảng hàng nghìn dòng. Con phải lưu sản phẩm ra Object Storage (R2/S3) hoặc PostgreSQL rồi chỉ trả về bản tóm tắt JSON vài chục đến vài trăm byte (key, dung lượng, mã kiểm tra).</li>
  <li><strong>Runbook (sổ tay xử lý sự cố) cho <code>:waiting-children</code> bị treo:</strong> Đặt cảnh báo nếu job lâu nhất trong <code>:waiting-children</code> vượt quá SLA (vd quá 30 phút). Luôn giữ job lỗi trong Redis (đừng bật <code>removeOnFail: true</code>; hãy đặt giới hạn như <code>removeOnFail: { age: 86400, count: 1000 }</code>) để người trực còn kiểm tra và retry được. Quy trình trực sự cố gồm 3 bước: gọi <code>await parent.getDependencies({ unprocessed: {} })</code> để tìm đích danh con nào đang chết hoặc treo, đọc <code>failedReason</code> và log của con đó (xem <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Bài 2.2</a>), rồi chọn: (a) sửa gốc lỗi và chạy <code>const child = await childQueue.getJob(childId); await child.retry();</code> (con chạy xong là cha tự tỉnh dậy), hoặc (b) chủ động bỏ qua con lỗi để giải thoát cha bằng <code>await child.removeChildDependency()</code>.</li>
  <li><strong>Bảng kiểm 4 câu hỏi khi review PR dùng Flow:</strong> (a) Một con chết hẳn sau khi hết retry thì cha làm gì? (b) Tác dụng phụ ở <em>cả</em> job con (at-least-once) lẫn bước <code>AGGREGATE</code> của cha đã idempotent chưa? (c) Số lượng con tối đa đã bị chặn cứng chưa? (d) Cấu hình <code>removeOnComplete</code> và <code>removeOnFail</code> có giữ đủ lịch sử cho <code>getFlow()</code> và <code>child.retry()</code> không?</li>
</ol>

<p>Dưới đây là mẫu factory dùng chung cấu hình ở môi trường sản xuất (đoạn mã minh hoạ cấu trúc sản xuất, không chạy độc lập — tên hàng đợi khớp với Demo 1). Khi truyền <code>CHECKOUT_FLOW_OPTS</code> làm tham số thứ hai của <code>flowProducer.add(tree, CHECKOUT_FLOW_OPTS)</code>, mỗi key trong <code>queuesOptions</code> là <strong>tên hàng đợi</strong> (áp cho cả nút cha lẫn nút con thuộc hàng đợi đó) và <code>defaultJobOptions</code> của nó được gộp vào mọi job thêm qua flow đó:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Minh hoạ factory dùng chung ở production (không chạy độc lập — cần cấu hình app của bạn)</span>
import { FlowProducer, type FlowOpts } from 'bullmq';

export const BULL_PREFIX = process.env.BULL_PREFIX ?? 'labflow';
export const BULL_CONNECTION = {
  host: process.env.REDIS_HOST ?? '127.0.0.1',
  port: Number(process.env.REDIS_PORT ?? 6379),
  maxRetriesPerRequest: null as null,
};

export const flowProducer = new FlowProducer({
  connection: BULL_CONNECTION,
  prefix: BULL_PREFIX,
});

<span class="tok-comment">// Key = tên queue (cha hoặc con); defaultJobOptions gộp vào mọi job thêm qua flow đó</span>
export const CHECKOUT_FLOW_OPTS: FlowOpts = {
  queuesOptions: {
    'lf-51-media': { defaultJobOptions: { attempts: 3, backoff: { type: 'exponential', delay: 1000 }, removeOnFail: { age: 86400, count: 1000 } } },
    'lf-51-pdf': { defaultJobOptions: { attempts: 3, backoff: { type: 'exponential', delay: 1000 }, removeOnFail: { age: 86400, count: 1000 } } },
    'lf-51-bundle': { defaultJobOptions: { attempts: 3, removeOnComplete: { age: 86400, count: 5000 }, removeOnFail: { age: 86400, count: 1000 } } },
  },
};</code></pre>

<h3>8. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] <code>FlowProducer</code> của BullMQ khác gì việc viết <code>await Promise.all(...)</code> trong route Express hoặc nhồi hết vào một Worker duy nhất?</strong><br>
    <em>Câu trả lời mẫu:</em> Trong route HTTP, <code>Promise.all</code> giữ kết nối khách hàng mở tới khi mọi việc nặng xong, dễ bị cắt timeout (như Cloudflare 524) và mất việc nếu server sập. Trong một worker duy nhất, chỉ cần 1 bước lỗi là retry phải chạy lại cả các bước đã xong, đồng thời trộn việc nặng CPU với việc nặng I/O. <code>FlowProducer</code> cho cha nằm nghỉ ở <code>waiting-children</code> (0 slot worker), chia các con ra các hàng đợi chuyên biệt có concurrency và retry độc lập, rồi tự đánh thức cha khi tất cả hoàn tất.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Vì sao <code>FlowProducer.add()</code> phải gói toàn bộ việc tạo node vào một giao dịch Redis <code>MULTI/EXEC</code>?<br>
    <em>Lỗi trả lời hay gặp:</em> Trả lời chung chung "FlowProducer chạy nhanh hơn vì JavaScript đơn luồng" mà không nói được tách hàng đợi, chịu lỗi độc lập và chờ không tốn slot worker.</li>

  <li><strong>[Junior · 1–2 năm] Một trong năm job con trong luồng BullMQ thất bại sau khi hết sạch số lần retry. Mặc định chuyện gì xảy ra với job cha, và bạn xử lý thế nào nếu muốn chấp nhận thành công bán phần?</strong><br>
    <em>Câu trả lời mẫu:</em> Mặc định, job cha nằm kẹt vĩnh viễn ở trạng thái <code>waiting-children</code> vì khoá con lỗi vẫn còn trong <code>SET :dependencies</code>. Nếu muốn hỏng một con là hỏng cả luồng, gắn <code>failParentOnFailure: true</code> trên con. Nếu muốn thành công bán phần (vd 4 ảnh nén xong, 1 ảnh hỏng), gắn <code>ignoreDependencyOnFailure: true</code> trên con để cha vẫn tỉnh dậy sau khi các con khác xong, đọc phần thành công qua <code>getChildrenValues()</code> và đọc danh sách lỗi qua <code>getIgnoredChildrenFailures()</code>.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Điều gì bất ngờ xảy ra nếu bạn dùng <code>continueParentOnFailure: true</code> trong lúc một con anh em khác đang ở trạng thái <code>active</code>?<br>
    <em>Lỗi trả lời hay gặp:</em> Tưởng nhầm mặc định cha sẽ tự động chuyển sang <code>failed</code>, hoặc nêu tên hàm cũ <code>getFailedChildrenValues()</code> đã deprecated ở BullMQ 5 mà không biết <code>getIgnoredChildrenFailures()</code>.</li>

  <li><strong>[Junior · 1–2 năm] Một job con đẩy ảnh lên R2 (hoặc ghi dòng vào CSDL) xong thì worker sập trước khi báo về Redis, khiến BullMQ cho con chạy lại lần thứ hai. Khi đó job cha thấy gì trong <code>getChildrenValues()</code>, và bạn bảo vệ hệ thống ra sao?</strong><br>
    <em>Câu trả lời mẫu:</em> Vì <code>HASH :processed</code> là bản đồ đánh khoá theo <code>&lt;prefix&gt;:&lt;childQueue&gt;:&lt;childId&gt;</code>, lần hoàn thành thứ hai chỉ ghi đè đúng một trường đó bằng <code>returnvalue</code> mới nhất — nên cha vẫn chỉ thấy <strong>một</strong> mục duy nhất cho con đó trong <code>getChildrenValues()</code>, không bị nhân đôi. Tuy nhiên tác dụng phụ bên ngoài của con đã chạy 2 lần! Do đó mọi job con đều phải thiết kế idempotent (key R2 xác định để ghi đè an toàn, ràng buộc <code>UNIQUE</code> / upsert trong CSDL, hoặc idempotency key khi gọi API ngoài), chứ không chỉ làm idempotent ở bước <code>AGGREGATE</code> của cha.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Vì sao cơ chế flow của BullMQ không biến các job con thành giao đúng-một-lần (exactly-once)?<br>
    <em>Lỗi trả lời hay gặp:</em> Tưởng chỉ bước gom kết quả của cha mới cần idempotent, hoặc nghĩ <code>getChildrenValues()</code> sẽ xuất hiện hai mục trùng khi con chạy hai lần.</li>

  <li><strong>[Mid · 2 năm] Khi nào bạn KHÔNG thể dùng <code>FlowProducer.add()</code> tĩnh, và cài đặt flow sinh con động trong BullMQ 5 thế nào cho an toàn?</strong><br>
    <em>Câu trả lời mẫu:</em> Khi số lượng hoặc danh sách con chỉ biết sau khi cha truy vấn CSDL, giải nén tệp hoặc gọi API ngoài. Ta dùng mô hình máy trạng thái ngay trên <code>job.data.step</code>: ở bước <code>DISCOVER</code>, đẩy các con bằng <code>addBulk</code> kèm <code>opts.parent = { id: job.id, queue: job.queueQualifiedName }</code> và <code>jobId</code> xác định, gọi <code>await job.updateData({ ...step: 'AGGREGATE' })</code>, rồi gọi <code>const shouldWait = await job.moveToWaitingChildren(token)</code> và ném <code>new WaitingChildrenError()</code> nếu <code>shouldWait</code> là <code>true</code>. Khi tỉnh dậy, cha đi thẳng vào <code>AGGREGATE</code>.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Tại sao phải kiểm tra giá trị boolean trả về của <code>moveToWaitingChildren(token)</code> chứ không ném <code>WaitingChildrenError</code> vô điều kiện?<br>
    <em>Lỗi trả lời hay gặp:</em> Quên truyền tham số thứ hai <code>token</code> của hàm processor vào <code>moveToWaitingChildren(token)</code>, hoặc quên đặt <code>jobId</code> xác định dẫn tới vòng lặp đẻ con vô hạn khi crash.</li>

  <li><strong>[Senior · 3+ năm] Hệ thống cần xử lý 10.000 bản ghi rồi gom kết quả, HOẶC cần hoàn tiền ở Bước 1 nếu Bước 3 thất bại. Có nên nhét một trong hai bài toán này vào một cây <code>FlowProducer</code> duy nhất không?</strong><br>
    <em>Câu trả lời mẫu:</em> Không với cả hai. Thứ nhất, đẩy 10.000 con trong một lệnh <code>flowProducer.add()</code> nhét 10.000 thao tác vào một giao dịch Redis <code>MULTI/EXEC</code> duy nhất, làm khựng luồng đơn Redis và làm phình <code>:dependencies</code> / <code>:processed</code> — thay vào đó hãy chia thành các lô (vd 100 lô × 100 mục) hoặc theo dõi tiến độ bằng PostgreSQL. Thứ hai, BullMQ Flow không tự hoàn tác nghiệp vụ; để đảo ngược tác dụng phụ đã xảy ra cần kiến trúc Saga với các bước bù trừ rõ ràng và khoá idempotency.<br>
    <em>Câu hỏi đào sâu "vì sao":</em> Trên Redis Cluster, hash slot ảnh hưởng thế nào tới một flow trải qua nhiều hàng đợi?<br>
    <em>Lỗi trả lời hay gặp:</em> Nhầm <code>FlowProducer</code> là trình quản lý giao dịch phân tán ACID, hoặc trả nguyên mảng dữ liệu hàng MB từ con vào Redis <code>:processed</code>.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy lại đủ 4 demo trên máy của bạn</strong> (cần Node 22+ và <code>redis-server</code>): lần lượt chạy <code>node chay/job-5-1-flow/01-basic-flow-redis-keys.mjs</code>, rồi <code>02-child-failure-policies.mjs</code>, <code>03-dynamic-children-step-machine.mjs</code> và <code>04-multi-level-and-pitfalls.mjs</code>. Đối chiếu Mốc 1 → Mốc 2 → Mốc 3 trong Demo 1 để thấy tận mắt <code>:dependencies</code> rút dần trong khi <code>:processed</code> tăng lên.</li>
    <li><strong>Thử nghiệm lỗi bán phần trong Demo 3:</strong> Sao chép tệp <code>chay/job-5-1-flow/03-dynamic-children-step-machine.mjs</code> ra một bản nháp, chèn thêm ảnh thứ tư <code>corrupt-4.heic</code> vào bảng SQLite <code>checkout_photos</code>, cho <code>wResize</code> ném lỗi khi gặp đuôi <code>.heic</code>, rồi gắn <code>ignoreDependencyOnFailure: true</code> cho các con được sinh động (<em>Gợi ý:</em> đặt <code>ignoreDependencyOnFailure: true</code> trong <code>opts</code> của từng phần tử truyền vào <code>qResize.addBulk(...)</code> ngay cạnh <code>parent</code>; <code>attempts</code> mặc định bằng <code>1</code> nên con gặp lỗi sẽ chuyển sang <code>failed</code> ngay). Sửa nhánh <code>AGGREGATE</code> để gọi thêm <code>await job.getIgnoredChildrenFailures()</code> và in ra cả số ảnh thành công lẫn số ảnh bị bỏ qua.</li>
    <li><strong>Tái hiện và sửa bẫy lệch prefix trong Demo 4:</strong> Trong bản nháp của <code>04-multi-level-and-pitfalls.mjs</code>, bổ sung <code>prefix: PREFIX</code> vào <code>badFlow</code> rồi chạy lại để xác nhận <code>ghost-leaf</code> không còn nằm lạc ở <code>bull:lf-51-photo:wait</code> và <code>ghost-parent</code> hoàn thành sạch sẽ.</li>
    <li><strong>Tự đo phình kích thước kết quả:</strong> Thử thêm một chuỗi giả 50 KB vào giá trị trả về của <code>wPhoto</code> trong bản nháp Demo 4, quan sát <code>childPayloadBytes</code> nhảy vọt ra sao — sau đó trả lại dạng chỉ gửi metadata gọn.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 4 script chạy thoát mã 0 và tắt sạch tiến trình Redis tạm; bản sửa Demo 3 của bạn in ra <code>3</code> ảnh thành công + <code>1</code> lỗi trong <code>getIgnoredChildrenFailures()</code> và ghi được dòng <code>DONE</code> vào bảng <code>checkout_reports</code>; bản sửa Demo 4 cho thấy <code>bull:lf-51-photo:wait</code> rỗng (<code>[]</code>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">FlowProducer (Bộ tạo luồng công việc)</span><span class="v">Lớp của BullMQ dùng để nạp nguyên tử cả cây job cha–con vào Redis qua giao dịch <code>MULTI/EXEC</code>, ngay cả khi các node nằm trên nhiều hàng đợi khác nhau.</span></div>
  <div class="kv"><span class="k">waiting-children (Trạng thái chờ con)</span><span class="v">Trạng thái BullMQ (lưu trong <code>ZSET :waiting-children</code>) nơi job cha nằm nghỉ với 0 slot worker cho tới khi các job con cần thiết hoàn tất.</span></div>
  <div class="kv"><span class="k">:dependencies (Tập phụ thuộc còn lại)</span><span class="v">Redis <code>SET</code> riêng của mỗi job cha chứa khoá các con chưa xong (<code>&lt;prefix&gt;:&lt;childQueue&gt;:&lt;childId&gt;</code>); khi tập này rỗng, cha tự động chuyển sang <code>:wait</code>.</span></div>
  <div class="kv"><span class="k">:processed (Bảng kết quả con đã xong)</span><span class="v">Redis <code>HASH</code> riêng của mỗi job cha lưu chuỗi JSON <code>returnvalue</code> của từng con đã hoàn thành; được cha đọc bằng <code>await job.getChildrenValues()</code>.</span></div>
  <div class="kv"><span class="k">Chính sách lỗi con (Child failure policies)</span><span class="v">Các cờ trên job con (<code>failParentOnFailure</code>, <code>ignoreDependencyOnFailure</code>, <code>removeDependencyOnFailure</code>, <code>continueParentOnFailure</code>) quyết định số phận của cha khi con chết hẳn.</span></div>
  <div class="kv"><span class="k">moveToWaitingChildren &amp; WaitingChildrenError</span><span class="v">Cặp cơ chế cho phép job cha đang chạy tự sinh thêm con động, trả lock về trạng thái chờ con mà không báo lỗi, rồi tỉnh dậy chạy tiếp khi con xong.</span></div>
  <div class="kv"><span class="k">Fan-out / Fan-in (Rẽ nhánh / Gom về)</span><span class="v">Mẫu xử lý tách một công việc lớn thành N việc con chạy song song (fan-out) rồi gom toàn bộ kết quả về một bước tổng hợp duy nhất (fan-in).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>FlowProducer.add()</code> nạp cả cây cha–con nguyên tử qua Redis <code>MULTI/EXEC</code>, cho phép các hàng đợi chuyên biệt chạy con song song trong khi cha chờ trong <code>waiting-children</code> mà không tốn slot worker nào.</li>
  <li>Mỗi khi con hoàn thành, BullMQ chép <code>returnvalue</code> vào <code>HASH :processed</code> của cha và rút khoá con khỏi <code>SET :dependencies</code>; khi <code>:dependencies</code> rỗng, cha tự tỉnh dậy và gom kết quả bằng <code>await job.getChildrenValues()</code>.</li>
  <li>Tuyệt đối không bỏ mặc chính sách lỗi con ở chế độ mặc định một cách vô tình: chọn rõ giữa <code>failParentOnFailure</code> (được cả hoặc bỏ cả), <code>ignoreDependencyOnFailure</code> + <code>getIgnoredChildrenFailures()</code> (thành công bán phần), <code>removeDependencyOnFailure</code>, hoặc <code>continueParentOnFailure</code> (cẩn thận bẫy con anh em đang <code>active</code>).</li>
  <li>Khi chỉ biết danh sách con lúc đang chạy, áp dụng máy trạng thái (<code>DISCOVER</code> → <code>AGGREGATE</code>) với <code>jobId</code> con xác định, <code>opts.parent: { id: job.id, queue: job.queueQualifiedName }</code>, <code>job.moveToWaitingChildren(token)</code> và <code>throw new WaitingChildrenError()</code>.</li>
  <li>Giữ <code>returnvalue</code> của con thật nhẹ (chỉ key R2/S3 và ID, không trả binary), dùng chung một <code>prefix</code> cho cả <code>FlowProducer</code> lẫn <code>Worker</code>, và nhớ kiểm tra phần tử <code>undefined</code> khi gọi <code>getFlow()</code> với con đặt <code>removeOnComplete: true</code>.</li>
  <li>Chặn cứng số con tối đa chống tấn công fan-out/zip-bomb, chia lô cho tác vụ hàng chục nghìn mục (<a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Bài 5.4</a>), và chuyển sang Saga (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4</a>) khi cần hoàn tác nghiệp vụ.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ — Mục Guide: Flows</span><span class="lc-sub">Tài liệu gốc về FlowProducer, quan hệ cha–con, các chính sách lỗi (failParentOnFailure, ignoreDependencyOnFailure) và luồng động với moveToWaitingChildren.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ trên GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Đọc trực tiếp lớp FlowProducer, Job và các Lua script duy trì :waiting-children, :dependencies và :processed nguyên tử trong Redis.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu giao dịch MULTI/EXEC, kiểu dữ liệu Set, Hash, Sorted Set và quy tắc hash tag ({tag}) khi chạy flow nhiều hàng đợi trên Redis Cluster.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu module chuẩn node:sqlite (DatabaseSync) và Buffer.byteLength được dùng trực tiếp trong các demo luồng động và đo kích thước payload của bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — Rate-limited queues for third-party APIs|||5.2 — Hàng đợi giới hạn tần suất cho API bên thứ ba",
      slug: "job-5-2-rate-limit",
      type: "LESSON",
      isFreePreview: true,
      description: "Làm chủ bộ giới hạn tần suất (limiter) và giới hạn toàn cục trong BullMQ 5, soi khoá Redis :limiter/:meta, phản ứng động với HTTP 429 + Retry-After bằng queue.rateLimit() và Worker.RateLimitError(), tránh bẫy quên cấu hình limiter và dựng pipeline gửi email theo hạn mức ngày cho LabFlow Notify.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · Flows, rate limits and priorities</span>
<h2>Rate-limited queues for third-party APIs: pace outbound calls, pause globally on HTTP 429, and send emails within strict quotas</h2>
<p class="lead">Every real backend eventually hits an external wall: an email provider allows 10 emails per second and 100 per day, a payment gateway caps requests per second, or a webhook receiver throttles bursts with <code>HTTP 429 Too Many Requests</code>. If your workers hammer those APIs at full concurrency, you burn retry budgets, trigger cascading 429 storms, and risk getting your API key suspended. In this lesson you will look directly inside BullMQ 5's Redis rate-limiter keys and Lua scripts, synchronize multiple worker processes around one shared limit, react dynamically to <code>429 + Retry-After</code> with <code>queue.rateLimit()</code> and <code>Worker.RateLimitError()</code>, catch a silent BullMQ 5 trap that bypasses dynamic cooldowns on sibling workers, update limits at runtime without restarting containers, and build a quota-aware email pipeline for <strong>LabFlow Notify</strong>.</p>

<div class="callout ok"><p>↪ Already covered on this site (we will not repeat these foundations):</p>
<ul>
  <li><a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design — Lesson 5.3: Rate limiting and quotas</a> — <em>inbound</em> server-side rate limiting (token bucket middleware, <code>RateLimit</code>/<code>RateLimit-Policy</code> headers, and the <code>trust proxy</code> bug).</li>
  <li><a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis — Lesson 3.5: Rate limiting, four ways</a> — general Redis rate-limiting algorithms (fixed window, sliding window, token bucket, leaky bucket).</li>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js — Lesson 13.4: Scheduling</a> — introductory overview of BullMQ's <code>limiter: { max, duration }</code> option.</li>
</ul>
<p>This lesson flips the camera to <strong>outbound</strong> rate limiting in BullMQ 5: how <code>:limiter</code> and <code>HASH :meta</code> actually work in Lua, how multiple workers react dynamically to third-party HTTP <code>429</code> + <code>Retry-After</code>, runtime limit updates via <code>setGlobalRateLimit()</code>, and combining short-window pacing with hard daily email quotas.</p></div>

<p>If you want a refresher on worker concurrency or retry/backoff before diving in, review <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2 (Workers and concurrency)</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1 (Retries and backoff)</a>.</p>

<h3>1. Outbound vs inbound rate limiting — and the highway toll-plaza model</h3>
<p>Most developers first learn rate limiting from the <em>inbound</em> side: putting a bouncer at your Express door so a noisy client receives <code>429</code> and cannot overload your server. When your workers call an external email, SMS, payment, or AI API, the roles reverse — <strong>you are now the client</strong>, and the third-party provider is the bouncer.</p>

<p>Picture a <strong>highway toll plaza</strong> sitting in front of a narrow bridge that can only hold 10 cars per second:</p>
<ul>
  <li><strong>The BullMQ queue (<code>:wait</code>)</strong> is the holding parking lot before the toll plaza. When 500 students finish a LabFlow exam at 11:00 AM and all submit checkout at once, the HTTP API drops 500 email jobs into the parking lot and returns <code>202 Accepted</code> immediately — nobody waits on the highway.</li>
  <li><strong>The static <code>limiter</code></strong> is the toll-gate timer that opens the barrier at a steady pace (for example, 8 cars per second — leaving a small safety cushion below the bridge's 10 cars/s cap), coordinated across <em>every</em> toll booth (<code>worker-A</code>, <code>worker-B</code>, <code>worker-C</code>) by one shared counter in Redis.</li>
  <li><strong>Dynamic <code>429 + Retry-After</code> handling</strong> is the bridge control tower radioing every toll booth: <em>"Bridge lane temporarily congested — hold ALL gates closed for 3 seconds!"</em> One worker hears the <code>429</code>, writes the cooldown into Redis via <code>queue.rateLimit(ms)</code>, and every other worker stops pulling new jobs immediately instead of ramming into the closed bridge.</li>
  <li><strong>The daily quota guard</strong> is the bridge's daily permit (say, 100 or 10,000 crossings per day). Once today's permit runs out, keeping cars revving at the gate achieves nothing — non-urgent trucks (daily digests) are parked in the overnight lot (<code>moveToDelayed()</code>) until tomorrow's quota resets.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Stage 1 · Absorb burst</span><span class="lz-t">API enqueues fast into Redis</span><span class="lz-d">Express never calls <code>sleep()</code> or waits on the third-party provider. Traffic spikes pile safely in <code>:wait</code> while HTTP requests finish in milliseconds.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 2 · Shared pacing</span><span class="lz-t">BullMQ Lua checks <code>:limiter</code></span><span class="lz-d">Before any worker pops a job, Redis checks the shared <code>:limiter</code> counter. Multiple worker containers share one single outbound budget.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 3 · 429 feedback</span><span class="lz-t">Global cooldown via <code>queue.rateLimit()</code></span><span class="lz-d">If the third-party API still returns <code>429</code>, the worker parses <code>Retry-After</code>, sets <code>:limiter</code> to <code>MAX_SAFE_INTEGER</code> with <code>PX</code>, and throws <code>Worker.RateLimitError()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Stage 4 · Clean recovery</span><span class="lz-t">Re-queued to head, zero retry loss</span><span class="lz-d">BullMQ pushes the job back to the front of <code>:wait</code> without burning <code>attemptsMade</code>. Once the TTL expires, all workers resume smoothly.</span></div>
</div>

<h3>2. Inside BullMQ 5's limiter: Redis keys, Lua scripts, and multi-worker measurement</h3>
<p>Before opening BullMQ's Lua scripts, here is a <strong>30-second refresher on the 5 Redis commands</strong> you will see throughout this lesson (if you are new to Redis data types, you can also skim <a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">Redis 3.2 — Counters</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Redis 2.2 — Expiration</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Redis 4.1 — Lists</a>, and <a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Redis 5.1 — Hashes</a>):</p>

<table>
  <thead>
    <tr>
      <th>Command (type)</th>
      <th>What it does</th>
      <th>1-line <code>redis-cli</code> example</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>INCR</code> (<code>STRING</code>)</td>
      <td>Atomically adds 1 to an integer stored in a string (creates it at <code>1</code> if missing).</td>
      <td><code>redis-cli INCR labflow:q:limiter</code> → <code>(integer) 1</code></td>
    </tr>
    <tr>
      <td><code>PEXPIRE</code></td>
      <td>Sets a key's lifetime in <strong>milliseconds</strong>; Redis deletes the key automatically when time is up.</td>
      <td><code>redis-cli PEXPIRE labflow:q:limiter 500</code> → <code>(integer) 1</code></td>
    </tr>
    <tr>
      <td><code>PTTL</code></td>
      <td>Returns remaining lifetime in <strong>milliseconds</strong> (<code>-2</code> if missing, <code>-1</code> if no expiry).</td>
      <td><code>redis-cli PTTL labflow:q:limiter</code> → <code>(integer) 498</code></td>
    </tr>
    <tr>
      <td><code>SET ... PX</code> (<code>STRING</code>)</td>
      <td>Writes a string value and sets its millisecond TTL in one atomic step.</td>
      <td><code>redis-cli SET labflow:q:limiter 9007199254740991 PX 1050</code></td>
    </tr>
    <tr>
      <td><code>RPUSH</code> (<code>LIST</code>) &amp; <code>HSET</code>/<code>HGETALL</code> (<code>HASH</code>)</td>
      <td><code>RPUSH</code> pushes an item onto the end of a list (where BullMQ pops via <code>RPOPLPUSH</code>, putting a job back at the front of <code>:wait</code>); <code>HSET</code>/<code>HGETALL</code> store and read key-value fields inside a hash (<code>:meta</code>).</td>
      <td><code>redis-cli HGETALL labflow:q:meta</code></td>
    </tr>
  </tbody>
</table>

<p>Never treat a rate limiter as a black box — the exact algorithm inside BullMQ determines where edge-case <code>429</code> errors come from. Reading BullMQ 5.81.6's actual Lua scripts in <code>node_modules/bullmq/dist/esm/commands/</code> reveals four concrete facts:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">STRING &lt;prefix&gt;:&lt;queue&gt;:limiter</span><span class="lz-v">A plain Redis string storing an integer counter. When a job moves from <code>:wait</code> (or <code>:prioritized</code>) to <code>:active</code>, <code>prepareJobForProcessing.lua</code> runs <code>INCR :limiter</code>. If the counter equals <code>1</code>, it runs <code>PEXPIRE :limiter &lt;duration&gt;</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">HASH &lt;prefix&gt;:&lt;queue&gt;:meta</span><span class="lz-v">Stores queue-wide metadata, including global rate-limit fields <code>max</code> and <code>duration</code> written by <code>queue.setGlobalRateLimit(max, duration)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">getRateLimitTTL.lua</span><span class="lz-v">Runs inside <code>moveToActive</code> and <code>fetchNextJob</code> BEFORE popping a job: if <code>maxJobs</code> is set AND <code>maxJobs &lt;= GET :limiter</code>, it returns <code>PTTL :limiter</code> (&gt; 0) so the worker sleeps instead of popping.</span></div>
  <div class="lz-layer"><span class="lz-k">Worker <code>maximumRateLimitDelay</code></span><span class="lz-v">Each worker caps a single local sleep at <code>maximumRateLimitDelay</code> (default <code>30000</code> ms in <code>worker.js</code>). For a 5-minute cooldown, the worker wakes every 30 s to re-check Redis — so if you call <code>queue.removeRateLimitKey()</code>, the worker notices within at most <code>maximumRateLimitDelay</code> (default 30 s) instead of sleeping the full 5 minutes.</span></div>
</div>

<p>Notice two subtle consequences straight from <code>prepareJobForProcessing.lua</code>:</p>
<ol>
  <li><strong>BullMQ uses a fixed-window counter anchored at the first job start</strong> (not a token bucket, not a sliding window). Once <code>PEXPIRE</code> expires, the counter vanishes and the next job opens a fresh window of <code>duration</code> ms.</li>
  <li><strong>BullMQ counts job <em>starts</em>, not completions</strong> — and it increments <code>:limiter</code> <em>before</em> your processor function even runs. Even a job that fails locally in 2 ms with a validation error still consumed 1 slot of that window!</li>
</ol>

<p>Let us observe this live in <strong>Demo 1</strong> (<code>chay/job-5-2-rate-limit/01-limiter-internals-multi-worker.mjs</code>): we enqueue 12 LabFlow booking emails and launch <strong>two independent Worker instances</strong> (<code>worker-A</code> and <code>worker-B</code>, each with <code>concurrency: 4</code> — 8 total concurrent slots) sharing <code>limiter: { max: 4, duration: 500 }</code>. The moment the 4th job starts, we inspect <code>labflow:lf-52-email-quota:limiter</code> directly in Redis and call <code>queue.getRateLimitTtl(4)</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-2-rate-limit/01-limiter-internals-multi-worker.mjs (core excerpt)</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PREFIX = 'labflow';
const QUEUE_NAME = 'lf-52-email-quota';
const MAX_PER_WINDOW = 4;
const DURATION_MS = 500;

const r = await batRedisTam(18635);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const redis = new Redis({ host: '127.0.0.1', port: r.port });
const queue = new Queue(QUEUE_NAME, { connection, prefix: PREFIX });

<span class="tok-comment">// Enqueue 12 booking emails at once (end-of-class burst)</span>
await queue.addBulk(Array.from({ length: 12 }, (_, i) =&gt; ({
  name: 'send-booking-email',
  data: { bookingId: &#96;BK-52&#36;{String(i + 1).padStart(2, '0')}&#96;, to: &#96;sv&#36;{i + 1}@fpt.edu.vn&#96; },
})));

<span class="tok-comment">// Two separate workers, concurrency=4 each (8 slots total), sharing ONE Redis limiter (4 per 500ms)</span>
const workerOpts = {
  connection,
  prefix: PREFIX,
  concurrency: 4,
  limiter: { max: MAX_PER_WINDOW, duration: DURATION_MS },
};
const wA = new Worker(QUEUE_NAME, makeProcessor('worker-A'), workerOpts);
const wB = new Worker(QUEUE_NAME, makeProcessor('worker-B'), workerOpts);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — exact milliseconds and A/B split vary slightly across runs; on Node 22 LTS run <code>node chay/job-5-2-rate-limit/01-limiter-internals-multi-worker.mjs</code> directly):</p>

<div class="out">Da nap 12 job email vao queue lf-52-email-quota (limiter: max=4, duration=500ms)

=== SOI KHOA REDIS KHI CHAM NGUONG (4/4) ===
  KEY  labflow:lf-52-email-quota:limiter
  TYPE = string, GET = "4", PTTL = 498ms
  queue.getRateLimitTtl(4) = 498ms

=== PHAN BO JOB THEO CUA SO 500ms (2 WORKER x CONCURRENCY 4) ===
  Cua so #1 (0..499ms): 4 job
  Cua so #2 (500..999ms): 4 job
  Cua so #3 (1000..1499ms): 4 job
Phan chia theo worker: worker-A=6, worker-B=6 (tong=12)
Thoi gian tu job dau den job cuoi bat dau: 1003ms
Ket luan: 2 worker doc lap van chia se DUNG 1 bo dem :limiter trong Redis (khong phai 4 x 2 = 8/cua so).</div>

<p>Read those numbers carefully: even though two separate workers together had 8 concurrent slots, Redis held the line at <strong>4, 4, 4</strong> across three 500 ms windows (1003 ms from first start to final window start), splitting the load cleanly 6/6 between <code>worker-A</code> and <code>worker-B</code>. Because the counter lives in Redis (<code>labflow:lf-52-email-quota:limiter</code>) and is incremented inside an atomic Lua script, scaling from 1 container to 6 containers NEVER multiplies your outbound request rate.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Fixed-window boundary bursts still trigger 429 even when your limiter matches the provider's documented cap.</strong> Suppose an email API allows 10 requests per 1000 ms using a <em>sliding</em> window, and you configure BullMQ with <code>limiter: { max: 10, duration: 1000 }</code>. If job #1 starts at <code>t = 0 ms</code> (starting the 1000 ms TTL), jobs #2–#10 arrive late at <code>t = 900 ms</code>, the Redis key expires at <code>t = 1000 ms</code>, and jobs #11–#20 fire immediately at <code>t = 1005 ms</code>, you just sent <strong>19 requests in 105 ms</strong>! Worse, other services (staging, admin scripts, manual webhooks) may share the same API key. <strong>How to avoid it:</strong> leave a safety headroom below the provider's documented cap — for example, choosing <code>8/s</code> for a <code>10/s</code> tier in this lesson is simply an illustrative author choice (not an industry standard); pick your own margin based on your SLA and how many services share the same API key — AND always implement dynamic <code>429</code> cooldown handling from Section 3 below.</p></div>

<h3>3. Reacting dynamically to HTTP 429 + Retry-After: queue.rateLimit() and Worker.RateLimitError()</h3>
<p>A static <code>limiter</code> is only half the story. Third-party APIs change limits under load, enforce hidden burst rules, or share one account quota across multiple endpoints. When an upstream server sends <code>HTTP 429 Too Many Requests</code> (check <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-1-ma-trang-thai">Log A–Z Lesson 10.1</a> for a full HTTP status-code breakdown), what happens if your worker simply throws a normal <code>Error('HTTP 429')</code>?</p>

<p>Two things go wrong immediately:</p>
<ol>
  <li><strong>You burn the job's retry budget (<code>attemptsMade</code>):</strong> A healthy email job with <code>attempts: 2</code> or <code>3</code> fails permanently and lands in the dead-letter pile just because the email provider needed a 1-second breather!</li>
  <li><strong>Sibling workers stay blind and cause a 429 storm:</strong> Moving ONE job to exponential backoff does NOT tell <code>worker-2</code>, <code>worker-3</code>, or the next 50 waiting jobs to slow down. They keep slamming the provider with requests during the cooldown window, which can extend the provider's penalty window (see also <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design Lesson 5.2</a> on retry storms).</li>
</ol>

<p>BullMQ 5 provides a dedicated two-step dynamic rate-limiting mechanism built specifically for HTTP <code>429</code>:</p>
<ol>
  <li>Call <strong><code>await queue.rateLimit(waitMs)</code></strong>. Inside <code>node_modules/bullmq/dist/esm/classes/queue.js</code>, this executes <code>SET &lt;prefix&gt;:&lt;queue&gt;:limiter 9007199254740991 PX &lt;waitMs&gt;</code> (<code>Number.MAX_SAFE_INTEGER</code>!). Because <code>9007199254740991 &gt;= maxJobs</code>, EVERY worker on that queue sees the limiter saturated for <code>waitMs</code> milliseconds. <em>(Note: <code>worker.rateLimit(ms)</code> is marked <code>@deprecated</code> in BullMQ 5 and will be removed in v6 — always use <code>queue.rateLimit(ms)</code>.)</em></li>
  <li>Throw <strong><code>Worker.RateLimitError()</code></strong> (which returns a <code>RateLimitError</code> with message <code>'bullmq:rateLimitExceeded'</code>). Inside <code>worker.js</code>'s <code>handleFailed()</code>, BullMQ catches this special error and runs <code>moveJobFromActiveToWait-9.lua</code>:
    <ul>
      <li>Releases the job's lock and moves the job from <code>:active</code> back to the <strong>front</strong> of <code>:wait</code> via <code>RPUSH</code> (or back into <code>:prioritized</code> if it had a priority).</li>
      <li>Does <strong>NOT</strong> increment <code>attemptsMade</code> and does <strong>NOT</strong> emit a <code>failed</code> event — the job's retry budget stays intact!</li>
      <li>Returns <code>PTTL :limiter</code> so the worker sets its local <code>this.limitUntil</code> and sleeps cleanly until cooldown expires.</li>
    </ul>
  </li>
</ol>

<p>One more detail from RFC 9110: the HTTP <code>Retry-After</code> header can be either an <strong>integer number of seconds</strong> (e.g. <code>Retry-After: 2</code>) OR an <strong>HTTP-date</strong> (e.g. <code>Retry-After: Sun, 06 Dec 2026 11:00:05 GMT</code>). Always parse both formats, add a small safety cushion/jitter (e.g. 50–200 ms so you do not wake up 1 ms before the provider's clock flips), and clamp the wait to a sensible maximum (e.g. 60 seconds) so a malformed header like <code>Retry-After: 86400</code> does not freeze the entire queue for a day!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Provider returns 429</span><span class="lz-t">Parse <code>Retry-After</code></span><span class="lz-d">Convert seconds or HTTP-date to milliseconds, add small jitter, and clamp to a safe ceiling (e.g. 60 s).</span></div>
  <div class="lz-step"><span class="lz-k">2 · Broadcast pause</span><span class="lz-t"><code>await queue.rateLimit(waitMs)</code></span><span class="lz-d">Writes <code>9007199254740991</code> (<code>MAX_SAFE_INTEGER</code>) to <code>:limiter</code> with <code>PX waitMs</code> so every worker stops pulling.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Rewind job</span><span class="lz-t"><code>throw Worker.RateLimitError()</code></span><span class="lz-d">Lua script <code>RPUSH</code>es the job back to the head of <code>:wait</code> without incrementing <code>attemptsMade</code> or triggering <code>failed</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Resume cleanly</span><span class="lz-t">TTL expires → all workers wake</span><span class="lz-d">The paused job runs first (<code>attemptsStarted</code> goes 1 → 2, while final <code>attemptsMade</code> stays 1 on completion).</span></div>
</div>

<p>Let us prove the difference side-by-side in <strong>Demo 2</strong> (<code>chay/job-5-2-rate-limit/02-dynamic-429-retry-after.mjs</code>). We spin up a real local mock HTTP Email API on <code>127.0.0.1:18637</code> that accepts 3 emails, then activates a 1000 ms cooldown returning <code>HTTP 429</code> + <code>Retry-After: 1</code>. Both scenarios run 2 workers with <code>attempts: 2</code> and <code>backoff: 100ms</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-2-rate-limit/02-dynamic-429-retry-after.mjs (core excerpt)</span>
function parseRetryAfterMs(headerVal, fallbackMs = 1000, maxMs = 60000) {
  if (!headerVal) return fallbackMs;
  const trimmed = String(headerVal).trim();
  if (/^&#92;d+$/.test(trimmed)) {
    return Math.min(Math.max(Number(trimmed) * 1000, 100), maxMs);
  }
  const dateMs = Date.parse(trimmed);
  if (!Number.isNaN(dateMs)) {
    return Math.min(Math.max(dateMs - Date.now(), 100), maxMs);
  }
  return fallbackMs;
}

<span class="tok-comment">// Scenario B (RIGHT): pause the whole queue dynamically and preserve retry budget</span>
const makeOkProc = (tag) =&gt; async (job) =&gt; {
  const resp = await sendEmailHttp(job.data);
  if (resp.status === 429) {
    const waitMs = parseRetryAfterMs(resp.retryAfter, 1000) + 50; <span class="tok-comment">// +50ms safety buffer</span>
    await qOk.rateLimit(waitMs);
    throw Worker.RateLimitError();
  }
  return { messageId: resp.body.messageId, worker: tag };
};</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — exact completion milliseconds and which worker hits 429 first vary slightly across runs):</p>

<div class="out">=== KICH BAN A (SAI): nem Error thuong voi attempts=2, backoff=100ms ===
  API nhan: 200 OK = 3, 429 bi dap lien tiep = 6
  Trang thai queue: completed=3, failed=3 (dot het attempts va roi vao failed!)

=== KICH BAN B (DUNG): queue.rateLimit(waitMs) + Worker.RateLimitError() ===
  [worker-2] Nhan 429 (Retry-After: 1) o +10ms -&gt; dat cooldown 1050ms
  SOI REDIS labflow:lf-52-429-dynamic:limiter: GET="9007199254740991" (Number.MAX_SAFE_INTEGER), PTTL=1050ms
  API nhan: 200 OK = 6, 429 = 2 (khong dap bao 429 trong luc cooldown)
  Trang thai queue: completed=6, failed=0
    BK-OK-1: xong luc +7ms | attemptsMade=1 | attemptsStarted=1
    BK-OK-2: xong luc +7ms | attemptsMade=1 | attemptsStarted=1
    BK-OK-3: xong luc +9ms | attemptsMade=1 | attemptsStarted=1
    BK-OK-5: xong luc +1064ms | attemptsMade=1 | attemptsStarted=2
    BK-OK-4: xong luc +1064ms | attemptsMade=1 | attemptsStarted=2
    BK-OK-6: xong luc +1066ms | attemptsMade=1 | attemptsStarted=1</div>

<p>Look closely at those two numbers on <code>BK-OK-4</code> and <code>BK-OK-5</code>: why did Scenario B record <code>429 = 2</code> instead of 1? Because <code>worker-1</code> and <code>worker-2</code> were <em>already in-flight</em> over HTTP at <code>+10ms</code> before either received the 429 response — after that instant, ZERO extra requests hit the provider for the entire 1050 ms cooldown! And when <code>BK-OK-4</code> and <code>BK-OK-5</code> ran again at <code>+1064ms</code> and succeeded, look at the two counters:</p>
<ul>
  <li><strong><code>attemptsStarted = 2</code>:</strong> BullMQ incremented <code>ats</code> each time the job moved to <code>:active</code>.</li>
  <li><strong><code>attemptsMade = 1</code>:</strong> The <code>RateLimitError</code> turn did <em>not</em> burn a failure attempt — only the final completion counted. Compare that to Scenario A where 3 out of 6 healthy emails crashed straight into <code>failed</code>!</li>
</ul>

<h3>4. The silent BullMQ 5 trap — and changing rate limits at runtime without restarting workers</h3>
<p>While reading <code>node_modules/bullmq/dist/esm/commands/includes/getRateLimitTTL.lua</code>, look at line 5:</p>
<pre><code class="language-text">if maxJobs and maxJobs &lt;= tonumber(rcall("GET", rateLimiterKey) or 0) then
  local pttl = rcall("PTTL", rateLimiterKey)
  ...
end</code></pre>

<p>Read that condition twice: <strong><code>if maxJobs and ...</code></strong>! What happens if you deploy two workers <em>without</em> passing <code>limiter: { max, duration }</code> AND <em>without</em> calling <code>queue.setGlobalRateLimit(max, duration)</code>, thinking <em>"I only need dynamic rate limiting when I get a 429, so I will just call <code>queue.rateLimit(5000)</code> inside my catch block"</em>?</p>

<p>Here is the silent disaster: the worker that caught the 429 pauses itself (because <code>moveJobFromActiveToWait-9.lua</code> returns <code>PTTL :limiter</code> directly), <strong>but every OTHER worker on the queue has <code>maxJobs = nil</code></strong>. When sibling worker <code>wB</code> runs <code>moveToActive</code>, <code>getRateLimitTTL(nil, rateLimiterKey)</code> skips the <code>if</code> block and returns <code>0</code> — completely ignoring <code>:limiter = 9007199254740991</code> and draining the queue right through the 429 cooldown!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>queue.rateLimit(ms)</code> without configuring a static <code>limiter</code> or <code>queue.setGlobalRateLimit()</code> silently fails on sibling workers.</strong> Because BullMQ's <code>getRateLimitTTL.lua</code> checks <code>if maxJobs and maxJobs &lt;= GET :limiter</code>, a worker with no configured <code>maxJobs</code> never inspects the <code>:limiter</code> key when fetching new jobs. <strong>How to avoid it:</strong> ALWAYS configure either <code>queue.setGlobalRateLimit(max, duration)</code> (preferred!) or <code>limiter: { max, duration }</code> on every worker, even if you set a generous ceiling purely to activate dynamic <code>429</code> enforcement.</p></div>

<p>Even better: why prefer <strong><code>queue.setGlobalRateLimit(max, duration)</code></strong> over hardcoding <code>limiter</code> in each worker? Look at <code>fetchNextJob.lua</code> in BullMQ 5.81.6:</p>
<ul>
  <li><code>queue.setGlobalRateLimit(max, duration)</code> stores <code>max</code> and <code>duration</code> directly inside <code>HASH &lt;prefix&gt;:&lt;queue&gt;:meta</code> in Redis.</li>
  <li>If your workers omit <code>opts.limiter</code>, every worker reads <code>max</code> and <code>duration</code> dynamically from Redis on every fetch — meaning when you upgrade your SendGrid/Resend plan from 10 emails/s to 50 emails/s (or throttle down during an incident), you call <code>queue.setGlobalRateLimit(50, 1000)</code> from an admin endpoint or CLI script and <strong>every worker adjusts immediately with zero container restarts!</strong></li>
  <li><strong>Watch the counter-intuitive precedence rule</strong> (verified in <code>fetchNextJob.lua</code> lines 44 &amp; 57): <code>rateLimitMax</code> from Redis <code>:meta</code> wins for <code>max</code>, whereas <code>opts.limiter.duration</code> on the worker wins for <code>duration</code>! The 2×2 matrix below shows all four combinations (you can verify the bottom-right trap yourself in Practice #3):</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Redis <code>setGlobalRateLimit</code> (<code>HASH :meta</code>)</th>
      <th>Worker has NO <code>opts.limiter</code></th>
      <th>Worker has <code>opts.limiter: { max: W_max, duration: W_dur }</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Not set</strong></td>
      <td><strong>No limiter</strong> (<code>maxJobs = nil</code>). ⚠️ <strong>Trap:</strong> sibling workers ignore <code>queue.rateLimit()</code>!</td>
      <td>Effective: <code>max = W_max</code>, <code>duration = W_dur</code>. Dynamic <code>queue.rateLimit()</code> works, but tuning limits requires restarting workers.</td>
    </tr>
    <tr>
      <td><strong>Set: <code>(G_max, G_dur)</code></strong></td>
      <td>Effective: <code>max = G_max</code>, <code>duration = G_dur</code>. ✅ <strong>Recommended</strong> — single source of truth, live updates with zero restarts (inspect via <code>getGlobalRateLimit()</code>, remove via <code>removeGlobalRateLimit()</code>).</td>
      <td>⚠️ <strong>Mixed override!</strong> Effective: <code>max = G_max</code> (from Redis) + <code>duration = W_dur</code> (from worker). Example: <code>setGlobalRateLimit(6, 400)</code> + <code>opts.limiter: { max: 2, duration: 1000 }</code> → <strong>6 jobs / 1000 ms</strong>!</td>
    </tr>
  </tbody>
</table>

<p>Let us verify BOTH the missing-limiter trap and runtime global updates in <strong>Demo 3</strong> (<code>chay/job-5-2-rate-limit/03-pitfall-no-limiter-and-global-update.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-2-rate-limit/03-pitfall-no-limiter-and-global-update.mjs (core excerpt)</span>
<span class="tok-comment">// Part B: configure rate limit centrally in Redis HASH :meta — workers omit opts.limiter</span>
await qRt.setGlobalRateLimit(2, 400);
const wRt = new Worker(Q_RT, async (job) =&gt; {
  <span class="tok-comment">// Mid-flight plan upgrade — no worker restart needed!</span>
  if (count === 2 &amp;&amp; !upgraded) {
    upgraded = true;
    await qRt.setGlobalRateLimit(6, 400);
  }
  return { ok: true };
}, { connection, prefix: PREFIX, concurrency: 6 });

<span class="tok-comment">// Emergency ops override: clears Redis key immediately (getRateLimitTtl() drops to 0; sleeping workers notice within maximumRateLimitDelay)</span>
await qRt.rateLimit(5000);
const removed = await qRt.removeRateLimitKey(); <span class="tok-comment">// returns 1, getRateLimitTtl() drops to 0</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">=== PHAN A1 (BAY): KHONG co opts.limiter &amp; KHONG co setGlobalRateLimit ===
  Khi bat wB, PTTL cua :limiter van con 549ms:
  [wA] job#1 gap 429 tai +0ms -&gt; goi queue.rateLimit(600) &amp; throw RateLimitError
  [wB] job#1 chay luc +54ms
  [wB] job#2 chay luc +55ms
  [wB] job#3 chay luc +55ms
  [wB] job#4 chay luc +55ms
  -&gt; Nhan xet: wB hut sach 4 job ngay khi PTTL con ~550ms vi maxJobs=nil trong getRateLimitTTL.lua!

=== PHAN A2 (SUA): Bat setGlobalRateLimit(20, 1000) trong Redis ===
  Khi bat wB, PTTL cua :limiter van con 549ms:
  [wA] job#1 gap 429 tai +0ms -&gt; goi queue.rateLimit(600) &amp; throw RateLimitError
  [wA] job#1 chay thanh cong luc +603ms
  [wB] job#2 chay luc +603ms
  [wA] job#3 chay thanh cong luc +603ms
  [wB] job#4 chay luc +603ms
  -&gt; Nhan xet: Ca wA lan wB deu doi het ~600ms cooldown roi moi xu ly tiep!

=== PHAN B: Doi han muc runtime bang setGlobalRateLimit (KHONG restart worker) ===
  HASH labflow:lf-52-global-rt:meta = {"opts.maxLenEvents":"10000","version":"bullmq:5.81.6","max":"2","duration":"400"}
  queue.getGlobalRateLimit() = {"max":2,"duration":400}
  [+0ms] Nang cap goi dich vu -&gt; setGlobalRateLimit(6, 400) =&gt; {"max":6,"duration":400}
  So job chay trong cua so #1 (0..399ms, han muc 2): 2 job
  So job chay trong cua so #2 (400..799ms, han muc moi 6): 6 job
  Dat rateLimit(5000) -&gt; getRateLimitTtl()=5000ms -&gt; removeRateLimitKey()=1 -&gt; getRateLimitTtl()=0ms</div>

<p>Look at Part A1 vs Part A2 — you just saw with your own eyes why reading the library's Lua script beats guessing: in A1, <code>:limiter</code> still had <code>PTTL = 549 ms</code>, yet <code>wB</code> blew through all 4 jobs at <code>+54ms..+55ms</code>! Adding a single <code>await q.setGlobalRateLimit(20, 1000)</code> in A2 fixed it completely: both <code>wA</code> and <code>wB</code> waited until <code>+603ms</code> before touching a single job. And in Part B, window #1 ran 2 jobs and window #2 immediately ramped up to 6 jobs after <code>setGlobalRateLimit(6, 400)</code> — zero restarts, zero deploys.</p>

<p><strong>Rule of what consumes a limiter slot:</strong> because <code>prepareJobForProcessing.lua</code> runs <code>INCR :limiter</code> every time <em>any</em> job transitions into <code>:active</code>, your rate-limit budget counts ALL of the following: (1) normal first-run jobs, (2) <strong>retry/backoff jobs</strong> promoted back from <code>:delayed</code>, (3) <strong>stalled jobs</strong> recovered back into <code>:wait</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>), (4) jobs re-queued by <code>Worker.RateLimitError()</code>, and (5) <strong>jobs that fail immediately</strong> (e.g., local validation error or HTTP 400 in 2 ms). Keep this in mind when estimating peak throughput: a spike of failing or retrying jobs still consumes limiter slots!</p>

<div class="callout warn"><p><strong><code>limiter</code> ≠ <code>concurrency</code> (and ≠ <code>setGlobalConcurrency</code>):</strong></p>
<ul>
  <li><strong>Concurrency</strong> (<code>concurrency</code> per <code>Worker</code> instance, or <code>queue.setGlobalConcurrency(N)</code> stored in <code>HASH :meta</code> across all workers) caps <em>how many jobs run at the exact same instant</em> (parallel in-flight requests, sockets, and RAM).</li>
  <li><strong>Limiter</strong> (<code>opts.limiter</code> or <code>queue.setGlobalRateLimit(max, duration)</code>) caps <em>how many jobs may START per time window</em> (throughput over time).</li>
</ul>
<p><strong>Concrete check:</strong> suppose a third-party API responds in <strong>300 ms</strong> and your worker runs with <code>concurrency: 4</code>. Even with that modest concurrency, 4 slots × (1000 / 300) ≈ <strong>13.3 requests/second</strong> — already exceeding a 10 req/s provider limit! And if the API rejects requests in 5 ms, <code>concurrency: 4</code> can fire hundreds of requests per second. Use <code>concurrency</code> / <code>setGlobalConcurrency</code> to bound simultaneous open connections, and ALWAYS pair it with a <code>limiter</code> to bound requests per second.</p></div>

<h3>5. Sending emails within quotas for LabFlow Notify: short-window limiter + 429 + daily quota + idempotency</h3>
<p>Real transactional email providers (Amazon SES, Resend, Postmark, SendGrid) rarely impose just ONE limit. Almost every provider enforces <strong>two nested limits at once</strong> — a fast per-second rate limit (e.g. 2–14 emails/second) AND a hard daily or monthly quota (e.g. 100 emails/day on a free starter plan or 200/day in SES sandbox). On top of that, not every HTTP error from an email API should be treated the same way!</p>

<table>
  <thead>
    <tr>
      <th>Provider response / condition</th>
      <th>What it means</th>
      <th>Right BullMQ 5 action</th>
      <th>Should it pause the whole queue?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>200 / 202 OK</code></td>
      <td>Email accepted for delivery</td>
      <td>Write <code>idempotency_key</code> + <code>messageId</code> to the ledger immediately after acceptance (send <code>Idempotency-Key</code> header to provider too)</td>
      <td>No</td>
    </tr>
    <tr>
      <td><code>400 / 422 Bad Request</code></td>
      <td>Malformed address or missing template field (permanent bug on this one job)</td>
      <td><code>throw new UnrecoverableError(...)</code> → goes to <code>failed</code> immediately</td>
      <td><strong>NO!</strong> Never punish other students for one typo</td>
    </tr>
    <tr>
      <td><code>401 / 403 Unauthorized</code></td>
      <td>API key revoked, expired, or unverified sender domain (affects every job)</td>
      <td>Alert on-call, pause queue or open circuit breaker / switch fallback provider</td>
      <td>Yes (or fail over to backup provider)</td>
    </tr>
    <tr>
      <td><code>429 Too Many Requests</code></td>
      <td>Short-term burst or per-second rate limit hit</td>
      <td><code>await queue.rateLimit(waitMs)</code> + <code>throw Worker.RateLimitError()</code> (with <code>attemptsStarted</code> cap)</td>
      <td><strong>YES</strong> — synchronized cooldown across all workers</td>
    </tr>
    <tr>
      <td><code>500 / 502 / 503 / timeout / DNS (ENOTFOUND)</code></td>
      <td>Temporary provider outage or network/DNS resolution failure</td>
      <td>Throw normal <code>Error</code> → per-job exponential backoff + jitter (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a>)</td>
      <td>Optional (circuit breaker if sustained)</td>
    </tr>
    <tr>
      <td><strong>Daily quota exhausted</strong></td>
      <td>Today's email allowance is 100% spent</td>
      <td><code>await job.moveToDelayed(nextWindowTs, token)</code> + <code>throw new DelayedError()</code></td>
      <td>Defer non-urgent jobs; keep reserved slot or fallback for OTPs</td>
    </tr>
  </tbody>
</table>

<p>Notice how the four protection layers stack together in <strong>LabFlow Notify</strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Idempotency ledger + provider <code>Idempotency-Key</code> (reduces duplicates)</div><div class="lz-nsub">Check <code>email_deliveries</code> by <code>idempotency_key</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>) to <strong>reduce duplicate sends</strong> on retries. Because BullMQ delivery is <strong>at-least-once</strong> and <code>SELECT → fetch() → INSERT</code> is NOT atomic, if a worker crashes or the network drops <em>after</em> the provider accepted the email but <em>before</em> <code>stmtRecordSent.run()</code> commits, a retry will still call the provider again. Always send an <code>Idempotency-Key</code> header to the provider (if supported — see Section 7), write to the ledger as close to the response as possible, and remember that a narrow duplicate window remains for providers without idempotency-key support.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Daily quota guard + <code>moveToDelayed()</code></div><div class="lz-nsub">Before making an HTTP call, check or reserve today's remaining daily quota. If full, defer low-priority digests to tomorrow's reset window with <code>job.moveToDelayed(nextWindowTs, token)</code> + <code>DelayedError</code> — zero wasted HTTP calls and zero failed jobs. <em>(Demo 4 uses a simple read-then-increment check which is only valid with <code>concurrency: 1</code>; see the atomic reservation note below for multi-worker production!)</em></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Global short-window limiter + dynamic 429 cooldown</div><div class="lz-nsub"><code>queue.setGlobalRateLimit(max, duration)</code> paces steady traffic; if a burst still returns <code>429</code>, <code>queue.rateLimit(waitMs)</code> + <code>Worker.RateLimitError()</code> pauses every worker cleanly.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Infinite-loop guard (<code>attemptsStarted</code>) + fast-fail <code>UnrecoverableError</code></div><div class="lz-nsub">Cap consecutive <code>RateLimitError</code> loops via <code>job.attemptsStarted</code> so a permanently exhausted provider cannot spin jobs forever; reject HTTP 400 immediately with <code>UnrecoverableError</code>.</div></div></div>
</div>

<p>Let us run all four layers together in <strong>Demo 4</strong> (<code>chay/job-5-2-rate-limit/04-email-quota-end-to-end.mjs</code>). It uses a real local mock Email API (<code>127.0.0.1:18640</code>) + <code>node:sqlite</code> (<code>DatabaseSync</code> — built into Node 22.13+ / 23.4+ with no flags; older Node 22 releases need <code>--experimental-sqlite</code>) with <code>DAILY_QUOTA = 4</code> and 7 queued LabFlow emails (including one bad address, one burst <code>429</code>, and two digests pushed past the daily quota):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-2-rate-limit/04-email-quota-end-to-end.mjs (worker processor excerpt)</span>
worker = new Worker(
  QUEUE_NAME,
  async (job, token) =&gt; {
    const { bookingId, to, idempotencyKey } = job.data;

    <span class="tok-comment">// Layer 1: Idempotency ledger check (reduces duplicates; pair with Idempotency-Key header)</span>
    const existing = stmtCheckSent.get(idempotencyKey);
    if (existing) return { skipped: true, messageId: existing.provider_msg_id };

    <span class="tok-comment">// Layer 2: Daily quota pre-check (ONLY safe in this demo because concurrency: 1 on 1 worker;</span>
    <span class="tok-comment">// in multi-worker production, reserve atomically via Redis INCR or SQL UPDATE ... WHERE sent_count &lt; quota)</span>
    const { sent_count } = stmtGetQuota.get(DAY_KEY);
    if (sent_count &gt;= DAILY_QUOTA) {
      await job.moveToDelayed(Date.now() + 60_000, token);
      throw new DelayedError();
    }

    const res = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/v1/send&#96;, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ to, bookingId }),
    });

    <span class="tok-comment">// Permanent recipient error -&gt; fail ONLY this job, never pause the queue</span>
    if (res.status === 400) throw new UnrecoverableError(&#96;Invalid recipient: &#36;{to}&#96;);

    <span class="tok-comment">// Dynamic 429 cooldown with infinite-loop cap on attemptsStarted</span>
    if (res.status === 429) {
      if (job.attemptsStarted &gt;= MAX_RATE_LIMIT_STARTS) {
        await job.moveToDelayed(Date.now() + 60_000, token);
        throw new DelayedError();
      }
      const waitMs = parseRetryAfterMs(res.headers.get('retry-after'), 1000) + 50;
      await queue.rateLimit(waitMs);
      throw Worker.RateLimitError();
    }

    const body = await res.json();
    stmtRecordSent.run(idempotencyKey, bookingId, to, body.messageId);
    stmtIncQuota.run(DAY_KEY);
    return body;
  },
  { connection, prefix: PREFIX, concurrency: 1 },
);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">Da nap 7 job email (global limit 3/400ms, han muc ngay=4)
  [+17ms] BK-5201: GUI THANH CONG -&gt; mail_1 (starts=1)
  [+21ms] BK-5202: HTTP 400 (email-hong-khong-co-a-cong) -&gt; UnrecoverableError (KHONG dung hang doi)
  [+24ms] BK-5203: GUI THANH CONG -&gt; mail_2 (starts=1)
  [+410ms] BK-5204: HTTP 429 (Retry-After: 1) -&gt; queue.rateLimit(1050ms) &amp; throw RateLimitError
  [+1465ms] BK-5204: GUI THANH CONG -&gt; mail_3 (starts=2)
  [+1467ms] BK-5205: GUI THANH CONG -&gt; mail_4 (starts=1)
  [+1468ms] BK-5206: HET HAN MUC NGAY (4/4) -&gt; moveToDelayed(+60s)
  [+1863ms] BK-5207: HET HAN MUC NGAY (4/4) -&gt; moveToDelayed(+60s)

=== TONG KET PIPELINE GUI EMAIL THEO HAN MUC ===
  Trang thai queue: {"completed":4,"failed":1,"delayed":2,"waiting":0,"paused":0}
  Thong ke API ngoai: {"ok":4,"bad400":1,"limited429":1}
  Han muc ngay da dung: 4/4 (0 cuoc goi thua sau khi cham tran!)
  So cai email_deliveries (SQLite):
    BK-5201 | an@fpt.edu.vn | mail_1
    BK-5203 | binh@fpt.edu.vn | mail_2
    BK-5204 | cuong@fpt.edu.vn | mail_3
    BK-5205 | dung@fpt.edu.vn | mail_4</div>

<p>Trace every single timestamp in that output — it teaches two lessons at once:</p>
<ul>
  <li>Look at <code>+17ms, +21ms, +24ms</code>, then a jump to <code>+410ms</code>: even though <code>BK-5202</code> failed with HTTP 400, BullMQ counted all three starts (<code>BK-5201</code>, <code>BK-5202</code>, <code>BK-5203</code>) toward the <code>3/400ms</code> window because <code>INCR :limiter</code> runs before your processor executes. Yet <code>BK-5202</code> did NOT pause the queue — <code>BK-5203</code> sent 3 ms later.</li>
  <li>At <code>+410ms</code>, <code>BK-5204</code> hit <code>429</code>, paused for 1050 ms, succeeded at <code>+1465ms</code> (<code>starts=2</code>), <code>BK-5205</code> used the 4th and final daily slot, and BOTH <code>BK-5206</code> and <code>BK-5207</code> were cleanly deferred to <code>delayed</code> with <strong>zero wasted calls to the provider</strong> (<code>ok:4, bad400:1, limited429:1</code>).</li>
</ul>

<div class="callout warn"><p><strong>Production atomicity note (daily quota):</strong> Demo 4 checks <code>sent_count &gt;= DAILY_QUOTA</code> first, calls <code>fetch()</code>, and increments <code>sent_count</code> afterward — that read-then-send-then-increment flow is <strong>only correct with <code>concurrency: 1</code> on a single worker</strong>. In production with <code>concurrency: 4</code> across multiple containers, several workers can read <code>sent_count = 3</code> at the same time, all pass the check, and overshoot the daily cap! The right production pattern is to <strong>reserve a slot atomically BEFORE calling the provider</strong> — either with an atomic Redis <code>INCR</code> / Lua script (see <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js Lesson 12.4</a>) or a conditional SQL update <code>UPDATE daily_quota SET sent_count = sent_count + 1 WHERE day_key = ? AND sent_count &lt; ?</code> (proceeding only when 1 row was updated) — and <strong>refund (decrement) the slot</strong> if the request fails before acceptance (e.g., HTTP 400, 429, or pre-send error).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Throwing <code>Worker.RateLimitError()</code> on a permanently exhausted monthly quota creates an infinite spin loop.</strong> Because <code>Worker.RateLimitError()</code> never increments <code>attemptsMade</code>, if your provider's monthly billing quota is 0 and every request returns <code>429</code> for the next 20 days, the same job will cycle <code>active → wait → active</code> forever while never alerting your failed-job monitor! <strong>How to avoid it:</strong> check <code>job.attemptsStarted</code> (like <code>MAX_RATE_LIMIT_STARTS</code> in Demo 4) — after N consecutive rate-limited starts, defer the job via <code>moveToDelayed()</code> + <code>DelayedError</code> or escalate an alert so an engineer inspects the provider account.</p></div>

<h3>6. "What if…" scenarios, real-world cuongthai.com lessons, and the attacker's angle</h3>

<h4>Four "What if…" questions to check your design</h4>
<ul>
  <li><strong>What if you put urgent OTP / password-reset emails and 5,000 end-of-semester newsletter emails on the SAME rate-limited queue?</strong> Even if you use job <code>priority</code>, a single <code>429</code> triggered by the newsletter campaign calls <code>queue.rateLimit(60000)</code> and freezes every student's OTP for a full minute! <strong>Fix:</strong> split queues by urgency — <code>email-transactional</code> (reserved daily buffer, or even a dedicated provider/pool if critical) vs <code>email-bulk</code> (lower per-second limiter, and once daily sends hit the soft cap, <code>email-bulk</code> defers remaining newsletters to tomorrow via <code>moveToDelayed()</code> + <code>DelayedError</code> as designed in Section 8). <strong>Crucial accounting detail:</strong> because the daily quota belongs to the provider account as a whole, both queues must share <strong>one common atomic daily counter</strong> (a shared Redis key or one shared SQL row), while their per-second BullMQ limiters stay separate. You will explore multi-user fairness and queue isolation further in <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a> and batching in <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Lesson 5.4</a>.</li>
  <li><strong>What if you need per-tenant or per-API-key rate limits (for example, each school department brings its own webhook URL)?</strong> Important version fact verified directly in <code>node_modules/bullmq</code>: in open-source BullMQ 5.81.6, <code>RateLimiterOptions</code> only supports <code>{ max, duration }</code> at the <em>queue</em> level — there is no built-in <code>groupKey</code> option in the open-source package (group rate limiting is a BullMQ Pro feature). In OSS BullMQ you either (a) create one queue per external provider (best when you have a small fixed set like Resend, SES, Stripe, Zalo), or (b) track a per-tenant counter in Redis (using the atomic patterns in <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js Lesson 12.4</a>) and call <code>job.moveToDelayed(resetTs, token)</code> + <code>DelayedError</code> when a single tenant exceeds its slice.</li>
  <li><strong>What if a provider returns <code>429</code> with NO <code>Retry-After</code> header at all?</strong> Many providers omit <code>Retry-After</code> or send custom headers like <code>X-RateLimit-Reset</code> (Unix timestamp in seconds or milliseconds). Never default to <code>0 ms</code>! Use a safe fallback (e.g. 1–5 s with random jitter) and parse vendor-specific reset headers inside your single adapter helper.</li>
  <li><strong>What if a single email job hangs for 45 seconds before timing out?</strong> Remember from <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Lesson 2.4</a> that BullMQ has no built-in job timeout. Combine <code>limiter</code> with <code>AbortSignal.timeout(10_000)</code> on every outbound <code>fetch()</code> so one stalled TCP socket does not occupy a concurrency slot forever.</li>
</ul>

<div class="note-ct">
  <p><strong>Real-world operations on <code>cuongthai.com</code> (two concrete lessons):</strong></p>
  <ol>
    <li><strong>Two-tier daily budget caps + circuit breaker on the LLM gateway:</strong> All AI calls on <code>cuongthai.com</code> go through a single gateway with per-user/day token caps AND a <strong>two-tier daily money cap</strong> — hitting the <em>soft cap</em> shuts off background AI jobs (such as automated morning digests, which are also OFF by default unless explicitly enabled), while hitting the <em>hard cap</em> cuts everything. On <code>401/403</code> auth failures, a circuit breaker rests that gateway for 10 minutes, sends a single probe every 30 seconds, and fails over immediately to Gateway 2 → Gateway 3 so users never see an error. The exact same soft-cap / hard-cap pattern applies to daily email quotas!</li>
    <li><strong>The 10/10/2026 dev/test email incident:</strong> Running local dev/test against real credentials caused an automated run to send real report emails outside and trigger dozens of bounces to fake addresses (while leaving 98 test files on the production R2 bucket). <strong>Lesson:</strong> never share production email keys or rate-limit quotas with local dev/test — enforce an automatic sandbox sink (local Mailpit or console/file logger) whenever <code>NODE_ENV !== 'production'</code>, because bounced fake emails hurt your sender reputation even more than a <code>429</code>! (To dive deeper into SPF/DKIM/DMARC and bounce reputation later, see the <a href="/courses/email-infrastructure">Email Infrastructure &amp; Deliverability</a> course.)</li>
  </ol>
</div>

<p><em>Evidence-scope note:</em> no verified public postmortem specifically documenting an outbound HTTP <code>429</code> storm or email-account suspension is included in this lesson; all operational lessons here come directly from <code>cuongthai.com</code>'s real deployments and behaviors verified live against BullMQ 5.81.6.</p>

<h4>🕵️ Attacker's angle: Quota Exhaustion &amp; Email Bombing</h4>
<p>How does an attacker abuse a rate-limited outbound email queue? They do not need to hack Redis — they simply find a public endpoint that enqueues an email (<em>"Forgot password"</em>, <em>"Resend verification"</em>, <em>"Contact support"</em>) and fire thousands of requests from rotating IPs or scripted accounts. Because your Express route responds with <code>202 Accepted</code>, the attacker looks harmless at first — yet behind the scenes your outbound email queue fills with thousands of junk jobs:</p>
<ul>
  <li>Your legitimate students' OTPs and LabFlow booking confirmations get stuck behind a wall of spam jobs.</li>
  <li>Your third-party provider's daily quota hits 100% in minutes, shutting down real emails for the rest of the day (<strong>Denial of Service via quota exhaustion</strong>).</li>
  <li>Sending thousands of emails to invalid or unwilling addresses triggers high bounce/complaint rates, getting your domain suspended by the email provider.</li>
</ul>
<p><strong>Four-layer defense:</strong> (1) Enforce inbound rate limits per IP, per account, AND per target email address at the API edge (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design Lesson 5.3</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-3-gioi-han-tan-suat">Authentication Lesson 11.3</a>); (2) deduplicate at enqueue time using deterministic <code>jobId</code> or <code>deduplication: { id, ttl }</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>) so clicking "Resend" 30 times enqueues only 1 job per minute; (3) isolate transactional OTP queues from marketing/bulk queues with separate soft/hard daily caps; and (4) alert immediately when queue depth or daily quota burn rate spikes abnormally (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>).</p>

<h3>7. 🏢 How companies do it in production</h3>
<p>At product companies and outsourcing teams (like FPT Software backend squads integrating SendGrid, AWS SES, Zalo OA, or banking APIs), rate-limited queues follow five concrete conventions:</p>
<ul>
  <li><strong>One queue per external provider + urgency tier:</strong> Name queues explicitly — <code>email-tx-resend</code>, <code>email-bulk-ses</code>, <code>zalo-oa-notify</code>, <code>stripe-sync</code>. Never lump two unrelated third-party APIs into the same rate-limited queue, or a <code>429</code> from Zalo will pause your email confirmations.</li>
  <li><strong>Set headroom + central Redis control:</strong> Omit hardcoded <code>opts.limiter</code> in workers and configure <code>queue.setGlobalRateLimit(max, duration)</code> with safety headroom below the provider's documented ceiling (for example, <code>8/s</code> for a <code>10/s</code> tier in this lesson is an illustrative choice by the author, not an industry standard — pick your own margin based on your SLA and how many services share the API key). Keep a small admin CLI/endpoint to dial the limit down during provider brownouts or up after a plan upgrade without redeploying containers.</li>
  <li><strong>Back-of-the-envelope capacity check before setting limits:</strong> Always check whether your limiter can actually drain your peak load. <em>Assumptions:</em> suppose LabFlow Notify sends 3,600 reminder emails at 08:00 AM, and you set <code>setGlobalRateLimit(8, 1000)</code> (8 emails/s). Drain time = <code>3,600 / 8 = 450 seconds</code> (~7.5 minutes). If your SLA requires all reminders to arrive within 5 minutes (300 s), you need at least <code>3,600 / 300 = 12 emails/s</code> (so a provider tier of ≥ 15 emails/s with safety headroom) — recalculate with your own project's peak numbers!</li>
  <li><strong>Runbook for sustained 429 alerts:</strong> (1) Check <code>await queue.getRateLimitTtl()</code> and Redis <code>PTTL &lt;prefix&gt;:&lt;queue&gt;:limiter</code>; (2) check whether <code>attemptsStarted</code> is climbing on the head job; (3) verify provider dashboard (short burst vs monthly/daily billing cap vs revoked key); (4) lower <code>setGlobalRateLimit()</code> or switch traffic to the fallback provider; (5) only run <code>queue.removeRateLimitKey()</code> after confirming the provider has recovered.</li>
  <li><strong>PR review checklist for any worker calling an external API:</strong> Does it have <code>setGlobalRateLimit</code> configured? Does it parse both integer and HTTP-date <code>Retry-After</code> with jitter and a max cap? Does it call <code>queue.rateLimit()</code> (not deprecated <code>worker.rateLimit()</code>) + <code>Worker.RateLimitError()</code>? Does it have an <code>attemptsStarted</code> cap against infinite 429 loops? Does it isolate HTTP 400 with <code>UnrecoverableError</code> and pass <code>AbortSignal.timeout()</code> to <code>fetch()</code>?</li>
</ul>

<p>Below is a production-style TypeScript helper pattern combining these rules <em>(illustration only — not executed here because it targets a real external provider URL and env config; the exact BullMQ mechanics were executed and verified in Demos 2, 3, and 4 above)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// email-worker.ts — Production pattern for a rate-limited third-party email queue (BullMQ 5)</span>
import { Queue, Worker, DelayedError, UnrecoverableError, type Job } from 'bullmq';

interface SendEmailPayload {
  idempotencyKey: string;
  to: string;
  subject: string;
  templateId: string;
}

const MAX_429_STARTS = 8;

function parseRetryAfterMs(headerVal: string | null, fallbackMs = 2000, maxMs = 60_000): number {
  if (!headerVal) return fallbackMs;
  const trimmed = headerVal.trim();
  if (/^&#92;d+$/.test(trimmed)) {
    return Math.min(Math.max(Number(trimmed) * 1000, 100), maxMs);
  }
  const dateMs = Date.parse(trimmed);
  if (!Number.isNaN(dateMs)) {
    return Math.min(Math.max(dateMs - Date.now(), 100), maxMs);
  }
  return fallbackMs;
}

export async function startTransactionalEmailWorker(
  queue: Queue&lt;SendEmailPayload&gt;,
  connection: { host: string; port: number; maxRetriesPerRequest: null },
) {
  <span class="tok-comment">// Single source of truth in Redis HASH :meta (8/s for a 10 req/s tier is an illustrative headroom choice, not an industry standard)</span>
  await queue.setGlobalRateLimit(8, 1000);

  return new Worker&lt;SendEmailPayload&gt;(
    queue.name,
    async (job: Job&lt;SendEmailPayload&gt;, token?: string) =&gt; {
      <span class="tok-comment">// Note: with concurrency: 4 across multiple containers, any daily-quota guard added here</span>
      <span class="tok-comment">// MUST reserve a slot atomically (Redis INCR/Lua or SQL UPDATE ... WHERE sent_count &lt; quota) and refund on failure.</span>
      const res = await fetch(process.env.EMAIL_API_URL!, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: &#96;Bearer &#36;{process.env.EMAIL_API_KEY}&#96;,
          'Idempotency-Key': job.data.idempotencyKey,
        },
        body: JSON.stringify(job.data),
        signal: AbortSignal.timeout(10_000), <span class="tok-comment">// Never let a hung socket pin a worker slot</span>
      });

      if (res.status === 400 || res.status === 422) {
        throw new UnrecoverableError(&#96;Permanent client error &#36;{res.status} for &#36;{job.data.to}&#96;);
      }

      if (res.status === 429) {
        if (job.attemptsStarted &gt;= MAX_429_STARTS) {
          await job.moveToDelayed(Date.now() + 5 * 60_000, token);
          throw new DelayedError();
        }
        const baseMs = parseRetryAfterMs(res.headers.get('retry-after'), 2000, 60_000);
        const jitterMs = Math.floor(Math.random() * 250);
        await queue.rateLimit(Math.min(baseMs + jitterMs, 60_000));
        throw Worker.RateLimitError();
      }

      if (!res.ok) throw new Error(&#96;Upstream transient HTTP &#36;{res.status}&#96;);
      return res.json();
    },
    { connection, prefix: 'labflow', concurrency: 4, maximumRateLimitDelay: 15_000 },
  );
}</code></pre>

<p>To inspect an active limiter live on your own VPS or local machine using <code>redis-cli</code>, run:</p>

<pre><code class="language-bash"><span class="tok-comment"># Inspect global rate limit config + live counter + remaining cooldown (ms)</span>
redis-cli HGETALL labflow:lf-52-email-prod:meta
redis-cli GET labflow:lf-52-email-prod:limiter
redis-cli PTTL labflow:lf-52-email-prod:limiter</code></pre>

<h3>8. 🎯 What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Our app needs to send 500 emails via an API limited to 5 emails/second. Why use a BullMQ rate-limited queue instead of a <code>for</code> loop with <code>await sleep(200)</code> inside the Express route?"</strong>
    <ul>
      <li><em>Model answer:</em> A <code>for</code> loop inside Express holds the HTTP request open for ~100 seconds (past nginx's default 60 s read timeout and close to Cloudflare's 125 s), loses all remaining emails if the server restarts mid-loop, and breaks completely as soon as two requests run concurrently (sending 10/s instead of 5/s). A BullMQ queue absorbs the burst in milliseconds, persists jobs in Redis, and coordinates a single shared 5/s counter across every worker process.</li>
      <li><em>Follow-up "Why?":</em> "What if you run 3 worker containers — does <code>limiter: { max: 5, duration: 1000 }</code> become 15/s?" → No, BullMQ stores <code>:limiter</code> in Redis and increments it atomically in Lua, so all 3 containers still share 5/s total.</li>
      <li><em>Common mistake:</em> Saying "because Node.js is single-threaded so <code>sleep</code> blocks the event loop" — <code>await sleep(200)</code> does <em>not</em> block the event loop; the real problems are HTTP timeouts, lost state on crash, and lack of cross-process coordination.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 yr] "Your BullMQ worker gets <code>HTTP 429 Too Many Requests</code> with <code>Retry-After: 10</code>. Why is <code>throw new Error('429')</code> a bug, and what is the right BullMQ 5 pattern?"</strong>
    <ul>
      <li><em>Model answer:</em> Throwing a plain <code>Error</code> consumes <code>attemptsMade</code> (eventually pushing healthy jobs into <code>failed</code>) AND fails to warn sibling workers, which keep hammering the provider during the 10-second cooldown. Instead, parse <code>Retry-After</code> (with jitter and a max cap), call <code>await queue.rateLimit(waitMs)</code> (which sets <code>:limiter</code> to <code>Number.MAX_SAFE_INTEGER</code> with <code>PX</code>), and throw <code>Worker.RateLimitError()</code> — returning the job to the head of <code>:wait</code> without incrementing <code>attemptsMade</code>.</li>
      <li><em>Follow-up "Why?":</em> "What silent bug happens if you call <code>queue.rateLimit(10000)</code> on a queue that has NO <code>limiter</code> option and NO <code>setGlobalRateLimit</code>?" → In <code>getRateLimitTTL.lua</code>, <code>maxJobs</code> is <code>nil</code>, so sibling workers ignore the <code>:limiter</code> key and keep popping jobs through the cooldown!</li>
      <li><em>Common mistake:</em> Using the deprecated <code>worker.rateLimit()</code> or forgetting a safety cap on <code>job.attemptsStarted</code>, causing an infinite loop if the provider returns <code>429</code> indefinitely.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–2 yrs] "You set <code>limiter: { max: 20, duration: 1000 }</code> for an API documented at 20 req/s, yet monitoring still shows occasional 429 spikes. Why?"</strong>
    <ul>
      <li><em>Model answer:</em> Three reasons: (1) BullMQ's built-in limiter is a <em>fixed-window</em> counter (<code>INCR</code> + <code>PEXPIRE</code> on first job), so jobs clustered at the end of window 1 plus the start of window 2 can produce up to ~2× bursts across a 1-second sliding window; (2) BullMQ counts job <em>starts</em>, not completions; (3) other services or retries may share the same API key. Fix by leaving safety headroom below the documented ceiling via <code>setGlobalRateLimit</code> (sizing the margin to your SLA and shared-key traffic — not a fixed industry percentage) and handling residual <code>429</code>s dynamically.</li>
      <li><em>Follow-up "Why?":</em> "How do you adjust the limit from 16/s to 40/s in production without dropping in-flight jobs or restarting workers?" → Use <code>queue.setGlobalRateLimit(40, 1000)</code> (and keep <code>opts.limiter</code> unset on workers so Redis <code>HASH :meta</code> is the single source of truth).</li>
      <li><em>Common mistake:</em> Blaming Redis latency or lowering <code>concurrency</code> to 1 (which needlessly destroys throughput when API calls take 300 ms).</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ yrs] "Design an outbound email subsystem for a booking platform whose provider allows 10 req/s AND 10,000 emails/day, serving both urgent OTPs and 8,000 nightly digests."</strong>
    <ul>
      <li><em>Model answer:</em> Split into at least two queues (<code>email-transactional</code> for OTP/booking confirmations and <code>email-bulk</code> for digests) with separate per-second rate limits so bulk 429s never pause OTPs, while tracking the provider account's daily quota in <strong>one shared atomic daily counter</strong> (a shared Redis key or SQL row). Reserve a daily quota buffer (soft cap at e.g. 8,000 cuts bulk jobs by deferring them via <code>moveToDelayed()</code> + <code>DelayedError</code> to next day's reset window; remaining 2,000 stays strictly for transactional OTPs). Wrap every send with an idempotency ledger + provider <code>Idempotency-Key</code>, <code>AbortSignal.timeout()</code>, fast-fail <code>UnrecoverableError</code> on 400, dynamic <code>429</code> cooldown with <code>attemptsStarted</code> guard, and a secondary fallback provider with a circuit breaker on 401/403/5xx outages.</li>
      <li><em>Follow-up "Why?":</em> "What if one tenant triggers an email-bombing attack on Forgot Password?" → Add inbound per-IP/per-email rate limiting + BullMQ <code>deduplication</code> at enqueue + alert on abnormal quota burn rate.</li>
      <li><em>Common mistake:</em> Putting OTPs and digests into one queue relying solely on job <code>priority</code> — forgetting that <code>queue.rateLimit()</code> pauses the <em>entire</em> queue regardless of priority.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/job-5-2-rate-limit/01-limiter-internals-multi-worker.mjs</code>. Change <code>MAX_PER_WINDOW</code> from <code>4</code> to <code>3</code> and confirm the 12 jobs spread across four 500 ms windows (~3 · 3 · 3 · 3, total start span ~1500 ms) even with 2 workers running at <code>concurrency: 4</code>. <em>(Note: because the script buckets by <code>Math.floor(rel / 500)</code> from when the first processor callback starts rather than when Redis executes <code>INCR</code>, allow a ±1 job drift at window boundaries.)</em></li>
  <li>Run <code>node chay/job-5-2-rate-limit/02-dynamic-429-retry-after.mjs</code>. Update the mock API in <code>startMockEmailApi</code> to return an <strong>HTTP-date</strong> header (e.g. <code>new Date(Date.now() + 1200).toUTCString()</code>) instead of <code>'1'</code>, and verify <code>parseRetryAfterMs()</code> still pauses both workers and completes 6/6 jobs with <code>failed=0</code>. <em>(Note: HTTP-date only has 1-second resolution — <code>toUTCString()</code> drops milliseconds — so the actual wait may be slightly shorter than the mock's 1000 ms cooldown, causing extra <code>429</code> responses. The <code>429</code> count may be &gt; 2; the pass criterion is strictly <code>completed=6</code> and <code>failed=0</code>.)</em></li>
  <li>Run <code>node chay/job-5-2-rate-limit/03-pitfall-no-limiter-and-global-update.mjs</code> and observe Part A1 vs Part A2. Then test what happens in Part B if you pass <code>limiter: { max: 2, duration: 1000 }</code> on <code>wRt</code> while calling <code>qRt.setGlobalRateLimit(6, 400)</code> — verify against the 2×2 table and <code>fetchNextJob.lua</code> why <code>max</code> updates to 6 while <code>duration</code> stays stuck at 1000 ms!</li>
  <li>Run <code>node chay/job-5-2-rate-limit/04-email-quota-end-to-end.mjs</code> (Node 22.13+ or 23.4+ with no flags). Append one duplicate element to the <code>batch</code> array: <code>{ bookingId: 'BK-5201-DUP', to: 'an@fpt.edu.vn', kind: 'confirm', idempotencyKey: 'email:BK-5201:confirm' }</code>. Notice why we use a different <code>bookingId</code> (so <code>jobId</code> becomes <code>email-BK-5201-DUP</code> instead of being silently deduplicated by BullMQ) while overriding <code>idempotencyKey</code> via <code>item.idempotencyKey ?? ...</code> on the <code>addBulk</code> line (appending to <code>batch</code> also bumps <code>batch.length</code> from 7 to 8 automatically so <code>settled === batch.length</code> waits for all 8 jobs; if you instead add it outside <code>batch</code>, bump the <code>settled</code> target by 1). Run again and confirm Layer 1 prints <code>BO QUA</code> for <code>BK-5201-DUP</code> while provider <code>ok</code> stays <code>4</code> and daily quota stays <code>4/4</code> (with <code>completed: 5</code> because the skipped job returns <code>{ skipped: true }</code>).</li>
</ol>
<p><strong>Done when:</strong> Demo 1 spreads 12 jobs across four 500 ms windows around 3 · 3 · 3 · 3 (±1 job tolerance at window edges, total start span ~1500 ms); Demo 2 with HTTP-date <code>Retry-After</code> completes <code>6/6</code> with <code>failed=0</code> (<code>429</code> count may be &gt; 2); Demo 3 reproduces the <code>opts.limiter.duration</code> precedence trap; and Demo 4 prints <code>BO QUA</code> for <code>BK-5201-DUP</code> while keeping <code>ok: 4</code> and daily quota <code>4/4</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Outbound rate limiter</span><span class="v">Worker-side pacing mechanism that caps how fast your system calls a third-party API across all worker processes.</span></div>
  <div class="kv"><span class="k"><code>:limiter</code> key</span><span class="v">Redis STRING counter incremented by <code>INCR</code> + <code>PEXPIRE</code> on job start (or set to <code>Number.MAX_SAFE_INTEGER</code> during dynamic 429 cooldown).</span></div>
  <div class="kv"><span class="k">Global rate limit (<code>HASH :meta</code>)</span><span class="v">Queue-wide <code>max</code> and <code>duration</code> stored in Redis via <code>queue.setGlobalRateLimit()</code> so limits can change at runtime without restarting workers.</span></div>
  <div class="kv"><span class="k">HTTP 429 &amp; <code>Retry-After</code></span><span class="v">Standard HTTP response telling clients they exceeded a rate limit and how many seconds (or until which HTTP-date) to wait before retrying.</span></div>
  <div class="kv"><span class="k"><code>Worker.RateLimitError()</code></span><span class="v">Special BullMQ error that returns an active job to the head of <code>:wait</code> without incrementing <code>attemptsMade</code> or emitting <code>failed</code>.</span></div>
  <div class="kv"><span class="k"><code>attemptsStarted</code> vs <code>attemptsMade</code></span><span class="v"><code>attemptsStarted</code> counts every move to <code>:active</code> (including rate-limited turns); <code>attemptsMade</code> only counts completed/failed attempts.</span></div>
  <div class="kv"><span class="k"><code>moveToDelayed()</code> + <code>DelayedError</code></span><span class="v">BullMQ mechanism for cleanly deferring a job to a future timestamp (such as tomorrow's daily quota reset) without marking it failed.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>BullMQ's rate limiter uses one shared Redis key (<code>&lt;prefix&gt;:&lt;queue&gt;:limiter</code>) updated atomically in Lua on job start — scaling to multiple workers never multiplies your outbound rate.</li>
  <li>Because BullMQ uses a fixed-window start-time counter (which counts retries, stalled recoveries, and fast-failing jobs too), always leave safety headroom below the provider's cap — choosing the margin for your SLA and shared-key traffic (e.g., 8/s for 10/s in this lesson is purely an illustrative choice, not an industry standard).</li>
  <li>On HTTP <code>429</code>, parse <code>Retry-After</code> (both seconds and HTTP-date, plus jitter and a max cap), call <code>await queue.rateLimit(waitMs)</code> (not deprecated <code>worker.rateLimit()</code>), and throw <code>Worker.RateLimitError()</code> so every worker pauses together without burning <code>attemptsMade</code>.</li>
  <li>Never call <code>queue.rateLimit()</code> on a queue with neither <code>opts.limiter</code> nor <code>setGlobalRateLimit()</code> — otherwise <code>maxJobs</code> is <code>nil</code> in <code>getRateLimitTTL.lua</code> and sibling workers ignore the cooldown.</li>
  <li>Prefer <code>queue.setGlobalRateLimit(max, duration)</code> (with <code>opts.limiter</code> omitted on workers) so ops can tune limits live in Redis without container restarts, and use <code>queue.removeRateLimitKey()</code> to clear emergency cooldowns.</li>
  <li>For real email pipelines, stack four layers: an idempotency ledger + provider <code>Idempotency-Key</code> (reducing duplicates under at-least-once delivery), an atomic daily quota guard (<code>moveToDelayed</code> + <code>DelayedError</code>), short-window + dynamic 429 pacing (with an <code>attemptsStarted</code> loop cap), and queue isolation between urgent OTPs and bulk campaigns sharing one atomic daily counter.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation — Rate Limiting</span><span class="lc-sub">Reference guide for global rate limits, dynamic <code>queue.rateLimit()</code>, <code>Worker.RateLimitError()</code>, and manual rate-limit key removal.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Code (GitHub)</span><span class="lc-sub">Inspect the exact Lua scripts (<code>prepareJobForProcessing.lua</code>, <code>getRateLimitTTL.lua</code>, <code>moveJobFromActiveToWait-9.lua</code>) verified in this lesson.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for <code>INCR</code>, <code>PEXPIRE</code>, <code>PTTL</code>, <code>SET ... PX</code>, and Lua scripting atomicity powering BullMQ's limiter.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in <code>fetch()</code>, <code>AbortSignal.timeout()</code>, <code>node:http</code>, and <code>node:sqlite</code> (<code>DatabaseSync</code>) used in the runnable demos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · Luồng việc, giới hạn tần suất và ưu tiên</span>
<h2>Hàng đợi giới hạn tần suất cho API bên thứ ba: điều nhịp chiều gọi đi, tạm dừng đồng bộ khi gặp HTTP 429 và gửi email đúng hạn mức</h2>
<p class="lead">Mọi hệ thống backend thật rồi cũng đụng bức tường bên ngoài: nhà cung cấp email chỉ cho 10 thư mỗi giây và 100 thư mỗi ngày, cổng thanh toán giới hạn số request mỗi giây, hay dịch vụ webhook bên thứ ba bóp cổ chai bằng <code>HTTP 429 Too Many Requests</code> (quá nhiều yêu cầu). Nếu worker của bạn chạy hết công suất <code>concurrency</code> (số việc chạy song song) đập thẳng vào các API đó, bạn sẽ đốt sạch lượt thử lại, tạo bão 429 liên hoàn và có nguy cơ bị khoá luôn API key. Trong bài này, bạn sẽ soi thẳng vào khoá Redis và script Lua bên trong bộ giới hạn tần suất (<code>limiter</code>) của BullMQ 5, cho nhiều tiến trình worker dùng chung một hạn mức, phản ứng động với <code>429 + Retry-After</code> bằng <code>queue.rateLimit()</code> và <code>Worker.RateLimitError()</code>, bắt tận tay một cái bẫy ngầm trong BullMQ 5 làm worker anh em bỏ qua cooldown, đổi hạn mức ngay lúc đang chạy mà không khởi động lại container, rồi dựng hoàn chỉnh pipeline gửi email theo hạn mức cho <strong>LabFlow Notify</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá khác trên web (bài này không giảng lại phần nền):</p>
<ul>
  <li><a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design — Bài 5.3: Giới hạn tần suất và hạn mức</a> — giới hạn tần suất <em>chiều đi vào</em> (inbound) phía server Express: xô token, header <code>RateLimit</code>/<code>RateLimit-Policy</code> và bẫy <code>trust proxy</code>.</li>
  <li><a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis — Bài 3.5: Giới hạn tần suất, bốn cách</a> — bốn thuật toán rate limit tổng quát trên Redis (cửa sổ cố định, cửa sổ trượt, xô token, xô rò).</li>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js — Bài 13.4: Lịch trình</a> — giới thiệu nhập môn tuỳ chọn <code>limiter: { max, duration }</code> của BullMQ.</li>
</ul>
<p>Bài này đảo góc máy sang <strong>giới hạn tần suất chiều gọi đi (outbound rate limiting)</strong> chuyên sâu trong BullMQ 5: cơ chế thật của khoá <code>:limiter</code> và <code>HASH :meta</code> trong script Lua, cách nhiều worker đồng loạt phản ứng với HTTP <code>429</code> + <code>Retry-After</code> của bên thứ ba, đổi hạn mức lúc đang chạy bằng <code>setGlobalRateLimit()</code>, và kết hợp điều nhịp cửa sổ ngắn với hạn mức gửi email theo ngày.</p></div>

<p>Nếu cần ôn nhanh về số việc song song của worker hay cơ chế thử lại/lùi dần trước khi đi sâu, bạn có thể xem lại <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2 (Worker và số việc song song)</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1 (Thử lại và lùi dần)</a>.</p>

<h3>1. Giới hạn chiều gọi đi vs chiều đi vào — và hình ảnh trạm thu phí trước cây cầu hẹp</h3>
<p>Đa số lập trình viên học rate limit lần đầu ở <em>chiều đi vào (inbound)</em>: đặt một anh bảo vệ trước cửa Express để chặn client gửi quá nhanh bằng mã <code>429</code>, bảo vệ chính server của mình. Khi worker của bạn gọi ra API gửi email, SMS, thanh toán hay AI bên thứ ba, vai trò đảo ngược hoàn toàn — <strong>bạn lúc này là client</strong>, còn nhà cung cấp bên thứ ba mới là anh bảo vệ cầm còi.</p>

<p>Hãy tưởng tượng một <strong>trạm thu phí cao tốc</strong> nằm ngay trước một cây cầu hẹp chỉ chịu nổi 10 xe mỗi giây:</p>
<ul>
  <li><strong>Hàng đợi BullMQ (<code>:wait</code>)</strong> là bãi chờ rộng trước trạm thu phí. Khi 500 sinh viên kết thúc ca thi LabFlow lúc 11:00 trưa và bấm trả phòng cùng lúc, API Express chỉ việc thả 500 job email vào bãi chờ rồi trả <code>202 Accepted</code> ngay lập tức — không ai bị treo request giữa đường.</li>
  <li><strong>Bộ giới hạn tĩnh (<code>limiter</code>)</strong> là bộ hẹn giờ nâng barie đều đặn (ví dụ 8 xe/giây — chừa một khoảng đệm an toàn dưới trần 10 xe/giây của cây cầu), dùng chung cho <em>mọi</em> làn thu phí (<code>worker-A</code>, <code>worker-B</code>, <code>worker-C</code>) thông qua đúng một bộ đếm duy nhất trong Redis.</li>
  <li><strong>Phản ứng động với <code>429 + Retry-After</code></strong> giống như đài kiểm soát cây cầu gọi bộ đàm chung cho tất cả các làn: <em>"Phía trước đang kẹt xe, đóng MỌI barie trong 3 giây!"</em> Chỉ cần một worker nghe thấy mã <code>429</code>, nó ghi thời gian nghỉ làm nguội (cooldown) vào Redis qua <code>queue.rateLimit(ms)</code>, và lập tức toàn bộ các worker khác ngừng kéo job mới thay vì húc đầu liên tiếp vào cây cầu đang đóng.</li>
  <li><strong>Lá chắn hạn mức ngày (daily quota)</strong> là giấy phép ngày của cây cầu (ví dụ 100 hay 10.000 lượt xe mỗi ngày). Khi giấy phép hôm nay đã hết sạch, cho xe rú ga trước barie cũng vô ích — những xe không khẩn cấp (email tổng hợp cuối ngày) được chuyển vào bãi chờ qua đêm (<code>moveToDelayed()</code>) tới khi hạn mức ngày mai mở lại.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Hấp thụ cơn dồn dập</span><span class="lz-t">API đẩy job cực nhanh vào Redis</span><span class="lz-d">Express không bao giờ gọi <code>sleep()</code> hay chờ API bên thứ ba. Cơn tăng tải (burst) dồn gọn trong <code>:wait</code> còn request HTTP kết thúc trong vài mili-giây.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Điều nhịp dùng chung</span><span class="lz-t">Script Lua BullMQ kiểm <code>:limiter</code></span><span class="lz-d">Trước khi bất kỳ worker nào bốc job, Redis kiểm bộ đếm <code>:limiter</code> dùng chung. Nhiều container worker cùng chia sẻ đúng một hạn mức gọi ra.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Phản hồi 429</span><span class="lz-t">Nghỉ đồng bộ qua <code>queue.rateLimit()</code></span><span class="lz-d">Nếu bên thứ ba vẫn trả <code>429</code>, worker đọc <code>Retry-After</code>, ghi <code>MAX_SAFE_INTEGER</code> kèm <code>PX</code> vào <code>:limiter</code> rồi ném <code>Worker.RateLimitError()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Phục hồi sạch</span><span class="lz-t">Trả job về đầu hàng, không tốn retry</span><span class="lz-d">BullMQ đẩy job về đầu danh sách <code>:wait</code> mà không tăng <code>attemptsMade</code>. Hết TTL, toàn bộ worker tự chạy tiếp êm ru.</span></div>
</div>

<h3>2. Mở hộp limiter của BullMQ 5: khoá Redis, script Lua và phép đo nhiều worker</h3>
<p>Trước khi đọc thẳng script Lua của BullMQ, đây là bảng <strong>ôn nhanh 5 lệnh Redis</strong> xuất hiện xuyên suốt bài (nếu bạn mới gặp các kiểu dữ liệu Redis, có thể xem thêm <a href="/courses/redis/learn?lessonSlug=rd-3-2-bo-dem">Redis 3.2 — Bộ đếm</a>, <a href="/courses/redis/learn?lessonSlug=rd-2-2-het-han">Redis 2.2 — Hết hạn</a>, <a href="/courses/redis/learn?lessonSlug=rd-4-1-list">Redis 4.1 — List</a> và <a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Redis 5.1 — Hash</a>):</p>

<table>
  <thead>
    <tr>
      <th>Lệnh (kiểu dữ liệu)</th>
      <th>Làm gì</th>
      <th>Ví dụ 1 dòng <code>redis-cli</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>INCR</code> (<code>STRING</code>)</td>
      <td>Cộng 1 nguyên tử vào số nguyên lưu trong chuỗi (nếu chưa có khoá thì tự tạo với giá trị <code>1</code>).</td>
      <td><code>redis-cli INCR labflow:q:limiter</code> → <code>(integer) 1</code></td>
    </tr>
    <tr>
      <td><code>PEXPIRE</code></td>
      <td>Đặt thời hạn sống cho khoá tính bằng <strong>mili-giây</strong>; hết giờ Redis tự xoá khoá.</td>
      <td><code>redis-cli PEXPIRE labflow:q:limiter 500</code> → <code>(integer) 1</code></td>
    </tr>
    <tr>
      <td><code>PTTL</code></td>
      <td>Trả về số <strong>mili-giây</strong> còn lại trước khi khoá hết hạn (<code>-2</code> nếu không tồn tại, <code>-1</code> nếu không có hạn).</td>
      <td><code>redis-cli PTTL labflow:q:limiter</code> → <code>(integer) 498</code></td>
    </tr>
    <tr>
      <td><code>SET ... PX</code> (<code>STRING</code>)</td>
      <td>Ghi giá trị chuỗi kèm hạn sống mili-giây trong đúng một lệnh nguyên tử.</td>
      <td><code>redis-cli SET labflow:q:limiter 9007199254740991 PX 1050</code></td>
    </tr>
    <tr>
      <td><code>RPUSH</code> (<code>LIST</code>) &amp; <code>HSET</code>/<code>HGETALL</code> (<code>HASH</code>)</td>
      <td><code>RPUSH</code> đẩy một mục về cuối danh sách (đúng phía BullMQ lấy ra bằng <code>RPOPLPUSH</code>, nên job trở về đầu hàng <code>:wait</code>); <code>HSET</code>/<code>HGETALL</code> ghi và đọc các cặp trường–giá trị trong bảng băm (<code>:meta</code>).</td>
      <td><code>redis-cli HGETALL labflow:q:meta</code></td>
    </tr>
  </tbody>
</table>

<p>Đừng bao giờ coi bộ giới hạn tần suất là hộp đen — đúng thuật toán chạy bên trong BullMQ quyết định vì sao thỉnh thoảng bạn vẫn dính <code>429</code> ở mép cửa sổ. Đọc trực tiếp các script Lua của BullMQ 5.81.6 trong <code>node_modules/bullmq/dist/esm/commands/</code> cho ta thấy bốn sự thật rõ ràng:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">STRING &lt;prefix&gt;:&lt;queue&gt;:limiter</span><span class="lz-v">Một chuỗi Redis lưu bộ đếm số nguyên. Mỗi khi job chuyển từ <code>:wait</code> (hoặc <code>:prioritized</code>) sang <code>:active</code>, <code>prepareJobForProcessing.lua</code> chạy <code>INCR :limiter</code>. Nếu bộ đếm vừa lên <code>1</code>, nó đặt hạn sống <code>PEXPIRE :limiter &lt;duration&gt;</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">HASH &lt;prefix&gt;:&lt;queue&gt;:meta</span><span class="lz-v">Lưu siêu dữ liệu cấp hàng đợi, bao gồm hai trường <code>max</code> và <code>duration</code> của giới hạn toàn cục do <code>queue.setGlobalRateLimit(max, duration)</code> ghi vào.</span></div>
  <div class="lz-layer"><span class="lz-k">getRateLimitTTL.lua</span><span class="lz-v">Chạy bên trong <code>moveToActive</code> và <code>fetchNextJob</code> TRƯỚC khi bốc job: nếu có <code>maxJobs</code> VÀ <code>maxJobs &lt;= GET :limiter</code>, script trả về <code>PTTL :limiter</code> (&gt; 0) để worker đi ngủ thay vì lấy việc.</span></div>
  <div class="lz-layer"><span class="lz-k">Tuỳ chọn <code>maximumRateLimitDelay</code></span><span class="lz-v">Mỗi worker tự chặn trần một giấc ngủ cục bộ ở <code>maximumRateLimitDelay</code> (mặc định <code>30000</code> ms trong <code>worker.js</code>). Nếu cooldown dài 5 phút, worker vẫn thức dậy mỗi 30 giây kiểm lại Redis — nhờ vậy khi bạn gọi <code>queue.removeRateLimitKey()</code>, worker nhận ra sau tối đa <code>maximumRateLimitDelay</code> (mặc định 30 giây) thay vì ngủ li bì đủ 5 phút.</span></div>
</div>

<p>Từ <code>prepareJobForProcessing.lua</code> rút ra ngay hai hệ quả rất sắc:</p>
<ol>
  <li><strong>BullMQ dùng bộ đếm cửa sổ cố định (fixed-window counter) tính từ lúc job đầu tiên bắt đầu</strong> (không phải xô token, cũng không phải cửa sổ trượt). Khi <code>PEXPIRE</code> hết hạn, khoá biến mất và job tiếp theo mở một cửa sổ mới dài <code>duration</code> ms.</li>
  <li><strong>BullMQ đếm thời điểm job <em>bắt đầu chạy</em>, không đếm lúc xong</strong> — và lệnh <code>INCR :limiter</code> chạy <em>trước cả khi</em> hàm processor của bạn kịp thực thi dòng đầu tiên. Kể cả một job hỏng ngay sau 2 ms vì dữ liệu đầu vào sai cũng đã tiêu mất 1 suất của cửa sổ đó!</li>
</ol>

<p>Hãy nhìn tận mắt qua <strong>Demo 1</strong> (<code>chay/job-5-2-rate-limit/01-limiter-internals-multi-worker.mjs</code>): ta nạp 12 job email xác nhận đặt phòng của LabFlow và bật <strong>hai đối tượng Worker độc lập</strong> (<code>worker-A</code> và <code>worker-B</code>, mỗi worker <code>concurrency: 4</code> — tổng 8 luồng chạy đồng thời) cùng dùng <code>limiter: { max: 4, duration: 500 }</code>. Đúng lúc job thứ 4 khởi chạy, chương trình soi thẳng khoá <code>labflow:lf-52-email-quota:limiter</code> trong Redis và gọi <code>queue.getRateLimitTtl(4)</code>.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-2-rate-limit/01-limiter-internals-multi-worker.mjs (trích đoạn chính)</span>
import { Queue, Worker } from 'bullmq';
import Redis from 'ioredis';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const PREFIX = 'labflow';
const QUEUE_NAME = 'lf-52-email-quota';
const MAX_PER_WINDOW = 4;
const DURATION_MS = 500;

const r = await batRedisTam(18635);
const connection = { host: '127.0.0.1', port: r.port, maxRetriesPerRequest: null };
const redis = new Redis({ host: '127.0.0.1', port: r.port });
const queue = new Queue(QUEUE_NAME, { connection, prefix: PREFIX });

<span class="tok-comment">// Nạp cùng lúc 12 job email xác nhận (cơn dồn dập cuối buổi lab)</span>
await queue.addBulk(Array.from({ length: 12 }, (_, i) =&gt; ({
  name: 'send-booking-email',
  data: { bookingId: &#96;BK-52&#36;{String(i + 1).padStart(2, '0')}&#96;, to: &#96;sv&#36;{i + 1}@fpt.edu.vn&#96; },
})));

<span class="tok-comment">// 2 worker riêng biệt, mỗi cái concurrency=4 (tổng 8 suất), dùng chung ĐÚNG 1 limiter Redis (4 job / 500ms)</span>
const workerOpts = {
  connection,
  prefix: PREFIX,
  concurrency: 4,
  limiter: { max: MAX_PER_WINDOW, duration: DURATION_MS },
};
const wA = new Worker(QUEUE_NAME, makeProcessor('worker-A'), workerOpts);
const wB = new Worker(QUEUE_NAME, makeProcessor('worker-B'), workerOpts);</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — máy bạn và từng lần chạy sẽ lệch vài mili-giây và tỉ lệ chia A/B có thể khác nhau; trên Node 22 LTS chạy thẳng <code>node chay/job-5-2-rate-limit/01-limiter-internals-multi-worker.mjs</code> không cần cờ):</p>

<div class="out">Da nap 12 job email vao queue lf-52-email-quota (limiter: max=4, duration=500ms)

=== SOI KHOA REDIS KHI CHAM NGUONG (4/4) ===
  KEY  labflow:lf-52-email-quota:limiter
  TYPE = string, GET = "4", PTTL = 498ms
  queue.getRateLimitTtl(4) = 498ms

=== PHAN BO JOB THEO CUA SO 500ms (2 WORKER x CONCURRENCY 4) ===
  Cua so #1 (0..499ms): 4 job
  Cua so #2 (500..999ms): 4 job
  Cua so #3 (1000..1499ms): 4 job
Phan chia theo worker: worker-A=6, worker-B=6 (tong=12)
Thoi gian tu job dau den job cuoi bat dau: 1003ms
Ket luan: 2 worker doc lap van chia se DUNG 1 bo dem :limiter trong Redis (khong phai 4 x 2 = 8/cua so).</div>

<p>Nhìn kỹ các con số vừa đo: dù 2 worker cộng lại có tới 8 suất chạy song song, Redis vẫn giữ chuẩn từng nhịp <strong>4 · 4 · 4</strong> qua ba cửa sổ 500 ms (tổng 1003 ms từ lúc job đầu bắt đầu đến lúc cửa sổ thứ ba khai hoả), chia tải đều 6/6 giữa <code>worker-A</code> và <code>worker-B</code>. Vì bộ đếm sống trong Redis (<code>labflow:lf-52-email-quota:limiter</code>) và tăng bằng script Lua nguyên tử, việc bạn nhân từ 1 container lên 6 container worker KHÔNG BAO GIỜ nhân tốc độ gọi API bên thứ ba lên 6 lần.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Cú vọt tải ở mép cửa sổ cố định (boundary burst) vẫn gây 429 dù bạn đặt limiter bằng đúng trần tài liệu.</strong> Giả sử API email cho 10 request mỗi 1000 ms theo <em>cửa sổ trượt</em>, còn bạn cấu hình BullMQ <code>limiter: { max: 10, duration: 1000 }</code>. Nếu job #1 chạy ở <code>t = 0 ms</code> (bắt đầu đếm 1000 ms), 9 job #2–#10 tới muộn ở <code>t = 900 ms</code>, khoá Redis hết hạn ở <code>t = 1000 ms</code>, rồi 10 job #11–#20 bắn ngay ở <code>t = 1005 ms</code>, bạn vừa dội <strong>19 request trong vòng 105 ms</strong>! Chưa kể môi trường staging hay script quản trị khác có thể dùng chung API key. <strong>Cách tránh:</strong> luôn chừa khoảng đệm (headroom) dưới trần tài liệu đối tác — ví dụ mức <code>8/10</code> (8/giây cho gói 10/giây) trong bài này chỉ là lựa chọn minh hoạ của người soạn, <em>không phải chuẩn ngành</em>; bạn tự chọn biên đệm theo SLA và độ chia sẻ API key — VÀ bắt buộc cài thêm xử lý động khi gặp <code>429</code> ở mục 3 dưới đây.</p></div>

<h3>3. Phản ứng động với HTTP 429 + Retry-After: queue.rateLimit() và Worker.RateLimitError()</h3>
<p>Một <code>limiter</code> tĩnh mới chỉ là nửa câu chuyện. API bên thứ ba có thể siết hạn mức đột xuất lúc cao điểm, áp thêm giới hạn burst ẩn không ghi trên bảng giá, hoặc dùng chung một hạn mức tài khoản cho nhiều endpoint. Khi server đối tác trả về <code>HTTP 429 Too Many Requests</code> (bạn có thể xem bản đồ đầy đủ các mã HTTP trong <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-10-1-ma-trang-thai">Log từ A–Z Bài 10.1</a>), chuyện gì xảy ra nếu worker chỉ ném một <code>Error('HTTP 429')</code> bình thường?</p>

<p>Hai tai nạn xảy ra ngay lập tức:</p>
<ol>
  <li><strong>Đốt sạch hạn mức thử lại (<code>attemptsMade</code>):</strong> Một job email hoàn toàn lành mạnh có <code>attempts: 2</code> hoặc <code>3</code> bị đẩy thẳng vào đống <code>failed</code> (hàng đợi chết) chỉ vì nhà cung cấp email cần nghỉ thở 1 giây!</li>
  <li><strong>Worker anh em mù tịt và tạo bão 429:</strong> Đẩy RIÊNG một job sang lùi dần (backoff) không hề báo cho <code>worker-2</code>, <code>worker-3</code> hay 50 job đang xếp hàng biết mà dừng tay. Chúng tiếp tục đâm đầu gọi vào API đang trả 429 trong suốt thời gian cooldown, có thể khiến đối tác phạt khoá lâu hơn nữa (xem thêm hiện tượng bão thử lại ở <a href="/courses/api-design/learn?lessonSlug=api-5-2-retry">API Design Bài 5.2</a>).</li>
</ol>

<p>BullMQ 5 thiết kế riêng một cơ chế hai bước dành cho giới hạn tần suất động (dynamic rate limiting) khi gặp HTTP <code>429</code>:</p>
<ol>
  <li>Gọi <strong><code>await queue.rateLimit(waitMs)</code></strong>. Trong <code>node_modules/bullmq/dist/esm/classes/queue.js</code>, lệnh này chạy <code>SET &lt;prefix&gt;:&lt;queue&gt;:limiter 9007199254740991 PX &lt;waitMs&gt;</code> (chính là hằng số <code>Number.MAX_SAFE_INTEGER</code>!). Vì <code>9007199254740991 &gt;= maxJobs</code>, MỌI worker của hàng đợi đó đều thấy bộ đếm đã kịch trần suốt <code>waitMs</code> mili-giây. <em>(Lưu ý phiên bản: <code>worker.rateLimit(ms)</code> đã bị gắn <code>@deprecated</code> trong BullMQ 5 và sẽ bỏ ở v6 — hãy luôn dùng <code>queue.rateLimit(ms)</code>.)</em></li>
  <li>Ném <strong><code>Worker.RateLimitError()</code></strong> (trả về một lỗi <code>RateLimitError</code> có thông điệp <code>'bullmq:rateLimitExceeded'</code>). Bên trong <code>handleFailed()</code> của <code>worker.js</code>, BullMQ nhận ra lỗi đặc biệt này và chạy script <code>moveJobFromActiveToWait-9.lua</code>:
    <ul>
      <li>Thả khoá lock và đưa job từ <code>:active</code> về thẳng <strong>đầu hàng</strong> <code>:wait</code> bằng lệnh <code>RPUSH</code> (hoặc trả lại vào <code>:prioritized</code> nếu job có độ ưu tiên).</li>
      <li><strong>KHÔNG</strong> tăng <code>attemptsMade</code> và <strong>KHÔNG</strong> phát sự kiện <code>failed</code> — ngân sách thử lại của job còn nguyên vẹn!</li>
      <li>Trả về <code>PTTL :limiter</code> để worker đặt biến cục bộ <code>this.limitUntil</code> và ngủ êm tới khi hết cooldown.</li>
    </ul>
  </li>
</ol>

<p>Một chi tiết chuẩn HTTP theo RFC 9110 hay bị bỏ sót: header <code>Retry-After</code> có thể là <strong>số giây nguyên</strong> (vd <code>Retry-After: 2</code>) HOẶC một <strong>chuỗi ngày giờ HTTP-date</strong> (vd <code>Retry-After: Sun, 06 Dec 2026 11:00:05 GMT</code>). Hãy luôn parse cả hai dạng, cộng thêm một chút đệm/nhiễu ngẫu nhiên (jitter, vd 50–200 ms để tránh thức dậy sớm hơn 1 ms trước khi đồng hồ đối tác lật giây), và chặn trần tối đa (vd 60 giây) để một header lỗi kiểu <code>Retry-After: 86400</code> không làm đông cứng cả hàng đợi suốt một ngày!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Đối tác trả 429</span><span class="lz-t">Đọc <code>Retry-After</code></span><span class="lz-d">Đổi số giây hoặc HTTP-date sang mili-giây, cộng thêm đệm an toàn/jitter và kẹp trần tối đa (vd 60 giây).</span></div>
  <div class="lz-step"><span class="lz-k">2 · Phát lệnh dừng chung</span><span class="lz-t"><code>await queue.rateLimit(waitMs)</code></span><span class="lz-d">Ghi <code>9007199254740991</code> (<code>MAX_SAFE_INTEGER</code>) vào <code>:limiter</code> kèm <code>PX waitMs</code> để mọi worker dừng kéo việc.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Tua lại job</span><span class="lz-t"><code>throw Worker.RateLimitError()</code></span><span class="lz-d">Script Lua dùng <code>RPUSH</code> trả job về đầu hàng <code>:wait</code> mà không tăng <code>attemptsMade</code> hay kích hoạt <code>failed</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Chạy tiếp êm ru</span><span class="lz-t">Hết TTL → mọi worker thức dậy</span><span class="lz-d">Job vừa tạm dừng chạy trước tiên (<code>attemptsStarted</code> tăng 1 → 2, còn <code>attemptsMade</code> lúc xong vẫn chỉ là 1).</span></div>
</div>

<p>Hãy xem sự khác biệt rõ rệt trong <strong>Demo 2</strong> (<code>chay/job-5-2-rate-limit/02-dynamic-429-retry-after.mjs</code>). Script bật một máy chủ HTTP giả lập API gửi email bên thứ ba tại <code>127.0.0.1:18637</code>: nhận 3 thư đầu tiên, rồi bật cooldown 1000 ms trả <code>HTTP 429</code> kèm <code>Retry-After: 1</code>. Cả hai kịch bản đều chạy 2 worker với <code>attempts: 2</code> và <code>backoff: 100ms</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-2-rate-limit/02-dynamic-429-retry-after.mjs (trích đoạn chính)</span>
function parseRetryAfterMs(headerVal, fallbackMs = 1000, maxMs = 60000) {
  if (!headerVal) return fallbackMs;
  const trimmed = String(headerVal).trim();
  if (/^&#92;d+$/.test(trimmed)) {
    return Math.min(Math.max(Number(trimmed) * 1000, 100), maxMs);
  }
  const dateMs = Date.parse(trimmed);
  if (!Number.isNaN(dateMs)) {
    return Math.min(Math.max(dateMs - Date.now(), 100), maxMs);
  }
  return fallbackMs;
}

<span class="tok-comment">// Kịch bản B (ĐÚNG): dừng động cả hàng đợi và giữ nguyên lượt thử lại</span>
const makeOkProc = (tag) =&gt; async (job) =&gt; {
  const resp = await sendEmailHttp(job.data);
  if (resp.status === 429) {
    const waitMs = parseRetryAfterMs(resp.retryAfter, 1000) + 50; <span class="tok-comment">// thêm 50ms đệm an toàn</span>
    await qOk.rateLimit(waitMs);
    throw Worker.RateLimitError();
  }
  return { messageId: resp.body.messageId, worker: tag };
};</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — mốc mili-giây và worker nào dính 429 trước có thể lệch nhẹ giữa các lần chạy):</p>

<div class="out">=== KICH BAN A (SAI): nem Error thuong voi attempts=2, backoff=100ms ===
  API nhan: 200 OK = 3, 429 bi dap lien tiep = 6
  Trang thai queue: completed=3, failed=3 (dot het attempts va roi vao failed!)

=== KICH BAN B (DUNG): queue.rateLimit(waitMs) + Worker.RateLimitError() ===
  [worker-2] Nhan 429 (Retry-After: 1) o +10ms -&gt; dat cooldown 1050ms
  SOI REDIS labflow:lf-52-429-dynamic:limiter: GET="9007199254740991" (Number.MAX_SAFE_INTEGER), PTTL=1050ms
  API nhan: 200 OK = 6, 429 = 2 (khong dap bao 429 trong luc cooldown)
  Trang thai queue: completed=6, failed=0
    BK-OK-1: xong luc +7ms | attemptsMade=1 | attemptsStarted=1
    BK-OK-2: xong luc +7ms | attemptsMade=1 | attemptsStarted=1
    BK-OK-3: xong luc +9ms | attemptsMade=1 | attemptsStarted=1
    BK-OK-5: xong luc +1064ms | attemptsMade=1 | attemptsStarted=2
    BK-OK-4: xong luc +1064ms | attemptsMade=1 | attemptsStarted=2
    BK-OK-6: xong luc +1066ms | attemptsMade=1 | attemptsStarted=1</div>

<p>Soi kỹ hai dòng của <code>BK-OK-4</code> và <code>BK-OK-5</code>: vì sao Kịch bản B có <code>429 = 2</code> thay vì 1? Vì lúc <code>+10ms</code>, cả <code>worker-1</code> lẫn <code>worker-2</code> đã kịp gửi request HTTP <em>đang bay trên mạng</em> trước khi bên nào kịp nhận về 429 — ngay sau khoảnh khắc đó, KHÔNG CÓ MỘT request thừa nào chạm tới API trong suốt 1050 ms nghỉ! Và khi <code>BK-OK-4</code> cùng <code>BK-OK-5</code> chạy lại lúc <code>+1064ms</code> và thành công, hãy nhìn hai bộ đếm:</p>
<ul>
  <li><strong><code>attemptsStarted = 2</code>:</strong> BullMQ tăng trường <code>ats</code> mỗi lần job bước vào <code>:active</code>.</li>
  <li><strong><code>attemptsMade = 1</code>:</strong> Lượt bị <code>RateLimitError</code> KHÔNG hề đốt lượt thất bại nào — chỉ lượt hoàn tất cuối cùng được tính. So với Kịch bản A, nơi 3 trên 6 email hoàn toàn hợp lệ bị đá thẳng vào <code>failed</code>!</li>
</ul>

<h3>4. Cái bẫy ngầm trong BullMQ 5 — và đổi hạn mức lúc đang chạy không cần khởi động lại worker</h3>
<p>Khi đọc tệp <code>node_modules/bullmq/dist/esm/commands/includes/getRateLimitTTL.lua</code>, hãy nhìn thật kỹ dòng số 5:</p>
<pre><code class="language-text">if maxJobs and maxJobs &lt;= tonumber(rcall("GET", rateLimiterKey) or 0) then
  local pttl = rcall("PTTL", rateLimiterKey)
  ...
end</code></pre>

<p>Đọc lại điều kiện đó hai lần: <strong><code>if maxJobs and ...</code></strong>! Chuyện gì xảy ra nếu bạn dựng hai worker mà <em>không</em> truyền <code>limiter: { max, duration }</code> VÀ cũng <em>không</em> gọi <code>queue.setGlobalRateLimit(max, duration)</code>, vì nghĩ rằng <em>"mình chỉ cần chặn động khi nào dính 429 thôi, lúc đó gọi <code>queue.rateLimit(5000)</code> là xong"</em>?</p>

<p>Đây là lỗi ngầm cực khó phát hiện trên production: riêng worker vừa dính 429 thì tự ngủ được (vì <code>moveJobFromActiveToWait-9.lua</code> đọc thẳng <code>PTTL :limiter</code> trả về cho nó), <strong>nhưng mọi worker ANH EM khác trên cùng hàng đợi đều có <code>maxJobs = nil</code></strong>. Khi <code>wB</code> gọi <code>moveToActive</code>, hàm <code>getRateLimitTTL(nil, rateLimiterKey)</code> nhảy qua cả khối <code>if</code> và trả về <code>0</code> — làm ngơ hoàn toàn con số <code>9007199254740991</code> trong <code>:limiter</code> và hút sạch hàng đợi xuyên qua thời gian cooldown!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>queue.rateLimit(ms)</code> khi chưa cấu hình <code>limiter</code> tĩnh hay <code>queue.setGlobalRateLimit()</code> sẽ vô hiệu âm thầm trên các worker anh em.</strong> Vì script <code>getRateLimitTTL.lua</code> kiểm <code>if maxJobs and maxJobs &lt;= GET :limiter</code>, worker nào không có <code>maxJobs</code> sẽ không bao giờ nhìn vào khoá <code>:limiter</code> lúc lấy job mới. <strong>Cách tránh:</strong> LUÔN đặt <code>queue.setGlobalRateLimit(max, duration)</code> (khuyên dùng!) hoặc truyền <code>limiter: { max, duration }</code> trên mọi worker — kể cả khi bạn đặt trần rộng chỉ để kích hoạt cơ chế dừng động khi gặp <code>429</code>.</p></div>

<p>Hay hơn nữa: vì sao nên ưu tiên <strong><code>queue.setGlobalRateLimit(max, duration)</code></strong> thay vì viết cứng <code>limiter</code> trong mã worker? Nhìn vào <code>fetchNextJob.lua</code> của BullMQ 5.81.6:</p>
<ul>
  <li><code>queue.setGlobalRateLimit(max, duration)</code> lưu hai trường <code>max</code> và <code>duration</code> trực tiếp vào <code>HASH &lt;prefix&gt;:&lt;queue&gt;:meta</code> trong Redis.</li>
  <li>Nếu worker bỏ trống <code>opts.limiter</code>, mọi worker sẽ đọc <code>max</code> và <code>duration</code> trực tiếp từ Redis ở mỗi lượt bốc việc — nghĩa là hôm nay bạn nâng gói Resend/SendGrid từ 10 thư/giây lên 50 thư/giây (hoặc cần bóp nhỏ xuống khi đối tác chập chờn), bạn chỉ cần gọi <code>queue.setGlobalRateLimit(50, 1000)</code> từ một lệnh admin/CLI là <strong>mọi worker đổi tốc độ ngay lập tức mà không cần deploy hay khởi động lại container!</strong></li>
  <li><strong>Chú ý quy tắc ưu tiên (precedence) khá phản trực giác</strong> đã kiểm chứng trong <code>fetchNextJob.lua</code> (dòng 44 và 57): <code>rateLimitMax</code> trong <code>HASH :meta</code> thắng ở trường <code>max</code>, nhưng <code>opts.limiter.duration</code> trên worker lại thắng ở trường <code>duration</code>! Bảng 2×2 dưới đây chốt đủ bốn tổ hợp (bạn có thể tự kiểm ô góc dưới phải ở Thực hành bài 3):</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Redis <code>setGlobalRateLimit</code> (<code>HASH :meta</code>)</th>
      <th>Worker KHÔNG đặt <code>opts.limiter</code></th>
      <th>Worker CÓ đặt <code>opts.limiter: { max: W_max, duration: W_dur }</code></th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Không đặt</strong></td>
      <td><strong>Không có limiter</strong> (<code>maxJobs = nil</code>). ⚠️ <strong>Bẫy:</strong> worker anh em bỏ qua <code>queue.rateLimit()</code>!</td>
      <td>Hiệu lực: <code>max = W_max</code>, <code>duration = W_dur</code>. Dừng động <code>queue.rateLimit()</code> chạy được, nhưng đổi hạn mức phải restart worker.</td>
    </tr>
    <tr>
      <td><strong>Có đặt: <code>(G_max, G_dur)</code></strong></td>
      <td>Hiệu lực: <code>max = G_max</code>, <code>duration = G_dur</code>. ✅ <strong>Khuyên dùng</strong> — một nguồn chân lý duy nhất, đổi nóng không cần restart (xem bằng <code>getGlobalRateLimit()</code>, gỡ bằng <code>removeGlobalRateLimit()</code>).</td>
      <td>⚠️ <strong>Ghi đè nửa nạc nửa mỡ!</strong> Hiệu lực: <code>max = G_max</code> (từ Redis) + <code>duration = W_dur</code> (từ worker). Ví dụ: <code>setGlobalRateLimit(6, 400)</code> + <code>opts.limiter: { max: 2, duration: 1000 }</code> → <strong>6 job / 1000 ms</strong>!</td>
    </tr>
  </tbody>
</table>

<p>Hãy chứng minh cả cái bẫy thiếu limiter lẫn việc đổi hạn mức nóng không cần restart trong <strong>Demo 3</strong> (<code>chay/job-5-2-rate-limit/03-pitfall-no-limiter-and-global-update.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-2-rate-limit/03-pitfall-no-limiter-and-global-update.mjs (trích đoạn chính)</span>
<span class="tok-comment">// Phần B: cấu hình hạn mức tập trung trong Redis HASH :meta — worker không đặt opts.limiter</span>
await qRt.setGlobalRateLimit(2, 400);
const wRt = new Worker(Q_RT, async (job) =&gt; {
  <span class="tok-comment">// Nâng gói dịch vụ ngay giữa lúc chạy — KHÔNG khởi động lại worker!</span>
  if (count === 2 &amp;&amp; !upgraded) {
    upgraded = true;
    await qRt.setGlobalRateLimit(6, 400);
  }
  return { ok: true };
}, { connection, prefix: PREFIX, concurrency: 6 });

<span class="tok-comment">// Gỡ khoá cooldown khẩn cấp: xoá khoá Redis ngay (getRateLimitTtl() tụt về 0; worker đang ngủ nhận ra sau tối đa maximumRateLimitDelay)</span>
await qRt.rateLimit(5000);
const removed = await qRt.removeRateLimitKey(); <span class="tok-comment">// trả về 1, getRateLimitTtl() tụt ngay về 0</span></code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">=== PHAN A1 (BAY): KHONG co opts.limiter &amp; KHONG co setGlobalRateLimit ===
  Khi bat wB, PTTL cua :limiter van con 549ms:
  [wA] job#1 gap 429 tai +0ms -&gt; goi queue.rateLimit(600) &amp; throw RateLimitError
  [wB] job#1 chay luc +54ms
  [wB] job#2 chay luc +55ms
  [wB] job#3 chay luc +55ms
  [wB] job#4 chay luc +55ms
  -&gt; Nhan xet: wB hut sach 4 job ngay khi PTTL con ~550ms vi maxJobs=nil trong getRateLimitTTL.lua!

=== PHAN A2 (SUA): Bat setGlobalRateLimit(20, 1000) trong Redis ===
  Khi bat wB, PTTL cua :limiter van con 549ms:
  [wA] job#1 gap 429 tai +0ms -&gt; goi queue.rateLimit(600) &amp; throw RateLimitError
  [wA] job#1 chay thanh cong luc +603ms
  [wB] job#2 chay luc +603ms
  [wA] job#3 chay thanh cong luc +603ms
  [wB] job#4 chay luc +603ms
  -&gt; Nhan xet: Ca wA lan wB deu doi het ~600ms cooldown roi moi xu ly tiep!

=== PHAN B: Doi han muc runtime bang setGlobalRateLimit (KHONG restart worker) ===
  HASH labflow:lf-52-global-rt:meta = {"opts.maxLenEvents":"10000","version":"bullmq:5.81.6","max":"2","duration":"400"}
  queue.getGlobalRateLimit() = {"max":2,"duration":400}
  [+0ms] Nang cap goi dich vu -&gt; setGlobalRateLimit(6, 400) =&gt; {"max":6,"duration":400}
  So job chay trong cua so #1 (0..399ms, han muc 2): 2 job
  So job chay trong cua so #2 (400..799ms, han muc moi 6): 6 job
  Dat rateLimit(5000) -&gt; getRateLimitTtl()=5000ms -&gt; removeRateLimitKey()=1 -&gt; getRateLimitTtl()=0ms</div>

<p>So sánh Phần A1 với Phần A2 là bạn thấy ngay sức mạnh của việc đọc thẳng script Lua thay vì đoán mò: ở A1, khoá <code>:limiter</code> rõ ràng vẫn còn <code>PTTL = 549 ms</code>, thế mà <code>wB</code> hút sạch cả 4 job ngay ở <code>+54ms..+55ms</code>! Chỉ cần thêm một dòng <code>await q.setGlobalRateLimit(20, 1000)</code> ở A2, cả <code>wA</code> lẫn <code>wB</code> đều ngoan ngoãn chờ hết <code>+603ms</code> mới chạm vào job. Còn ở Phần B, cửa sổ #1 chạy 2 job và sang cửa sổ #2 tự động vọt lên 6 job ngay sau lệnh <code>setGlobalRateLimit(6, 400)</code> — không tắt worker, không deploy lại.</p>

<p><strong>Quy tắc về những gì bị tính vào limiter:</strong> vì <code>prepareJobForProcessing.lua</code> chạy <code>INCR :limiter</code> mỗi khi <em>bất kỳ</em> job nào bước vào <code>:active</code>, hạn mức tần suất của bạn tính TẤT CẢ các lượt sau: (1) job chạy lần đầu bình thường, (2) <strong>job retry/backoff</strong> quay lại từ <code>:delayed</code>, (3) <strong>job bị stalled</strong> được thu hồi quay lại <code>:wait</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>), (4) job bị đẩy lại do <code>Worker.RateLimitError()</code>, và (5) <strong>job thất bại ngay tức thì</strong> (vd lỗi kiểm tra đầu vào hay HTTP 400 sau 2 ms). Hãy tính đến điều này khi ước lượng lưu lượng đỉnh: một đợt job lỗi hay retry dồn dập vẫn tiêu tốn suất limiter!</p>

<div class="callout warn"><p><strong><code>limiter</code> ≠ <code>concurrency</code> (và ≠ <code>setGlobalConcurrency</code>):</strong></p>
<ul>
  <li><strong>Concurrency</strong> (<code>concurrency</code> trên từng <code>Worker</code>, hoặc <code>queue.setGlobalConcurrency(N)</code> lưu trong <code>HASH :meta</code> cho toàn hàng đợi) giới hạn <em>số job chạy đồng thời tại cùng một thời điểm</em> (số kết nối đang mở, RAM, CPU).</li>
  <li><strong>Limiter</strong> (<code>opts.limiter</code> hoặc <code>queue.setGlobalRateLimit(max, duration)</code>) giới hạn <em>số lượt bắt đầu chạy theo đơn vị thời gian</em> (tốc độ gọi ra).</li>
</ul>
<p><strong>Ví dụ kiểm nhanh:</strong> giả sử một API bên thứ ba phản hồi chậm <strong>300 ms</strong> mỗi lượt và worker của bạn đặt <code>concurrency: 4</code>. Dù <code>concurrency</code> chỉ là 4, bốn luồng chạy liên tục vẫn phát ra 4 × (1000 / 300) ≈ <strong>13,3 request/giây</strong> — đã vượt trần 10 req/giây của đối tác! Còn nếu API từ chối ngay trong 5 ms, <code>concurrency: 4</code> có thể bắn hàng trăm request mỗi giây. Dùng <code>concurrency</code> / <code>setGlobalConcurrency</code> để khống chế số kết nối song song, và LUÔN kết hợp thêm <code>limiter</code> để khống chế tốc độ theo thời gian.</p></div>

<h3>5. Gửi email theo hạn mức cho LabFlow Notify: kết hợp limiter cửa sổ ngắn + 429 + hạn mức ngày + idempotency</h3>
<p>Các dịch vụ gửi email thực tế (Amazon SES, Resend, Postmark, SendGrid) hiếm khi chỉ đặt MỘT giới hạn. Hầu như dịch vụ nào cũng chồng <strong>hai tầng hạn mức lên nhau</strong> — giới hạn tốc độ nhanh theo giây (vd 2–14 email/giây) VÀ hạn mức cứng theo ngày/tháng (vd 100 thư/ngày ở gói miễn phí hoặc 200 thư/ngày ở chế độ sandbox của SES). Hơn nữa, không phải lỗi HTTP nào từ API gửi email cũng được phép xử lý giống nhau!</p>

<table>
  <thead>
    <tr>
      <th>Phản hồi / tình trạng từ đối tác</th>
      <th>Ý nghĩa thực tế</th>
      <th>Hành động đúng trong BullMQ 5</th>
      <th>Có dừng cả hàng đợi không?</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>200 / 202 OK</code></td>
      <td>Đối tác đã nhận gửi email</td>
      <td>Ghi <code>idempotency_key</code> + <code>messageId</code> vào sổ cái ngay sau khi nhận phản hồi (kèm gửi header <code>Idempotency-Key</code> cho đối tác)</td>
      <td>Không</td>
    </tr>
    <tr>
      <td><code>400 / 422 Bad Request</code></td>
      <td>Địa chỉ email sai định dạng hoặc thiếu trường mẫu (lỗi vĩnh viễn của riêng job này)</td>
      <td><code>throw new UnrecoverableError(...)</code> → đưa thẳng sang <code>failed</code></td>
      <td><strong>KHÔNG!</strong> Không phạt các sinh viên khác vì một địa chỉ gõ nhầm</td>
    </tr>
    <tr>
      <td><code>401 / 403 Unauthorized</code></td>
      <td>API key bị thu hồi, hết hạn hoặc chưa xác minh tên miền gửi (hỏng cho mọi job)</td>
      <td>Báo trực vận hành, tạm dừng queue hoặc bật cầu dao chuyển sang đối tác dự phòng</td>
      <td>Có (hoặc chuyển sang cổng dự phòng)</td>
    </tr>
    <tr>
      <td><code>429 Too Many Requests</code></td>
      <td>Đụng trần burst hoặc giới hạn theo giây</td>
      <td><code>await queue.rateLimit(waitMs)</code> + <code>throw Worker.RateLimitError()</code> (kèm trần <code>attemptsStarted</code>)</td>
      <td><strong>CÓ</strong> — nghỉ đồng bộ trên mọi worker</td>
    </tr>
    <tr>
      <td><code>500 / 502 / 503 / timeout / lỗi DNS (ENOTFOUND)</code></td>
      <td>Lỗi tạm thời phía nhà cung cấp hoặc lỗi mạng / phân giải DNS</td>
      <td>Ném <code>Error</code> thường → lùi dần hàm mũ + jitter cho từng job (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>)</td>
      <td>Tuỳ chọn (cầu dao nếu kéo dài)</td>
    </tr>
    <tr>
      <td><strong>Hết hạn mức ngày (daily quota)</strong></td>
      <td>Đã dùng 100% số thư cho phép hôm nay</td>
      <td><code>await job.moveToDelayed(nextWindowTs, token)</code> + <code>throw new DelayedError()</code></td>
      <td>Dời việc không gấp sang mai; giữ suất dự trữ hoặc cổng phụ cho OTP</td>
    </tr>
  </tbody>
</table>

<p>Nhìn cách bốn lớp bảo vệ ghép lại thành một pipeline hoàn chỉnh cho <strong>LabFlow Notify</strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Sổ cái chống trùng + header <code>Idempotency-Key</code> (giảm gửi trùng)</div><div class="lz-nsub">Tra bảng <code>email_deliveries</code> theo <code>idempotency_key</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>) để <strong>giảm trùng</strong> khi job chạy lại. Vì cơ chế giao nhận của BullMQ là <strong>ít nhất một lần (at-least-once)</strong> và luồng <code>SELECT → fetch() → INSERT</code> (kiểm–rồi–gửi–rồi–ghi) KHÔNG nguyên tử, nếu worker chết hoặc rớt mạng <em>sau khi</em> đối tác đã nhận email nhưng <em>trước khi</em> <code>stmtRecordSent.run()</code> ghi xong, lần chạy lại vẫn gọi gửi lần hai. Vì vậy hãy gửi kèm header <code>Idempotency-Key</code> cho đối tác (nếu đối tác hỗ trợ — như mẫu TS ở mục 7), ghi vào sổ cái càng sát lúc nhận phản hồi càng tốt, và hiểu rõ cửa sổ rủi ro trùng còn lại với đối tác không hỗ trợ khoá idempotency.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Lá chắn hạn mức ngày + <code>moveToDelayed()</code></div><div class="lz-nsub">Trước khi bấm <code>fetch()</code>, kiểm hoặc đặt chỗ suất gửi hôm nay. Nếu chạm trần, dời các thư tổng hợp không gấp sang cửa sổ ngày mai bằng <code>job.moveToDelayed(nextWindowTs, token)</code> + <code>DelayedError</code> — không tốn cuộc gọi HTTP vô ích và không tạo job lỗi giả. <em>(Demo 4 kiểm đọc–rồi–tăng đơn giản nên chỉ đúng với <code>concurrency: 1</code>; xem hộp lưu ý nguyên tử cho production nhiều worker ngay bên dưới!)</em></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Global limiter cửa sổ ngắn + nghỉ động khi gặp 429</div><div class="lz-nsub"><code>queue.setGlobalRateLimit(max, duration)</code> điều nhịp đều đặn; nếu cơn dồn dập vẫn dính <code>429</code>, cặp <code>queue.rateLimit(waitMs)</code> + <code>Worker.RateLimitError()</code> dừng đồng bộ mọi worker.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chốt chống vòng lặp vô hạn (<code>attemptsStarted</code>) + cắt nhanh <code>UnrecoverableError</code></div><div class="lz-nsub">Chặn trần số lượt bị đẩy lại do 429 bằng <code>job.attemptsStarted</code> để đối tác hỏng lâu không làm job xoay vô hạn; loại ngay HTTP 400 bằng <code>UnrecoverableError</code>.</div></div></div>
</div>

<p>Hãy chạy thử trọn bộ bốn lớp trong <strong>Demo 4</strong> (<code>chay/job-5-2-rate-limit/04-email-quota-end-to-end.mjs</code>). Demo dùng một máy chủ mock Email API cục bộ (<code>127.0.0.1:18640</code>) + <code>node:sqlite</code> (<code>DatabaseSync</code> — có sẵn không cần cờ từ Node 22.13 / 23.4; bản Node 22 cũ hơn thêm cờ <code>--experimental-sqlite</code>) với hạn mức ngày <code>DAILY_QUOTA = 4</code> và 7 job email của LabFlow (gồm 1 địa chỉ email hỏng, 1 cú burst <code>429</code>, và 2 thư tổng hợp vượt quá hạn mức ngày):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-2-rate-limit/04-email-quota-end-to-end.mjs (trích hàm xử lý worker)</span>
worker = new Worker(
  QUEUE_NAME,
  async (job, token) =&gt; {
    const { bookingId, to, idempotencyKey } = job.data;

    <span class="tok-comment">// Lớp 1: Kiểm sổ cái chống trùng (giảm gửi trùng; kết hợp gửi header Idempotency-Key cho đối tác)</span>
    const existing = stmtCheckSent.get(idempotencyKey);
    if (existing) return { skipped: true, messageId: existing.provider_msg_id };

    <span class="tok-comment">// Lớp 2: Kiểm hạn mức ngày (demo chỉ đúng với concurrency: 1 trên 1 worker;</span>
    <span class="tok-comment">// production nhiều worker phải đặt chỗ nguyên tử bằng Redis INCR hoặc SQL UPDATE ... WHERE sent_count &lt; quota)</span>
    const { sent_count } = stmtGetQuota.get(DAY_KEY);
    if (sent_count &gt;= DAILY_QUOTA) {
      await job.moveToDelayed(Date.now() + 60_000, token);
      throw new DelayedError();
    }

    const res = await fetch(&#96;http://127.0.0.1:&#36;{API_PORT}/v1/send&#96;, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Idempotency-Key': idempotencyKey,
      },
      body: JSON.stringify({ to, bookingId }),
    });

    <span class="tok-comment">// Lỗi địa chỉ vĩnh viễn -&gt; cho hỏng RIÊNG job này, không dừng hàng đợi</span>
    if (res.status === 400) throw new UnrecoverableError(&#96;Invalid recipient: &#36;{to}&#96;);

    <span class="tok-comment">// Phản ứng động với 429, có chốt attemptsStarted chống vòng lặp vô hạn</span>
    if (res.status === 429) {
      if (job.attemptsStarted &gt;= MAX_RATE_LIMIT_STARTS) {
        await job.moveToDelayed(Date.now() + 60_000, token);
        throw new DelayedError();
      }
      const waitMs = parseRetryAfterMs(res.headers.get('retry-after'), 1000) + 50;
      await queue.rateLimit(waitMs);
      throw Worker.RateLimitError();
    }

    const body = await res.json();
    stmtRecordSent.run(idempotencyKey, bookingId, to, body.messageId);
    stmtIncQuota.run(DAY_KEY);
    return body;
  },
  { connection, prefix: PREFIX, concurrency: 1 },
);</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">Da nap 7 job email (global limit 3/400ms, han muc ngay=4)
  [+17ms] BK-5201: GUI THANH CONG -&gt; mail_1 (starts=1)
  [+21ms] BK-5202: HTTP 400 (email-hong-khong-co-a-cong) -&gt; UnrecoverableError (KHONG dung hang doi)
  [+24ms] BK-5203: GUI THANH CONG -&gt; mail_2 (starts=1)
  [+410ms] BK-5204: HTTP 429 (Retry-After: 1) -&gt; queue.rateLimit(1050ms) &amp; throw RateLimitError
  [+1465ms] BK-5204: GUI THANH CONG -&gt; mail_3 (starts=2)
  [+1467ms] BK-5205: GUI THANH CONG -&gt; mail_4 (starts=1)
  [+1468ms] BK-5206: HET HAN MUC NGAY (4/4) -&gt; moveToDelayed(+60s)
  [+1863ms] BK-5207: HET HAN MUC NGAY (4/4) -&gt; moveToDelayed(+60s)

=== TONG KET PIPELINE GUI EMAIL THEO HAN MUC ===
  Trang thai queue: {"completed":4,"failed":1,"delayed":2,"waiting":0,"paused":0}
  Thong ke API ngoai: {"ok":4,"bad400":1,"limited429":1}
  Han muc ngay da dung: 4/4 (0 cuoc goi thua sau khi cham tran!)
  So cai email_deliveries (SQLite):
    BK-5201 | an@fpt.edu.vn | mail_1
    BK-5203 | binh@fpt.edu.vn | mail_2
    BK-5204 | cuong@fpt.edu.vn | mail_3
    BK-5205 | dung@fpt.edu.vn | mail_4</div>

<p>Lần theo từng mốc thời gian trong output trên, bạn nhìn thấy luôn hai bài học đắt giá:</p>
<ul>
  <li>Nhìn chuỗi <code>+17ms, +21ms, +24ms</code> rồi nhảy sang <code>+410ms</code>: dù <code>BK-5202</code> hỏng ngay vì HTTP 400, BullMQ vẫn tính cả ba lượt bắt đầu (<code>BK-5201</code>, <code>BK-5202</code>, <code>BK-5203</code>) vào cửa sổ <code>3/400ms</code> vì lệnh <code>INCR :limiter</code> chạy trước hàm xử lý. Tuy vậy <code>BK-5202</code> không hề làm dừng hàng đợi — <code>BK-5203</code> gửi thành công ngay sau đó 3 ms.</li>
  <li>Ở <code>+410ms</code>, <code>BK-5204</code> chạm <code>429</code>, nghỉ đúng 1050 ms rồi gửi xong lúc <code>+1465ms</code> (<code>starts=2</code>); <code>BK-5205</code> dùng nốt suất thứ 4 trong ngày; và cả <code>BK-5206</code> lẫn <code>BK-5207</code> đều tự chuyển êm sang <code>delayed</code> với <strong>0 cuộc gọi thừa ra API bên thứ ba</strong> (<code>ok:4, bad400:1, limited429:1</code>).</li>
</ul>

<div class="callout warn"><p><strong>Lưu ý tính nguyên tử trên production (hạn mức ngày):</strong> Demo 4 kiểm <code>sent_count &gt;= DAILY_QUOTA</code> trước, gọi <code>fetch()</code>, rồi mới tăng <code>sent_count</code> sau — luồng kiểm–rồi–gửi–rồi–tăng đó <strong>chỉ đúng trong demo với <code>concurrency: 1</code> trên một worker duy nhất</strong>. Trên production chạy <code>concurrency: 4</code> với nhiều container, nhiều worker sẽ cùng đọc ra <code>sent_count = 3</code>, cùng vượt qua kiểm tra và gửi lố hạn mức ngày! Cách làm đúng là <strong>đặt chỗ trước một cách nguyên tử TRƯỚC khi gọi đối tác</strong> — bằng <code>INCR</code> / script Lua nguyên tử trong Redis (xem <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js Bài 12.4</a>) hoặc câu lệnh SQL có điều kiện <code>UPDATE daily_quota SET sent_count = sent_count + 1 WHERE day_key = ? AND sent_count &lt; ?</code> (chỉ gửi tiếp khi số dòng cập nhật bằng 1) — và <strong>trả lại (hoàn) suất</strong> nếu gửi lỗi trước khi đối tác tiếp nhận (vd HTTP 400, 429 hoặc lỗi kết nối trước khi gửi).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ném <code>Worker.RateLimitError()</code> khi gói cước tháng đã cạn sạch tạo ra vòng lặp xoay vô hạn.</strong> Vì <code>Worker.RateLimitError()</code> không bao giờ tăng <code>attemptsMade</code>, nếu gói cước tháng của bạn về 0 và đối tác trả <code>429</code> liên tục suốt 20 ngày tới, cùng một job sẽ xoay mãi <code>active → wait → active</code> mà bảng giám sát job chết (<code>failed</code>) vẫn hiện số 0 tròn trĩnh! <strong>Cách tránh:</strong> kiểm <code>job.attemptsStarted</code> (như hằng số <code>MAX_RATE_LIMIT_STARTS</code> ở Demo 4) — sau N lần dính 429 liên tiếp thì dời job sang <code>moveToDelayed()</code> + <code>DelayedError</code> hoặc bắn cảnh báo để kỹ sư kiểm tra tài khoản đối tác.</p></div>

<h3>6. Tình huống "nếu… thì sao", bài học thật từ cuongthai.com và góc kẻ xấu</h3>

<h4>Bốn câu hỏi "nếu… thì sao" để rà lại thiết kế</h4>
<ul>
  <li><strong>Nếu bạn bỏ chung email OTP / đặt lại mật khẩu khẩn cấp với 5.000 email bản tin cuối kỳ vào CÙNG một hàng đợi có limiter thì sao?</strong> Dù bạn có đặt <code>priority</code> (độ ưu tiên), chỉ cần chiến dịch bản tin chạm <code>429</code> một lần là <code>queue.rateLimit(60000)</code> đóng băng luôn mã OTP của mọi sinh viên suốt cả phút! <strong>Cách giải:</strong> tách riêng hàng đợi theo mức khẩn — <code>email-transactional</code> (giữ phần đệm hạn mức ngày riêng, thậm chí cổng gửi riêng nếu tối quan trọng) tách khỏi <code>email-bulk</code> (limiter theo giây thấp hơn, và khi tổng số thư ngày chạm ngưỡng mềm thì <code>email-bulk</code> dời các bản tin còn lại sang ngày mai bằng <code>moveToDelayed()</code> + <code>DelayedError</code> như thiết kế ở mục 8). <strong>Điểm mấu chốt khi đếm:</strong> hạn mức ngày là của cả tài khoản đối tác nên bộ đếm ngày phải <strong>dùng chung nguyên tử giữa hai hàng đợi</strong> (một khoá Redis hoặc một dòng SQL chung), còn limiter theo giây của BullMQ thì tách riêng. Ta sẽ đi sâu vào công bằng giữa người dùng ở <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a> và chia lô ở <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Bài 5.4</a>.</li>
  <li><strong>Nếu bạn cần giới hạn tần suất theo từng khách hàng hoặc từng API key riêng (ví dụ mỗi khoa của trường gắn một URL webhook riêng) thì sao?</strong> Sự thật đã kiểm trực tiếp trong <code>node_modules/bullmq</code> bản 5.81.6: ở bản mã nguồn mở (OSS), <code>RateLimiterOptions</code> chỉ có <code>{ max, duration }</code> áp cho <em>toàn hàng đợi</em> — không có tuỳ chọn <code>groupKey</code> (giới hạn theo nhóm là tính năng của bản thương mại BullMQ Pro). Với BullMQ mã nguồn mở, bạn chọn một trong hai cách: (a) tách mỗi đối tác bên ngoài một hàng đợi riêng khi số lượng nhỏ và cố định (Resend, SES, Stripe, Zalo), hoặc (b) tự đếm bộ đếm theo từng tenant bằng Redis nguyên tử (như mẫu trong <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js Bài 12.4</a>) rồi gọi <code>job.moveToDelayed(resetTs, token)</code> + <code>DelayedError</code> khi riêng tenant đó vượt phần mình.</li>
  <li><strong>Nếu đối tác trả <code>429</code> mà KHÔNG gửi kèm header <code>Retry-After</code> thì sao?</strong> Rất nhiều API bỏ trống <code>Retry-After</code> hoặc dùng header riêng kiểu <code>X-RateLimit-Reset</code> (mốc thời gian Unix). Tuyệt đối không đặt mặc định <code>0 ms</code>! Hãy dùng thời gian nghỉ dự phòng an toàn (vd 1–5 giây kèm jitter ngẫu nhiên) và gom logic đọc header đặc thù vào đúng một hàm adapter.</li>
  <li><strong>Nếu một job gửi email bị treo socket 45 giây rồi mới timeout thì sao?</strong> Nhớ lại <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Bài 2.4</a>: BullMQ không có tuỳ chọn timeout cho job. Hãy luôn ghép <code>limiter</code> với <code>AbortSignal.timeout(10_000)</code> trong mọi lệnh <code>fetch()</code> gọi ra ngoài để một kết nối TCP treo không chiếm chết suất <code>concurrency</code>.</li>
</ul>

<div class="note-ct">
  <p><strong>Thực tế vận hành trên <code>cuongthai.com</code> (hai bài học thật):</strong></p>
  <ol>
    <li><strong>Chốt trần ngân sách hai mức + cầu dao ngắt mạch (circuit breaker) ở cổng LLM:</strong> Mọi lời gọi AI trên <code>cuongthai.com</code> đi qua một cổng chung có trần token theo người/ngày VÀ <strong>trần tiền theo ngày hai mức</strong> — chạm <em>mức mềm</em> thì cắt toàn bộ việc AI chạy nền (như bản tin tự sinh mỗi sáng — vốn cũng mặc định TẮT trừ khi bật tường minh), còn chạm <em>mức cứng</em> mới cắt tất cả. Khi gặp lỗi xác thực <code>401/403</code>, "cầu dao" cho cổng đó nghỉ 10 phút, cứ 30 giây gửi một yêu cầu dò, đồng thời tự chuyển sang Cổng 2 → Cổng 3 ngay trong cùng lượt để người dùng không thấy lỗi. Đúng khuôn trần mềm / trần cứng đó áp thẳng sang hạn mức email theo ngày!</li>
    <li><strong>Sự cố email môi trường dev/test ngày 10/10/2026:</strong> Khi chạy test/dev ở máy cá nhân mà vẫn cắm khoá thật, một lượt chạy tự động đã gửi email báo cáo THẬT ra ngoài và gây hàng chục thư bị trả về (bounce) tới các địa chỉ giả (đồng thời để lại 98 tệp rác test trên bucket R2 production). <strong>Bài học:</strong> tuyệt đối không dùng chung khoá gửi email và hạn mức production cho môi trường dev/test — tự động bật "hộp cát" (Mailpit cục bộ hoặc ghi ra console/tệp) mỗi khi <code>NODE_ENV !== 'production'</code>, vì thư bounce vào địa chỉ giả phá hỏng uy tín người gửi (sender reputation) còn nặng hơn cả mã <code>429</code>! (Để tìm hiểu sâu về SPF/DKIM/DMARC và uy tín gửi thư sau này, xem khoá <a href="/courses/email-infrastructure">Email Infrastructure &amp; Deliverability</a>.)</li>
  </ol>
</div>

<p><em>Lưu ý phạm vi dẫn chứng:</em> chưa có sự cố công khai kiểm được riêng về bão HTTP <code>429</code> chiều gọi đi hay khoá tài khoản gửi email trong bài này; toàn bộ bài học vận hành ở đây đều dựa trên thực tế triển khai của <code>cuongthai.com</code> và hành vi đã kiểm chứng trực tiếp trên BullMQ 5.81.6.</p>

<h4>🕵️ Góc kẻ xấu: Tấn công cạn kiệt hạn mức (Quota Exhaustion) &amp; dội bom email</h4>
<p>Kẻ xấu lợi dụng hàng đợi email có rate limit bằng cách nào? Họ chẳng cần đột nhập Redis — họ chỉ cần tìm một endpoint công khai có đẩy job email (<em>"Quên mật khẩu"</em>, <em>"Gửi lại email xác thực"</em>, <em>"Liên hệ hỗ trợ"</em>) rồi dùng script hoặc mạng IP xoay vòng bắn hàng nghìn yêu cầu. Vì route Express của bạn trả <code>202 Accepted</code> rất nhanh, nhìn bề ngoài API không hề sập — nhưng phía sau, hàng đợi email của bạn bị nhét đầy hàng nghìn job rác:</p>
<ul>
  <li>OTP và email xác nhận đặt phòng LabFlow của sinh viên thật bị kẹt sau bức tường thư rác.</li>
  <li>Hạn mức gửi email theo ngày của nhà cung cấp chạm 100% chỉ sau vài phút, khiến toàn bộ email thật trong ngày tê liệt (<strong>từ chối dịch vụ bằng cạn kiệt hạn mức</strong>).</li>
  <li>Gửi hàng nghìn thư tới địa chỉ giả hoặc người không yêu cầu làm tỉ lệ bounce/báo spam vọt lên, dẫn tới bị nhà cung cấp khoá tài khoản gửi thư.</li>
</ul>
<p><strong>Phòng thủ bốn lớp:</strong> (1) Chặn tần suất chiều đi vào theo IP, theo tài khoản VÀ theo địa chỉ email đích ngay ở cửa API (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design Bài 5.3</a>, <a href="/courses/authentication/learn?lessonSlug=auth-11-3-gioi-han-tan-suat">Authentication Bài 11.3</a>); (2) chống trùng ngay lúc nạp bằng <code>jobId</code> xác định hoặc <code>deduplication: { id, ttl }</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>) để bấm "Gửi lại" 30 lần vẫn chỉ sinh 1 job mỗi phút; (3) tách hàng đợi OTP giao dịch khỏi hàng đợi gửi hàng loạt với hai mức trần ngày riêng biệt; và (4) đặt cảnh báo ngay khi độ dài hàng đợi hoặc tốc độ đốt hạn mức ngày tăng bất thường (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>).</p>

<h3>7. 🏢 Ở công ty làm thế nào</h3>
<p>Ở các công ty sản phẩm lẫn đội dự án outsourcing (như các team backend Node.js tại FPT Software khi tích hợp SendGrid, AWS SES, Zalo OA hay API ngân hàng), hàng đợi giới hạn tần suất thường đi theo năm quy ước rõ ràng:</p>
<ul>
  <li><strong>Mỗi đối tác bên ngoài + mức khẩn một hàng đợi riêng:</strong> Đặt tên rõ ràng — <code>email-tx-resend</code>, <code>email-bulk-ses</code>, <code>zalo-oa-notify</code>, <code>stripe-sync</code>. Không bao giờ nhét hai API không liên quan vào chung một hàng đợi có limiter, kẻo một mã <code>429</code> từ Zalo làm đóng băng cả email xác nhận đơn hàng.</li>
  <li><strong>Chừa khoảng đệm + điều khiển tập trung từ Redis:</strong> Bỏ <code>opts.limiter</code> viết cứng trong worker và cấu hình <code>queue.setGlobalRateLimit(max, duration)</code> có khoảng đệm dưới trần tài liệu đối tác (ví dụ mức <code>8/10</code> trong bài này là lựa chọn minh hoạ của người soạn, không phải chuẩn ngành — bạn tự chọn theo SLA và độ chia sẻ API key). Dựng một lệnh CLI/admin nội bộ để hạ hạn mức khi đối tác chập chờn hoặc nâng lên khi đổi gói cước mà không phải deploy lại container.</li>
  <li><strong>Tự ước lượng sức xả (back-of-the-envelope) trước khi chốt số:</strong> Luôn kiểm xem limiter có kịp xả cơn cao điểm không. <em>Giả định:</em> LabFlow Notify cần gửi 3.600 email nhắc lịch lúc 08:00 sáng, và bạn đặt <code>setGlobalRateLimit(8, 1000)</code> (8 thư/giây). Thời gian xả hết = <code>3.600 / 8 = 450 giây</code> (~7,5 phút). Nếu yêu cầu nghiệp vụ (SLA) đòi hỏi mọi thư nhắc phải đi trong vòng 5 phút (300 giây), bạn cần ít nhất <code>3.600 / 300 = 12 thư/giây</code> (tức gói dịch vụ ≥ 15 thư/giây để chừa khoảng đệm) — hãy tự thay bằng số đỉnh của chính dự án bạn!</li>
  <li><strong>Runbook khi cảnh báo 429 kéo dài:</strong> (1) Kiểm <code>await queue.getRateLimitTtl()</code> và <code>PTTL &lt;prefix&gt;:&lt;queue&gt;:limiter</code> trong Redis; (2) kiểm xem <code>attemptsStarted</code> trên job đầu hàng có đang leo thang không; (3) đối chiếu dashboard nhà cung cấp (burst ngắn hạn hay cạn hạn mức tháng hay khoá key); (4) hạ <code>setGlobalRateLimit()</code> hoặc chuyển lưu lượng sang cổng dự phòng; (5) chỉ chạy <code>queue.removeRateLimitKey()</code> sau khi đã chắc chắn đối tác phục hồi.</li>
  <li><strong>Checklist review PR cho mọi worker gọi API bên thứ ba:</strong> Đã cấu hình <code>setGlobalRateLimit</code> chưa? Đã parse cả số giây lẫn HTTP-date cho <code>Retry-After</code> kèm jitter và trần tối đa chưa? Đã dùng <code>queue.rateLimit()</code> (không phải <code>worker.rateLimit()</code> cũ) + <code>Worker.RateLimitError()</code> chưa? Đã có chốt <code>attemptsStarted</code> chống vòng lặp 429 vô hạn chưa? Đã tách HTTP 400 bằng <code>UnrecoverableError</code> và gắn <code>AbortSignal.timeout()</code> vào <code>fetch()</code> chưa?</li>
</ul>

<p>Dưới đây là mẫu TypeScript kiểu production gom đủ các quy ước trên <em>(đoạn này chỉ minh hoạ — không chạy trong bài vì cần URL và API key thật của nhà cung cấp email; toàn bộ hành vi BullMQ tương đương đã chạy thật và kiểm chứng ở Demo 2, 3 và 4 phía trên)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// email-worker.ts — Mẫu production cho hàng đợi email giới hạn tần suất (BullMQ 5)</span>
import { Queue, Worker, DelayedError, UnrecoverableError, type Job } from 'bullmq';

interface SendEmailPayload {
  idempotencyKey: string;
  to: string;
  subject: string;
  templateId: string;
}

const MAX_429_STARTS = 8;

function parseRetryAfterMs(headerVal: string | null, fallbackMs = 2000, maxMs = 60_000): number {
  if (!headerVal) return fallbackMs;
  const trimmed = headerVal.trim();
  if (/^&#92;d+$/.test(trimmed)) {
    return Math.min(Math.max(Number(trimmed) * 1000, 100), maxMs);
  }
  const dateMs = Date.parse(trimmed);
  if (!Number.isNaN(dateMs)) {
    return Math.min(Math.max(dateMs - Date.now(), 100), maxMs);
  }
  return fallbackMs;
}

export async function startTransactionalEmailWorker(
  queue: Queue&lt;SendEmailPayload&gt;,
  connection: { host: string; port: number; maxRetriesPerRequest: null },
) {
  <span class="tok-comment">// Nguồn chân lý duy nhất trong Redis HASH :meta (8/10 là ví dụ chừa đệm minh hoạ, không phải chuẩn ngành)</span>
  await queue.setGlobalRateLimit(8, 1000);

  return new Worker&lt;SendEmailPayload&gt;(
    queue.name,
    async (job: Job&lt;SendEmailPayload&gt;, token?: string) =&gt; {
      <span class="tok-comment">// Lưu ý: với concurrency: 4 trên nhiều container, nếu bổ sung kiểm hạn mức ngày ở đây</span>
      <span class="tok-comment">// BẮT BUỘC đặt chỗ nguyên tử trước khi gửi (Redis INCR/Lua hoặc SQL UPDATE ... WHERE sent_count &lt; quota) và hoàn lại nếu gửi lỗi.</span>
      const res = await fetch(process.env.EMAIL_API_URL!, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: &#96;Bearer &#36;{process.env.EMAIL_API_KEY}&#96;,
          'Idempotency-Key': job.data.idempotencyKey,
        },
        body: JSON.stringify(job.data),
        signal: AbortSignal.timeout(10_000), <span class="tok-comment">// Không để socket treo chiếm chết suất worker</span>
      });

      if (res.status === 400 || res.status === 422) {
        throw new UnrecoverableError(&#96;Permanent client error &#36;{res.status} for &#36;{job.data.to}&#96;);
      }

      if (res.status === 429) {
        if (job.attemptsStarted &gt;= MAX_429_STARTS) {
          await job.moveToDelayed(Date.now() + 5 * 60_000, token);
          throw new DelayedError();
        }
        const baseMs = parseRetryAfterMs(res.headers.get('retry-after'), 2000, 60_000);
        const jitterMs = Math.floor(Math.random() * 250);
        await queue.rateLimit(Math.min(baseMs + jitterMs, 60_000));
        throw Worker.RateLimitError();
      }

      if (!res.ok) throw new Error(&#96;Upstream transient HTTP &#36;{res.status}&#96;);
      return res.json();
    },
    { connection, prefix: 'labflow', concurrency: 4, maximumRateLimitDelay: 15_000 },
  );
}</code></pre>

<p>Để tự kiểm trực tiếp limiter đang chạy trên VPS hay máy cá nhân bằng <code>redis-cli</code>, gõ ba lệnh gọn này:</p>

<pre><code class="language-bash"><span class="tok-comment"># Soi cấu hình giới hạn toàn cục + bộ đếm hiện tại + thời gian nghỉ còn lại (ms)</span>
redis-cli HGETALL labflow:lf-52-email-prod:meta
redis-cli GET labflow:lf-52-email-prod:limiter
redis-cli PTTL labflow:lf-52-email-prod:limiter</code></pre>

<h3>8. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "App cần gửi 500 email qua một API giới hạn 5 email/giây. Vì sao dùng hàng đợi BullMQ có <code>limiter</code> thay vì viết vòng lặp <code>for</code> kèm <code>await sleep(200)</code> trong route Express?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Vòng lặp <code>for</code> trong Express giữ request HTTP mở tới ~100 giây (vượt mức mặc định 60 giây của nginx và sát mốc 125 giây của Cloudflare), mất sạch phần email chưa gửi nếu server khởi động lại giữa chừng, và vỡ ngay giới hạn 5/giây khi có hai request chạy song song (thành 10/giây). Hàng đợi BullMQ nhận 500 job trong vài mili-giây, lưu bền trong Redis và đồng bộ đúng một bộ đếm 5/giây dùng chung cho mọi tiến trình worker.</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Nếu chạy 3 container worker thì <code>limiter: { max: 5, duration: 1000 }</code> có thành 15/giây không?" → Không, vì khoá <code>:limiter</code> nằm trong Redis và tăng nguyên tử bằng Lua, nên cả 3 container vẫn chia nhau tổng 5/giây.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "vì Node.js đơn luồng nên <code>sleep</code> làm treo event loop" — <code>await sleep(200)</code> là bất đồng bộ nên KHÔNG chặn event loop; vấn đề thật là HTTP timeout, mất trạng thái khi sập máy và không phối hợp được giữa nhiều request/process.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 năm] "Worker BullMQ nhận <code>HTTP 429 Too Many Requests</code> kèm <code>Retry-After: 10</code>. Vì sao chỉ <code>throw new Error('429')</code> là sai, và cách làm đúng trong BullMQ 5 là gì?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Ném <code>Error</code> thường sẽ đốt hết <code>attemptsMade</code> (đẩy job hợp lệ vào <code>failed</code>) VÀ không báo được cho các worker khác biết để dừng tay, khiến chúng tiếp tục dội bão 429 suốt 10 giây. Cách đúng: đọc <code>Retry-After</code> (kèm jitter và trần tối đa), gọi <code>await queue.rateLimit(waitMs)</code> (ghi <code>Number.MAX_SAFE_INTEGER</code> kèm <code>PX</code> vào <code>:limiter</code>) rồi ném <code>Worker.RateLimitError()</code> — BullMQ trả job về đầu hàng <code>:wait</code> mà không tăng <code>attemptsMade</code>.</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Cái bẫy ngầm nào xảy ra nếu gọi <code>queue.rateLimit(10000)</code> trên hàng đợi KHÔNG có <code>opts.limiter</code> lẫn <code>setGlobalRateLimit</code>?" → Trong <code>getRateLimitTTL.lua</code>, <code>maxJobs</code> bằng <code>nil</code> nên các worker anh em bỏ qua khoá <code>:limiter</code> và vẫn kéo job xuyên qua cooldown!</li>
      <li><em>Lỗi hay gặp:</em> Gọi <code>worker.rateLimit()</code> (đã bị <code>@deprecated</code>) hoặc quên chặn trần <code>job.attemptsStarted</code> làm job xoay vô hạn khi đối tác trả 429 mãi mãi.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–2 năm] "Bạn đặt <code>limiter: { max: 20, duration: 1000 }</code> cho API cho phép 20 req/giây, nhưng biểu đồ giám sát vẫn thỉnh thoảng nổ 429. Vì sao?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Ba nguyên nhân: (1) limiter có sẵn của BullMQ là <em>cửa sổ cố định</em> (<code>INCR</code> + <code>PEXPIRE</code> từ job đầu tiên), nên job dồn cuối cửa sổ 1 cộng đầu cửa sổ 2 có thể vọt gần gấp đôi trong một cửa sổ trượt 1 giây; (2) BullMQ đếm lúc job <em>bắt đầu</em> chứ không đếm lúc xong; (3) các dịch vụ khác hoặc luồng thử lại có thể dùng chung API key. Khắc phục bằng cách chừa khoảng đệm dưới trần tài liệu qua <code>setGlobalRateLimit</code> (tự chọn biên đệm theo SLA và độ chia sẻ API key — không có khung phần trăm chuẩn ngành cố định) và kết hợp xử lý động <code>429</code>.</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Làm sao đổi hạn mức từ 16/giây lên 40/giây trên production mà không mất job đang chạy và không khởi động lại worker?" → Gọi <code>queue.setGlobalRateLimit(40, 1000)</code> (với điều kiện worker không ghi cứng <code>opts.limiter</code> để <code>HASH :meta</code> trong Redis là nguồn cấu hình duy nhất).</li>
      <li><em>Lỗi hay gặp:</em> Đổ lỗi cho độ trễ Redis hoặc hạ <code>concurrency</code> xuống 1 (làm sụt oan thông lượng khi mỗi cuộc gọi API mất 300 ms).</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] "Thiết kế hệ thống gửi email cho app đặt lịch khi nhà cung cấp giới hạn ĐỒNG THỜI 10 req/giây VÀ 10.000 thư/ngày, phục vụ cả OTP khẩn lẫn 8.000 bản tin đêm."</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Tách ít nhất hai hàng đợi (<code>email-transactional</code> cho OTP/xác nhận đặt phòng và <code>email-bulk</code> cho bản tin) với limiter theo giây tách biệt để 429 của bản tin không bao giờ đóng băng OTP, đồng thời dùng <strong>một bộ đếm ngày nguyên tử dùng chung</strong> cho cả tài khoản đối tác (một khoá Redis hoặc dòng SQL chung). Dành vùng đệm hạn mức ngày (ngưỡng mềm 8.000 cắt hàng đợi bản tin bằng cách dời sang ngày mai qua <code>moveToDelayed()</code> + <code>DelayedError</code>; 2.000 suất còn lại giữ cứng cho OTP). Bọc mỗi lượt gửi bằng sổ cái idempotent + header <code>Idempotency-Key</code>, <code>AbortSignal.timeout()</code>, cắt nhanh HTTP 400 bằng <code>UnrecoverableError</code>, nghỉ động <code>429</code> có trần <code>attemptsStarted</code>, và cổng dự phòng kèm cầu dao khi đối tác chính sập 401/403/5xx.</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Nếu kẻ xấu tấn công dội bom email vào trang Quên mật khẩu thì sao?" → Chặn tần suất chiều đi vào theo IP/email ở cửa API + bật <code>deduplication</code> của BullMQ lúc nạp + cảnh báo khi tốc độ đốt hạn mức ngày tăng đột biến.</li>
      <li><em>Lỗi hay gặp:</em> Nhét chung OTP và bản tin vào một hàng đợi rồi trông chờ vào <code>priority</code> — quên mất rằng <code>queue.rateLimit()</code> dừng <em>cả hàng đợi</em> bất kể độ ưu tiên.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/job-5-2-rate-limit/01-limiter-internals-multi-worker.mjs</code>. Đổi <code>MAX_PER_WINDOW</code> từ <code>4</code> thành <code>3</code> rồi chạy lại, kiểm chứng 12 job dàn qua bốn cửa sổ 500 ms (quanh mức 3 · 3 · 3 · 3, tổng thời gian từ job đầu đến job cuối bắt đầu khoảng ~1500 ms) dù hai worker cùng chạy ở <code>concurrency: 4</code>. <em>(Lưu ý: vì mã gom theo <code>Math.floor(rel / 500)</code> tính từ lúc hàm processor của job đầu chạy chứ không từ lúc Redis chạy <code>INCR</code>, hãy chấp nhận dung sai ±1 job ở rìa cửa sổ.)</em></li>
  <li>Chạy <code>node chay/job-5-2-rate-limit/02-dynamic-429-retry-after.mjs</code>. Sửa mock API trong hàm <code>startMockEmailApi</code> để trả header <code>Retry-After</code> dạng <strong>HTTP-date</strong> (vd <code>new Date(Date.now() + 1200).toUTCString()</code>) thay cho <code>'1'</code>, rồi kiểm chứng <code>parseRetryAfterMs()</code> vẫn tạm dừng cả hai worker và hoàn tất 6/6 job với <code>failed=0</code>. <em>(Lưu ý: HTTP-date chỉ có độ phân giải theo giây — <code>toUTCString()</code> cắt mất phần mili-giây — nên thời gian chờ thực tế có thể ngắn hơn cooldown 1000 ms của mock và làm phát sinh thêm 429. Số <code>429</code> có thể &gt; 2; tiêu chí đạt chỉ là <code>completed=6</code> và <code>failed=0</code>.)</em></li>
  <li>Chạy <code>node chay/job-5-2-rate-limit/03-pitfall-no-limiter-and-global-update.mjs</code> và quan sát Phần A1 vs A2. Sau đó thử truyền thêm <code>limiter: { max: 2, duration: 1000 }</code> vào <code>wRt</code> ở Phần B trong khi vẫn gọi <code>qRt.setGlobalRateLimit(6, 400)</code> — đối chiếu với bảng 2×2 và <code>fetchNextJob.lua</code> để thấy <code>max</code> đổi lên 6 nhưng <code>duration</code> vẫn bị ghim ở 1000 ms!</li>
  <li>Chạy <code>node chay/job-5-2-rate-limit/04-email-quota-end-to-end.mjs</code> (Node 22.13+ hoặc 23.4+ không cần cờ). Thêm một phần tử trùng vào cuối mảng <code>batch</code>: <code>{ bookingId: 'BK-5201-DUP', to: 'an@fpt.edu.vn', kind: 'confirm', idempotencyKey: 'email:BK-5201:confirm' }</code>. Chú ý lý do dùng <code>bookingId</code> khác (để <code>jobId</code> thành <code>email-BK-5201-DUP</code> không bị BullMQ lặng lẽ bỏ qua), còn dòng <code>addBulk</code> dùng <code>item.idempotencyKey ?? ...</code> để giữ đúng khoá trùng cho riêng phần tử đó (thêm vào mảng <code>batch</code> cũng tự tăng <code>batch.length</code> từ 7 lên 8 để điều kiện <code>settled === batch.length</code> đợi đủ 8 job; nếu bạn thêm bằng <code>queue.add()</code> ngoài <code>batch</code> thì phải tăng mốc <code>settled</code> tương ứng thêm 1). Chạy lại và kiểm chứng Lớp 1 in <code>BO QUA</code> cho <code>BK-5201-DUP</code> trong khi <code>ok</code> ở API ngoài vẫn là <code>4</code> và hạn mức ngày vẫn là <code>4/4</code> (còn <code>completed</code> thành <code>5</code> vì job bỏ qua vẫn trả về <code>{ skipped: true }</code>).</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 1 dàn 12 job qua bốn cửa sổ 500 ms quanh 3 · 3 · 3 · 3 (dung sai ±1 job ở rìa cửa sổ, tổng thời gian khởi chạy ~1500 ms); Demo 2 dùng HTTP-date <code>Retry-After</code> vẫn đạt <code>6/6</code> với <code>failed=0</code> (số <code>429</code> có thể &gt; 2); Demo 3 tái hiện được quy tắc ưu tiên của <code>opts.limiter.duration</code>; và Demo 4 in <code>BO QUA</code> cho <code>BK-5201-DUP</code> trong khi vẫn giữ <code>ok: 4</code> và hạn mức ngày <code>4/4</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Outbound rate limiter (bộ giới hạn chiều gọi đi)</span><span class="v">Cơ chế điều nhịp phía worker để khống chế tốc độ hệ thống của bạn gọi ra API bên thứ ba trên mọi tiến trình.</span></div>
  <div class="kv"><span class="k">Khoá <code>:limiter</code> (bộ đếm Redis)</span><span class="v">Chuỗi Redis được tăng bằng <code>INCR</code> + <code>PEXPIRE</code> lúc job bắt đầu (hoặc đặt bằng <code>Number.MAX_SAFE_INTEGER</code> khi nghỉ động do 429).</span></div>
  <div class="kv"><span class="k">Global rate limit (giới hạn toàn cục trong <code>HASH :meta</code>)</span><span class="v">Cặp <code>max</code> và <code>duration</code> lưu tập trung trong Redis qua <code>queue.setGlobalRateLimit()</code> giúp đổi hạn mức nóng không cần restart worker.</span></div>
  <div class="kv"><span class="k">HTTP 429 &amp; <code>Retry-After</code> (mã quá tần suất &amp; hẹn thử lại)</span><span class="v">Phản hồi HTTP chuẩn báo client đã vượt hạn mức cùng số giây (hoặc mốc HTTP-date) cần chờ trước khi gọi lại.</span></div>
  <div class="kv"><span class="k"><code>Worker.RateLimitError()</code> (lỗi tín hiệu giới hạn tần suất)</span><span class="v">Lỗi đặc biệt của BullMQ báo worker trả job đang chạy về đầu <code>:wait</code> mà không tăng <code>attemptsMade</code> hay phát sự kiện <code>failed</code>.</span></div>
  <div class="kv"><span class="k"><code>attemptsStarted</code> vs <code>attemptsMade</code> (lượt khởi chạy vs lượt đã thử)</span><span class="v"><code>attemptsStarted</code> đếm mọi lần job vào <code>:active</code> (kể cả lượt bị 429); <code>attemptsMade</code> chỉ tính lượt hoàn tất hoặc thất bại thật.</span></div>
  <div class="kv"><span class="k"><code>moveToDelayed()</code> + <code>DelayedError</code> (dời lịch sạch)</span><span class="v">Cặp lệnh của BullMQ để dời job sang một mốc thời gian tương lai (như lúc hạn mức ngày hôm sau mở lại) mà không đánh dấu hỏng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Bộ giới hạn tần suất của BullMQ dùng chung đúng một khoá Redis (<code>&lt;prefix&gt;:&lt;queue&gt;:limiter</code>) cập nhật nguyên tử bằng Lua lúc job bắt đầu — tăng số container worker không làm nhân đôi tốc độ gọi API ngoài.</li>
  <li>Vì BullMQ dùng bộ đếm cửa sổ cố định theo thời điểm bắt đầu job (tính cả retry, job stalled quay lại và job hỏng ngay), hãy luôn chừa khoảng đệm dưới trần đối tác — tự chọn biên đệm theo SLA và độ chia sẻ API key (ví dụ 8/10 trong bài chỉ là lựa chọn minh hoạ, không phải chuẩn ngành).</li>
  <li>Khi gặp HTTP <code>429</code>, đọc <code>Retry-After</code> (cả số giây lẫn HTTP-date, cộng jitter và kẹp trần), gọi <code>await queue.rateLimit(waitMs)</code> (không dùng <code>worker.rateLimit()</code> đã lỗi thời) rồi ném <code>Worker.RateLimitError()</code> để mọi worker nghỉ đồng bộ mà không đốt <code>attemptsMade</code>.</li>
  <li>Đừng bao giờ gọi <code>queue.rateLimit()</code> khi hàng đợi chưa bật <code>opts.limiter</code> lẫn <code>setGlobalRateLimit()</code> — nếu không <code>maxJobs</code> sẽ là <code>nil</code> trong <code>getRateLimitTTL.lua</code> và worker anh em bỏ qua cooldown.</li>
  <li>Ưu tiên dùng <code>queue.setGlobalRateLimit(max, duration)</code> (và bỏ trống <code>opts.limiter</code> ở worker) để vận hành chỉnh tốc độ nóng trực tiếp trên Redis không cần restart, kèm <code>queue.removeRateLimitKey()</code> khi cần mở khoá sớm.</li>
  <li>Với pipeline gửi email thực tế, xếp chồng bốn lớp: sổ cái chống trùng + header <code>Idempotency-Key</code> (giảm trùng trong mô hình at-least-once), lá chắn hạn mức ngày nguyên tử (<code>moveToDelayed</code> + <code>DelayedError</code>), điều nhịp cửa sổ ngắn + nghỉ động 429 (có chốt <code>attemptsStarted</code>), và tách hàng đợi OTP khỏi hàng đợi bản tin dùng chung một bộ đếm ngày nguyên tử.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ — Rate Limiting</span><span class="lc-sub">Hướng dẫn chính thức về giới hạn toàn cục, <code>queue.rateLimit()</code> động, <code>Worker.RateLimitError()</code> và xoá khoá rate limit bằng tay.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn taskforcesh/bullmq (GitHub)</span><span class="lc-sub">Xem trực tiếp các script Lua (<code>prepareJobForProcessing.lua</code>, <code>getRateLimitTTL.lua</code>, <code>moveJobFromActiveToWait-9.lua</code>) đã kiểm chứng trong bài.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu các lệnh <code>INCR</code>, <code>PEXPIRE</code>, <code>PTTL</code>, <code>SET ... PX</code> và tính nguyên tử của script Lua phía dưới bộ giới hạn của BullMQ.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu <code>fetch()</code>, <code>AbortSignal.timeout()</code>, <code>node:http</code> và <code>node:sqlite</code> (<code>DatabaseSync</code>) dùng trong các demo chạy thật.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Fairness and priorities between users|||5.3 — Công bằng và ưu tiên giữa người dùng",
      slug: "job-5-3-uu-tien",
      type: "LESSON",
      isFreePreview: true,
      description: "Chống hàng xóm ồn ào (noisy neighbor) và nạn bỏ đói (starvation) trong BullMQ 5: tách hàng đợi riêng (bulkhead), ưu tiên phạt động theo tenant, bộ điều phối Weighted Round-Robin, priority aging và kiểm soát đầu vào.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · Flows, rate limits and priorities</span>
<h2>Fairness and priorities between users: stop noisy neighbors, split dedicated queues, and share worker capacity fairly</h2>
<p class="lead">One single user clicking "Export 10,000 certificates" should never freeze booking confirmation emails for everyone else on your platform. Yet in a standard FIFO queue, that is exactly what happens — and slapping BullMQ's <code>priority</code> option onto a single queue does not fix it either (in fact, strict priority creates a second failure mode: starvation). In this lesson you will measure both <strong>Noisy Neighbor</strong> head-of-line blocking and <strong>priority starvation</strong> live on BullMQ 5.81.6, isolate workloads with <strong>dedicated queues (bulkheads)</strong>, avoid the queue-per-user connection explosion, and implement two production-ready multi-tenant fairness patterns in BullMQ 5 OSS — <strong>Dynamic Tenant Penalty Priority</strong> and a <strong>Two-Stage Weighted Round-Robin Fair Dispatcher</strong> with admission control and <strong>priority aging</strong> — for <strong>LabFlow Notify</strong>.</p>

<div class="callout ok"><p>↪ Already covered on this site (we will not repeat these foundations):</p>
<ul>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js — Lesson 13.4: Scheduling</a> — introductory overview of BullMQ <code>priority</code> (smaller number runs first, non-preemptive active jobs).</li>
  <li><a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-2-lap-lich">Operating Systems — Lesson 3.2: CPU Scheduling</a> — foundational concepts of FIFO, Round-Robin, priority scheduling, and starvation.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design — Lesson 5.3: Rate limiting and quotas</a> — inbound rate limiting at the HTTP API edge.</li>
</ul>
<p>This lesson focuses entirely on <strong>multi-user / multi-tenant fairness inside BullMQ 5</strong>: what happens when one tenant monopolizes a shared queue at the <em>same</em> priority, why dedicated queues are your first line of defense, and how to engineer fair scheduling across hundreds of tenants in BullMQ 5 OSS.</p></div>

<p>If you want a quick refresher on BullMQ 5's priority internals (<code>priority: 0</code> in <code>LIST :wait</code> vs <code>ZSET :prioritized</code>, the 53-bit score, <code>changePriority()</code>) or outbound rate limiting before diving in, review <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Lesson 1.4 (Delays, priorities and job options)</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2 (Rate-limited queues for third-party APIs)</a>.</p>

<h3>1. The Noisy Neighbor problem — and the single-cashier supermarket trap</h3>
<p>Picture a supermarket with two checkout lanes feeding from <strong>one single FIFO line</strong>. At 08:00 AM, Customer A (the IT Faculty in LabFlow) rolls up with two overflowing carts carrying 80 items (batch certificate exports). Five seconds later, Customer B (student Minh) and Customer C (student Lan) walk up holding a single bottle of water each (one booking confirmation email). Even though everyone is treated "equally" by the FIFO line, Minh and Lan stand trapped behind all 80 items. In distributed systems, Customer A is a <strong>Noisy Neighbor</strong> and what Minh and Lan suffer is <strong>Head-of-Line Blocking</strong>.</p>

<p>That supermarket scene exposes a truth that trips up almost every backend engineer the first time they run multi-user queues: <strong>FIFO is fair per-job, NOT fair per-user.</strong> If Tenant A pushes 1,000 jobs and Tenant B pushes 1 job at the exact same priority, FIFO gladly gives Tenant A 1,000 turns before Tenant B gets a single turn.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms</span><span class="lz-t">Noisy neighbor floods <code>:wait</code></span><span class="lz-d"><code>khoa-cntt</code> enqueues 20 heavy jobs (35 ms each) into the single shared queue <code>lf-53-fifo-shared</code>.</span></div>
  <div class="lz-step"><span class="lz-k">t = +15 ms</span><span class="lz-t">Small tenants arrive</span><span class="lz-d"><code>sv-minh</code> and <code>sv-lan</code> each enqueue 2 tiny 10 ms booking confirmations — placed at the very back of <code>:wait</code>.</span></div>
  <div class="lz-step"><span class="lz-k">t = 0..350 ms</span><span class="lz-t">Workers locked on one tenant</span><span class="lz-d">Both worker slots (<code>concurrency: 2</code>) drain all 20 jobs of <code>khoa-cntt</code> first. Small tenants see zero progress.</span></div>
  <div class="lz-step"><span class="lz-k">t = +360 ms</span><span class="lz-t">Head-of-line latency explosion</span><span class="lz-d">A 10 ms email waits ~360–371 ms (over 35× its actual work time). Scale 20 jobs to 20,000 at the same pace (35 ms/job on 2 slots) and users wait ~6 minutes (350 s) — or over 30 minutes if each heavy job takes ~180 ms.</span></div>
</div>

<p>Now suppose a developer tries to "fix" this by putting VIPs or urgent jobs at <code>priority: 1</code> and normal users at <code>priority: 10</code> inside the <em>same</em> queue. Two new failure modes appear immediately (the exact same scheduling trade-off studied in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-2-lap-lich">Operating Systems Lesson 3.2 — CPU Scheduling</a>):</p>
<ol>
  <li><strong>Strict Priority Starvation:</strong> Inside BullMQ 5's <code>moveJobFromPrioritizedToActive.lua</code>, workers always run <code>ZPOPMIN :prioritized</code> — an atomic Redis command that pops the element with the smallest numeric score from a <code>ZSET</code> (Redis Sorted Set, a collection automatically kept sorted by score). As long as <em>any</em> <code>priority: 1</code> job keeps arriving, <code>priority: 10</code> jobs sit frozen indefinitely.</li>
  <li><strong>Non-Preemptive Blocking (Priority Inversion in-flight):</strong> BullMQ workers <em>never</em> preempt (interrupt) a job already in <code>:active</code>. If a slow <code>priority: 10</code> report grabbed the worker 5 ms earlier, even a <code>priority: 1</code> OTP must sit and wait until that slow job finishes!</li>
</ol>

<p>Let us prove both failure modes with live measurements in <strong>Demo 1</strong> (<code>chay/job-5-3-uu-tien/01-noisy-neighbor-va-starvation.mjs</code>). In Part A, <code>khoa-cntt</code> pushes 20 jobs (35 ms each) into one FIFO queue (<code>concurrency: 2</code>), followed 15 ms later by 2 tiny 10 ms jobs each from <code>sv-minh</code> and <code>sv-lan</code>. In Part B, one slow <code>priority: 10</code> job (120 ms) and two normal <code>priority: 10</code> jobs enter a single-concurrency queue, then six <code>priority: 1</code> VIP jobs arrive every 25 ms while we inspect <code>queue.getCountsPerPriority([0, 1, 10])</code> live:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-3-uu-tien/01-noisy-neighbor-va-starvation.mjs (core excerpt)</span>
<span class="tok-comment">// Part A: khoa-cntt dumps BULK_COUNT=20 jobs (35ms each); 15ms later sv-minh &amp; sv-lan add 2 tiny jobs (10ms)</span>
const BULK_COUNT = 20;
const TOTAL_JOBS_A = BULK_COUNT + 4; <span class="tok-comment">// Parameterized so changing BULK_COUNT never hangs completion</span>
await qFifo.addBulk(Array.from({ length: BULK_COUNT }, (_, i) =&gt; ({
  name: 'export-cert',
  data: { tenant: 'khoa-cntt', label: &#96;cntt-&#36;{i + 1}&#96;, workMs: 35, enqueuedAt: Date.now() },
})));

<span class="tok-comment">// Part B: 1 slow low-priority job (120ms) already active + 2 waiting, while 6 VIP jobs arrive</span>
await qStarve.add('slow-report', { label: 'low-slow-1', workMs: 120, enqueuedAt: Date.now() }, { priority: 10 });
await qStarve.add('normal-email', { label: 'low-2', workMs: 20, enqueuedAt: Date.now() }, { priority: 10 });
await qStarve.add('normal-email', { label: 'low-3', workMs: 20, enqueuedAt: Date.now() }, { priority: 10 });
<span class="tok-comment">// ... 20ms later, 6 priority:1 jobs trickle in; inspect live breakdown via getCountsPerPriority()</span>
const counts = await qStarve.getCountsPerPriority([0, 1, 10]);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — exact milliseconds vary slightly across runs; on Node 22 LTS run <code>node chay/job-5-3-uu-tien/01-noisy-neighbor-va-starvation.mjs</code> directly):</p>

<div class="out">=== PHAN A: NOISY NEIGHBOR (HANG XOM ON AO) TRONG 1 QUEUE FIFO ===
  khoa-cntt (20 job x 35ms): cho trung binh=179ms, max=349ms
  sv-minh   (2 job  x 10ms): cho trung binh=360ms, max=360ms
  sv-lan    (2 job  x 10ms): cho trung binh=371ms, max=371ms
  =&gt; Chi can 10ms de xu ly, nhung sv-minh &amp; sv-lan phai xep sau toan bo 20 job cua khoa-cntt (Head-of-Line Blocking).

=== PHAN B: PRIORITY STARVATION (BO DOI) &amp; KHONG NGAT NGANG ===
  Soi getCountsPerPriority([0, 1, 10]) luc dang dong: {"0":0,"1":3,"10":2}
  Thu tu thuc thi thuc te:
    - low-slow-1(p=10, cho=4ms, luc=+4ms)
    - vip-1(p=1, cho=103ms, luc=+126ms)
    - vip-2(p=1, cho=103ms, luc=+152ms)
    - vip-3(p=1, cho=102ms, luc=+178ms)
    - vip-4(p=1, cho=103ms, luc=+205ms)
    - vip-5(p=1, cho=102ms, luc=+230ms)
    - vip-6(p=1, cho=102ms, luc=+257ms)
    - low-2(p=10, cho=283ms, luc=+284ms)
    - low-3(p=10, cho=304ms, luc=+305ms)
  =&gt; Hai he qua: (1) vip-1 van phai cho low-slow-1 chay xong 120ms (khong ngat ngang);
                 (2) low-2 &amp; low-3 bi bo doi den tan cuoi khi het sach vip-1..vip-6.</div>

<p>Look at two eye-opening details in that output: in Part A, <code>sv-minh</code> and <code>sv-lan</code> needed only 10 ms of work yet waited <strong>360–371 ms</strong>. And in Part B, look at <code>vip-1</code>: even with the highest priority (<code>p=1</code>), it waited <strong>103 ms</strong> because <code>low-slow-1</code> was already running on the worker — while <code>low-2</code> and <code>low-3</code> starved at the bottom until every single VIP job had drained! Also notice <code>queue.getCountsPerPriority([0, 1, 10])</code> (verified in BullMQ 5.81.6's <code>getCountsPerPriority-4.lua</code>, which runs <code>LLEN :wait</code> for <code>0</code> and <code>ZCOUNT :prioritized</code> per priority band) — that is your X-ray tool for spotting priority starvation in production.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming BullMQ's <code>priority</code> option solves multi-user fairness.</strong> Static <code>priority</code> only ranks <em>classes of work</em> inside one queue. It fails in three separate ways: (1) if two users share the same priority tier and one dumps 10,000 jobs, the second user is still head-of-line blocked; (2) if high-priority traffic arrives continuously, lower-priority users starve indefinitely; and (3) a slow low-priority job already in <code>:active</code> still blocks high-priority jobs on the same worker pool. <strong>How to avoid it:</strong> separate distinct workload classes into <strong>dedicated queues</strong> first (Section 2), and add per-tenant fair scheduling when many tenants share the same workload class (Section 3).</p></div>

<h3>2. The foundational fix: Dedicated Queues (Bulkheads) by workload class and tier</h3>
<p>Go back to the supermarket. How does every real supermarket stop a 2-cart shopper from blocking people buying one bottle of water? It does NOT ask cashiers to sort people inside one line. It opens an <strong>Express Lane ("≤ 10 items")</strong> with its own dedicated cashier, completely separated from the <strong>Full-Cart Lane</strong>!</p>

<p>In software architecture, this pattern is called a <strong>Bulkhead</strong> (named after the watertight compartments inside a ship's hull: if one compartment floods, the watertight wall keeps the rest of the ship floating). In BullMQ, a bulkhead means <strong>separate queues with separate worker pools (or separate concurrency budgets)</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k"><code>lf-interactive</code> (Express Lane)</span><span class="lz-v">User-waiting actions: login OTP, lab booking confirmation, password reset. Small payloads, fast (&lt; 200 ms), high dedicated concurrency (e.g. 60% of worker slots). Alert immediately if depth &gt; 20.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>lf-standard</code> (Regular Lane)</span><span class="lz-v">Normal background tasks: reminder notifications, thumbnail resizing, webhook syncs. Medium latency SLA (seconds to 1 minute), medium concurrency (e.g. 25–30% of slots).</span></div>
  <div class="lz-layer"><span class="lz-k"><code>lf-bulk</code> (Cargo Lane)</span><span class="lz-v">Heavy or high-volume bursts: faculty batch exports, 1,000-student digests, nightly PDF reports. Dedicated low concurrency (e.g. 10–15% of slots) so bursts drain steadily without ever touching interactive traffic.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>lf-vip</code> (Optional Dedicated Tier)</span><span class="lz-v">A small, bounded lane reserved for paying Enterprise contracts or dean-office emergency alerts that pay for isolated SLA capacity.</span></div>
</div>

<p>Dedicated queues beat single-queue <code>priority</code> on four concrete operational axes:</p>
<ol>
  <li><strong>True capacity isolation (zero priority inversion):</strong> Even if 20 slow 30-second PDF exports occupy every slot of <code>lf-bulk</code>, workers on <code>lf-interactive</code> never even look at <code>lf-bulk</code> and stay 100% ready for the next OTP.</li>
  <li><strong>Guaranteed progress for every tier (zero starvation):</strong> Because <code>lf-bulk</code> has its own concurrency slots, bulk jobs keep draining steadily even during an interactive traffic surge — they are throttled, never starved to zero.</li>
  <li><strong>Independent rate limits and retries:</strong> Recall from <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a> that <code>queue.rateLimit(ms)</code> pauses an <em>entire</em> queue. Splitting queues guarantees a third-party <code>429</code> on bulk digests never pauses interactive OTP emails!</li>
  <li><strong>Independent scaling and alerting:</strong> Under load you can scale <em>only</em> the <code>lf-interactive</code> worker container count in Docker/Kubernetes without wasting RAM on bulk workers, and set tight wait-time alerts per queue (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">see Lesson 8.1</a>).</li>
</ol>

<p>Let us make a strictly <strong>apples-to-apples</strong> comparison in <strong>Demo 2</strong> (<code>chay/job-5-3-uu-tien/02-hang-doi-rieng-bulkhead.mjs</code>) using the <strong>exact same 24 jobs</strong> as Demo 1 Part A (20 heavy 35 ms jobs from <code>khoa-cntt</code> + 4 interactive 10 ms jobs from <code>sv-minh</code> and <code>sv-lan</code>) AND the <strong>exact same total worker capacity of 2 slots</strong> — split evenly into <code>1 interactive + 1 bulk</code> (adding an optional <code>lf-vip</code> lane in production requires budgeting extra slots on top):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-3-uu-tien/02-hang-doi-rieng-bulkhead.mjs (core excerpt)</span>
const BULK_COUNT = 20;
const INTERACTIVE_COUNT = 4;
const totalExpected = BULK_COUNT + INTERACTIVE_COUNT;

const qInteractive = new Queue('lf-53-interactive', { connection, prefix: PREFIX });
const qBulk        = new Queue('lf-53-bulk',        { connection, prefix: PREFIX });

<span class="tok-comment">// Same total concurrency = 2 as Demo 1 Part A, split into 1 bulk + 1 interactive</span>
wBulk        = new Worker('lf-53-bulk',        makeHandler('bulk'),        { connection, prefix: PREFIX, concurrency: 1 });
wInteractive = new Worker('lf-53-interactive', makeHandler('interactive'), { connection, prefix: PREFIX, concurrency: 1 });</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — exact milliseconds vary slightly across runs):</p>

<div class="out">=== DEMO 2: TACH HANG DOI RIENG (BULKHEAD) — CUNG TONG 2 SUAT WORKER ===
  So sanh cong bang voi Demo 1 Phan A: cung 24 job, cung tong concurrency=2 (chia 1 interactive + 1 bulk)
  Luc sv-minh &amp; sv-lan gui job: lf-53-bulk dang con 19 job cho trong :wait

=== KET QUA DO DO TRE CHO THEO LAN (TONG CONCURRENCY = 2) ===
  lf-53-interactive (sv-minh/lan, 4 job, conc=1): cho TB=18ms, max=34ms, xong het luc +71ms
  lf-53-bulk        (khoa-cntt, 20 job, conc=1)  : cho TB=358ms, max=702ms, xong het luc +740ms
  =&gt; Cung 2 suat: interactive giam cho tu ~360ms xuong TB 18ms; doi lai bulk con 1 suat nen xong luc +740ms (~2x so voi 2 suat) — vach ngan la danh doi co chu dich!</div>

<p>Compare Demo 1 Part A vs Demo 2 side by side under the <em>exact same 2-slot budget</em>: while <code>lf-53-bulk</code> still had 19 heavy jobs waiting in <code>:wait</code>, <code>sv-minh</code> and <code>sv-lan</code>'s average wait plummeted from <strong>360–371 ms</strong> down to <strong>18 ms</strong> (max <strong>34 ms</strong> — over <strong>10× lower worst-case wait</strong> and <strong>~20× lower average wait</strong>!), with all 4 interactive jobs done by <code>+71 ms</code>. And notice the deliberate trade-off — bulkheads are <strong>not free lunch</strong>: because <code>lf-53-bulk</code> now owns 1 dedicated slot instead of hijacking both slots, <code>khoa-cntt</code>'s 20 bulk jobs take <strong>~740 ms</strong> (~2× longer than when bulk monopolized 2 slots). If you also want faster bulk throughput or a dedicated <code>lf-vip</code> lane, you budget additional worker slots explicitly.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Creating one BullMQ Queue + Worker per user ("Queue-per-User explosion").</strong> After seeing how well Demo 2 works, a tempting mistake is: <em>"Great, I will just call <code>new Worker('queue-user-' + userId, ...)</code> for every user!"</em> Never do this for unbounded user counts! Every BullMQ <code>Worker</code> opens its own dedicated blocking Redis connection (running <code>BZPOPMIN</code> on the queue's <code>:marker</code> key, verified directly in BullMQ 5.81.6's <code>worker.js</code>) plus stalled-check intervals and memory overhead. If LabFlow grows to 5,000 students, spawning 5,000 Workers means 5,000+ idle Redis connections — crashing straight into Redis's <code>maxclients</code> limit and exhausting a 6 GB VPS like <code>cuongthai.com</code>. <strong>Rule:</strong> dedicated BullMQ queues are for a <strong>small, bounded number of workload classes or tiers</strong> (typically 3–10 queues, plus at most a handful of contracted Enterprise tenants) — NEVER unbounded per-user workers.</p></div>

<h3>3. When many tenants share ONE queue: fairness patterns in BullMQ 5 OSS</h3>
<p>Dedicated queues solve <em>interactive vs bulk</em> and <em>VIP vs free</em> cleanly. Now face the harder multi-tenant question: suppose LabFlow has <strong>200 clubs and faculties</strong> (or your SaaS app has <strong>500 companies</strong>) all submitting the <em>exact same kind of job</em> into <code>lf-bulk</code> (say, <code>render-report</code>). You cannot create 200 separate Workers — yet if <code>khoa-cntt</code> submits 500 reports at 08:00 AM, <code>clb-ai</code> (3 reports) and <code>clb-iot</code> (3 reports) are STILL stuck behind <code>khoa-cntt</code> inside <code>lf-bulk</code>!</p>

<p>First, be crystal clear about BullMQ editions (verified directly in <code>node_modules/bullmq@5.81.6</code>): <strong>BullMQ Pro</strong> (the commercial edition) ships a built-in <em>Groups</em> feature with native round-robin across group IDs, per-group concurrency, and per-group rate limiting. <strong>BullMQ 5 OSS</strong> (the free open-source package we use) does <em>not</em> include Groups. So how do real Node.js teams achieve multi-tenant fairness on BullMQ 5 OSS? Below are two battle-tested architectures you can build today with BullMQ 5 + Redis.</p>

<h4>Pattern A — Dynamic Tenant Penalty Priority (lightweight drop-in for one queue)</h4>
<p>The idea is wonderfully simple and requires zero extra infrastructure beyond one Redis counter per active tenant: whenever <code>tenantId</code> enqueues a job, run <code>INCR labflow:fair:pending:&lt;tenantId&gt;</code> (with a safety <code>EXPIRE</code>) and set the job's BullMQ <code>priority</code> proportional to that tenant's current backlog:</p>
<p><code>priority = Math.min(Math.max(1, tierBase + pendingCount), 2_097_151)</code></p>
<ul>
  <li><code>khoa-cntt</code> submits 12 jobs → receives priorities <code>1, 2, 3, ..., 12</code>.</li>
  <li><code>clb-ai</code> submits 3 jobs right after → receives priorities <code>1, 2, 3</code>.</li>
  <li><code>clb-iot</code> submits 3 jobs right after → receives priorities <code>1, 2, 3</code>.</li>
</ul>
<p>Because BullMQ pops the lowest priority number first — and runs jobs with the same priority in FIFO order using its <strong>53-bit score</strong> (BullMQ packs <code>(priority &lt;&lt; 32) + counter</code> into one 53-bit integer inside <code>:prioritized</code> so smaller priority always wins and ties keep arrival order; see <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Lesson 1.4</a>) — the queue naturally interleaves: all three tenants' job #1 (<code>p=1</code>) run first, then all three tenants' job #2 (<code>p=2</code>), then job #3 (<code>p=3</code>), and only after small tenants finish does <code>khoa-cntt</code> drain jobs #4–#12! Notice two mandatory safety rules: (1) <strong>always keep <code>priority &gt;= 1</code></strong> (never <code>0</code>, otherwise it lands in <code>LIST :wait</code> and jumps ahead of <code>priority: 1</code>); and (2) decrement safely via a Redis Lua script (so the counter never goes negative after a TTL reset) on <em>both</em> final completion and final failure.</p>

<p>Let us run this live in <strong>Demo 3</strong> (<code>chay/job-5-3-uu-tien/03-dynamic-priority-cong-bang.mjs</code>) using <code>concurrency: 1</code> so you can watch the exact job-by-job interleaving:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-3-uu-tien/03-dynamic-priority-cong-bang.mjs (core excerpt)</span>
const SAFE_DECR_LUA = &#96;
  local cur = tonumber(redis.call("GET", KEYS[1]) or "0")
  if cur &lt;= 1 then redis.call("DEL", KEYS[1]); return 0
  else return redis.call("DECR", KEYS[1]) end
&#96;;

async function enqueueWithFairPenalty(queue, tenantId, label, workMs, tierBase = 0) {
  const key = &#96;labflow:fair:pending:&#36;{tenantId}&#96;;
  const pendingCount = await redis.incr(key);
  await redis.expire(key, 120); <span class="tok-comment">// Safety TTL prevents permanent counter drift</span>
  const priority = Math.min(Math.max(1, tierBase + pendingCount), 2_097_151); <span class="tok-comment">// NEVER 0!</span>
  await queue.add('render-report', { tenantId, label, workMs, enqueuedAt: Date.now() }, { priority });
  return priority;
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — exact milliseconds vary slightly across runs):</p>

<div class="out">=== DEMO 3: DYNAMIC TENANT PENALTY PRIORITY TRONG 1 QUEUE ===
  Priority duoc gan luc nap:
    khoa-cntt (12 job): [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    clb-ai    (3 job) : [1, 2, 3]
    clb-iot   (3 job) : [1, 2, 3]
  getCountsPerPriority([0, 1, 2, 3, 12]) truoc khi bat worker: {"0":0,"1":3,"2":3,"3":3,"12":1}

  Thu tu chay (18 job, concurrency=1):
    cntt-1(p=1) -&gt; ai-1(p=1) -&gt; iot-1(p=1) -&gt; cntt-2(p=2) -&gt; ai-2(p=2) -&gt; iot-2(p=2) -&gt; cntt-3(p=3) -&gt; ai-3(p=3) -&gt; iot-3(p=3)
    -&gt; cntt-4(p=4) -&gt; cntt-5(p=5) -&gt; cntt-6(p=6) -&gt; cntt-7(p=7) -&gt; cntt-8(p=8) -&gt; cntt-9(p=9) -&gt; cntt-10(p=10) -&gt; cntt-11(p=11) -&gt; cntt-12(p=12)

  Thoi gian cho thuc te (tong ~495ms):
    clb-ai    (3 job): TB=113ms, max=193ms
    clb-iot   (3 job): TB=140ms, max=219ms
    khoa-cntt (12 job): TB=288ms, max=457ms
  Bo dem pending sau khi xa sach: [null,null,null] (da don sach, khong lech)</div>

<p>Look at that execution trace: <code>cntt-1 → ai-1 → iot-1 → cntt-2 → ai-2 → iot-2 → cntt-3 → ai-3 → iot-3 → cntt-4..12</code>! Even though <code>khoa-cntt</code> enqueued all 12 jobs BEFORE <code>clb-ai</code> and <code>clb-iot</code> arrived, the two small clubs zipped through in 113–140 ms average wait instead of waiting behind all 12 jobs of <code>khoa-cntt</code> — and every counter returned cleanly to <code>null</code> after draining. <strong>Important mental model:</strong> <code>priority</code> is a <strong>one-time snapshot captured at <code>queue.add()</code> time</strong> — jobs already sitting in <code>:prioritized</code> do NOT automatically lower their priority when earlier jobs finish or other tenants go idle. For example, right after <code>cntt-1 (p=1)</code> finishes, <code>khoa-cntt</code>'s counter drops from <code>12</code> to <code>11</code> while <code>cntt-2..12</code> keep their original priorities <code>2..12</code>; if <code>khoa-cntt</code> immediately adds <code>cntt-13</code>, <code>INCR</code> bumps the counter back <code>11 → 12</code>, so <code>cntt-13</code> also receives <code>p=12</code> (and runs after <code>cntt-12</code> in FIFO order). <em>Production note:</em> in this demo every job succeeds; in real apps, decrement the pending counter on <strong>terminal</strong> completion OR terminal failure (inside <code>worker.on('completed')</code> and <code>worker.on('failed')</code> only when <code>job.attemptsMade &gt;= (job.opts.attempts ?? 1)</code> or on <code>UnrecoverableError</code>) so retries do not decrement twice!</p>

<h4>Pattern B — Two-Stage Weighted Round-Robin Fair Dispatcher + Admission Control + Priority Aging</h4>
<p>Pattern A is fast to build, but it has two limits at scale: (1) BullMQ's <code>ZSET :prioritized</code> costs <code>O(log N)</code> per insert/pop (because a Redis Sorted Set must keep all <code>N</code> waiting jobs sorted by score, slightly slower than a plain Redis <code>LIST</code>'s constant-time <code>O(1)</code> push/pop) and counter drift can temporarily mis-rank a tenant; (2) it does not easily give a VIP tenant <em>exactly</em> 2× or 3× throughput share while capping how many pending jobs one noisy tenant can stuff into Redis RAM.</p>

<p>When you serve hundreds or thousands of SaaS tenants on BullMQ 5 OSS, use the <strong>Two-Stage Fair Dispatcher</strong> (inspired by <em>Weighted Fair Queuing</em> in network routers and OS schedulers):</p>
<ol>
  <li><strong>Stage 1 — Lightweight per-tenant Redis mailboxes (ZERO extra Workers!):</strong> Each tenant gets a plain Redis <code>LIST</code> key <code>labflow:wrr:q:&lt;tenantId&gt;</code> — a Redis list costs a few dozen bytes and <strong>zero TCP connections</strong>! An atomic Lua script (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis Lesson 7.3 — Lua</a>) enforces <strong>Admission Control</strong> (<code>LLEN &gt;= maxPending</code> → reject with <code>429</code> so one tenant can never blow up Redis RAM), appends the payload, and adds <code>tenantId</code> into a round-robin ring <code>labflow:wrr:ring</code> (deduplicated via a Redis <code>SET</code> <code>labflow:wrr:in_ring</code>).</li>
  <li><strong>Stage 2 — Weighted Round-Robin Feeder → ONE bounded BullMQ execution queue:</strong> Tenant weights live in a Redis <code>HASH</code> (<code>labflow:wrr:weights</code>, e.g. <code>ban-giam-hieu = 2</code>, <code>clb-ai = 1</code>, <code>khoa-cntt = 1</code>). A single Lua call pops the head tenant from the ring, reads that exact tenant's <code>weight</code> atomically via <code>HGET</code> (avoiding any race between peeking and popping if multiple workers trigger the feeder), pops up to <code>weight</code> jobs, re-appends that tenant to the tail if items remain, and feeds <strong>one single BullMQ Queue</strong> only while its buffer is small (e.g. <code>waiting &lt; 4</code>). BullMQ still gives you all its superpowers — locks, stalled recovery, retries, backoff, and Bull Board — with just ONE Worker pool!</li>
</ol>

<pre><code class="language-text">Per-tenant Redis LISTs (0 extra Workers)      Active Ring (LIST)          Feeder + Weights (HASH)       BullMQ Queue (bounded)
+--------------------------------------+     +------------------+        +-----------------------+     +------------------------+
| wrr:q:khoa-cntt     [c1, c2..c10]    |----&gt;|                  |        | Lua: LPOP ring        |     | lf-53-wrr-exec (:wait) |
| wrr:q:ban-giam-hieu [v1, v2, v3, v4] |----&gt;| wrr:ring         |-------&gt;|  -&gt; HGET wrr:weights  |----&gt;|  (keep waiting &lt;= 4)   |
| wrr:q:clb-ai        [a1, a2, a3, a4] |----&gt;| [cntt, vip, ai]  |&lt;--re-  |  -&gt; LPOP x weight     |     |           |            |
+--------------------------------------+     +------------------+  push  +-----------------------+     |     1 Worker Pool      |
        ^ Admission cap (LLEN &lt; 10)          (dedup via wrr:in_ring)                                   +------------------------+</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Admission Control</span><span class="lz-t">Per-tenant Redis <code>LIST</code> cap</span><span class="lz-d">Lua checks <code>LLEN &lt; maxPending</code> before pushing into <code>wrr:q:&lt;tenant&gt;</code>. Excess bursts get rejected early (<code>429</code>) instead of filling Redis RAM.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Active Ring</span><span class="lz-t"><code>SADD in_ring</code> + <code>RPUSH ring</code></span><span class="lz-d">Only tenants with pending jobs sit in the ring. 10,000 idle tenants cost zero polling and zero connections.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Weighted Feeder</span><span class="lz-t">Atomic <code>HGET</code> + pop <code>weight</code></span><span class="lz-d">Lua reads weight from <code>wrr:weights</code> (VIP=2, Standard=1) and pops up to <code>weight</code> items. Keeps BullMQ buffer small (<code>waiting &lt;= 4</code>) so new tenants jump in within milliseconds.</span></div>
  <div class="lz-step"><span class="lz-k">4 · BullMQ Execution</span><span class="lz-t">One Worker pool runs safely</span><span class="lz-d">BullMQ handles locks, retries, backoff, and observability — zero per-user connection explosion.</span></div>
</div>

<p><em>Redis Cluster caveat for <code>POP_WRR_BATCH_LUA</code>:</em> because our demo script builds the mailbox key <code>"labflow:wrr:q:" .. tenantId</code> dynamically inside Lua instead of declaring every key in <code>KEYS[]</code>, it works on <strong>standalone Redis / Redis Sentinel</strong> with a coordinated feeder, but violates Redis Cluster's declared-keys rule (where keys may live on different hash slots). On Redis Cluster, either run a single-leader two-step pop passing the tenant key via <code>KEYS[1]</code>, or back the stage-1 backlog in PostgreSQL.</p>

<p>And what if you DO use static priority bands in a single BullMQ queue and want to stop low-priority jobs from starving? Add a periodic <strong>Priority Aging Sweep</strong> — but watch out for a subtle trap: BullMQ's <code>ZSET :prioritized</code> is sorted by <em>ascending priority number</em>, so a starved <code>priority: 10</code> job sits at the <strong>tail</strong> of the ZSET! Calling only <code>queue.getPrioritized(0, 50)</code> returns the first 50 jobs (the highest-priority ones) and will completely miss starved jobs whenever &gt;50 higher-priority jobs sit ahead of them. Therefore, you must either <strong>paginate through the entire <code>:prioritized</code> ZSET</strong> in chunks (collecting candidates first, then calling <code>await job.changePriority({ priority: 1 })</code>, as in Demo 4 Part B for small/medium queues), or — for large queues with tens of thousands of jobs — maintain a <strong>dedicated secondary Redis <code>ZSET</code> indexed by enqueue <code>timestamp</code></strong> so the sweeper fetches only jobs older than your SLA via <code>ZRANGEBYSCORE</code> in <code>O(log N + k)</code>.</p>

<p>Let us run both mechanisms live in <strong>Demo 4</strong> (<code>chay/job-5-3-uu-tien/04-weighted-fair-round-robin-va-aging.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-3-uu-tien/04-weighted-fair-round-robin-va-aging.mjs (core excerpt)</span>
<span class="tok-comment">// Part A: Weighted Round-Robin pop (atomic Lua reads weight from HASH KEYS[3]; standalone Redis)</span>
const batch = await redis.eval(POP_WRR_BATCH_LUA, 3, RING_KEY, IN_RING_KEY, WEIGHTS_KEY);
for (const raw of batch[1]) {
  await qExec.add('exec-task', JSON.parse(raw));
}

<span class="tok-comment">// Part B: Paginated Priority Aging Sweep (scans full :prioritized ZSET so tail jobs are not missed)</span>
const PAGE = 50;
const toPromote = [];
for (let start = 0; ; start += PAGE) {
  const page = await qAging.getPrioritized(start, start + PAGE - 1);
  if (page.length === 0) break;
  const now = Date.now();
  for (const job of page) {
    if (now - job.timestamp &gt;= 100 &amp;&amp; job.priority &gt; 1) toPromote.push(job);
  }
  if (page.length &lt; PAGE) break;
}
for (const job of toPromote) await job.changePriority({ priority: 1 });</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — exact aging milliseconds vary slightly across runs):</p>

<div class="out">=== PHAN A: WEIGHTED ROUND-ROBIN DISPATCHER + ADMISSION CONTROL ===
  Admission control (tran 10/tenant): khoa-cntt nhan=10, tu choi (429)=2
  Trong so xoay vong: ban-giam-hieu=2, clb-ai=1, khoa-cntt=1
  Thu tu bom vao BullMQ (18 job, 1 queue + 1 worker duy nhat):
    cntt-1 -&gt; vip-1 -&gt; vip-2 -&gt; ai-1 -&gt; cntt-2 -&gt; vip-3 -&gt; vip-4 -&gt; ai-2 -&gt; cntt-3
    -&gt; ai-3 -&gt; cntt-4 -&gt; ai-4 -&gt; cntt-5 -&gt; cntt-6 -&gt; cntt-7 -&gt; cntt-8 -&gt; cntt-9 -&gt; cntt-10
  Vi tri hoan tat job cuoi cung cua tung tenant (trong 18 job):
    ban-giam-hieu (weight 2, 4 job) xong o thu tu #7/18
    clb-ai        (weight 1, 4 job) xong o thu tu #12/18
    khoa-cntt     (weight 1, 10 job) xong o thu tu #18/18

=== PHAN B: PRIORITY AGING CHONG BO DOI (changePriority) ===
  [Aging Sweep] old-report-1 da cho 123ms -&gt; nang priority 10 -&gt; 1
  Thu tu chay sau aging: old-report-1(p=1) -&gt; mid-1(p=3) -&gt; mid-2(p=3) -&gt; mid-3(p=3) -&gt; mid-4(p=3)
  =&gt; old-report-1 (goc priority=10) duoc thang hang len 1 va chay DAU TIEN sau khi quet phan trang het :prioritized!</div>

<p>Read Part A and Part B carefully: in Part A, Admission Control rejected <code>khoa-cntt</code>'s 2 excess jobs immediately at the door, and the Weighted Round-Robin feeder delivered a textbook schedule (<code>cntt-1 → vip-1 → vip-2 → ai-1 → cntt-2 → vip-3 → vip-4 → ai-2 → ...</code>) using <strong>one single BullMQ queue and one Worker</strong>: <code>ban-giam-hieu</code> (weight 2) finished all 4 jobs at rank <strong>#7/18</strong>, <code>clb-ai</code> (weight 1) finished at <strong>#12/18</strong>, and <code>khoa-cntt</code> drained cleanly at <strong>#18/18</strong>. In Part B, paginating across <code>:prioritized</code> found <code>old-report-1</code> (originally <code>priority: 10</code> at the tail of the ZSET) after 123 ms, promoted it to <code>priority: 1</code>, and ran it first!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Crash gap between <code>LPOP</code> and <code>qExec.add()</code> in a naive two-stage feeder.</strong> Look closely at Demo 4 Part A: <code>LPOP</code> removes and returns an item from the head of a Redis <code>LIST</code> immediately, and then Node.js calls <code>await qExec.add(...)</code>. If the feeder process is killed with <code>SIGKILL</code> in the 1 millisecond between those two steps, those popped payloads vanish! Also, if multiple worker containers call <code>pumpFairFeeder()</code> at once, coordinate them (e.g. a single leader feeder) so you do not over-fill the buffer. <strong>How to harden it for production:</strong> either (1) replace <code>LPOP</code> with <code>LMOVE</code> — a single atomic Redis command that moves the item into a backup staging list — paired with a <strong>lease</strong> (a time-limited claim timestamp so a background reaper restores items if the feeder crashes before calling <code>qExec.add()</code> and deleting the staged copy), (2) store the tenant backlog in PostgreSQL using a <strong>transactional outbox</strong> (a DB table written inside the same SQL transaction as business data, then relayed to BullMQ by a leader feeder so no job is ever lost — see Chapter 6), or (3) use native broker-level fairness (BullMQ Pro Groups or Amazon SQS fair queues, launched by AWS in July 2025 for Standard queues using <code>MessageGroupId</code>).</p></div>

<h3>4. Choosing the right fairness architecture — a practical decision table</h3>
<p>Do not over-engineer a student project or a 20-user MVP with a two-stage Lua dispatcher if two dedicated queues already solve 100% of your problem. Use this decision table to pick the simplest architecture that matches your real workload:</p>

<table>
  <thead>
    <tr>
      <th>Architecture</th>
      <th>Best for</th>
      <th>Redis connections / cost</th>
      <th>Limits &amp; watch-outs</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Single queue + static <code>priority</code></strong></td>
      <td>Tiny apps with 2–3 internal job classes, low burst volume, fast uniform jobs</td>
      <td>1 Queue + 1 Worker pool; <code>ZSET :prioritized</code> is <code>O(log N)</code></td>
      <td>Noisy neighbor at same priority still blocks; risk of starvation without aging; non-preemptive active slots</td>
    </tr>
    <tr>
      <td><strong>2. Dedicated queues by workload/tier (Bulkhead)</strong></td>
      <td><strong>Default starting point</strong> for most Node.js backends (<code>interactive</code>, <code>standard</code>, <code>bulk</code>, optional <code>vip</code>)</td>
      <td>Small fixed set (3–10 queues) — very low connection overhead</td>
      <td>Does not separate two noisy tenants inside the <em>same</em> tier; never create unbounded queue-per-user workers</td>
    </tr>
    <tr>
      <td><strong>3. Dynamic Tenant Penalty Priority (Pattern A)</strong></td>
      <td>Moderate multi-tenant apps (10–500 tenants) sharing one queue in BullMQ 5 OSS</td>
      <td>1 Queue + 1 Worker + 1 small <code>STRING</code> counter per active tenant</td>
      <td>Always use <code>priority &gt;= 1</code>; must decrement on both terminal success &amp; failure + TTL safety; one tenant can still grab all active slots at <code>t=0</code> if concurrency is high</td>
    </tr>
    <tr>
      <td><strong>4. Two-Stage Weighted Round-Robin + Admission Cap (Pattern B)</strong></td>
      <td>Multi-tenant SaaS on BullMQ 5 OSS needing strict per-tenant weights + pending RAM cap</td>
      <td>1 BullMQ Queue + lightweight Redis <code>LIST</code> per active tenant (0 idle connections)</td>
      <td>More moving parts; must close the <code>LPOP → add</code> crash gap with staging list or DB backing; run feeder carefully across replicas</td>
    </tr>
    <tr>
      <td><strong>5. BullMQ Pro Groups / Amazon SQS fair queues</strong></td>
      <td>Large SaaS where team budget prefers built-in broker-level multi-tenant fairness (Amazon SQS fair queues launched July 2025 for Standard queues via <code>MessageGroupId</code>)</td>
      <td>Paid BullMQ Pro license or managed AWS SQS (<a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Lesson 7.2</a>). Note: <strong>Apache Kafka</strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a>) is <em>not</em> a built-in fair queue — it splits by partition/key, so tenants sharing a partition still block each other unless you isolate partitions or throttle consumers</td>
      <td>Extra cost or operational complexity; still need admission control at API edge</td>
    </tr>
  </tbody>
</table>

<p>Notice one more companion weapon you will master right next in <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Lesson 5.4 (Batching work)</a>: if one faculty wants to notify 1,000 students, you do not have to dump 1,000 individual jobs at once — chunking work into batches and feeding them gradually pairs naturally with dedicated bulk queues and admission caps.</p>

<h3>5. "What if…" scenarios, real-world lessons from cuongthai.com, and the attacker's angle</h3>

<h4>Four "What if…" scenarios to think through before production</h4>
<ol>
  <li><strong>What if a 60-second video/PDF job is ALREADY active when a <code>priority: 1</code> OTP arrives?</strong> Because BullMQ workers are non-preemptive, that OTP sits in <code>:prioritized</code> for up to 60 seconds! If all worker slots are busy with slow jobs, priority cannot save you. Put fast interactive jobs in their own dedicated queue with their own worker slots.</li>
  <li><strong>What if <code>khoa-cntt</code> grabs all 6 active slots of a shared queue at <code>t = 0</code> before anyone else arrives?</strong> Even Dynamic Penalty Priority only orders <em>waiting</em> jobs — once 6 jobs of <code>khoa-cntt</code> enter <code>:active</code>, <code>clb-ai</code> arriving at <code>t = 50 ms</code> waits until one finishes. Fix: add a <strong>per-tenant active concurrency cap</strong> (e.g. max 2 active slots per tenant out of 6) using an atomic Redis counter (<a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js Lesson 12.4</a>); if a tenant exceeds 2 active jobs, defer cleanly with <code>job.moveToDelayed(Date.now() + jitterMs, token)</code> + <code>throw new DelayedError()</code> (without burning <code>attemptsMade</code>, just like <a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">Lesson 3.4</a>).</li>
  <li><strong>What if Round-Robin makes latency fair, yet one noisy tenant keeps enqueueing 50,000 jobs faster than workers can drain?</strong> Round-Robin protects <em>other tenants' wait time</em>, NOT your Redis RAM! Without <strong>Admission Control</strong> (a hard cap on pending jobs per tenant at enqueue time, as in Demo 4 Part A), that single tenant will trigger Redis <code>OOM</code> under <code>maxmemory-policy noeviction</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">see Lesson 8.3</a>) and crash enqueueing for EVERYONE.</li>
  <li><strong>What if you mix <code>queue.add(name, data)</code> (default <code>priority: 0</code>) with <code>queue.add(name, data, { priority: 1 })</code> in a fair queue?</strong> Every unprioritized job goes into <code>LIST :wait</code> and is popped <em>before</em> <code>ZSET :prioritized</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Lesson 1.4</a>)! Your lowest-importance forgotten job accidentally becomes higher priority than VIP <code>priority: 1</code>. Always set a <code>defaultJobOptions: { priority: 50 }</code> on any queue that uses priorities.</li>
</ol>

<div class="callout warn"><p><strong>⚠️ Real-world public incidents — shared queue starvation &amp; Redis backlog lockup:</strong></p>
<ul>
  <li><strong>Scribd Engineering — Sidekiq shared <code>default</code> queue starvation (Dec 2020, <em>"Learning from incidents: getting Sidekiq ready to serve a billion jobs"</em>, Scribd Technology blog):</strong> A large batch of multi-hour podcast-import jobs was enqueued into the generic shared <code>default</code> Sidekiq (Redis-backed) queue instead of an isolated bulk queue. Workers across all servers picked up those heavy imports and starved critical higher-priority application jobs. The incident went unnoticed for ~6 hours until an internal user spotted the backlog in the Sidekiq Web UI alongside customer complaints (~7 hours total degradation). <strong>Prevention:</strong> Scribd cleared the offending jobs via a Redis script, added Datadog queue-latency alerts and worker dashboards, and enforced strict queue separation (bulkheads) for heavy batch imports.</li>
  <li><strong>Slack Engineering — Redis job queue memory-exhaustion lockup (Dec 2017, updated June 2020, <em>"Scaling Slack's Job Queue"</em>, <code>slack.engineering</code>):</strong> When database contention slowed job execution, backlogs filled Slack's Redis job queue to its memory ceiling — creating a catch-22 where Redis could neither enqueue new jobs nor even dequeue existing ones (because moving jobs internally still required free memory). <strong>Prevention:</strong> Slack put durable storage (Kafka) in front of a bounded Redis execution tier via a rate-limited relay — the exact bounded-buffer + admission-control philosophy behind Pattern B!</li>
</ul></div>

<div class="note-ct"><p><strong>Real-world workload isolation on cuongthai.com:</strong> Because <code>cuongthai.com</code> runs Next.js, Express, PostgreSQL, and Redis on a single 6 GB RAM VPS, uncontrolled background jobs can starve interactive users or drain budgets. Its AI gateway enforces multi-layer isolation by design: (1) <strong>workload separation</strong> — background/machine-reading tasks are routed to cheaper models while interactive user chat uses better models, and automated morning background generators default to <strong>OFF</strong>; (2) <strong>two-tier daily budget caps</strong> — a <em>soft cap</em> cuts background jobs first so interactive users keep working uninterrupted, while a <em>hard cap</em> stops everything; and (3) <strong>per-user daily token caps</strong> plus inbound anti-spam limits (questions/minute, questions/day, and questions/day per IP).</p></div>

<h4>🕵️ Attacker's angle: Priority Spoofing &amp; Noisy-Neighbor Application DoS</h4>
<p>How does an attacker abuse a shared multi-user queue?</p>
<ul>
  <li><strong>Priority Spoofing:</strong> A sloppy API route accepts <code>priority</code> or <code>tier</code> from <code>req.body</code> (or a client-modifiable query param) and passes it straight into <code>queue.add(..., { priority: req.body.priority })</code>. An attacker submits 5,000 spam jobs with <code>priority: 0</code> or <code>priority: 1</code> and starves every real user on the site!</li>
  <li><strong>Noisy-Neighbor DoS (Queue Flooding):</strong> Using a free account (or a few automated student accounts), an attacker repeatedly triggers expensive bulk actions (PDF export, report generation, batch invite) to flood the shared worker pool and exhaust Redis memory or downstream API quotas.</li>
</ul>
<p><strong>Four-layer defense:</strong> (1) <strong>Never trust client-supplied priority or tenant ID</strong> — always derive <code>tenantId</code> and tier strictly from verified server-side session/JWT claims (<a href="/courses/authentication/learn?lessonSlug=auth-9-4-nhieu-tenant">Authentication Lesson 9.4 — Multi-tenant boundaries</a>); (2) enforce <strong>inbound rate limits</strong> at Express/nginx (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design Lesson 5.3</a>) AND <strong>per-tenant pending caps</strong> (Admission Control) before calling <code>queue.add()</code>; (3) isolate interactive vs bulk traffic into <strong>dedicated queues</strong> so a bulk flood cannot touch login OTPs or booking confirmations; and (4) alert on queue wait time per priority/tier (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>).</p>

<h3>6. 🏢 How companies do it in production</h3>
<p>Across SaaS companies and outsourcing teams (like Node.js backend teams at FPT Software building multi-tenant portals for schools, hospitals, or e-commerce), fairness and priorities follow five concrete practices:</p>
<ul>
  <li><strong>Clear queue naming by domain + lane:</strong> Use explicit names like <code>labflow-notify-interactive</code>, <code>labflow-notify-standard</code>, <code>labflow-notify-bulk</code>, and <code>labflow-notify-enterprise</code>. Never name queues <code>q1</code>, <code>q2</code>, or create dynamic per-user queues with dedicated workers.</li>
  <li><strong>Back-of-the-envelope capacity budgeting before deploy:</strong> Always check the math for peak bursts. <em>Assumptions:</em> your worker container has 12 total concurrent slots for notification/PDF jobs averaging 100 ms each (120 jobs/s total capacity). You split the pool as <code>interactive: 6</code> (60 jobs/s), <code>standard: 4</code> (40 jobs/s), and <code>bulk: 2</code> (20 jobs/s). When the IT Faculty dumps 2,000 bulk jobs at 08:00 AM, <code>bulk</code> drains in <code>2,000 / 20 = 100 seconds</code>, while <code>interactive</code> still serves 60 OTPs/s at ~100 ms latency without a single hiccup! Plug in your own p95 job duration and peak burst count to size your pools.</li>
  <li><strong>Separate worker deployments for heavy vs light lanes:</strong> If <code>bulk</code> runs CPU-heavy PDF rendering or Sharp/FFmpeg work, run its worker in a separate Docker container with its own CPU/RAM limits so a memory spike in <code>bulk</code> cannot OOM-kill the <code>interactive</code> worker process!</li>
  <li><strong>Noisy-tenant incident runbook:</strong> (1) Identify the top offending <code>tenantId</code> from structured logs or job sampling (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>); (2) check <code>queue.getCountsPerPriority([...])</code> and per-queue waiting counts to confirm whether interactive traffic is affected; (3) pause or lower concurrency on ONLY the <code>bulk</code> lane (or lower the offending tenant's weight/pending cap) without touching <code>interactive</code>; (4) move offending backlog to a quarantine queue if needed and contact the tenant or fix the looping client bug.</li>
  <li><strong>PR review checklist for any multi-user queue:</strong> (1) Is <code>priority</code> derived exclusively on the server? (2) Does every prioritized queue set a non-zero <code>defaultJobOptions.priority</code>? (3) Are interactive jobs separated from bulk bursts into dedicated queues? (4) Is there a per-tenant pending cap (admission control) to protect Redis RAM? (5) Is there a mechanism (dedicated capacity or aging sweep) guaranteeing low-priority jobs cannot starve forever?</li>
</ul>

<p>Below is an illustrative production TypeScript router combining server-derived lanes, Redis admission control, and non-zero priority defaults <em>(this snippet is illustrative and not executed directly in this lesson because it integrates Express auth middleware and environment-specific Redis connections; all underlying BullMQ and Redis Lua mechanics were executed and verified in Demos 2, 3, and 4 above)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// fair-queue-router.ts — Production pattern: Bulkhead lanes + atomic Lua Admission Cap + releaseSlot</span>
import { Queue } from 'bullmq';
import type Redis from 'ioredis';

type JobKind = 'otp' | 'booking_confirm' | 'reminder' | 'bulk_export';
type TenantTier = 'standard' | 'enterprise';
type Lane = 'interactive' | 'standard' | 'bulk' | 'vip';

interface EnqueueInput {
  tenantId: string;   <span class="tok-comment">// ALWAYS from verified JWT/session, never req.body</span>
  tier: TenantTier;   <span class="tok-comment">// ALWAYS from DB/subscription record</span>
  kind: JobKind;
  payload: Record&lt;string, unknown&gt;;
}

<span class="tok-comment">// Per-lane caps so flooding bulk NEVER locks the tenant out of interactive login OTPs</span>
const ADMISSION_LIMIT: Record&lt;TenantTier, Record&lt;Lane, number&gt;&gt; = {
  standard:   { interactive: 20, standard: 100, bulk: 200,  vip: 0 },
  enterprise: { interactive: 50, standard: 500, bulk: 2000, vip: 500 },
};

<span class="tok-comment">// Atomic check-and-increment: eliminates GET -&gt; INCR race under concurrent requests</span>
const ADMIT_AND_INCR_LUA = &#96;
  local cur = tonumber(redis.call("GET", KEYS[1]) or "0")
  local limit = tonumber(ARGV[1])
  local ttl = tonumber(ARGV[2])
  if cur &gt;= limit then return -1 end
  local nextVal = redis.call("INCR", KEYS[1])
  redis.call("EXPIRE", KEYS[1], ttl)
  return nextVal
&#96;;

const SAFE_DECR_LUA = &#96;
  local cur = tonumber(redis.call("GET", KEYS[1]) or "0")
  if cur &lt;= 1 then redis.call("DEL", KEYS[1]); return 0
  else return redis.call("DECR", KEYS[1]) end
&#96;;

export class FairNotifyRouter {
  constructor(
    private readonly redis: Redis,
    private readonly queues: Record&lt;Lane, Queue&gt;,
  ) {}

  private pickLane(input: EnqueueInput): Lane {
    if (input.kind === 'otp' || input.kind === 'booking_confirm') return 'interactive';
    if (input.tier === 'enterprise') return 'vip';
    if (input.kind === 'bulk_export') return 'bulk';
    return 'standard';
  }

  async enqueue(input: EnqueueInput) {
    <span class="tok-comment">// 1. Route server-side, then atomically check + reserve an admission slot for THIS lane</span>
    const lane = this.pickLane(input);
    const pendingKey = &#96;labflow:admission:&#36;{lane}:&#36;{input.tenantId}&#96;;
    const limit = ADMISSION_LIMIT[input.tier][lane];
    const pending = Number(await this.redis.eval(ADMIT_AND_INCR_LUA, 1, pendingKey, String(limit), '3600'));
    if (pending === -1) {
      throw new Error('TENANT_QUEUE_QUOTA_EXCEEDED'); <span class="tok-comment">// Map to HTTP 429 at controller</span>
    }

    <span class="tok-comment">// 2. Enqueue into the isolated bulkhead queue (roll back counter if queue.add throws)</span>
    try {
      const data = { ...input.payload, tenantId: input.tenantId, lane };
      if (lane === 'bulk') {
        const priority = Math.min(Math.max(1, pending), 2_097_151); <span class="tok-comment">// NEVER 0!</span>
        return await this.queues.bulk.add(input.kind, data, { priority });
      }
      return await this.queues[lane].add(input.kind, data);
    } catch (err) {
      await this.releaseSlot(lane, input.tenantId);
      throw err;
    }
  }

  <span class="tok-comment">// MUST be called in each Worker's terminal 'completed' and final 'failed' handlers!</span>
  async releaseSlot(lane: Lane, tenantId: string) {
    await this.redis.eval(SAFE_DECR_LUA, 1, &#96;labflow:admission:&#36;{lane}:&#36;{tenantId}&#96;);
  }
}</code></pre>

<h3>7. 🎯 What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "One customer clicks 'Export 10,000 reports' and suddenly login OTP emails for every other user are delayed by 20 minutes. What is your first architectural fix?"</strong>
    <ul>
      <li><em>Sample answer:</em> Split the single shared queue into at least two <strong>dedicated queues (bulkheads)</strong> with separate worker pools: <code>email-interactive</code> (OTP, booking confirmations) and <code>report-bulk</code> (batch exports). That gives interactive jobs dedicated concurrency so a 10,000-report surge can never block OTPs, and lets you monitor and scale each lane independently.</li>
      <li><em>Follow-up "Why?":</em> "Why not just raise <code>concurrency</code> from 5 to 50 on the single shared queue?" → Because 10,000 bulk jobs STILL fill all 50 slots immediately (head-of-line blocking continues) AND 50 parallel heavy report jobs will crush your database, CPU, or third-party API rate limit.</li>
      <li><em>Common mistake:</em> Suggesting only <code>priority: 1</code> on OTP inside the same queue without noting that slow active bulk jobs still block workers (non-preemptive) and a bulk <code>429</code> pause freezes the whole queue.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 yr] "Why shouldn't we create one BullMQ Queue and one Worker per user to guarantee perfect fairness? And if we do use <code>priority</code> inside one queue, what two traps must we avoid?"</strong>
    <ul>
      <li><em>Sample answer:</em> Every BullMQ <code>Worker</code> maintains its own blocking Redis connection and stalled-check timer; creating thousands of per-user workers exhausts Redis <code>maxclients</code> and server RAM. Inside a single prioritized queue, avoid: (1) mixing default <code>priority: 0</code> (<code>LIST :wait</code>) with <code>priority: 1</code> (<code>ZSET :prioritized</code>), because <code>0</code> runs BEFORE <code>1</code>; and (2) strict priority starvation where continuous high-priority jobs freeze low-priority jobs forever (mitigate with dedicated capacity or priority aging).</li>
      <li><em>Follow-up "Why?":</em> "How can you detect priority starvation in BullMQ 5 programmatically?" → Call <code>queue.getCountsPerPriority([1, 5, 10])</code> to see whether lower bands are growing, and track the oldest waiting job timestamp in lower bands by <strong>paginating to the tail</strong> of <code>queue.getPrioritized(start, end)</code> (remember: <code>getPrioritized(0, 50)</code> only returns the highest-priority jobs at the front of the ZSET, missing starved jobs at the tail!) or querying a secondary timestamp-ordered Redis <code>ZSET</code> via <code>ZRANGEBYSCORE</code>.</li>
      <li><em>Common mistake:</em> Thinking a BullMQ Queue with 0 jobs costs zero connections even when a <code>Worker</code> is attached to it — an idle <code>Worker</code> STILL holds blocking Redis connections.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–2 yrs] "Your multi-tenant SaaS has 500 companies sharing the exact same heavy report-generation pipeline on BullMQ 5 OSS (no Pro Groups). How do you stop one company from starving the other 499?"</strong>
    <ul>
      <li><em>Sample answer:</em> Combine three layers: (1) <strong>Admission control</strong> at enqueue time capping pending jobs per tenant so no single tenant can OOM Redis; (2) <strong>Fair scheduling</strong> — either <em>Dynamic Tenant Penalty Priority</em> (<code>priority = clamp(base + pending[tenant], 1, 2097151)</code>) for a quick drop-in, or a <em>Two-Stage Weighted Round-Robin Fair Dispatcher</em> (lightweight per-tenant Redis lists + active ring feeding a small bounded BullMQ execution queue) for strict weights and zero priority-counter drift; and (3) a <strong>per-tenant active concurrency cap</strong> (deferring overflow via <code>moveToDelayed</code> + <code>DelayedError</code>) so one tenant cannot occupy all active worker slots at once.</li>
      <li><em>Follow-up "Why?":</em> "What durability risk exists in a two-stage Redis List → BullMQ feeder?" → If the feeder crashes between <code>LPOP</code> and <code>queue.add()</code>, that job is lost; harden it with <code>LMOVE</code> to a leased staging list or back it with a PostgreSQL outbox table.</li>
      <li><em>Common mistake:</em> Focusing only on dequeue order (Round-Robin) while forgetting admission control — leaving Redis RAM completely exposed to a single flooding tenant.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ yrs] "Design a multi-tenant background job platform for Free, Pro, and Enterprise tiers with distinct p95 latency SLAs, guaranteed non-starvation for Free, protection against noisy-neighbor attacks, and shared third-party API limits."</strong>
    <ul>
      <li><em>Sample answer:</em> Start with <strong>tiered bulkhead queues</strong> (<code>interactive</code> shared across tiers with strict server-side routing, plus isolated <code>enterprise</code>, <code>pro</code>, and <code>free</code> background pools sized proportionally to SLA — e.g. weighted container/concurrency ratios so Free always makes guaranteed progress). Inside <code>pro</code> and <code>free</code>, enforce per-tenant fairness (Weighted Round-Robin or Dynamic Penalty Priority + per-tenant active concurrency cap + priority aging sweep). At the API edge, derive tenant/tier strictly from verified auth tokens, apply inbound rate limits and per-tenant pending quotas, and separate third-party provider rate limiters (or soft/hard shared daily quota budgets, reserving headroom for interactive/Enterprise). Instrument per-tier and per-priority queue latency histograms so noisy tenants trigger targeted throttling rather than global outages.</li>
      <li><em>Follow-up "Why?":</em> "What if one Enterprise customer itself becomes a noisy neighbor to other Enterprise customers?" → Give very large Enterprise contracts dedicated capacity or apply per-tenant concurrency caps even inside the Enterprise pool, backed by contractual burst limits.</li>
      <li><em>Common mistake:</em> Putting all three tiers in one queue with static priority 1/5/10 and one global rate limiter — causing Free starvation, non-preemptive blocking of Enterprise jobs, and global freezes whenever Free triggers a third-party 429.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/job-5-3-uu-tien/01-noisy-neighbor-va-starvation.mjs</code>. In Part A, change the constant <code>BULK_COUNT</code> from <code>20</code> to <code>40</code> (<code>TOTAL_JOBS_A</code> derives from <code>BULK_COUNT</code> automatically so completion never hangs) and observe how <code>sv-minh</code> and <code>sv-lan</code>'s wait time nearly doubles (linearly with the noisy neighbor's burst). Then in Part B, change <code>LOW_SLOW_MS</code> from <code>120</code> to <code>250</code> and confirm <code>vip-1</code>'s wait time jumps past <code>220ms</code> even though it has <code>priority: 1</code>.</li>
  <li>Run <code>node chay/job-5-3-uu-tien/02-hang-doi-rieng-bulkhead.mjs</code>. Change the constant <code>BULK_COUNT</code> from <code>20</code> to <code>40</code> (<code>totalExpected</code> updates automatically so the script will not hang) and re-run — verify that <code>lf-53-interactive</code> still holds <code>sv-minh</code>/<code>sv-lan</code>'s average wait around ~15–25 ms regardless of how big the bulk queue grows, while <code>lf-53-bulk</code> (with 1 dedicated slot) stretches from ~740 ms to ~1,450 ms!</li>
  <li>Run <code>node chay/job-5-3-uu-tien/03-dynamic-priority-cong-bang.mjs</code>. Deliberately introduce the classic Lesson 1.4 bug by changing <code>Math.max(1, tierBase + pendingCount)</code> to pass <code>0</code> for <code>khoa-cntt</code>'s jobs (e.g. <code>const priority = tenantId === 'khoa-cntt' ? 0 : ...</code>), re-run, and inspect <code>getCountsPerPriority([0, 1, 2, 3, 12])</code> — confirm all 12 <code>khoa-cntt</code> jobs land in bucket <code>"0"</code> (<code>LIST :wait</code>) and starve <code>clb-ai</code> and <code>clb-iot</code> all over again! Then revert it back to <code>&gt;= 1</code>.</li>
  <li>Run <code>node chay/job-5-3-uu-tien/04-weighted-fair-round-robin-va-aging.mjs</code>. In Part A, change <code>TENANT_WEIGHTS</code> to give <code>ban-giam-hieu: 3</code> and lower <code>khoa-cntt</code>'s <code>maxPending</code> admission cap from <code>10</code> to <code>6</code>; verify <code>khoa-cntt</code> accepts 6 and rejects 6 (<code>429</code>), and <code>ban-giam-hieu</code> finishes even earlier. In Part B, raise the aging threshold from <code>100</code> to <code>500</code> ms and watch <code>old-report-1(p=10)</code> drop back to the very end (confirming the paginated aging sweep was what saved it from starvation).</li>
</ol>
<p><strong>Done when:</strong> Demo 1 shows linear latency growth for small tenants under FIFO and non-preemptive blocking past 220 ms for <code>vip-1</code>; Demo 2 holds interactive average wait around ~15–25 ms even at 40 bulk jobs while bulk scales linearly on its 1 dedicated slot; Demo 3 reproduces and fixes the <code>priority: 0</code> trap via <code>getCountsPerPriority</code>; and Demo 4 confirms both the <code>6 accepted / 6 rejected</code> admission cap and aging toggle.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Noisy Neighbor</span><span class="v">A single heavy user or tenant whose job burst saturates shared queue/worker capacity and degrades latency for everyone else.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking</span><span class="v">Fast or urgent jobs trapped waiting behind a long backlog of earlier jobs in a shared FIFO queue.</span></div>
  <div class="kv"><span class="k">Priority Starvation</span><span class="v">Low-priority jobs waiting indefinitely because higher-priority jobs keep arriving continuously.</span></div>
  <div class="kv"><span class="k">Non-Preemptive Worker</span><span class="v">A worker that always finishes its current active job before checking for higher-priority waiting jobs.</span></div>
  <div class="kv"><span class="k">Bulkhead / Dedicated Queues</span><span class="v">Isolating distinct workload classes or tiers into separate queues with separate worker concurrency pools.</span></div>
  <div class="kv"><span class="k">Weighted Round-Robin (Fair Queuing)</span><span class="v">Rotating across active tenants so each receives turns proportional to its weight without creating per-tenant workers.</span></div>
  <div class="kv"><span class="k">Priority Aging</span><span class="v">Periodically boosting the priority (via <code>changePriority()</code>) of long-waiting jobs so they can never starve forever.</span></div>
  <div class="kv"><span class="k">Admission Control</span><span class="v">Capping how many pending jobs a single tenant may enqueue before rejecting excess bursts (e.g. HTTP <code>429</code>) to protect Redis RAM.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>FIFO is fair per-job, not per-user: one noisy neighbor dumping a large burst causes severe head-of-line blocking for every small tenant sharing that queue.</li>
  <li>BullMQ's built-in <code>priority</code> option does not solve multi-user fairness on its own — same-priority tenants still block each other, continuous high-priority traffic causes starvation, and active jobs are never preempted.</li>
  <li>Make <strong>dedicated queues (bulkheads)</strong> your default first defense: split fast interactive work (OTP, confirmations) from heavy bulk work with separate worker pools, but keep the number of queues small and bounded (never spawn one Worker per user).</li>
  <li>When hundreds of tenants share the same workload class in BullMQ 5 OSS, apply <strong>Dynamic Tenant Penalty Priority</strong> (always <code>priority &gt;= 1</code>, never <code>0</code>) or a <strong>Two-Stage Weighted Round-Robin Fair Dispatcher</strong> with lightweight Redis lists feeding one bounded BullMQ execution queue.</li>
  <li>Pair fair scheduling with <strong>Admission Control</strong> (atomic Lua per-tenant pending caps to protect Redis RAM), <strong>Priority Aging</strong> (paginated <code>getPrioritized()</code> sweeps or a secondary timestamp index + <code>changePriority()</code> so tail jobs are not missed), and server-derived priority/tier so attackers cannot spoof priority.</li>
  <li>Next up in <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Lesson 5.4 (Batching work)</a>: how to chunk 1,000 bulk notifications cleanly and report progress without flooding your queues.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation — Priorities &amp; Queues</span><span class="lc-sub">Official reference on prioritized jobs, <code>getCountsPerPriority()</code>, <code>changePriority()</code>, and separating queues vs BullMQ Pro Groups.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Code (GitHub)</span><span class="lc-sub">Inspect <code>moveJobFromPrioritizedToActive.lua</code>, <code>getCountsPerPriority-4.lua</code>, and <code>changePriority-7.lua</code> verified in this lesson.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Redis <code>LIST</code>, <code>SET</code>, <code>ZSET</code>, and atomic Lua scripts powering both BullMQ queues and our fair round-robin dispatcher.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">AWS SQS Developer Guide</span><span class="lc-sub">Compare BullMQ OSS fairness patterns against managed cloud queue isolation and multi-tenant queueing concepts (previews Lesson 7.2).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · Luồng việc, giới hạn tần suất và ưu tiên</span>
<h2>Công bằng và ưu tiên giữa người dùng: chống "hàng xóm ồn ào", tách hàng đợi riêng và chia suất worker công bằng</h2>
<p class="lead">Chuyện một người dùng bấm "Xuất 10.000 chứng nhận" tuyệt đối không được phép làm treo email xác nhận đặt phòng của toàn bộ người dùng còn lại. Vậy mà trong một hàng đợi FIFO (vào trước ra trước) dùng chung, đó lại chính xác là điều xảy ra — và chỉ gắn thêm tuỳ chọn <code>priority</code> (độ ưu tiên) của BullMQ vào cùng một hàng đợi cũng không giải quyết được (thậm chí ưu tiên cứng còn đẻ ra lỗi thứ hai: bỏ đói việc hạng thấp). Trong bài này bạn sẽ đo trực tiếp cả hai hiện tượng <strong>hàng xóm ồn ào (Noisy Neighbor)</strong> lẫn <strong>nạn bỏ đói (Priority Starvation)</strong> trên BullMQ 5.81.6, cô lập tải bằng <strong>hàng đợi riêng theo mô hình vách ngăn (Bulkhead)</strong>, tránh bẫy bùng nổ kết nối khi tạo mỗi người dùng một Worker, và tự tay dựng hai kiến trúc chia công bằng đa khách hàng (multi-tenant) trên BullMQ 5 mã nguồn mở — <strong>Ưu tiên phạt động theo tenant (Dynamic Tenant Penalty Priority)</strong> và <strong>Bộ điều phối xoay vòng có trọng số hai tầng (Weighted Round-Robin Fair Dispatcher)</strong> kèm kiểm soát đầu vào (Admission Control) và <strong>tăng ưu tiên theo tuổi chờ (Priority Aging)</strong> — cho dự án <strong>LabFlow Notify</strong>.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá trước trên web (bài này không giảng lại phần nền):</p>
<ul>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js — Bài 13.4: Lịch trình</a> — nhập môn tuỳ chọn <code>priority</code> trong BullMQ (số nhỏ chạy trước, không ngắt ngang job đang chạy).</li>
  <li><a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-2-lap-lich">Hệ điều hành — Bài 3.2: Lập lịch CPU</a> — khái niệm nền tảng về FIFO, Round-Robin, lập lịch ưu tiên và nạn bỏ đói.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">Thiết kế API — Bài 5.3: Giới hạn tần suất và hạn mức</a> — chặn tần suất chiều đi vào ở cửa HTTP API.</li>
</ul>
<p>Bài này tập trung trọn vẹn vào bài toán <strong>công bằng giữa nhiều người dùng / nhiều đơn vị (multi-tenant fairness) trong BullMQ 5</strong>: chuyện gì xảy ra khi một người dùng chiếm trọn hàng đợi ở <em>cùng</em> mức ưu tiên, vì sao tách hàng đợi riêng là lớp phòng thủ đầu tiên, và cách thiết kế điều phối công bằng cho hàng trăm tenant bằng BullMQ 5 OSS.</p></div>

<p>Nếu cần ôn nhanh cơ chế bên trong của <code>priority</code> trong BullMQ 5 (cái bẫy <code>priority: 0</code> trong <code>LIST :wait</code> chen trước <code>ZSET :prioritized</code>, điểm số 53-bit, <code>changePriority()</code>) hoặc giới hạn tần suất chiều gọi đi trước khi đọc tiếp, hãy xem lại <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Bài 1.4 (Trễ, ưu tiên và tuỳ chọn job)</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2 (Hàng đợi giới hạn tần suất cho API bên thứ ba)</a>.</p>

<h3>1. Bài toán "hàng xóm ồn ào" (Noisy Neighbor) — và hình ảnh siêu thị một hàng thanh toán</h3>
<p>Hãy hình dung một siêu thị có hai quầy thu ngân nhưng cùng đón khách từ <strong>một hàng xếp FIFO duy nhất</strong>. Đúng 08:00 sáng, Khách A (Khoa CNTT trên LabFlow) đẩy ra hai xe hàng chất cao 80 món đồ (đợt xuất chứng nhận hàng loạt). Năm giây sau, Khách B (sinh viên Minh) và Khách C (sinh viên Lan) bước tới, mỗi bạn chỉ cầm đúng một chai nước (một email xác nhận đặt phòng lab). Dù hàng FIFO đối xử "bình đẳng" với từng món hàng, Minh và Lan vẫn phải đứng chôn chân chờ quét xong cả 80 món của Khách A. Trong hệ thống phân tán, Khách A là một <strong>hàng xóm ồn ào (Noisy Neighbor)</strong>, còn cảnh Minh và Lan bị kẹt phía sau gọi là <strong>chặn đầu hàng (Head-of-Line Blocking)</strong>.</p>

<p>Hình ảnh siêu thị đó phơi bày một sự thật mà gần như lập trình viên backend nào cũng vấp lần đầu khi vận hành hàng đợi dùng chung: <strong>FIFO công bằng theo từng job, KHÔNG công bằng theo từng người dùng.</strong> Nếu Khoa CNTT đẩy 1.000 job và sinh viên Minh đẩy 1 job ở cùng mức ưu tiên, FIFO sẵn sàng cho Khoa CNTT đi hết 1.000 lượt rồi mới tới lượt đầu tiên của Minh.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms</span><span class="lz-t">Hàng xóm ồn ào xả đầy <code>:wait</code></span><span class="lz-d"><code>khoa-cntt</code> nạp 20 job nặng (mỗi job 35 ms) vào hàng đợi dùng chung duy nhất <code>lf-53-fifo-shared</code>.</span></div>
  <div class="lz-step"><span class="lz-k">t = +15 ms</span><span class="lz-t">Người dùng nhỏ bước vào</span><span class="lz-d"><code>sv-minh</code> và <code>sv-lan</code> mỗi bạn gửi 2 job xác nhận đặt phòng siêu nhẹ (10 ms) — nằm tuốt cuối danh sách <code>:wait</code>.</span></div>
  <div class="lz-step"><span class="lz-k">t = 0..350 ms</span><span class="lz-t">Worker bị một tenant khoá kín</span><span class="lz-d">Cả hai suất worker (<code>concurrency: 2</code>) cắm đầu chạy hết 20 job của <code>khoa-cntt</code>. Hai sinh viên nhỏ không nhúc nhích.</span></div>
  <div class="lz-step"><span class="lz-k">t = +360 ms</span><span class="lz-t">Độ trễ bùng nổ vì chặn đầu hàng</span><span class="lz-d">Một email chỉ cần 10 ms chạy phải chờ ~360–371 ms (gấp hơn 35 lần thời gian làm thật). Nhân lên 20.000 job cùng tốc độ (35 ms/job trên 2 suất) là phải chờ ~6 phút (350 giây) — còn nếu mỗi job nặng ~180 ms thì chờ hơn 30 phút.</span></div>
</div>

<p>Giờ giả sử có người nghĩ cách "chữa cháy": đặt khách VIP hay việc khẩn ở <code>priority: 1</code>, còn người dùng thường ở <code>priority: 10</code> trong <em>cùng một</em> hàng đợi. Ngay lập tức hai lỗi kiến trúc mới lộ mặt (y hệt đánh đổi trong lập lịch CPU ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-2-lap-lich">Hệ điều hành Bài 3.2 — Lập lịch CPU</a>):</p>
<ol>
  <li><strong>Nạn bỏ đói vì ưu tiên cứng (Priority Starvation):</strong> Bên trong <code>moveJobFromPrioritizedToActive.lua</code> của BullMQ 5, worker luôn gọi <code>ZPOPMIN :prioritized</code> — lệnh Redis nguyên tử rút phần tử có điểm số nhỏ nhất ra khỏi <code>ZSET</code> (tập hợp tự động sắp xếp theo điểm số). Miễn là <code>priority: 1</code> cứ đổ vào liên tục, các job <code>priority: 10</code> sẽ nằm đóng băng vô thời hạn.</li>
  <li><strong>Không ngắt ngang job đang chạy (Non-Preemptive Blocking):</strong> Worker BullMQ <em>không bao giờ</em> cắt ngang một job đang ở trạng thái <code>:active</code>. Nếu một job báo cáo chậm (<code>priority: 10</code>) vừa kịp chiếm suất worker trước đó 5 ms, kể cả OTP <code>priority: 1</code> vẫn phải ngồi chờ job chậm đó chạy xong!</li>
</ol>

<p>Hãy chứng minh cả hai hiện tượng bằng số đo chạy thật ở <strong>Demo 1</strong> (<code>chay/job-5-3-uu-tien/01-noisy-neighbor-va-starvation.mjs</code>). Ở Phần A, <code>khoa-cntt</code> đổ 20 job (35 ms/job) vào 1 queue FIFO (<code>concurrency: 2</code>), sau 15 ms <code>sv-minh</code> và <code>sv-lan</code> gửi mỗi bạn 2 job nhẹ (10 ms). Ở Phần B, 1 job chậm <code>priority: 10</code> (120 ms) và 2 job thường <code>priority: 10</code> vào queue <code>concurrency: 1</code>, sau đó 6 job VIP <code>priority: 1</code> nhỏ giọt mỗi 25 ms trong khi ta soi trực tiếp <code>queue.getCountsPerPriority([0, 1, 10])</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-3-uu-tien/01-noisy-neighbor-va-starvation.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Phần A: khoa-cntt xả BULK_COUNT=20 job (35ms/job); sau 15ms sv-minh &amp; sv-lan gửi 2 job nhẹ (10ms)</span>
const BULK_COUNT = 20;
const TOTAL_JOBS_A = BULK_COUNT + 4; <span class="tok-comment">// Tham số hoá để khi đổi BULK_COUNT điều kiện dừng tự khớp</span>
await qFifo.addBulk(Array.from({ length: BULK_COUNT }, (_, i) =&gt; ({
  name: 'export-cert',
  data: { tenant: 'khoa-cntt', label: &#96;cntt-&#36;{i + 1}&#96;, workMs: 35, enqueuedAt: Date.now() },
})));

<span class="tok-comment">// Phần B: 1 job ưu tiên thấp chạy chậm (120ms) đã vào :active + 2 job thấp chờ, trong lúc 6 job VIP ập tới</span>
await qStarve.add('slow-report', { label: 'low-slow-1', workMs: 120, enqueuedAt: Date.now() }, { priority: 10 });
await qStarve.add('normal-email', { label: 'low-2', workMs: 20, enqueuedAt: Date.now() }, { priority: 10 });
await qStarve.add('normal-email', { label: 'low-3', workMs: 20, enqueuedAt: Date.now() }, { priority: 10 });
<span class="tok-comment">// ... sau 20ms, 6 job priority:1 tới liên tiếp; soi số job từng hạng qua getCountsPerPriority()</span>
const counts = await qStarve.getCountsPerPriority([0, 1, 10]);</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — số mili-giây có thể lệch nhẹ giữa các lần chạy; trên máy bạn dùng Node 22 LTS chạy thẳng <code>node chay/job-5-3-uu-tien/01-noisy-neighbor-va-starvation.mjs</code>):</p>

<div class="out">=== PHAN A: NOISY NEIGHBOR (HANG XOM ON AO) TRONG 1 QUEUE FIFO ===
  khoa-cntt (20 job x 35ms): cho trung binh=179ms, max=349ms
  sv-minh   (2 job  x 10ms): cho trung binh=360ms, max=360ms
  sv-lan    (2 job  x 10ms): cho trung binh=371ms, max=371ms
  =&gt; Chi can 10ms de xu ly, nhung sv-minh &amp; sv-lan phai xep sau toan bo 20 job cua khoa-cntt (Head-of-Line Blocking).

=== PHAN B: PRIORITY STARVATION (BO DOI) &amp; KHONG NGAT NGANG ===
  Soi getCountsPerPriority([0, 1, 10]) luc dang dong: {"0":0,"1":3,"10":2}
  Thu tu thuc thi thuc te:
    - low-slow-1(p=10, cho=4ms, luc=+4ms)
    - vip-1(p=1, cho=103ms, luc=+126ms)
    - vip-2(p=1, cho=103ms, luc=+152ms)
    - vip-3(p=1, cho=102ms, luc=+178ms)
    - vip-4(p=1, cho=103ms, luc=+205ms)
    - vip-5(p=1, cho=102ms, luc=+230ms)
    - vip-6(p=1, cho=102ms, luc=+257ms)
    - low-2(p=10, cho=283ms, luc=+284ms)
    - low-3(p=10, cho=304ms, luc=+305ms)
  =&gt; Hai he qua: (1) vip-1 van phai cho low-slow-1 chay xong 120ms (khong ngat ngang);
                 (2) low-2 &amp; low-3 bi bo doi den tan cuoi khi het sach vip-1..vip-6.</div>

<p>Đọc kỹ hai con số đáng giật mình trong output trên: ở Phần A, <code>sv-minh</code> và <code>sv-lan</code> chỉ cần 10 ms xử lý nhưng phải chờ tới <strong>360–371 ms</strong>. Còn ở Phần B, hãy nhìn <code>vip-1</code>: dù mang ưu tiên cao nhất (<code>p=1</code>), nó vẫn phải chờ <strong>103 ms</strong> vì <code>low-slow-1</code> đã kịp vào worker — trong khi <code>low-2</code> và <code>low-3</code> bị bỏ đói tới tận cuối cùng sau khi cả 6 job VIP chạy xong! Cũng hãy chú ý hàm <code>queue.getCountsPerPriority([0, 1, 10])</code> (đã kiểm chứng trong <code>getCountsPerPriority-4.lua</code> của BullMQ 5.81.6: gọi <code>LLEN :wait</code> cho <code>0</code> và <code>ZCOUNT :prioritized</code> theo từng khoảng điểm số) — đó chính là máy chụp X-quang giúp bạn phát hiện nạn bỏ đói trên production.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng thêm tuỳ chọn <code>priority</code> là giải quyết xong bài toán công bằng giữa người dùng.</strong> <code>priority</code> tĩnh chỉ sắp xếp thứ tự <em>loại việc</em> bên trong một hàng đợi. Nó thua ở cả ba chỗ: (1) hai người dùng cùng hạng ưu tiên thì người xả 10.000 job vẫn chặn đầu hàng người kia; (2) nếu việc ưu tiên cao đổ vào liên tục thì việc hạng thấp chết đói mãi mãi; và (3) một job hạng thấp chạy chậm đang ở <code>:active</code> vẫn khoá chặt worker trước mặt job ưu tiên cao. <strong>Cách tránh:</strong> tách các nhóm tải khác nhau ra <strong>hàng đợi riêng</strong> trước tiên (Mục 2), sau đó mới bổ sung điều phối công bằng theo tenant khi nhiều người dùng nằm chung một nhóm tải (Mục 3).</p></div>

<h3>2. Giải pháp nền tảng nhất: Hàng đợi riêng (Dedicated Queues / Bulkhead) theo loại tải và hạng dịch vụ</h3>
<p>Quay lại siêu thị. Ngoài đời thật, siêu thị xử lý người mua 2 xe đầy đồ như thế nào để không làm kẹt người mua 1 chai nước? Họ KHÔNG bảo nhân viên thu ngân đi sắp xếp lại thứ tự trong một hàng duy nhất. Họ mở hẳn <strong>Quầy thanh toán nhanh ("≤ 10 sản phẩm")</strong> có nhân viên thu ngân riêng, tách rời khỏi <strong>Quầy xe hàng lớn</strong>!</p>

<p>Trong kiến trúc phần mềm, mô hình này gọi là <strong>Vách ngăn kín nước (Bulkhead)</strong> — lấy cảm hứng từ các khoang kín nước dưới đáy tàu biển: một khoang bị ngập nước thì vách ngăn giữ cho phần còn lại của con tàu không chìm. Với BullMQ, vách ngăn nghĩa là <strong>nhiều hàng đợi riêng đi kèm các nhóm worker riêng (hoặc suất <code>concurrency</code> tách biệt)</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k"><code>lf-interactive</code> (Làn siêu tốc)</span><span class="lz-v">Việc người dùng đang ngồi nhìn màn hình chờ: mã OTP đăng nhập, xác nhận đặt phòng lab, đặt lại mật khẩu. Dữ liệu nhỏ, chạy nhanh (&lt; 200 ms), cấp nhiều suất worker riêng (vd 60% tổng suất). Báo động ngay nếu hàng chờ &gt; 20.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>lf-standard</code> (Làn tiêu chuẩn)</span><span class="lz-v">Việc nền thông thường: thông báo nhắc lịch, nén ảnh thu nhỏ, đồng bộ webhook. Độ trễ chấp nhận vài giây tới 1 phút, cấp suất worker trung bình (vd 25–30% tổng suất).</span></div>
  <div class="lz-layer"><span class="lz-k"><code>lf-bulk</code> (Làn xe tải hàng loạt)</span><span class="lz-v">Việc nặng hoặc xả theo đợt lớn: Khoa xuất chứng nhận hàng loạt, bản tin 1.000 sinh viên, báo cáo PDF ban đêm. Cấp suất worker riêng nhỏ hơn (vd 10–15%) để xả đều đặn mà không bao giờ đụng tới làn siêu tốc.</span></div>
  <div class="lz-layer"><span class="lz-k"><code>lf-vip</code> (Làn ưu tiên hợp đồng — tuỳ chọn)</span><span class="lz-v">Một làn nhỏ có giới hạn dành riêng cho nhóm khách hàng doanh nghiệp trả phí SLA riêng hoặc thông báo khẩn cấp từ Ban giám hiệu.</span></div>
</div>

<p>Hàng đợi riêng ăn đứt kiểu nhồi chung một hàng đợi rồi gắn <code>priority</code> trên bốn mặt thực tế:</p>
<ol>
  <li><strong>Cô lập năng lực tuyệt đối (hết sạch lỗi job chậm chặn job khẩn):</strong> Dù 20 job xuất PDF mất 30 giây đang chiếm kín <code>lf-bulk</code>, các worker của <code>lf-interactive</code> thậm chí không thèm ngó sang <code>lf-bulk</code> và luôn trống suất sẵn sàng cho mã OTP tiếp theo.</li>
  <li><strong>Đảm bảo tiến độ cho mọi làn (không bao giờ bỏ đói):</strong> Vì <code>lf-bulk</code> có suất <code>concurrency</code> riêng, việc hàng loạt vẫn tiến triển đều đặn ngay cả khi làn siêu tốc đang đông — nó chỉ bị điều tiết tốc độ, không bao giờ đứng im về 0.</li>
  <li><strong>Độc lập rate limit và retry:</strong> Nhớ lại <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>: lệnh <code>queue.rateLimit(ms)</code> đóng băng <em>toàn bộ</em> một hàng đợi. Tách hàng đợi giúp mã <code>429</code> từ đợt gửi bản tin không bao giờ làm đóng băng email OTP!</li>
  <li><strong>Mở rộng (scale) và cảnh báo độc lập:</strong> Lúc cao điểm, bạn chỉ cần tăng số container worker của riêng <code>lf-interactive</code> trong Docker/Kubernetes mà không tốn RAM cho worker bulk, và đặt ngưỡng cảnh báo độ trễ riêng từng hàng đợi (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">xem Bài 8.1</a>).</li>
</ol>

<p>Hãy so sánh <strong>công bằng tuyệt đối</strong> ở <strong>Demo 2</strong> (<code>chay/job-5-3-uu-tien/02-hang-doi-rieng-bulkhead.mjs</code>) với <strong>đúng y nguyên 24 job</strong> của Demo 1 Phần A (20 job nặng 35 ms của <code>khoa-cntt</code> + 4 job nhẹ 10 ms của <code>sv-minh</code> và <code>sv-lan</code>) VÀ <strong>đúng y nguyên tổng ngân sách 2 suất worker</strong> — chia đôi thành <code>1 interactive + 1 bulk</code> (khi cần mở thêm làn <code>lf-vip</code> ở production, bạn cấp thêm suất worker riêng cho làn đó):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-3-uu-tien/02-hang-doi-rieng-bulkhead.mjs (trích đoạn lõi)</span>
const BULK_COUNT = 20;
const INTERACTIVE_COUNT = 4;
const totalExpected = BULK_COUNT + INTERACTIVE_COUNT;

const qInteractive = new Queue('lf-53-interactive', { connection, prefix: PREFIX });
const qBulk        = new Queue('lf-53-bulk',        { connection, prefix: PREFIX });

<span class="tok-comment">// Cùng tổng concurrency = 2 như Demo 1 Phần A, tách thành 1 suất bulk + 1 suất interactive</span>
wBulk        = new Worker('lf-53-bulk',        makeHandler('bulk'),        { connection, prefix: PREFIX, concurrency: 1 });
wInteractive = new Worker('lf-53-interactive', makeHandler('interactive'), { connection, prefix: PREFIX, concurrency: 1 });</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — số mili-giây có thể lệch nhẹ giữa các lần chạy):</p>

<div class="out">=== DEMO 2: TACH HANG DOI RIENG (BULKHEAD) — CUNG TONG 2 SUAT WORKER ===
  So sanh cong bang voi Demo 1 Phan A: cung 24 job, cung tong concurrency=2 (chia 1 interactive + 1 bulk)
  Luc sv-minh &amp; sv-lan gui job: lf-53-bulk dang con 19 job cho trong :wait

=== KET QUA DO DO TRE CHO THEO LAN (TONG CONCURRENCY = 2) ===
  lf-53-interactive (sv-minh/lan, 4 job, conc=1): cho TB=18ms, max=34ms, xong het luc +71ms
  lf-53-bulk        (khoa-cntt, 20 job, conc=1)  : cho TB=358ms, max=702ms, xong het luc +740ms
  =&gt; Cung 2 suat: interactive giam cho tu ~360ms xuong TB 18ms; doi lai bulk con 1 suat nen xong luc +740ms (~2x so voi 2 suat) — vach ngan la danh doi co chu dich!</div>

<p>Đặt Demo 1 Phần A cạnh Demo 2 trên <em>cùng đúng 2 suất worker</em> để thấy cả hai mặt của vách ngăn: ngay tại khoảnh khắc <code>lf-53-bulk</code> vẫn còn 19 job nặng nằm chờ trong <code>:wait</code>, thời gian chờ trung bình của <code>sv-minh</code> và <code>sv-lan</code> rơi từ <strong>360–371 ms</strong> xuống còn <strong>18 ms</strong> (cao nhất <strong>34 ms</strong> — giảm độ trễ tệ nhất hơn <strong>10 lần</strong> và độ trễ trung bình <strong>~20 lần</strong>!), cả 4 job interactive xong gọn ở mốc <code>+71 ms</code> mà <em>không cần tăng thêm một suất worker nào</em>. Và hãy nhìn rõ cái giá đánh đổi — vách ngăn <strong>không miễn phí</strong>: vì <code>lf-53-bulk</code> giờ chỉ có <code>concurrency: 1</code> (thay vì chiếm trọn cả 2 suất như Demo 1), 20 job bulk của <code>khoa-cntt</code> hoàn tất ở mốc <strong>+740 ms</strong> (chậm gấp ~2 lần so với ~350–380 ms khi chạy 2 suất). Nếu muốn làn bulk xả nhanh hơn hoặc thêm làn <code>lf-vip</code>, bạn phải chủ động cấp thêm suất worker.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tạo "mỗi người dùng một Queue + một Worker" (Queue-per-User explosion).</strong> Sau khi thấy Demo 2 quá hiệu quả, rất nhiều bạn nảy ra ý tưởng: <em>"Thế mình cứ gọi <code>new Worker('queue-user-' + userId, ...)</code> cho từng người dùng cho công bằng tuyệt đối!"</em> Đừng bao giờ làm vậy khi số người dùng tăng không giới hạn! Mỗi đối tượng <code>Worker</code> của BullMQ đều giữ riêng một kết nối Redis chặn chờ (chạy lệnh <code>BZPOPMIN</code> trên khoá <code>:marker</code> của hàng đợi — đã kiểm trực tiếp trong <code>worker.js</code> của BullMQ 5.81.6) kèm bộ đếm kiểm tra job treo và bộ nhớ quản lý. Nếu LabFlow có 5.000 sinh viên, bật 5.000 Worker đồng nghĩa với hơn 5.000 kết nối Redis đứng chờ — đâm thẳng vào trần <code>maxclients</code> của Redis và thổi bay RAM trên một VPS 6 GB như <code>cuongthai.com</code>. <strong>Nguyên tắc vàng:</strong> hàng đợi BullMQ riêng chỉ dành cho <strong>một tập nhỏ, cố định các nhóm tải hoặc hạng dịch vụ</strong> (thường 3–10 hàng đợi, thêm tối đa vài khách hàng Enterprise có hợp đồng riêng) — TUYỆT ĐỐI không tạo Worker vô hạn theo từng user.</p></div>

<h3>3. Khi hàng trăm người dùng CÙNG nằm trong một hàng đợi: hai kiến trúc chia công bằng trong BullMQ 5 OSS</h3>
<p>Hàng đợi riêng giải quyết gọn bài toán <em>interactive vs bulk</em> và <em>VIP vs thường</em>. Bây giờ hãy đối mặt câu hỏi khó hơn của hệ thống đa khách hàng (multi-tenant): giả sử LabFlow có <strong>200 câu lạc bộ và khoa</strong> (hoặc sản phẩm SaaS công ty bạn có <strong>500 doanh nghiệp</strong>) cùng gửi <em>cùng một loại job</em> vào <code>lf-bulk</code> (chẳng hạn <code>render-report</code>). Bạn không thể tạo 200 Worker riêng — nhưng nếu <code>khoa-cntt</code> đổ 500 báo cáo lúc 08:00 sáng, thì <code>clb-ai</code> (chỉ có 3 báo cáo) và <code>clb-iot</code> (3 báo cáo) VẪN bị chôn phía sau <code>khoa-cntt</code> trong chính <code>lf-bulk</code>!</p>

<p>Trước hết, cần phân biệt rạch ròi giữa hai phiên bản BullMQ (đã kiểm chứng trực tiếp trong mã nguồn <code>node_modules/bullmq@5.81.6</code>): <strong>BullMQ Pro</strong> (bản thương mại trả phí) có sẵn tính năng <em>Groups</em> hỗ trợ xoay vòng (round-robin) tự động theo nhóm, concurrency theo nhóm và rate limit theo nhóm. <strong>BullMQ 5 OSS</strong> (bản mã nguồn mở miễn phí ta đang học) <em>không</em> có sẵn Groups. Vậy các đội kỹ sư Node.js giải bài toán công bằng đa tenant trên BullMQ 5 OSS như thế nào? Dưới đây là hai mẫu thiết kế thực chiến bạn dựng được ngay hôm nay bằng BullMQ 5 + Redis.</p>

<h4>Mẫu A — Ưu tiên phạt động theo tenant (Dynamic Tenant Penalty Priority)</h4>
<p>Ý tưởng cực kỳ gọn nhẹ, không cần thêm tiến trình mới, chỉ thêm một bộ đếm Redis cho mỗi tenant đang có việc: mỗi lần <code>tenantId</code> nạp một job, ta chạy <code>INCR labflow:fair:pending:&lt;tenantId&gt;</code> (gắn thêm <code>EXPIRE</code> an toàn) rồi đặt <code>priority</code> của job tăng dần theo số job tenant đó đang tồn đọng:</p>
<p><code>priority = Math.min(Math.max(1, tierBase + pendingCount), 2_097_151)</code></p>
<ul>
  <li><code>khoa-cntt</code> nạp 12 job → lần lượt nhận priority <code>1, 2, 3, ..., 12</code>.</li>
  <li><code>clb-ai</code> nạp 3 job ngay sau → nhận priority <code>1, 2, 3</code>.</li>
  <li><code>clb-iot</code> nạp 3 job ngay sau → nhận priority <code>1, 2, 3</code>.</li>
</ul>
<p>Vì BullMQ luôn lấy số ưu tiên nhỏ nhất trước — và trong cùng một mức ưu tiên thì chạy theo thứ tự FIFO nhờ <strong>điểm số 53-bit</strong> (BullMQ nén <code>(priority &lt;&lt; 32) + counter</code> vào đúng một số nguyên 53-bit trong <code>:prioritized</code>, nên số priority nhỏ hơn luôn đứng trước và cùng priority thì giữ nguyên thứ tự đến trước chạy trước; xem <a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Bài 1.4</a>) — hàng đợi tự động đan xen đều như chia bài: job #1 của cả ba đơn vị (<code>p=1</code>) chạy trước, rồi tới job #2 (<code>p=2</code>), rồi job #3 (<code>p=3</code>), và sau khi hai câu lạc bộ nhỏ xong xuôi thì <code>khoa-cntt</code> mới xả nốt job #4–#12! Nhớ hai quy tắc sống còn: (1) <strong>luôn giữ <code>priority &gt;= 1</code></strong> (tuyệt đối không để <code>0</code> kẻo job rơi vào <code>LIST :wait</code> và chen trước <code>priority: 1</code>); và (2) giảm bộ đếm an toàn bằng script Lua (để không tụt xuống số âm sau khi hết TTL) ở <em>cả hai</em> nhánh kết thúc cuối cùng (thành công lẫn thất bại hẳn).</p>

<p>Chạy thật <strong>Demo 3</strong> (<code>chay/job-5-3-uu-tien/03-dynamic-priority-cong-bang.mjs</code>) với <code>concurrency: 1</code> để nhìn tận mắt từng bước đan xen:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-3-uu-tien/03-dynamic-priority-cong-bang.mjs (trích đoạn lõi)</span>
const SAFE_DECR_LUA = &#96;
  local cur = tonumber(redis.call("GET", KEYS[1]) or "0")
  if cur &lt;= 1 then redis.call("DEL", KEYS[1]); return 0
  else return redis.call("DECR", KEYS[1]) end
&#96;;

async function enqueueWithFairPenalty(queue, tenantId, label, workMs, tierBase = 0) {
  const key = &#96;labflow:fair:pending:&#36;{tenantId}&#96;;
  const pendingCount = await redis.incr(key);
  await redis.expire(key, 120); <span class="tok-comment">// TTL dự phòng chống kẹt bộ đếm vĩnh viễn nếu crash</span>
  const priority = Math.min(Math.max(1, tierBase + pendingCount), 2_097_151); <span class="tok-comment">// CẤM DÙNG 0!</span>
  await queue.add('render-report', { tenantId, label, workMs, enqueuedAt: Date.now() }, { priority });
  return priority;
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — số mili-giây có thể lệch nhẹ giữa các lần chạy):</p>

<div class="out">=== DEMO 3: DYNAMIC TENANT PENALTY PRIORITY TRONG 1 QUEUE ===
  Priority duoc gan luc nap:
    khoa-cntt (12 job): [1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11, 12]
    clb-ai    (3 job) : [1, 2, 3]
    clb-iot   (3 job) : [1, 2, 3]
  getCountsPerPriority([0, 1, 2, 3, 12]) truoc khi bat worker: {"0":0,"1":3,"2":3,"3":3,"12":1}

  Thu tu chay (18 job, concurrency=1):
    cntt-1(p=1) -&gt; ai-1(p=1) -&gt; iot-1(p=1) -&gt; cntt-2(p=2) -&gt; ai-2(p=2) -&gt; iot-2(p=2) -&gt; cntt-3(p=3) -&gt; ai-3(p=3) -&gt; iot-3(p=3)
    -&gt; cntt-4(p=4) -&gt; cntt-5(p=5) -&gt; cntt-6(p=6) -&gt; cntt-7(p=7) -&gt; cntt-8(p=8) -&gt; cntt-9(p=9) -&gt; cntt-10(p=10) -&gt; cntt-11(p=11) -&gt; cntt-12(p=12)

  Thoi gian cho thuc te (tong ~495ms):
    clb-ai    (3 job): TB=113ms, max=193ms
    clb-iot   (3 job): TB=140ms, max=219ms
    khoa-cntt (12 job): TB=288ms, max=457ms
  Bo dem pending sau khi xa sach: [null,null,null] (da don sach, khong lech)</div>

<p>Nhìn dòng vết thực thi đẹp như sách giáo khoa: <code>cntt-1 → ai-1 → iot-1 → cntt-2 → ai-2 → iot-2 → cntt-3 → ai-3 → iot-3 → cntt-4..12</code>! Dù <code>khoa-cntt</code> đã nạp xong cả 12 job TRƯỚC khi hai câu lạc bộ kia gửi yêu cầu, <code>clb-ai</code> và <code>clb-iot</code> vẫn đi vèo qua với độ trễ trung bình 113–140 ms thay vì nằm chờ sau toàn bộ 12 job kia — và mọi bộ đếm Redis quay về <code>null</code> sạch sẽ sau khi xả xong. <strong>Chốt cần nhớ để không hiểu nhầm:</strong> <code>priority</code> là <strong>ảnh chụp một lần đúng lúc gọi <code>queue.add()</code></strong> — nó KHÔNG tự giảm xuống cho các job đã nằm sẵn trong <code>:prioritized</code> khi các job trước chạy xong hoặc khi tenant khác rảnh. Ví dụ: ngay khi <code>cntt-1 (p=1)</code> chạy xong, bộ đếm của <code>khoa-cntt</code> giảm từ <code>12</code> xuống <code>11</code>, nhưng <code>cntt-2..12</code> vẫn giữ nguyên <code>p=2..12</code>; nếu lúc đó <code>khoa-cntt</code> nạp thêm <code>cntt-13</code>, lệnh <code>INCR</code> tăng bộ đếm <code>11 → 12</code> nên <code>cntt-13</code> cũng nhận <code>p=12</code> (chạy sau <code>cntt-12</code> theo thứ tự FIFO). <em>Lưu ý khi lên production:</em> trong demo này mọi job đều thành công; ở app thật, hãy giảm bộ đếm ở <strong>kết cục cuối cùng</strong> — cả <code>worker.on('completed')</code> lẫn <code>worker.on('failed')</code> (chỉ khi <code>job.attemptsMade &gt;= (job.opts.attempts ?? 1)</code> hoặc gặp <code>UnrecoverableError</code>) để một job retry 3 lần không bị trừ bộ đếm 3 lần!</p>

<h4>Mẫu B — Bộ điều phối xoay vòng có trọng số hai tầng (Weighted Round-Robin) + Kiểm soát đầu vào (Admission Control) + Priority Aging</h4>
<p>Mẫu A cài rất nhanh, nhưng ở quy mô lớn có hai điểm hạn chế: (1) <code>ZSET :prioritized</code> của BullMQ tốn <code>O(log N)</code> mỗi lần chèn/lấy (vì Redis Sorted Set phải duy trì toàn bộ <code>N</code> job đang chờ theo thứ tự điểm số — độ phức tạp logarit theo số job, chậm hơn thao tác <code>O(1)</code> hằng số của một Redis <code>LIST</code> thường) và nếu bộ đếm lệch thì thứ hạng bị sai tạm thời; (2) khó chia tỉ lệ thông lượng chính xác kiểu VIP gấp 2× hay 3× người dùng thường, đồng thời chưa chặn được một tenant xả 50.000 job làm tràn RAM Redis.</p>

<p>Khi phục vụ hàng trăm tới hàng nghìn tenant trên BullMQ 5 OSS, bạn có thể dựng <strong>Bộ điều phối công bằng hai tầng (Two-Stage Fair Dispatcher)</strong> — lấy ý tưởng từ thuật toán <em>Weighted Fair Queuing (xếp hàng công bằng có trọng số)</em> trên router mạng và nhân hệ điều hành:</p>
<ol>
  <li><strong>Tầng 1 — Hộp thư Redis siêu nhẹ theo từng tenant (KHÔNG tốn thêm Worker!):</strong> Mỗi tenant có đúng một Redis <code>LIST</code> bình thường <code>labflow:wrr:q:&lt;tenantId&gt;</code> — một danh sách Redis chỉ tốn vài chục byte và <strong>0 kết nối TCP</strong>! Một script Lua nguyên tử (<a href="/courses/redis/learn?lessonSlug=rd-7-3-lua">Redis Bài 7.3 — Lua</a>) vừa thực thi <strong>Kiểm soát đầu vào (Admission Control)</strong> (<code>LLEN &gt;= maxPending</code> → từ chối ngay với mã <code>429</code> để một tenant không thể đốt cạn RAM Redis), vừa thêm job vào danh sách và ghi danh <code>tenantId</code> vào vòng xoay <code>labflow:wrr:ring</code> (chống ghi trùng nhờ Redis <code>SET</code> <code>labflow:wrr:in_ring</code>).</li>
  <li><strong>Tầng 2 — Bộ nạp xoay vòng có trọng số (Weighted Round-Robin Feeder) → MỘT hàng đợi thực thi BullMQ có bộ đệm nhỏ:</strong> Bảng trọng số được lưu trong một Redis <code>HASH</code> (<code>labflow:wrr:weights</code>, ví dụ <code>ban-giam-hieu = 2</code>, <code>clb-ai = 1</code>, <code>khoa-cntt = 1</code>). Chỉ một lệnh Lua duy nhất vừa rút tenant đầu vòng xoay, vừa đọc nguyên tử đúng <code>weight</code> của tenant đó bằng <code>HGET</code> (tránh hoàn toàn lỗi race giữa đọc trước và rút sau nếu nhiều worker cùng gọi feeder), rút tối đa <code>weight</code> job, đưa tenant về cuối vòng nếu vẫn còn việc, rồi bơm vào <strong>đúng một Queue BullMQ</strong> chỉ khi bộ đệm còn nhỏ (ví dụ <code>waiting &lt; 4</code>). Bạn vẫn giữ nguyên toàn bộ sức mạnh của BullMQ — lock, phát hiện stalled, retry, backoff, Bull Board — chỉ với MỘT nhóm Worker duy nhất!</li>
</ol>

<pre><code class="language-text">LIST rieng moi tenant (0 Worker them)        Vong xoay (LIST)           Feeder + Trong so (HASH)       Queue BullMQ (bo dem nho)
+--------------------------------------+     +------------------+        +-----------------------+     +------------------------+
| wrr:q:khoa-cntt     [c1, c2..c10]    |----&gt;|                  |        | Lua: LPOP ring        |     | lf-53-wrr-exec (:wait) |
| wrr:q:ban-giam-hieu [v1, v2, v3, v4] |----&gt;| wrr:ring         |-------&gt;|  -&gt; HGET wrr:weights  |----&gt;|  (giu waiting &lt;= 4)    |
| wrr:q:clb-ai        [a1, a2, a3, a4] |----&gt;| [cntt, vip, ai]  |&lt;--dua  |  -&gt; LPOP x weight     |     |           |            |
+--------------------------------------+     +------------------+  lai   +-----------------------+     |     1 Nhom Worker      |
        ^ Chan tran dau vao (LLEN &lt; 10)      (chong trung: wrr:in_ring)                                +------------------------+</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Kiểm soát đầu vào</span><span class="lz-t">Chặn trần mỗi <code>LIST</code> tenant</span><span class="lz-d">Lua kiểm <code>LLEN &lt; maxPending</code> trước khi đẩy vào <code>wrr:q:&lt;tenant&gt;</code>. Đợt xả vượt trần bị chặn sớm (<code>429</code>), bảo vệ RAM Redis.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Vòng xoay hoạt động</span><span class="lz-t"><code>SADD in_ring</code> + <code>RPUSH ring</code></span><span class="lz-d">Chỉ những tenant đang có việc mới nằm trong vòng xoay. 10.000 tenant rảnh rỗi tốn 0 lượt hỏi thăm và 0 kết nối.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Bộ nạp có trọng số</span><span class="lz-t"><code>HGET</code> nguyên tử + rút <code>weight</code></span><span class="lz-d">Lua đọc trọng số từ <code>wrr:weights</code> (VIP=2, Standard=1) và rút đúng <code>weight</code> job. Giữ đệm BullMQ thật nhỏ (<code>waiting &lt;= 4</code>) để tenant mới chen vào chỉ sau vài ms.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Thực thi BullMQ</span><span class="lz-t">Một nhóm Worker chạy bền vững</span><span class="lz-d">BullMQ lo lock, retry, backoff và giám sát — không bùng nổ kết nối theo số người dùng.</span></div>
</div>

<p><em>Lưu ý Redis Cluster cho <code>POP_WRR_BATCH_LUA</code>:</em> vì script minh hoạ tự ghép tên khoá <code>"labflow:wrr:q:" .. tenantId</code> bên trong Lua thay vì truyền sẵn toàn bộ khoá qua mảng <code>KEYS[]</code>, nó chạy đúng trên <strong>Redis đơn / Redis Sentinel</strong> với bộ nạp có điều phối, nhưng vi phạm quy ước khai báo khoá của Redis Cluster (nơi các khoá có thể nằm khác slot). Trên Redis Cluster, hãy chạy một leader feeder duy nhất theo hai bước (truyền khoá tenant qua <code>KEYS[1]</code>), hoặc đặt hàng chờ tầng 1 trong PostgreSQL.</p>

<p>Còn nếu bạn đang dùng hàng đợi <code>priority</code> tĩnh trong BullMQ và muốn ngăn job hạng thấp bị bỏ đói? Hãy chạy định kỳ một lượt quét <strong>Tăng ưu tiên theo tuổi chờ (Priority Aging)</strong> — nhưng lưu ý một cái bẫy rất dễ dính: <code>ZSET :prioritized</code> của BullMQ sắp theo <em>priority tăng dần</em>, nghĩa là các job <code>priority: 10</code> đang bị bỏ đói nằm ở <strong>cuối ZSET</strong>! Nếu chỉ gọi <code>queue.getPrioritized(0, 50)</code>, bạn chỉ lấy 50 job đầu (nhóm ưu tiên cao nhất) và sẽ bỏ sót sạch job bị bỏ đói ngay khi phía trước có hơn 50 job ưu tiên cao hơn. Vì vậy, bạn phải <strong>phân trang quét hết toàn bộ <code>:prioritized</code></strong> (gom danh sách ứng viên trước rồi mới gọi <code>await job.changePriority({ priority: 1 })</code> như Demo 4 Phần B cho hàng đợi nhỏ/vừa), hoặc — với hàng đợi lớn hàng chục nghìn job — duy trì một <strong><code>ZSET</code> phụ xếp theo <code>timestamp</code> lúc nạp</strong> để bộ quét lấy thẳng các job chờ lâu hơn ngưỡng SLA bằng <code>ZRANGEBYSCORE</code> trong <code>O(log N + k)</code>.</p>

<p>Chạy thật cả hai cơ chế trong <strong>Demo 4</strong> (<code>chay/job-5-3-uu-tien/04-weighted-fair-round-robin-va-aging.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-3-uu-tien/04-weighted-fair-round-robin-va-aging.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Phần A: Rút xoay vòng có trọng số (Lua đọc weight nguyên tử từ HASH KEYS[3]; Redis đơn)</span>
const batch = await redis.eval(POP_WRR_BATCH_LUA, 3, RING_KEY, IN_RING_KEY, WEIGHTS_KEY);
for (const raw of batch[1]) {
  await qExec.add('exec-task', JSON.parse(raw));
}

<span class="tok-comment">// Phần B: Quét Priority Aging có phân trang (quét hết :prioritized để không bỏ sót job ở cuối ZSET)</span>
const PAGE = 50;
const toPromote = [];
for (let start = 0; ; start += PAGE) {
  const page = await qAging.getPrioritized(start, start + PAGE - 1);
  if (page.length === 0) break;
  const now = Date.now();
  for (const job of page) {
    if (now - job.timestamp &gt;= 100 &amp;&amp; job.priority &gt; 1) toPromote.push(job);
  }
  if (page.length &lt; PAGE) break;
}
for (const job of toPromote) await job.changePriority({ priority: 1 });</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — thời gian chờ aging có thể lệch vài mili-giây giữa các lần chạy):</p>

<div class="out">=== PHAN A: WEIGHTED ROUND-ROBIN DISPATCHER + ADMISSION CONTROL ===
  Admission control (tran 10/tenant): khoa-cntt nhan=10, tu choi (429)=2
  Trong so xoay vong: ban-giam-hieu=2, clb-ai=1, khoa-cntt=1
  Thu tu bom vao BullMQ (18 job, 1 queue + 1 worker duy nhat):
    cntt-1 -&gt; vip-1 -&gt; vip-2 -&gt; ai-1 -&gt; cntt-2 -&gt; vip-3 -&gt; vip-4 -&gt; ai-2 -&gt; cntt-3
    -&gt; ai-3 -&gt; cntt-4 -&gt; ai-4 -&gt; cntt-5 -&gt; cntt-6 -&gt; cntt-7 -&gt; cntt-8 -&gt; cntt-9 -&gt; cntt-10
  Vi tri hoan tat job cuoi cung cua tung tenant (trong 18 job):
    ban-giam-hieu (weight 2, 4 job) xong o thu tu #7/18
    clb-ai        (weight 1, 4 job) xong o thu tu #12/18
    khoa-cntt     (weight 1, 10 job) xong o thu tu #18/18

=== PHAN B: PRIORITY AGING CHONG BO DOI (changePriority) ===
  [Aging Sweep] old-report-1 da cho 123ms -&gt; nang priority 10 -&gt; 1
  Thu tu chay sau aging: old-report-1(p=1) -&gt; mid-1(p=3) -&gt; mid-2(p=3) -&gt; mid-3(p=3) -&gt; mid-4(p=3)
  =&gt; old-report-1 (goc priority=10) duoc thang hang len 1 va chay DAU TIEN sau khi quet phan trang het :prioritized!</div>

<p>Đọc kỹ Phần A và Phần B: ở Phần A, lớp Kiểm soát đầu vào chặn ngay 2 job vượt trần của <code>khoa-cntt</code> ngay ngoài cửa, và bộ nạp Weighted Round-Robin chia nhịp chuẩn xác (<code>cntt-1 → vip-1 → vip-2 → ai-1 → cntt-2 → vip-3 → vip-4 → ai-2 → ...</code>) chỉ bằng <strong>đúng một Queue BullMQ và một Worker</strong>: <code>ban-giam-hieu</code> (trọng số 2) hoàn tất cả 4 job ở vị trí <strong>#7/18</strong>, <code>clb-ai</code> (trọng số 1) xong ở <strong>#12/18</strong>, còn <code>khoa-cntt</code> xả nốt sạch sẽ tới <strong>#18/18</strong>. Ở Phần B, vòng quét phân trang hết <code>:prioritized</code> đã tìm ra <code>old-report-1</code> (gốc <code>priority: 10</code> ở cuối ZSET) sau 123 ms chờ, thăng hạng nó lên <code>priority: 1</code> và cho chạy ĐẦU TIÊN!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Khoảng hở mất việc giữa <code>LPOP</code> và <code>qExec.add()</code> trong bộ nạp hai tầng viết đơn giản.</strong> Hãy soi thật kỹ Demo 4 Phần A: <code>LPOP</code> rút và xoá ngay phần tử khỏi đầu Redis <code>LIST</code>, rồi Node.js mới gọi <code>await qExec.add(...)</code>. Nếu tiến trình bộ nạp bị giết đột ngột bằng <code>SIGKILL</code> đúng trong 1 mili-giây nằm giữa hai lệnh đó, các job vừa <code>LPOP</code> sẽ bốc hơi! Ngoài ra, nếu nhiều container worker cùng gọi <code>pumpFairFeeder()</code> song song thì cần điều phối (vd một leader feeder duy nhất) để không bơm lố bộ đệm. <strong>Cách gia cố cho production:</strong> chọn một trong ba cách — (1) thay <code>LPOP</code> bằng <code>LMOVE</code> (lệnh Redis nguyên tử vừa rút vừa chuyển sang một danh sách tạm dự phòng trong đúng một bước) kết hợp với <strong>lease</strong> (quyền thuê việc có thời hạn kèm mốc hết hạn để một tiến trình dọn dẹp trả lại job nếu bộ nạp sập trước khi gọi <code>qExec.add()</code> và xoá bản tạm), (2) lưu hàng chờ ảo của tenant trong PostgreSQL bằng <strong>transactional outbox</strong> (một bảng CSDL ghi trong cùng giao dịch SQL với dữ liệu nghiệp vụ, rồi leader feeder đọc chuyển sang BullMQ để không bao giờ mất việc khi sập — Chương 6), hoặc (3) dùng tính năng công bằng có sẵn ở tầng broker (BullMQ Pro Groups hoặc Amazon SQS fair queues — được AWS ra mắt tháng 7/2025 cho Standard queues dựa trên <code>MessageGroupId</code>).</p></div>

<h3>4. Bảng chọn kiến trúc công bằng — đừng làm phức tạp khi không cần thiết</h3>
<p>Đừng lôi bộ điều phối Lua hai tầng vào một đồ án sinh viên hay app MVP mới có 20 người dùng khi chỉ cần tách hai hàng đợi riêng là đã giải quyết xong bài toán. Dùng bảng quyết định dưới đây để chọn kiến trúc đơn giản nhất khớp đúng tải thật của bạn:</p>

<table>
  <thead>
    <tr>
      <th>Kiến trúc</th>
      <th>Hợp nhất cho</th>
      <th>Kết nối Redis / chi phí</th>
      <th>Giới hạn &amp; điểm cần canh chừng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Một queue + <code>priority</code> tĩnh</strong></td>
      <td>App nhỏ có 2–3 nhóm việc nội bộ, tải thấp, thời gian chạy mỗi job đều và ngắn</td>
      <td>1 Queue + 1 nhóm Worker; <code>ZSET :prioritized</code> tốn <code>O(log N)</code></td>
      <td>Người dùng cùng hạng vẫn chặn đầu hàng nhau; dễ bỏ đói hạng thấp nếu thiếu aging; không ngắt ngang job đang chạy</td>
    </tr>
    <tr>
      <td><strong>2. Hàng đợi riêng theo loại tải / hạng (Bulkhead)</strong></td>
      <td><strong>Lựa chọn mặc định</strong> cho đa số backend Node.js (<code>interactive</code>, <code>standard</code>, <code>bulk</code>, thêm <code>vip</code> nếu có)</td>
      <td>Tập nhỏ cố định (3–10 queue) — tốn rất ít kết nối</td>
      <td>Không tách hai tenant ồn ào nằm trong <em>cùng</em> một làn; cấm tạo Worker vô hạn theo từng user</td>
    </tr>
    <tr>
      <td><strong>3. Ưu tiên phạt động theo tenant (Mẫu A)</strong></td>
      <td>App đa tenant cỡ vừa (10–500 tenant) dùng chung một queue trên BullMQ 5 OSS</td>
      <td>1 Queue + 1 Worker + 1 khoá <code>STRING</code> đếm cho mỗi tenant đang có việc</td>
      <td>Luôn đặt <code>priority &gt;= 1</code>; phải trừ bộ đếm ở cả hai nhánh xong/hỏng hẳn + có TTL an toàn; ở <code>t=0</code> một tenant vẫn có thể ôm trọn suất <code>active</code> nếu concurrency cao</td>
    </tr>
    <tr>
      <td><strong>4. Weighted Round-Robin hai tầng + trần đầu vào (Mẫu B)</strong></td>
      <td>SaaS đa tenant trên BullMQ 5 OSS cần trọng số chuẩn theo gói và trần bảo vệ RAM Redis</td>
      <td>1 Queue BullMQ + <code>LIST</code> Redis nhẹ mỗi tenant đang có việc (0 kết nối thừa)</td>
      <td>Nhiều thành phần hơn; phải bịt khoảng hở <code>LPOP → add</code> bằng danh sách staging hoặc lưu CSDL; điều phối feeder khi chạy nhiều bản sao</td>
    </tr>
    <tr>
      <td><strong>5. BullMQ Pro Groups / Amazon SQS fair queues</strong></td>
      <td>SaaS lớn khi đội ngũ ưu tiên tính năng công bằng theo tenant tích hợp sẵn ở tầng broker (Amazon SQS fair queues ra mắt tháng 7/2025 cho Standard queues dựa trên <code>MessageGroupId</code>)</td>
      <td>Phí bản quyền BullMQ Pro hoặc dịch vụ quản lý AWS SQS (<a href="/courses/background-jobs/learn?lessonSlug=job-7-2-sqs">Bài 7.2</a>). Lưu ý: <strong>Apache Kafka</strong> (<a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>) <em>không</em> có fair queue theo tenant sẵn — Kafka chỉ chia theo partition/key, nên nhiều tenant chung một partition vẫn chặn đầu hàng nhau trừ khi bạn tách partition riêng hoặc bóp tốc độ ở producer/consumer</td>
      <td>Tốn thêm chi phí hoặc độ phức tạp vận hành; vẫn bắt buộc có kiểm soát đầu vào ở cửa API</td>
    </tr>
  </tbody>
</table>

<p>Cũng đừng quên một vũ khí bổ trợ bạn sẽ học ngay ở bài kế tiếp <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Bài 5.4 (Gom việc theo lô)</a>: khi một khoa muốn gửi thông báo cho 1.000 sinh viên, bạn không nhất thiết đổ 1.000 job rời rạc cùng một tích tắc — chia việc thành từng lô (batch) và theo dõi tiến độ kết hợp rất ăn ý với làn <code>bulk</code> và trần đầu vào.</p>

<h3>5. Tình huống "nếu… thì sao", thực tế tại cuongthai.com và góc kẻ xấu</h3>

<h4>Bốn tình huống "nếu… thì sao" cần nghĩ kỹ trước khi chạy production</h4>
<ol>
  <li><strong>Nếu một job xuất PDF/video chạy 60 giây ĐANG ở trạng thái <code>:active</code> đúng lúc mã OTP <code>priority: 1</code> tới thì sao?</strong> Vì worker BullMQ không ngắt ngang (non-preemptive), mã OTP đó phải đứng chờ trong <code>:prioritized</code> tới 60 giây! Khi mọi suất worker đều đang ôm việc nặng, <code>priority</code> không cứu nổi bạn. Phải tách việc nhanh interactive ra hàng đợi riêng có suất worker riêng.</li>
  <li><strong>Nếu <code>khoa-cntt</code> kịp ôm hết cả 6 suất <code>active</code> của hàng đợi chung ở <code>t = 0</code> trước khi người khác kịp tới thì sao?</strong> Kể cả Ưu tiên phạt động cũng chỉ sắp xếp các job đang <em>chờ</em> — một khi 6 job của <code>khoa-cntt</code> đã lọt vào <code>:active</code>, <code>clb-ai</code> tới ở <code>t = 50 ms</code> vẫn phải chờ xong một suất. Cách vá: thêm <strong>trần concurrency đang chạy theo từng tenant (per-tenant active concurrency cap)</strong> — ví dụ mỗi tenant chỉ được chạy tối đa 2/6 suất cùng lúc bằng bộ đếm Redis nguyên tử (<a href="/courses/nodejs/learn?lessonSlug=nodejs-12-4-nguyen-tu-rate-limit-lock">Node.js Bài 12.4</a>); nếu vượt trần, dời nhẹ bằng <code>job.moveToDelayed(Date.now() + jitterMs, token)</code> + <code>throw new DelayedError()</code> (không đốt <code>attemptsMade</code>, giống kỹ thuật ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">Bài 3.4</a>).</li>
  <li><strong>Nếu Round-Robin chia lượt rất công bằng, nhưng một tenant ồn ào vẫn bơm 50.000 job nhanh hơn tốc độ worker xả thì sao?</strong> Round-Robin chỉ bảo vệ <em>độ trễ của các tenant khác</em>, KHÔNG bảo vệ <em>bộ nhớ RAM Redis</em>! Thiếu <strong>Kiểm soát đầu vào (Admission Control)</strong> chặn số job đang chờ tối đa của mỗi tenant (như Demo 4 Phần A), đúng một tenant đó sẽ làm Redis báo lỗi <code>OOM</code> dưới cấu hình <code>maxmemory-policy noeviction</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">xem Bài 8.3</a>) và làm tê liệt việc nạp job của TOÀN BỘ hệ thống.</li>
  <li><strong>Nếu lỡ trộn lẫn <code>queue.add(name, data)</code> (mặc định <code>priority: 0</code>) với <code>queue.add(name, data, { priority: 1 })</code> trong cùng hàng đợi thì sao?</strong> Mọi job quên đặt <code>priority</code> rơi thẳng vào <code>LIST :wait</code> và được worker lấy <em>trước</em> cả <code>ZSET :prioritized</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-4-tuy-chon">Bài 1.4</a>)! Việc ít quan trọng nhất bị quên gắn nhãn bỗng nhảy lên đầu bảng, đứng trên cả VIP <code>priority: 1</code>. Luôn đặt <code>defaultJobOptions: { priority: 50 }</code> trên mọi hàng đợi có dùng ưu tiên.</li>
</ol>

<div class="callout warn"><p><strong>⚠️ Sự cố thật đã công bố — bỏ đói hàng đợi dùng chung &amp; kẹt bộ nhớ Redis:</strong></p>
<ul>
  <li><strong>Scribd Engineering — sự cố bỏ đói hàng đợi <code>default</code> trên Sidekiq (tháng 12/2020, bài <em>"Learning from incidents: getting Sidekiq ready to serve a billion jobs"</em>, Scribd Technology blog):</strong> Một lô lớn job nhập dữ liệu podcast (mất nhiều giờ xử lý) bị đẩy nhầm vào hàng đợi dùng chung <code>default</code> của Sidekiq (chạy trên Redis) thay vì một làn bulk riêng. Worker trên mọi máy chủ đều kéo lô job nặng này về chạy, làm bỏ đói toàn bộ các job nghiệp vụ quan trọng khác của ứng dụng. Sự cố âm ỉ tới ~6 giờ mới bị phát hiện nhờ một nhân viên nội bộ thấy tồn đọng khổng lồ trên Sidekiq Web UI cùng khiếu nại từ khách hàng (tổng thời gian ảnh hưởng ~7 giờ). <strong>Cách xử lý &amp; phòng ngừa:</strong> Scribd chạy script Redis dọn sạch lô job gây tắc, thiết lập cảnh báo độ trễ hàng đợi trên Datadog cùng dashboard giám sát, và siết chặt quy tắc tách hàng đợi riêng (bulkhead) cho mọi tác vụ nhập hàng loạt.</li>
  <li><strong>Slack Engineering — kẹt cứng hàng đợi việc nền khi Redis chạm trần RAM (tháng 12/2017, cập nhật tháng 6/2020, bài <em>"Scaling Slack's Job Queue"</em>, <code>slack.engineering</code>):</strong> Khi tranh chấp CSDL làm worker chạy chậm, tồn đọng phình to khiến cụm Redis chứa job queue cạn sạch bộ nhớ — rơi vào thế kẹt kép: không thể nạp job mới, mà cũng không thể rút job cũ ra chạy (vì ngay cả thao tác chuyển trạng thái để dequeue bên trong Redis vẫn cần cấp phát bộ nhớ tạm). <strong>Cách phòng ngừa:</strong> Slack đặt lớp lưu trữ bền trên đĩa (Kafka) phía trước tầng thực thi Redis có bộ đệm giới hạn thông qua một bộ relay kiểm soát tốc độ — chính là triết lý bộ đệm hữu hạn + kiểm soát đầu vào của Mẫu B!</li>
</ul></div>

<div class="note-ct"><p><strong>Thực tế cô lập tải tại cuongthai.com:</strong> Vì <code>cuongthai.com</code> chạy chung Next.js, Express, PostgreSQL và Redis trên đúng một VPS 6 GB RAM, việc chạy nền thả nổi sẽ lập tức đè chết người dùng đang tương tác hoặc đốt sạch ngân sách. Cổng AI của <code>cuongthai.com</code> áp dụng cô lập nhiều tầng ngay từ thiết kế: (1) <strong>tách luồng theo loại việc</strong> — việc chạy nền/máy đọc dùng model rẻ hơn còn chat người dùng đọc từng chữ dùng model tốt hơn, và các việc AI tự sinh buổi sáng mặc định <strong>TẮT</strong>; (2) <strong>trần chi phí theo ngày hai mức</strong> — <em>mức mềm</em> cắt việc chạy nền trước để người dùng tương tác vẫn dùng bình thường, còn <em>mức cứng</em> mới cắt toàn bộ; và (3) <strong>trần token theo từng người dùng/ngày</strong> kèm chống spam theo số câu/phút, số câu/ngày và số câu/ngày theo IP.</p></div>

<h4>🕵️ Góc kẻ xấu: Giả mạo độ ưu tiên (Priority Spoofing) &amp; Tấn công từ chối dịch vụ kiểu hàng xóm ồn ào</h4>
<p>Kẻ xấu khai thác một hàng đợi dùng chung nhiều người dùng bằng hai cách rất đời thường:</p>
<ul>
  <li><strong>Giả mạo độ ưu tiên (Priority Spoofing):</strong> Một route API viết ẩu nhận thẳng trường <code>priority</code> hoặc <code>tier</code> từ <code>req.body</code> (hoặc query string phía client) rồi truyền nguyên vào <code>queue.add(..., { priority: req.body.priority })</code>. Kẻ xấu chỉ việc bắn 5.000 job rác gắn <code>priority: 0</code> hoặc <code>priority: 1</code> là bỏ đói toàn bộ người dùng thật!</li>
  <li><strong>Tấn công lụt hàng đợi (Noisy-Neighbor DoS):</strong> Dùng tài khoản miễn phí (hoặc vài tài khoản sinh viên tự động) bấm liên tục các chức năng tạo việc nặng (xuất PDF, tạo báo cáo, mời hàng loạt) để bịt kín worker pool, làm đầy RAM Redis hoặc đốt cạn hạn mức API bên ngoài.</li>
</ul>
<p><strong>Phòng thủ bốn lớp:</strong> (1) <strong>Tuyệt đối không tin <code>priority</code> hay <code>tenantId</code> do client gửi lên</strong> — luôn suy ra từ phiên đăng nhập/JWT và gói dịch vụ đã xác thực phía server (<a href="/courses/authentication/learn?lessonSlug=auth-9-4-nhieu-tenant">Authentication Bài 9.4 — Ranh giới nhiều tenant</a>); (2) đặt <strong>rate limit chiều đi vào</strong> ở Express/nginx (<a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design Bài 5.3</a>) CỘNG <strong>trần job đang chờ mỗi tenant</strong> (Admission Control) trước khi gọi <code>queue.add()</code>; (3) tách hẳn làn tương tác khỏi làn hàng loạt bằng <strong>hàng đợi riêng</strong> để cơn lụt bulk không chạm được vào OTP hay xác nhận đặt phòng; và (4) đặt cảnh báo thời gian chờ theo từng hàng đợi và từng mức ưu tiên (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>).</p>

<h3>6. 🏢 Ở công ty làm thế nào</h3>
<p>Ở các công ty sản phẩm SaaS lẫn dự án outsourcing (như đội backend Node.js tại FPT Software làm cổng thông tin nhiều trường học, phòng khám hay gian hàng), vấn đề công bằng và ưu tiên thường đi theo năm quy ước rõ ràng:</p>
<ul>
  <li><strong>Đặt tên hàng đợi rõ theo miền nghiệp vụ + làn tải:</strong> Dùng tên tường minh như <code>labflow-notify-interactive</code>, <code>labflow-notify-standard</code>, <code>labflow-notify-bulk</code>, <code>labflow-notify-enterprise</code>. Không đặt kiểu <code>q1</code>, <code>q2</code> và không sinh queue + worker động cho từng user.</li>
  <li><strong>Tự tính nhanh ngân sách năng lực (back-of-the-envelope) trước khi deploy:</strong> Luôn ước lượng xem mỗi làn chịu nổi đợt cao điểm không. <em>Giả định:</em> container worker của bạn có tổng 12 suất đồng thời cho việc gửi thông báo/PDF mất trung bình 100 ms/job (tổng sức xả 120 job/giây). Bạn chia thành <code>interactive: 6</code> (60 job/giây), <code>standard: 4</code> (40 job/giây) và <code>bulk: 2</code> (20 job/giây). Khi Khoa CNTT đổ 2.000 job lúc 08:00 sáng, làn <code>bulk</code> xả xong trong <code>2.000 / 20 = 100 giây</code>, còn làn <code>interactive</code> vẫn phục vụ 60 OTP/giây ở độ trễ ~100 ms không hề sụt nhịp! Hãy tự thay p95 thời gian chạy và quy mô đợt xả đỉnh của chính dự án bạn để tính lại.</li>
  <li><strong>Tách container worker riêng cho làn nặng và làn nhẹ:</strong> Nếu làn <code>bulk</code> chạy việc tốn CPU/RAM (xuất PDF, xử lý ảnh Sharp/FFmpeg), hãy chạy nó trong một service/container Docker riêng có giới hạn RAM riêng để một cú phình bộ nhớ ở <code>bulk</code> không bị nhân Linux OOM-kill kéo chết luôn worker <code>interactive</code>!</li>
  <li><strong>Runbook xử lý sự cố hàng xóm ồn ào trên production:</strong> (1) Lọc log có cấu trúc hoặc lấy mẫu job để tìm đúng <code>tenantId</code> đang chiếm đỉnh (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>); (2) kiểm <code>queue.getCountsPerPriority([...])</code> và độ dài từng hàng đợi để xác nhận làn <code>interactive</code> có an toàn không; (3) tạm dừng hoặc giảm concurrency CHỈ riêng làn <code>bulk</code> (hoặc hạ trọng số/trần đầu vào của riêng tenant đó), tuyệt đối không đụng vào <code>interactive</code>; (4) nếu cần, dời tồn đọng của tenant gây lỗi sang hàng đợi cách ly (quarantine) rồi liên hệ khách hàng hoặc vá bug vòng lặp phía client.</li>
  <li><strong>Checklist review PR cho mọi hàng đợi nhiều người dùng:</strong> (1) <code>priority</code> có được tính hoàn toàn phía server không? (2) Hàng đợi có dùng priority đã đặt <code>defaultJobOptions.priority</code> khác 0 chưa? (3) Việc interactive đã tách riêng queue với việc bulk chưa? (4) Đã có trần pending theo tenant (admission control) bảo vệ RAM Redis chưa? (5) Đã có cơ chế chống bỏ đói (suất riêng hoặc aging sweep) chưa?</li>
</ul>

<p>Dưới đây là mẫu bộ định tuyến TypeScript kiểu production kết hợp làn vách ngăn, phân hạng phía server và kiểm soát đầu vào trên Redis <em>(đoạn này chỉ minh hoạ — không chạy trực tiếp trong bài vì cần middleware xác thực Express và kết nối Redis theo môi trường thật; toàn bộ cơ chế BullMQ và Redis Lua bên dưới đã chạy thật và kiểm chứng ở Demo 2, 3 và 4 phía trên)</em>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// fair-queue-router.ts — Mẫu production: Làn vách ngăn + Lua kiểm soát đầu vào nguyên tử + releaseSlot</span>
import { Queue } from 'bullmq';
import type Redis from 'ioredis';

type JobKind = 'otp' | 'booking_confirm' | 'reminder' | 'bulk_export';
type TenantTier = 'standard' | 'enterprise';
type Lane = 'interactive' | 'standard' | 'bulk' | 'vip';

interface EnqueueInput {
  tenantId: string;   <span class="tok-comment">// LUÔN lấy từ JWT/session đã xác thực, cấm lấy từ req.body</span>
  tier: TenantTier;   <span class="tok-comment">// LUÔN lấy từ CSDL / gói dịch vụ</span>
  kind: JobKind;
  payload: Record&lt;string, unknown&gt;;
}

<span class="tok-comment">// Tách trần theo từng làn để tenant xả lụt bulk KHÔNG tự khoá mất OTP đăng nhập của chính mình</span>
const ADMISSION_LIMIT: Record&lt;TenantTier, Record&lt;Lane, number&gt;&gt; = {
  standard:   { interactive: 20, standard: 100, bulk: 200,  vip: 0 },
  enterprise: { interactive: 50, standard: 500, bulk: 2000, vip: 500 },
};

<span class="tok-comment">// Kiểm và tăng nguyên tử trong 1 lệnh Lua: xoá hẳn lỗi race GET -&gt; INCR khi nhiều request tới cùng lúc</span>
const ADMIT_AND_INCR_LUA = &#96;
  local cur = tonumber(redis.call("GET", KEYS[1]) or "0")
  local limit = tonumber(ARGV[1])
  local ttl = tonumber(ARGV[2])
  if cur &gt;= limit then return -1 end
  local nextVal = redis.call("INCR", KEYS[1])
  redis.call("EXPIRE", KEYS[1], ttl)
  return nextVal
&#96;;

const SAFE_DECR_LUA = &#96;
  local cur = tonumber(redis.call("GET", KEYS[1]) or "0")
  if cur &lt;= 1 then redis.call("DEL", KEYS[1]); return 0
  else return redis.call("DECR", KEYS[1]) end
&#96;;

export class FairNotifyRouter {
  constructor(
    private readonly redis: Redis,
    private readonly queues: Record&lt;Lane, Queue&gt;,
  ) {}

  private pickLane(input: EnqueueInput): Lane {
    if (input.kind === 'otp' || input.kind === 'booking_confirm') return 'interactive';
    if (input.tier === 'enterprise') return 'vip';
    if (input.kind === 'bulk_export') return 'bulk';
    return 'standard';
  }

  async enqueue(input: EnqueueInput) {
    <span class="tok-comment">// 1. Định tuyến phía server, rồi kiểm + giữ chỗ nguyên tử cho ĐÚNG làn đó</span>
    const lane = this.pickLane(input);
    const pendingKey = &#96;labflow:admission:&#36;{lane}:&#36;{input.tenantId}&#96;;
    const limit = ADMISSION_LIMIT[input.tier][lane];
    const pending = Number(await this.redis.eval(ADMIT_AND_INCR_LUA, 1, pendingKey, String(limit), '3600'));
    if (pending === -1) {
      throw new Error('TENANT_QUEUE_QUOTA_EXCEEDED'); <span class="tok-comment">// Trả HTTP 429 ở tầng controller</span>
    }

    <span class="tok-comment">// 2. Nạp vào hàng đợi vách ngăn tương ứng (hoàn trả bộ đếm nếu queue.add ném lỗi)</span>
    try {
      const data = { ...input.payload, tenantId: input.tenantId, lane };
      if (lane === 'bulk') {
        const priority = Math.min(Math.max(1, pending), 2_097_151); <span class="tok-comment">// CẤM ĐỂ 0!</span>
        return await this.queues.bulk.add(input.kind, data, { priority });
      }
      return await this.queues[lane].add(input.kind, data);
    } catch (err) {
      await this.releaseSlot(lane, input.tenantId);
      throw err;
    }
  }

  <span class="tok-comment">// BẮT BUỘC gọi trong handler kết thúc 'completed' và 'failed' cuối cùng của từng Worker!</span>
  async releaseSlot(lane: Lane, tenantId: string) {
    await this.redis.eval(SAFE_DECR_LUA, 1, &#96;labflow:admission:&#36;{lane}:&#36;{tenantId}&#96;);
  }
}</code></pre>

<h3>7. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Một khách hàng bấm xuất 10.000 báo cáo khiến email OTP đăng nhập của toàn bộ người dùng khác bị trễ 20 phút. Cách sửa đầu tiên của bạn là gì?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Tách hàng đợi dùng chung thành ít nhất hai <strong>hàng đợi riêng (bulkhead)</strong> với hai nhóm worker tách biệt: <code>email-interactive</code> (OTP, xác nhận đặt lịch) và <code>report-bulk</code> (xuất hàng loạt). Nhờ có suất <code>concurrency</code> riêng, 10.000 báo cáo không bao giờ chặn được OTP, đồng thời ta giám sát và mở rộng riêng từng làn.</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Sao không giữ nguyên 1 hàng đợi rồi tăng <code>concurrency</code> từ 5 lên 50 cho nhanh?" → Vì 10.000 job báo cáo vẫn lập tức lấp kín cả 50 suất (vẫn chặn đầu hàng) VÀ chạy song song 50 báo cáo nặng sẽ đánh sập CSDL, CPU hoặc đụng trần rate limit của API ngoài.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ trả lời "thêm <code>priority: 1</code> cho OTP trong cùng hàng đợi" mà quên mất job báo cáo chậm đang chạy không bị ngắt ngang (non-preemptive) và một lần tạm dừng 429 trên queue sẽ đóng băng cả OTP.</li>
    </ul>
  </li>
  <li><strong>[Junior · 0–1 năm] "Vì sao không nên tạo mỗi người dùng một Queue + một Worker trong BullMQ để công bằng tuyệt đối? Và nếu dùng <code>priority</code> trong một queue thì cần tránh hai cái bẫy nào?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Mỗi BullMQ <code>Worker</code> giữ riêng kết nối Redis chặn chờ và bộ hẹn giờ kiểm tra stalled; tạo hàng nghìn Worker theo người dùng sẽ chạm trần <code>maxclients</code> của Redis và ngốn cạn RAM máy chủ. Trong một queue có ưu tiên, phải tránh: (1) trộn mặc định <code>priority: 0</code> (<code>LIST :wait</code>) với <code>priority: 1</code> (<code>ZSET :prioritized</code>) vì <code>0</code> chạy TRƯỚC <code>1</code>; và (2) nạn bỏ đói khi job ưu tiên cao đổ vào liên tục làm job hạng thấp nằm im mãi mãi (phòng bằng suất riêng hoặc priority aging).</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Làm sao phát hiện nạn bỏ đói ưu tiên trong BullMQ 5 bằng code?" → Gọi <code>queue.getCountsPerPriority([1, 5, 10])</code> xem các nhóm hạng thấp có đang phình ra không, và đo thời gian chờ (<code>Date.now() - job.timestamp</code>) của job cũ nhất ở nhóm hạng thấp bằng cách <strong>phân trang tới cuối ZSET</strong> qua <code>queue.getPrioritized(start, end)</code> (nhớ: chỉ gọi <code>getPrioritized(0, 50)</code> sẽ chỉ thấy 50 job ưu tiên cao ở đầu ZSET, bỏ sót hoàn toàn job bị bỏ đói ở cuối!) hoặc truy vấn một <code>ZSET</code> phụ xếp theo <code>timestamp</code> bằng <code>ZRANGEBYSCORE</code>.</li>
      <li><em>Lỗi hay gặp:</em> Tưởng một Queue rỗng 0 job thì không tốn kết nối dù có <code>Worker</code> gắn vào — thực tế một <code>Worker</code> nhàn rỗi VẪN giữ kết nối Redis đang chờ.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–2 năm] "Hệ thống SaaS có 500 doanh nghiệp dùng chung đúng một pipeline tạo báo cáo nặng trên BullMQ 5 OSS (không có Pro Groups). Bạn thiết kế thế nào để 1 công ty không đè chết 499 công ty còn lại?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Kết hợp ba lớp: (1) <strong>Kiểm soát đầu vào (Admission Control)</strong> chặn số job đang chờ tối đa mỗi tenant ngay lúc nạp để bảo vệ RAM Redis; (2) <strong>Điều phối công bằng</strong> — dùng <em>Ưu tiên phạt động theo tenant</em> (<code>priority = clamp(base + pending[tenant], 1, 2097151)</code>) nếu cần cài nhanh, hoặc <em>Bộ điều phối Weighted Round-Robin hai tầng</em> (mỗi tenant một Redis <code>LIST</code> nhẹ + vòng xoay hoạt động bơm vào một BullMQ queue có bộ đệm nhỏ) nếu cần trọng số chuẩn và không sợ lệch bộ đếm; và (3) <strong>trần concurrency đang chạy theo tenant</strong> (dời phần vượt suất bằng <code>moveToDelayed</code> + <code>DelayedError</code>) để một tenant không ôm trọn tất cả suất <code>active</code> cùng lúc.</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Rủi ro mất dữ liệu nào tồn tại ở bộ nạp hai tầng Redis List → BullMQ?" → Nếu tiến trình bộ nạp sập đúng lúc giữa <code>LPOP</code> và <code>queue.add()</code> thì job bị mất; khắc phục bằng <code>LMOVE</code> sang danh sách staging có lease hoặc đặt hàng chờ ảo trong bảng outbox PostgreSQL.</li>
      <li><em>Lỗi hay gặp:</em> Chỉ lo thứ tự lấy việc ra (Round-Robin) mà quên kiểm soát đầu vào — để mặc một tenant xả vô hạn làm Redis hết RAM.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] "Thiết kế nền tảng việc nền đa tenant cho 3 gói Free, Pro và Enterprise có cam kết độ trễ p95 khác nhau, đảm bảo gói Free không bị bỏ đói, chống tấn công hàng xóm ồn ào và tôn trọng giới hạn API ngoài dùng chung."</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Khởi đầu bằng <strong>các hàng đợi vách ngăn theo hạng</strong> (<code>interactive</code> định tuyến chặt phía server, cộng các pool nền riêng cho <code>enterprise</code>, <code>pro</code> và <code>free</code> chia tỉ lệ container/concurrency theo SLA để gói <code>free</code> luôn có tiến độ bảo đảm). Bên trong <code>pro</code> và <code>free</code>, áp dụng công bằng theo tenant (Weighted Round-Robin hoặc ưu tiên phạt động + trần concurrency đang chạy theo tenant + quét priority aging). Ở cửa API, suy ra tenant/gói từ token đã xác thực, gắn rate limit chiều đi vào và trần pending theo tenant; tách limiter gọi API ngoài (hoặc hạn mức ngày hai mức mềm/cứng chừa phần dự trữ cho interactive/Enterprise). Gắn metric độ trễ hàng chờ theo từng hạng/ưu tiên để bóp đích danh tenant gây ồn thay vì sập diện rộng.</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Nếu chính một khách Enterprise xả tải làm kẹt các khách Enterprise khác thì sao?" → Cấp pool riêng cho hợp đồng lớn nhất hoặc áp luôn trần concurrency theo tenant ngay trong làn Enterprise, đi kèm điều khoản giới hạn burst trong hợp đồng.</li>
      <li><em>Lỗi hay gặp:</em> Gom cả 3 gói vào một queue với priority tĩnh 1/5/10 và một bộ limiter dùng chung — gây bỏ đói Free, job nặng chặn job Enterprise (non-preemptive) và đóng băng toàn bộ khi Free kích hoạt 429 từ API ngoài.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/job-5-3-uu-tien/01-noisy-neighbor-va-starvation.mjs</code>. Ở Phần A, đổi hằng số <code>BULK_COUNT</code> từ <code>20</code> lên <code>40</code> (biến <code>TOTAL_JOBS_A</code> tự tính theo <code>BULK_COUNT</code> nên chương trình tự kết thúc đúng lúc, không bị treo) rồi chạy lại để thấy thời gian chờ của <code>sv-minh</code> và <code>sv-lan</code> tăng gần gấp đôi (tỉ lệ thuận với đợt xả của hàng xóm ồn ào). Sau đó ở Phần B, đổi <code>LOW_SLOW_MS</code> từ <code>120</code> thành <code>250</code> và xác nhận <code>vip-1</code> bị kẹt chờ vượt <code>220ms</code> dù mang <code>priority: 1</code>.</li>
  <li>Chạy <code>node chay/job-5-3-uu-tien/02-hang-doi-rieng-bulkhead.mjs</code>. Đổi hằng số <code>BULK_COUNT</code> từ <code>20</code> lên <code>40</code> (biến <code>totalExpected</code> tự cập nhật theo <code>BULK_COUNT</code> nên không bị treo) rồi chạy lại — kiểm chứng <code>lf-53-interactive</code> vẫn giữ thời gian chờ trung bình của <code>sv-minh</code>/<code>sv-lan</code> quanh ~15–25 ms bất kể hàng đợi bulk phình to tới đâu, trong khi <code>lf-53-bulk</code> (chạy 1 suất riêng) kéo dài từ ~740 ms lên ~1.450 ms!</li>
  <li>Chạy <code>node chay/job-5-3-uu-tien/03-dynamic-priority-cong-bang.mjs</code>. Cố tình tái hiện cái bẫy kinh điển của Bài 1.4 bằng cách sửa dòng tính <code>priority</code> để gán <code>0</code> cho riêng <code>khoa-cntt</code> (vd <code>const priority = tenantId === 'khoa-cntt' ? 0 : ...</code>), chạy lại và soi <code>getCountsPerPriority([0, 1, 2, 3, 12])</code> — xác nhận cả 12 job của <code>khoa-cntt</code> rơi vào ngăn <code>"0"</code> (<code>LIST :wait</code>) và lại đè <code>clb-ai</code>/<code>clb-iot</code> xuống cuối! Xong rồi trả lại điều kiện <code>&gt;= 1</code>.</li>
  <li>Chạy <code>node chay/job-5-3-uu-tien/04-weighted-fair-round-robin-va-aging.mjs</code>. Ở Phần A, sửa <code>TENANT_WEIGHTS</code> nâng <code>ban-giam-hieu</code> lên <code>3</code> và hạ trần <code>maxPending</code> của <code>khoa-cntt</code> từ <code>10</code> xuống <code>6</code>; xác nhận <code>khoa-cntt</code> nhận 6 và bị từ chối 6 (<code>429</code>), còn <code>ban-giam-hieu</code> về đích sớm hơn nữa. Ở Phần B, nâng ngưỡng aging từ <code>100</code> lên <code>500</code> ms và quan sát <code>old-report-1(p=10)</code> tụt lại xuống cuối cùng (chứng minh chính lượt quét aging phân trang đã cứu nó khỏi bị bỏ đói).</li>
</ol>
<p><strong>Đạt khi:</strong> Demo 1 thấy độ trễ nhóm nhỏ tăng tuyến tính dưới FIFO và <code>vip-1</code> bị chặn quá 220 ms vì non-preemptive; Demo 2 giữ độ trễ trung bình làn interactive quanh ~15–25 ms kể cả khi tăng lên 40 job bulk trong khi làn bulk chạy đều trên 1 suất riêng; Demo 3 tái hiện và sửa được bẫy <code>priority: 0</code> qua <code>getCountsPerPriority</code>; và Demo 4 xác nhận đúng trần <code>6 nhận / 6 từ chối</code> cùng hiệu ứng bật/tắt aging.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Noisy Neighbor (hàng xóm ồn ào)</span><span class="v">Một người dùng hoặc đơn vị xả lượng job lớn chiếm hết năng lực hàng đợi/worker dùng chung, làm chậm toàn bộ người khác.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (chặn đầu hàng)</span><span class="v">Tình trạng các job nhỏ hoặc khẩn phải nằm chờ sau một hàng dài job đến trước trong cùng hàng đợi FIFO.</span></div>
  <div class="kv"><span class="k">Priority Starvation (nạn bỏ đói ưu tiên)</span><span class="v">Các job ưu tiên thấp chờ mãi không được chạy vì job ưu tiên cao cứ liên tục đổ vào trước mặt.</span></div>
  <div class="kv"><span class="k">Non-Preemptive Worker (worker không ngắt ngang)</span><span class="v">Worker luôn chạy xong job đang giữ trong <code>:active</code> rồi mới đi lấy job ưu tiên cao hơn đang chờ.</span></div>
  <div class="kv"><span class="k">Bulkhead / Dedicated Queues (vách ngăn / hàng đợi riêng)</span><span class="v">Tách từng nhóm tải hoặc hạng dịch vụ sang các hàng đợi và nhóm suất concurrency riêng biệt để cô lập ảnh hưởng.</span></div>
  <div class="kv"><span class="k">Weighted Round-Robin (xoay vòng có trọng số)</span><span class="v">Chia lượt xoay vòng qua các tenant đang có việc theo tỉ lệ trọng số mà không cần tạo Worker riêng cho từng tenant.</span></div>
  <div class="kv"><span class="k">Priority Aging (tăng ưu tiên theo tuổi chờ)</span><span class="v">Định kỳ nâng ưu tiên (qua <code>changePriority()</code>) cho các job đã chờ quá lâu để chúng không bao giờ bị bỏ đói vĩnh viễn.</span></div>
  <div class="kv"><span class="k">Admission Control (kiểm soát đầu vào)</span><span class="v">Giới hạn số job đang chờ tối đa của mỗi tenant ngay lúc nạp (từ chối vượt trần bằng HTTP <code>429</code>) nhằm bảo vệ RAM Redis.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>FIFO chỉ công bằng theo từng job, không công bằng theo từng người dùng: một hàng xóm ồn ào xả đợt lớn sẽ gây chặn đầu hàng nặng nề cho mọi người dùng nhỏ dùng chung hàng đợi đó.</li>
  <li>Tuỳ chọn <code>priority</code> sẵn có của BullMQ tự nó không giải được bài toán công bằng giữa người dùng — các tenant cùng hạng vẫn chặn nhau, luồng ưu tiên cao liên tục gây bỏ đói hạng thấp, và worker không ngắt ngang job đang chạy.</li>
  <li>Luôn chọn <strong>hàng đợi riêng (bulkhead)</strong> làm lớp phòng thủ đầu tiên: tách việc nhanh người dùng đang chờ (OTP, xác nhận đặt lịch) khỏi việc hàng loạt bằng nhóm worker riêng, nhưng giữ số hàng đợi nhỏ và cố định (không bao giờ tạo mỗi user một Worker).</li>
  <li>Khi hàng trăm tenant dùng chung cùng một nhóm việc trên BullMQ 5 OSS, áp dụng <strong>Ưu tiên phạt động theo tenant</strong> (luôn đặt <code>priority &gt;= 1</code>, cấm <code>0</code>) hoặc <strong>Bộ điều phối Weighted Round-Robin hai tầng</strong> dùng danh sách Redis nhẹ bơm vào một queue thực thi BullMQ có bộ đệm nhỏ.</li>
  <li>Kết hợp điều phối công bằng với <strong>Kiểm soát đầu vào</strong> (Lua nguyên tử chặn trần pending mỗi tenant để bảo vệ RAM Redis), <strong>Priority Aging</strong> (quét phân trang <code>getPrioritized()</code> hoặc ZSET phụ theo timestamp + <code>changePriority()</code> để không bỏ sót job ở cuối ZSET) và tính <code>priority</code>/hạng hoàn toàn phía server để chống giả mạo ưu tiên.</li>
  <li>Bước tiếp theo ở <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Bài 5.4 (Gom việc theo lô)</a>: cách chia nhỏ 1.000 thông báo hàng loạt thành từng lô gọn gàng và cập nhật tiến độ mà không làm ngập hàng đợi.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ — Priorities &amp; Queues</span><span class="lc-sub">Tài liệu chính thức về job có ưu tiên, <code>getCountsPerPriority()</code>, <code>changePriority()</code>, cách tách hàng đợi và giới thiệu BullMQ Pro Groups.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn taskforcesh/bullmq (GitHub)</span><span class="lc-sub">Xem trực tiếp các script Lua (<code>moveJobFromPrioritizedToActive.lua</code>, <code>getCountsPerPriority-4.lua</code>, <code>changePriority-7.lua</code>) đã kiểm chứng trong bài.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu kiểu dữ liệu <code>LIST</code>, <code>SET</code>, <code>ZSET</code> và script Lua nguyên tử nằm phía dưới BullMQ và bộ điều phối xoay vòng công bằng.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức AWS SQS Developer Guide</span><span class="lc-sub">So sánh các mẫu công bằng trên BullMQ OSS với cách cô lập hàng đợi và xếp hàng đa tenant trên dịch vụ cloud (mở đường cho Bài 7.2).</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Batching work|||5.4 — Gom việc theo lô",
      slug: "job-5-4-batch",
      type: "LESSON",
      isFreePreview: true,
      description: "Gom và chia lô khi gửi 1.000 thông báo trên BullMQ 5: so sánh 3 kích cỡ lô, rải việc bằng phân trang keyset và addBulk, xử lý lỗi một phần an toàn khi retry, và theo dõi tiến độ toàn chiến dịch.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · Flows, rate limits and priorities</span>
<h2>Batching work: send 1,000 notifications without blowing up Redis, spamming users twice, or losing progress</h2>
<p class="lead">Suppose the LabFlow academic office clicks <strong>"Notify 1,000 students about tomorrow's lab schedule change."</strong> Put all 1,000 students into <strong>one giant job</strong> and a single network hiccup at student #642 risks re-emailing students #1–#641; push <strong>1,000 individual jobs</strong> and you burn ~300 KB of Redis RAM, 1,005 keys, and 1,000 separate HTTP round-trips. In this lesson you will measure all three batching granularities live on BullMQ 5.81.6, build a crash-resumable <strong>Keyset Fan-Out Dispatcher</strong> with chunked <code>addBulk()</code> and deterministic <code>jobId</code>s, handle <strong>partial failures inside a chunk</strong> without re-sending already-recorded recipients, and track accurate <strong>single-job and campaign-wide progress</strong> without flooding Redis's <code>:events</code> stream.</p>

<div class="callout ok"><p>↪ Already covered on this site (we will not repeat these foundations):</p>
<ul>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Lesson 13.2: BullMQ basics</a> — introductory benchmark showing <code>addBulk()</code> is much faster than a loop of single <code>add()</code> calls.</li>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js — Lesson 13.4: Scheduling</a> — introductory idea of fanning out a digest instead of running one monolithic cron loop.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design — Lesson 10.1: Async APIs</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">Lesson 10.2: Workers</a> — HTTP <code>202 Accepted</code>, job resource polling, and basic <code>{ done, total, percent }</code> progress shape.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design — Lesson 3.2: Cursor pagination</a> — why keyset pagination beats <code>OFFSET</code> on deep pages and changing tables.</li>
</ul>
<p>This lesson goes much deeper into <strong>batch engineering inside BullMQ 5</strong>: choosing the right chunk size quantitatively, understanding how <code>Job.createBulk()</code> actually uses Redis <code>pipeline()</code> (NOT atomic <code>MULTI/EXEC</code>), surviving mid-fan-out crashes and mid-chunk partial failures, and building throttled, campaign-level progress tracking for <strong>LabFlow Notify</strong>.</p></div>

<p>We also build directly on the previous three lessons of Chapter 5: <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1 (Parent–child flows)</a> for final campaign aggregation, <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2 (Rate-limited queues)</a> for respecting provider limits, and <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3 (Fairness and dedicated queues)</a> for isolating bulk notification traffic onto its own <code>lf-bulk</code> lane so interactive OTPs stay fast.</p>

<h3>1. Sending 1,000 notifications: the three batching strategies — and the post-office envelope analogy</h3>
<p>Imagine your university office has to mail <strong>1,000 printed tuition notices</strong> across campus before noon. There are three ways to hand them to couriers:</p>
<ul>
  <li><strong>Strategy A — One giant cardboard box (1 monolith job × 1,000 items):</strong> You hand all 1,000 envelopes to one single courier. If that courier trips on stairs at building #642, nobody else can help, the whole delivery is marked failed, and unless you kept a strict signature ledger, the replacement courier has to start over from building #1.</li>
  <li><strong>Strategy B — 1,000 separate individual trips (1,000 single jobs × 1 item):</strong> Every single envelope gets its own dispatch slip, its own tracking folder, and its own separate trip to the mailroom. If one address is wrong, only that one envelope fails — wonderful isolation! — but the clerk spends half the morning printing 1,000 slips, the filing cabinet overflows, and couriers waste most of their time walking back and forth instead of delivering.</li>
  <li><strong>Strategy C — 20 rubber-banded bundles of 50 (20 chunk jobs × 50 items):</strong> You tie the 1,000 notices into 20 neat bundles of 50. Four couriers carry 4 bundles in parallel, the mailroom scans each bundle in one batch request, the filing cabinet holds just 20 folders, and if one bundle hits a storm, only that bundle's remaining addresses need a second attempt.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Strategy A: 1 × 1,000</span><span class="lz-v"><strong>Monolith Job.</strong> Lowest Redis overhead (6 keys), but zero parallelism, slow graceful shutdowns during deploys, and a huge crash <strong>blast radius</strong> (the number of items impacted when a single error hits — a retry restarts from item #1 unless you track every recipient). Note: running longer than <code>lockDuration</code> (30 s default) does <em>not</em> automatically stall a job because the worker renews the lock every <code>lockDuration / 2</code> while the event loop is free; stalling happens only if synchronous work blocks the event loop or the process dies before renewing (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Strategy B: 1,000 × 1</span><span class="lz-v"><strong>Per-Item Fan-Out.</strong> Best failure isolation (1 bad recipient retries 1 job), great when each item is slow (e.g. PDF render or AI call), but multiplies Redis keys, RAM, and HTTP round-trips when items are tiny and the provider supports batch APIs.</span></div>
  <div class="lz-layer"><span class="lz-k">Strategy C: 20 × 50</span><span class="lz-v"><strong>Chunked Batching (Micro-Batching).</strong> The sweet spot for bulk notifications, database bulk upserts, and webhook digests: shrinks Redis keys by 40×, leverages provider batch APIs, drains quickly during graceful deploy shutdowns, and bounds blast radius to one chunk.</span></div>
</div>

<p>Do not guess the difference — let us measure all three strategies side by side on real BullMQ 5.81.6 + Redis 8.2.2 in <strong>Demo 1</strong> (<code>chay/job-5-4-batch/01-ba-chien-luoc-1000-thong-bao.mjs</code>). We inspect exact Redis key counts (<code>DBSIZE</code>), exact key memory via Redis's <code>MEMORY USAGE</code> command (eliminating TCP client-buffer noise), enqueue latency, execution time (comparing 2 ms single-recipient API calls vs 8 ms 50-recipient batch API calls), and Strategy A's mid-run crash at student #642:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-4-batch/01-ba-chien-luoc-1000-thong-bao.mjs (core excerpt)</span>
<span class="tok-comment">// Measure exact Redis RAM consumed by queue keys using MEMORY USAGE pipeline</span>
async function keysMemoryBytes(redis, pattern) {
  const keys = await redis.keys(pattern);
  if (keys.length === 0) return 0;
  const pipe = redis.pipeline();
  for (const k of keys) pipe.memory('USAGE', k);
  const res = await pipe.exec();
  return res.reduce((sum, [err, val]) =&gt; sum + (!err &amp;&amp; typeof val === 'number' ? val : 0), 0);
}

<span class="tok-comment">// Strategy C: split 1,000 userIds into 20 chunks of 50 and enqueue with addBulk()</span>
const chunks = [];
for (let i = 0; i &lt; TOTAL; i += CHUNK_SIZE) {
  chunks.push({
    name: 'send-chunk',
    data: { campaignId: 'camp-C', chunkNo: chunks.length + 1, userIds: allUserIds.slice(i, i + CHUNK_SIZE) },
    opts: { removeOnComplete: true },
  });
}
await qC.addBulk(chunks);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — exact milliseconds vary slightly across runs; on Node 22 LTS run <code>node chay/job-5-4-batch/01-ba-chien-luoc-1000-thong-bao.mjs</code> directly):</p>

<div class="out">=== DEMO 1: SO SANH 3 CHIEN LUOC GUI 1.000 THONG BAO ===

[Chien luoc A — 1 job khong lo x 1.000 nguoi]
  Nap vao Redis  : 1 job trong 1.9ms | payload=3928 B | DBSIZE=6 keys | MEMORY USAGE=5.5 KB
  Khi nguoi #642 loi: da gui 641 nguoi truoc khi nem "Gateway 503 tai userId=642"
  =&gt; He qua: ca job that bai; retry mac dinh se gui TRUNG lai tu nguoi #1..#641!

[Chien luoc B — 1.000 job le x 1 nguoi/job (concurrency=10)]
  Nap vao Redis  : 1000 jobs trong 27.1ms | DBSIZE=1005 keys | MEMORY USAGE=296.9 KB (~304 B/job)
  Thuc thi 1000  : 298ms | so luot goi API ngoai=1000 (1 nguoi/luot)
  =&gt; Loi the: 1 nguoi loi chi retry dung 1 nguoi; nhuoc: ton RAM/key Redis &amp; nhieu luot goi API.

[Chien luoc C — 20 job chia lo x 50 nguoi/lo (concurrency=4, batch API)]
  Nap vao Redis  : 20 jobs trong 1.0ms | DBSIZE=25 keys | MEMORY USAGE=16.2 KB
  Thuc thi 1000  : 53ms | da gui=1000 nguoi | so luot goi API ngoai=20 (50 nguoi/luot)
  =&gt; So voi B: giam so key Redis tu 1005 xuong 25, giam MEMORY USAGE tu 296.9 KB xuong 16.2 KB, giam luot goi API tu 1000 xuong 20.</div>

<p>Look closely at those measured numbers — they tell the entire architectural story in one glance:</p>

<table>
  <thead>
    <tr>
      <th>Criterion (for 1,000 notifications)</th>
      <th>Strategy A (1 × 1,000)</th>
      <th>Strategy B (1,000 × 1)</th>
      <th>Strategy C (20 × 50 chunks)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Redis keys (<code>DBSIZE</code>)</td>
      <td>6 keys</td>
      <td>1,005 keys</td>
      <td><strong>25 keys</strong> (40× fewer than B)</td>
    </tr>
    <tr>
      <td>Redis key RAM (<code>MEMORY USAGE</code>)</td>
      <td>5.5 KB</td>
      <td>296.9 KB (~304 B/job)</td>
      <td><strong>16.2 KB</strong> (18× less than B)</td>
    </tr>
    <tr>
      <td>Enqueue time (measured)</td>
      <td>1.9 ms</td>
      <td>27.1 ms</td>
      <td><strong>1.0 ms</strong></td>
    </tr>
    <tr>
      <td>External API calls</td>
      <td>1,000 (or 20 if chunked internally)</td>
      <td>1,000 (cannot use batch API)</td>
      <td><strong>20 batch calls</strong> (50× fewer)</td>
    </tr>
    <tr>
      <td>Parallelism across workers</td>
      <td>None (1 worker only)</td>
      <td>High (arbitrary)</td>
      <td><strong>High</strong> (4–20 workers in parallel)</td>
    </tr>
    <tr>
      <td>Blast radius when #642 fails</td>
      <td>All 1,000 fail (641 risk duplicate)</td>
      <td>Only #642 retries</td>
      <td><strong>Only chunk #13 (50 items)</strong> — skips already-settled recipients on retry via ledger + provider idempotency key (Section 3)</td>
    </tr>
  </tbody>
</table>

<p><strong>When SHOULD you still pick Strategy B (1 job per item)?</strong> When each individual item is heavy or unpredictable (for example, rendering a 2-second PDF certificate, calling an LLM API, or resizing a 15 MB video), OR when the third-party provider only offers a single-recipient endpoint AND each recipient needs completely independent retry/backoff schedules. Whenever items are fast and uniform (push notifications, email campaigns, webhook fan-outs, analytics flushes) or the downstream supports batch endpoints (FCM multicast, SES bulk send, PostgreSQL bulk <code>INSERT</code>), Strategy C wins decisively.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Passing full user objects (email, name, HTML body) inside every chunk payload.</strong> In Demo 1, Strategy C's 20 chunks used only <strong>16.2 KB</strong> in Redis because each chunk stored just 50 integer <code>userIds</code>! If instead you embed 50 full rendered HTML emails (say 8 KB each = 400 KB/chunk × 20 chunks = 8 MB per campaign), 50 concurrent campaigns eat 400 MB of Redis RAM on a 6 GB VPS and slow down every Redis network transfer. <strong>Rule (echoing <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>):</strong> store only <code>{ campaignId, chunkNo, userIds }</code> (or a keyset range <code>{ campaignId, startId, endId }</code>) in the BullMQ job, and fetch the fresh recipient emails + opt-out flags from PostgreSQL/SQLite inside the worker with a single <code>WHERE id IN (...)</code> query.</p></div>

<h3>2. Chunking &amp; Fan-Out done right: Keyset Pagination, chunked <code>addBulk()</code>, and deterministic <code>jobId</code></h3>
<p>Now scale the problem up: what if LabFlow needs to notify <strong>50,000 students</strong> (or an e-commerce site notifies 200,000 buyers)? Almost every junior developer writes the same tempting 5-line dispatcher:</p>
<p><code>const users = await prisma.student.findMany({ where: { optedIn: true } }); await queue.addBulk(toChunks(users));</code></p>
<p>That 2-line shortcut hides <strong>three production bombs</strong> — and checking BullMQ 5.81.6's own source code (<code>node_modules/bullmq/dist/esm/classes/job.js</code>, lines 158–178) reveals why:</p>
<ol>
  <li><strong>Node heap OOM (Out of Memory — the process runs out of RAM and crashes) before Redis is even touched:</strong> <code>findMany()</code> without a <code>LIMIT</code> loads all 50,000–200,000 rows into Node RAM at once, then <code>Job.createBulk()</code> instantiates every single <code>Job</code> object in memory and buffers the entire Redis command payload in one giant array.</li>
  <li><strong><code>Queue.addBulk()</code> uses <code>client.pipeline()</code>, NOT <code>client.multi()</code>:</strong> Unlike <code>FlowProducer.add()</code> (which wraps small trees in atomic <code>MULTI/EXEC</code>, as we saw in <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>), <code>Job.createBulk()</code> sends a non-atomic Redis pipeline! If your dispatcher crashes mid-loop — or if command #342 fails in Redis — jobs #1..#341 are <strong>already sitting in Redis</strong> while your database still thinks the dispatcher never finished.</li>
  <li><strong><code>OFFSET</code> pagination drifts and crawls:</strong> If you paginate the database with <code>LIMIT 200 OFFSET 20000</code>, PostgreSQL scans and discards 20,000 rows on every page — and if a new student registers or deletes their account mid-scan, rows shift across page boundaries, causing some students to be <strong>skipped</strong> and others to be <strong>notified twice</strong> (<a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design Lesson 3.2</a>).</li>
</ol>

<p>The production-grade pattern is the <strong>Resumable Keyset Fan-Out Dispatcher</strong>: read one bounded page at a time using <strong>Keyset Pagination</strong> (<code>WHERE id &gt; lastId ORDER BY id ASC LIMIT pageSize</code>), slice that page into chunks, push one bounded <code>addBulk()</code> per page with <strong>deterministic <code>jobId</code>s</strong> (<code>&#36;{campaignId}-chunk-&#36;{chunkNo}</code>), and persist <code>(last_enqueued_id, last_chunk_no)</code> to your database after each page!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read checkpoint</span><span class="lz-d">Dispatcher loads <code>last_enqueued_id</code> and <code>last_chunk_no</code> from DB (starts at <code>0, 0</code>; on crash-restart picks up from last committed page).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Keyset page query</span><span class="lz-d">Run <code>SELECT id FROM students WHERE id &gt; ? AND opted_in = 1 ORDER BY id ASC LIMIT 200</code> — O(log N) index seek, never drifts when earlier rows change.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Chunked <code>addBulk()</code></span><span class="lz-d">Slice 200 rows into 4 chunks × 50 with deterministic <code>jobId: camp-chunk-005..008</code> and push in one small Redis pipeline.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Save checkpoint</span><span class="lz-d">Update DB <code>last_enqueued_id = 400</code>. If dispatcher crashed between Step 3 and Step 4, Step 3 replays on restart and BullMQ silently ignores duplicate <code>jobId</code>s!</span></div>
</div>

<p>Let us prove both the pipeline speedup AND the crash-between-Step-3-and-Step-4 recovery live in <strong>Demo 2</strong> (<code>chay/job-5-4-batch/02-keyset-fanout-and-chunk-addbulk.mjs</code>). We seed 1,000 students in <code>node:sqlite</code> (available without flags from Node 22.13 / 23.4), intentionally crash the dispatcher right after pushing page #2 (chunks #5..#8) to Redis <em>before</em> saving the DB checkpoint, and then restart the dispatcher from the stale checkpoint:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-4-batch/02-keyset-fanout-and-chunk-addbulk.mjs (core excerpt)</span>
const selectPage = db.prepare(
  'SELECT id FROM students WHERE id &gt; ? AND opted_in = 1 ORDER BY id ASC LIMIT ?'
);
const saveCheckpoint = db.prepare(
  'UPDATE campaigns SET last_enqueued_id = ?, last_chunk_no = ? WHERE id = ?'
);

<span class="tok-comment">// Inside runDispatcher(): slice each 200-row keyset page into 4 chunks of 50</span>
for (let i = 0; i &lt; rows.length; i += CHUNK_SIZE) {
  pageChunkNo++;
  const userIds = rows.slice(i, i + CHUNK_SIZE).map((x) =&gt; x.id);
  bulkPayload.push({
    name: 'send-chunk',
    data: { campaignId, chunkNo: pageChunkNo, userIds },
    opts: { jobId: &#96;&#36;{campaignId}-chunk-&#36;{String(pageChunkNo).padStart(3, '0')}&#96; },
  });
}
await qCamp.addBulk(bulkPayload); <span class="tok-comment">// Safe to replay on crash because jobId is deterministic!</span>
saveCheckpoint.run(lastId, chunkNo, campaignId);</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — exact milliseconds vary across runs):</p>

<div class="out">=== PHAN A: DO PIPELINE addBulk() CHIA CUM VS VONG LAP add() (200 JOB) ===
  200x queue.add()           : 34.1ms
  4x   queue.addBulk(50/cum) : 7.0ms (nhanh hon 4.9x nho Redis pipeline)

=== PHAN B: KEYSET FAN-OUT CO CHECKPOINT + CHET GIUA CHUNG + CHAY LAI KHONG TRUNG ===
  [Dispatcher] Da luu checkpoint: last_enqueued_id=200, last_chunk_no=4
  [Lan 1 — SU CO] Dispatcher crash sau addBulk trang #2 (lo 5..8) TRUOC KHI luu checkpoint DB
  [Sau crash] Redis waiting=8 lo | DB checkpoint={"last_enqueued_id":200,"last_chunk_no":4,"status":"DISPATCHING"} (lech 4 lo!)
  [Lan 2 — KHOI PHUC] Tiep tuc tu DB checkpoint...
  [Dispatcher] Da luu checkpoint: last_enqueued_id=400, last_chunk_no=8
  [Dispatcher] Da luu checkpoint: last_enqueued_id=600, last_chunk_no=12
  [Dispatcher] Da luu checkpoint: last_enqueued_id=800, last_chunk_no=16
  [Dispatcher] Da luu checkpoint: last_enqueued_id=1000, last_chunk_no=20
  [Kiem chung] Tong so lo trong Redis=20 | tong userIds=1000 | duy nhat=1000 | trung=0
  [Kiem chung] Trang thai DB cuoi: {"last_enqueued_id":1000,"last_chunk_no":20,"status":"DISPATCHED"}</div>

<p>Look at that recovery line: after Run 1 crashed, Redis already held <strong>8 chunks</strong> while the DB checkpoint still said <strong>4 chunks</strong> (a 4-chunk skew!). When Run 2 restarted from <code>last_enqueued_id=200</code>, it re-submitted chunks #5..#8 with the exact same <code>jobId</code>s, BullMQ deduplicated all 4 silently, and then pushed chunks #9..#20 — ending with <strong>exactly 20 chunks, 1,000 unique userIds, and 0 duplicates</strong>! One critical catch to remember from <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>: BullMQ's <code>jobId</code> deduplication only works while that job still exists in Redis! If workers are already draining chunks with <code>removeOnComplete: true</code> while the dispatcher is still running, chunk #5 might finish and be deleted from Redis before the crashed dispatcher restarts and re-submits chunk #5! <strong>Fix:</strong> keep completed chunk jobs in Redis for at least the campaign window (e.g., <code>removeOnComplete: { age: 3600 }</code>) AND enforce the per-item delivery ledger in Section 3 as your ultimate safety net.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>queue.addBulk(all50000Jobs)</code> in one shot because "addBulk is faster".</strong> While <code>addBulk()</code> saves network round-trips via Redis pipelining, dumping tens of thousands of jobs into a single <code>addBulk()</code> call stalls Node's event loop during JSON serialization, spikes Node heap RAM, builds a massive pipeline buffer on both the Node client and Redis, and drives up Redis latency while 50,000 Lua <code>addJob</code> scripts churn through the server (each Lua script is atomic individually so other clients' commands still interleave between pipelined commands, yet saturating Redis with a giant burst still adds noticeable tail latency to your session cache and interactive OTP queue!). <strong>How to avoid it:</strong> keep each <code>addBulk()</code> call bounded to <strong>50–500 jobs</strong> (in Demo 2, 4 chunk jobs per 200-row DB page) and yield naturally across async page loops.</p></div>

<h3>3. Partial failure inside a chunk: how to retry 3 failed users without spamming 45 innocent ones</h3>
<p>Chunked batching introduces one subtle problem that per-item jobs did not have: <strong>partial failure</strong>. Inside chunk #2 (students #51..#100):</p>
<ul>
  <li>45 students succeed (<code>200 OK</code>).</li>
  <li>2 students (#62 and #79) have broken email addresses and return <strong>permanent <code>400 Invalid Email</code></strong>.</li>
  <li>3 students (#80, #81, #82) hit a brief gateway hiccup and return <strong>transient <code>503 Service Unavailable</code></strong>.</li>
</ul>
<p>If your worker simply throws an Error on the first failure (or at the end of the loop) without recording per-item outcomes, BullMQ retries the <strong>entire chunk #2</strong> — and students #51..#61 (or all 45 who succeeded) receive the notification <strong>a second time</strong>! Worse, if you throw on the two permanent <code>400</code> errors, chunk #2 burns all 3 retries and lands in Failed even though 48 students were completely fine.</p>

<p>The clean solution combines two ideas you already know from <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1 (transient vs permanent errors)</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2 (delivery ledger &amp; idempotency keys)</a> into a <strong>Resumable Chunk Processor</strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Load already-settled items</div><div class="lz-nsub">Query <code>campaign_deliveries</code> for <code>(campaign_id, user_id IN chunk)</code>. Skip anyone already marked <code>SENT</code> or <code>PERMANENT_FAIL</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Process only pending items &amp; classify errors</div><div class="lz-nsub"><code>200 OK</code> → insert <code>SENT</code>; permanent <code>400/422</code> → insert <code>PERMANENT_FAIL</code> (do NOT throw!); transient <code>5xx/429/timeout</code> → collect into <code>transientFailed[]</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Throw ONLY if transient failures remain</div><div class="lz-nsub">If <code>transientFailed.length &gt; 0</code>, throw an Error so BullMQ retries the chunk with backoff. On attempt 2, Step 1 skips all 47 settled users and calls the gateway ONLY for the 3 pending users!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Optional alternative: <code>job.updateData()</code> checkpoint</div><div class="lz-nsub">For pure stateless jobs without a database, BullMQ offers <code>await job.updateData({ ...job.data, pendingIds: transientFailed })</code> (runs <code>HSET &lt;jobKey&gt; data</code>). However, a SQL unique-key table is strictly safer for audit trails and survives <code>removeOnComplete</code>!</div></div></div>
</div>

<p>Let us verify this live in <strong>Demo 3</strong> (<code>chay/job-5-4-batch/03-partial-failure-and-resumable-chunk.mjs</code>) on a 250-student campaign (5 chunks × 50) backed by a <code>node:sqlite</code> delivery ledger and an audited notification gateway:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-4-batch/03-partial-failure-and-resumable-chunk.mjs (core excerpt)</span>
<span class="tok-comment">// 1. Skip users already settled (SENT or PERMANENT_FAIL) on previous attempts</span>
const alreadyDone = new Set(getDoneStmt.all(campaignId, minId, maxId).map((x) =&gt; x.user_id));
const pendingIds = userIds.filter((uid) =&gt; !alreadyDone.has(uid));

const transientFailed = [];
for (const uid of pendingIds) {
  const res = fakeNotificationGateway(uid);
  if (res.status === 200) {
    upsertDelivery.run(campaignId, uid, 'SENT', null);
  } else if (res.status &gt;= 400 &amp;&amp; res.status &lt; 500) {
    upsertDelivery.run(campaignId, uid, 'PERMANENT_FAIL', res.error); <span class="tok-comment">// Do NOT fail chunk!</span>
  } else {
    transientFailed.push(uid); <span class="tok-comment">// Retry later</span>
  }
}
if (transientFailed.length &gt; 0) {
  throw new Error(&#96;Transient 503 for userIds=[&#36;{transientFailed.join(',')}]&#96;);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">=== DEMO 3: LOI MOT PHAN (PARTIAL FAILURE) &amp; PHUC HOI LO KHONG GUI TRUNG ===
  [Lo #1 lan 1] boQuaDaChot=0 | guiMoi=50 | loiVinhVien400=0 | loiTam503=0
  [Lo #2 lan 1] boQuaDaChot=0 | guiMoi=45 | loiVinhVien400=2 | loiTam503=3
  [Lo #3 lan 1] boQuaDaChot=0 | guiMoi=50 | loiVinhVien400=0 | loiTam503=0
  [Lo #4 lan 1] boQuaDaChot=0 | guiMoi=50 | loiVinhVien400=0 | loiTam503=0
  [Lo #5 lan 1] boQuaDaChot=0 | guiMoi=50 | loiVinhVien400=0 | loiTam503=0
  [Lo #2 lan 2] boQuaDaChot=47 | guiMoi=3 | loiVinhVien400=0 | loiTam503=0

=== KIEM TOAN CUOI CHIEN DICH (250 NGUOI / 5 LO) ===
  So cai SQLite   : SENT=248, PERMANENT_FAIL=2, tong=250
  Cong gui that   : tongLuotGoi=253 (248 OK + 2 loi 400 + 3 loi 503 lan dau) | guiTrung=0
  =&gt; Lo #2 retry lan 2 chi gui lai dung 3 nguoi bi 503, 45 nguoi da nhan KHONG bi spam lan hai.</div>

<p>Trace chunk #2 carefully: on attempt 1, it sent <code>45</code> notifications, logged <code>2</code> permanent <code>400</code> errors, and threw for the <code>3</code> transient <code>503</code> errors. After the 120 ms backoff, attempt 2 skipped all <strong>47</strong> already-settled students and called the gateway for <strong>only the 3 remaining students</strong>! Final audit: <code>SENT=248, PERMANENT_FAIL=2, duplicate_sends=0</code> (for this partial-failure retry where the worker did not crash mid-send). Notice also one subtlety for true batch HTTP endpoints (where 1 HTTP call sends 50 recipients at once and returns per-recipient status array): pass only <code>pendingIds</code> in that single batch call, then parse the response array item-by-item into the exact same <code>SENT</code> / <code>PERMANENT_FAIL</code> / <code>transientFailed</code> buckets!</p>

<div class="callout warn"><p><strong>Important crash-window caveat (still <em>at-least-once</em> per recipient):</strong> Notice that Demo 3 writes <code>SENT</code> to the ledger <em>after</em> <code>fakeNotificationGateway(uid)</code> succeeds. That proves <code>0 duplicates</code> when another user in the chunk fails cleanly with <code>503</code>, NOT when the worker process dies in the tiny window <em>after</em> the provider sent the message and <em>before</em> the DB <code>INSERT</code> commits — on retry, that one recipient would still receive a duplicate, so per-recipient delivery remains <strong>at-least-once</strong>. <strong>How to close or narrow this gap:</strong> (1) pass a deterministic provider <strong>idempotency key</strong> such as <code>&#36;{campaignId}:&#36;{userId}</code> on the API call when supported so the provider deduplicates retries on its side, or (2) insert a <code>PENDING</code> claim row <em>before</em> calling the gateway and update it to <code>SENT</code> afterward (so a crashed <code>PENDING</code> row is flagged for reconciliation instead of blindly re-sent).</p></div>

<h3>4. Tracking real progress: <code>job.updateProgress()</code>, the <code>:events</code> flood trap, and campaign-wide aggregation</h3>
<p>Whenever a user or admin launches a 1,000-notification campaign, the very first UX question is: <strong>"How far along is it?"</strong> In BullMQ 5, beginners constantly confuse <em>two completely different levels of progress</em>:</p>
<ol>
  <li><strong>Single-job progress (<code>job.updateProgress(progress)</code>):</strong> Verified directly in BullMQ 5.81.6's <code>types/job-progress.d.ts</code> and <code>commands/updateProgress-3.lua</code>, <code>progress</code> can be a number OR a structured object like <code>{ done: 60, total: 120, pct: 50 }</code>. Under the hood, EVERY call to <code>await job.updateProgress(...)</code> runs two Redis commands atomically in Lua:
    <ul>
      <li><code>HSET &lt;prefix&gt;:&lt;queue&gt;:&lt;jobId&gt; progress &lt;JSON&gt;</code> (persists the latest value on the job hash so polling via <code>Queue.getJob(id)</code> reads <code>job.progress</code>).</li>
      <li><code>XADD &lt;prefix&gt;:&lt;queue&gt;:events MAXLEN ~ maxEvents * event progress jobId &lt;id&gt; data &lt;JSON&gt;</code> (broadcasts a real-time event to any process subscribed via <code>QueueEvents.on('progress', ...)</code>!).</li>
    </ul>
  </li>
  <li><strong>Campaign-wide progress across 20 chunk jobs:</strong> Each chunk job only sees its own 50 recipients! Calling <code>job.updateProgress(100)</code> inside chunk #1 tells the UI "chunk #1 is 100%", NOT "the campaign is 5% done." To track all 1,000 recipients across 20 chunks running in parallel on 4 workers, you need an <strong>atomic campaign progress counter</strong> (Redis <code>HASH</code> with <code>HINCRBY</code> — see <a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Redis Lesson 5.1</a> — or a database counter table) PLUS a <strong>parent finalizer job</strong> via <code>FlowProducer</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>) that flips campaign status to <code>COMPLETED</code> once all 20 chunks finish!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>await job.updateProgress()</code> on every single item inside a tight loop.</strong> Look back at BullMQ 5.81.6's <code>commands/includes/getOrSetMaxEvents.lua</code>: the default cap on the Redis <code>:events</code> stream (<code>opts.maxLenEvents</code>) is <strong>10,000 entries</strong>! If one job loops over 10,000 items and calls <code>await job.updateProgress(i)</code> on every iteration, it fires 10,000 Redis round-trips AND pushes 10,000 progress events into <code>:events</code>. Because BullMQ writes with <code>MAXLEN ~</code> (approximate trimming from the oldest end of the stream), once the stream hits the 10,000-entry cap, any slow consumer (such as a lagging or reconnecting <code>QueueEvents</code> listener) can lose older <code>completed</code> / <code>failed</code> events before reading them! <strong>How to avoid it:</strong> ALWAYS <strong>throttle</strong> <code>updateProgress()</code> — emit only every N items (e.g., every 20–50 items, or every 5%), or every ≥ 250–500 ms, plus once at 100%.</p></div>

<p>Let us inspect BOTH levels live in <strong>Demo 4</strong> (<code>chay/job-5-4-batch/04-progress-tracking-and-throttle.mjs</code>): Part A measures unthrottled vs throttled <code>updateProgress()</code> directly via <code>XLEN :events</code>, <code>HGET job progress</code>, and <code>QueueEvents.on('progress')</code>; Part B runs a full <strong>1,000-notification campaign</strong> (20 chunks × 50 + <code>FlowProducer</code> parent finalizer) with atomic Redis <code>HINCRBY</code> progress milestones:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-4-batch/04-progress-tracking-and-throttle.mjs (core excerpt)</span>
<span class="tok-comment">// Part A: Throttle updateProgress() to every 20 items (and final item)</span>
if (i % step === 0 || i === total) {
  await job.updateProgress({ done: i, total, pct: Math.round((i * 100) / total) });
}

<span class="tok-comment">// Part B: Atomic campaign-wide progress across 20 parallel chunks via Redis HASH pipeline</span>
const res = await admin.pipeline()
  .hincrby(PROGRESS_KEY, 'sent', sent)
  .hincrby(PROGRESS_KEY, 'failed', failed)
  .hincrby(PROGRESS_KEY, 'chunksDone', 1)
  .exec();
<span class="tok-comment">// FlowProducer parent ('camp-summary') wakes automatically when all 20 chunks finish!</span></code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">=== PHAN A: updateProgress() — KHONG TIET LUU VS CO TIET LUU (120 MUC) ===
  Khong tiet luu (120 lan goi): 20.5ms | XLEN :events = 125 dong (moi lan goi them 1 dong; 10.000 muc se cham tran)
  Co tiet luu    (6 lan goi)  : 2.0ms  | XLEN :events = 11 dong
  HGET job-calm progress      : {"done":120,"total":120,"pct":100}
  QueueEvents nhan duoc       : job-calm:20/120(17%) -&gt; job-calm:40/120(33%) -&gt; job-calm:60/120(50%) -&gt; job-calm:80/120(67%) -&gt; job-calm:100/120(83%) -&gt; job-calm:120/120(100%)

=== PHAN B: TIEN DO CHIEN DICH 1.000 THONG BAO (20 LO + CHA TONG KET) ===
  [Tien do chien dich  25%] lo=5/20 | sent=250 | failed=0
  [Tien do chien dich  50%] lo=10/20 | sent=498 | failed=2
  [Tien do chien dich  75%] lo=15/20 | sent=748 | failed=2
  [Tien do chien dich 100%] lo=20/20 | sent=998 | failed=2
  [Cha tong ket] Da gom ket qua tu 20 lo con.
  [Hash tien do cuoi] {"status":"COMPLETED","total":"1000","sent":"998","failed":"2","chunksDone":"20","chunksTotal":"20"}</div>

<p>Look at Part A first: throttling from 120 calls down to 6 calls cut execution time by <strong>~10×</strong> (<code>20.5 ms → 2.0 ms</code>) and slashed <code>:events</code> stream writes from <strong>125 entries down to 11</strong> (5 lifecycle events + 6 progress events) while <code>QueueEvents</code> still delivered smooth real-time updates to any listener process! Note that <code>125 entries</code> has not overflowed the <code>10,000</code> cap yet — this small demo proves the linear rate (every single call adds 1 stream entry), which is why an unthrottled 10,000-item job will hit the cap and trigger <code>MAXLEN ~</code> approximate trimming at the oldest end, causing slow consumers to miss events. Now look at Part B: as 4 concurrent workers drained 20 chunks of 50 recipients, the atomic Redis hash cleanly tracked <code>25% → 50% → 75% → 100%</code> (even reflecting the 2 bad emails in chunk #7!), and the <code>FlowProducer</code> parent automatically ran once all 20 chunks finished to seal <code>status: "COMPLETED"</code>. To expose this progress bar to the frontend, your Express API simply reads <code>HGETALL labflow:camp:&lt;id&gt;:progress</code> (falling back to PostgreSQL once the Redis TTL expires) over HTTP polling or Server-Sent Events (SSE — a one-way HTTP stream where the server pushes live updates to the browser without repeated polling; see <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API Design Lesson 10.4</a>).</p>

<div class="callout warn"><p><strong>Important nuance about <code>HINCRBY</code> and chunk retries:</strong> in Demo 4 Part B, each chunk succeeded on attempt 1 so <code>HINCRBY</code> ran once per chunk. When a chunk retries after a partial failure (Demo 3), NEVER add all <code>50</code> blindly on every retry or your progress bar jumps past 100%! Trace Chunk #2 (50 users) with concrete numbers: on <strong>attempt 1</strong>, 45 succeed (<code>200</code>), 2 fail permanently (<code>400</code>), and 3 hit <code>503</code> → add <code>+45</code> to <code>sent</code> and <code>+2</code> to <code>failed</code> (do <em>not</em> add <code>chunksDone</code> yet, then throw). On <strong>attempt 2</strong>, only the 3 remaining users succeed → add <code>+3</code> to <code>sent</code> (reaching <code>45 + 3 = 48</code>, NOT <code>45 + 50 = 95</code>!), and only now increment <code>chunksDone +1</code>. With <code>node:sqlite</code>'s <code>INSERT ... ON CONFLICT DO NOTHING</code>, <code>stmt.run()</code> returns <code>{ changes }</code> — <code>1</code> if a brand-new row was inserted and <code>0</code> if the user was already settled (PostgreSQL gives the same count via <code>result.rowCount</code>):</p></div>

<pre><code class="language-javascript"><span class="tok-comment">// Count ONLY newly settled rows on this attempt using SQLite's r.changes (0 or 1)</span>
const r = upsertDelivery.run(campaignId, uid, 'SENT', null);
sentNow += Number(r.changes); <span class="tok-comment">// Attempt 1: +45; Attempt 2: +3 (never +50!)</span>
<span class="tok-comment">// Flush deltas before throwing on transient failures; increment chunksDone only on success</span>
if (sentNow &gt; 0) await admin.hincrby(PROGRESS_KEY, 'sent', sentNow);</code></pre>

<div class="callout warn"><p><strong>What if a child chunk exhausts all retries and lands in <code>failed</code>?</strong> By default in BullMQ <code>FlowProducer</code>, if even 1 of the 20 child chunks fails permanently, the parent job (<code>camp-summary</code>) stays stuck in <code>waiting-children</code> <strong>forever</strong> — the summary never runs and the campaign sits frozen at 85% (the exact incident in Section 7's runbook!). <strong>Production fix:</strong> set <code>ignoreDependencyOnFailure: true</code> on every child chunk (or <code>failParentOnFailure: true</code> if you want the parent itself to fail immediately). With <code>ignoreDependencyOnFailure: true</code>, BullMQ moves exhausted children to ignored failures so the <strong>parent summary job still runs even when some chunks failed</strong> (and can inspect them via <code>await job.getIgnoredChildrenFailures()</code>). Track both <code>chunksDone</code> and <code>chunksFailed</code> in the progress hash and seal final status (<code>COMPLETED</code> or <code>COMPLETED_WITH_ERRORS</code>) once <code>chunksDone + chunksFailed === chunksTotal</code>:</p></div>

<pre><code class="language-javascript"><span class="tok-comment">// Child chunk opts so a permanently failed chunk does NOT freeze the FlowProducer parent forever</span>
opts: {
  jobId: &#96;&#36;{CAMPAIGN_ID}-chunk-&#36;{chunkNo}&#96;,
  attempts: 5,
  ignoreDependencyOnFailure: true, <span class="tok-comment">// Parent still wakes up even if this chunk exhausts retries</span>
}
<span class="tok-comment">// Inside worker 'failed' handler (when job.attemptsMade &gt;= job.opts.attempts):</span>
<span class="tok-comment">// HINCRBY PROGRESS_KEY chunksFailed 1 -&gt; finalize when chunksDone + chunksFailed === chunksTotal</span></code></pre>

<h3>5. How to choose the right batch size: a practical back-of-the-envelope formula</h3>
<p>Students always ask: <em>"Why 50 per chunk? Why not 10, or 500, or 5,000?"</em> Batch size is never a magic constant — you pick it with quick <strong>back-of-the-envelope math</strong> (rough rounded estimates to sanity-check limits before writing code) bounded by <strong>four real constraints</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Constraint 1: Provider batch limit</span><span class="lz-v">Never exceed what the downstream API accepts in one request (for example, if a push or email batch API caps at 50 or 100 recipients per call, make <code>chunkSize</code> a divisor or exact match of that cap).</span></div>
  <div class="lz-layer"><span class="lz-k">Constraint 2: Graceful shutdown &amp; lock renewal</span><span class="lz-v">Keep worst-case chunk runtime comfortably inside your deploy graceful-shutdown window (e.g., 10–15 s) so deployments drain in-flight chunks cleanly instead of killing the worker mid-batch. (BullMQ automatically renews a job's <code>lockDuration</code> every <code>lockDuration / 2</code> while the event loop is free, so running longer than 30 s alone does not stall a job — stalling happens only if synchronous work blocks the event loop or the process is killed and cannot renew its lock.)</span></div>
  <div class="lz-layer"><span class="lz-k">Constraint 3: Outbound rate limit</span><span class="lz-v">Check <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>: if your provider allows 10 emails/second and you send sequentially inside a chunk, a 50-item chunk takes ~5 s (great!), whereas a 500-item chunk takes ~50 s (too long!).</span></div>
  <div class="lz-layer"><span class="lz-k">Constraint 4: Redis RAM &amp; payload size</span><span class="lz-v">Remember Demo 1: each BullMQ job with small ID-only payload uses ~300–800 B in Redis. Keeping chunks around 50–200 IDs keeps total keys small without making individual job hashes bloated.</span></div>
</div>

<p><strong>Worked back-of-the-envelope example (you can recalculate with your own numbers):</strong></p>
<ul>
  <li><em>Assumptions (illustrative for LabFlow Notify):</em> Campaign size = <code>10,000 students</code>; email provider accepts <code>50 recipients / batch HTTP call</code>; each batch call averages <code>400 ms</code> (<strong>p95</strong> = <code>1,200 ms</code> — meaning 95% of calls finish within 1.2 s and only the slowest 5% take longer); bulk queue <code>lf-bulk</code> has <code>concurrency = 4</code>; target graceful shutdown ≤ <code>10 seconds</code>.</li>
  <li><em>Chunk size:</em> Picking <code>chunkSize = 50</code> gives <code>10,000 / 50 = 200 chunk jobs</code> (~160 KB total in Redis). Each chunk runs 1 batch HTTP call (~0.4 s average, ~1.2 s p95) — finishing well under the 10 s deploy graceful-shutdown window.</li>
  <li><em>Estimated wall-clock time:</em> <code>200 chunks / 4 concurrent workers × 0.4 s = ~20 seconds</code> total (plus any outbound rate-limit cooldown from Lesson 5.2).</li>
</ul>

<div class="callout ok"><p><strong>Two production &amp; interview facts to keep straight:</strong> (1) Open-source <strong>BullMQ OSS</strong> does <em>not</em> have a built-in worker mode that pulls a batch of separate jobs at once (that is a paid <strong>BullMQ Pro</strong> feature), so "batching" here means packing multiple recipients into a single chunk job. (2) Any Redis instance backing BullMQ queues MUST be configured with <code>maxmemory-policy noeviction</code> — scaling up batch queues must never allow Redis to silently evict active job hashes, locks, or progress keys!</p></div>

<h3>6. "What if…" scenarios, real-world <code>cuongthai.com</code> lessons, and the attacker's perspective</h3>
<p>Before shipping any batching pipeline, stress-test it against four real edge cases:</p>
<ol>
  <li><strong>What if new students register or unsubscribe while the dispatcher is halfway through 50,000 rows?</strong> Take a <code>snapshot_at</code> timestamp when the campaign is created and filter <code>WHERE id &gt; ? AND created_at &lt;= snapshot_at AND opted_in = 1 ORDER BY id ASC</code> so newly registered students do not shift the total count mid-run. Inside the chunk worker, always re-read <code>opted_in</code> right before sending so someone who unsubscribed 30 seconds ago is respected immediately!</li>
  <li><strong>What if the admin realizes there is a typo in the announcement at chunk #6 of 20 and clicks "Cancel"?</strong> Store <code>status = 'CANCELLED'</code> in the campaign Redis hash / DB table. Check that flag at the start of every chunk (and between sub-batches inside a chunk) so remaining chunks exit immediately without calling the gateway — cooperating cleanly with cancellation just like <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Lesson 2.4</a>.</li>
  <li><strong>What if you set <code>removeOnComplete: true</code> on a single batch job whose progress the frontend polls via <code>queue.getJob(jobId)</code>?</strong> The instant the job hits 100%, BullMQ deletes its Redis hash — so the frontend's very next poll receives <code>null</code> (<code>404 Job Not Found</code>) instead of <code>100% Completed</code>! <strong>Fix:</strong> either set <code>removeOnComplete: { age: 3600 }</code> OR always read campaign status/progress from your persistent progress hash / Postgres table, never solely from ephemeral BullMQ job keys.</li>
  <li><strong>What if you fan out 1,000+ child chunks (50,000+ recipients) inside a SINGLE <code>FlowProducer.add()</code>?</strong> Remember from <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a> that <code>FlowProducer.add()</code> wraps the entire tree in one atomic Redis <code>MULTI/EXEC</code>! For 20–200 chunks (like 1,000–10,000 recipients), <code>FlowProducer.add()</code> is awesome. For 50,000+ recipients (1,000+ chunks), do NOT put 1,000+ children in one <code>FlowProducer.add()</code>; instead use the Keyset Dispatcher (Demo 2) + atomic <code>chunksDone + chunksFailed === chunksTotal</code> check in Redis/DB (or trigger the summary job when that counter hits <code>chunksTotal</code>!).</li>
</ol>

<div class="note-ct"><p><strong>Real-world tie-in — <code>cuongthai.com</code> production constraints:</strong> On <code>cuongthai.com</code>, Cloudflare drops any HTTP request that waits longer than ~100–125 seconds (<code>524 Timeout</code>), so any bulk notification or report export MUST return <code>202 Accepted</code> immediately and run in background batches. Because the entire stack (Next.js + Express + PostgreSQL + Redis) shares <strong>one single 6 GB RAM VPS</strong>, loading unbounded rows into Node RAM or dumping tens of thousands of bulky jobs into Redis risks triggering Linux OOM killer (<code>Exited 137</code> — the OS kernel forcefully terminates the process with <code>SIGKILL</code> because the machine ran out of RAM). Even more importantly, recall the real <strong>10/10/2026 incident</strong> on <code>cuongthai.com</code>: an automated dev/test run fired REAL report emails outward to fake addresses, causing dozens of bounces! That is why every batch notification worker in LabFlow MUST enforce an automatic <strong>sandbox/sink mode</strong> whenever <code>NODE_ENV !== 'production'</code> (writing to a local file or <strong>Mailpit</strong> — a lightweight local fake-SMTP inbox that catches dev/test emails so nothing ever leaves your machine — instead of a real SMTP/email API).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Attacker's perspective — Mass-Notification Amplification &amp; Unbounded Batch Exhaustion.</strong> Imagine an attacker compromises a single club-leader account (or exploits a missing permission check on <code>POST /api/campaigns/send</code>) and triggers <em>"Notify all users matching filter <code>*</code>"</em> 50 times in a row. One tiny 200-byte HTTP request amplifies into 50 × 10,000 = 500,000 notification attempts: flooding Redis RAM, burning your entire daily email quota (blocking real password-reset OTPs), damaging your domain's email reputation (bounces and complaints hurt <strong>SPF/DKIM/DMARC</strong> — the DNS authentication rules mail providers use to verify your sender identity), and spamming every student on campus! <strong>Four-layer defense:</strong> (1) strict <strong>RBAC</strong> (Role-Based Access Control — checking what each user role is allowed to do) + hard server-side recipient cap per role (e.g., club leaders can only target members of their own club, never site-wide); (2) idempotent <code>campaignId</code> + per-actor cooldown deduplication (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>); (3) isolate campaigns onto the dedicated <code>lf-bulk</code> lane (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>) with a hard daily quota cap (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>); and (4) require preview/dry-run count confirmation above a threshold (e.g. &gt; 500 recipients) plus mandatory sandbox sink outside production.</p></div>

<h3>7. 🏢 How companies do this in production</h3>
<p>In production Node.js backends (Express/NestJS + Prisma + PostgreSQL + BullMQ), bulk notification systems follow a clean three-stage pipeline separated onto dedicated queues:</p>
<ul>
  <li><strong>Queue &amp; job naming convention:</strong> <code>lf-bulk-camp-dispatch</code> (reads keyset pages and pushes chunk jobs), <code>lf-bulk-camp-chunk</code> (processes 50–100 recipients per job with outbound rate limiter), and <code>lf-bulk-camp-summary</code> (finalizes campaign metrics, sends admin completion notice).</li>
  <li><strong>Production TypeScript fan-out skeleton</strong> <em>(illustrative code — not executed in this lesson because it requires a live PostgreSQL + Prisma database; equivalent behavior was executed live on <code>node:sqlite</code> in Demo 2 &amp; Demo 3 above)</em>:</li>
</ul>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative production pattern: Express/Prisma Keyset Fan-Out + Safe Delta Progress</span>
<span class="tok-comment">// (Not executed here — needs live PostgreSQL/Prisma; equivalent verified in Demo 2 &amp; Demo 3)</span>
interface DispatchJobData {
  campaignId: string;
  snapshotAt: string; <span class="tok-comment">// ISO timestamp fixed when campaign was created</span>
}

const PAGE_SIZE = 200;
const CHUNK_SIZE = 50;
<span class="tok-comment">// Match the custom Redis key prefix ('labflow'); BullMQ defaults to 'bull' if omitted</span>
const chunkQueue = new Queue('lf-bulk-camp-chunk', { connection, prefix: 'labflow' });

export async function dispatchCampaign(campaignId: string, snapshotAt: Date) {
  let camp = await prisma.campaign.findUniqueOrThrow({ where: { id: campaignId } });
  let lastId = camp.lastEnqueuedUserId;
  let chunkNo = camp.lastChunkNo;

  while (true) {
    <span class="tok-comment">// Re-check cancellation between every DB page</span>
    const fresh = await prisma.campaign.findUnique({ where: { id: campaignId }, select: { status: true } });
    if (!fresh || fresh.status === 'CANCELLED') return { stopped: true, lastId, chunkNo };

    <span class="tok-comment">// Keyset pagination: O(log N) index scan, immune to OFFSET drift</span>
    const users = await prisma.student.findMany({
      where: { id: { gt: lastId }, optedIn: true, createdAt: { lte: snapshotAt } },
      orderBy: { id: 'asc' },
      take: PAGE_SIZE,
      select: { id: true },
    });
    if (users.length === 0) break;

    const bulk = [];
    let nextChunkNo = chunkNo;
    for (let i = 0; i &lt; users.length; i += CHUNK_SIZE) {
      nextChunkNo++;
      bulk.push({
        name: 'send-chunk',
        data: { campaignId, chunkNo: nextChunkNo, userIds: users.slice(i, i + CHUNK_SIZE).map((u) =&gt; u.id) },
        opts: {
          jobId: &#96;&#36;{campaignId}-chunk-&#36;{String(nextChunkNo).padStart(4, '0')}&#96;,
          attempts: 5,
          backoff: { type: 'exponential', delay: 2000 },
          removeOnComplete: { age: 86400 }, <span class="tok-comment">// Keep 24h so jobId dedup survives dispatcher retries</span>
        },
      });
    }

    await chunkQueue.addBulk(bulk);
    lastId = users[users.length - 1].id;
    chunkNo = nextChunkNo;
    await prisma.campaign.update({
      where: { id: campaignId },
      data: { lastEnqueuedUserId: lastId, lastChunkNo: chunkNo },
    });
  }
}</code></pre>

<ul>
  <li><strong>Incident runbook — "Campaign stuck at 85% for 20 minutes":</strong>
    <ol>
      <li>Inspect live campaign hash &amp; BullMQ queue counts with <code>redis-cli</code> (below) or Bull Board (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">see Lesson 8.1</a>).</li>
      <li>Check whether chunks are sitting in <code>:delayed</code> (waiting for backoff/rate-limit cooldown) or <code>:failed</code> (exhausted retries), AND check <code>lf-bulk-camp-summary:waiting-children</code>: if a child chunk entered <code>:failed</code> without <code>ignoreDependencyOnFailure: true</code>, the <code>FlowProducer</code> parent stays stuck in <code>waiting-children</code> until you retry that child (or configure <code>ignoreDependencyOnFailure: true</code> + <code>chunksDone + chunksFailed === chunksTotal</code> so the summary still finalizes with partial errors).</li>
      <li>Query <code>SELECT status, COUNT(*) FROM campaign_deliveries WHERE campaign_id = $1 GROUP BY status;</code> in Postgres to see the exact ground truth.</li>
      <li>Fix the upstream issue (e.g., expired API key or provider outage), then retry ONLY the failed chunk jobs (never click "Send Campaign" again with a new <code>campaignId</code>, or everyone receives a duplicate!).</li>
    </ol>
  </li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># Diagnostic commands for a stuck batch campaign (replace 'labflow' with your Queue prefix; default is 'bull')</span>
redis-cli HGETALL labflow:camp:camp-labflow-1000:progress
redis-cli LLEN    labflow:lf-bulk-camp-chunk:wait
redis-cli ZCARD   labflow:lf-bulk-camp-chunk:delayed
redis-cli ZCARD   labflow:lf-bulk-camp-chunk:failed
redis-cli ZCARD   labflow:lf-bulk-camp-summary:waiting-children
redis-cli XLEN    labflow:lf-bulk-camp-chunk:events</code></pre>

<ul>
  <li><strong>PR Review Checklist for every batch job ("What if this runs twice?"):</strong>
    <ol>
      <li>Does fan-out use keyset pagination (<code>id &gt; lastId</code>) instead of unbounded <code>findMany()</code> or <code>OFFSET</code>?</li>
      <li>Are <code>addBulk()</code> calls chunked (≤ 500 jobs/call) with deterministic <code>jobId</code>s and non-immediate <code>removeOnComplete</code>?</li>
      <li>If recipient #30 inside a 50-recipient chunk throws a 503, does retrying the chunk skip recipients #1–#29?</li>
      <li>Are permanent <code>4xx</code> item errors recorded without failing the whole chunk?</li>
      <li>Is <code>job.updateProgress()</code> throttled, and is there a mandatory sandbox/sink guard when <code>NODE_ENV !== 'production'</code>?</li>
    </ol>
  </li>
</ul>

<h3>8. 🎯 What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "You need to send 1,000 notification emails when an admin clicks Publish. Do you create 1 BullMQ job for all 1,000, 1,000 separate jobs, or 20 chunks of 50? Why?"</strong>
    <ul>
      <li><em>Model answer:</em> I avoid 1 giant job because it has zero parallelism, slows down graceful shutdowns during deploys, and a failure at #642 forces a retry from the start unless every recipient is checkpointed (note: long async jobs do not stall just for exceeding 30 s <code>lockDuration</code> because BullMQ renews the lock every <code>lockDuration / 2</code> while the event loop is free — stalling happens only if the event loop is blocked synchronously or the process dies). Between 1,000 single jobs and 20 chunks of 50, I prefer <strong>20 chunks of 50</strong> when emails are uniform or the provider supports batch APIs: it cuts Redis keys/RAM dramatically, reduces HTTP round-trips by 50×, and still runs chunks in parallel. I would only choose 1 job per item if each item is slow/heavy (e.g., generating a custom PDF per user).</li>
      <li><em>Follow-up "Why?":</em> "Why not just call <code>queue.addBulk()</code> once with all 100,000 jobs?" → Because <code>addBulk()</code> buffers all <code>Job</code> objects in Node RAM, creates a giant pipeline buffer, and spikes Redis latency under a sudden burst of 100,000 Lua scripts (even though each Lua script is atomic individually and other clients can interleave between pipelined commands); and it uses <code>pipeline()</code> (not atomic <code>MULTI/EXEC</code>), so you must chunk <code>addBulk()</code> calls with checkpoints + deterministic <code>jobId</code>s.</li>
      <li><em>Common mistake:</em> Answering "always 1 job per user because BullMQ is fast" without considering Redis memory (<code>maxmemory</code>) or provider batch endpoints.</li>
    </ul>
  </li>
  <li><strong>[Junior · 1–2 years] "In a 50-user chunk, user #30 hits a transient 503 and user #31 has an invalid email (400). BullMQ retries the chunk. How do you stop users #1–#29 from getting emailed twice?"</strong>
    <ul>
      <li><em>Model answer:</em> Maintain a per-item delivery ledger in PostgreSQL (<code>PRIMARY KEY (campaign_id, user_id)</code>) storing <code>SENT</code> or <code>PERMANENT_FAIL</code>. User #31's <code>400</code> is saved as <code>PERMANENT_FAIL</code> without throwing. Only transient errors like #30's <code>503</code> cause the chunk to throw and retry. At the start of attempt 2, the worker filters out every <code>user_id</code> already present in the ledger and calls the gateway only for user #30. Note that writing <code>SENT</code> after calling the gateway is still <em>at-least-once</em> if the worker crashes right between sending and committing the DB row — to close that gap, pass an idempotency key <code>&#36;{campaignId}:&#36;{userId}</code> to the provider or write a <code>PENDING</code> row before sending.</li>
      <li><em>Follow-up "Why?":</em> "Could you just store <code>processedIds</code> via <code>job.updateData()</code> in Redis instead of Postgres?" → For lightweight non-critical jobs, yes, but Redis job data is ephemeral (deleted by <code>removeOnComplete</code>), lacks SQL auditing/reporting for admins, and does not survive if someone accidentally re-enqueues the same campaign under a new job ID.</li>
      <li><em>Common mistake:</em> Catching all errors silently (losing transient 503 deliveries forever) OR throwing on <code>400 Invalid Email</code> (wasting retries and poisoning the whole chunk).</li>
    </ul>
  </li>
  <li><strong>[Mid · 2–3 years] "Your campaign fans out into 20 parallel chunk jobs. How do you power a live <code>642 / 1,000 (64%)</code> progress bar without breaking Redis or exceeding 100% on retries?"</strong>
    <ul>
      <li><em>Model answer:</em> Never rely on a single chunk's <code>job.updateProgress()</code> alone — each chunk only knows its own slice. Maintain an atomic campaign progress hash in Redis (<code>total, sent, failed, chunksDone, chunksFailed, chunksTotal</code>) incremented via <code>HINCRBY</code> ONLY by the <em>newly settled delta</em> per attempt (so retries never double-count), and throttle any <code>job.updateProgress()</code> calls so we do not flood BullMQ's <code>:events</code> stream (default <code>maxLenEvents = 10,000</code>). Serve live reads via polling or SSE, and persist the final summary to Postgres when the parent finalizer runs (with <code>ignoreDependencyOnFailure: true</code> on child chunks so failed chunks do not freeze the parent) or when <code>chunksDone + chunksFailed === chunksTotal</code>.</li>
      <li><em>Follow-up "Why?":</em> "What breaks if you set <code>removeOnComplete: true</code> and the frontend polls <code>queue.getJob(id)</code>?" → The job hash disappears the millisecond it finishes, causing the UI to get a 404 right at 100%.</li>
      <li><em>Common mistake:</em> Calling <code>await job.updateProgress()</code> inside a tight per-item loop of 10,000 items or running <code>SELECT COUNT(*)</code> on a 10M-row table every second from 50 open admin tabs.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ years] "Design a 500,000-notification fan-out on a single 6 GB VPS without OOMing Node, stalling Redis, or delaying login OTPs."</strong>
    <ul>
      <li><em>Model answer:</em> Isolate campaigns onto a dedicated <code>lf-bulk</code> queue with bounded concurrency so <code>lf-interactive</code> OTPs never stall (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>). Use a Keyset Fan-Out Dispatcher with fixed <code>snapshot_at</code>, reading pages of 500 IDs (<code>WHERE id &gt; lastId</code>) and applying <strong>backpressure</strong> (deliberately slowing or pausing the producer when the queue backs up — e.g., pause dispatching if <code>qBulk.getWaitingCount() &gt; 2,000</code> so Redis RAM stays bounded instead of holding all 10,000 chunks at once!). Process chunks of 50–100 with outbound rate limiting (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>), per-item Postgres delivery ledger (plus provider idempotency keys), cooperative cancellation checks, and atomic delta progress reporting.</li>
      <li><em>Follow-up "Why?":</em> "Why add backpressure on <code>getWaitingCount()</code> during fan-out?" → Because 500,000 recipients even at 50/chunk = 10,000 chunks; if 5 campaigns launch together on a 6 GB VPS shared with Postgres and Redis, pacing the dispatcher keeps Redis queue memory flat and predictable!</li>
      <li><em>Common mistake:</em> Putting 10,000 children into a single <code>FlowProducer.add()</code> (bloating a single Redis <code>MULTI/EXEC</code> transaction) or loading all 500,000 user objects into RAM.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run all 4 demos in <code>chay/job-5-4-batch/</code> on your machine (Node 22+ LTS + local <code>redis-server</code>): <code>01-ba-chien-luoc-1000-thong-bao.mjs</code>, <code>02-keyset-fanout-and-chunk-addbulk.mjs</code>, <code>03-partial-failure-and-resumable-chunk.mjs</code>, and <code>04-progress-tracking-and-throttle.mjs</code>.</li>
    <li>In <code>chay/job-5-4-batch/01-ba-chien-luoc-1000-thong-bao.mjs</code>, change <code>CHUNK_SIZE</code> from <code>50</code> to <code>20</code> (50 chunks) and then to <code>200</code> (5 chunks). Compare <code>DBSIZE</code>, <code>MEMORY USAGE</code>, and total runtime across all three chunk sizes.</li>
    <li>In <code>chay/job-5-4-batch/03-partial-failure-and-resumable-chunk.mjs</code>, add a second transient failure wave on attempt 2 for <code>userId = 82</code> (so attempt 2 sends <code>80, 81</code> and fails only <code>82</code>, then attempt 3 finishes <code>82</code>). Verify that <code>guiTrung=0</code> still holds!</li>
    <li>In <code>chay/job-5-4-batch/04-progress-tracking-and-throttle.mjs</code>, add a cooperative cancellation check: set <code>HSET PROGRESS_KEY status CANCELLED</code> right after chunk #10 completes, make remaining chunks skip sending when cancelled, and verify the final hash stops between <strong>500 and ~650 <code>sent</code></strong> (because <code>concurrency = 4</code>, up to 3 other chunks already in flight when the <code>CANCELLED</code> flag is written will finish their current batch before remaining queued chunks see the flag and exit).</li>
  </ol>
  <p><strong>Done when:</strong> All 4 scripts exit cleanly with code 0; your modified Demo 3 logs 3 attempts for chunk #2 while printing <code>SENT=248, PERMANENT_FAIL=2, tong=250</code> and <code>guiTrung=0</code>; and your modified Demo 4 halts cleanly mid-campaign on cancellation without throwing unhandled errors.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Chunked Batching (Micro-batching)</span><span class="v">Splitting a large collection of work (e.g., 1,000 recipients) into medium-sized job chunks (e.g., 20 × 50) to balance Redis overhead, parallelism, and failure blast radius.</span></div>
  <div class="kv"><span class="k">Fan-Out Dispatcher</span><span class="v">A lightweight coordinator job that scans targets page by page and enqueues bounded worker jobs instead of doing the heavy delivery itself.</span></div>
  <div class="kv"><span class="k">Keyset Pagination</span><span class="v">Paginating with <code>WHERE id &gt; lastId ORDER BY id ASC LIMIT N</code> for O(log N) speed and zero row-drift compared to <code>OFFSET</code>.</span></div>
  <div class="kv"><span class="k">Redis Pipeline (<code>addBulk</code>)</span><span class="v">Batching multiple Redis commands into fewer network round-trips; fast, but NOT atomic like <code>MULTI/EXEC</code>.</span></div>
  <div class="kv"><span class="k">Partial Failure</span><span class="v">When some items inside a batch succeed while others fail transiently (5xx) or permanently (4xx), requiring per-item state to retry safely.</span></div>
  <div class="kv"><span class="k">Progress Throttling</span><span class="v">Limiting <code>job.updateProgress()</code> calls to periodic steps or time intervals so you do not flood BullMQ's Redis <code>:events</code> stream (default cap 10,000).</span></div>
  <div class="kv"><span class="k">Campaign Aggregator</span><span class="v">An atomic counter (Redis <code>HASH</code> / DB) plus optional <code>FlowProducer</code> parent (with <code>ignoreDependencyOnFailure: true</code>) that combines progress across many parallel chunk jobs into one user-facing percentage.</span></div>
  <div class="kv"><span class="k">Backpressure</span><span class="v">Deliberately pausing or slowing down the producer (dispatcher) when the queue grows past a threshold (e.g., <code>getWaitingCount() &gt; 2,000</code>) so Redis memory stays flat.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Avoid both extremes for bulk notifications: <strong>1 monolith job</strong> has zero parallelism, slow deploy shutdowns, and a huge retry blast radius, while <strong>1,000 tiny jobs</strong> burns ~18× more Redis RAM and misses provider batch APIs — <strong>chunked batching (20 × 50)</strong> is the sweet spot (packing multiple items into one job in BullMQ OSS, backed by Redis <code>maxmemory-policy noeviction</code>).</li>
  <li><code>Queue.addBulk()</code> uses <code>client.pipeline()</code> (not atomic <code>MULTI/EXEC</code>): always pair <strong>Keyset Pagination</strong> (<code>id &gt; lastId</code>) with bounded <code>addBulk()</code> slices, DB checkpoints, and deterministic <code>jobId</code>s (plus non-immediate <code>removeOnComplete</code>).</li>
  <li>Protect every chunk against <strong>partial failure</strong> using a per-item delivery ledger (<code>SENT</code> / <code>PERMANENT_FAIL</code>): never fail a whole chunk for a permanent <code>400</code> email, skip already-settled users on transient <code>503</code> retries, and remember post-send ledger writes remain <em>at-least-once</em> per recipient (close the mid-send crash gap with a provider idempotency key <code>&#36;{campaignId}:&#36;{userId}</code> or a pre-send <code>PENDING</code> row).</li>
  <li>Every <code>job.updateProgress()</code> call runs <code>HSET</code> + <code>XADD :events</code> (default cap 10,000 with approximate <code>MAXLEN ~</code> trimming): always <strong>throttle</strong> progress updates per batch/interval, never per item in a tight loop.</li>
  <li>Track multi-chunk campaign progress with atomic delta increments (<code>r.changes</code>) in a Redis <code>HASH</code> (or DB) plus a <code>FlowProducer</code> parent finalizer configured with <code>ignoreDependencyOnFailure: true</code> (or atomic <code>chunksDone + chunksFailed === chunksTotal</code>) so failed chunks never leave campaigns frozen forever.</li>
  <li>Next up: apply everything from Chapter 5 (flows, rate limits, fairness, and batching) together in <a href="/courses/background-jobs/learn?lessonSlug=job-5-5-lab">Lesson 5.5 — Lab Chapter 5 &amp; Project Milestone 5</a>!</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Official guide for <code>addBulk</code>, <code>updateProgress</code>, <code>QueueEvents</code>, <code>FlowProducer</code>, and production patterns.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code (taskforcesh/bullmq)</span><span class="lc-sub">Inspect <code>Job.createBulk</code>, <code>updateProgress-3.lua</code>, and <code>getOrSetMaxEvents.lua</code> directly in source.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Redis Pipelining, <code>MEMORY USAGE</code>, Hashes (<code>HINCRBY</code>), and Streams (<code>XADD MAXLEN</code>).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for built-in <code>node:sqlite</code> (<code>DatabaseSync</code>) and <code>performance.now()</code> used in all four demos.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Luồng việc, giới hạn tần suất và ưu tiên</span>
<h2>Gom việc theo lô: gửi 1.000 thông báo mà không làm phình Redis, không gửi trùng và không mất tiến độ</h2>
<p class="lead">Giả sử phòng đào tạo trên <strong>LabFlow</strong> bấm nút <strong>"Gửi thông báo đổi lịch phòng lab ngày mai cho 1.000 sinh viên."</strong> Nhét cả 1.000 người vào <strong>1 job khổng lồ</strong> thì chỉ cần mạng chập chờn ở sinh viên #642 là có nguy cơ gửi trùng lại từ #1 đến #641; còn rải <strong>1.000 job lẻ</strong> thì tốn gần 300 KB RAM Redis, 1.005 khoá và 1.000 lượt gọi HTTP tách rời. Trong bài này bạn sẽ đo thật cả ba mức chia lô trên BullMQ 5.81.6, dựng <strong>bộ rải việc phân trang con trỏ (Keyset Fan-Out Dispatcher)</strong> chịu được chết giữa chừng bằng <code>addBulk()</code> chia cụm + <code>jobId</code> xác định, xử lý <strong>lỗi một phần (partial failure)</strong> trong lô không gửi lại những người đã chốt, và theo dõi <strong>tiến độ từng job lẫn toàn chiến dịch</strong> mà không làm tràn stream <code>:events</code> của Redis.</p>

<div class="callout ok"><p>↪ Đã học ở các bài trước trên web (bài này không giảng lại phần nền):</p>
<ul>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js — Bài 13.2: BullMQ cơ bản</a> — phép đo nhập môn cho thấy <code>addBulk()</code> nhanh hơn nhiều so với vòng lặp gọi <code>add()</code> lẻ.</li>
  <li><a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js — Bài 13.4: Lịch trình</a> — ý tưởng ban đầu về rải bản tin thay vì chạy một vòng lặp cron khổng lồ.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design — Bài 10.1: API bất đồng bộ</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">Bài 10.2: Hàng đợi và worker</a> — trả <code>202 Accepted</code>, tài nguyên công việc và khung tiến độ cơ bản <code>{ done, total, percent }</code>.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design — Bài 3.2: Phân trang con trỏ</a> — vì sao phân trang keyset vượt trội <code>OFFSET</code> trên trang sâu và bảng đang đổi.</li>
</ul>
<p>Bài này đi SÂU HẲN vào <strong>kỹ thuật gom lô trong BullMQ 5</strong>: đo định lượng 3 cỡ lô, mổ ruột <code>Job.createBulk()</code> dùng Redis <code>pipeline()</code> (KHÔNG nguyên tử như <code>MULTI/EXEC</code>), sống sót khi dispatcher chết nửa đường hoặc lỗi một phần giữa lô, và dựng hệ thống theo dõi tiến độ có tiết lưu (throttling) cho <strong>LabFlow Notify</strong>.</p></div>

<p>Bài này cũng nối trực tiếp với ba bài vừa học của Chương 5: <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1 (Luồng cha–con)</a> để tổng kết cuối chiến dịch, <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2 (Hàng đợi giới hạn tần suất)</a> để tôn trọng hạn mức nhà cung cấp, và <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3 (Công bằng và hàng đợi riêng)</a> để tách toàn bộ chiến dịch hàng loạt sang làn <code>lf-bulk</code> riêng, không bao giờ làm chậm mã OTP đăng nhập.</p>

<h3>1. Gửi 1.000 thông báo: ba chiến lược chia lô — và hình ảnh bó phong bì ở phòng văn thư</h3>
<p>Hãy tưởng tượng văn phòng trường cần phát <strong>1.000 phong bì thông báo học phí</strong> tới các phòng trước 12 giờ trưa. Có đúng ba cách giao cho nhân viên chuyển phát:</p>
<ul>
  <li><strong>Chiến lược A — Nhét cả 1.000 phong bì vào 1 thùng các-tông khổng lồ (1 job × 1.000 người):</strong> Chỉ một nhân viên vác cả thùng đi từ đầu tới cuối. Không ai phụ được; tới phòng #642 nhân viên vấp ngã rớt hồ sơ thì cả chuyến bị đánh hỏng, và nếu không có sổ ký nhận từng phòng, người đi thay phải phát lại từ phòng #1!</li>
  <li><strong>Chiến lược B — 1.000 phiếu giao lẻ (1.000 job × 1 người):</strong> Mỗi phong bì một phiếu riêng, một hồ sơ theo dõi riêng, một chuyến đi riêng. Một địa chỉ sai chỉ hỏng đúng 1 phiếu — cô lập tuyệt vời! — nhưng văn thư tốn nửa buổi in 1.000 phiếu, tủ hồ sơ đầy ắp, còn nhân viên tốn thời gian chạy đi chạy lại hơn là phát thư.</li>
  <li><strong>Chiến lược C — 20 xấp cột dây thun, mỗi xấp 50 phong bì (20 job lô × 50 người):</strong> Bốn nhân viên cùng ôm 4 xấp đi song song, phòng thư quét 1 xấp trong một lần gọi batch API, tủ hồ sơ chỉ tốn 20 ngăn, và nếu 1 xấp gặp mưa chỉ đúng phần còn lại của xấp đó cần xử lý lại.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Chiến lược A: 1 × 1.000</span><span class="lz-v"><strong>Job khổng lồ (Monolith Job).</strong> Tốn ít khoá Redis nhất (6 khoá), nhưng song song = 0, tắt êm lúc deploy rất lâu, và <strong>bán kính nổ</strong> (blast radius — số lượng người bị ảnh hưởng lan theo khi chỉ 1 lỗi xảy ra) cực lớn vì retry phải gửi lại từ đầu nếu không lưu vết từng người. Lưu ý: job chạy lâu hơn <code>lockDuration</code> (mặc định 30 giây) không tự bị treo (stalled), vì worker tự gia hạn khoá mỗi khoảng <code>lockDuration / 2</code> khi event loop còn rảnh; stalled chỉ xảy ra khi event loop bị chặn đồng bộ hoặc tiến trình chết trước khi kịp gia hạn (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>).</span></div>
  <div class="lz-layer"><span class="lz-k">Chiến lược B: 1.000 × 1</span><span class="lz-v"><strong>Rải từng mục (Per-Item Fan-Out).</strong> Cô lập lỗi tốt nhất (1 người lỗi chỉ retry đúng 1 job), hợp khi mỗi mục rất nặng (xuất PDF, gọi LLM), nhưng nhân gấp nhiều lần số khoá Redis, RAM và lượt gọi HTTP khi mỗi mục nhỏ lẻ và bên thứ ba có batch API.</span></div>
  <div class="lz-layer"><span class="lz-k">Chiến lược C: 20 × 50</span><span class="lz-v"><strong>Chia lô vừa (Chunked Batching / Micro-Batching).</strong> Điểm ngọt cho gửi thông báo hàng loạt, ghi lô CSDL và tổng hợp webhook: giảm 40× số khoá Redis, tận dụng batch API, rút êm nhanh lúc deploy và giới hạn bán kính nổ chỉ trong 1 lô.</span></div>
</div>

<p>Đừng đoán bằng cảm tính — hãy đo trực tiếp cả ba chiến lược trên BullMQ 5.81.6 + Redis 8.2.2 thật trong <strong>Demo 1</strong> (<code>chay/job-5-4-batch/01-ba-chien-luoc-1000-thong-bao.mjs</code>). Ta đo đúng số khoá Redis (<code>DBSIZE</code>), đúng lượng RAM của các khoá hàng đợi qua lệnh <code>MEMORY USAGE</code> (loại nhiễu bộ đệm kết nối TCP), thời gian nạp, thời gian chạy (so sánh API đơn 2 ms/người với batch API 8 ms/50 người), và tình huống nổ ở người #642 của Chiến lược A:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-4-batch/01-ba-chien-luoc-1000-thong-bao.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Đo chính xác RAM Redis mà các khoá hàng đợi chiếm bằng pipeline MEMORY USAGE</span>
async function keysMemoryBytes(redis, pattern) {
  const keys = await redis.keys(pattern);
  if (keys.length === 0) return 0;
  const pipe = redis.pipeline();
  for (const k of keys) pipe.memory('USAGE', k);
  const res = await pipe.exec();
  return res.reduce((sum, [err, val]) =&gt; sum + (!err &amp;&amp; typeof val === 'number' ? val : 0), 0);
}

<span class="tok-comment">// Chiến lược C: cắt 1.000 userId thành 20 lô x 50 người rồi nạp bằng addBulk()</span>
const chunks = [];
for (let i = 0; i &lt; TOTAL; i += CHUNK_SIZE) {
  chunks.push({
    name: 'send-chunk',
    data: { campaignId: 'camp-C', chunkNo: chunks.length + 1, userIds: allUserIds.slice(i, i + CHUNK_SIZE) },
    opts: { removeOnComplete: true },
  });
}
await qC.addBulk(chunks);</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — máy bạn sẽ chênh vài mili-giây tuỳ CPU; trên Node 22 LTS bạn chạy thẳng <code>node chay/job-5-4-batch/01-ba-chien-luoc-1000-thong-bao.mjs</code>):</p>

<div class="out">=== DEMO 1: SO SANH 3 CHIEN LUOC GUI 1.000 THONG BAO ===

[Chien luoc A — 1 job khong lo x 1.000 nguoi]
  Nap vao Redis  : 1 job trong 1.9ms | payload=3928 B | DBSIZE=6 keys | MEMORY USAGE=5.5 KB
  Khi nguoi #642 loi: da gui 641 nguoi truoc khi nem "Gateway 503 tai userId=642"
  =&gt; He qua: ca job that bai; retry mac dinh se gui TRUNG lai tu nguoi #1..#641!

[Chien luoc B — 1.000 job le x 1 nguoi/job (concurrency=10)]
  Nap vao Redis  : 1000 jobs trong 27.1ms | DBSIZE=1005 keys | MEMORY USAGE=296.9 KB (~304 B/job)
  Thuc thi 1000  : 298ms | so luot goi API ngoai=1000 (1 nguoi/luot)
  =&gt; Loi the: 1 nguoi loi chi retry dung 1 nguoi; nhuoc: ton RAM/key Redis &amp; nhieu luot goi API.

[Chien luoc C — 20 job chia lo x 50 nguoi/lo (concurrency=4, batch API)]
  Nap vao Redis  : 20 jobs trong 1.0ms | DBSIZE=25 keys | MEMORY USAGE=16.2 KB
  Thuc thi 1000  : 53ms | da gui=1000 nguoi | so luot goi API ngoai=20 (50 nguoi/luot)
  =&gt; So voi B: giam so key Redis tu 1005 xuong 25, giam MEMORY USAGE tu 296.9 KB xuong 16.2 KB, giam luot goi API tu 1000 xuong 20.</div>

<p>Đặt các con số vừa đo vào cùng một bảng so sánh để thấy ngay sự khác biệt:</p>

<table>
  <thead>
    <tr>
      <th>Tiêu chí (cho 1.000 thông báo)</th>
      <th>Chiến lược A (1 × 1.000)</th>
      <th>Chiến lược B (1.000 × 1)</th>
      <th>Chiến lược C (20 lô × 50)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Số khoá Redis (<code>DBSIZE</code>)</td>
      <td>6 khoá</td>
      <td>1.005 khoá</td>
      <td><strong>25 khoá</strong> (ít hơn B 40×)</td>
    </tr>
    <tr>
      <td>RAM khoá Redis (<code>MEMORY USAGE</code>)</td>
      <td>5,5 KB</td>
      <td>296,9 KB (~304 B/job)</td>
      <td><strong>16,2 KB</strong> (ít hơn B 18×)</td>
    </tr>
    <tr>
      <td>Thời gian nạp (đo thật)</td>
      <td>1,9 ms</td>
      <td>27,1 ms</td>
      <td><strong>1,0 ms</strong></td>
    </tr>
    <tr>
      <td>Số lượt gọi API bên ngoài</td>
      <td>1.000 (hoặc 20 nếu tự gom trong vòng lặp)</td>
      <td>1.000 (không tận dụng được batch API)</td>
      <td><strong>20 lượt batch</strong> (giảm 50×)</td>
    </tr>
    <tr>
      <td>Chạy song song nhiều worker</td>
      <td>Không (chỉ 1 worker gánh)</td>
      <td>Rất cao</td>
      <td><strong>Cao</strong> (4–20 worker chia nhau lô)</td>
    </tr>
    <tr>
      <td>Bán kính hỏng khi #642 lỗi</td>
      <td>Cả 1.000 hỏng (641 người có nguy cơ nhận trùng)</td>
      <td>Chỉ #642 thử lại</td>
      <td><strong>Chỉ lô #13 (50 người)</strong> — bỏ qua người đã chốt khi retry nhờ sổ cái + idempotency key (Mục 3)</td>
    </tr>
  </tbody>
</table>

<p><strong>Khi nào VẪN nên chọn Chiến lược B (1 job/người)?</strong> Khi mỗi mục xử lý rất nặng hoặc thời gian khó đoán (như xuất chứng chỉ PDF mất 2 giây/người, gọi LLM, nén video 15 MB), HOẶC khi nhà cung cấp chỉ có API gửi từng người một và bạn cần lịch thử lại độc lập tuyệt đối cho từng người. Còn với thông báo đồng loạt, email chiến dịch, ghi lô CSDL hay đẩy push multicast, Chiến lược C áp đảo hoàn toàn.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhét cả object người dùng (email, họ tên, nguyên nội dung HTML) vào payload của từng lô.</strong> Ở Demo 1, 20 lô của Chiến lược C chỉ tốn <strong>16,2 KB</strong> RAM Redis vì mỗi lô chỉ mang 50 số nguyên <code>userIds</code>! Nếu bạn nhét luôn 50 bức email HTML đã dựng sẵn (giả sử 8 KB/email = 400 KB/lô × 20 lô = 8 MB/chiến dịch), chỉ 50 chiến dịch chạy cùng lúc đã ngốn 400 MB RAM Redis trên VPS 6 GB và làm chậm mọi gói tin mạng. <strong>Luật nhớ (nối tiếp <a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>):</strong> trong job BullMQ chỉ truyền <code>{ campaignId, chunkNo, userIds }</code> (hoặc dải ID <code>{ campaignId, startId, endId }</code>), rồi bên trong worker mới truy vấn email và cờ nhận tin mới nhất từ PostgreSQL/SQLite bằng đúng một câu <code>WHERE id IN (...)</code>.</p></div>

<h3>2. Chia lô &amp; rải việc cho đúng: Phân trang Keyset, <code>addBulk()</code> chia cụm và <code>jobId</code> xác định</h3>
<p>Bây giờ phóng to bài toán: giả sử LabFlow cần gửi thông báo cho <strong>50.000 sinh viên</strong> (hoặc một sàn thương mại điện tử gửi cho 200.000 khách). Rất nhiều bạn mới đi làm viết ngay hai dòng cực gọn:</p>
<p><code>const users = await prisma.student.findMany({ where: { optedIn: true } }); await queue.addBulk(toChunks(users));</code></p>
<p>Hai dòng đó giấu <strong>ba quả bom nổ chậm trên production</strong> — và soi thẳng mã nguồn <code>node_modules/bullmq/dist/esm/classes/job.js</code> (dòng 158–178) của BullMQ 5.81.6 cho thấy rõ vì sao:</p>
<ol>
  <li><strong>Tràn RAM Node (OOM — Out of Memory, tiến trình hết bộ nhớ và bị tắt đột ngột) trước khi kịp chạm Redis:</strong> <code>findMany()</code> không giới hạn kéo cả 50.000–200.000 dòng vào RAM Node cùng lúc, rồi <code>Job.createBulk()</code> tạo đủ từng ấy đối tượng <code>Job</code> và gom toàn bộ chuỗi lệnh Redis vào một bộ đệm khổng lồ.</li>
  <li><strong><code>Queue.addBulk()</code> dùng <code>client.pipeline()</code>, KHÔNG PHẢI <code>client.multi()</code>:</strong> Khác với <code>FlowProducer.add()</code> (bọc cây nhỏ trong giao dịch <code>MULTI/EXEC</code> nguyên tử ở <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>), <code>Job.createBulk()</code> gửi một đường ống (pipeline) không nguyên tử! Nếu dispatcher chết giữa vòng lặp — hoặc lệnh #342 lỗi trong Redis — thì các job #1..#341 <strong>đã nằm sẵn trong Redis</strong> trong khi CSDL vẫn tưởng chưa rải xong.</li>
  <li><strong>Phân trang <code>OFFSET</code> vừa chậm vừa lệch dòng:</strong> Nếu đọc CSDL bằng <code>LIMIT 200 OFFSET 20000</code>, PostgreSQL phải quét rồi bỏ đi 20.000 dòng ở mỗi trang — tệ hơn, nếu có sinh viên mới đăng ký hoặc xoá tài khoản trong lúc đang quét, các dòng bị trượt ranh giới trang khiến có người bị <strong>bỏ sót</strong>, có người bị <strong>nhận hai lần</strong> (<a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design Bài 3.2</a>).</li>
</ol>

<p>Kiến trúc chuẩn khi đi làm là <strong>Bộ rải việc phân trang Keyset có điểm lưu mốc (Resumable Keyset Fan-Out Dispatcher)</strong>: đọc CSDL từng trang nhỏ bằng <strong>phân trang keyset</strong> (<code>WHERE id &gt; lastId ORDER BY id ASC LIMIT pageSize</code>), cắt trang đó thành các lô, đẩy bằng một lệnh <code>addBulk()</code> giới hạn kích cỡ kèm <strong><code>jobId</code> xác định</strong> (<code>&#36;{campaignId}-chunk-&#36;{chunkNo}</code>), rồi mới lưu mốc <code>(last_enqueued_id, last_chunk_no)</code> vào CSDL sau mỗi trang!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc điểm mốc (checkpoint)</span><span class="lz-d">Dispatcher đọc <code>last_enqueued_id</code> và <code>last_chunk_no</code> từ CSDL (bắt đầu là <code>0, 0</code>; nếu chết rồi chạy lại thì tiếp từ trang cuối đã chốt).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Truy vấn Keyset</span><span class="lz-d">Chạy <code>SELECT id FROM students WHERE id &gt; ? AND opted_in = 1 ORDER BY id ASC LIMIT 200</code> — nhảy thẳng qua chỉ mục O(log N), không trượt dòng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t"><code>addBulk()</code> chia cụm</span><span class="lz-d">Cắt 200 dòng thành 4 lô × 50 người với <code>jobId</code> cố định <code>camp-chunk-005..008</code> rồi đẩy bằng một Redis pipeline gọn nhẹ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lưu mốc mới</span><span class="lz-d">Cập nhật CSDL <code>last_enqueued_id = 400</code>. Nếu dispatcher chết giữa Bước 3 và Bước 4, lần chạy lại gửi lại đúng <code>jobId</code> đó và BullMQ tự bỏ qua trùng!</span></div>
</div>

<p>Hãy chạy thật cả phép đo tốc độ pipeline lẫn kịch bản chết giữa Bước 3 và Bước 4 trong <strong>Demo 2</strong> (<code>chay/job-5-4-batch/02-keyset-fanout-and-chunk-addbulk.mjs</code>). Ta tạo 1.000 sinh viên trong <code>node:sqlite</code> (dùng trực tiếp không cần cờ từ Node 22.13 / 23.4), cố tình làm dispatcher sập ngay sau khi đẩy trang #2 (lô #5..#8) lên Redis <em>trước khi</em> lưu mốc vào DB, rồi chạy lại từ mốc cũ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-4-batch/02-keyset-fanout-and-chunk-addbulk.mjs (trích đoạn lõi)</span>
const selectPage = db.prepare(
  'SELECT id FROM students WHERE id &gt; ? AND opted_in = 1 ORDER BY id ASC LIMIT ?'
);
const saveCheckpoint = db.prepare(
  'UPDATE campaigns SET last_enqueued_id = ?, last_chunk_no = ? WHERE id = ?'
);

<span class="tok-comment">// Trong runDispatcher(): cắt mỗi trang keyset 200 dòng thành 4 lô x 50 người</span>
for (let i = 0; i &lt; rows.length; i += CHUNK_SIZE) {
  pageChunkNo++;
  const userIds = rows.slice(i, i + CHUNK_SIZE).map((x) =&gt; x.id);
  bulkPayload.push({
    name: 'send-chunk',
    data: { campaignId, chunkNo: pageChunkNo, userIds },
    opts: { jobId: &#96;&#36;{campaignId}-chunk-&#36;{String(pageChunkNo).padStart(3, '0')}&#96; },
  });
}
await qCamp.addBulk(bulkPayload); <span class="tok-comment">// An toàn chạy lại khi crash nhờ jobId xác định!</span>
saveCheckpoint.run(lastId, chunkNo, campaignId);</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — con số mili-giây dao động nhẹ giữa các lần chạy):</p>

<div class="out">=== PHAN A: DO PIPELINE addBulk() CHIA CUM VS VONG LAP add() (200 JOB) ===
  200x queue.add()           : 34.1ms
  4x   queue.addBulk(50/cum) : 7.0ms (nhanh hon 4.9x nho Redis pipeline)

=== PHAN B: KEYSET FAN-OUT CO CHECKPOINT + CHET GIUA CHUNG + CHAY LAI KHONG TRUNG ===
  [Dispatcher] Da luu checkpoint: last_enqueued_id=200, last_chunk_no=4
  [Lan 1 — SU CO] Dispatcher crash sau addBulk trang #2 (lo 5..8) TRUOC KHI luu checkpoint DB
  [Sau crash] Redis waiting=8 lo | DB checkpoint={"last_enqueued_id":200,"last_chunk_no":4,"status":"DISPATCHING"} (lech 4 lo!)
  [Lan 2 — KHOI PHUC] Tiep tuc tu DB checkpoint...
  [Dispatcher] Da luu checkpoint: last_enqueued_id=400, last_chunk_no=8
  [Dispatcher] Da luu checkpoint: last_enqueued_id=600, last_chunk_no=12
  [Dispatcher] Da luu checkpoint: last_enqueued_id=800, last_chunk_no=16
  [Dispatcher] Da luu checkpoint: last_enqueued_id=1000, last_chunk_no=20
  [Kiem chung] Tong so lo trong Redis=20 | tong userIds=1000 | duy nhat=1000 | trung=0
  [Kiem chung] Trang thai DB cuoi: {"last_enqueued_id":1000,"last_chunk_no":20,"status":"DISPATCHED"}</div>

<p>Hãy để ý đúng dòng khoảnh khắc phục hồi: sau khi Lần 1 sập, Redis đã có sẵn <strong>8 lô</strong> trong khi DB vẫn ghi mốc <strong>4 lô</strong> (lệch hẳn 4 lô!). Khi Lần 2 chạy tiếp từ <code>last_enqueued_id=200</code>, nó đẩy lại lô #5..#8 với đúng bộ <code>jobId</code> cũ, BullMQ âm thầm chặn trùng cả 4, rồi rải tiếp lô #9..#20 — kết quả cuối cùng là <strong>đúng 20 lô, 1.000 userId duy nhất, 0 trùng</strong>! Có một chi tiết cực quan trọng cần nhớ từ <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>: cơ chế chống trùng bằng <code>jobId</code> của BullMQ chỉ có tác dụng khi job đó <em>vẫn còn nằm trong Redis</em>! Nếu worker đang chạy song song với <code>removeOnComplete: true</code>, lô #5 có thể chạy xong và bị xoá khỏi Redis trước khi dispatcher khởi động lại rồi đẩy lại lô #5! <strong>Cách chốt an toàn:</strong> giữ job hoàn tất trong Redis ít nhất suốt thời gian chiến dịch (vd <code>removeOnComplete: { age: 3600 }</code>) VÀ kết hợp sổ cái per-item ở Mục 3 làm lớp bảo vệ cuối.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đổ cả 50.000 job vào MỘT lời gọi <code>queue.addBulk(all50000Jobs)</code> vì nghe nói "addBulk nhanh hơn".</strong> Đúng là <code>addBulk()</code> giảm số vòng đi-về mạng nhờ Redis pipeline, nhưng nhồi hàng chục nghìn job vào một lệnh <code>addBulk()</code> duy nhất sẽ làm khựng event loop của Node lúc chuyển JSON, tăng vọt RAM Node, tạo ra bộ đệm pipeline khổng lồ (ở cả phía client lẫn bộ đệm trả về của Redis) và đẩy độ trễ Redis tăng cao khi phải xử lý dồn dập 50.000 script Lua <code>addJob</code> (mỗi script chỉ nguyên tử riêng lẻ nên lệnh của client khác vẫn xen kẽ được giữa các lệnh trong pipeline, nhưng đợt bắn ồ ạt vẫn làm chậm rõ rệt phiên đăng nhập và hàng đợi OTP!). <strong>Cách tránh:</strong> luôn cắt mỗi lần gọi <code>addBulk()</code> còn <strong>50–500 job</strong> (ở Demo 2 là 4 job lô cho mỗi trang DB 200 dòng) để luồng xử lý nhả nhịp đều đặn.</p></div>

<h3>3. Lỗi một phần (Partial failure) giữa lô: thử lại đúng 3 người hỏng mà không spam lại 45 người đã nhận</h3>
<p>Chia lô mang lại tốc độ và tiết kiệm RAM, nhưng kéo theo một bài toán mà job lẻ không gặp: <strong>lỗi một phần (partial failure)</strong>. Trong lô #2 (sinh viên #51..#100):</p>
<ul>
  <li>45 sinh viên gửi thành công (<code>200 OK</code>).</li>
  <li>2 sinh viên (#62 và #79) có địa chỉ email sai định dạng, cổng gửi trả <strong>lỗi vĩnh viễn <code>400 Invalid Email</code></strong>.</li>
  <li>3 sinh viên (#80, #81, #82) gặp lỗi mạng tạm thời, cổng gửi trả <strong>lỗi tạm thời <code>503 Service Unavailable</code></strong>.</li>
</ul>
<p>Nếu worker ném lỗi ngay khi gặp sự cố (hoặc cuối vòng lặp) mà không lưu vết ai đã nhận, BullMQ sẽ thử lại <strong>toàn bộ lô #2</strong> — thế là 45 sinh viên đã nhận email ở lần 1 lại bị spam thêm <strong>lần thứ hai</strong>! Tệ hơn, nếu bạn ném lỗi luôn cho 2 địa chỉ <code>400</code> vĩnh viễn, lô #2 sẽ đốt sạch 3 lượt retry rồi rơi vào hàng đợi lỗi dù 48 người kia hoàn toàn bình thường.</p>

<p>Giải pháp chuẩn kết hợp hai kỹ thuật bạn đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1 (phân loại lỗi tạm thời vs vĩnh viễn)</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2 (sổ cái giao nhận &amp; idempotency key)</a> thành <strong>Bộ xử lý lô có thể tiếp tục dở dang (Resumable Chunk Processor)</strong>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đọc những người đã chốt trong lô</div><div class="lz-nsub">Truy vấn bảng <code>campaign_deliveries</code> với <code>(campaign_id, user_id IN lô)</code>. Bỏ qua mọi người đã ghi <code>SENT</code> hoặc <code>PERMANENT_FAIL</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ gửi phần còn lại &amp; phân loại lỗi</div><div class="lz-nsub"><code>200 OK</code> → ghi <code>SENT</code>; lỗi vĩnh viễn <code>400/422</code> → ghi <code>PERMANENT_FAIL</code> (KHÔNG ném lỗi!); lỗi tạm <code>5xx/429/timeout</code> → gom vào mảng <code>transientFailed[]</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chỉ ném lỗi khi còn lỗi tạm thời</div><div class="lz-nsub">Nếu <code>transientFailed.length &gt; 0</code>, ném Error để BullMQ retry đúng lô này sau thời gian backoff. Ở lần 2, Bước 1 tự bỏ qua 47 người đã chốt và chỉ gọi cổng gửi cho đúng 3 người bị 503!</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Phương án phụ: lưu mốc ngay trên job bằng <code>job.updateData()</code></div><div class="lz-nsub">Với job không dùng CSDL, BullMQ có <code>await job.updateData({ ...job.data, pendingIds: transientFailed })</code> (chạy <code>HSET &lt;jobKey&gt; data</code>). Nhưng sổ cái SQL có ràng buộc khoá chính vẫn an toàn hơn hẳn vì truy vết được và không mất khi <code>removeOnComplete</code> dọn job!</div></div></div>
</div>

<p>Hãy kiểm chứng chạy thật trong <strong>Demo 3</strong> (<code>chay/job-5-4-batch/03-partial-failure-and-resumable-chunk.mjs</code>) trên chiến dịch 250 sinh viên (5 lô × 50) với sổ cái <code>node:sqlite</code> và cổng gửi thông báo có bộ đếm kiểm toán:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-4-batch/03-partial-failure-and-resumable-chunk.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// 1. Bỏ qua những người ĐÃ chốt (SENT hoặc PERMANENT_FAIL) ở lần thử trước</span>
const alreadyDone = new Set(getDoneStmt.all(campaignId, minId, maxId).map((x) =&gt; x.user_id));
const pendingIds = userIds.filter((uid) =&gt; !alreadyDone.has(uid));

const transientFailed = [];
for (const uid of pendingIds) {
  const res = fakeNotificationGateway(uid);
  if (res.status === 200) {
    upsertDelivery.run(campaignId, uid, 'SENT', null);
  } else if (res.status &gt;= 400 &amp;&amp; res.status &lt; 500) {
    upsertDelivery.run(campaignId, uid, 'PERMANENT_FAIL', res.error); <span class="tok-comment">// KHÔNG làm hỏng lô!</span>
  } else {
    transientFailed.push(uid); <span class="tok-comment">// Gom lại để thử lại</span>
  }
}
if (transientFailed.length &gt; 0) {
  throw new Error(&#96;Transient 503 for userIds=[&#36;{transientFailed.join(',')}]&#96;);
}</code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">=== DEMO 3: LOI MOT PHAN (PARTIAL FAILURE) &amp; PHUC HOI LO KHONG GUI TRUNG ===
  [Lo #1 lan 1] boQuaDaChot=0 | guiMoi=50 | loiVinhVien400=0 | loiTam503=0
  [Lo #2 lan 1] boQuaDaChot=0 | guiMoi=45 | loiVinhVien400=2 | loiTam503=3
  [Lo #3 lan 1] boQuaDaChot=0 | guiMoi=50 | loiVinhVien400=0 | loiTam503=0
  [Lo #4 lan 1] boQuaDaChot=0 | guiMoi=50 | loiVinhVien400=0 | loiTam503=0
  [Lo #5 lan 1] boQuaDaChot=0 | guiMoi=50 | loiVinhVien400=0 | loiTam503=0
  [Lo #2 lan 2] boQuaDaChot=47 | guiMoi=3 | loiVinhVien400=0 | loiTam503=0

=== KIEM TOAN CUOI CHIEN DICH (250 NGUOI / 5 LO) ===
  So cai SQLite   : SENT=248, PERMANENT_FAIL=2, tong=250
  Cong gui that   : tongLuotGoi=253 (248 OK + 2 loi 400 + 3 loi 503 lan dau) | guiTrung=0
  =&gt; Lo #2 retry lan 2 chi gui lai dung 3 nguoi bi 503, 45 nguoi da nhan KHONG bi spam lan hai.</div>

<p>Soi kỹ lô #2: lần 1 gửi xong <code>45</code> người, chốt <code>2</code> lỗi <code>400</code> vĩnh viễn, rồi ném lỗi cho <code>3</code> người bị <code>503</code>. Sau 120 ms backoff, lần 2 tự động bỏ qua đủ <strong>47</strong> người đã chốt và chỉ gọi cổng gửi cho <strong>đúng 3 người còn lại</strong>! Kết quả kiểm toán: <code>SENT=248, PERMANENT_FAIL=2, guiTrung=0</code> (trong kịch bản retry lỗi một phần khi worker không chết ngang giữa chừng). Nếu nhà cung cấp hỗ trợ batch HTTP thật (1 request gửi 50 người, trả về mảng kết quả từng người), bạn chỉ cần truyền đúng mảng <code>pendingIds</code> vào request batch đó rồi phân loại từng phần tử trả về vào đúng 3 nhóm <code>SENT</code> / <code>PERMANENT_FAIL</code> / <code>transientFailed</code> y hệt như trên!</p>

<div class="callout warn"><p><strong>Khe hở quan trọng cần biết (vẫn là giao ít nhất một lần — <em>at-least-once</em> theo từng người):</strong> Để ý rằng Demo 3 chỉ <code>INSERT</code> dòng <code>SENT</code> vào sổ cái <em>sau khi</em> <code>fakeNotificationGateway(uid)</code> trả <code>200 OK</code>. Vì vậy demo chỉ chứng minh <code>0 trùng</code> khi không có sự cố chết tiến trình giữa chừng; nếu worker chết đúng khe hở <em>sau khi</em> cổng ngoài đã gửi thư nhưng <em>trước khi</em> lệnh <code>INSERT</code> kịp ghi xuống CSDL, lượt retry vẫn sẽ gửi trùng đúng người đó — tức mức bảo đảm vẫn là <strong>at-least-once theo từng người</strong>. <strong>Cách đóng hoặc thu hẹp khe hở này:</strong> (1) truyền <strong>idempotency key</strong> dạng <code>&#36;{campaignId}:&#36;{userId}</code> sang API nhà cung cấp (khi cổng hỗ trợ) để chính phía nhà cung cấp chặn trùng, hoặc (2) ghi trước một dòng <code>PENDING</code> vào sổ cái <em>trước khi</em> gọi cổng gửi rồi cập nhật thành <code>SENT</code> sau khi xong (khi worker chết giữa chừng, dòng <code>PENDING</code> được đánh dấu đối soát thay vì gửi lại mù quáng).</p></div>

<h3>4. Theo dõi tiến độ thật: <code>job.updateProgress()</code>, bẫy tràn stream <code>:events</code> và gom tiến độ toàn chiến dịch</h3>
<p>Hễ quản trị viên bấm gửi 1.000 thông báo, câu hỏi đầu tiên trên giao diện luôn là: <strong>"Chạy tới đâu rồi?"</strong> Trong BullMQ 5, người mới rất hay trộn lẫn <em>hai tầng tiến độ hoàn toàn khác nhau</em>:</p>
<ol>
  <li><strong>Tiến độ bên trong MỘT job (<code>job.updateProgress(progress)</code>):</strong> Kiểm trực tiếp trong mã nguồn BullMQ 5.81.6 (<code>types/job-progress.d.ts</code> và <code>commands/updateProgress-3.lua</code>), <code>progress</code> có thể là số nguyên HOẶC một object có cấu trúc như <code>{ done: 60, total: 120, pct: 50 }</code>. Bên dưới, MỖI lần bạn gọi <code>await job.updateProgress(...)</code>, script Lua chạy nguyên tử đúng hai lệnh Redis:
    <ul>
      <li><code>HSET &lt;prefix&gt;:&lt;queue&gt;:&lt;jobId&gt; progress &lt;JSON&gt;</code> (lưu giá trị mới nhất vào hash của job để API polling qua <code>Queue.getJob(id)</code> đọc được <code>job.progress</code>).</li>
      <li><code>XADD &lt;prefix&gt;:&lt;queue&gt;:events MAXLEN ~ maxEvents * event progress jobId &lt;id&gt; data &lt;JSON&gt;</code> (phát sự kiện thời gian thực tới mọi tiến trình đang nghe <code>QueueEvents.on('progress', ...)</code>!).</li>
    </ul>
  </li>
  <li><strong>Tiến độ toàn chiến dịch trải trên 20 job lô:</strong> Mỗi job lô chỉ biết 50 người của riêng nó! Lô #1 báo <code>job.updateProgress(100)</code> nghĩa là "xong lô #1", chứ KHÔNG phải "chiến dịch xong 100%". Để hiển thị tiến độ cho cả 1.000 người đang chạy song song trên 4 worker, bạn cần một <strong>bộ đếm tiến độ chiến dịch nguyên tử</strong> (Redis <code>HASH</code> dùng <code>HINCRBY</code> — xem <a href="/courses/redis/learn?lessonSlug=rd-5-1-hash">Redis Bài 5.1</a> — hoặc bảng đếm trong CSDL) CỘNG VỚI một <strong>job cha tổng kết</strong> bằng <code>FlowProducer</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>) tự động chạy khi cả 20 lô xong để chốt trạng thái <code>COMPLETED</code>!</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi <code>await job.updateProgress()</code> cho TỪNG phần tử bên trong vòng lặp chạy nhanh.</strong> Soi thẳng <code>commands/includes/getOrSetMaxEvents.lua</code> của BullMQ 5.81.6: trần mặc định của stream <code>:events</code> (<code>opts.maxLenEvents</code>) là <strong>10.000 dòng</strong>! Nếu một job lặp qua 10.000 mục và gọi <code>await job.updateProgress(i)</code> ở mỗi vòng, nó bắn 10.000 vòng đi-về Redis VÀ bơm 10.000 sự kiện tiến độ vào <code>:events</code>. Vì BullMQ ghi bằng <code>MAXLEN ~</code> (cắt xấp xỉ ở đầu cũ của stream), một khi chạm trần 10.000 dòng, bất kỳ consumer nào đọc chậm (chẳng hạn tiến trình <code>QueueEvents</code> xử lý trễ hoặc vừa kết nối lại) sẽ mất các sự kiện <code>completed</code> / <code>failed</code> cũ trước khi kịp đọc! <strong>Cách tránh:</strong> LUÔN <strong>tiết lưu (throttle)</strong> <code>updateProgress()</code> — chỉ báo mỗi N mục (vd mỗi 20–50 mục, hoặc mỗi 5%), hoặc mỗi ≥ 250–500 ms, cộng thêm một lần chốt ở 100%.</p></div>

<p>Hãy soi trực tiếp cả hai tầng trong <strong>Demo 4</strong> (<code>chay/job-5-4-batch/04-progress-tracking-and-throttle.mjs</code>): Phần A đo <code>updateProgress()</code> không tiết lưu vs có tiết lưu bằng <code>XLEN :events</code>, <code>HGET job progress</code> và <code>QueueEvents.on('progress')</code>; Phần B chạy trọn vẹn chiến dịch <strong>1.000 thông báo</strong> (20 lô × 50 + cha tổng kết <code>FlowProducer</code>) với bộ đếm Redis <code>HINCRBY</code> nguyên tử:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-5-4-batch/04-progress-tracking-and-throttle.mjs (trích đoạn lõi)</span>
<span class="tok-comment">// Phần A: Tiết lưu updateProgress() — chỉ gửi mỗi 20 mục và ở mục cuối cùng</span>
if (i % step === 0 || i === total) {
  await job.updateProgress({ done: i, total, pct: Math.round((i * 100) / total) });
}

<span class="tok-comment">// Phần B: Cộng tiến độ toàn chiến dịch nguyên tử qua Redis HASH pipeline</span>
const res = await admin.pipeline()
  .hincrby(PROGRESS_KEY, 'sent', sent)
  .hincrby(PROGRESS_KEY, 'failed', failed)
  .hincrby(PROGRESS_KEY, 'chunksDone', 1)
  .exec();
<span class="tok-comment">// Job cha FlowProducer ('camp-summary') tự tỉnh dậy khi cả 20 lô con hoàn tất!</span></code></pre>

<p>Output thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">=== PHAN A: updateProgress() — KHONG TIET LUU VS CO TIET LUU (120 MUC) ===
  Khong tiet luu (120 lan goi): 20.5ms | XLEN :events = 125 dong (moi lan goi them 1 dong; 10.000 muc se cham tran)
  Co tiet luu    (6 lan goi)  : 2.0ms  | XLEN :events = 11 dong
  HGET job-calm progress      : {"done":120,"total":120,"pct":100}
  QueueEvents nhan duoc       : job-calm:20/120(17%) -&gt; job-calm:40/120(33%) -&gt; job-calm:60/120(50%) -&gt; job-calm:80/120(67%) -&gt; job-calm:100/120(83%) -&gt; job-calm:120/120(100%)

=== PHAN B: TIEN DO CHIEN DICH 1.000 THONG BAO (20 LO + CHA TONG KET) ===
  [Tien do chien dich  25%] lo=5/20 | sent=250 | failed=0
  [Tien do chien dich  50%] lo=10/20 | sent=498 | failed=2
  [Tien do chien dich  75%] lo=15/20 | sent=748 | failed=2
  [Tien do chien dich 100%] lo=20/20 | sent=998 | failed=2
  [Cha tong ket] Da gom ket qua tu 20 lo con.
  [Hash tien do cuoi] {"status":"COMPLETED","total":"1000","sent":"998","failed":"2","chunksDone":"20","chunksTotal":"20"}</div>

<p>Nhìn Phần A trước: tiết lưu từ 120 lần gọi xuống 6 lần giúp chạy nhanh gấp <strong>~10×</strong> (<code>20,5 ms → 2,0 ms</code>) và giảm số dòng bơm vào stream <code>:events</code> từ <strong>125 dòng xuống 11 dòng</strong> (5 sự kiện vòng đời + 6 sự kiện tiến độ), trong khi <code>QueueEvents</code> vẫn nhận đủ các mốc mượt mà! Lưu ý rằng <code>125 dòng</code> so với trần <code>10.000</code> vẫn chưa tràn stream — demo 120 mục này cho thấy tốc độ phình tuyến tính (mỗi lần gọi thêm đúng 1 dòng), nên khi chạy một job 10.000 mục không tiết lưu sẽ chạm trần 10.000 và kích hoạt <code>MAXLEN ~</code> cắt xấp xỉ ở đầu cũ, làm các consumer đọc chậm mất sự kiện. Nhìn sang Phần B: 4 worker chạy song song rút 20 lô × 50 người, Redis hash cập nhật nguyên tử từng mốc <code>25% → 50% → 75% → 100%</code> (thể hiện đúng 2 email lỗi ở lô #7!), và job cha <code>FlowProducer</code> tự động chốt <code>status: "COMPLETED"</code> ngay khi 20 lô xong. Để hiển thị thanh tiến độ lên frontend, API Express chỉ việc đọc <code>HGETALL labflow:camp:&lt;id&gt;:progress</code> (fallback sang PostgreSQL khi Redis hết TTL) qua HTTP polling hoặc Server-Sent Events (SSE — kênh HTTP một chiều cho phép server tự đẩy cập nhật mới lên trình duyệt theo thời gian thực mà frontend không cần hỏi lặp; xem <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API Design Bài 10.4</a>).</p>

<div class="callout warn"><p><strong>Chi tiết tinh tế giữa <code>HINCRBY</code> và retry lô:</strong> trong Demo 4 Phần B, mỗi lô thành công ngay ở lần 1 nên <code>HINCRBY</code> chạy đúng 1 lần/lô. Trên production khi một lô có thể retry sau lỗi một phần (Demo 3), ĐỪNG BAO GIỜ cộng mù quáng cả <code>50</code> ở mỗi lần retry kẻo thanh tiến độ nhảy vượt 100%! Hãy nhẩm theo ví dụ số của Lô #2 (50 người): ở <strong>lần 1</strong>, gửi xong 45 người (<code>200</code>), 2 lỗi vĩnh viễn (<code>400</code>), 3 lỗi tạm (<code>503</code>) ⇒ chỉ cộng <code>+45</code> vào <code>sent</code> và <code>+2</code> vào <code>failed</code> (chưa cộng <code>chunksDone</code>, rồi ném lỗi để retry). Tới <strong>lần 2</strong>, chỉ 3 người còn lại gửi thành công ⇒ cộng thêm <code>+3</code> vào <code>sent</code> (tổng <code>45 + 3 = 48</code>, KHÔNG phải <code>45 + 50 = 95</code>!), và lúc này mới cộng <code>chunksDone +1</code>. Với <code>INSERT ... ON CONFLICT DO NOTHING</code> trên <code>node:sqlite</code>, lệnh <code>stmt.run()</code> trả về <code>{ changes }</code> — bằng <code>1</code> nếu vừa chèn dòng mới và bằng <code>0</code> nếu người đó đã có sẵn trong sổ (trên PostgreSQL bạn lấy đúng số tương đương qua <code>result.rowCount</code>):</p></div>

<pre><code class="language-javascript"><span class="tok-comment">// Chỉ đếm số dòng MỚI thật sự được chèn ở lượt này nhờ r.changes của SQLite (0 hoặc 1)</span>
const r = upsertDelivery.run(campaignId, uid, 'SENT', null);
sentNow += Number(r.changes); <span class="tok-comment">// Lần 1: +45; Lần 2: +3 (tuyệt đối không cộng 50!)</span>
<span class="tok-comment">// Đẩy phần chênh lệch lên Redis trước khi ném lỗi retry; chỉ tăng chunksDone khi lô hoàn tất</span>
if (sentNow &gt; 0) await admin.hincrby(PROGRESS_KEY, 'sent', sentNow);</code></pre>

<div class="callout warn"><p><strong>Chuyện gì xảy ra nếu một lô con hết lượt retry và rơi vào <code>failed</code>?</strong> Mặc định trong BullMQ <code>FlowProducer</code>, chỉ cần 1 trong 20 lô con thất bại vĩnh viễn là job cha (<code>camp-summary</code>) sẽ kẹt ở trạng thái <code>waiting-children</code> <strong>mãi mãi</strong> — job tổng kết không bao giờ chạy và chiến dịch đứng im ở 85% (đúng hệt sự cố trong sổ tay runbook Mục 7!). <strong>Cách xử lý chuẩn:</strong> đặt <code>ignoreDependencyOnFailure: true</code> cho từng lô con (hoặc <code>failParentOnFailure: true</code> nếu muốn job cha thất bại ngay khi có lô con hỏng). Khi bật <code>ignoreDependencyOnFailure: true</code>, BullMQ chuyển lô con đã hết retry sang danh sách lỗi được bỏ qua để <strong>job cha tổng kết vẫn chạy kể cả khi có lô thất bại</strong> (và bên trong job cha có thể gọi <code>await job.getIgnoredChildrenFailures()</code> để ghi nhận các lô hỏng, chốt trạng thái <code>COMPLETED_WITH_ERRORS</code>). Đồng thời đếm cả <code>chunksDone</code> lẫn <code>chunksFailed</code> trong hash tiến độ và chốt trạng thái cuối khi <code>chunksDone + chunksFailed === chunksTotal</code>:</p></div>

<pre><code class="language-javascript"><span class="tok-comment">// Tuỳ chọn lô con để khi 1 lô hết retry vẫn KHÔNG làm job cha FlowProducer kẹt mãi ở waiting-children</span>
opts: {
  jobId: &#96;&#36;{CAMPAIGN_ID}-chunk-&#36;{chunkNo}&#96;,
  attempts: 5,
  ignoreDependencyOnFailure: true, <span class="tok-comment">// Job cha vẫn chạy để tổng kết cả khi lô con này thất bại</span>
}
<span class="tok-comment">// Trong sự kiện worker 'failed' (khi job.attemptsMade &gt;= job.opts.attempts):</span>
<span class="tok-comment">// HINCRBY PROGRESS_KEY chunksFailed 1 -&gt; chốt chiến dịch khi chunksDone + chunksFailed === chunksTotal</span></code></pre>

<h3>5. Chọn cỡ lô bao nhiêu là vừa: công thức ước lượng nhanh (back-of-the-envelope)</h3>
<p>Người mới hay hỏi: <em>"Vì sao chia 50 người/lô? Sao không chia 10, 500 hay 5.000?"</em> Cỡ lô không phải con số đoán mò — bạn chọn nó bằng <strong>ước lượng nhanh kiểu back-of-the-envelope</strong> (tính nhẩm gọn bằng vài con số tròn để kiểm tra ngưỡng chịu tải trước khi viết mã) kẹp giữa <strong>bốn ràng buộc thực tế</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ràng buộc 1: Trần batch API bên thứ ba</span><span class="lz-v">Không vượt trần số người nhận trong 1 request của nhà cung cấp (vd API gửi push hoặc email batch nhận tối đa 50 hay 100 địa chỉ/lượt ⇒ đặt <code>chunkSize</code> bằng đúng trần đó hoặc ước số của nó).</span></div>
  <div class="lz-layer"><span class="lz-k">Ràng buộc 2: Tắt êm lúc deploy &amp; gia hạn khoá</span><span class="lz-v">Thời gian chạy xấu nhất của 1 lô phải nằm gọn trong khung tắt êm lúc deploy (vd 10–15 giây) để tiến trình gửi nốt lô đang chạy thay vì bị giết ngang. (Worker BullMQ tự gia hạn <code>lockDuration</code> mỗi khoảng <code>lockDuration / 2</code> khi event loop còn rảnh, nên job chạy lâu hơn 30 giây không tự bị stalled — stalled chỉ xảy ra khi mã đồng bộ chặn event loop hoặc tiến trình bị giết đột ngột, không gia hạn được khoá.)</span></div>
  <div class="lz-layer"><span class="lz-k">Ràng buộc 3: Hạn mức tần suất gọi đi</span><span class="lz-v">Liên hệ <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>: nếu nhà cung cấp chỉ cho 10 email/giây và lô gọi tuần tự, lô 50 người mất ~5 giây (gọn đẹp!), còn lô 500 người mất ~50 giây (quá dài!).</span></div>
  <div class="lz-layer"><span class="lz-k">Ràng buộc 4: RAM Redis &amp; cỡ payload</span><span class="lz-v">Nhớ Demo 1: mỗi job BullMQ chỉ chứa ID tốn khoảng 300–800 B trong Redis. Giữ cỡ lô tầm 50–200 ID vừa giảm mạnh số khoá vừa không làm phình từng hash job.</span></div>
</div>

<p><strong>Phép tính ước lượng mẫu (bạn tự thay số của hệ thống mình để tính lại):</strong></p>
<ul>
  <li><em>Giả định (minh hoạ cho LabFlow Notify):</em> Chiến dịch có <code>10.000 sinh viên</code>; cổng email nhận tối đa <code>50 người / lượt batch HTTP</code>; mỗi lượt batch trung bình <code>400 ms</code> (<strong>p95</strong> = <code>1.200 ms</code> — tức 95% lượt gọi xong trong vòng 1,2 giây, chỉ 5% lượt chậm nhất vượt mức này); hàng đợi lô <code>lf-bulk</code> chạy <code>concurrency = 4</code>; mục tiêu tắt êm lúc deploy ≤ <code>10 giây</code>.</li>
  <li><em>Chọn cỡ lô:</em> Chọn <code>chunkSize = 50</code> ⇒ <code>10.000 / 50 = 200 job lô</code> (tốn khoảng ~160 KB trong Redis). Mỗi lô gọi đúng 1 lượt batch HTTP (~0,4 giây trung bình, ~1,2 giây p95) — nằm gọn dưới khung 10 giây tắt êm lúc deploy.</li>
  <li><em>Thời gian xong ước tính:</em> <code>200 lô / 4 worker song song × 0,4 giây = ~20 giây</code> (chưa tính khoảng nghỉ rate limit nếu có ở Bài 5.2).</li>
</ul>

<div class="callout ok"><p><strong>Hai điểm phỏng vấn &amp; vận hành rất hay hỏi:</strong> (1) Bản mã nguồn mở <strong>BullMQ OSS</strong> không có cơ chế cho worker nhận một lần cả lô nhiều job rời nhau (đó là tính năng trả phí của <strong>BullMQ Pro</strong>), nên "gom lô" trong bài này nghĩa là gom nhiều người nhận vào chung payload của một job lô. (2) Redis chứa hàng đợi BullMQ bắt buộc phải đặt <code>maxmemory-policy noeviction</code> — khi tăng số lô lên, Redis tuyệt đối không được tự ý xoá ngầm hash job, khoá lock hay bộ đếm tiến độ!</p></div>

<h3>6. Tình huống "nếu… thì sao", thực tế tại <code>cuongthai.com</code> và góc kẻ xấu</h3>
<p>Trước khi đưa pipeline chia lô lên chạy thật, hãy thử bốn tình huống "nếu… thì sao" hay gặp nhất:</p>
<ol>
  <li><strong>Nếu trong lúc đang rải 50.000 dòng có sinh viên mới đăng ký hoặc bấm huỷ nhận email thì sao?</strong> Chốt một mốc thời gian <code>snapshot_at</code> lúc tạo chiến dịch và lọc <code>WHERE id &gt; ? AND created_at &lt;= snapshot_at AND opted_in = 1 ORDER BY id ASC</code> để người đăng ký mới không làm nhảy tổng số giữa chừng. Bên trong worker xử lý lô, luôn kiểm tra lại cột <code>opted_in</code> ngay trước khi gửi để tôn trọng người vừa bấm huỷ 30 giây trước!</li>
  <li><strong>Nếu tới lô #6/20 quản trị viên phát hiện gõ sai ngày thi và bấm nút "Huỷ chiến dịch" thì sao?</strong> Ghi <code>status = 'CANCELLED'</code> vào Redis hash / bảng chiến dịch. Kiểm tra cờ này đầu mỗi lô (và giữa các vòng con trong lô) để các lô còn lại dừng ngay lập tức không gọi cổng gửi — phối hợp huỷ êm đúng tinh thần <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Bài 2.4</a>.</li>
  <li><strong>Nếu bạn đặt <code>removeOnComplete: true</code> cho một batch job mà frontend đang hỏi tiến độ qua <code>queue.getJob(jobId)</code> thì sao?</strong> Ngay khoảnh khắc job chạm 100%, BullMQ xoá sạch hash của nó trong Redis — lượt hỏi tiếp theo của frontend nhận <code>null</code> (<code>404 Không tìm thấy job</code>) thay vì <code>100% Hoàn tất</code>! <strong>Cách sửa:</strong> đặt <code>removeOnComplete: { age: 3600 }</code> HOẶC luôn đọc trạng thái/tiến độ chiến dịch từ Redis hash tiến độ / bảng PostgreSQL chứ không phụ thuộc duy nhất vào khoá job tạm của BullMQ.</li>
  <li><strong>Nếu bạn rải 1.000+ lô con (50.000+ người nhận) vào MỘT lệnh <code>FlowProducer.add()</code> thì sao?</strong> Nhớ <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>: <code>FlowProducer.add()</code> bọc cả cây trong một giao dịch <code>MULTI/EXEC</code> duy nhất! Với 20–200 lô (tầm 1.000–10.000 người nhận), <code>FlowProducer.add()</code> rất tiện. Với 50.000+ người nhận (1.000+ lô), ĐỪNG nhét cả nghìn con vào một lệnh <code>FlowProducer.add()</code>; hãy dùng Keyset Dispatcher (Demo 2) + kích hoạt job tổng kết ngay khi <code>chunksDone + chunksFailed === chunksTotal</code>!</li>
</ol>

<div class="note-ct"><p><strong>Liên hệ thực tế — hạ tầng thật của <code>cuongthai.com</code>:</strong> Trên <code>cuongthai.com</code>, Cloudflare cắt mọi HTTP request chờ quá ~100–125 giây (lỗi <code>524 Timeout</code>), nên mọi tính năng gửi thông báo hàng loạt hay xuất báo cáo BẮT BUỘC trả <code>202 Accepted</code> ngay và chạy nền theo lô. Vì cả hệ thống (Next.js + Express + PostgreSQL + Redis) dùng chung <strong>một VPS 6 GB RAM</strong>, kéo dữ liệu không phân trang vào RAM Node hay nhồi hàng chục nghìn job phình to vào Redis rất dễ bị nhân Linux OOM killer giết ngang (mã thoát <code>Exited 137</code> — hệ điều hành buộc phải kết liễu tiến trình bằng <code>SIGKILL</code> khi máy chủ cạn RAM). Quan trọng hơn nữa, hãy nhớ <strong>sự cố thật ngày 10/10/2026</strong> trên <code>cuongthai.com</code>: một lượt chạy dev/test tự động đã gửi email báo cáo THẬT ra ngoài tới địa chỉ giả gây hàng chục thư bị trả về! Vì vậy mọi worker gửi thông báo theo lô trong LabFlow PHẢI có <strong>chế độ hộp cát (sandbox/sink)</strong> tự bật khi <code>NODE_ENV !== 'production'</code> (ghi ra tệp cục bộ hoặc <strong>Mailpit</strong> — hộp thư SMTP giả lập chạy cục bộ dùng để hứng mọi email dev/test thay vì gửi thật ra ngoài — thay vì gọi SMTP/API gửi mail thật).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Góc kẻ xấu — Khuếch đại thông báo hàng loạt (Mass-Notification Amplification) &amp; Đốt cạn bộ nhớ theo lô.</strong> Giả sử kẻ xấu chiếm được một tài khoản trưởng CLB (hoặc lợi dụng API <code>POST /api/campaigns/send</code> quên kiểm quyền) rồi bấm gửi <em>"Thông báo toàn bộ người dùng khớp bộ lọc <code>*</code>"</em> 50 lần liên tiếp. Một request HTTP bé tí 200 byte khuếch đại thành 50 × 10.000 = 500.000 lượt gửi: làm đầy RAM Redis, đốt sạch hạn mức email trong ngày (khoá luôn OTP quên mật khẩu của người thật), phá uy tín tên miền gửi thư (làm tăng thư trả về và hỏng điểm xác thực <strong>SPF/DKIM/DMARC</strong> — bộ quy tắc DNS giúp nhà cung cấp thư như Gmail/Outlook xác minh thư thật gửi từ tên miền của bạn) và spam cả trường! <strong>Phòng thủ 4 lớp:</strong> (1) phân quyền theo vai trò chặt chẽ (<strong>RBAC</strong> — Role-Based Access Control, chỉ cho phép từng vai trò gọi đúng hành động được cấp) + trần số người nhận theo vai trò ở phía server (trưởng CLB chỉ được chọn thành viên CLB mình, không bao giờ chọn toàn trường); (2) <code>campaignId</code> idempotent + chống bấm lặp theo thời gian nghỉ (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>); (3) cô lập toàn bộ chiến dịch vào làn <code>lf-bulk</code> riêng (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>) kèm trần hạn mức ngày (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>); và (4) bắt buộc bước xem trước số lượng (dry-run) khi vượt ngưỡng (vd &gt; 500 người) cùng hộp cát tự bật ngoài production.</p></div>

<h3>7. 🏢 Ở công ty làm thế nào</h3>
<p>Ở các hệ thống Node.js production (Express/NestJS + Prisma + PostgreSQL + BullMQ), luồng gửi thông báo theo lô thường được tách rõ thành 3 chặng trên các hàng đợi đặt tên theo quy ước:</p>
<ul>
  <li><strong>Quy ước đặt tên hàng đợi &amp; job:</strong> <code>lf-bulk-camp-dispatch</code> (đọc từng trang keyset và rải job lô), <code>lf-bulk-camp-chunk</code> (xử lý 50–100 người/job, gắn outbound rate limiter), và <code>lf-bulk-camp-summary</code> (chốt số liệu cuối chiến dịch, gửi thông báo hoàn tất cho admin).</li>
  <li><strong>Khung mã TypeScript production cho Keyset Fan-Out</strong> <em>(đoạn này không chạy trong bài — cần PostgreSQL + Prisma thật; hành vi tương đương đã chạy thật trên <code>node:sqlite</code> ở Demo 2 và Demo 3 phía trên)</em>:</li>
</ul>

<pre><code class="language-typescript"><span class="tok-comment">// Mẫu production minh hoạ: Express/Prisma Keyset Fan-Out + lưu mốc an toàn</span>
<span class="tok-comment">// (Không chạy trong bài — cần PostgreSQL/Prisma thật; hành vi tương đương ở Demo 2 &amp; Demo 3)</span>
interface DispatchJobData {
  campaignId: string;
  snapshotAt: string; <span class="tok-comment">// Mốc thời gian ISO chốt ngay lúc tạo chiến dịch</span>
}

const PAGE_SIZE = 200;
const CHUNK_SIZE = 50;
<span class="tok-comment">// Khớp prefix khoá Redis tuỳ chỉnh ('labflow'); mặc định BullMQ dùng 'bull' nếu bỏ trống</span>
const chunkQueue = new Queue('lf-bulk-camp-chunk', { connection, prefix: 'labflow' });

export async function dispatchCampaign(campaignId: string, snapshotAt: Date) {
  let camp = await prisma.campaign.findUniqueOrThrow({ where: { id: campaignId } });
  let lastId = camp.lastEnqueuedUserId;
  let chunkNo = camp.lastChunkNo;

  while (true) {
    <span class="tok-comment">// Kiểm tra cờ huỷ giữa mỗi trang CSDL</span>
    const fresh = await prisma.campaign.findUnique({ where: { id: campaignId }, select: { status: true } });
    if (!fresh || fresh.status === 'CANCELLED') return { stopped: true, lastId, chunkNo };

    <span class="tok-comment">// Phân trang Keyset: quét chỉ mục O(log N), không trượt dòng như OFFSET</span>
    const users = await prisma.student.findMany({
      where: { id: { gt: lastId }, optedIn: true, createdAt: { lte: snapshotAt } },
      orderBy: { id: 'asc' },
      take: PAGE_SIZE,
      select: { id: true },
    });
    if (users.length === 0) break;

    const bulk = [];
    let nextChunkNo = chunkNo;
    for (let i = 0; i &lt; users.length; i += CHUNK_SIZE) {
      nextChunkNo++;
      bulk.push({
        name: 'send-chunk',
        data: { campaignId, chunkNo: nextChunkNo, userIds: users.slice(i, i + CHUNK_SIZE).map((u) =&gt; u.id) },
        opts: {
          jobId: &#96;&#36;{campaignId}-chunk-&#36;{String(nextChunkNo).padStart(4, '0')}&#96;,
          attempts: 5,
          backoff: { type: 'exponential', delay: 2000 },
          removeOnComplete: { age: 86400 }, <span class="tok-comment">// Giữ 24h để chống trùng jobId sống qua lần retry dispatcher</span>
        },
      });
    }

    await chunkQueue.addBulk(bulk);
    lastId = users[users.length - 1].id;
    chunkNo = nextChunkNo;
    await prisma.campaign.update({
      where: { id: campaignId },
      data: { lastEnqueuedUserId: lastId, lastChunkNo: chunkNo },
    });
  }
}</code></pre>

<ul>
  <li><strong>Sổ tay xử lý sự cố (Runbook) — "Chiến dịch đứng im ở 85% suốt 20 phút":</strong>
    <ol>
      <li>Soi hash tiến độ chiến dịch và độ dài hàng đợi bằng <code>redis-cli</code> (dưới đây) hoặc Bull Board (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">xem Bài 8.1</a>).</li>
      <li>Kiểm xem các lô còn lại đang nằm ở <code>:delayed</code> (đang chờ backoff / nghỉ rate limit) hay <code>:failed</code> (đã hết lượt thử lại), ĐỒNG THỜI kiểm tra <code>lf-bulk-camp-summary:waiting-children</code>: nếu có lô con rơi vào <code>:failed</code> mà chưa bật <code>ignoreDependencyOnFailure: true</code>, job cha <code>FlowProducer</code> sẽ kẹt ở <code>waiting-children</code> mãi cho tới khi bạn retry lô con đó (hoặc cấu hình <code>ignoreDependencyOnFailure: true</code> + <code>chunksDone + chunksFailed === chunksTotal</code> để job tổng kết vẫn chốt được khi có lô lỗi).</li>
      <li>Chạy <code>SELECT status, COUNT(*) FROM campaign_deliveries WHERE campaign_id = $1 GROUP BY status;</code> trên Postgres để lấy số thật gốc.</li>
      <li>Khắc phục gốc rễ (vd gia hạn API key hoặc chờ cổng gửi hồi phục), sau đó chỉ bấm chạy lại đúng những job lô đang <code>failed</code> (tuyệt đối KHÔNG bấm "Gửi chiến dịch" lại với <code>campaignId</code> mới kẻo gửi trùng cho tất cả!).</li>
    </ol>
  </li>
</ul>

<pre><code class="language-bash"><span class="tok-comment"># Bộ lệnh soi nhanh khi chiến dịch chia lô bị đứng (thay 'labflow' bằng prefix Queue của bạn; mặc định là 'bull')</span>
redis-cli HGETALL labflow:camp:camp-labflow-1000:progress
redis-cli LLEN    labflow:lf-bulk-camp-chunk:wait
redis-cli ZCARD   labflow:lf-bulk-camp-chunk:delayed
redis-cli ZCARD   labflow:lf-bulk-camp-chunk:failed
redis-cli ZCARD   labflow:lf-bulk-camp-summary:waiting-children
redis-cli XLEN    labflow:lf-bulk-camp-chunk:events</code></pre>

<ul>
  <li><strong>Checklist review PR cho mọi job gom lô ("Job này chạy hai lần thì sao?"):</strong>
    <ol>
      <li>Rải việc có dùng phân trang keyset (<code>id &gt; lastId</code>) thay vì <code>findMany()</code> không giới hạn hay <code>OFFSET</code>?</li>
      <li>Mỗi lệnh <code>addBulk()</code> có bị giới hạn kích cỡ (≤ 500 job/lượt) kèm <code>jobId</code> xác định và không xoá ngay bằng <code>removeOnComplete: true</code>?</li>
      <li>Nếu người #30 trong lô 50 người bị 503, lần thử lại có bỏ qua người #1–#29 đã nhận không?</li>
      <li>Lỗi dữ liệu vĩnh viễn <code>4xx</code> có được ghi sổ riêng mà không làm hỏng cả lô?</li>
      <li><code>job.updateProgress()</code> có được tiết lưu không, và đã có hộp cát tự bật ngoài production chưa?</li>
    </ol>
  </li>
</ul>

<h3>8. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Cần gửi 1.000 email thông báo khi admin bấm Đăng. Em tạo 1 job BullMQ cho cả 1.000 người, 1.000 job lẻ, hay 20 job lô × 50 người? Vì sao?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Em tránh 1 job khổng lồ vì không chạy song song được, tắt êm lúc deploy rất lâu, và hỏng ở người #642 sẽ khiến retry gửi lại từ đầu nếu không lưu vết từng người (lưu ý: job bất đồng bộ chạy lâu hơn 30 giây <code>lockDuration</code> không tự bị stalled vì worker tự gia hạn khoá mỗi khoảng <code>lockDuration / 2</code> khi event loop còn rảnh; stalled chỉ xảy ra khi event loop bị chặn đồng bộ hoặc tiến trình chết). Giữa 1.000 job lẻ và 20 lô × 50, em chọn <strong>20 lô × 50</strong> khi nội dung đồng nhất hoặc nhà cung cấp có batch API: giảm mạnh số khoá/RAM Redis, giảm 50× lượt gọi HTTP mà vẫn chạy song song nhiều worker. Em chỉ chọn 1 job/người nếu mỗi mục rất nặng (như xuất PDF riêng cho từng người).</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Sao không gọi <code>queue.addBulk()</code> một phát cho cả 100.000 job luôn?" → Vì <code>addBulk()</code> tạo toàn bộ đối tượng <code>Job</code> trong RAM Node, phình to bộ đệm pipeline và đẩy độ trễ Redis tăng vọt dưới đợt dồn 100.000 script Lua (dù từng script Lua nguyên tử riêng lẻ và lệnh của client khác vẫn xen kẽ được giữa các lệnh trong pipeline); đồng thời nó dùng <code>pipeline()</code> (không nguyên tử như <code>MULTI/EXEC</code>), nên phải chia cụm <code>addBulk()</code> kèm checkpoint và <code>jobId</code> xác định.</li>
      <li><em>Lỗi hay gặp:</em> Đáp "cứ 1 job/người cho sạch" mà quên tính RAM Redis (<code>maxmemory</code>) và bỏ phí batch API.</li>
    </ul>
  </li>
  <li><strong>[Junior · 1–2 năm] "Trong lô 50 người, người #30 gặp lỗi tạm 503 còn người #31 sai định dạng email (400). BullMQ retry cả lô. Làm sao không gửi trùng cho người #1–#29?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Dùng bảng sổ cái theo từng người trong PostgreSQL (<code>PRIMARY KEY (campaign_id, user_id)</code>) lưu trạng thái <code>SENT</code> hoặc <code>PERMANENT_FAIL</code>. Người #31 bị <code>400</code> được ghi <code>PERMANENT_FAIL</code> mà không ném lỗi. Chỉ lỗi tạm như <code>503</code> của người #30 mới khiến lô ném Error để retry. Đầu lần thử 2, worker lọc bỏ mọi <code>user_id</code> đã có trong sổ cái và chỉ gọi cổng gửi cho đúng người #30. Lưu ý ghi <code>SENT</code> sau khi gọi cổng vẫn ở mức <em>at-least-once</em> nếu worker chết đúng giữa lúc gửi xong và lúc INSERT — muốn đóng khe hở này cần truyền idempotency key <code>&#36;{campaignId}:&#36;{userId}</code> sang nhà cung cấp hoặc ghi trước dòng <code>PENDING</code>.</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Dùng <code>job.updateData()</code> lưu danh sách đã gửi trên Redis thay cho Postgres có được không?" → Với job nhẹ không cần kiểm toán thì tạm được, nhưng dữ liệu trên Redis mang tính tạm (dễ bị xoá bởi <code>removeOnComplete</code>), không truy vấn báo cáo SQL được, và không bảo vệ được nếu ai đó lỡ tạo job ID mới cho cùng chiến dịch.</li>
      <li><em>Lỗi hay gặp:</em> Nuốt hết lỗi bằng <code>try/catch</code> (mất vĩnh viễn người bị 503) HOẶC ném lỗi cả cho <code>400</code> (đốt sạch retry và làm hỏng cả lô).</li>
    </ul>
  </li>
  <li><strong>[Mid · 2–3 năm] "Chiến dịch chia thành 20 lô chạy song song. Thiết kế thanh tiến độ trực tiếp <code>642 / 1.000 (64%)</code> sao cho không nghẽn Redis và không nhảy quá 100% khi retry?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Không thể chỉ dùng <code>job.updateProgress()</code> của từng lô vì mỗi lô chỉ thấy phần của mình. Em lưu một Redis <code>HASH</code> tiến độ cấp chiến dịch (<code>total, sent, failed, chunksDone, chunksFailed, chunksTotal</code>), dùng <code>HINCRBY</code> chỉ cộng đúng <em>phần chênh lệch mới chốt</em> ở lượt chạy đó (nên retry không bao giờ cộng đúp), và tiết lưu <code>job.updateProgress()</code> để không làm tràn stream <code>:events</code> (trần mặc định <code>10.000</code>). Frontend đọc qua polling hoặc SSE, và khi job cha tổng kết chạy (nhờ bật <code>ignoreDependencyOnFailure: true</code> trên lô con để lô lỗi không làm treo cha) hoặc khi <code>chunksDone + chunksFailed === chunksTotal</code> thì chốt kết quả cuối xuống Postgres.</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Chuyện gì xảy ra nếu bật <code>removeOnComplete: true</code> mà frontend poll <code>queue.getJob(id)</code>?" → Hash của job bị xoá ngay mili-giây nó xong, khiến UI nhận lỗi 404 đúng lúc vừa đạt 100%.</li>
      <li><em>Lỗi hay gặp:</em> Gọi <code>await job.updateProgress()</code> ở từng vòng lặp 10.000 mục hoặc cho 50 tab admin chạy <code>SELECT COUNT(*)</code> lên bảng hàng triệu dòng mỗi giây.</li>
    </ul>
  </li>
  <li><strong>[Senior · 3+ năm] "Thiết kế luồng rải 500.000 thông báo trên một VPS 6 GB RAM mà không làm OOM Node, không treo Redis, và không làm chậm OTP đăng nhập."</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Tách chiến dịch sang hàng đợi riêng <code>lf-bulk</code> có giới hạn concurrency để làn <code>lf-interactive</code> của OTP luôn thông (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>). Dùng Keyset Fan-Out Dispatcher cố định <code>snapshot_at</code>, đọc từng trang 500 ID (<code>WHERE id &gt; lastId</code>) kèm <strong>điều áp ngược (backpressure)</strong> — chủ động làm chậm hoặc tạm dừng bên đẩy việc khi hàng đợi dồn ứ (vd tạm nghỉ rải nếu <code>qBulk.getWaitingCount() &gt; 2.000</code> để RAM Redis luôn phẳng thay vì ôm sẵn cả 10.000 lô!). Xử lý lô 50–100 kèm outbound rate limit (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>), sổ cái Postgres từng người (kèm idempotency key nhà cung cấp), kiểm cờ huỷ hợp tác và cộng tiến độ theo phần chênh lệch nguyên tử.</li>
      <li><em>Hỏi đào sâu "Vì sao?":</em> "Vì sao cần backpressure theo <code>getWaitingCount()</code> lúc rải việc?" → Vì 500.000 người dù chia 50/lô vẫn là 10.000 lô; nếu 5 chiến dịch chạy cùng lúc trên VPS 6 GB dùng chung Postgres và Redis, ghìm nhịp rải giúp bộ nhớ Redis luôn ổn định và dự đoán được!</li>
      <li><em>Lỗi hay gặp:</em> Nhét 10.000 con vào một lệnh <code>FlowProducer.add()</code> (làm phình giao dịch <code>MULTI/EXEC</code>) hoặc kéo cả 500.000 object người dùng vào RAM Node.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy cả 4 demo trong <code>chay/job-5-4-batch/</code> trên máy bạn (Node 22+ LTS + <code>redis-server</code> cục bộ): <code>01-ba-chien-luoc-1000-thong-bao.mjs</code>, <code>02-keyset-fanout-and-chunk-addbulk.mjs</code>, <code>03-partial-failure-and-resumable-chunk.mjs</code> và <code>04-progress-tracking-and-throttle.mjs</code>.</li>
    <li>Trong <code>chay/job-5-4-batch/01-ba-chien-luoc-1000-thong-bao.mjs</code>, sửa <code>CHUNK_SIZE</code> từ <code>50</code> thành <code>20</code> (50 lô) rồi thành <code>200</code> (5 lô). So sánh <code>DBSIZE</code>, <code>MEMORY USAGE</code> và tổng thời gian chạy của cả ba cỡ lô.</li>
    <li>Trong <code>chay/job-5-4-batch/03-partial-failure-and-resumable-chunk.mjs</code>, thêm một đợt lỗi tạm <code>503</code> lần hai cho riêng <code>userId = 82</code> (lần 2 gửi xong <code>80, 81</code> và chỉ lỗi <code>82</code>, tới lần 3 mới xong <code>82</code>). Kiểm chứng rằng <code>guiTrung=0</code> vẫn giữ nguyên!</li>
    <li>Trong <code>chay/job-5-4-batch/04-progress-tracking-and-throttle.mjs</code>, bổ sung cờ huỷ hợp tác: sau khi lô #10 xong thì ghi <code>HSET PROGRESS_KEY status CANCELLED</code>, các lô sau đọc cờ thấy đã huỷ thì dừng gửi ngay, và kiểm tra hash tiến độ cuối dừng trong khoảng <strong>từ 500 đến khoảng 650 <code>sent</code></strong> (vì <code>concurrency = 4</code>, tối đa 3 lô khác đang chạy song song tại thời điểm cờ <code>CANCELLED</code> được ghi vẫn gửi nốt trước khi các lô chờ phía sau thấy cờ và dừng).</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 4 tệp chạy thoát sạch với mã 0; bản sửa Demo 3 của bạn in đủ 3 lượt cho lô #2 nhưng vẫn chốt <code>SENT=248, PERMANENT_FAIL=2, tong=250</code> và <code>guiTrung=0</code>; bản sửa Demo 4 dừng sạch giữa chiến dịch khi gặp cờ huỷ mà không ném lỗi chưa bắt.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Chunked Batching (Chia lô vừa / Micro-batching)</span><span class="v">Cắt một tập việc lớn (vd 1.000 người nhận) thành các job lô vừa (20 × 50) để cân bằng RAM Redis, mức song song và bán kính lỗi.</span></div>
  <div class="kv"><span class="k">Fan-Out Dispatcher (Bộ rải việc)</span><span class="v">Job điều phối nhẹ chỉ đọc từng trang đối tượng và đẩy các job lô vào hàng đợi thay vì tự gửi trực tiếp.</span></div>
  <div class="kv"><span class="k">Keyset Pagination (Phân trang theo khoá)</span><span class="v">Đọc trang bằng <code>WHERE id &gt; lastId ORDER BY id ASC LIMIT N</code>: nhanh O(log N) và không trượt dòng như <code>OFFSET</code>.</span></div>
  <div class="kv"><span class="k">Redis Pipeline (Đường ống lệnh trong <code>addBulk</code>)</span><span class="v">Gom nhiều lệnh Redis gửi trong ít vòng đi-về mạng; nhanh hơn hẳn nhưng KHÔNG nguyên tử như <code>MULTI/EXEC</code>.</span></div>
  <div class="kv"><span class="k">Partial Failure (Lỗi một phần)</span><span class="v">Tình huống trong cùng một lô có mục thành công, mục lỗi tạm (5xx) và mục lỗi vĩnh viễn (4xx), buộc phải lưu vết từng mục để retry an toàn.</span></div>
  <div class="kv"><span class="k">Progress Throttling (Tiết lưu báo tiến độ)</span><span class="v">Chỉ gọi <code>job.updateProgress()</code> theo nhịp lô hoặc khoảng thời gian để tránh làm tràn stream <code>:events</code> (trần mặc định 10.000 dòng).</span></div>
  <div class="kv"><span class="k">Campaign Aggregator (Bộ gom tiến độ chiến dịch)</span><span class="v">Bộ đếm nguyên tử (Redis <code>HASH</code> / CSDL) kèm job cha <code>FlowProducer</code> (bật <code>ignoreDependencyOnFailure: true</code>) gom tiến độ nhiều lô song song thành một phần trăm duy nhất cho người dùng.</span></div>
  <div class="kv"><span class="k">Backpressure (Điều áp ngược)</span><span class="v">Chủ động tạm dừng hoặc làm chậm bên đẩy việc (dispatcher) khi hàng đợi vượt ngưỡng (vd <code>getWaitingCount() &gt; 2.000</code>) để RAM Redis luôn phẳng.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Tránh cả hai thái cực khi gửi hàng loạt: <strong>1 job khổng lồ</strong> không chạy song song được, tắt êm lúc deploy lâu và có bán kính ảnh hưởng khi retry quá lớn, còn <strong>1.000 job lẻ</strong> tốn RAM Redis gấp ~18× và bỏ phí batch API — <strong>chia lô vừa (20 × 50)</strong> là điểm cân bằng tối ưu (gom nhiều người vào một job trên BullMQ OSS, đặt Redis <code>maxmemory-policy noeviction</code>).</li>
  <li><code>Queue.addBulk()</code> dùng <code>client.pipeline()</code> (không nguyên tử): luôn kết hợp <strong>phân trang Keyset</strong> (<code>id &gt; lastId</code>), <code>addBulk()</code> chia cụm nhỏ, lưu checkpoint CSDL và <code>jobId</code> xác định (kèm giữ job hoàn tất một khoảng thời gian).</li>
  <li>Chống gửi lại khi <strong>lỗi một phần</strong> bằng sổ cái từng mục (<code>SENT</code> / <code>PERMANENT_FAIL</code>): không làm hỏng cả lô vì lỗi <code>400</code> vĩnh viễn, bỏ qua người đã chốt ở lượt retry <code>503</code>, và nhớ ghi sổ sau khi gửi vẫn là <em>at-least-once</em> theo từng người (đóng khe hở crash giữa chừng bằng idempotency key <code>&#36;{campaignId}:&#36;{userId}</code> cho nhà cung cấp hoặc ghi dòng <code>PENDING</code> trước khi gửi).</li>
  <li>Mỗi lệnh <code>job.updateProgress()</code> đều chạy <code>HSET</code> + <code>XADD :events</code> (trần mặc định 10.000, cắt xấp xỉ <code>MAXLEN ~</code>): luôn <strong>tiết lưu</strong> theo bước lô hoặc thời gian, tuyệt đối không gọi ở từng mục trong vòng lặp chặt.</li>
  <li>Theo dõi tiến độ chiến dịch nhiều lô bằng Redis <code>HASH</code> cộng dồn nguyên tử theo phần chênh lệch (<code>r.changes</code>), kết hợp job cha <code>FlowProducer</code> có <code>ignoreDependencyOnFailure: true</code> (hoặc điều kiện <code>chunksDone + chunksFailed === chunksTotal</code>) để lô thất bại không làm chiến dịch kẹt mãi.</li>
  <li>Tiếp theo: ghép cả 4 mảnh ghép của Chương 5 (luồng cha–con, rate limit, công bằng và chia lô) vào thực chiến ở <a href="/courses/background-jobs/learn?lessonSlug=job-5-5-lab">Bài 5.5 — Lab Chương 5 &amp; Mốc dự án 5</a>!</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Hướng dẫn chuẩn về <code>addBulk</code>, <code>updateProgress</code>, <code>QueueEvents</code>, <code>FlowProducer</code> và mẫu production.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ (taskforcesh/bullmq)</span><span class="lc-sub">Đọc thẳng <code>Job.createBulk</code>, <code>updateProgress-3.lua</code> và <code>getOrSetMaxEvents.lua</code> để kiểm chứng cơ chế thật.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu Redis Pipelining, lệnh <code>MEMORY USAGE</code>, Hash (<code>HINCRBY</code>) và Stream (<code>XADD MAXLEN</code>).</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu mô-đun có sẵn <code>node:sqlite</code> (<code>DatabaseSync</code>) và <code>performance.now()</code> dùng trong cả 4 demo.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — 🧪 Lab 5: Rescue HackDay Hub from 5 Chapter 5 Bugs & Milestone 5|||5.5 — 🧪 Lab 5: Giải cứu HackDay Hub khỏi 5 lỗi Chương 5 & Mốc dự án 5",
      slug: "job-5-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab thực chiến tổng hợp Chương 5 (FlowProducer đa queue + ignoreDependencyOnFailure + Dynamic Children, setGlobalRateLimit + phản ứng 429 Retry-After + hạn mức ngày, tách làn Bulkhead + Admission Control + phạt ưu tiên động + Priority Aging, Keyset Fan-Out có Checkpoint + Partial Failure Ledger, tiết lưu updateProgress + gom tiến độ Flow) và Mốc dự án 5.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · Lab &amp; Course Project Milestone 5</span>
<h2>Rescue HackDay Hub from five Chapter 5 orchestration bugs and complete Milestone 5</h2>
<p class="lead">Put all four Chapter 5 lessons into real-world debugging practice: diagnose and fix five live failures across parent–child flows, third-party rate limits, multi-tenant fairness, and batched campaigns on a real BullMQ 5 + Redis + SQLite + HTTP stack, then upgrade your capstone project to Milestone 5.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 (BullMQ basics &amp; <code>addBulk</code>)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js 13.4 (intro <code>priority</code> and <code>limiter</code>)</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 (inbound rate limiting)</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 (four Redis rate-limit algorithms)</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-2-lap-lich">OS 3.2 (FIFO, priority, starvation &amp; round-robin scheduling)</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2 (keyset pagination)</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1</a> / <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">10.2</a> (async jobs &amp; progress polling), and <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Media Processing 5.3 (background media jobs)</a>: this lab does not repeat those fundamentals and focuses 100% on end-to-end debugging of all four Chapter 5 topics on a brand-new domain (<strong>HackDay Hub</strong>) plus upgrading <strong>CourtSlot Notify</strong> to Milestone 5.</p></div>

<h3>1. Context and brief: rescuing HackDay Hub before FPTU Hackathon Final Day</h3>
<p>Imagine you just joined the backend team running <strong>HackDay Hub</strong> — the submission, judging, and participant notification platform for an FPTU campus Hackathon — forty-eight hours before Final Demo Day. During the dress rehearsal with dozens of competing teams, five Chapter 5 production bugs blew up simultaneously:</p>
<p>Picture HackDay Hub like a busy competition judging hall. When a team hands in a project, three judges inspect different parts in parallel (code build, demo thumbnail, and an optional style check) while a head judge waits at the combo tray to announce the score — if the optional style checker drops out and nobody told the head judge to ignore it, the team's submission hangs forever at the tray (Bug 1). Outside the hall sits a narrow toll bridge to the third-party email provider: if two couriers sprint across without sharing a toll counter and keep hammering the gate after seeing a red "Wait 1 second" sign (<code>HTTP 429</code>), the provider locks them out while burning through the daily email allowance (Bug 2). Inside the hall, one mega-club dumps sixteen slow export carts into the single checkout lane so students waiting for an urgent check-in OTP stand stuck behind them, while a low-priority audit ticket sits forgotten at the back of the line (Bug 3). Finally, when broadcasting score-portal notices to 250 coders, a dispatcher that crashes mid-way and restarts from zero mails duplicate bundles, retries re-spam 20 students who already received their email when only 3 hit a temporary <code>503</code>, and a chatty worker shouting progress on every single envelope floods the announcement board while a single failed bundle freezes the campaign summary forever at 80% (Bugs 4 and 5).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bug 1 (5.1)</span><span class="lz-t">Stuck Flow &amp; Missing Dynamic Wait</span><span class="lz-d">Optional child <code>optional-lint</code> fails without <code>ignoreDependencyOnFailure</code>, freezing parent in <code>waiting-children</code>; certificate parent returns <code>0</code> without two-phase <code>moveToWaitingChildren</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 2 (5.2)</span><span class="lz-t">429 Storm &amp; Quota Bleed</span><span class="lz-d">Missing <code>setGlobalRateLimit</code> + throwing plain <code>Error</code> on <code>429</code>/<code>400</code> causes 6× <code>429</code>, retries <code>400</code> twice, fails 4 jobs, and skips daily-quota defer.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 3 (5.3)</span><span class="lz-t">Noisy Neighbor &amp; Starvation</span><span class="lz-d">16 slow bulk jobs block urgent OTPs (~278ms) in one FIFO lane; no per-tenant admission cap; <code>team-mega</code> hogs all 6 first slots; <code>old-audit-1</code> starves behind <code>mid-1..3</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 4 (5.4A)</span><span class="lz-t">Crash Duplicates &amp; Chunk Spam</span><span class="lz-d">OFFSET dispatcher with no checkpoint/jobId creates 14 chunks after crash; retrying chunk #2 without a SQLite ledger re-sends 75 duplicate notices.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 5 (5.4B)</span><span class="lz-t">Events Flood &amp; Frozen Summary</span><span class="lz-d">Calling <code>updateProgress()</code> 100 times bloats <code>:events</code> to 105 entries; chunk #4 failure without <code>ignoreDependencyOnFailure</code> leaves campaign summary stuck in <code>waiting-children</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Grounded in real incidents (verified sources):</strong> Every failure in HackDay Hub mirrors documented production outages. On <strong>cuongthai.com</strong> (single 6 GB RAM VPS behind Cloudflare), Cloudflare cuts requests around 100–125 seconds (<code>524</code>), forcing multi-step flows and batches into background workers; background AI jobs stay <strong>OFF by default</strong> under two-tier daily budget caps (soft cap cuts background jobs, hard cap cuts all) plus an LLM gateway circuit breaker on <code>401/403</code>; and on 10/10/2026 a dev/test run with live keys emailed fake addresses and triggered dozens of bounces (proving why email quotas and non-prod sandboxes matter). In industry postmortems, <strong>Scribd Engineering (21/12/2020)</strong> documented a multi-hour podcast import batch pushed into a shared Redis Sidekiq <code>default</code> queue that starved critical jobs for roughly 6 hours before detection (~7 hours total impact) — fixed by isolating bulk lanes; and <strong>Slack Engineering (06/12/2017, updated 06/2020)</strong> documented job backlogs filling Redis RAM until even dequeue stalled because Redis needed memory to operate — motivating strict admission control, bounded buffers, and keyset chunking.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Attacker angle: abusing flows, quotas, priority, and batch fan-out.</strong> (1) <em>Fan-Out Amplification / Flow Bomb</em>: an attacker uploads a crafted submission or triggers a broadcast that spawns tens of thousands of child jobs in one <code>FlowProducer.add()</code> call, stalling single-threaded Redis during <code>MULTI/EXEC</code> — defend with hard caps on children per flow and keyset chunking. (2) <em>Quota Exhaustion &amp; Email Bombing</em>: bots trigger repeated OTP/result emails to burn your daily provider quota or damage sender reputation — defend with inbound API rate limits, outbound <code>setGlobalRateLimit</code>, idempotency ledgers, and daily quota deferral. (3) <em>Priority Spoofing &amp; Noisy-Neighbor DoS</em>: trusting <code>priority</code> or <code>tenantId</code> from the client body lets any user jump ahead of everyone or flood a shared lane — always derive tenant identity and queue lane server-side from verified auth claims and enforce per-tenant admission caps.</p></div>

<h3>2. Five mandatory requirements and automated self-check</h3>
<div class="callout ok"><p><strong>Quick refresher before coding:</strong> If you need to check an exact option or Lua detail, revisit <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1 (<code>FlowProducer</code>, child failure policies &amp; dynamic children)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2 (<code>setGlobalRateLimit</code>, dynamic <code>429</code> &amp; daily quotas)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3 (Bulkhead lanes, Admission Control, dynamic fair priority &amp; Priority Aging)</a>, and <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Lesson 5.4 (Keyset Fan-Out, chunked <code>addBulk</code>, Partial Failure Ledger &amp; throttled progress)</a>.</p></div>

<p>Copy <code>chay/job-5-5-lab/01-khoi-dau-hong.mjs</code> to a scratch file of your own and fix all five <code>TODO</code> blocks <strong>without weakening any grading assertion at the bottom of the script</strong>. Notice that every single grading metric in this lab is measured directly from BullMQ, Redis, SQLite, and the local mock HTTP provider — there are no hardcoded placeholders:</p>
<ol>
  <li><strong>Requirement 1 — Multi-queue <code>FlowProducer</code> + optional child failure + Dynamic Children (Check 1):</strong> Attach <code>ignoreDependencyOnFailure: true</code> to <code>optional-lint</code> so <code>publish-submission</code> finishes instead of hanging in <code>waiting-children</code>, and read both <code>job.getChildrenValues()</code> (<code>ok = 2</code>) and <code>job.getIgnoredChildrenFailures()</code> (<code>ignored = 1</code>). Rewrite <code>wCertParent</code> as a two-phase state machine (<code>DISCOVER → AGGREGATE</code>) that spawns 3 child jobs linked via <code>parent: { id: job.id, queue: job.queueQualifiedName }</code>, updates job data to <code>AGGREGATE</code>, calls <code>await job.moveToWaitingChildren(token)</code>, throws <code>new WaitingChildrenError()</code>, and collects <code>certs = 3</code> on the second invocation (<code>twoPhase = true</code>).</li>
  <li><strong>Requirement 2 — Global Limiter + dynamic <code>429 Retry-After</code> + daily quota &amp; <code>UnrecoverableError</code> (Check 2):</strong> Call <code>await qMail.setGlobalRateLimit(4, 350)</code> before enqueueing so both concurrent workers share the Redis limiter key and honor dynamic cooldowns. Parse <code>Retry-After</code> (RFC 9110 integer seconds or HTTP-date), call <code>await qMail.rateLimit(waitMs)</code> and throw <code>Worker.RateLimitError()</code> on <code>HTTP 429</code> (with an <code>attemptsStarted &gt;= 6</code> loop guard so a permanently throttled provider cannot spin forever). Throw <code>UnrecoverableError</code> on <code>HTTP 400</code> (<code>http400 = 1</code>, <code>failed = 1</code>). Enforce <code>DAILY_QUOTA = 5</code> synchronously via SQLite reservation before calling <code>fetch()</code>, deferring the 2 excess jobs with <code>await job.moveToDelayed(Date.now() + 5000, token)</code> + <code>throw new DelayedError()</code> (<code>completed = 5</code>, <code>failed = 1</code>, <code>delayed = 2</code>, <code>http200 = 5</code>, <code>http429 &lt;= 2</code>, <code>ledger = 5</code>).</li>
  <li><strong>Requirement 3 — Bulkhead isolation + Admission Control + Dynamic Fair Priority + Priority Aging (Check 3):</strong> Split the single FIFO queue into <code>hd-interactive</code> (<code>concurrency: 1</code>) and <code>hd-bulk</code> (<code>concurrency: 1</code>) — keeping total concurrency equal to <code>2</code> — so urgent OTPs finish with <code>otpMaxWaitMs &lt; 80ms</code> while 16 bulk exports run. On <code>hd-standard</code>, enforce <code>MAX_PENDING_PER_TENANT = 6</code> using Redis <code>INCR</code> + <code>SAFE_DECR_LUA</code> (<code>rejected = 3</code> for <code>team-mega</code>) and assign dynamic priority <code>Math.max(1, pending)</code> (never <code>0</code>!) so all three tenants appear in the first 6 completed jobs (<code>distinctFirst6 = 3</code>). Run a paginated <code>qAge.getPrioritized()</code> aging sweep to promote <code>old-audit-1</code> via <code>changePriority({ priority: 1 })</code> so it executes before <code>mid-1..3</code> (<code>agedFirst = true</code>).</li>
  <li><strong>Requirement 4 — Keyset Fan-Out with Checkpoint + chunked <code>addBulk</code> + Partial Failure Ledger (Check 4):</strong> Replace <code>OFFSET</code> pagination with Keyset pagination (<code>WHERE id &gt; ? ORDER BY id ASC LIMIT 50</code>), persist <code>(last_enqueued_id, last_chunk_no)</code> in SQLite <code>dispatch_checkpoints</code> after each <code>addBulk()</code> call using deterministic <code>jobId: &#96;camp-&#36;{campaignId}-chunk-&#36;{chunkNo}&#96;</code> so crashing after page #2 and restarting still yields exactly <code>chunks = 10</code> in Redis. Inside <code>wChunk</code>, check SQLite <code>campaign_deliveries</code> before calling the sender, mark <code>400</code> users as <code>PERMANENT_FAIL</code> without aborting the loop, collect transient <code>503</code> users and throw once at the end so retry skips already-settled recipients (<code>sentLedger = 248</code>, <code>permFail = 2</code>, <code>dupSends = 0</code>, <code>apiCalls = 253</code>).</li>
  <li><strong>Requirement 5 — Throttled <code>updateProgress()</code> + resilient Flow campaign summary (Check 5):</strong> Throttle <code>job.updateProgress()</code> in <code>wProg</code> to 20% steps (<code>i % 20 === 0 || i === 100</code>) so <code>XLEN :events &lt;= 15</code> while <code>finalPct = 100</code>. On the 5-chunk campaign flow, attach <code>ignoreDependencyOnFailure: true</code> to every child chunk, update Redis <code>HASH</code> counts idempotently using SQLite <code>INSERT OR IGNORE</code> (<code>ins.changes === 1</code>), and have parent <code>campaign-summary</code> inspect both <code>getChildrenValues()</code> and <code>getIgnoredChildrenFailures()</code> to set <code>status = 'COMPLETED_WITH_ERRORS'</code>, <code>sent = 80</code>, <code>failedChunks = 1</code>, <code>summaryState = 'completed'</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three subtle BullMQ 5 gotchas that catch almost every engineer in Chapter 5.</strong> (1) Calling <code>queue.rateLimit(waitMs)</code> when NEITHER <code>opts.limiter</code> NOR <code>queue.setGlobalRateLimit(max, duration)</code> is configured does NOT pause sibling workers (inside <code>getRateLimitTTL.lua</code>, <code>maxJobs</code> is <code>nil</code> so the check is bypassed!). Always set a global or worker limiter before using dynamic <code>429</code> pauses. (2) Assigning <code>priority: 0</code> in dynamic fairness sends jobs into <code>:wait</code> instead of <code>:prioritized</code>, letting them jump ahead of <code>priority: 1</code> — always clamp dynamic priority to <code>&gt;= 1</code>. (3) Leaving a child flow job without any failure policy means a single dead child traps the parent in <code>:waiting-children</code> indefinitely unless an operator manually resolves or removes the child.</p></div>

<h3>3. Starter code (intentionally broken) — run it to see all 5 failures</h3>
<p>Environment note: this script uses <code>node:sqlite</code> (built-in without flags from Node 22.13 / 23.4; if you convert to <code>.ts</code>, Node runs erasable TypeScript directly from Node 22.18 / 23.6, while older Node 22 releases need <code>--experimental-strip-types</code>). Inside this course repo, <code>batRedisTam</code> launches a temporary in-memory <code>redis-server</code> on <code>127.0.0.1:18640</code> alongside a local mock HTTP email provider on <code>127.0.0.1:18641</code> and shuts both down automatically; if you copy the file outside this repo, point <code>producerConn</code>/<code>workerConn</code> to your local Redis from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a>.</p>

<pre><code class="language-javascript">// chay/job-5-5-lab/01-khoi-dau-hong.mjs
// INTENTIONALLY BROKEN STARTER — HackDay Hub (5 classic Chapter 5 bugs).
// Run to see all 5 [FAIL] lines, copy to a scratch file, and fix all 5 TODOs until 5/5 PASS.
// Run: node chay/job-5-5-lab/01-khoi-dau-hong.mjs

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { FlowProducer, Queue, UnrecoverableError, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18640;
const HTTP_PORT = 18641;
const PREFIX = 'hackday-broken';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

// Mock HTTP Email Provider on 127.0.0.1:18641 (4 req / 350ms + forced 429 on req #3 + 400 on bad-email)
function startMockEmailApi(port) {
  const stats = { http200: 0, http400: 0, http429: 0, totalCalls: 0, forced429Done: false, windowHits: [] };
  const server = http.createServer((req, res) =&gt; {
    let body = '';
    req.on('data', (c) =&gt; (body += c));
    req.on('end', () =&gt; {
      const now = Date.now();
      stats.totalCalls++;
      const payload = JSON.parse(body || '{}');

      if (payload.to === 'bad-email') {
        stats.http400++;
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'INVALID_RECIPIENT' }));
      }

      stats.windowHits = stats.windowHits.filter((t) =&gt; now - t &lt; 350);
      if (!stats.forced429Done &amp;&amp; stats.totalCalls === 3) {
        stats.forced429Done = true;
        stats.http429++;
        res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '1' });
        return res.end(JSON.stringify({ error: 'PROVIDER_COOLDOWN' }));
      }
      if (stats.windowHits.length &gt;= 4) {
        stats.http429++;
        res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '1' });
        return res.end(JSON.stringify({ error: 'WINDOW_LIMIT_EXCEEDED' }));
      }

      stats.windowHits.push(now);
      stats.http200++;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: &#96;msg-&#36;{stats.http200}&#96;, to: payload.to }));
    });
  });
  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        url: &#96;http://127.0.0.1:&#36;{port}/send&#96;,
        stats,
        close: () =&gt; new Promise((r) =&gt; server.close(() =&gt; r())),
      });
    });
  });
}

const db = new DatabaseSync(':memory:');
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const api = await startMockEmailApi(HTTP_PORT);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
let flowProd;

try {
  db.exec(&#96;
    CREATE TABLE team_members (team_id TEXT NOT NULL, student_id TEXT NOT NULL, PRIMARY KEY (team_id, student_id));
    CREATE TABLE email_ledger (idem_key TEXT PRIMARY KEY, recipient TEXT NOT NULL, status TEXT NOT NULL);
    CREATE TABLE participants (id INTEGER PRIMARY KEY, email TEXT NOT NULL);
    CREATE TABLE dispatch_checkpoints (campaign_id TEXT PRIMARY KEY, last_enqueued_id INTEGER NOT NULL, last_chunk_no INTEGER NOT NULL);
    CREATE TABLE campaign_deliveries (campaign_id TEXT NOT NULL, user_id INTEGER NOT NULL, status TEXT NOT NULL, PRIMARY KEY (campaign_id, user_id));
  &#96;);

  for (const sid of ['SE1801', 'SE1802', 'SE1803']) {
    db.prepare('INSERT INTO team_members VALUES (?, ?)').run('TEAM-42', sid);
  }
  const insPart = db.prepare('INSERT INTO participants VALUES (?, ?)');
  db.exec('BEGIN');
  for (let i = 1; i &lt;= 250; i++) insPart.run(i, &#96;coder&#36;{i}@fpt.edu.vn&#96;);
  db.exec('COMMIT');

  // =========================================================================
  // TODO 1 (Lesson 5.1) — Multi-queue FlowProducer + optional child failure + Dynamic Children
  // INTENTIONAL BUGS:
  //   (a) optional-lint throws without ignoreDependencyOnFailure: true
  //       -&gt; parent publish-submission stays stuck in waiting-children forever.
  //   (b) team-certificates does not use parent + moveToWaitingChildren(token) + WaitingChildrenError.
  // =========================================================================
  const qPublish = new Queue('hd-publish', { connection: producerConn, prefix: PREFIX });
  const qBuild = new Queue('hd-build', { connection: producerConn, prefix: PREFIX });
  const qMedia = new Queue('hd-media', { connection: producerConn, prefix: PREFIX });
  const qCertParent = new Queue('hd-cert-parent', { connection: producerConn, prefix: PREFIX });
  const qCertChild = new Queue('hd-cert-child', { connection: producerConn, prefix: PREFIX });
  queues.push(qPublish, qBuild, qMedia, qCertParent, qCertChild);
  flowProd = new FlowProducer({ connection: producerConn, prefix: PREFIX });

  let publishResult = null;
  const wBuild = new Worker('hd-build', async (job) =&gt; {
    if (job.name === 'optional-lint') throw new UnrecoverableError('ESLint config missing');
    return { step: 'scan', passed: true };
  }, { connection: workerConn, prefix: PREFIX });
  const wMedia = new Worker('hd-media', async () =&gt; ({ step: 'thumb', url: 'r2://thumb-2026.webp' }), { connection: workerConn, prefix: PREFIX });
  const wPublish = new Worker('hd-publish', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    publishResult = { okChildren: Object.keys(vals).length, ignoredFails: 0 };
    return publishResult;
  }, { connection: workerConn, prefix: PREFIX });

  let certResult = { certsIssued: 0, dynamicTwoPhase: false };
  const wCertChild = new Worker('hd-cert-child', async (job) =&gt; ({ studentId: job.data.studentId, pdf: &#96;r2://cert-&#36;{job.data.studentId}.pdf&#96; }), { connection: workerConn, prefix: PREFIX });
  const wCertParent = new Worker('hd-cert-parent', async (job) =&gt; {
    // Bug: forgot parent link + moveToWaitingChildren(token) + WaitingChildrenError -&gt; returns 0 immediately
    const members = db.prepare('SELECT student_id FROM team_members WHERE team_id = ?').all(job.data.teamId);
    await qCertChild.addBulk(members.map((m) =&gt; ({ name: 'render-cert', data: { studentId: m.student_id } })));
    const vals = await job.getChildrenValues();
    certResult = { certsIssued: Object.keys(vals).length, dynamicTwoPhase: false };
    return certResult;
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wBuild, wMedia, wPublish, wCertChild, wCertParent);
  await Promise.all([wBuild, wMedia, wPublish, wCertChild, wCertParent].map((w) =&gt; w.waitUntilReady()));

  const tree = await flowProd.add({
    name: 'publish-submission',
    queueName: 'hd-publish',
    data: { submissionId: 'SUB-2026' },
    children: [
      { name: 'scan-code', queueName: 'hd-build', data: { submissionId: 'SUB-2026' } },
      { name: 'render-thumb', queueName: 'hd-media', data: { submissionId: 'SUB-2026' } },
      { name: 'optional-lint', queueName: 'hd-build', data: { submissionId: 'SUB-2026' }, opts: { attempts: 1 } },
    ],
  });
  await qCertParent.add('issue-team-certs', { teamId: 'TEAM-42', step: 'DISCOVER' });
  await sleep(350);

  const parentState = await (await qPublish.getJob(tree.job.id)).getState();
  const c1Ok = parentState === 'completed'
    &amp;&amp; publishResult?.okChildren === 2
    &amp;&amp; publishResult?.ignoredFails === 1
    &amp;&amp; certResult.certsIssued === 3
    &amp;&amp; certResult.dynamicTwoPhase === true;

  // =========================================================================
  // TODO 2 (Lesson 5.2) — Global Limiter + Dynamic 429 Retry-After + Daily Quota
  // INTENTIONAL BUGS:
  //   (a) No setGlobalRateLimit(4, 350) -&gt; 2 workers flood API and trigger a 429 storm.
  //   (b) Throws plain Error on 429 (burns attemptsMade) instead of queue.rateLimit() + Worker.RateLimitError().
  //   (c) Retries 400 instead of UnrecoverableError; ignores DAILY_QUOTA = 5 + moveToDelayed().
  // =========================================================================
  const DAILY_QUOTA = 5;
  const qMail = new Queue('hd-mail', { connection: producerConn, prefix: PREFIX });
  queues.push(qMail);

  const mailProcessor = async (job) =&gt; {
    const res = await fetch(api.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: job.data.to }),
    });
    if (!res.ok) throw new Error(&#96;HTTP_&#36;{res.status}&#96;);
    db.prepare("INSERT OR IGNORE INTO email_ledger VALUES (?, ?, 'SENT')").run(job.data.idemKey, job.data.to);
    return { sent: true };
  };
  const wMailA = new Worker('hd-mail', mailProcessor, { connection: workerConn, prefix: PREFIX, concurrency: 4 });
  const wMailB = new Worker('hd-mail', mailProcessor, { connection: workerConn, prefix: PREFIX, concurrency: 4 });
  workers.push(wMailA, wMailB);
  await Promise.all([wMailA.waitUntilReady(), wMailB.waitUntilReady()]);

  const mailJobs = [
    { idemKey: 'm1', to: 'team1@fpt.edu.vn' },
    { idemKey: 'm2', to: 'bad-email' },
    { idemKey: 'm3', to: 'team3@fpt.edu.vn' },
    { idemKey: 'm4', to: 'team4@fpt.edu.vn' },
    { idemKey: 'm5', to: 'team5@fpt.edu.vn' },
    { idemKey: 'm6', to: 'team6@fpt.edu.vn' },
    { idemKey: 'm7', to: 'team7@fpt.edu.vn' },
    { idemKey: 'm8', to: 'team8@fpt.edu.vn' },
  ];
  await qMail.addBulk(mailJobs.map((d) =&gt; ({
    name: 'send-result',
    data: d,
    opts: { attempts: 2, backoff: { type: 'fixed', delay: 40 } },
  })));
  await sleep(600);

  const mailCounts = await qMail.getJobCounts('completed', 'failed', 'delayed');
  const ledgerCount = db.prepare("SELECT COUNT(*) AS c FROM email_ledger WHERE status = 'SENT'").get().c;
  const c2Ok = mailCounts.completed === DAILY_QUOTA
    &amp;&amp; mailCounts.failed === 1
    &amp;&amp; mailCounts.delayed === 2
    &amp;&amp; api.stats.http200 === DAILY_QUOTA
    &amp;&amp; api.stats.http400 === 1
    &amp;&amp; api.stats.http429 &lt;= 2
    &amp;&amp; ledgerCount === DAILY_QUOTA;

  // =========================================================================
  // TODO 3 (Lesson 5.3) — Bulkhead lanes + Multi-tenant Fairness + Admission Control + Aging
  // INTENTIONAL BUGS:
  //   (a) 16 heavy bulk jobs and 3 urgent OTPs share ONE FIFO queue -&gt; OTP waits &gt; 250ms.
  //   (b) Standard lane lacks MAX_PENDING_PER_TENANT = 6, lacks dynamic priority penalty,
  //       and runs no Priority Aging sweep for old-audit-1 (priority: 10).
  // =========================================================================
  const qAll = new Queue('hd-shared-all', { connection: producerConn, prefix: PREFIX });
  const qStd = new Queue('hd-standard', { connection: producerConn, prefix: PREFIX });
  queues.push(qAll, qStd);

  const otpWaits = [];
  const wAll = new Worker('hd-shared-all', async (job) =&gt; {
    if (job.name === 'otp') {
      otpWaits.push(Date.now() - job.data.enqueuedAt);
      await sleep(5);
    } else {
      await sleep(35);
    }
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 2 });

  const stdOrder = [];
  const wStd = new Worker('hd-standard', async (job) =&gt; {
    await sleep(18);
    stdOrder.push({ id: job.id, tenant: job.data.tenant, name: job.name });
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });
  workers.push(wAll, wStd);
  await Promise.all([wAll.waitUntilReady(), wStd.waitUntilReady()]);

  // 3A: 16 bulk jobs first, 3 OTPs arrive 15ms later
  await qAll.addBulk(Array.from({ length: 16 }, (_, i) =&gt; ({ name: 'bulk-export', data: { tenant: 'clb-mega', i } })));
  await sleep(15);
  for (const student of ['sv-an', 'sv-binh', 'sv-chi']) {
    await qAll.add('otp', { student, enqueuedAt: Date.now() });
  }

  // 3B: Standard lane — no admission cap, no dynamic priority penalty, no Aging
  await wStd.pause();
  let rejectedExcess = 0;
  for (let i = 1; i &lt;= 9; i++) await qStd.add('work', { tenant: 'team-mega', i });
  for (let i = 1; i &lt;= 3; i++) await qStd.add('work', { tenant: 'team-small', i });
  for (let i = 1; i &lt;= 3; i++) await qStd.add('work', { tenant: 'team-nano', i });
  wStd.resume();
  await sleep(520);

  // Aging section: old-audit-1 (priority 10) waits 90ms before mid-1..3 (priority 5) — no aging sweep
  const agingOrder = [];
  const qAge = new Queue('hd-aging', { connection: producerConn, prefix: PREFIX });
  queues.push(qAge);
  await qAge.add('old-audit', { label: 'old-audit-1' }, { jobId: 'old-audit-1', priority: 10 });
  await sleep(90);
  await qAge.addBulk([1, 2, 3].map((i) =&gt; ({ name: 'mid-job', data: { label: &#96;mid-&#36;{i}&#96; }, opts: { priority: 5 } })));
  const wAge = new Worker('hd-aging', async (job) =&gt; {
    agingOrder.push(job.data.label);
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });
  workers.push(wAge);
  await wAge.waitUntilReady();
  await sleep(180);

  const otpMaxWaitMs = otpWaits.length ? Math.max(...otpWaits) : 9999;
  const distinctTenantsInFirst6 = new Set(stdOrder.slice(0, 6).map((x) =&gt; x.tenant)).size;
  const agedBeforeMid = agingOrder[0] === 'old-audit-1';
  const c3Ok = otpMaxWaitMs &lt; 80 &amp;&amp; rejectedExcess === 3 &amp;&amp; distinctTenantsInFirst6 === 3 &amp;&amp; agedBeforeMid;

  // =========================================================================
  // TODO 4 (Lesson 5.4A) — Keyset Fan-Out with Checkpoint + Partial Failure Ledger
  // INTENTIONAL BUGS:
  //   (a) Dispatcher saves no checkpoint and uses random jobIds -&gt; crash after page #2 yields 14 chunks (4 dupes).
  //   (b) Worker keeps no campaign_deliveries ledger -&gt; retrying chunk #2 re-spams settled recipients.
  // =========================================================================
  const qChunk = new Queue('hd-camp-chunks', { connection: producerConn, prefix: PREFIX });
  queues.push(qChunk);

  let enqueuedChunks = 0;
  async function brokenDispatch(crashAfterPage) {
    let offset = 0;
    let page = 0;
    for (;;) {
      const rows = db.prepare('SELECT id FROM participants ORDER BY id ASC LIMIT 50 OFFSET ?').all(offset);
      if (!rows.length) break;
      page++;
      offset += rows.length;
      for (let i = 0; i &lt; rows.length; i += 25) {
        const userIds = rows.slice(i, i + 25).map((x) =&gt; x.id);
        enqueuedChunks++;
        await qChunk.add('send-chunk', { campaignId: 'HACK26', chunkNo: enqueuedChunks, userIds }, { attempts: 2, backoff: { type: 'fixed', delay: 40 } });
      }
      if (crashAfterPage &amp;&amp; page === crashAfterPage) throw new Error('DISPATCHER_CRASH');
    }
  }
  try { await brokenDispatch(2); } catch {}
  await brokenDispatch(0);

  const sentCountByUser = new Map();
  let totalSenderCalls = 0;
  const transientOnce = new Set([28, 29, 30]); // 3 transient 503 users in chunk #2 (userIds 26..50)
  const permanentBad = new Set([26, 27]);      // 2 permanent 400 users in chunk #2

  const wChunk = new Worker('hd-camp-chunks', async (job) =&gt; {
    for (const uid of job.data.userIds) {
      totalSenderCalls++;
      if (permanentBad.has(uid)) throw new Error(&#96;HTTP_400_USER_&#36;{uid}&#96;);
      if (transientOnce.has(uid)) {
        transientOnce.delete(uid);
        throw new Error(&#96;HTTP_503_USER_&#36;{uid}&#96;);
      }
      sentCountByUser.set(uid, (sentCountByUser.get(uid) ?? 0) + 1);
    }
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 3 });
  workers.push(wChunk);
  await wChunk.waitUntilReady();
  await sleep(450);

  let dupSends = 0;
  for (const c of sentCountByUser.values()) if (c &gt; 1) dupSends += c - 1;
  const sentLedger = db.prepare("SELECT COUNT(*) AS c FROM campaign_deliveries WHERE status = 'SENT'").get().c;
  const permFailLedger = db.prepare("SELECT COUNT(*) AS c FROM campaign_deliveries WHERE status = 'PERMANENT_FAIL'").get().c;
  const c4Ok = enqueuedChunks === 10 &amp;&amp; sentLedger === 248 &amp;&amp; permFailLedger === 2 &amp;&amp; dupSends === 0 &amp;&amp; totalSenderCalls === 253;

  // =========================================================================
  // TODO 5 (Lesson 5.4B + 5.1) — Throttled updateProgress() + FlowProducer Campaign Summary
  // INTENTIONAL BUGS:
  //   (a) Calls job.updateProgress() on EVERY item of 100 -&gt; floods :events (&gt; 100 entries).
  //   (b) Campaign summary parent uses FlowProducer without ignoreDependencyOnFailure on chunk #4
  //       -&gt; parent stays frozen in waiting-children and campaign status stays RUNNING.
  // =========================================================================
  const qProg = new Queue('hd-progress', { connection: producerConn, prefix: PREFIX });
  const qCampSum = new Queue('hd-camp-summary', { connection: producerConn, prefix: PREFIX });
  const qCampRun = new Queue('hd-camp-run', { connection: producerConn, prefix: PREFIX });
  queues.push(qProg, qCampSum, qCampRun);

  const wProg = new Worker('hd-progress', async (job) =&gt; {
    for (let i = 1; i &lt;= 100; i++) {
      await job.updateProgress({ done: i, total: 100, pct: i });
    }
    return { done: 100 };
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wProg);
  await wProg.waitUntilReady();

  const progJob = await qProg.add('heavy-100', {}, { jobId: 'prog-100' });
  await sleep(250);
  const redis = await qProg.client;
  const eventsLen = await redis.xlen(&#96;&#36;{PREFIX}:hd-progress:events&#96;);
  const finalProg = (await qProg.getJob(progJob.id)).progress;
  const finalPct = typeof finalProg === 'object' ? finalProg.pct : 0;

  const campHashKey = &#96;&#36;{PREFIX}:campaign:HACK26-SUM&#96;;
  await redis.hset(campHashKey, 'status', 'RUNNING', 'sent', '0', 'failedChunks', '0', 'chunksTotal', '5');

  const wCampRun = new Worker('hd-camp-run', async (job) =&gt; {
    if (job.data.chunkNo === 4) throw new UnrecoverableError('CHUNK_4_CORRUPT');
    await redis.hincrby(campHashKey, 'sent', 20);
    return { sent: 20 };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 3 });

  const wCampSum = new Worker('hd-camp-summary', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    await redis.hset(campHashKey, 'status', 'COMPLETED', 'chunksDone', String(Object.keys(vals).length));
    return { done: true };
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wCampRun, wCampSum);
  await Promise.all([wCampRun.waitUntilReady(), wCampSum.waitUntilReady()]);

  const sumTree = await flowProd.add({
    name: 'campaign-summary',
    queueName: 'hd-camp-summary',
    data: { campaignId: 'HACK26-SUM' },
    children: [1, 2, 3, 4, 5].map((chunkNo) =&gt; ({
      name: &#96;chunk-&#36;{chunkNo}&#96;,
      queueName: 'hd-camp-run',
      data: { chunkNo },
      opts: { attempts: 1 },
    })),
  });
  await sleep(350);

  const summaryState = await (await qCampSum.getJob(sumTree.job.id)).getState();
  const campHash = await redis.hgetall(campHashKey);
  const c5Ok = eventsLen &lt;= 15
    &amp;&amp; finalPct === 100
    &amp;&amp; summaryState === 'completed'
    &amp;&amp; campHash.status === 'COMPLETED_WITH_ERRORS'
    &amp;&amp; Number(campHash.sent) === 80
    &amp;&amp; Number(campHash.failedChunks) === 1;

  // =========================================================================
  // AUTOMATED 5-CHECK GRADER (DO NOT WEAKEN THESE ASSERTIONS)
  // =========================================================================
  const checks = [
    ['Check 1 (5.1 Flow &amp; Dynamic)', c1Ok, &#96;parentState=&#36;{parentState} ok=&#36;{publishResult?.okChildren ?? 0} ignored=&#36;{publishResult?.ignoredFails ?? 0} certs=&#36;{certResult.certsIssued} twoPhase=&#36;{certResult.dynamicTwoPhase}&#96;],
    ['Check 2 (5.2 Limiter &amp; 429)', c2Ok, &#96;completed=&#36;{mailCounts.completed} failed=&#36;{mailCounts.failed} delayed=&#36;{mailCounts.delayed} http200=&#36;{api.stats.http200} http400=&#36;{api.stats.http400} http429=&#36;{api.stats.http429} ledger=&#36;{ledgerCount}&#96;],
    ['Check 3 (5.3 Bulkhead &amp; Fair)', c3Ok, &#96;otpMaxWaitMs=&#36;{otpMaxWaitMs}ms rejected=&#36;{rejectedExcess} distinctFirst6=&#36;{distinctTenantsInFirst6} agedFirst=&#36;{agedBeforeMid}&#96;],
    ['Check 4 (5.4 Keyset &amp; Ledger)', c4Ok, &#96;chunks=&#36;{enqueuedChunks} sentLedger=&#36;{sentLedger} permFail=&#36;{permFailLedger} dupSends=&#36;{dupSends} apiCalls=&#36;{totalSenderCalls}&#96;],
    ['Check 5 (5.4 Progress &amp; Sum)', c5Ok, &#96;eventsLen=&#36;{eventsLen} finalPct=&#36;{finalPct} summaryState=&#36;{summaryState} status=&#36;{campHash.status} sent=&#36;{campHash.sent} failedChunks=&#36;{campHash.failedChunks}&#96;],
  ];
  let pass = 0;
  for (const [name, ok, detail] of checks) {
    if (ok) pass++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{name} -&gt; &#36;{detail}&#96;);
  }
  console.log(&#96;TỔNG KẾT: &#36;{pass}/&#36;{checks.length} PASS&#96;);
} finally {
  for (const w of workers) await w.close();
  if (flowProd) await flowProd.close();
  for (const q of queues) await q.close();
  await api.close();
  await r.tat();
  db.close();
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — single run; exact millisecond timings will vary slightly on your machine):</p>
<div class="out">[FAIL] Check 1 (5.1 Flow &amp; Dynamic) -&gt; parentState=waiting-children ok=0 ignored=0 certs=0 twoPhase=false
[FAIL] Check 2 (5.2 Limiter &amp; 429) -&gt; completed=4 failed=4 delayed=0 http200=4 http400=2 http429=6 ledger=4
[FAIL] Check 3 (5.3 Bulkhead &amp; Fair) -&gt; otpMaxWaitMs=278ms rejected=0 distinctFirst6=1 agedFirst=false
[FAIL] Check 4 (5.4 Keyset &amp; Ledger) -&gt; chunks=14 sentLedger=0 permFail=0 dupSends=75 apiCalls=304
[FAIL] Check 5 (5.4 Progress &amp; Sum) -&gt; eventsLen=105 finalPct=100 summaryState=waiting-children status=RUNNING sent=80 failedChunks=0
TỔNG KẾT: 0/5 PASS</div>

<h3>4. Three-tier hints — read one tier at a time only when stuck</h3>
<p>Try fixing all five checks yourself first. If you hit a wall, read Tier 1 (architecture direction), then Tier 2 (exact BullMQ 5 APIs and SQL patterns), and only open Tier 3 (wiring details) when genuinely stuck.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Architectural direction</div><div class="lz-nsub"><strong>Check 1:</strong> mark optional child jobs so failures are recorded without blocking the parent, and split dynamic child spawning into two distinct steps (<code>DISCOVER</code> then <code>AGGREGATE</code>). <strong>Check 2:</strong> put a shared rate limit in Redis, distinguish <code>429</code> (queue pause) from <code>400</code> (permanent) and daily quota exhaustion (defer to later). <strong>Check 3:</strong> give urgent OTPs their own worker lane, cap pending jobs per tenant before enqueueing, assign higher numeric priority to busy tenants, and age old low-priority jobs. <strong>Check 4:</strong> checkpoint keyset IDs + deterministic chunk IDs in SQLite, and record every settled recipient (both sent and permanent fail) before throwing for transient retries. <strong>Check 5:</strong> throttle progress writes to coarse percentage steps and make campaign summaries resilient to individual dead chunks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — BullMQ 5 APIs &amp; SQL patterns</div><div class="lz-nsub"><strong>Check 1:</strong> <code>ignoreDependencyOnFailure: true</code>, <code>job.getIgnoredChildrenFailures()</code>, <code>parent: { id: job.id, queue: job.queueQualifiedName }</code>, <code>await job.moveToWaitingChildren(token)</code> + <code>throw new WaitingChildrenError()</code>. <strong>Check 2:</strong> <code>await qMail.setGlobalRateLimit(4, 350)</code>, <code>await qMail.rateLimit(waitMs)</code> + <code>throw Worker.RateLimitError()</code>, <code>UnrecoverableError</code>, <code>await job.moveToDelayed(ts, token)</code> + <code>throw new DelayedError()</code>. <strong>Check 3:</strong> separate <code>hd-interactive</code> and <code>hd-bulk</code> queues, <code>redis.incr</code> + Lua <code>DECR/DEL</code>, <code>priority: Math.max(1, pending)</code>, paginated <code>qAge.getPrioritized(start, end)</code> + <code>job.changePriority({ priority: 1 })</code>. <strong>Check 4:</strong> <code>WHERE id &gt; ? ORDER BY id ASC LIMIT 50</code>, <code>qChunk.addBulk(...)</code> with <code>jobId: &#96;camp-HACK26-chunk-&#36;{chunkNo}&#96;</code>, <code>campaign_deliveries (campaign_id, user_id PRIMARY KEY, status)</code>. <strong>Check 5:</strong> <code>if (i % 20 === 0 || i === 100) await job.updateProgress(...)</code>, <code>INSERT OR IGNORE</code> + <code>ins.changes === 1</code> before <code>redis.hincrby</code>, and <code>ignoreDependencyOnFailure: true</code> on campaign chunks.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Exact wiring subtleties</div><div class="lz-nsub"><strong>Check 1:</strong> give <code>wCertChild</code> a small delay (e.g., <code>30ms</code>) so children are still running when <code>moveToWaitingChildren(token)</code> executes, and count parent invocations so <code>dynamicTwoPhase = certParentInvocations &gt;= 2</code> is genuinely verified. <strong>Check 2:</strong> with two workers at <code>concurrency: 4</code>, reserve a daily-quota slot synchronously in SQLite (<code>status = 'RESERVING'</code>) BEFORE <code>await fetch()</code> and release it on <code>429</code>/<code>400</code>/<code>5xx</code> — otherwise two concurrent jobs both read <code>count = 4</code> and send 6 emails! Also wait for <code>completed + failed + delayed === 8</code> because <code>Retry-After: 1</code> pauses the queue for ~1 second. <strong>Check 4:</strong> measure <code>enqueuedChunks = await qChunk.getWaitingCount()</code> right after the second dispatch run (before starting <code>wChunk</code>) so Redis itself proves there are 10 unique chunk jobs.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<table>
  <thead><tr><th>Criterion</th><th>Points</th><th>Pass condition (measured automatically)</th></tr></thead>
  <tbody>
    <tr><td><strong>1. Multi-queue Flow &amp; Dynamic Children (5.1)</strong></td><td>2.0</td><td><code>parentState=completed</code>, <code>ok=2</code>, <code>ignored=1</code>, <code>certs=3</code>, <code>twoPhase=true</code> via <code>moveToWaitingChildren(token)</code> + <code>WaitingChildrenError</code>.</td></tr>
    <tr><td><strong>2. Global Limiter, 429 &amp; Daily Quota (5.2)</strong></td><td>2.0</td><td><code>completed=5</code>, <code>failed=1</code>, <code>delayed=2</code>, <code>http200=5</code>, <code>http400=1</code>, <code>http429 &lt;= 2</code>, <code>ledger=5</code> with zero quota races.</td></tr>
    <tr><td><strong>3. Bulkhead, Fairness &amp; Aging (5.3)</strong></td><td>2.0</td><td><code>otpMaxWaitMs &lt; 80ms</code> at equal total concurrency (2), <code>rejected=3</code>, <code>distinctFirst6=3</code> (no <code>priority: 0</code>), <code>agedFirst=true</code>.</td></tr>
    <tr><td><strong>4. Keyset Checkpoint &amp; Partial Failure Ledger (5.4A)</strong></td><td>2.0</td><td><code>chunks=10</code> after crash recovery, <code>sentLedger=248</code>, <code>permFail=2</code>, <code>dupSends=0</code>, <code>apiCalls=253</code>.</td></tr>
    <tr><td><strong>5. Throttled Progress &amp; Resilient Summary (5.4B)</strong></td><td>2.0</td><td><code>eventsLen &lt;= 15</code>, <code>finalPct=100</code>, <code>summaryState=completed</code>, <code>status=COMPLETED_WITH_ERRORS</code>, <code>sent=80</code>, <code>failedChunks=1</code>.</td></tr>
  </tbody>
</table>
<p>Passing bar: <strong>&gt;= 8.0 / 10</strong> (at least 4/5 checks PASS, and 5/5 PASS recommended before moving on). Weakening assertions or hardcoding metrics scores 0 for that criterion.</p>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your fixes against the full reference solution in <code>chay/job-5-5-lab/02-loi-giai-chuan.mjs</code>. Notice how every single check uses the exact same mock HTTP server and grading assertions as the broken starter, yet flips from <code>0/5 PASS</code> to <code>5/5 PASS</code> cleanly.</p>

<pre><code class="language-javascript">// chay/job-5-5-lab/02-loi-giai-chuan.mjs
// REFERENCE SOLUTION — HackDay Hub fixing all 5 Chapter 5 bugs (5/5 PASS).
// Run: node chay/job-5-5-lab/02-loi-giai-chuan.mjs

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { DelayedError, FlowProducer, Queue, UnrecoverableError, WaitingChildrenError, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18642;
const HTTP_PORT = 18643;
const PREFIX = 'hackday-fixed';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

async function waitUntil(fn, timeoutMs = 4500) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    if (await fn()) return;
    await sleep(30);
  }
}

// Parse RFC 9110 Retry-After header (non-negative integer seconds or HTTP-date)
function parseRetryAfterMs(headerVal, fallbackMs = 400) {
  if (!headerVal) return fallbackMs;
  const trimmed = String(headerVal).trim();
  if (/^&#92;d+$/.test(trimmed)) {
    return Math.min(Math.max(Number(trimmed) * 1000, 100), 60_000);
  }
  const ts = Date.parse(trimmed);
  if (!Number.isNaN(ts)) {
    return Math.min(Math.max(ts - Date.now(), 100), 60_000);
  }
  return fallbackMs;
}

// Atomic Lua decrement for per-tenant pending counter (never negative, deletes at 0)
const SAFE_DECR_LUA = &#96;
  local v = redis.call('DECR', KEYS[1])
  if v &lt;= 0 then
    redis.call('DEL', KEYS[1])
    return 0
  end
  return v
&#96;;

// Same Mock HTTP Email Provider as starter (4 req / 350ms + forced 429 on req #3 + 400 on bad-email)
function startMockEmailApi(port) {
  const stats = { http200: 0, http400: 0, http429: 0, totalCalls: 0, forced429Done: false, windowHits: [] };
  const server = http.createServer((req, res) =&gt; {
    let body = '';
    req.on('data', (c) =&gt; (body += c));
    req.on('end', () =&gt; {
      const now = Date.now();
      stats.totalCalls++;
      const payload = JSON.parse(body || '{}');

      if (payload.to === 'bad-email') {
        stats.http400++;
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'INVALID_RECIPIENT' }));
      }

      stats.windowHits = stats.windowHits.filter((t) =&gt; now - t &lt; 350);
      if (!stats.forced429Done &amp;&amp; stats.totalCalls === 3) {
        stats.forced429Done = true;
        stats.http429++;
        res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '1' });
        return res.end(JSON.stringify({ error: 'PROVIDER_COOLDOWN' }));
      }
      if (stats.windowHits.length &gt;= 4) {
        stats.http429++;
        res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '1' });
        return res.end(JSON.stringify({ error: 'WINDOW_LIMIT_EXCEEDED' }));
      }

      stats.windowHits.push(now);
      stats.http200++;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: &#96;msg-&#36;{stats.http200}&#96;, to: payload.to }));
    });
  });
  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        url: &#96;http://127.0.0.1:&#36;{port}/send&#96;,
        stats,
        close: () =&gt; new Promise((r) =&gt; server.close(() =&gt; r())),
      });
    });
  });
}

const db = new DatabaseSync(':memory:');
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const api = await startMockEmailApi(HTTP_PORT);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
let flowProd;

try {
  db.exec(&#96;
    CREATE TABLE team_members (team_id TEXT NOT NULL, student_id TEXT NOT NULL, PRIMARY KEY (team_id, student_id));
    CREATE TABLE email_ledger (idem_key TEXT PRIMARY KEY, recipient TEXT NOT NULL, status TEXT NOT NULL);
    CREATE TABLE participants (id INTEGER PRIMARY KEY, email TEXT NOT NULL);
    CREATE TABLE dispatch_checkpoints (campaign_id TEXT PRIMARY KEY, last_enqueued_id INTEGER NOT NULL, last_chunk_no INTEGER NOT NULL);
    CREATE TABLE campaign_deliveries (campaign_id TEXT NOT NULL, user_id INTEGER NOT NULL, status TEXT NOT NULL, PRIMARY KEY (campaign_id, user_id));
    CREATE TABLE summary_deliveries (campaign_id TEXT NOT NULL, chunk_no INTEGER NOT NULL, PRIMARY KEY (campaign_id, chunk_no));
  &#96;);

  for (const sid of ['SE1801', 'SE1802', 'SE1803']) {
    db.prepare('INSERT INTO team_members VALUES (?, ?)').run('TEAM-42', sid);
  }
  const insPart = db.prepare('INSERT INTO participants VALUES (?, ?)');
  db.exec('BEGIN');
  for (let i = 1; i &lt;= 250; i++) insPart.run(i, &#96;coder&#36;{i}@fpt.edu.vn&#96;);
  db.exec('COMMIT');

  // =========================================================================
  // FIX 1 (Lesson 5.1) — Multi-queue FlowProducer + ignoreDependencyOnFailure + Dynamic Children
  // =========================================================================
  const qPublish = new Queue('hd-publish', { connection: producerConn, prefix: PREFIX });
  const qBuild = new Queue('hd-build', { connection: producerConn, prefix: PREFIX });
  const qMedia = new Queue('hd-media', { connection: producerConn, prefix: PREFIX });
  const qCertParent = new Queue('hd-cert-parent', { connection: producerConn, prefix: PREFIX });
  const qCertChild = new Queue('hd-cert-child', { connection: producerConn, prefix: PREFIX });
  queues.push(qPublish, qBuild, qMedia, qCertParent, qCertChild);
  flowProd = new FlowProducer({ connection: producerConn, prefix: PREFIX });

  let publishResult = null;
  const wBuild = new Worker('hd-build', async (job) =&gt; {
    if (job.name === 'optional-lint') throw new UnrecoverableError('ESLint config missing');
    return { step: 'scan', passed: true };
  }, { connection: workerConn, prefix: PREFIX });
  const wMedia = new Worker('hd-media', async () =&gt; ({ step: 'thumb', url: 'r2://thumb-2026.webp' }), { connection: workerConn, prefix: PREFIX });
  const wPublish = new Worker('hd-publish', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    const ignored = await job.getIgnoredChildrenFailures();
    publishResult = {
      okChildren: Object.keys(vals).length,
      ignoredFails: Object.keys(ignored).length,
    };
    return publishResult;
  }, { connection: workerConn, prefix: PREFIX });

  let certResult = { certsIssued: 0, dynamicTwoPhase: false };
  let certParentInvocations = 0;
  const wCertChild = new Worker('hd-cert-child', async (job) =&gt; {
    await sleep(30);
    return { studentId: job.data.studentId, pdf: &#96;r2://cert-&#36;{job.data.studentId}.pdf&#96; };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 3 });

  const wCertParent = new Worker('hd-cert-parent', async (job, token) =&gt; {
    certParentInvocations++;
    if (job.data.step === 'DISCOVER') {
      const members = db.prepare('SELECT student_id FROM team_members WHERE team_id = ?').all(job.data.teamId);
      await qCertChild.addBulk(members.map((m) =&gt; ({
        name: 'render-cert',
        data: { studentId: m.student_id },
        opts: {
          jobId: &#96;cert-&#36;{job.data.teamId}-&#36;{m.student_id}&#96;,
          parent: { id: job.id, queue: job.queueQualifiedName },
        },
      })));
      await job.updateData({ ...job.data, step: 'AGGREGATE' });
      const shouldWait = await job.moveToWaitingChildren(token);
      if (shouldWait) throw new WaitingChildrenError();
    }
    const vals = await job.getChildrenValues();
    certResult = {
      certsIssued: Object.keys(vals).length,
      dynamicTwoPhase: certParentInvocations &gt;= 2,
    };
    return certResult;
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wBuild, wMedia, wPublish, wCertChild, wCertParent);
  await Promise.all([wBuild, wMedia, wPublish, wCertChild, wCertParent].map((w) =&gt; w.waitUntilReady()));

  const tree = await flowProd.add({
    name: 'publish-submission',
    queueName: 'hd-publish',
    data: { submissionId: 'SUB-2026' },
    children: [
      { name: 'scan-code', queueName: 'hd-build', data: { submissionId: 'SUB-2026' } },
      { name: 'render-thumb', queueName: 'hd-media', data: { submissionId: 'SUB-2026' } },
      {
        name: 'optional-lint',
        queueName: 'hd-build',
        data: { submissionId: 'SUB-2026' },
        opts: { attempts: 1, ignoreDependencyOnFailure: true },
      },
    ],
  });
  await qCertParent.add('issue-team-certs', { teamId: 'TEAM-42', step: 'DISCOVER' });
  await waitUntil(async () =&gt; {
    const st = await (await qPublish.getJob(tree.job.id)).getState();
    return st === 'completed' &amp;&amp; certResult.certsIssued === 3;
  });

  const parentState = await (await qPublish.getJob(tree.job.id)).getState();
  const c1Ok = parentState === 'completed'
    &amp;&amp; publishResult?.okChildren === 2
    &amp;&amp; publishResult?.ignoredFails === 1
    &amp;&amp; certResult.certsIssued === 3
    &amp;&amp; certResult.dynamicTwoPhase === true;

  // =========================================================================
  // FIX 2 (Lesson 5.2) — Global Limiter + Dynamic 429 Retry-After + Daily Quota
  // =========================================================================
  const DAILY_QUOTA = 5;
  const qMail = new Queue('hd-mail', { connection: producerConn, prefix: PREFIX });
  queues.push(qMail);
  await qMail.setGlobalRateLimit(4, 350);

  const mailProcessor = async (job, token) =&gt; {
    const { idemKey, to } = job.data;
    // 1. Idempotency check: skip immediately if already settled as SENT
    const existing = db.prepare('SELECT status FROM email_ledger WHERE idem_key = ?').get(idemKey);
    if (existing?.status === 'SENT') return { skipped: 'ALREADY_SENT' };

    // 2. Reserve daily quota slot synchronously in SQLite before network call (prevents concurrency race)
    const usedSlots = db.prepare("SELECT COUNT(*) AS c FROM email_ledger WHERE status IN ('SENT', 'RESERVING')").get().c;
    if (usedSlots &gt;= DAILY_QUOTA) {
      await job.moveToDelayed(Date.now() + 5000, token);
      throw new DelayedError();
    }
    db.prepare("INSERT OR REPLACE INTO email_ledger VALUES (?, ?, 'RESERVING')").run(idemKey, to);

    const res = await fetch(api.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to }),
    });

    if (res.status === 429) {
      db.prepare("DELETE FROM email_ledger WHERE idem_key = ? AND status = 'RESERVING'").run(idemKey);
      if (job.attemptsStarted &gt;= 6) throw new UnrecoverableError('RATE_LIMIT_LOOP_GUARD');
      const waitMs = parseRetryAfterMs(res.headers.get('retry-after'), 400);
      await qMail.rateLimit(waitMs);
      throw Worker.RateLimitError();
    }
    if (res.status === 400 || res.status === 422) {
      db.prepare("DELETE FROM email_ledger WHERE idem_key = ? AND status = 'RESERVING'").run(idemKey);
      throw new UnrecoverableError(&#96;PERMANENT_HTTP_&#36;{res.status}&#96;);
    }
    if (!res.ok) {
      db.prepare("DELETE FROM email_ledger WHERE idem_key = ? AND status = 'RESERVING'").run(idemKey);
      throw new Error(&#96;TRANSIENT_HTTP_&#36;{res.status}&#96;);
    }

    db.prepare("UPDATE email_ledger SET status = 'SENT' WHERE idem_key = ?").run(idemKey);
    return { sent: true };
  };

  const wMailA = new Worker('hd-mail', mailProcessor, { connection: workerConn, prefix: PREFIX, concurrency: 4 });
  const wMailB = new Worker('hd-mail', mailProcessor, { connection: workerConn, prefix: PREFIX, concurrency: 4 });
  workers.push(wMailA, wMailB);
  await Promise.all([wMailA.waitUntilReady(), wMailB.waitUntilReady()]);

  const mailJobs = [
    { idemKey: 'm1', to: 'team1@fpt.edu.vn' },
    { idemKey: 'm2', to: 'bad-email' },
    { idemKey: 'm3', to: 'team3@fpt.edu.vn' },
    { idemKey: 'm4', to: 'team4@fpt.edu.vn' },
    { idemKey: 'm5', to: 'team5@fpt.edu.vn' },
    { idemKey: 'm6', to: 'team6@fpt.edu.vn' },
    { idemKey: 'm7', to: 'team7@fpt.edu.vn' },
    { idemKey: 'm8', to: 'team8@fpt.edu.vn' },
  ];
  await qMail.addBulk(mailJobs.map((d) =&gt; ({
    name: 'send-result',
    data: d,
    opts: { jobId: &#96;mail-&#36;{d.idemKey}&#96;, attempts: 2, backoff: { type: 'fixed', delay: 40 } },
  })));
  await waitUntil(async () =&gt; {
    const c = await qMail.getJobCounts('completed', 'failed', 'delayed');
    return c.completed + c.failed + c.delayed === mailJobs.length;
  }, 4500);

  const mailCounts = await qMail.getJobCounts('completed', 'failed', 'delayed');
  const ledgerCount = db.prepare("SELECT COUNT(*) AS c FROM email_ledger WHERE status = 'SENT'").get().c;
  const c2Ok = mailCounts.completed === DAILY_QUOTA
    &amp;&amp; mailCounts.failed === 1
    &amp;&amp; mailCounts.delayed === 2
    &amp;&amp; api.stats.http200 === DAILY_QUOTA
    &amp;&amp; api.stats.http400 === 1
    &amp;&amp; api.stats.http429 &lt;= 2
    &amp;&amp; ledgerCount === DAILY_QUOTA;

  // =========================================================================
  // FIX 3 (Lesson 5.3) — Bulkhead lanes + Admission Control + Dynamic Priority + Aging
  // =========================================================================
  const qInteractive = new Queue('hd-interactive', { connection: producerConn, prefix: PREFIX });
  const qBulk = new Queue('hd-bulk', { connection: producerConn, prefix: PREFIX });
  const qStd = new Queue('hd-standard', { connection: producerConn, prefix: PREFIX });
  const qAge = new Queue('hd-aging', { connection: producerConn, prefix: PREFIX });
  queues.push(qInteractive, qBulk, qStd, qAge);
  const redis = await qStd.client;

  const otpWaits = [];
  const wInteractive = new Worker('hd-interactive', async (job) =&gt; {
    otpWaits.push(Date.now() - job.data.enqueuedAt);
    await sleep(5);
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });
  const wBulk = new Worker('hd-bulk', async () =&gt; {
    await sleep(35);
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });

  const stdOrder = [];
  const wStd = new Worker('hd-standard', async (job) =&gt; {
    try {
      await sleep(18);
      stdOrder.push({ id: job.id, tenant: job.data.tenant, name: job.name });
      return { ok: true };
    } finally {
      await redis.eval(SAFE_DECR_LUA, 1, &#96;&#36;{PREFIX}:tenant:pending:&#36;{job.data.tenant}&#96;);
    }
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });
  workers.push(wInteractive, wBulk, wStd);
  await Promise.all([wInteractive.waitUntilReady(), wBulk.waitUntilReady(), wStd.waitUntilReady()]);

  // 3A: 16 bulk jobs go to hd-bulk, 3 OTPs go to dedicated hd-interactive (same total concurrency = 2)
  await qBulk.addBulk(Array.from({ length: 16 }, (_, i) =&gt; ({ name: 'bulk-export', data: { tenant: 'clb-mega', i } })));
  await sleep(15);
  for (const student of ['sv-an', 'sv-binh', 'sv-chi']) {
    await qInteractive.add('otp', { student, enqueuedAt: Date.now() });
  }

  // 3B: Admission Control (cap 6/tenant) + Dynamic Priority Penalty (always &gt;= 1, never 0)
  const MAX_PENDING_PER_TENANT = 6;
  let rejectedExcess = 0;
  async function enqueueFair(tenant, i) {
    const key = &#96;&#36;{PREFIX}:tenant:pending:&#36;{tenant}&#96;;
    const pending = await redis.incr(key);
    if (pending &gt; MAX_PENDING_PER_TENANT) {
      await redis.eval(SAFE_DECR_LUA, 1, key);
      rejectedExcess++;
      return { accepted: false };
    }
    await qStd.add('work', { tenant, i }, { priority: Math.max(1, pending) });
    return { accepted: true, priority: pending };
  }

  await wStd.pause();
  for (let i = 1; i &lt;= 9; i++) await enqueueFair('team-mega', i);
  for (let i = 1; i &lt;= 3; i++) await enqueueFair('team-small', i);
  for (let i = 1; i &lt;= 3; i++) await enqueueFair('team-nano', i);
  wStd.resume();

  // 3C: Paginated Priority Aging Sweep promoting old-audit-1 from 10 -&gt; 1
  const agingOrder = [];
  await qAge.add('old-audit', { label: 'old-audit-1' }, { jobId: 'old-audit-1', priority: 10 });
  await sleep(90);
  await qAge.addBulk([1, 2, 3].map((i) =&gt; ({ name: 'mid-job', data: { label: &#96;mid-&#36;{i}&#96; }, opts: { priority: 5 } })));

  const PAGE = 50;
  for (let start = 0; ; start += PAGE) {
    const batch = await qAge.getPrioritized(start, start + PAGE - 1);
    if (!batch.length) break;
    for (const j of batch) {
      if (Date.now() - j.timestamp &gt;= 80 &amp;&amp; j.priority &gt; 1) {
        await j.changePriority({ priority: 1 });
      }
    }
    if (batch.length &lt; PAGE) break;
  }

  const wAge = new Worker('hd-aging', async (job) =&gt; {
    agingOrder.push(job.data.label);
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });
  workers.push(wAge);
  await wAge.waitUntilReady();

  await waitUntil(() =&gt; otpWaits.length === 3 &amp;&amp; stdOrder.length === 12 &amp;&amp; agingOrder.length === 4, 3000);
  const otpMaxWaitMs = otpWaits.length ? Math.max(...otpWaits) : 9999;
  const distinctTenantsInFirst6 = new Set(stdOrder.slice(0, 6).map((x) =&gt; x.tenant)).size;
  const agedBeforeMid = agingOrder[0] === 'old-audit-1';
  const c3Ok = otpMaxWaitMs &lt; 80 &amp;&amp; rejectedExcess === 3 &amp;&amp; distinctTenantsInFirst6 === 3 &amp;&amp; agedBeforeMid;

  // =========================================================================
  // FIX 4 (Lesson 5.4A) — Keyset Fan-Out with Checkpoint + deterministic addBulk + Partial Failure Ledger
  // =========================================================================
  const qChunk = new Queue('hd-camp-chunks', { connection: producerConn, prefix: PREFIX });
  queues.push(qChunk);

  async function keysetDispatch(campaignId, crashAfterPage) {
    let cp = db.prepare('SELECT last_enqueued_id, last_chunk_no FROM dispatch_checkpoints WHERE campaign_id = ?').get(campaignId)
      ?? { last_enqueued_id: 0, last_chunk_no: 0 };
    let pagesThisRun = 0;
    for (;;) {
      const rows = db.prepare('SELECT id FROM participants WHERE id &gt; ? ORDER BY id ASC LIMIT 50').all(cp.last_enqueued_id);
      if (!rows.length) break;
      const bulkJobs = [];
      let chunkNo = cp.last_chunk_no;
      for (let i = 0; i &lt; rows.length; i += 25) {
        chunkNo++;
        const userIds = rows.slice(i, i + 25).map((x) =&gt; x.id);
        bulkJobs.push({
          name: 'send-chunk',
          data: { campaignId, chunkNo, userIds },
          opts: {
            jobId: &#96;camp-&#36;{campaignId}-chunk-&#36;{chunkNo}&#96;,
            attempts: 3,
            backoff: { type: 'fixed', delay: 40 },
          },
        });
      }
      await qChunk.addBulk(bulkJobs);
      const lastId = rows[rows.length - 1].id;
      db.prepare('INSERT INTO dispatch_checkpoints VALUES (?, ?, ?) ON CONFLICT(campaign_id) DO UPDATE SET last_enqueued_id = excluded.last_enqueued_id, last_chunk_no = excluded.last_chunk_no')
        .run(campaignId, lastId, chunkNo);
      cp = { last_enqueued_id: lastId, last_chunk_no: chunkNo };
      pagesThisRun++;
      if (crashAfterPage &amp;&amp; pagesThisRun === crashAfterPage) throw new Error('DISPATCHER_CRASH');
    }
  }
  try { await keysetDispatch('HACK26', 2); } catch {}
  await keysetDispatch('HACK26', 0);
  const enqueuedChunks = await qChunk.getWaitingCount();

  const sentCountByUser = new Map();
  let totalSenderCalls = 0;
  const transientOnce = new Set([28, 29, 30]); // 3 transient 503 users in chunk #2
  const permanentBad = new Set([26, 27]);      // 2 permanent 400 users in chunk #2

  const wChunk = new Worker('hd-camp-chunks', async (job) =&gt; {
    const { campaignId, userIds } = job.data;
    const retryLater = [];
    for (const uid of userIds) {
      const settled = db.prepare('SELECT status FROM campaign_deliveries WHERE campaign_id = ? AND user_id = ?').get(campaignId, uid);
      if (settled) continue;

      totalSenderCalls++;
      if (permanentBad.has(uid)) {
        db.prepare("INSERT OR IGNORE INTO campaign_deliveries VALUES (?, ?, 'PERMANENT_FAIL')").run(campaignId, uid);
        continue;
      }
      if (transientOnce.has(uid)) {
        transientOnce.delete(uid);
        retryLater.push(uid);
        continue;
      }
      const ins = db.prepare("INSERT OR IGNORE INTO campaign_deliveries VALUES (?, ?, 'SENT')").run(campaignId, uid);
      if (ins.changes === 1) sentCountByUser.set(uid, (sentCountByUser.get(uid) ?? 0) + 1);
    }
    if (retryLater.length &gt; 0) {
      throw new Error(&#96;TRANSIENT_503_COUNT_&#36;{retryLater.length}&#96;);
    }
    return { settled: userIds.length };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 3 });
  workers.push(wChunk);
  await wChunk.waitUntilReady();
  await waitUntil(async () =&gt; (await qChunk.getCompletedCount()) === 10, 3000);

  let dupSends = 0;
  for (const c of sentCountByUser.values()) if (c &gt; 1) dupSends += c - 1;
  const sentLedger = db.prepare("SELECT COUNT(*) AS c FROM campaign_deliveries WHERE status = 'SENT'").get().c;
  const permFailLedger = db.prepare("SELECT COUNT(*) AS c FROM campaign_deliveries WHERE status = 'PERMANENT_FAIL'").get().c;
  const c4Ok = enqueuedChunks === 10 &amp;&amp; sentLedger === 248 &amp;&amp; permFailLedger === 2 &amp;&amp; dupSends === 0 &amp;&amp; totalSenderCalls === 253;

  // =========================================================================
  // FIX 5 (Lesson 5.4B + 5.1) — Throttled updateProgress() + FlowProducer ignoreDependencyOnFailure
  // =========================================================================
  const qProg = new Queue('hd-progress', { connection: producerConn, prefix: PREFIX });
  const qCampSum = new Queue('hd-camp-summary', { connection: producerConn, prefix: PREFIX });
  const qCampRun = new Queue('hd-camp-run', { connection: producerConn, prefix: PREFIX });
  queues.push(qProg, qCampSum, qCampRun);

  const wProg = new Worker('hd-progress', async (job) =&gt; {
    for (let i = 1; i &lt;= 100; i++) {
      if (i % 20 === 0 || i === 100) {
        await job.updateProgress({ done: i, total: 100, pct: i });
      }
    }
    return { done: 100 };
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wProg);
  await wProg.waitUntilReady();

  const progJob = await qProg.add('heavy-100', {}, { jobId: 'prog-100' });
  await waitUntil(async () =&gt; (await (await qProg.getJob(progJob.id)).getState()) === 'completed');
  const eventsLen = await redis.xlen(&#96;&#36;{PREFIX}:hd-progress:events&#96;);
  const finalProg = (await qProg.getJob(progJob.id)).progress;
  const finalPct = typeof finalProg === 'object' ? finalProg.pct : 0;

  const campHashKey = &#96;&#36;{PREFIX}:campaign:HACK26-SUM&#96;;
  await redis.hset(campHashKey, 'status', 'RUNNING', 'sent', '0', 'failedChunks', '0', 'chunksTotal', '5');

  const wCampRun = new Worker('hd-camp-run', async (job) =&gt; {
    if (job.data.chunkNo === 4) throw new UnrecoverableError('CHUNK_4_CORRUPT');
    const ins = db.prepare('INSERT OR IGNORE INTO summary_deliveries VALUES (?, ?)').run('HACK26-SUM', job.data.chunkNo);
    if (ins.changes === 1) await redis.hincrby(campHashKey, 'sent', 20);
    return { sent: 20 };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 3 });

  const wCampSum = new Worker('hd-camp-summary', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    const ignored = await job.getIgnoredChildrenFailures();
    const failedChunks = Object.keys(ignored).length;
    const finalStatus = failedChunks &gt; 0 ? 'COMPLETED_WITH_ERRORS' : 'COMPLETED';
    await redis.hset(
      campHashKey,
      'status', finalStatus,
      'chunksDone', String(Object.keys(vals).length),
      'failedChunks', String(failedChunks),
    );
    return { finalStatus, okChunks: Object.keys(vals).length, failedChunks };
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wCampRun, wCampSum);
  await Promise.all([wCampRun.waitUntilReady(), wCampSum.waitUntilReady()]);

  const sumTree = await flowProd.add({
    name: 'campaign-summary',
    queueName: 'hd-camp-summary',
    data: { campaignId: 'HACK26-SUM' },
    children: [1, 2, 3, 4, 5].map((chunkNo) =&gt; ({
      name: &#96;chunk-&#36;{chunkNo}&#96;,
      queueName: 'hd-camp-run',
      data: { chunkNo },
      opts: { attempts: 1, ignoreDependencyOnFailure: true },
    })),
  });
  await waitUntil(async () =&gt; (await (await qCampSum.getJob(sumTree.job.id)).getState()) === 'completed');

  const summaryState = await (await qCampSum.getJob(sumTree.job.id)).getState();
  const campHash = await redis.hgetall(campHashKey);
  const c5Ok = eventsLen &lt;= 15
    &amp;&amp; finalPct === 100
    &amp;&amp; summaryState === 'completed'
    &amp;&amp; campHash.status === 'COMPLETED_WITH_ERRORS'
    &amp;&amp; Number(campHash.sent) === 80
    &amp;&amp; Number(campHash.failedChunks) === 1;

  // =========================================================================
  // AUTOMATED 5-CHECK GRADER (IDENTICAL TO STARTER)
  // =========================================================================
  const checks = [
    ['Check 1 (5.1 Flow &amp; Dynamic)', c1Ok, &#96;parentState=&#36;{parentState} ok=&#36;{publishResult?.okChildren ?? 0} ignored=&#36;{publishResult?.ignoredFails ?? 0} certs=&#36;{certResult.certsIssued} twoPhase=&#36;{certResult.dynamicTwoPhase}&#96;],
    ['Check 2 (5.2 Limiter &amp; 429)', c2Ok, &#96;completed=&#36;{mailCounts.completed} failed=&#36;{mailCounts.failed} delayed=&#36;{mailCounts.delayed} http200=&#36;{api.stats.http200} http400=&#36;{api.stats.http400} http429=&#36;{api.stats.http429} ledger=&#36;{ledgerCount}&#96;],
    ['Check 3 (5.3 Bulkhead &amp; Fair)', c3Ok, &#96;otpMaxWaitMs=&#36;{otpMaxWaitMs}ms rejected=&#36;{rejectedExcess} distinctFirst6=&#36;{distinctTenantsInFirst6} agedFirst=&#36;{agedBeforeMid}&#96;],
    ['Check 4 (5.4 Keyset &amp; Ledger)', c4Ok, &#96;chunks=&#36;{enqueuedChunks} sentLedger=&#36;{sentLedger} permFail=&#36;{permFailLedger} dupSends=&#36;{dupSends} apiCalls=&#36;{totalSenderCalls}&#96;],
    ['Check 5 (5.4 Progress &amp; Sum)', c5Ok, &#96;eventsLen=&#36;{eventsLen} finalPct=&#36;{finalPct} summaryState=&#36;{summaryState} status=&#36;{campHash.status} sent=&#36;{campHash.sent} failedChunks=&#36;{campHash.failedChunks}&#96;],
  ];
  let pass = 0;
  for (const [name, ok, detail] of checks) {
    if (ok) pass++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{name} -&gt; &#36;{detail}&#96;);
  }
  console.log(&#96;TỔNG KẾT: &#36;{pass}/&#36;{checks.length} PASS&#96;);
} finally {
  for (const w of workers) await w.close();
  if (flowProd) await flowProd.close();
  for (const q of queues) await q.close();
  await api.close();
  await r.tat();
  db.close();
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — single run):</p>
<div class="out">[PASS] Check 1 (5.1 Flow &amp; Dynamic) -&gt; parentState=completed ok=2 ignored=1 certs=3 twoPhase=true
[PASS] Check 2 (5.2 Limiter &amp; 429) -&gt; completed=5 failed=1 delayed=2 http200=5 http400=1 http429=1 ledger=5
[PASS] Check 3 (5.3 Bulkhead &amp; Fair) -&gt; otpMaxWaitMs=21ms rejected=3 distinctFirst6=3 agedFirst=true
[PASS] Check 4 (5.4 Keyset &amp; Ledger) -&gt; chunks=10 sentLedger=248 permFail=2 dupSends=0 apiCalls=253
[PASS] Check 5 (5.4 Progress &amp; Sum) -&gt; eventsLen=10 finalPct=100 summaryState=completed status=COMPLETED_WITH_ERRORS sent=80 failedChunks=1
TỔNG KẾT: 5/5 PASS</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Traffic Isolation</span><span class="lz-v">Bulkhead queues (<code>interactive</code> vs <code>standard</code> vs <code>bulk</code>) + per-tenant Admission Control (<code>INCR</code> + <code>SAFE_DECR_LUA</code>) + dynamic priority (<code>&gt;= 1</code>) + Priority Aging.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Outbound Throttle</span><span class="lz-v"><code>setGlobalRateLimit</code> in Redis <code>HASH :meta</code> + RFC 9110 <code>Retry-After</code> dynamic <code>queue.rateLimit()</code> + <code>Worker.RateLimitError()</code> + SQLite daily-quota reservation &amp; <code>moveToDelayed()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Resilient Fan-Out</span><span class="lz-v">Keyset pagination (<code>WHERE id &gt; ?</code>) + crash checkpoint + deterministic <code>addBulk()</code> + per-recipient SQLite ledger separating <code>400</code> permanent errors from <code>503</code> retries.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Orchestration &amp; Visibility</span><span class="lz-v"><code>FlowProducer</code> + <code>ignoreDependencyOnFailure</code> + <code>moveToWaitingChildren(token)</code> + throttled <code>updateProgress()</code> + idempotent Redis <code>HASH</code> campaign aggregation.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Single-process SQLite vs multi-process Postgres for daily quota reservation.</strong> In <code>02-loi-giai-chuan.mjs</code>, synchronous <code>node:sqlite</code> runs on one Node event loop so checking <code>COUNT(*)</code> and inserting <code>'RESERVING'</code> has no race window between concurrent coroutines inside one process. On production with multiple Node worker containers sharing PostgreSQL, you must wrap the check-and-reserve inside a database transaction (e.g., locking a daily counter row with <code>SELECT ... FOR UPDATE</code>) or use an atomic Redis Lua script so two containers cannot claim the same final quota slot simultaneously.</p></div>

<h3>🚀 Stretch challenges (for going further)</h3>
<ol>
  <li><strong>Break the <code>setGlobalRateLimit</code> prerequisite on purpose:</strong> In a copy of <code>02-loi-giai-chuan.mjs</code>, comment out <code>await qMail.setGlobalRateLimit(4, 350)</code> while keeping <code>qMail.rateLimit(waitMs)</code> and <code>Worker.RateLimitError()</code>. Watch <code>wMailB</code> blow right past the cooldown and trigger extra <code>HTTP 429</code> calls — confirming why BullMQ's <code>getRateLimitTTL.lua</code> requires a configured limiter.</li>
  <li><strong>Trigger the <code>priority: 0</code> shortcut bug:</strong> In Fix 3B, change <code>priority: Math.max(1, pending)</code> to <code>priority: pending - 1</code> so each tenant's first job receives <code>priority: 0</code>, then inspect <code>await qStd.getCountsPerPriority([0, 1, 2, 3])</code>. See how <code>priority: 0</code> jobs land in <code>:wait</code> instead of <code>:prioritized</code> and bypass <code>priority: 1</code> jobs completely.</li>
  <li><strong>Swap <code>ignoreDependencyOnFailure</code> for <code>continueParentOnFailure</code> on a campaign flow:</strong> In Fix 5B, make chunks 1–3 sleep <code>120ms</code> while chunk 4 fails immediately with <code>continueParentOnFailure: true</code> and observe what happens when the parent tries to finish while sibling chunks are still <code>active</code> (revisit Lesson 5.1 Demo 2 Scenario E2 to compare!).</li>
</ol>

<h3>🛠 Course project · Milestone 5 — Multi-step flows, rate limits, fair lanes &amp; batched campaigns</h3>
<p>Now apply all four pillars of Chapter 5 to the capstone project you chose in <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Lesson 0.8</a>, building directly on top of your <a href="/courses/background-jobs/learn?lessonSlug=job-4-5-lab">Milestone 4</a> repository (tag <code>milestone-4</code>). Find your topic below; self-chosen topics follow the same four mandatory requirements.</p>

<table>
  <thead><tr><th>Capstone project topic</th><th>What you add in Milestone 5</th></tr></thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Recommended)</strong></td><td>Add a <code>FlowProducer</code> booking-confirmation flow (verify lab evidence image + optional SMS voucher with <code>ignoreDependencyOnFailure</code>); apply <code>setGlobalRateLimit</code> + dynamic <code>429</code> handling on outbound email; separate <code>interactive</code> (OTP/booking confirm) from <code>campaign-chunks</code> with per-faculty admission control; build a Keyset + Partial Failure Ledger + throttled progress broadcaster for lab maintenance announcements.</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td>Orchestrate lab-result delivery as a parent–child flow (PDF generation + optional SMS alert); protect SMS/email provider quotas with <code>setGlobalRateLimit</code> + <code>Retry-After</code> + daily quota defer; isolate urgent appointment OTPs from clinic-wide health bulletins; batch flu-shot notices with Keyset Fan-Out, per-patient ledger, and throttled progress.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td>Run order fulfillment prep via <code>FlowProducer</code> (invoice PDF + warehouse label + optional loyalty points sync); rate-limit carrier/email webhook APIs with <code>429</code> pause; separate checkout confirmation lane from seller bulk CSV exports using per-shop admission caps + dynamic fair priority; batch flash-sale notifications with resumable chunks.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td>Build certificate issuance with dynamic children (<code>moveToWaitingChildren</code>) when an instructor publishes grades; enforce email provider rate limits + daily quota deferral; separate enrollment OTPs from instructor bulk exports; broadcast cohort announcements with Keyset Fan-Out, partial-failure ledger, and campaign Redis <code>HASH</code> progress.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td>Coordinate post-deploy checks as a parent–child flow (smoke test + bundle check + optional Slack digest with <code>ignoreDependencyOnFailure</code>); rate-limit Slack/GitHub API webhooks with <code>429 Retry-After</code>; isolate critical outage alerts from weekly digest batches; batch release notes across teams with checkpointed Keyset Fan-Out and throttled progress.</td></tr>
    <tr><td><strong>6. Self-chosen topic</strong></td><td>Map all four Chapter 5 pillars (multi-queue flow with failure policy, outbound rate limit + <code>429</code>, bulkhead + tenant fairness, Keyset batching + partial-failure ledger + throttled progress) into your domain and document design choices in <code>docs/flows-rate-limits-batching.md</code>.</td></tr>
  </tbody>
</table>

<h4>Four mandatory requirements for Milestone 5</h4>
<ol>
  <li><strong>Multi-step flow with explicit child failure policy (<code>src/flows/</code>):</strong> Implement at least one <code>FlowProducer</code> workflow across multiple queues sharing one <code>prefix</code>, using <code>ignoreDependencyOnFailure: true</code> (or documented policy) plus <code>getChildrenValues()</code> / <code>getIgnoredChildrenFailures()</code> so no parent can hang indefinitely in <code>waiting-children</code>.</li>
  <li><strong>Outbound rate limit &amp; dynamic <code>429</code> handler (<code>src/workers/mail.worker.ts</code>):</strong> Configure <code>setGlobalRateLimit(max, duration)</code> for third-party APIs, parse RFC 9110 <code>Retry-After</code> into <code>queue.rateLimit(waitMs)</code> + <code>Worker.RateLimitError()</code> (with an <code>attemptsStarted</code> guard), classify <code>400/422</code> as <code>UnrecoverableError</code>, and defer daily-quota overflow with <code>moveToDelayed()</code> + <code>DelayedError</code>.</li>
  <li><strong>Bulkhead lanes &amp; multi-tenant fairness (<code>src/queues/router.ts</code>):</strong> Split urgent interactive jobs from heavy bulk/campaign lanes, add server-side per-tenant Admission Control (<code>INCR</code> + Lua <code>SAFE_DECR_LUA</code>) and dynamic priority (<code>&gt;= 1</code>) for shared lanes, and add a paginated Priority Aging sweep if you use multiple priority tiers.</li>
  <li><strong>Keyset Fan-Out, Partial Failure Ledger &amp; Throttled Progress (<code>src/workers/campaign.worker.ts</code>):</strong> Dispatch campaigns with Keyset pagination + crash checkpoint + deterministic chunk <code>jobId</code> via <code>addBulk()</code>, track per-recipient settlement in SQL so retries cause zero duplicate sends, throttle <code>updateProgress()</code>, aggregate campaign status in a Redis <code>HASH</code>, and ship <code>docs/flows-rate-limits-batching.md</code> + <code>scripts/verify-milestone-5.mjs</code>.</li>
</ol>

<h4>Minimal working example — sample topic “CourtSlot Notify” (Milestone 4 → Milestone 5)</h4>
<p class="note-ct">Continuing directly from Milestone 4 of the badminton court booking sample (<code>chay/job-4-5-lab/03-moc-du-an-4-mau.mjs</code>), below is the runnable Milestone 5 upgrade (<code>chay/job-5-5-lab/03-moc-du-an-5-mau.mjs</code>) on Redis port <code>18644</code> and mock provider port <code>18645</code>. It wires together a booking-receipt flow, rate-limited interactive confirmations with <code>429</code> recovery, club admission control, and a 100-member tournament broadcast split into 4 resumable chunks.</p>

<pre><code class="language-javascript">// chay/job-5-5-lab/03-moc-du-an-5-mau.mjs
// MINIMAL RUNNABLE EXAMPLE for Milestone 5 — Sample topic: "CourtSlot Notify" (Badminton court booking).
// Continues directly from Milestone 4 (chay/job-4-5-lab/03-moc-du-an-4-mau.mjs) with all 4 Chapter 5 pillars:
//   - Multi-queue FlowProducer for booking CS-901 (verify-receipt + optional-promo-sms with ignoreDependencyOnFailure)
//   - Global Rate Limit (setGlobalRateLimit) + dynamic HTTP 429 Retry-After on court-interactive
//   - Bulkhead separating court-interactive from court-campaign-chunks + per-club Admission Control
//   - Keyset Fan-Out for 100 members (4 chunks x 25) + partial-failure ledger + throttled updateProgress() + Redis HASH summary

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { FlowProducer, Queue, UnrecoverableError, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18644;
const HTTP_PORT = 18645;
const PREFIX = 'courtslot-dev';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 16 giây — ép thoát');
  process.exit(1);
}, 16000);
guard.unref();

async function waitUntil(fn, timeoutMs = 4500) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    if (await fn()) return;
    await sleep(30);
  }
}

function parseRetryAfterMs(headerVal, fallbackMs = 400) {
  const s = String(headerVal ?? '').trim();
  if (/^&#92;d+$/.test(s)) return Math.min(Math.max(Number(s) * 1000, 100), 60_000);
  const ts = Date.parse(s);
  return Number.isNaN(ts) ? fallbackMs : Math.min(Math.max(ts - Date.now(), 100), 60_000);
}

const SAFE_DECR_LUA = &#96;
  local v = redis.call('DECR', KEYS[1])
  if v &lt;= 0 then redis.call('DEL', KEYS[1]); return 0 end
  return v
&#96;;

function startMockProvider(port) {
  const stats = { ok: 0, limited429: 0, forcedDone: false };
  const server = http.createServer((req, res) =&gt; {
    let body = '';
    req.on('data', (c) =&gt; (body += c));
    req.on('end', () =&gt; {
      if (!stats.forcedDone &amp;&amp; stats.ok === 2) {
        stats.forcedDone = true;
        stats.limited429++;
        res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '1' });
        return res.end(JSON.stringify({ error: 'RATE_LIMITED' }));
      }
      stats.ok++;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ sent: true, id: stats.ok }));
    });
  });
  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        url: &#96;http://127.0.0.1:&#36;{port}/mail&#96;,
        stats,
        close: () =&gt; new Promise((r) =&gt; server.close(() =&gt; r())),
      });
    });
  });
}

const db = new DatabaseSync(':memory:');
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const provider = await startMockProvider(HTTP_PORT);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
let flowProd;

try {
  db.exec(&#96;
    CREATE TABLE club_members (id INTEGER PRIMARY KEY, email TEXT NOT NULL);
    CREATE TABLE tournament_deliveries (campaign_id TEXT NOT NULL, member_id INTEGER NOT NULL, status TEXT NOT NULL, PRIMARY KEY (campaign_id, member_id));
  &#96;);
  const insMember = db.prepare('INSERT INTO club_members VALUES (?, ?)');
  db.exec('BEGIN');
  for (let i = 1; i &lt;= 100; i++) insMember.run(i, &#96;player&#36;{i}@courtslot.test&#96;);
  db.exec('COMMIT');

  // 1. Multi-queue FlowProducer for booking CS-901
  const qFlowDone = new Queue('court-flow-done', { connection: producerConn, prefix: PREFIX });
  const qMedia = new Queue('court-media', { connection: producerConn, prefix: PREFIX });
  const qPromo = new Queue('court-promo', { connection: producerConn, prefix: PREFIX });
  // 2. Bulkhead lanes + Global Rate Limit on interactive lane
  const qInteractive = new Queue('court-interactive', { connection: producerConn, prefix: PREFIX });
  const qClubFair = new Queue('court-club-jobs', { connection: producerConn, prefix: PREFIX });
  // 3. Tournament broadcast (4 chunks x 25) + summary parent
  const qCampChunks = new Queue('court-campaign-chunks', { connection: producerConn, prefix: PREFIX });
  const qCampSummary = new Queue('court-campaign-summary', { connection: producerConn, prefix: PREFIX });
  queues.push(qFlowDone, qMedia, qPromo, qInteractive, qClubFair, qCampChunks, qCampSummary);

  await qInteractive.setGlobalRateLimit(4, 300);
  flowProd = new FlowProducer({ connection: producerConn, prefix: PREFIX });
  const redis = await qInteractive.client;

  let flowSummary = null;
  const wMedia = new Worker('court-media', async () =&gt; ({ receiptOk: true, url: 'r2://cs-901-receipt.webp' }), { connection: workerConn, prefix: PREFIX });
  const wPromo = new Worker('court-promo', async () =&gt; { throw new UnrecoverableError('SMS_PROMO_DOWN'); }, { connection: workerConn, prefix: PREFIX });
  const wFlowDone = new Worker('court-flow-done', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    const ignored = await job.getIgnoredChildrenFailures();
    flowSummary = { okChildren: Object.keys(vals).length, ignoredFails: Object.keys(ignored).length };
    return flowSummary;
  }, { connection: workerConn, prefix: PREFIX });

  const urgentWaits = [];
  const wInteractive = new Worker('court-interactive', async (job) =&gt; {
    if (job.attemptsStarted === 1) urgentWaits.push(Date.now() - job.data.enqueuedAt);
    const res = await fetch(provider.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: job.data.to }),
    });
    if (res.status === 429) {
      await qInteractive.rateLimit(parseRetryAfterMs(res.headers.get('retry-after')));
      throw Worker.RateLimitError();
    }
    return { sent: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 2 });

  // 100-member tournament broadcast: chunk #2 has 1 permanent 400 (#30) + 2 transient 503 (#31, #32)
  const campKey = &#96;&#36;{PREFIX}:campaign:TOUR26&#96;;
  await redis.hset(campKey, 'status', 'RUNNING', 'sent', '0', 'permFail', '0', 'chunksDone', '0', 'chunksTotal', '4');
  const transient503 = new Set([31, 32]);
  const sentTracker = new Map();

  const wCampChunks = new Worker('court-campaign-chunks', async (job) =&gt; {
    const { campaignId, memberIds } = job.data;
    const retryIds = [];
    let processed = 0;
    for (const mid of memberIds) {
      processed++;
      const exists = db.prepare('SELECT status FROM tournament_deliveries WHERE campaign_id = ? AND member_id = ?').get(campaignId, mid);
      if (!exists) {
        await sleep(3); // simulate background batch latency while interactive lane stays fast
        if (mid === 30) {
          const ins = db.prepare("INSERT OR IGNORE INTO tournament_deliveries VALUES (?, ?, 'PERMANENT_FAIL')").run(campaignId, mid);
          if (ins.changes === 1) await redis.hincrby(campKey, 'permFail', 1);
        } else if (transient503.has(mid)) {
          transient503.delete(mid);
          retryIds.push(mid);
        } else {
          const ins = db.prepare("INSERT OR IGNORE INTO tournament_deliveries VALUES (?, ?, 'SENT')").run(campaignId, mid);
          if (ins.changes === 1) {
            await redis.hincrby(campKey, 'sent', 1);
            sentTracker.set(mid, (sentTracker.get(mid) ?? 0) + 1);
          }
        }
      }
      if (processed === 13 || processed === memberIds.length) {
        await job.updateProgress({ done: processed, total: memberIds.length, pct: Math.round((processed / memberIds.length) * 100) });
      }
    }
    if (retryIds.length &gt; 0) throw new Error(&#96;TRANSIENT_503_&#36;{retryIds.length}&#96;);
    await redis.hincrby(campKey, 'chunksDone', 1);
    return { settled: memberIds.length };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 2 });

  const wCampSummary = new Worker('court-campaign-summary', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    await redis.hset(campKey, 'status', 'COMPLETED', 'summaryChunks', String(Object.keys(vals).length));
    return { chunks: Object.keys(vals).length };
  }, { connection: workerConn, prefix: PREFIX });

  workers.push(wMedia, wPromo, wFlowDone, wInteractive, wCampChunks, wCampSummary);
  await Promise.all(workers.map((w) =&gt; w.waitUntilReady()));

  // Run 1: Booking CS-901 multi-step flow
  const bookingFlow = await flowProd.add({
    name: 'finalize-booking-notify',
    queueName: 'court-flow-done',
    data: { bookingId: 'CS-901' },
    children: [
      { name: 'verify-receipt', queueName: 'court-media', data: { bookingId: 'CS-901' } },
      { name: 'optional-promo-sms', queueName: 'court-promo', data: { bookingId: 'CS-901' }, opts: { attempts: 1, ignoreDependencyOnFailure: true } },
    ],
  });

  // Run 2: Keyset split 100 members into 4 chunks x 25 under tournament-summary parent
  const chunkChildren = [];
  let lastId = 0;
  let chunkNo = 0;
  for (;;) {
    const rows = db.prepare('SELECT id FROM club_members WHERE id &gt; ? ORDER BY id ASC LIMIT 25').all(lastId);
    if (!rows.length) break;
    chunkNo++;
    lastId = rows[rows.length - 1].id;
    chunkChildren.push({
      name: &#96;tour-chunk-&#36;{chunkNo}&#96;,
      queueName: 'court-campaign-chunks',
      data: { campaignId: 'TOUR26', chunkNo, memberIds: rows.map((x) =&gt; x.id) },
      opts: { jobId: &#96;cs-tour26-chunk-&#36;{chunkNo}&#96;, attempts: 3, backoff: { type: 'fixed', delay: 40 }, ignoreDependencyOnFailure: true },
    });
  }
  const campFlow = await flowProd.add({
    name: 'tournament-summary',
    queueName: 'court-campaign-summary',
    data: { campaignId: 'TOUR26' },
    children: chunkChildren,
  });

  // Push 4 urgent booking confirmations while all 4 tournament chunks are actively running
  await sleep(15);
  for (let i = 1; i &lt;= 4; i++) {
    await qInteractive.add('confirm-booking', { to: &#96;vip&#36;{i}@courtslot.test&#96;, enqueuedAt: Date.now() }, { attempts: 2 });
  }

  // Per-club Admission Control check (cap 4 pending jobs per club)
  let clubRejected = 0;
  const clubKey = &#96;&#36;{PREFIX}:club:pending:clb-cau-long-a&#96;;
  for (let i = 1; i &lt;= 6; i++) {
    const n = await redis.incr(clubKey);
    if (n &gt; 4) {
      await redis.eval(SAFE_DECR_LUA, 1, clubKey);
      clubRejected++;
    } else {
      await qClubFair.add('club-export', { i }, { priority: Math.max(1, n) });
    }
  }
  await redis.del(clubKey);

  await waitUntil(async () =&gt; {
    const bState = await (await qFlowDone.getJob(bookingFlow.job.id)).getState();
    const cState = await (await qCampSummary.getJob(campFlow.job.id)).getState();
    const ic = await qInteractive.getJobCounts('completed', 'failed');
    return bState === 'completed' &amp;&amp; cState === 'completed' &amp;&amp; ic.completed === 4;
  }, 4500);

  let dupSends = 0;
  for (const c of sentTracker.values()) if (c &gt; 1) dupSends += c - 1;
  const campHash = await redis.hgetall(campKey);
  const chunkEventsLen = await redis.xlen(&#96;&#36;{PREFIX}:court-campaign-chunks:events&#96;);
  const interCounts = await qInteractive.getJobCounts('completed', 'failed');

  console.log(&#96;[MỐC 5 · FLOW] booking=CS-901 | okChildren=&#36;{flowSummary.okChildren} | ignoredFails=&#36;{flowSummary.ignoredFails}&#96;);
  console.log(&#96;[MỐC 5 · LIMITER &amp; 429] completed=&#36;{interCounts.completed} | failed=&#36;{interCounts.failed} | http200=&#36;{provider.stats.ok} | http429=&#36;{provider.stats.limited429}&#96;);
  console.log(&#96;[MỐC 5 · BULKHEAD &amp; FAIR] urgentFirstPickMaxMs=&#36;{Math.max(...urgentWaits)}ms | clubAdmissionRejected=&#36;{clubRejected}&#96;);
  console.log(&#96;[MỐC 5 · BATCH &amp; TIẾN ĐỘ] status=&#36;{campHash.status} | sent=&#36;{campHash.sent} | permFail=&#36;{campHash.permFail} | dupSends=&#36;{dupSends} | chunks=&#36;{campHash.chunksDone}/&#36;{campHash.chunksTotal} | eventsLen=&#36;{chunkEventsLen}&#96;);
} finally {
  for (const w of workers) await w.close();
  if (flowProd) await flowProd.close();
  for (const q of queues) await q.close();
  await provider.close();
  await r.tat();
  db.close();
  console.log('[MỐC 5 · COURTSLOT] Tắt êm đúng thứ tự Worker -&gt; FlowProducer -&gt; Queue -&gt; HTTP -&gt; Redis -&gt; SQLite.');
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — single run):</p>
<div class="out">[MỐC 5 · FLOW] booking=CS-901 | okChildren=1 | ignoredFails=1
[MỐC 5 · LIMITER &amp; 429] completed=4 | failed=0 | http200=4 | http429=1
[MỐC 5 · BULKHEAD &amp; FAIR] urgentFirstPickMaxMs=10ms | clubAdmissionRejected=2
[MỐC 5 · BATCH &amp; TIẾN ĐỘ] status=COMPLETED | sent=99 | permFail=1 | dupSends=0 | chunks=4/4 | eventsLen=30
[MỐC 5 · COURTSLOT] Tắt êm đúng thứ tự Worker -&gt; FlowProducer -&gt; Queue -&gt; HTTP -&gt; Redis -&gt; SQLite.</div>

<p>Suggested repository layout after Milestone 5:</p>
<pre><code class="language-text">your-capstone-repo/
├── src/
│   ├── queues/
│   │   ├── connection.ts       # maxRetriesPerRequest: 2 (producer) vs null (worker)
│   │   ├── queues.ts           # [M5] Shared prefix + bulkhead lanes (interactive / standard / campaign / maintenance)
│   │   ├── router.ts           # [M5] Server-side lane router + per-tenant Admission Control &amp; dynamic priority
│   │   └── schedulers.ts       # [M4] Centralized syncJobSchedulers() + Priority Aging sweep
│   ├── flows/
│   │   └── booking-flow.ts     # [M5] FlowProducer trees with explicit child failure policies
│   ├── workers/
│   │   ├── mail.worker.ts      # [M5] setGlobalRateLimit + RFC 9110 Retry-After 429 + daily quota defer
│   │   ├── campaign.worker.ts  # [M5] Keyset Fan-Out + Partial Failure Ledger + throttled updateProgress()
│   │   ├── reminder.worker.ts  # [M4] Two-layer reminder defense + Rolling Horizon reconciler
│   │   └── maintenance.worker.ts # [M4] Batched cleanup + queue.clean() + verified backup + Kill Switch
│   └── db/
│       └── schema.sql          # [M5] dispatch_checkpoints, campaign_deliveries, email_ledger
├── scripts/
│   └── verify-milestone-5.mjs  # [M5] Automated check for flow, 429, bulkhead, fairness, keyset &amp; progress
└── docs/
    └── flows-rate-limits-batching.md # [M5] Flow diagrams, rate-limit budgets, lane table &amp; chunk sizing math</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Milestone 0–2</span><span class="lz-t">Core &amp; Failure Handling</span><span class="lz-d">Redis <code>noeviction</code>, thin payloads, custom backoff, DLQ redaction, <code>AbortSignal</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 3</span><span class="lz-t">Idempotency &amp; Ordering</span><span class="lz-d">Atomic <code>processed_jobs</code>, 3-phase external calls, 2-layer dedup, optimistic CAS.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 4</span><span class="lz-t">Cron, Reminders &amp; Night Ops</span><span class="lz-d">Multi-instance Job Scheduler, IANA <code>tz</code>, Rolling Horizon reminders, verified backups.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 5 (Now)</span><span class="lz-t">Flows, Limits, Fairness &amp; Batch</span><span class="lz-d"><code>FlowProducer</code> policies, dynamic <code>429</code>, bulkhead + tenant caps, Keyset resumable chunks &amp; throttled progress.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 6–9 &amp; Ch. 10</span><span class="lz-t">Outbox, Brokers &amp; Production</span><span class="lz-d">Postgres transactional outbox, RabbitMQ/SQS/Kafka comparison, Docker Compose &amp; Capstone defense.</span></div>
</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 5)</strong></p><ul><li><code>scripts/verify-milestone-5.mjs</code> proves all four pillars live: an optional child failure never leaves a parent stuck in <code>waiting-children</code>; a simulated <code>429 Retry-After</code> pauses the queue without burning <code>attemptsMade</code>; urgent interactive jobs stay fast while bulk chunks run; and a mid-chunk retry produces zero duplicate sends while updating campaign progress cleanly.</li><li><code>docs/flows-rate-limits-batching.md</code> documents your queue lanes, concurrency budget, third-party rate-limit margins, chunk size math, and child failure policy for every flow.</li><li>All resources shut down cleanly in order (<code>Worker → FlowProducer → Queue → HTTP → Redis → DB</code>) with zero orphaned timers or background processes.</li></ul></div>

<p><strong>📤 Submit Milestone 5:</strong> Push to GitHub, create an annotated tag <code>milestone-5</code> (<code>git tag -a milestone-5 -m "Milestone 5: flows, rate limits, fairness &amp; batching"</code>), and link the commit plus verification output in your repository README.</p>

<h3>🏢 How companies handle this in production</h3>
<ul>
  <li><strong>One shared queue factory &amp; explicit prefix everywhere:</strong> Production teams create every <code>Queue</code>, <code>Worker</code>, and <code>FlowProducer</code> through one central factory that injects <code>prefix</code>, connection options, and default retention (<code>removeOnComplete</code>/<code>removeOnFail</code>) so a mismatched prefix can never silently orphan a parent flow.</li>
  <li><strong>Separate rate-limited queues per provider and urgency tier:</strong> Never mix password-reset OTPs and 10,000-recipient newsletters on the same rate-limited queue — one newsletter <code>429</code> calling <code>queue.rateLimit(waitMs)</code> pauses the entire queue for every job in it.</li>
  <li><strong>Runbooks for stuck flows &amp; stalled campaigns:</strong> Operators keep ready-made CLI/admin scripts to inspect <code>waiting-children</code> counts, list failed dependencies, retry recoverable children or call <code>removeChildDependency()</code>, and inspect campaign Redis <code>HASH</code> progress against SQL delivery ledgers.</li>
  <li><strong>Five-question PR review checklist for Chapter 5 code:</strong> Senior reviewers always ask: <em>"(1) What happens to the parent if this child fails? (2) Is a global/worker limiter configured before calling <code>queue.rateLimit()</code>? (3) Can one heavy user starve OTPs or fill Redis RAM? (4) If chunk #2 crashes halfway and retries, who gets spammed? (5) How many events per second will <code>updateProgress()</code> append to <code>:events</code>?"</em></li>
</ul>

<h3>🎯 What interviewers will ask</h3>
<ol>
  <li><strong>(Intern / Fresher) Why does a <code>FlowProducer</code> parent stay stuck in <code>waiting-children</code> when one optional child fails, and how do you fix it?</strong>
    <br><em>Sample answer:</em> By default BullMQ waits for every dependency in <code>:dependencies</code> to complete successfully; a failed child stays pending so the parent never moves to <code>:wait</code>. Marking the optional child with <code>ignoreDependencyOnFailure: true</code> moves its failure reason into the parent's <code>:failed</code> hash and unblocks the parent once all remaining children settle, where the parent inspects both <code>getChildrenValues()</code> and <code>getIgnoredChildrenFailures()</code>.
    <br><em>Follow-up "why":</em> Why shouldn't you just use <code>Promise.all()</code> inside a single worker job instead of <code>FlowProducer</code>? (If one step fails or the worker crashes at step 3, you lose partial work, block a worker slot while waiting, and cannot route heavy media steps to separate worker pools.)
    <br><em>Common mistake:</em> Thinking <code>removeOnFail: true</code> on a child automatically unblocks the parent — or using deprecated <code>getFailedChildrenValues()</code> without knowing <code>getIgnoredChildrenFailures()</code>.</li>
  <li><strong>(1–2 years) When calling a third-party email API that returns <code>HTTP 429</code> with <code>Retry-After</code>, why is throwing a regular <code>Error</code> harmful and what does BullMQ 5 provide instead?</strong>
    <br><em>Sample answer:</em> Throwing a plain <code>Error</code> consumes <code>attemptsMade</code> (permanently failing healthy jobs after 2–3 retries) while sibling workers keep hammering the provider and triggering a 429 storm. Instead, you configure a global or worker limiter (<code>setGlobalRateLimit</code>), parse <code>Retry-After</code>, call <code>await queue.rateLimit(waitMs)</code> to pause the whole queue cleanly in Redis, and throw <code>Worker.RateLimitError()</code>, which pushes the job back to <code>:wait</code> without incrementing <code>attemptsMade</code> (while guarding against infinite loops using <code>job.attemptsStarted</code>).
    <br><em>Follow-up "why":</em> What happens if you call <code>queue.rateLimit(waitMs)</code> without configuring <code>opts.limiter</code> or <code>setGlobalRateLimit</code>? (BullMQ's Lua script sees <code>maxJobs == nil</code> and skips the rate-limit TTL check, so sibling workers ignore the pause.)
    <br><em>Common mistake:</em> Putting <code>await sleep(retryAfterMs)</code> inside the worker processor — which ties up worker concurrency slots and risks lock expiration / stalled jobs.</li>
  <li><strong>(2–3 years) One enterprise tenant dumps 50,000 export jobs into your BullMQ queue and delays every other user's OTP emails. Is setting <code>priority: 1</code> on OTPs enough?</strong>
    <br><em>Sample answer:</em> No, static priority in a single queue still suffers from non-preemptive blocking (slow jobs already <code>active</code> occupy worker slots until finished), shared rate-limit pauses, and RAM/<code>ZSET</code> pressure. The first fix is <strong>Bulkhead lane isolation</strong> (dedicated <code>interactive</code> queue + workers for OTPs vs <code>bulk</code> queue for exports). Within a shared multi-tenant lane, pair per-tenant Admission Control (cap pending jobs in Redis) with dynamic priority penalties (clamped <code>&gt;= 1</code>, never <code>0</code>) or weighted round-robin, plus a Priority Aging sweep so low-priority jobs do not starve.
    <br><em>Follow-up "why":</em> Why must dynamic fair priority never assign <code>priority: 0</code>? (BullMQ routes <code>priority: 0</code> to <code>:wait</code> and pops <code>:wait</code> before <code>:prioritized</code>, so <code>0</code> accidentally jumps ahead of <code>priority: 1</code>.)
    <br><em>Common mistake:</em> Spawning one BullMQ <code>Queue</code> + <code>Worker</code> per user ID, which explodes Redis connections and polling overhead as users grow.</li>
  <li><strong>(3+ years / Senior) Design a campaign service to notify 100,000 users reliably on a small 6 GB VPS without OOMing Node/Redis or double-emailing on partial chunk failures.</strong>
    <br><em>Sample answer:</em> Use a three-stage pipeline: (1) a Keyset Fan-Out dispatcher (<code>WHERE id &gt; last_id ORDER BY id ASC LIMIT page</code>) persisting checkpoints in Postgres and enqueueing bounded chunks (e.g., 25–50 recipients per job) via chunked <code>addBulk()</code> with deterministic <code>jobId</code>s so crashes resume cleanly without loading 100k rows into RAM; (2) chunk workers consulting a SQL delivery ledger (<code>PRIMARY KEY (campaign_id, user_id)</code>) to mark <code>400</code> permanent failures once, skip already-<code>SENT</code> users on retry, and rethrow only for transient <code>5xx</code> failures (plus provider idempotency keys where supported); (3) throttled <code>updateProgress()</code> calls and idempotent Redis <code>HASH</code> counters driven by SQL <code>changes</code>/<code>ROW_COUNT</code>, paired with a resilient summary step (avoiding putting thousands of child nodes into a single giant <code>FlowProducer.add()</code> <code>MULTI/EXEC</code>).
    <br><em>Follow-up "why":</em> Why shouldn't a chunk worker call <code>job.updateProgress()</code> on every single user in a 1,000-user chunk? (Every call runs <code>HSET</code> plus <code>XADD :events</code>; unthrottled bursts waste Redis CPU and can push other queue events off the ~10,000-entry default stream cap.)
    <br><em>Common mistake:</em> Storing 100,000 user objects in a single job payload or retrying a failed batch job without per-recipient state tracking.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run the broken starter <code>node chay/job-5-5-lab/01-khoi-dau-hong.mjs</code> and inspect every metric in all five <code>[FAIL]</code> lines.</li>
    <li>Copy <code>chay/job-5-5-lab/01-khoi-dau-hong.mjs</code> to a scratch file (for example <code>my-lab5.mjs</code>) and fix all five <code>TODO</code> sections — consulting the 3-tier hints one tier at a time only when stuck — until it prints <code>TỔNG KẾT: 5/5 PASS</code>.</li>
    <li>Run <code>node chay/job-5-5-lab/02-loi-giai-chuan.mjs</code> and compare your implementation with the reference solution (especially SQLite daily-quota reservation, <code>SAFE_DECR_LUA</code>, <code>parseRetryAfterMs</code>, and Keyset checkpoint recovery).</li>
    <li>Run the Milestone 5 sample <code>node chay/job-5-5-lab/03-moc-du-an-5-mau.mjs</code>, then upgrade your own capstone repository, write <code>docs/flows-rate-limits-batching.md</code>, and tag <code>milestone-5</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your fixed HackDay Hub script prints <code>TỔNG KẾT: 5/5 PASS</code> without altering any grader checks, <code>03-moc-du-an-5-mau.mjs</code> finishes with <code>ignoredFails=1</code>, <code>failed=0</code>, <code>urgentFirstPickMaxMs</code> under 50ms, and <code>dupSends=0</code>, and your capstone passes <code>verify-milestone-5</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">FlowProducer &amp; <code>waiting-children</code></span><span class="v">BullMQ orchestrator that atomically enqueues parent–child job trees across queues so parents wait until dependencies settle.</span></div>
  <div class="kv"><span class="k"><code>ignoreDependencyOnFailure</code></span><span class="v">Child option that records a failed child in <code>:failed</code> without blocking the parent, readable via <code>getIgnoredChildrenFailures()</code>.</span></div>
  <div class="kv"><span class="k">Dynamic Children (<code>moveToWaitingChildren</code>)</span><span class="v">Two-phase pattern (<code>DISCOVER → AGGREGATE</code>) throwing <code>WaitingChildrenError</code> when child count is only known at runtime.</span></div>
  <div class="kv"><span class="k"><code>setGlobalRateLimit</code> &amp; <code>Worker.RateLimitError()</code></span><span class="v">Shared Redis rate limit in <code>HASH :meta</code> paired with dynamic <code>429</code> pauses that return jobs to <code>:wait</code> without burning <code>attemptsMade</code>.</span></div>
  <div class="kv"><span class="k">Bulkhead Isolation (Dedicated Queues)</span><span class="v">Splitting urgent interactive jobs and slow bulk jobs into separate queues and worker pools so noisy neighbors cannot block OTPs.</span></div>
  <div class="kv"><span class="k">Admission Control &amp; Priority Aging</span><span class="v">Capping pending jobs per tenant at intake while periodically raising the priority of long-waiting jobs via <code>changePriority()</code>.</span></div>
  <div class="kv"><span class="k">Keyset Fan-Out &amp; Partial Failure Ledger</span><span class="v">Cursor-based chunk dispatch with crash checkpoints plus a per-recipient SQL ledger so chunk retries never re-spam settled users.</span></div>
  <div class="kv"><span class="k">Throttled Progress (<code>updateProgress</code>)</span><span class="v">Emitting coarse job progress milestones instead of per-item updates so BullMQ's <code>:events</code> Redis stream is not flooded.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Always choose an explicit child failure policy (such as <code>ignoreDependencyOnFailure: true</code>) for every <code>FlowProducer</code> tree, and use <code>moveToWaitingChildren(token)</code> + <code>WaitingChildrenError</code> for dynamic child counts.</li>
  <li>Configure <code>setGlobalRateLimit()</code> before using dynamic <code>queue.rateLimit(waitMs)</code> + <code>Worker.RateLimitError()</code> on <code>HTTP 429</code>, classify <code>400/422</code> as <code>UnrecoverableError</code>, and reserve daily quotas synchronously before calling external APIs.</li>
  <li>Isolate urgent interactive traffic from heavy bulk batches with dedicated queues (Bulkhead) first, then add per-tenant Admission Control, dynamic fair priority (<code>&gt;= 1</code>, never <code>0</code>), and paginated Priority Aging inside shared lanes.</li>
  <li>Replace <code>OFFSET</code> loops with checkpointed Keyset Fan-Out and deterministic <code>addBulk()</code> chunk IDs, and back chunk workers with a SQL delivery ledger so partial-failure retries achieve zero duplicate sends.</li>
  <li>Throttle <code>job.updateProgress()</code> to avoid flooding Redis <code>:events</code>, and aggregate multi-chunk campaign metrics idempotently into a Redis <code>HASH</code> paired with a non-blocking summary parent.</li>
  <li>Ready to test your Chapter 5 instincts? Take <a href="/courses/background-jobs/learn?lessonSlug=job-5-6-quiz">Chapter 5 Quiz (Lesson 5.6)</a>, then advance to <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Chapter 6 — The dual-write problem (Lesson 6.1)</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Official BullMQ Documentation</span><span class="lc-sub">Full reference for Flows, <code>ignoreDependencyOnFailure</code>, dynamic rate limiting, priorities, <code>addBulk()</code>, and job progress.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Code (GitHub)</span><span class="lc-sub">Inspect the Lua scripts behind <code>FlowProducer</code>, <code>getRateLimitTTL.lua</code>, <code>moveJobFromPrioritizedToActive.lua</code>, and <code>updateProgress-3.lua</code>.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Official Redis Documentation</span><span class="lc-sub">Reference for Lua scripting, Streams (<code>XLEN</code> / <code>MAXLEN</code>), Hashes (<code>HINCRBY</code>), Sorted Sets, and <code>maxmemory-policy noeviction</code>.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS Developer Guide</span><span class="lc-sub">Compare BullMQ OSS multi-tenant fairness patterns with cloud-managed SQS fair queues and batching limits.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Official Node.js API Documentation</span><span class="lc-sub">Reference for <code>node:sqlite</code>, <code>node:http</code>, and built-in <code>fetch</code> used across all three lab scripts.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · Lab &amp; Mốc dự án cuối khoá 5</span>
<h2>Giải cứu HackDay Hub khỏi 5 lỗi điều phối Chương 5 &amp; hoàn thành Mốc dự án 5</h2>
<p class="lead">Đưa toàn bộ bốn bài học của Chương 5 vào gỡ lỗi thực chiến: tự tay chẩn đoán và sửa 5 lỗi luồng cha–con, giới hạn tần suất API bên thứ ba, công bằng đa người dùng và chia lô thông báo trên hệ BullMQ 5 + Redis + SQLite + HTTP chạy thật, rồi nâng cấp dự án xuyên suốt của bạn lên Mốc 5.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-2-bullmq-co-ban">Node.js 13.2 (BullMQ căn bản &amp; nhập môn <code>addBulk</code>)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-4-lich-trinh">Node.js 13.4 (nhập môn <code>priority</code> và <code>limiter</code>)</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-3-rate-limit">API Design 5.3 (giới hạn tần suất chiều đi vào)</a>, <a href="/courses/redis/learn?lessonSlug=rd-3-5-gioi-han-tan-suat">Redis 3.5 (bốn thuật toán giới hạn tần suất trên Redis)</a>, <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-3-2-lap-lich">Hệ điều hành 3.2 (lập lịch FIFO, ưu tiên, bỏ đói &amp; xoay vòng)</a>, <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">API Design 3.2 (phân trang con trỏ / keyset)</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-1-hang-doi">API Design 10.1</a> / <a href="/courses/api-design/learn?lessonSlug=api-10-1-worker">10.2</a> (API bất đồng bộ &amp; hỏi lại tiến độ) và <a href="/courses/media-processing/learn?lessonSlug=mp-5-3-jobs">Xử lý Media 5.3 (job nền cho tệp media)</a>: bài lab này không giảng lại phần nhập môn mà tập trung 100% vào gỡ lỗi thực chiến tổng hợp cả 4 bài Chương 5 trên miền bài hoàn toàn mới (<strong>HackDay Hub</strong>) và nâng cấp <strong>CourtSlot Notify</strong> lên Mốc 5.</p></div>

<h3>1. Bối cảnh và đề bài: giải cứu HackDay Hub trước ngày Chung kết Hackathon FPTU</h3>
<p>Giả sử bạn vừa vào đội backend vận hành <strong>HackDay Hub</strong> — nền tảng nộp bài dự thi, chấm điểm và gửi thông báo cho sinh viên tham gia cuộc thi Hackathon cấp trường FPTU — chỉ còn 48 giờ trước ngày Chung kết (Final Demo Day). Trong buổi tổng duyệt với hàng chục đội thi, năm lỗi production (môi trường vận hành thật) thuộc đúng 4 bài Chương 5 cùng lúc bùng nổ:</p>
<p>Hãy hình dung HackDay Hub giống một hội trường chấm thi lớn. Khi một đội nộp sản phẩm, ba giám khảo phụ kiểm song song ba mảng (dựng mã nguồn, tạo ảnh xem trước demo, và một bước kiểm phong cách mã tuỳ chọn) trong khi trưởng ban đứng ở khay gom kết quả chờ đủ món mới công bố — nếu giám khảo kiểm phong cách tuỳ chọn bỏ cuộc mà không ai báo trưởng ban bỏ qua, bài nộp của cả đội đứng hình mãi ở khay gom (Lỗi 1). Ngoài cửa hội trường là cây cầu thu phí hẹp dẫn tới nhà cung cấp email bên thứ ba: nếu hai người giao thư cùng lao qua cầu mà không dùng chung bộ đếm và cứ đâm đầu gọi tiếp dù cổng đã giơ biển đỏ "Chờ 1 giây" (<code>HTTP 429</code>), hệ thống dính bão từ chối trong khi đốt sạch hạn mức gửi thư trong ngày (Lỗi 2). Bên trong hội trường, một câu lạc bộ lớn đổ 16 xe hàng xuất báo cáo nặng vào cùng một làn thanh toán duy nhất khiến sinh viên cần mã OTP check-in khẩn phải xếp hàng chờ mòn mỏi, còn một phiếu kiểm toán ưu tiên thấp bị bỏ đói nằm mãi cuối hàng (Lỗi 3). Cuối cùng, khi phát thông báo mở cổng chấm điểm tới 250 thí sinh, bộ điều phối sập giữa chừng rồi chạy lại từ đầu làm phát trùng lô, worker thử lại một lô bị lỗi tạm <code>503</code> lại gửi spam trùng cho cả 20 sinh viên đã nhận ở lần trước, và một worker "nói nhiều" báo tiến độ sau từng phong bì làm ngập bảng thông báo trong khi chỉ một lô hỏng cũng làm bảng tổng kết chiến dịch đóng băng mãi ở 80% (Lỗi 4 và Lỗi 5).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lỗi 1 (5.1)</span><span class="lz-t">Luồng kẹt &amp; Thiếu chờ con động</span><span class="lz-d">Con tuỳ chọn <code>optional-lint</code> hỏng mà thiếu <code>ignoreDependencyOnFailure</code> làm cha treo mãi ở <code>waiting-children</code>; job cấp chứng nhận trả <code>0</code> vì thiếu bước chờ hai pha <code>moveToWaitingChildren</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 2 (5.2)</span><span class="lz-t">Bão 429 &amp; Thủng hạn mức ngày</span><span class="lz-d">Thiếu <code>setGlobalRateLimit</code> + ném <code>Error</code> thường khi gặp <code>429</code>/<code>400</code> gây 6 lần <code>429</code>, thử lại <code>400</code> hai lần, chết 4 job và không hoãn 2 thư vượt hạn mức ngày.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 3 (5.3)</span><span class="lz-t">Hàng xóm ồn ào &amp; Bỏ đói</span><span class="lz-d">16 job bulk nặng chặn OTP khẩn (~278ms) trên cùng 1 làn FIFO; thiếu trần nạp theo tenant; <code>team-mega</code> chiếm trọn 6 suất đầu; <code>old-audit-1</code> bị bỏ đói sau <code>mid-1..3</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 4 (5.4A)</span><span class="lz-t">Sập sinh lô trùng &amp; Spam giữa lô</span><span class="lz-d">Bộ rải dùng <code>OFFSET</code> không checkpoint/<code>jobId</code> sinh tới 14 lô sau crash; retry lô #2 không có sổ cái SQLite gửi trùng tới 75 lượt.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 5 (5.4B)</span><span class="lz-t">Ngập :events &amp; Tổng kết đóng băng</span><span class="lz-d">Gọi <code>updateProgress()</code> 100 lần làm stream <code>:events</code> phình 105 dòng; lô #4 hỏng mà thiếu <code>ignoreDependencyOnFailure</code> khiến cha tổng kết kẹt mãi ở <code>waiting-children</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Gắn với sự cố thật (có nguồn xác minh):</strong> Năm lỗi của HackDay Hub phản chiếu trực tiếp những bài học vận hành ngoài đời. Trên <strong>cuongthai.com</strong> (một VPS 6 GB RAM sau Cloudflare), Cloudflare cắt request quá khoảng 100–125 giây (lỗi <code>524</code>), buộc mọi quy trình nhiều bước và chạy lô phải tách ra worker nền; các việc AI chạy nền <strong>mặc định TẮT</strong> kèm trần tiền ngày hai mức (mức mềm cắt việc chạy nền, mức cứng cắt tất cả) và cầu dao cổng LLM khi gặp lỗi xác thực <code>401/403</code>; và ngày 10/10/2026 một lượt chạy dev/test dùng khoá thật đã gửi email báo cáo thật ra ngoài gây hàng chục thư trả về tới địa chỉ giả (nhắc vì sao hạn mức gửi thư và hộp cát là bắt buộc). Ngoài thế giới, <strong>Scribd Engineering (21/12/2020)</strong> công bố sự cố lô nhập podcast dài nhiều giờ đẩy nhầm vào hàng đợi dùng chung <code>default</code> của Sidekiq (Redis) làm bỏ đói các job quan trọng suốt khoảng 6 giờ trước khi phát hiện (~7 giờ ảnh hưởng) — cách sửa là tách làn bulk riêng; và <strong>Slack Engineering (06/12/2017, cập nhật 06/2020)</strong> ghi nhận tồn đọng job làm đầy RAM Redis tới mức ngay cả thao tác lấy việc ra (dequeue) cũng kẹt — đúng lý do cần Admission Control (kiểm soát tiếp nhận), chia lô Keyset và giới hạn bộ đệm.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc kẻ xấu: lợi dụng luồng cha–con, hạn mức, độ ưu tiên và chia lô.</strong> (1) <em>Fan-Out Amplification / Flow Bomb (khuếch đại rẽ nhánh)</em>: kẻ xấu gửi một yêu cầu làm hệ thống nhét hàng chục nghìn job con vào một lệnh <code>FlowProducer.add()</code> duy nhất, làm treo luồng đơn Redis trong lúc chạy <code>MULTI/EXEC</code> — phòng bằng trần cứng số con mỗi luồng và rải việc bằng Keyset Fan-Out. (2) <em>Quota Exhaustion &amp; Email Bombing (đốt hạn mức &amp; dội bom email)</em>: bot gọi liên tục API gửi OTP/thông báo để đốt sạch hạn mức ngày của nhà cung cấp email hoặc làm tụt uy tín tên miền — phòng bằng giới hạn tần suất chiều đi vào, <code>setGlobalRateLimit</code> chiều đi ra, sổ cái idempotent (chống lặp) và hoãn tràn hạn mức ngày. (3) <em>Priority Spoofing &amp; Noisy-Neighbor DoS (giả mạo ưu tiên &amp; chiếm hàng đợi)</em>: tin trường <code>priority</code> hay <code>tenantId</code> từ thân request của client giúp kẻ xấu tự chen lên đầu hàng hoặc nhấn chìm làn chung — luôn lấy danh tính tenant và chọn làn hàng đợi phía server từ token đã xác thực, kèm trần nạp theo từng tenant.</p></div>

<h3>2. Năm yêu cầu bắt buộc và cấu trúc chấm tự động</h3>
<div class="callout ok"><p><strong>Ôn nhanh trước khi viết mã:</strong> Nếu quên cú pháp hay kịch bản Lua nào, mở nhanh <a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1 (<code>FlowProducer</code>, chính sách lỗi con &amp; con động)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2 (<code>setGlobalRateLimit</code>, <code>429</code> động &amp; hạn mức ngày)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3 (Tách làn Bulkhead, Admission Control, phạt ưu tiên động &amp; Priority Aging)</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Bài 5.4 (Keyset Fan-Out, <code>addBulk</code> chia cụm, sổ cái lỗi một phần &amp; tiết lưu tiến độ)</a>.</p></div>

<p>Nhiệm vụ của bạn là chép tệp <code>chay/job-5-5-lab/01-khoi-dau-hong.mjs</code> sang một tệp nháp của riêng mình và sửa trọn 5 khối <code>TODO</code> mà <strong>không làm yếu bất kỳ điều kiện tự chấm nào ở cuối tệp</strong>. Toàn bộ chỉ số chấm điểm trong bài lab này đều đo trực tiếp từ BullMQ, Redis, SQLite và máy chủ mock HTTP cục bộ — không có biến chỗ giữ trống gán cứng nào:</p>
<ol>
  <li><strong>Yêu cầu 1 — <code>FlowProducer</code> đa hàng đợi + lỗi con tuỳ chọn + Con động (Check 1):</strong> Gắn <code>ignoreDependencyOnFailure: true</code> cho job con tuỳ chọn <code>optional-lint</code> để cha <code>publish-submission</code> hoàn thành thay vì kẹt ở <code>waiting-children</code>, đồng thời đọc đủ cả <code>job.getChildrenValues()</code> (<code>ok = 2</code>) lẫn <code>job.getIgnoredChildrenFailures()</code> (<code>ignored = 1</code>). Viết lại <code>wCertParent</code> theo máy trạng thái 2 pha (<code>DISCOVER → AGGREGATE</code>): đẻ 3 job con gắn <code>parent: { id: job.id, queue: job.queueQualifiedName }</code>, cập nhật dữ liệu sang <code>AGGREGATE</code>, gọi <code>await job.moveToWaitingChildren(token)</code>, ném <code>new WaitingChildrenError()</code> và gom đủ <code>certs = 3</code> ở lượt gọi thứ hai (<code>twoPhase = true</code>).</li>
  <li><strong>Yêu cầu 2 — Global Limiter + phản ứng <code>429 Retry-After</code> động + hạn mức ngày &amp; <code>UnrecoverableError</code> (Check 2):</strong> Gọi <code>await qMail.setGlobalRateLimit(4, 350)</code> trước khi nạp việc để cả 2 worker chạy song song cùng chia sẻ khoá giới hạn trên Redis và tuân thủ lệnh tạm dừng động. Phân tích header <code>Retry-After</code> (số giây nguyên hoặc HTTP-date theo RFC 9110), gọi <code>await qMail.rateLimit(waitMs)</code> và ném <code>Worker.RateLimitError()</code> khi gặp <code>HTTP 429</code> (kèm chốt chặn <code>attemptsStarted &gt;= 6</code> tránh vòng lặp vô hạn). Ném <code>UnrecoverableError</code> khi gặp <code>HTTP 400</code> (<code>http400 = 1</code>, <code>failed = 1</code>). Giữ suất hạn mức ngày <code>DAILY_QUOTA = 5</code> đồng bộ trong SQLite trước khi gọi <code>fetch()</code>, hoãn 2 job dư bằng <code>await job.moveToDelayed(Date.now() + 5000, token)</code> + <code>throw new DelayedError()</code> (<code>completed = 5</code>, <code>failed = 1</code>, <code>delayed = 2</code>, <code>http200 = 5</code>, <code>http429 &lt;= 2</code>, <code>ledger = 5</code>).</li>
  <li><strong>Yêu cầu 3 — Tách làn Bulkhead + Admission Control + Phạt ưu tiên động + Priority Aging (Check 3):</strong> Tách hàng đợi FIFO duy nhất thành <code>hd-interactive</code> (<code>concurrency: 1</code>) và <code>hd-bulk</code> (<code>concurrency: 1</code>) — giữ nguyên tổng số việc song song = <code>2</code> — để 3 OTP khẩn chạy xong với <code>otpMaxWaitMs &lt; 80ms</code> ngay khi 16 job bulk đang chạy. Trên làn <code>hd-standard</code>, cài Admission Control (kiểm soát tiếp nhận) trần <code>MAX_PENDING_PER_TENANT = 6</code> bằng Redis <code>INCR</code> + <code>SAFE_DECR_LUA</code> (<code>rejected = 3</code> với <code>team-mega</code>) và gán ưu tiên động <code>Math.max(1, pending)</code> (tuyệt đối không gán <code>0</code>!) để cả 3 tenant đều có mặt trong 6 job xong đầu tiên (<code>distinctFirst6 = 3</code>). Chạy lượt quét phân trang <code>qAge.getPrioritized()</code> nâng <code>old-audit-1</code> bằng <code>changePriority({ priority: 1 })</code> để nó chạy trước <code>mid-1..3</code> (<code>agedFirst = true</code>).</li>
  <li><strong>Yêu cầu 4 — Keyset Fan-Out có Checkpoint + <code>addBulk</code> chia cụm + Sổ cái lỗi một phần (Check 4):</strong> Thay phân trang <code>OFFSET</code> bằng phân trang Keyset (<code>WHERE id &gt; ? ORDER BY id ASC LIMIT 50</code>), lưu <code>(last_enqueued_id, last_chunk_no)</code> vào bảng SQLite <code>dispatch_checkpoints</code> sau mỗi lượt <code>addBulk()</code> với <code>jobId</code> tất định <code>&#96;camp-&#36;{campaignId}-chunk-&#36;{chunkNo}&#96;</code> để sau cú sập ở trang #2 và chạy lại vẫn chỉ có đúng <code>chunks = 10</code> trên Redis. Trong <code>wChunk</code>, kiểm tra bảng <code>campaign_deliveries</code> trước khi gọi hàm gửi, ghi <code>PERMANENT_FAIL</code> cho 2 người lỗi <code>400</code> mà không làm dừng vòng lặp, gom 3 người lỗi tạm <code>503</code> để ném lỗi một lần ở cuối lô — lượt retry sẽ bỏ qua 22 người đã chốt (<code>sentLedger = 248</code>, <code>permFail = 2</code>, <code>dupSends = 0</code>, <code>apiCalls = 253</code>).</li>
  <li><strong>Yêu cầu 5 — Tiết lưu <code>updateProgress()</code> + Tổng kết chiến dịch không kẹt (Check 5):</strong> Tiết lưu <code>job.updateProgress()</code> trong <code>wProg</code> theo bước 20% (<code>i % 20 === 0 || i === 100</code>) để <code>XLEN :events &lt;= 15</code> trong khi <code>finalPct = 100</code>. Với luồng chiến dịch 5 lô, gắn <code>ignoreDependencyOnFailure: true</code> cho mọi lô con, cập nhật bộ đếm Redis <code>HASH</code> idempotent theo <code>ins.changes === 1</code> của SQLite, và để cha <code>campaign-summary</code> đọc cả <code>getChildrenValues()</code> lẫn <code>getIgnoredChildrenFailures()</code> rồi chốt <code>status = 'COMPLETED_WITH_ERRORS'</code>, <code>sent = 80</code>, <code>failedChunks = 1</code>, <code>summaryState = 'completed'</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba cái hố kín của BullMQ 5 ở Chương 5 khiến rất nhiều lập trình viên mất hàng giờ gỡ lỗi.</strong> (1) Gọi <code>queue.rateLimit(waitMs)</code> khi CHƯA cấu hình <code>opts.limiter</code> lẫn <code>queue.setGlobalRateLimit(max, duration)</code> sẽ KHÔNG làm các worker anh em dừng lại (bên trong <code>getRateLimitTTL.lua</code>, <code>maxJobs</code> là <code>nil</code> nên bị bỏ qua!). Luôn đặt limiter toàn cục hoặc limiter worker trước khi dùng lệnh dừng động cho <code>429</code>. (2) Gán <code>priority: 0</code> khi chia công bằng động khiến job rơi vào danh sách <code>:wait</code> thay vì <code>:prioritized</code> và chạy vượt mặt cả <code>priority: 1</code> — luôn kẹp ưu tiên động <code>&gt;= 1</code>. (3) Để một job con trong <code>FlowProducer</code> không có chính sách lỗi đồng nghĩa chỉ một con chết cũng làm cha treo vĩnh viễn ở <code>:waiting-children</code> cho tới khi người vận hành can thiệp bằng tay.</p></div>

<h3>3. Mã khởi đầu cố tình hỏng — chạy để tự thấy 5 lỗi</h3>
<p>Lưu ý môi trường khi chạy trên máy bạn: kịch bản dùng <code>node:sqlite</code> (có sẵn không cần cờ từ Node 22.13 / 23.4; nếu bạn chuyển sang <code>.ts</code>, Node chạy thẳng TypeScript cú pháp xoá được từ Node 22.18 / 23.6, bản 22 cũ hơn truyền thêm <code>--experimental-strip-types</code>). Trong kho mã nguồn khoá học này, hàm <code>batRedisTam</code> tự dựng một <code>redis-server</code> tạm trong RAM ở <code>127.0.0.1:18640</code> cùng một máy chủ mock HTTP email cục bộ ở <code>127.0.0.1:18641</code> và tự tắt cả hai khi xong; nếu chép tệp ra ngoài khoá học, hãy trỏ <code>producerConn</code>/<code>workerConn</code> sang Redis cục bộ từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a>.</p>

<pre><code class="language-javascript">// chay/job-5-5-lab/01-khoi-dau-hong.mjs
// MÃ KHỞI ĐẦU CỐ TÌNH HỎNG — Hệ thống HackDay Hub (5 lỗi kinh điển Chương 5).
// Chạy thử để tự thấy đủ 5 dòng [FAIL], rồi chép sang tệp nháp và sửa 5 mục TODO tới khi 5/5 PASS.
// Chạy: node chay/job-5-5-lab/01-khoi-dau-hong.mjs

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { FlowProducer, Queue, UnrecoverableError, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18640;
const HTTP_PORT = 18641;
const PREFIX = 'hackday-broken';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

// Mock HTTP Email Provider trên 127.0.0.1:18641 (áp hạn mức 4 req / 350ms + bắn 429 ở req #3 + 400 cho bad-email)
function startMockEmailApi(port) {
  const stats = { http200: 0, http400: 0, http429: 0, totalCalls: 0, forced429Done: false, windowHits: [] };
  const server = http.createServer((req, res) =&gt; {
    let body = '';
    req.on('data', (c) =&gt; (body += c));
    req.on('end', () =&gt; {
      const now = Date.now();
      stats.totalCalls++;
      const payload = JSON.parse(body || '{}');

      if (payload.to === 'bad-email') {
        stats.http400++;
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'INVALID_RECIPIENT' }));
      }

      stats.windowHits = stats.windowHits.filter((t) =&gt; now - t &lt; 350);
      if (!stats.forced429Done &amp;&amp; stats.totalCalls === 3) {
        stats.forced429Done = true;
        stats.http429++;
        res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '1' });
        return res.end(JSON.stringify({ error: 'PROVIDER_COOLDOWN' }));
      }
      if (stats.windowHits.length &gt;= 4) {
        stats.http429++;
        res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '1' });
        return res.end(JSON.stringify({ error: 'WINDOW_LIMIT_EXCEEDED' }));
      }

      stats.windowHits.push(now);
      stats.http200++;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: &#96;msg-&#36;{stats.http200}&#96;, to: payload.to }));
    });
  });
  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        url: &#96;http://127.0.0.1:&#36;{port}/send&#96;,
        stats,
        close: () =&gt; new Promise((r) =&gt; server.close(() =&gt; r())),
      });
    });
  });
}

const db = new DatabaseSync(':memory:');
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const api = await startMockEmailApi(HTTP_PORT);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
let flowProd;

try {
  db.exec(&#96;
    CREATE TABLE team_members (team_id TEXT NOT NULL, student_id TEXT NOT NULL, PRIMARY KEY (team_id, student_id));
    CREATE TABLE email_ledger (idem_key TEXT PRIMARY KEY, recipient TEXT NOT NULL, status TEXT NOT NULL);
    CREATE TABLE participants (id INTEGER PRIMARY KEY, email TEXT NOT NULL);
    CREATE TABLE dispatch_checkpoints (campaign_id TEXT PRIMARY KEY, last_enqueued_id INTEGER NOT NULL, last_chunk_no INTEGER NOT NULL);
    CREATE TABLE campaign_deliveries (campaign_id TEXT NOT NULL, user_id INTEGER NOT NULL, status TEXT NOT NULL, PRIMARY KEY (campaign_id, user_id));
  &#96;);

  for (const sid of ['SE1801', 'SE1802', 'SE1803']) {
    db.prepare('INSERT INTO team_members VALUES (?, ?)').run('TEAM-42', sid);
  }
  const insPart = db.prepare('INSERT INTO participants VALUES (?, ?)');
  db.exec('BEGIN');
  for (let i = 1; i &lt;= 250; i++) insPart.run(i, &#96;coder&#36;{i}@fpt.edu.vn&#96;);
  db.exec('COMMIT');

  // =========================================================================
  // TODO 1 (Bài 5.1) — FlowProducer đa queue + lỗi con tuỳ chọn + Dynamic Children
  // LỖI CỐ TÌNH:
  //   (a) Con tuỳ chọn optional-lint ném lỗi mà KHÔNG có ignoreDependencyOnFailure: true
  //       -&gt; cha publish-submission bị kẹt vĩnh viễn ở trạng thái waiting-children.
  //   (b) Job cấp chứng nhận động (team-certificates) không dùng moveToWaitingChildren(token)
  //       + WaitingChildrenError theo máy trạng thái DISCOVER -&gt; AGGREGATE.
  // =========================================================================
  const qPublish = new Queue('hd-publish', { connection: producerConn, prefix: PREFIX });
  const qBuild = new Queue('hd-build', { connection: producerConn, prefix: PREFIX });
  const qMedia = new Queue('hd-media', { connection: producerConn, prefix: PREFIX });
  const qCertParent = new Queue('hd-cert-parent', { connection: producerConn, prefix: PREFIX });
  const qCertChild = new Queue('hd-cert-child', { connection: producerConn, prefix: PREFIX });
  queues.push(qPublish, qBuild, qMedia, qCertParent, qCertChild);
  flowProd = new FlowProducer({ connection: producerConn, prefix: PREFIX });

  let publishResult = null;
  const wBuild = new Worker('hd-build', async (job) =&gt; {
    if (job.name === 'optional-lint') throw new UnrecoverableError('ESLint config missing');
    return { step: 'scan', passed: true };
  }, { connection: workerConn, prefix: PREFIX });
  const wMedia = new Worker('hd-media', async () =&gt; ({ step: 'thumb', url: 'r2://thumb-2026.webp' }), { connection: workerConn, prefix: PREFIX });
  const wPublish = new Worker('hd-publish', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    publishResult = { okChildren: Object.keys(vals).length, ignoredFails: 0 };
    return publishResult;
  }, { connection: workerConn, prefix: PREFIX });

  let certResult = { certsIssued: 0, dynamicTwoPhase: false };
  const wCertChild = new Worker('hd-cert-child', async (job) =&gt; ({ studentId: job.data.studentId, pdf: &#96;r2://cert-&#36;{job.data.studentId}.pdf&#96; }), { connection: workerConn, prefix: PREFIX });
  const wCertParent = new Worker('hd-cert-parent', async (job) =&gt; {
    // Lỗi: quên truyền parent + moveToWaitingChildren(token) + WaitingChildrenError -&gt; trả 0 ngay lập tức
    const members = db.prepare('SELECT student_id FROM team_members WHERE team_id = ?').all(job.data.teamId);
    await qCertChild.addBulk(members.map((m) =&gt; ({ name: 'render-cert', data: { studentId: m.student_id } })));
    const vals = await job.getChildrenValues();
    certResult = { certsIssued: Object.keys(vals).length, dynamicTwoPhase: false };
    return certResult;
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wBuild, wMedia, wPublish, wCertChild, wCertParent);
  await Promise.all([wBuild, wMedia, wPublish, wCertChild, wCertParent].map((w) =&gt; w.waitUntilReady()));

  const tree = await flowProd.add({
    name: 'publish-submission',
    queueName: 'hd-publish',
    data: { submissionId: 'SUB-2026' },
    children: [
      { name: 'scan-code', queueName: 'hd-build', data: { submissionId: 'SUB-2026' } },
      { name: 'render-thumb', queueName: 'hd-media', data: { submissionId: 'SUB-2026' } },
      { name: 'optional-lint', queueName: 'hd-build', data: { submissionId: 'SUB-2026' }, opts: { attempts: 1 } },
    ],
  });
  await qCertParent.add('issue-team-certs', { teamId: 'TEAM-42', step: 'DISCOVER' });
  await sleep(350);

  const parentState = await (await qPublish.getJob(tree.job.id)).getState();
  const c1Ok = parentState === 'completed'
    &amp;&amp; publishResult?.okChildren === 2
    &amp;&amp; publishResult?.ignoredFails === 1
    &amp;&amp; certResult.certsIssued === 3
    &amp;&amp; certResult.dynamicTwoPhase === true;

  // =========================================================================
  // TODO 2 (Bài 5.2) — Global Limiter + Phản ứng 429 Retry-After + Hạn mức ngày
  // LỖI CỐ TÌNH:
  //   (a) Không gọi setGlobalRateLimit(4, 350) -&gt; 2 worker bắn dồn dập làm API trả bão 429.
  //   (b) Gặp 429 ném Error thường (đốt attemptsMade làm failed hàng loạt) thay vì queue.rateLimit() + Worker.RateLimitError().
  //   (c) Gặp 400 vẫn retry thay vì UnrecoverableError; không kiểm hạn mức ngày DAILY_QUOTA = 5 + moveToDelayed().
  // =========================================================================
  const DAILY_QUOTA = 5;
  const qMail = new Queue('hd-mail', { connection: producerConn, prefix: PREFIX });
  queues.push(qMail);

  const mailProcessor = async (job) =&gt; {
    const res = await fetch(api.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: job.data.to }),
    });
    if (!res.ok) throw new Error(&#96;HTTP_&#36;{res.status}&#96;);
    db.prepare("INSERT OR IGNORE INTO email_ledger VALUES (?, ?, 'SENT')").run(job.data.idemKey, job.data.to);
    return { sent: true };
  };
  const wMailA = new Worker('hd-mail', mailProcessor, { connection: workerConn, prefix: PREFIX, concurrency: 4 });
  const wMailB = new Worker('hd-mail', mailProcessor, { connection: workerConn, prefix: PREFIX, concurrency: 4 });
  workers.push(wMailA, wMailB);
  await Promise.all([wMailA.waitUntilReady(), wMailB.waitUntilReady()]);

  const mailJobs = [
    { idemKey: 'm1', to: 'team1@fpt.edu.vn' },
    { idemKey: 'm2', to: 'bad-email' },
    { idemKey: 'm3', to: 'team3@fpt.edu.vn' },
    { idemKey: 'm4', to: 'team4@fpt.edu.vn' },
    { idemKey: 'm5', to: 'team5@fpt.edu.vn' },
    { idemKey: 'm6', to: 'team6@fpt.edu.vn' },
    { idemKey: 'm7', to: 'team7@fpt.edu.vn' },
    { idemKey: 'm8', to: 'team8@fpt.edu.vn' },
  ];
  await qMail.addBulk(mailJobs.map((d) =&gt; ({
    name: 'send-result',
    data: d,
    opts: { attempts: 2, backoff: { type: 'fixed', delay: 40 } },
  })));
  await sleep(600);

  const mailCounts = await qMail.getJobCounts('completed', 'failed', 'delayed');
  const ledgerCount = db.prepare("SELECT COUNT(*) AS c FROM email_ledger WHERE status = 'SENT'").get().c;
  const c2Ok = mailCounts.completed === DAILY_QUOTA
    &amp;&amp; mailCounts.failed === 1
    &amp;&amp; mailCounts.delayed === 2
    &amp;&amp; api.stats.http200 === DAILY_QUOTA
    &amp;&amp; api.stats.http400 === 1
    &amp;&amp; api.stats.http429 &lt;= 2
    &amp;&amp; ledgerCount === DAILY_QUOTA;

  // =========================================================================
  // TODO 3 (Bài 5.3) — Tách làn Bulkhead + Công bằng đa tenant + Admission Control + Aging
  // LỖI CỐ TÌNH:
  //   (a) Nhồi 16 job bulk nặng của clb-mega và 3 OTP khẩn vào CÙNG một hàng đợi FIFO -&gt; OTP chờ lâu.
  //   (b) Làn chuẩn không có trần nạp MAX_PENDING_PER_TENANT = 6, không phạt ưu tiên động theo tenant,
  //       và không chạy Priority Aging cho job old-audit-1 (priority: 10).
  // =========================================================================
  const qAll = new Queue('hd-shared-all', { connection: producerConn, prefix: PREFIX });
  const qStd = new Queue('hd-standard', { connection: producerConn, prefix: PREFIX });
  queues.push(qAll, qStd);

  const otpWaits = [];
  const wAll = new Worker('hd-shared-all', async (job) =&gt; {
    if (job.name === 'otp') {
      otpWaits.push(Date.now() - job.data.enqueuedAt);
      await sleep(5);
    } else {
      await sleep(35);
    }
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 2 });

  const stdOrder = [];
  const wStd = new Worker('hd-standard', async (job) =&gt; {
    await sleep(18);
    stdOrder.push({ id: job.id, tenant: job.data.tenant, name: job.name });
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });
  workers.push(wAll, wStd);
  await Promise.all([wAll.waitUntilReady(), wStd.waitUntilReady()]);

  // 3A: 16 job bulk đổ vào trước, 3 OTP tới sau 15ms
  await qAll.addBulk(Array.from({ length: 16 }, (_, i) =&gt; ({ name: 'bulk-export', data: { tenant: 'clb-mega', i } })));
  await sleep(15);
  for (const student of ['sv-an', 'sv-binh', 'sv-chi']) {
    await qAll.add('otp', { student, enqueuedAt: Date.now() });
  }

  // 3B: Làn chuẩn — nạp thẳng không giới hạn trần, không phạt priority động, không Aging
  await wStd.pause();
  let rejectedExcess = 0;
  for (let i = 1; i &lt;= 9; i++) await qStd.add('work', { tenant: 'team-mega', i });
  for (let i = 1; i &lt;= 3; i++) await qStd.add('work', { tenant: 'team-small', i });
  for (let i = 1; i &lt;= 3; i++) await qStd.add('work', { tenant: 'team-nano', i });
  wStd.resume();
  await sleep(520);

  // Phần Aging: old-audit-1 (priority 10) tạo trước, mid-1..3 (priority 5) tạo sau — không có aging sweep
  const agingOrder = [];
  const qAge = new Queue('hd-aging', { connection: producerConn, prefix: PREFIX });
  queues.push(qAge);
  await qAge.add('old-audit', { label: 'old-audit-1' }, { jobId: 'old-audit-1', priority: 10 });
  await sleep(90);
  await qAge.addBulk([1, 2, 3].map((i) =&gt; ({ name: 'mid-job', data: { label: &#96;mid-&#36;{i}&#96; }, opts: { priority: 5 } })));
  const wAge = new Worker('hd-aging', async (job) =&gt; {
    agingOrder.push(job.data.label);
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });
  workers.push(wAge);
  await wAge.waitUntilReady();
  await sleep(180);

  const otpMaxWaitMs = otpWaits.length ? Math.max(...otpWaits) : 9999;
  const distinctTenantsInFirst6 = new Set(stdOrder.slice(0, 6).map((x) =&gt; x.tenant)).size;
  const agedBeforeMid = agingOrder[0] === 'old-audit-1';
  const c3Ok = otpMaxWaitMs &lt; 80 &amp;&amp; rejectedExcess === 3 &amp;&amp; distinctTenantsInFirst6 === 3 &amp;&amp; agedBeforeMid;

  // =========================================================================
  // TODO 4 (Bài 5.4A) — Keyset Fan-Out có Checkpoint + Partial Failure Ledger
  // LỖI CỐ TÌNH:
  //   (a) Dispatcher không lưu checkpoint và dùng jobId ngẫu nhiên -&gt; crash sau trang #2 rồi chạy lại sinh 14 lô (trùng 4 lô).
  //   (b) Worker không lưu sổ cái campaign_deliveries -&gt; khi lô #2 lỗi 3 người 503 và 2 người 400,
  //       retry lại gửi trùng toàn bộ người đã nhận ở lần 1!
  // =========================================================================
  const qChunk = new Queue('hd-camp-chunks', { connection: producerConn, prefix: PREFIX });
  queues.push(qChunk);

  let enqueuedChunks = 0;
  async function brokenDispatch(crashAfterPage) {
    let offset = 0;
    let page = 0;
    for (;;) {
      const rows = db.prepare('SELECT id FROM participants ORDER BY id ASC LIMIT 50 OFFSET ?').all(offset);
      if (!rows.length) break;
      page++;
      offset += rows.length;
      for (let i = 0; i &lt; rows.length; i += 25) {
        const userIds = rows.slice(i, i + 25).map((x) =&gt; x.id);
        enqueuedChunks++;
        await qChunk.add('send-chunk', { campaignId: 'HACK26', chunkNo: enqueuedChunks, userIds }, { attempts: 2, backoff: { type: 'fixed', delay: 40 } });
      }
      if (crashAfterPage &amp;&amp; page === crashAfterPage) throw new Error('DISPATCHER_CRASH');
    }
  }
  try { await brokenDispatch(2); } catch {}
  await brokenDispatch(0);

  const sentCountByUser = new Map();
  let totalSenderCalls = 0;
  const transientOnce = new Set([28, 29, 30]); // 3 người lỗi tạm 503 ở lô #2 (userIds 26..50)
  const permanentBad = new Set([26, 27]);      // 2 người lỗi vĩnh viễn 400 ở lô #2

  const wChunk = new Worker('hd-camp-chunks', async (job) =&gt; {
    for (const uid of job.data.userIds) {
      totalSenderCalls++;
      if (permanentBad.has(uid)) throw new Error(&#96;HTTP_400_USER_&#36;{uid}&#96;);
      if (transientOnce.has(uid)) {
        transientOnce.delete(uid);
        throw new Error(&#96;HTTP_503_USER_&#36;{uid}&#96;);
      }
      sentCountByUser.set(uid, (sentCountByUser.get(uid) ?? 0) + 1);
    }
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 3 });
  workers.push(wChunk);
  await wChunk.waitUntilReady();
  await sleep(450);

  let dupSends = 0;
  for (const c of sentCountByUser.values()) if (c &gt; 1) dupSends += c - 1;
  const sentLedger = db.prepare("SELECT COUNT(*) AS c FROM campaign_deliveries WHERE status = 'SENT'").get().c;
  const permFailLedger = db.prepare("SELECT COUNT(*) AS c FROM campaign_deliveries WHERE status = 'PERMANENT_FAIL'").get().c;
  const c4Ok = enqueuedChunks === 10 &amp;&amp; sentLedger === 248 &amp;&amp; permFailLedger === 2 &amp;&amp; dupSends === 0 &amp;&amp; totalSenderCalls === 253;

  // =========================================================================
  // TODO 5 (Bài 5.4B + 5.1) — Tiết lưu updateProgress() + Gom tiến độ FlowProducer
  // LỖI CỐ TÌNH:
  //   (a) Gọi job.updateProgress() ở MỖI phần tử trong 100 phần tử -&gt; làm ngập stream :events (&gt; 100 dòng).
  //   (b) Cha tổng kết campaign-summary dùng FlowProducer nhưng lô hỏng #4 thiếu ignoreDependencyOnFailure: true
  //       -&gt; cha kẹt mãi ở waiting-children, chiến dịch đứng yên ở trạng thái RUNNING.
  // =========================================================================
  const qProg = new Queue('hd-progress', { connection: producerConn, prefix: PREFIX });
  const qCampSum = new Queue('hd-camp-summary', { connection: producerConn, prefix: PREFIX });
  const qCampRun = new Queue('hd-camp-run', { connection: producerConn, prefix: PREFIX });
  queues.push(qProg, qCampSum, qCampRun);

  const wProg = new Worker('hd-progress', async (job) =&gt; {
    for (let i = 1; i &lt;= 100; i++) {
      await job.updateProgress({ done: i, total: 100, pct: i });
    }
    return { done: 100 };
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wProg);
  await wProg.waitUntilReady();

  const progJob = await qProg.add('heavy-100', {}, { jobId: 'prog-100' });
  await sleep(250);
  const redis = await qProg.client;
  const eventsLen = await redis.xlen(&#96;&#36;{PREFIX}:hd-progress:events&#96;);
  const finalProg = (await qProg.getJob(progJob.id)).progress;
  const finalPct = typeof finalProg === 'object' ? finalProg.pct : 0;

  const campHashKey = &#96;&#36;{PREFIX}:campaign:HACK26-SUM&#96;;
  await redis.hset(campHashKey, 'status', 'RUNNING', 'sent', '0', 'failedChunks', '0', 'chunksTotal', '5');

  const wCampRun = new Worker('hd-camp-run', async (job) =&gt; {
    if (job.data.chunkNo === 4) throw new UnrecoverableError('CHUNK_4_CORRUPT');
    await redis.hincrby(campHashKey, 'sent', 20);
    return { sent: 20 };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 3 });

  const wCampSum = new Worker('hd-camp-summary', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    await redis.hset(campHashKey, 'status', 'COMPLETED', 'chunksDone', String(Object.keys(vals).length));
    return { done: true };
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wCampRun, wCampSum);
  await Promise.all([wCampRun.waitUntilReady(), wCampSum.waitUntilReady()]);

  const sumTree = await flowProd.add({
    name: 'campaign-summary',
    queueName: 'hd-camp-summary',
    data: { campaignId: 'HACK26-SUM' },
    children: [1, 2, 3, 4, 5].map((chunkNo) =&gt; ({
      name: &#96;chunk-&#36;{chunkNo}&#96;,
      queueName: 'hd-camp-run',
      data: { chunkNo },
      opts: { attempts: 1 },
    })),
  });
  await sleep(350);

  const summaryState = await (await qCampSum.getJob(sumTree.job.id)).getState();
  const campHash = await redis.hgetall(campHashKey);
  const c5Ok = eventsLen &lt;= 15
    &amp;&amp; finalPct === 100
    &amp;&amp; summaryState === 'completed'
    &amp;&amp; campHash.status === 'COMPLETED_WITH_ERRORS'
    &amp;&amp; Number(campHash.sent) === 80
    &amp;&amp; Number(campHash.failedChunks) === 1;

  // =========================================================================
  // BẢNG TỰ CHẤM 5 TIÊU CHÍ (KHÔNG SỬA CÁC ĐIỀU KIỆN PASS BÊN DƯỚI)
  // =========================================================================
  const checks = [
    ['Check 1 (5.1 Flow &amp; Dynamic)', c1Ok, &#96;parentState=&#36;{parentState} ok=&#36;{publishResult?.okChildren ?? 0} ignored=&#36;{publishResult?.ignoredFails ?? 0} certs=&#36;{certResult.certsIssued} twoPhase=&#36;{certResult.dynamicTwoPhase}&#96;],
    ['Check 2 (5.2 Limiter &amp; 429)', c2Ok, &#96;completed=&#36;{mailCounts.completed} failed=&#36;{mailCounts.failed} delayed=&#36;{mailCounts.delayed} http200=&#36;{api.stats.http200} http400=&#36;{api.stats.http400} http429=&#36;{api.stats.http429} ledger=&#36;{ledgerCount}&#96;],
    ['Check 3 (5.3 Bulkhead &amp; Fair)', c3Ok, &#96;otpMaxWaitMs=&#36;{otpMaxWaitMs}ms rejected=&#36;{rejectedExcess} distinctFirst6=&#36;{distinctTenantsInFirst6} agedFirst=&#36;{agedBeforeMid}&#96;],
    ['Check 4 (5.4 Keyset &amp; Ledger)', c4Ok, &#96;chunks=&#36;{enqueuedChunks} sentLedger=&#36;{sentLedger} permFail=&#36;{permFailLedger} dupSends=&#36;{dupSends} apiCalls=&#36;{totalSenderCalls}&#96;],
    ['Check 5 (5.4 Progress &amp; Sum)', c5Ok, &#96;eventsLen=&#36;{eventsLen} finalPct=&#36;{finalPct} summaryState=&#36;{summaryState} status=&#36;{campHash.status} sent=&#36;{campHash.sent} failedChunks=&#36;{campHash.failedChunks}&#96;],
  ];
  let pass = 0;
  for (const [name, ok, detail] of checks) {
    if (ok) pass++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{name} -&gt; &#36;{detail}&#96;);
  }
  console.log(&#96;TỔNG KẾT: &#36;{pass}/&#36;{checks.length} PASS&#96;);
} finally {
  for (const w of workers) await w.close();
  if (flowProd) await flowProd.close();
  for (const q of queues) await q.close();
  await api.close();
  await r.tat();
  db.close();
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — một lần chạy; các số mili-giây cụ thể trên máy bạn sẽ dao động nhẹ):</p>
<div class="out">[FAIL] Check 1 (5.1 Flow &amp; Dynamic) -&gt; parentState=waiting-children ok=0 ignored=0 certs=0 twoPhase=false
[FAIL] Check 2 (5.2 Limiter &amp; 429) -&gt; completed=4 failed=4 delayed=0 http200=4 http400=2 http429=6 ledger=4
[FAIL] Check 3 (5.3 Bulkhead &amp; Fair) -&gt; otpMaxWaitMs=278ms rejected=0 distinctFirst6=1 agedFirst=false
[FAIL] Check 4 (5.4 Keyset &amp; Ledger) -&gt; chunks=14 sentLedger=0 permFail=0 dupSends=75 apiCalls=304
[FAIL] Check 5 (5.4 Progress &amp; Sum) -&gt; eventsLen=105 finalPct=100 summaryState=waiting-children status=RUNNING sent=80 failedChunks=0
TỔNG KẾT: 0/5 PASS</div>

<h3>4. Gợi ý 3 bậc — chỉ đọc từng bậc khi thật sự kẹt</h3>
<p>Hãy tự tay sửa cả năm tiêu chí trước. Khi bị kẹt, đọc Bậc 1 (hướng nghĩ kiến trúc), sau đó Bậc 2 (tên API BullMQ 5 và khuôn mẫu SQL), và chỉ đọc Bậc 3 (chi tiết đấu nối) khi thật sự cần.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ kiến trúc</div><div class="lz-nsub"><strong>Check 1:</strong> đánh dấu job con tuỳ chọn để lỗi của nó được ghi nhận mà không khoá cha, và tách bước tạo con động thành 2 pha rõ ràng (<code>DISCOVER</code> rồi <code>AGGREGATE</code>). <strong>Check 2:</strong> đặt giới hạn tần suất dùng chung trên Redis, tách rạch ròi <code>429</code> (tạm dừng hàng đợi) khỏi <code>400</code> (lỗi vĩnh viễn) và vượt hạn mức ngày (hoãn sang sau). <strong>Check 3:</strong> cấp làn worker riêng cho OTP khẩn, chặn trần số job chờ theo từng tenant ngay cửa nạp, phạt độ ưu tiên lớn hơn cho tenant đang chiếm nhiều chỗ, và quét nâng ưu tiên cho job cũ bị bỏ đói. <strong>Check 4:</strong> lưu dấu mốc Keyset + <code>jobId</code> tất định trong SQLite, và ghi nhận từng người đã chốt (cả gửi xong lẫn lỗi vĩnh viễn) trước khi ném lỗi chạy lại phần tạm lỗi. <strong>Check 5:</strong> tiết lưu tần suất ghi tiến độ theo bước phần trăm lớn và bảo vệ bước tổng kết chiến dịch trước các lô con hỏng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — API BullMQ 5 &amp; khuôn mẫu SQL</div><div class="lz-nsub"><strong>Check 1:</strong> <code>ignoreDependencyOnFailure: true</code>, <code>job.getIgnoredChildrenFailures()</code>, <code>parent: { id: job.id, queue: job.queueQualifiedName }</code>, <code>await job.moveToWaitingChildren(token)</code> + <code>throw new WaitingChildrenError()</code>. <strong>Check 2:</strong> <code>await qMail.setGlobalRateLimit(4, 350)</code>, <code>await qMail.rateLimit(waitMs)</code> + <code>throw Worker.RateLimitError()</code>, <code>UnrecoverableError</code>, <code>await job.moveToDelayed(ts, token)</code> + <code>throw new DelayedError()</code>. <strong>Check 3:</strong> tách <code>hd-interactive</code> khỏi <code>hd-bulk</code>, <code>redis.incr</code> + Lua <code>DECR/DEL</code>, <code>priority: Math.max(1, pending)</code>, quét phân trang <code>qAge.getPrioritized(start, end)</code> + <code>job.changePriority({ priority: 1 })</code>. <strong>Check 4:</strong> <code>WHERE id &gt; ? ORDER BY id ASC LIMIT 50</code>, <code>qChunk.addBulk(...)</code> kèm <code>jobId: &#96;camp-HACK26-chunk-&#36;{chunkNo}&#96;</code>, <code>campaign_deliveries (campaign_id, user_id PRIMARY KEY, status)</code>. <strong>Check 5:</strong> <code>if (i % 20 === 0 || i === 100) await job.updateProgress(...)</code>, <code>INSERT OR IGNORE</code> + <code>ins.changes === 1</code> trước <code>redis.hincrby</code>, và gắn <code>ignoreDependencyOnFailure: true</code> cho các lô con.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Chi tiết đấu nối dễ vấp</div><div class="lz-nsub"><strong>Check 1:</strong> cho <code>wCertChild</code> ngủ ngắn (ví dụ <code>30ms</code>) để con chưa kịp xong trước lúc <code>moveToWaitingChildren(token)</code> chạy, và đếm số lượt gọi hàm cha để <code>dynamicTwoPhase = certParentInvocations &gt;= 2</code> phản ánh đúng 2 pha thật. <strong>Check 2:</strong> vì có 2 worker × <code>concurrency: 4</code>, hãy giữ suất hạn mức ngày đồng bộ trong SQLite (<code>status = 'RESERVING'</code>) TRƯỚC khi gọi <code>await fetch()</code> và giải phóng suất khi gặp <code>429</code>/<code>400</code>/<code>5xx</code> — nếu không hai job chạy song song cùng đọc <code>count = 4</code> và gửi lố thành 6 thư! Nhớ chờ tới khi <code>completed + failed + delayed === 8</code> vì <code>Retry-After: 1</code> sẽ tạm dừng hàng đợi khoảng 1 giây. <strong>Check 4:</strong> đo <code>enqueuedChunks = await qChunk.getWaitingCount()</code> ngay sau lượt rải thứ 2 (trước khi bật <code>wChunk</code>) để chính Redis chứng minh chỉ có đúng 10 job lô duy nhất.</div></div></div>
</div>

<h3>5. Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<table>
  <thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Điều kiện đạt (đo tự động)</th></tr></thead>
  <tbody>
    <tr><td><strong>1. Flow đa queue &amp; Con động (5.1)</strong></td><td>2,0</td><td><code>parentState=completed</code>, <code>ok=2</code>, <code>ignored=1</code>, <code>certs=3</code>, <code>twoPhase=true</code> qua <code>moveToWaitingChildren(token)</code> + <code>WaitingChildrenError</code>.</td></tr>
    <tr><td><strong>2. Global Limiter, 429 &amp; Hạn mức ngày (5.2)</strong></td><td>2,0</td><td><code>completed=5</code>, <code>failed=1</code>, <code>delayed=2</code>, <code>http200=5</code>, <code>http400=1</code>, <code>http429 &lt;= 2</code>, <code>ledger=5</code> không đua suất hạn mức.</td></tr>
    <tr><td><strong>3. Tách làn Bulkhead, Công bằng &amp; Aging (5.3)</strong></td><td>2,0</td><td><code>otpMaxWaitMs &lt; 80ms</code> cùng tổng concurrency (2), <code>rejected=3</code>, <code>distinctFirst6=3</code> (không dùng <code>priority: 0</code>), <code>agedFirst=true</code>.</td></tr>
    <tr><td><strong>4. Keyset Checkpoint &amp; Sổ cái lỗi một phần (5.4A)</strong></td><td>2,0</td><td><code>chunks=10</code> sau phục hồi crash, <code>sentLedger=248</code>, <code>permFail=2</code>, <code>dupSends=0</code>, <code>apiCalls=253</code>.</td></tr>
    <tr><td><strong>5. Tiết lưu tiến độ &amp; Tổng kết bền lỗi (5.4B)</strong></td><td>2,0</td><td><code>eventsLen &lt;= 15</code>, <code>finalPct=100</code>, <code>summaryState=completed</code>, <code>status=COMPLETED_WITH_ERRORS</code>, <code>sent=80</code>, <code>failedChunks=1</code>.</td></tr>
  </tbody>
</table>
<p>Ngưỡng đạt: <strong>&gt;= 8,0 / 10</strong> (ít nhất 4/5 tiêu chí PASS, khuyến khích 5/5 PASS trước khi làm quiz). Làm yếu câu lệnh kiểm tra hoặc gán cứng biến chấm điểm nhận 0 điểm cho tiêu chí đó.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu lời giải của bạn với bản chuẩn trong <code>chay/job-5-5-lab/02-loi-giai-chuan.mjs</code>. Chú ý cả năm tiêu chí đều dùng nguyên xi cùng một máy chủ mock HTTP và bảng chấm tự động như bản khởi đầu, chỉ sửa kiến trúc để lật gọn từ <code>0/5 PASS</code> sang <code>5/5 PASS</code>.</p>

<pre><code class="language-javascript">// chay/job-5-5-lab/02-loi-giai-chuan.mjs
// LỜI GIẢI THAM KHẢO CHUẨN — Hệ thống HackDay Hub sửa trọn 5 lỗi Chương 5 (5/5 PASS).
// Chạy: node chay/job-5-5-lab/02-loi-giai-chuan.mjs

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { DelayedError, FlowProducer, Queue, UnrecoverableError, WaitingChildrenError, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18642;
const HTTP_PORT = 18643;
const PREFIX = 'hackday-fixed';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 18 giây — ép thoát');
  process.exit(1);
}, 18000);
guard.unref();

async function waitUntil(fn, timeoutMs = 4500) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    if (await fn()) return;
    await sleep(30);
  }
}

// Parse header Retry-After theo RFC 9110 (số giây nguyên hoặc HTTP-date)
function parseRetryAfterMs(headerVal, fallbackMs = 400) {
  if (!headerVal) return fallbackMs;
  const trimmed = String(headerVal).trim();
  if (/^&#92;d+$/.test(trimmed)) {
    return Math.min(Math.max(Number(trimmed) * 1000, 100), 60_000);
  }
  const ts = Date.parse(trimmed);
  if (!Number.isNaN(ts)) {
    return Math.min(Math.max(ts - Date.now(), 100), 60_000);
  }
  return fallbackMs;
}

// Script Lua giảm bộ đếm tenant an toàn (không bao giờ tụt âm, xoá khoá khi về 0)
const SAFE_DECR_LUA = &#96;
  local v = redis.call('DECR', KEYS[1])
  if v &lt;= 0 then
    redis.call('DEL', KEYS[1])
    return 0
  end
  return v
&#96;;

// Mock HTTP Email Provider giống hệt bản khởi đầu (4 req / 350ms + 429 ở req #3 + 400 cho bad-email)
function startMockEmailApi(port) {
  const stats = { http200: 0, http400: 0, http429: 0, totalCalls: 0, forced429Done: false, windowHits: [] };
  const server = http.createServer((req, res) =&gt; {
    let body = '';
    req.on('data', (c) =&gt; (body += c));
    req.on('end', () =&gt; {
      const now = Date.now();
      stats.totalCalls++;
      const payload = JSON.parse(body || '{}');

      if (payload.to === 'bad-email') {
        stats.http400++;
        res.writeHead(400, { 'Content-Type': 'application/json' });
        return res.end(JSON.stringify({ error: 'INVALID_RECIPIENT' }));
      }

      stats.windowHits = stats.windowHits.filter((t) =&gt; now - t &lt; 350);
      if (!stats.forced429Done &amp;&amp; stats.totalCalls === 3) {
        stats.forced429Done = true;
        stats.http429++;
        res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '1' });
        return res.end(JSON.stringify({ error: 'PROVIDER_COOLDOWN' }));
      }
      if (stats.windowHits.length &gt;= 4) {
        stats.http429++;
        res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '1' });
        return res.end(JSON.stringify({ error: 'WINDOW_LIMIT_EXCEEDED' }));
      }

      stats.windowHits.push(now);
      stats.http200++;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ id: &#96;msg-&#36;{stats.http200}&#96;, to: payload.to }));
    });
  });
  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        url: &#96;http://127.0.0.1:&#36;{port}/send&#96;,
        stats,
        close: () =&gt; new Promise((r) =&gt; server.close(() =&gt; r())),
      });
    });
  });
}

const db = new DatabaseSync(':memory:');
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const api = await startMockEmailApi(HTTP_PORT);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
let flowProd;

try {
  db.exec(&#96;
    CREATE TABLE team_members (team_id TEXT NOT NULL, student_id TEXT NOT NULL, PRIMARY KEY (team_id, student_id));
    CREATE TABLE email_ledger (idem_key TEXT PRIMARY KEY, recipient TEXT NOT NULL, status TEXT NOT NULL);
    CREATE TABLE participants (id INTEGER PRIMARY KEY, email TEXT NOT NULL);
    CREATE TABLE dispatch_checkpoints (campaign_id TEXT PRIMARY KEY, last_enqueued_id INTEGER NOT NULL, last_chunk_no INTEGER NOT NULL);
    CREATE TABLE campaign_deliveries (campaign_id TEXT NOT NULL, user_id INTEGER NOT NULL, status TEXT NOT NULL, PRIMARY KEY (campaign_id, user_id));
    CREATE TABLE summary_deliveries (campaign_id TEXT NOT NULL, chunk_no INTEGER NOT NULL, PRIMARY KEY (campaign_id, chunk_no));
  &#96;);

  for (const sid of ['SE1801', 'SE1802', 'SE1803']) {
    db.prepare('INSERT INTO team_members VALUES (?, ?)').run('TEAM-42', sid);
  }
  const insPart = db.prepare('INSERT INTO participants VALUES (?, ?)');
  db.exec('BEGIN');
  for (let i = 1; i &lt;= 250; i++) insPart.run(i, &#96;coder&#36;{i}@fpt.edu.vn&#96;);
  db.exec('COMMIT');

  // =========================================================================
  // SỬA 1 (Bài 5.1) — FlowProducer đa queue + ignoreDependencyOnFailure + Dynamic Children
  // =========================================================================
  const qPublish = new Queue('hd-publish', { connection: producerConn, prefix: PREFIX });
  const qBuild = new Queue('hd-build', { connection: producerConn, prefix: PREFIX });
  const qMedia = new Queue('hd-media', { connection: producerConn, prefix: PREFIX });
  const qCertParent = new Queue('hd-cert-parent', { connection: producerConn, prefix: PREFIX });
  const qCertChild = new Queue('hd-cert-child', { connection: producerConn, prefix: PREFIX });
  queues.push(qPublish, qBuild, qMedia, qCertParent, qCertChild);
  flowProd = new FlowProducer({ connection: producerConn, prefix: PREFIX });

  let publishResult = null;
  const wBuild = new Worker('hd-build', async (job) =&gt; {
    if (job.name === 'optional-lint') throw new UnrecoverableError('ESLint config missing');
    return { step: 'scan', passed: true };
  }, { connection: workerConn, prefix: PREFIX });
  const wMedia = new Worker('hd-media', async () =&gt; ({ step: 'thumb', url: 'r2://thumb-2026.webp' }), { connection: workerConn, prefix: PREFIX });
  const wPublish = new Worker('hd-publish', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    const ignored = await job.getIgnoredChildrenFailures();
    publishResult = {
      okChildren: Object.keys(vals).length,
      ignoredFails: Object.keys(ignored).length,
    };
    return publishResult;
  }, { connection: workerConn, prefix: PREFIX });

  let certResult = { certsIssued: 0, dynamicTwoPhase: false };
  let certParentInvocations = 0;
  const wCertChild = new Worker('hd-cert-child', async (job) =&gt; {
    await sleep(30);
    return { studentId: job.data.studentId, pdf: &#96;r2://cert-&#36;{job.data.studentId}.pdf&#96; };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 3 });

  const wCertParent = new Worker('hd-cert-parent', async (job, token) =&gt; {
    certParentInvocations++;
    if (job.data.step === 'DISCOVER') {
      const members = db.prepare('SELECT student_id FROM team_members WHERE team_id = ?').all(job.data.teamId);
      await qCertChild.addBulk(members.map((m) =&gt; ({
        name: 'render-cert',
        data: { studentId: m.student_id },
        opts: {
          jobId: &#96;cert-&#36;{job.data.teamId}-&#36;{m.student_id}&#96;,
          parent: { id: job.id, queue: job.queueQualifiedName },
        },
      })));
      await job.updateData({ ...job.data, step: 'AGGREGATE' });
      const shouldWait = await job.moveToWaitingChildren(token);
      if (shouldWait) throw new WaitingChildrenError();
    }
    const vals = await job.getChildrenValues();
    certResult = {
      certsIssued: Object.keys(vals).length,
      dynamicTwoPhase: certParentInvocations &gt;= 2,
    };
    return certResult;
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wBuild, wMedia, wPublish, wCertChild, wCertParent);
  await Promise.all([wBuild, wMedia, wPublish, wCertChild, wCertParent].map((w) =&gt; w.waitUntilReady()));

  const tree = await flowProd.add({
    name: 'publish-submission',
    queueName: 'hd-publish',
    data: { submissionId: 'SUB-2026' },
    children: [
      { name: 'scan-code', queueName: 'hd-build', data: { submissionId: 'SUB-2026' } },
      { name: 'render-thumb', queueName: 'hd-media', data: { submissionId: 'SUB-2026' } },
      {
        name: 'optional-lint',
        queueName: 'hd-build',
        data: { submissionId: 'SUB-2026' },
        opts: { attempts: 1, ignoreDependencyOnFailure: true },
      },
    ],
  });
  await qCertParent.add('issue-team-certs', { teamId: 'TEAM-42', step: 'DISCOVER' });
  await waitUntil(async () =&gt; {
    const st = await (await qPublish.getJob(tree.job.id)).getState();
    return st === 'completed' &amp;&amp; certResult.certsIssued === 3;
  });

  const parentState = await (await qPublish.getJob(tree.job.id)).getState();
  const c1Ok = parentState === 'completed'
    &amp;&amp; publishResult?.okChildren === 2
    &amp;&amp; publishResult?.ignoredFails === 1
    &amp;&amp; certResult.certsIssued === 3
    &amp;&amp; certResult.dynamicTwoPhase === true;

  // =========================================================================
  // SỬA 2 (Bài 5.2) — Global Limiter + Phản ứng 429 Retry-After + Hạn mức ngày
  // =========================================================================
  const DAILY_QUOTA = 5;
  const qMail = new Queue('hd-mail', { connection: producerConn, prefix: PREFIX });
  queues.push(qMail);
  await qMail.setGlobalRateLimit(4, 350);

  const mailProcessor = async (job, token) =&gt; {
    const { idemKey, to } = job.data;
    // 1. Kiểm idempotency: đã gửi xong thì bỏ qua ngay
    const existing = db.prepare('SELECT status FROM email_ledger WHERE idem_key = ?').get(idemKey);
    if (existing?.status === 'SENT') return { skipped: 'ALREADY_SENT' };

    // 2. Giữ suất hạn mức ngày đồng bộ trong SQLite trước khi gọi mạng (tránh race giữa concurrency)
    const usedSlots = db.prepare("SELECT COUNT(*) AS c FROM email_ledger WHERE status IN ('SENT', 'RESERVING')").get().c;
    if (usedSlots &gt;= DAILY_QUOTA) {
      await job.moveToDelayed(Date.now() + 5000, token);
      throw new DelayedError();
    }
    db.prepare("INSERT OR REPLACE INTO email_ledger VALUES (?, ?, 'RESERVING')").run(idemKey, to);

    const res = await fetch(api.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to }),
    });

    if (res.status === 429) {
      db.prepare("DELETE FROM email_ledger WHERE idem_key = ? AND status = 'RESERVING'").run(idemKey);
      if (job.attemptsStarted &gt;= 6) throw new UnrecoverableError('RATE_LIMIT_LOOP_GUARD');
      const waitMs = parseRetryAfterMs(res.headers.get('retry-after'), 400);
      await qMail.rateLimit(waitMs);
      throw Worker.RateLimitError();
    }
    if (res.status === 400 || res.status === 422) {
      db.prepare("DELETE FROM email_ledger WHERE idem_key = ? AND status = 'RESERVING'").run(idemKey);
      throw new UnrecoverableError(&#96;PERMANENT_HTTP_&#36;{res.status}&#96;);
    }
    if (!res.ok) {
      db.prepare("DELETE FROM email_ledger WHERE idem_key = ? AND status = 'RESERVING'").run(idemKey);
      throw new Error(&#96;TRANSIENT_HTTP_&#36;{res.status}&#96;);
    }

    db.prepare("UPDATE email_ledger SET status = 'SENT' WHERE idem_key = ?").run(idemKey);
    return { sent: true };
  };

  const wMailA = new Worker('hd-mail', mailProcessor, { connection: workerConn, prefix: PREFIX, concurrency: 4 });
  const wMailB = new Worker('hd-mail', mailProcessor, { connection: workerConn, prefix: PREFIX, concurrency: 4 });
  workers.push(wMailA, wMailB);
  await Promise.all([wMailA.waitUntilReady(), wMailB.waitUntilReady()]);

  const mailJobs = [
    { idemKey: 'm1', to: 'team1@fpt.edu.vn' },
    { idemKey: 'm2', to: 'bad-email' },
    { idemKey: 'm3', to: 'team3@fpt.edu.vn' },
    { idemKey: 'm4', to: 'team4@fpt.edu.vn' },
    { idemKey: 'm5', to: 'team5@fpt.edu.vn' },
    { idemKey: 'm6', to: 'team6@fpt.edu.vn' },
    { idemKey: 'm7', to: 'team7@fpt.edu.vn' },
    { idemKey: 'm8', to: 'team8@fpt.edu.vn' },
  ];
  await qMail.addBulk(mailJobs.map((d) =&gt; ({
    name: 'send-result',
    data: d,
    opts: { jobId: &#96;mail-&#36;{d.idemKey}&#96;, attempts: 2, backoff: { type: 'fixed', delay: 40 } },
  })));
  await waitUntil(async () =&gt; {
    const c = await qMail.getJobCounts('completed', 'failed', 'delayed');
    return c.completed + c.failed + c.delayed === mailJobs.length;
  }, 4500);

  const mailCounts = await qMail.getJobCounts('completed', 'failed', 'delayed');
  const ledgerCount = db.prepare("SELECT COUNT(*) AS c FROM email_ledger WHERE status = 'SENT'").get().c;
  const c2Ok = mailCounts.completed === DAILY_QUOTA
    &amp;&amp; mailCounts.failed === 1
    &amp;&amp; mailCounts.delayed === 2
    &amp;&amp; api.stats.http200 === DAILY_QUOTA
    &amp;&amp; api.stats.http400 === 1
    &amp;&amp; api.stats.http429 &lt;= 2
    &amp;&amp; ledgerCount === DAILY_QUOTA;

  // =========================================================================
  // SỬA 3 (Bài 5.3) — Tách làn Bulkhead + Admission Control + Dynamic Priority + Aging
  // =========================================================================
  const qInteractive = new Queue('hd-interactive', { connection: producerConn, prefix: PREFIX });
  const qBulk = new Queue('hd-bulk', { connection: producerConn, prefix: PREFIX });
  const qStd = new Queue('hd-standard', { connection: producerConn, prefix: PREFIX });
  const qAge = new Queue('hd-aging', { connection: producerConn, prefix: PREFIX });
  queues.push(qInteractive, qBulk, qStd, qAge);
  const redis = await qStd.client;

  const otpWaits = [];
  const wInteractive = new Worker('hd-interactive', async (job) =&gt; {
    otpWaits.push(Date.now() - job.data.enqueuedAt);
    await sleep(5);
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });
  const wBulk = new Worker('hd-bulk', async () =&gt; {
    await sleep(35);
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });

  const stdOrder = [];
  const wStd = new Worker('hd-standard', async (job) =&gt; {
    try {
      await sleep(18);
      stdOrder.push({ id: job.id, tenant: job.data.tenant, name: job.name });
      return { ok: true };
    } finally {
      await redis.eval(SAFE_DECR_LUA, 1, &#96;&#36;{PREFIX}:tenant:pending:&#36;{job.data.tenant}&#96;);
    }
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });
  workers.push(wInteractive, wBulk, wStd);
  await Promise.all([wInteractive.waitUntilReady(), wBulk.waitUntilReady(), wStd.waitUntilReady()]);

  // 3A: Đẩy 16 bulk vào hd-bulk, 3 OTP vào hd-interactive riêng (cùng tổng concurrency = 2)
  await qBulk.addBulk(Array.from({ length: 16 }, (_, i) =&gt; ({ name: 'bulk-export', data: { tenant: 'clb-mega', i } })));
  await sleep(15);
  for (const student of ['sv-an', 'sv-binh', 'sv-chi']) {
    await qInteractive.add('otp', { student, enqueuedAt: Date.now() });
  }

  // 3B: Admission Control (trần 6/tenant) + Dynamic Priority Penalty (luôn &gt;= 1, tránh 0)
  const MAX_PENDING_PER_TENANT = 6;
  let rejectedExcess = 0;
  async function enqueueFair(tenant, i) {
    const key = &#96;&#36;{PREFIX}:tenant:pending:&#36;{tenant}&#96;;
    const pending = await redis.incr(key);
    if (pending &gt; MAX_PENDING_PER_TENANT) {
      await redis.eval(SAFE_DECR_LUA, 1, key);
      rejectedExcess++;
      return { accepted: false };
    }
    await qStd.add('work', { tenant, i }, { priority: Math.max(1, pending) });
    return { accepted: true, priority: pending };
  }

  await wStd.pause();
  for (let i = 1; i &lt;= 9; i++) await enqueueFair('team-mega', i);
  for (let i = 1; i &lt;= 3; i++) await enqueueFair('team-small', i);
  for (let i = 1; i &lt;= 3; i++) await enqueueFair('team-nano', i);
  wStd.resume();

  // 3C: Priority Aging Sweep quét phân trang getPrioritized() nâng old-audit-1 từ 10 -&gt; 1
  const agingOrder = [];
  await qAge.add('old-audit', { label: 'old-audit-1' }, { jobId: 'old-audit-1', priority: 10 });
  await sleep(90);
  await qAge.addBulk([1, 2, 3].map((i) =&gt; ({ name: 'mid-job', data: { label: &#96;mid-&#36;{i}&#96; }, opts: { priority: 5 } })));

  const PAGE = 50;
  for (let start = 0; ; start += PAGE) {
    const batch = await qAge.getPrioritized(start, start + PAGE - 1);
    if (!batch.length) break;
    for (const j of batch) {
      if (Date.now() - j.timestamp &gt;= 80 &amp;&amp; j.priority &gt; 1) {
        await j.changePriority({ priority: 1 });
      }
    }
    if (batch.length &lt; PAGE) break;
  }

  const wAge = new Worker('hd-aging', async (job) =&gt; {
    agingOrder.push(job.data.label);
    return { ok: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 1 });
  workers.push(wAge);
  await wAge.waitUntilReady();

  await waitUntil(() =&gt; otpWaits.length === 3 &amp;&amp; stdOrder.length === 12 &amp;&amp; agingOrder.length === 4, 3000);
  const otpMaxWaitMs = otpWaits.length ? Math.max(...otpWaits) : 9999;
  const distinctTenantsInFirst6 = new Set(stdOrder.slice(0, 6).map((x) =&gt; x.tenant)).size;
  const agedBeforeMid = agingOrder[0] === 'old-audit-1';
  const c3Ok = otpMaxWaitMs &lt; 80 &amp;&amp; rejectedExcess === 3 &amp;&amp; distinctTenantsInFirst6 === 3 &amp;&amp; agedBeforeMid;

  // =========================================================================
  // SỬA 4 (Bài 5.4A) — Keyset Fan-Out có Checkpoint + addBulk jobId tất định + Partial Failure Ledger
  // =========================================================================
  const qChunk = new Queue('hd-camp-chunks', { connection: producerConn, prefix: PREFIX });
  queues.push(qChunk);

  async function keysetDispatch(campaignId, crashAfterPage) {
    let cp = db.prepare('SELECT last_enqueued_id, last_chunk_no FROM dispatch_checkpoints WHERE campaign_id = ?').get(campaignId)
      ?? { last_enqueued_id: 0, last_chunk_no: 0 };
    let pagesThisRun = 0;
    for (;;) {
      const rows = db.prepare('SELECT id FROM participants WHERE id &gt; ? ORDER BY id ASC LIMIT 50').all(cp.last_enqueued_id);
      if (!rows.length) break;
      const bulkJobs = [];
      let chunkNo = cp.last_chunk_no;
      for (let i = 0; i &lt; rows.length; i += 25) {
        chunkNo++;
        const userIds = rows.slice(i, i + 25).map((x) =&gt; x.id);
        bulkJobs.push({
          name: 'send-chunk',
          data: { campaignId, chunkNo, userIds },
          opts: {
            jobId: &#96;camp-&#36;{campaignId}-chunk-&#36;{chunkNo}&#96;,
            attempts: 3,
            backoff: { type: 'fixed', delay: 40 },
          },
        });
      }
      await qChunk.addBulk(bulkJobs);
      const lastId = rows[rows.length - 1].id;
      db.prepare('INSERT INTO dispatch_checkpoints VALUES (?, ?, ?) ON CONFLICT(campaign_id) DO UPDATE SET last_enqueued_id = excluded.last_enqueued_id, last_chunk_no = excluded.last_chunk_no')
        .run(campaignId, lastId, chunkNo);
      cp = { last_enqueued_id: lastId, last_chunk_no: chunkNo };
      pagesThisRun++;
      if (crashAfterPage &amp;&amp; pagesThisRun === crashAfterPage) throw new Error('DISPATCHER_CRASH');
    }
  }
  try { await keysetDispatch('HACK26', 2); } catch {}
  await keysetDispatch('HACK26', 0);
  const enqueuedChunks = await qChunk.getWaitingCount();

  const sentCountByUser = new Map();
  let totalSenderCalls = 0;
  const transientOnce = new Set([28, 29, 30]); // 3 người lỗi tạm 503 ở lô #2
  const permanentBad = new Set([26, 27]);      // 2 người lỗi vĩnh viễn 400 ở lô #2

  const wChunk = new Worker('hd-camp-chunks', async (job) =&gt; {
    const { campaignId, userIds } = job.data;
    const retryLater = [];
    for (const uid of userIds) {
      const settled = db.prepare('SELECT status FROM campaign_deliveries WHERE campaign_id = ? AND user_id = ?').get(campaignId, uid);
      if (settled) continue;

      totalSenderCalls++;
      if (permanentBad.has(uid)) {
        db.prepare("INSERT OR IGNORE INTO campaign_deliveries VALUES (?, ?, 'PERMANENT_FAIL')").run(campaignId, uid);
        continue;
      }
      if (transientOnce.has(uid)) {
        transientOnce.delete(uid);
        retryLater.push(uid);
        continue;
      }
      const ins = db.prepare("INSERT OR IGNORE INTO campaign_deliveries VALUES (?, ?, 'SENT')").run(campaignId, uid);
      if (ins.changes === 1) sentCountByUser.set(uid, (sentCountByUser.get(uid) ?? 0) + 1);
    }
    if (retryLater.length &gt; 0) {
      throw new Error(&#96;TRANSIENT_503_COUNT_&#36;{retryLater.length}&#96;);
    }
    return { settled: userIds.length };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 3 });
  workers.push(wChunk);
  await wChunk.waitUntilReady();
  await waitUntil(async () =&gt; (await qChunk.getCompletedCount()) === 10, 3000);

  let dupSends = 0;
  for (const c of sentCountByUser.values()) if (c &gt; 1) dupSends += c - 1;
  const sentLedger = db.prepare("SELECT COUNT(*) AS c FROM campaign_deliveries WHERE status = 'SENT'").get().c;
  const permFailLedger = db.prepare("SELECT COUNT(*) AS c FROM campaign_deliveries WHERE status = 'PERMANENT_FAIL'").get().c;
  const c4Ok = enqueuedChunks === 10 &amp;&amp; sentLedger === 248 &amp;&amp; permFailLedger === 2 &amp;&amp; dupSends === 0 &amp;&amp; totalSenderCalls === 253;

  // =========================================================================
  // SỬA 5 (Bài 5.4B + 5.1) — Tiết lưu updateProgress() + FlowProducer ignoreDependencyOnFailure
  // =========================================================================
  const qProg = new Queue('hd-progress', { connection: producerConn, prefix: PREFIX });
  const qCampSum = new Queue('hd-camp-summary', { connection: producerConn, prefix: PREFIX });
  const qCampRun = new Queue('hd-camp-run', { connection: producerConn, prefix: PREFIX });
  queues.push(qProg, qCampSum, qCampRun);

  const wProg = new Worker('hd-progress', async (job) =&gt; {
    for (let i = 1; i &lt;= 100; i++) {
      if (i % 20 === 0 || i === 100) {
        await job.updateProgress({ done: i, total: 100, pct: i });
      }
    }
    return { done: 100 };
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wProg);
  await wProg.waitUntilReady();

  const progJob = await qProg.add('heavy-100', {}, { jobId: 'prog-100' });
  await waitUntil(async () =&gt; (await (await qProg.getJob(progJob.id)).getState()) === 'completed');
  const eventsLen = await redis.xlen(&#96;&#36;{PREFIX}:hd-progress:events&#96;);
  const finalProg = (await qProg.getJob(progJob.id)).progress;
  const finalPct = typeof finalProg === 'object' ? finalProg.pct : 0;

  const campHashKey = &#96;&#36;{PREFIX}:campaign:HACK26-SUM&#96;;
  await redis.hset(campHashKey, 'status', 'RUNNING', 'sent', '0', 'failedChunks', '0', 'chunksTotal', '5');

  const wCampRun = new Worker('hd-camp-run', async (job) =&gt; {
    if (job.data.chunkNo === 4) throw new UnrecoverableError('CHUNK_4_CORRUPT');
    const ins = db.prepare('INSERT OR IGNORE INTO summary_deliveries VALUES (?, ?)').run('HACK26-SUM', job.data.chunkNo);
    if (ins.changes === 1) await redis.hincrby(campHashKey, 'sent', 20);
    return { sent: 20 };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 3 });

  const wCampSum = new Worker('hd-camp-summary', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    const ignored = await job.getIgnoredChildrenFailures();
    const failedChunks = Object.keys(ignored).length;
    const finalStatus = failedChunks &gt; 0 ? 'COMPLETED_WITH_ERRORS' : 'COMPLETED';
    await redis.hset(
      campHashKey,
      'status', finalStatus,
      'chunksDone', String(Object.keys(vals).length),
      'failedChunks', String(failedChunks),
    );
    return { finalStatus, okChunks: Object.keys(vals).length, failedChunks };
  }, { connection: workerConn, prefix: PREFIX });
  workers.push(wCampRun, wCampSum);
  await Promise.all([wCampRun.waitUntilReady(), wCampSum.waitUntilReady()]);

  const sumTree = await flowProd.add({
    name: 'campaign-summary',
    queueName: 'hd-camp-summary',
    data: { campaignId: 'HACK26-SUM' },
    children: [1, 2, 3, 4, 5].map((chunkNo) =&gt; ({
      name: &#96;chunk-&#36;{chunkNo}&#96;,
      queueName: 'hd-camp-run',
      data: { chunkNo },
      opts: { attempts: 1, ignoreDependencyOnFailure: true },
    })),
  });
  await waitUntil(async () =&gt; (await (await qCampSum.getJob(sumTree.job.id)).getState()) === 'completed');

  const summaryState = await (await qCampSum.getJob(sumTree.job.id)).getState();
  const campHash = await redis.hgetall(campHashKey);
  const c5Ok = eventsLen &lt;= 15
    &amp;&amp; finalPct === 100
    &amp;&amp; summaryState === 'completed'
    &amp;&amp; campHash.status === 'COMPLETED_WITH_ERRORS'
    &amp;&amp; Number(campHash.sent) === 80
    &amp;&amp; Number(campHash.failedChunks) === 1;

  // =========================================================================
  // BẢNG TỰ CHẤM 5 TIÊU CHÍ (GIỐNG HỆT BẢN KHỞI ĐẦU)
  // =========================================================================
  const checks = [
    ['Check 1 (5.1 Flow &amp; Dynamic)', c1Ok, &#96;parentState=&#36;{parentState} ok=&#36;{publishResult?.okChildren ?? 0} ignored=&#36;{publishResult?.ignoredFails ?? 0} certs=&#36;{certResult.certsIssued} twoPhase=&#36;{certResult.dynamicTwoPhase}&#96;],
    ['Check 2 (5.2 Limiter &amp; 429)', c2Ok, &#96;completed=&#36;{mailCounts.completed} failed=&#36;{mailCounts.failed} delayed=&#36;{mailCounts.delayed} http200=&#36;{api.stats.http200} http400=&#36;{api.stats.http400} http429=&#36;{api.stats.http429} ledger=&#36;{ledgerCount}&#96;],
    ['Check 3 (5.3 Bulkhead &amp; Fair)', c3Ok, &#96;otpMaxWaitMs=&#36;{otpMaxWaitMs}ms rejected=&#36;{rejectedExcess} distinctFirst6=&#36;{distinctTenantsInFirst6} agedFirst=&#36;{agedBeforeMid}&#96;],
    ['Check 4 (5.4 Keyset &amp; Ledger)', c4Ok, &#96;chunks=&#36;{enqueuedChunks} sentLedger=&#36;{sentLedger} permFail=&#36;{permFailLedger} dupSends=&#36;{dupSends} apiCalls=&#36;{totalSenderCalls}&#96;],
    ['Check 5 (5.4 Progress &amp; Sum)', c5Ok, &#96;eventsLen=&#36;{eventsLen} finalPct=&#36;{finalPct} summaryState=&#36;{summaryState} status=&#36;{campHash.status} sent=&#36;{campHash.sent} failedChunks=&#36;{campHash.failedChunks}&#96;],
  ];
  let pass = 0;
  for (const [name, ok, detail] of checks) {
    if (ok) pass++;
    console.log(&#96;[&#36;{ok ? 'PASS' : 'FAIL'}] &#36;{name} -&gt; &#36;{detail}&#96;);
  }
  console.log(&#96;TỔNG KẾT: &#36;{pass}/&#36;{checks.length} PASS&#96;);
} finally {
  for (const w of workers) await w.close();
  if (flowProd) await flowProd.close();
  for (const q of queues) await q.close();
  await api.close();
  await r.tat();
  db.close();
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — một lần chạy):</p>
<div class="out">[PASS] Check 1 (5.1 Flow &amp; Dynamic) -&gt; parentState=completed ok=2 ignored=1 certs=3 twoPhase=true
[PASS] Check 2 (5.2 Limiter &amp; 429) -&gt; completed=5 failed=1 delayed=2 http200=5 http400=1 http429=1 ledger=5
[PASS] Check 3 (5.3 Bulkhead &amp; Fair) -&gt; otpMaxWaitMs=21ms rejected=3 distinctFirst6=3 agedFirst=true
[PASS] Check 4 (5.4 Keyset &amp; Ledger) -&gt; chunks=10 sentLedger=248 permFail=2 dupSends=0 apiCalls=253
[PASS] Check 5 (5.4 Progress &amp; Sum) -&gt; eventsLen=10 finalPct=100 summaryState=completed status=COMPLETED_WITH_ERRORS sent=80 failedChunks=1
TỔNG KẾT: 5/5 PASS</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cô lập lưu lượng</span><span class="lz-v">Tách làn Bulkhead (<code>interactive</code> vs <code>standard</code> vs <code>bulk</code>) + Admission Control theo tenant (<code>INCR</code> + <code>SAFE_DECR_LUA</code>) + ưu tiên động (<code>&gt;= 1</code>) + Priority Aging.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Tiết lưu chiều gọi đi</span><span class="lz-v"><code>setGlobalRateLimit</code> trong Redis <code>HASH :meta</code> + phân tích RFC 9110 <code>Retry-After</code> gọi <code>queue.rateLimit()</code> + <code>Worker.RateLimitError()</code> + giữ suất hạn mức ngày &amp; <code>moveToDelayed()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Rải việc &amp; Chịu lỗi lô</span><span class="lz-v">Phân trang Keyset (<code>WHERE id &gt; ?</code>) + checkpoint sống qua crash + <code>addBulk()</code> tất định + sổ cái SQLite tách lỗi vĩnh viễn <code>400</code> khỏi retry <code>503</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Điều phối &amp; Quan sát</span><span class="lz-v"><code>FlowProducer</code> + <code>ignoreDependencyOnFailure</code> + <code>moveToWaitingChildren(token)</code> + tiết lưu <code>updateProgress()</code> + gom tiến độ chiến dịch idempotent trên Redis <code>HASH</code>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — SQLite đơn tiến trình vs PostgreSQL đa container khi giữ suất hạn mức ngày.</strong> Trong <code>02-loi-giai-chuan.mjs</code>, lời gọi <code>node:sqlite</code> chạy đồng bộ trên cùng một vòng lặp sự kiện Node nên cặp lệnh kiểm <code>COUNT(*)</code> và chèn <code>'RESERVING'</code> không bị xen ngang giữa hai job chạy song song trong cùng một tiến trình. Khi đưa lên production với nhiều container worker dùng chung PostgreSQL, bạn bắt buộc phải bọc bước kiểm-và-giữ-suất trong một giao dịch (ví dụ khoá dòng đếm ngày bằng <code>SELECT ... FOR UPDATE</code>) hoặc dùng một kịch bản Lua nguyên tử trên Redis để hai container không cùng lấy mất suất cuối cùng của ngày.</p></div>

<h3>🚀 Thử thách thêm (cho người muốn đào sâu)</h3>
<ol>
  <li><strong>Cố tình phá điều kiện tiên quyết <code>setGlobalRateLimit</code>:</strong> Trong bản sao của <code>02-loi-giai-chuan.mjs</code>, tạm ẩn dòng <code>await qMail.setGlobalRateLimit(4, 350)</code> trong khi vẫn giữ nguyên <code>qMail.rateLimit(waitMs)</code> và <code>Worker.RateLimitError()</code>. Quan sát cảnh <code>wMailB</code> lao thẳng qua khoảng nghỉ và gây thêm bão <code>HTTP 429</code> — tự mắt chứng kiến vì sao <code>getRateLimitTTL.lua</code> đòi hỏi phải cấu hình limiter trước.</li>
  <li><strong>Kích hoạt bẫy vượt mặt của <code>priority: 0</code>:</strong> Ở Sửa 3B, đổi <code>priority: Math.max(1, pending)</code> thành <code>priority: pending - 1</code> để job đầu mỗi tenant nhận <code>priority: 0</code>, rồi in ra <code>await qStd.getCountsPerPriority([0, 1, 2, 3])</code>. Xem job <code>priority: 0</code> nhảy thẳng vào <code>:wait</code> thay vì <code>:prioritized</code> và chen lên trước cả <code>priority: 1</code>.</li>
  <li><strong>Thay <code>ignoreDependencyOnFailure</code> bằng <code>continueParentOnFailure</code> trên luồng chiến dịch:</strong> Ở Sửa 5B, cho lô 1–3 ngủ <code>120ms</code> còn lô 4 hỏng ngay với <code>continueParentOnFailure: true</code> và quan sát chuyện gì xảy ra khi cha cố kết thúc lúc các lô anh em vẫn đang <code>active</code> (so lại với Kịch bản E2 của Demo 2 trong Bài 5.1!).</li>
</ol>

<h3>🛠 Mốc dự án 5 — Luồng nhiều bước, giới hạn tần suất, làn công bằng &amp; chiến dịch chia lô</h3>
<p>Bây giờ hãy áp trọn bốn trụ cột của Chương 5 vào đề tài dự án xuyên suốt bạn đã chọn ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bài 0.8</a>, xây tiếp ngay trên mã nguồn <a href="/courses/background-jobs/learn?lessonSlug=job-4-5-lab">Mốc dự án 4</a> (nhãn <code>milestone-4</code>). Tìm đề tài của bạn trong bảng dưới; đề tài tự chọn áp dụng đúng 4 yêu cầu chung.</p>

<table>
  <thead><tr><th>Đề tài dự án xuyên suốt</th><th>Phần bạn bổ sung ở Mốc 5</th></tr></thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Khuyên dùng)</strong></td><td>Thêm luồng <code>FlowProducer</code> xác nhận đặt phòng lab (kiểm ảnh minh chứng + tin SMS tuỳ chọn có <code>ignoreDependencyOnFailure</code>); áp <code>setGlobalRateLimit</code> + xử lý <code>429</code> động cho email gọi ra; tách làn <code>interactive</code> (OTP/xác nhận đặt lịch) khỏi <code>campaign-chunks</code> kèm trần nạp theo khoa; dựng bộ phát thông báo bảo trì phòng lab bằng Keyset + sổ cái lỗi một phần + tiết lưu tiến độ.</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td>Điều phối trả kết quả xét nghiệm bằng luồng cha–con (dựng PDF + SMS báo tin tuỳ chọn); bảo vệ hạn mức nhà cung cấp SMS/email bằng <code>setGlobalRateLimit</code> + <code>Retry-After</code> + hoãn tràn hạn mức ngày; cô lập OTP hẹn khám khẩn khỏi bản tin sức khoẻ toàn phòng khám; chia lô thông báo tiêm chủng bằng Keyset Fan-Out, sổ cái bệnh nhân và tiến độ tiết lưu.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td>Chạy chuẩn bị đơn hàng bằng <code>FlowProducer</code> (xuất hoá đơn PDF + nhãn vận chuyển + đồng bộ điểm thưởng tuỳ chọn); giới hạn tần suất gọi API hãng vận chuyển/email kèm tạm dừng <code>429</code>; tách làn xác nhận đơn khỏi làn xuất CSV hàng loạt của người bán bằng trần nạp theo shop + ưu tiên động; chia lô thông báo flash-sale có sổ cái chịu lỗi một phần.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td>Dựng quy trình cấp chứng chỉ bằng con động (<code>moveToWaitingChildren</code>) khi giảng viên chốt điểm; áp giới hạn tần suất email + hoãn tràn hạn mức ngày; tách OTP ghi danh khỏi xuất báo cáo lớp hàng loạt; phát thông báo khoá học bằng Keyset Fan-Out, sổ cái chống gửi trùng và gom tiến độ chiến dịch bằng Redis <code>HASH</code>.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td>Điều phối kiểm khói sau deploy bằng luồng cha–con (smoke-test + kiểm gói build + báo cáo Slack tuỳ chọn có <code>ignoreDependencyOnFailure</code>); áp rate limit + <code>429 Retry-After</code> cho webhook Slack/GitHub; cô lập cảnh báo sự cố khẩn khỏi bản tin tuần; chia lô ghi chú phát hành tới các nhóm bằng Keyset có checkpoint và tiết lưu tiến độ.</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td>Ánh xạ đủ 4 trụ cột Chương 5 (luồng cha–con có chính sách lỗi, rate limit gọi ra + <code>429</code>, tách làn Bulkhead + công bằng tenant, chia lô Keyset + sổ cái lỗi một phần + tiến độ tiết lưu) vào nghiệp vụ của bạn và ghi tài liệu tại <code>docs/flows-rate-limits-batching.md</code>.</td></tr>
  </tbody>
</table>

<h4>Bốn yêu cầu bắt buộc cho Mốc dự án 5</h4>
<ol>
  <li><strong>Luồng nhiều bước có chính sách lỗi con tường minh (<code>src/flows/</code>):</strong> Cài ít nhất một luồng <code>FlowProducer</code> chạy qua nhiều hàng đợi dùng chung một <code>prefix</code>, khai báo <code>ignoreDependencyOnFailure: true</code> (hoặc chính sách phù hợp có giải thích) kèm <code>getChildrenValues()</code> / <code>getIgnoredChildrenFailures()</code> để cha không bao giờ treo vô hạn ở <code>waiting-children</code>.</li>
  <li><strong>Giới hạn tần suất chiều gọi đi &amp; xử lý <code>429</code> động (<code>src/workers/mail.worker.ts</code>):</strong> Cấu hình <code>setGlobalRateLimit(max, duration)</code> cho API bên thứ ba, phân tích <code>Retry-After</code> theo RFC 9110 để gọi <code>queue.rateLimit(waitMs)</code> + ném <code>Worker.RateLimitError()</code> (có chốt <code>attemptsStarted</code>), phân loại <code>400/422</code> bằng <code>UnrecoverableError</code>, và hoãn tràn hạn mức ngày bằng <code>moveToDelayed()</code> + <code>DelayedError</code>.</li>
  <li><strong>Tách làn Bulkhead &amp; công bằng đa tenant (<code>src/queues/router.ts</code>):</strong> Tách làn tương tác khẩn khỏi làn bulk/chiến dịch nặng, cài Admission Control theo tenant phía server (<code>INCR</code> + Lua <code>SAFE_DECR_LUA</code>) kèm phạt ưu tiên động (<code>&gt;= 1</code>) cho làn dùng chung, và bổ sung lượt quét Priority Aging phân trang nếu có nhiều bậc ưu tiên.</li>
  <li><strong>Keyset Fan-Out, Sổ cái lỗi một phần &amp; Tiến độ tiết lưu (<code>src/workers/campaign.worker.ts</code>):</strong> Rải chiến dịch bằng Keyset + checkpoint + <code>addBulk()</code> với <code>jobId</code> tất định, lưu sổ cái chốt từng người trong SQL để retry không bao giờ gửi trùng, tiết lưu <code>updateProgress()</code>, gom tiến độ toàn chiến dịch bằng Redis <code>HASH</code>, và viết đủ <code>docs/flows-rate-limits-batching.md</code> + <code>scripts/verify-milestone-5.mjs</code>.</li>
</ol>

<h4>Ví dụ tối thiểu chạy được — đề tài mẫu “CourtSlot Notify” (Mốc 4 → Mốc 5)</h4>
<p class="note-ct">Nối tiếp trực tiếp từ Mốc 4 của đề tài mẫu đặt sân cầu lông (<code>chay/job-4-5-lab/03-moc-du-an-4-mau.mjs</code>), dưới đây là bản nâng cấp Mốc 5 chạy thật (<code>chay/job-5-5-lab/03-moc-du-an-5-mau.mjs</code>) trên cổng Redis <code>18644</code> và máy chủ mock email <code>18645</code>. Kịch bản nối liền luồng xác nhận biên lai đặt sân, làn email tương tác có giới hạn tần suất + phục hồi <code>429</code>, kiểm soát tiếp nhận theo CLB và chiến dịch giải cầu lông 100 hội viên chia 4 lô chịu lỗi một phần.</p>

<pre><code class="language-javascript">// chay/job-5-5-lab/03-moc-du-an-5-mau.mjs
// VÍ DỤ TỐI THIỂU CHẠY THẬT cho 🛠 Mốc dự án 5 — Đề tài mẫu: "CourtSlot Notify" (Đặt sân cầu lông).
// Tiếp nối trực tiếp Mốc 4 (chay/job-4-5-lab/03-moc-du-an-4-mau.mjs) bằng đủ 4 trụ cột Chương 5:
//   - FlowProducer đa queue cho đặt sân CS-901 (verify-receipt + optional-promo-sms có ignoreDependencyOnFailure)
//   - Global Rate Limit (setGlobalRateLimit) + phản ứng động HTTP 429 Retry-After trên làn court-interactive
//   - Bulkhead tách làn court-interactive khỏi court-campaign-chunks + Admission Control theo CLB
//   - Keyset Fan-Out 100 hội viên (4 lô x 25) + sổ cái partial failure + tiết lưu updateProgress() + gom tiến độ Redis HASH

import http from 'node:http';
import { DatabaseSync } from 'node:sqlite';
import { FlowProducer, Queue, UnrecoverableError, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18644;
const HTTP_PORT = 18645;
const PREFIX = 'courtslot-dev';
const sleep = (ms) =&gt; new Promise((res) =&gt; setTimeout(res, ms));

const guard = setTimeout(() =&gt; {
  console.error('[TIMEOUT] Script quá 16 giây — ép thoát');
  process.exit(1);
}, 16000);
guard.unref();

async function waitUntil(fn, timeoutMs = 4500) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() &lt; deadline) {
    if (await fn()) return;
    await sleep(30);
  }
}

function parseRetryAfterMs(headerVal, fallbackMs = 400) {
  const s = String(headerVal ?? '').trim();
  if (/^&#92;d+$/.test(s)) return Math.min(Math.max(Number(s) * 1000, 100), 60_000);
  const ts = Date.parse(s);
  return Number.isNaN(ts) ? fallbackMs : Math.min(Math.max(ts - Date.now(), 100), 60_000);
}

const SAFE_DECR_LUA = &#96;
  local v = redis.call('DECR', KEYS[1])
  if v &lt;= 0 then redis.call('DEL', KEYS[1]); return 0 end
  return v
&#96;;

function startMockProvider(port) {
  const stats = { ok: 0, limited429: 0, forcedDone: false };
  const server = http.createServer((req, res) =&gt; {
    let body = '';
    req.on('data', (c) =&gt; (body += c));
    req.on('end', () =&gt; {
      if (!stats.forcedDone &amp;&amp; stats.ok === 2) {
        stats.forcedDone = true;
        stats.limited429++;
        res.writeHead(429, { 'Content-Type': 'application/json', 'Retry-After': '1' });
        return res.end(JSON.stringify({ error: 'RATE_LIMITED' }));
      }
      stats.ok++;
      res.writeHead(200, { 'Content-Type': 'application/json' });
      res.end(JSON.stringify({ sent: true, id: stats.ok }));
    });
  });
  return new Promise((resolve) =&gt; {
    server.listen(port, '127.0.0.1', () =&gt; {
      resolve({
        url: &#96;http://127.0.0.1:&#36;{port}/mail&#96;,
        stats,
        close: () =&gt; new Promise((r) =&gt; server.close(() =&gt; r())),
      });
    });
  });
}

const db = new DatabaseSync(':memory:');
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const provider = await startMockProvider(HTTP_PORT);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
let flowProd;

try {
  db.exec(&#96;
    CREATE TABLE club_members (id INTEGER PRIMARY KEY, email TEXT NOT NULL);
    CREATE TABLE tournament_deliveries (campaign_id TEXT NOT NULL, member_id INTEGER NOT NULL, status TEXT NOT NULL, PRIMARY KEY (campaign_id, member_id));
  &#96;);
  const insMember = db.prepare('INSERT INTO club_members VALUES (?, ?)');
  db.exec('BEGIN');
  for (let i = 1; i &lt;= 100; i++) insMember.run(i, &#96;player&#36;{i}@courtslot.test&#96;);
  db.exec('COMMIT');

  // 1. FlowProducer đa queue cho đặt sân CS-901
  const qFlowDone = new Queue('court-flow-done', { connection: producerConn, prefix: PREFIX });
  const qMedia = new Queue('court-media', { connection: producerConn, prefix: PREFIX });
  const qPromo = new Queue('court-promo', { connection: producerConn, prefix: PREFIX });
  // 2. Hai làn tách biệt Bulkhead + Global Rate Limit trên làn tương tác
  const qInteractive = new Queue('court-interactive', { connection: producerConn, prefix: PREFIX });
  const qClubFair = new Queue('court-club-jobs', { connection: producerConn, prefix: PREFIX });
  // 3. Chiến dịch chia lô giải cầu lông (4 lô x 25) + cha tổng kết
  const qCampChunks = new Queue('court-campaign-chunks', { connection: producerConn, prefix: PREFIX });
  const qCampSummary = new Queue('court-campaign-summary', { connection: producerConn, prefix: PREFIX });
  queues.push(qFlowDone, qMedia, qPromo, qInteractive, qClubFair, qCampChunks, qCampSummary);

  await qInteractive.setGlobalRateLimit(4, 300);
  flowProd = new FlowProducer({ connection: producerConn, prefix: PREFIX });
  const redis = await qInteractive.client;

  let flowSummary = null;
  const wMedia = new Worker('court-media', async () =&gt; ({ receiptOk: true, url: 'r2://cs-901-receipt.webp' }), { connection: workerConn, prefix: PREFIX });
  const wPromo = new Worker('court-promo', async () =&gt; { throw new UnrecoverableError('SMS_PROMO_DOWN'); }, { connection: workerConn, prefix: PREFIX });
  const wFlowDone = new Worker('court-flow-done', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    const ignored = await job.getIgnoredChildrenFailures();
    flowSummary = { okChildren: Object.keys(vals).length, ignoredFails: Object.keys(ignored).length };
    return flowSummary;
  }, { connection: workerConn, prefix: PREFIX });

  const urgentWaits = [];
  const wInteractive = new Worker('court-interactive', async (job) =&gt; {
    if (job.attemptsStarted === 1) urgentWaits.push(Date.now() - job.data.enqueuedAt);
    const res = await fetch(provider.url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ to: job.data.to }),
    });
    if (res.status === 429) {
      await qInteractive.rateLimit(parseRetryAfterMs(res.headers.get('retry-after')));
      throw Worker.RateLimitError();
    }
    return { sent: true };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 2 });

  // Chiến dịch 100 hội viên: lô #2 có 1 lỗi vĩnh viễn 400 (#30) + 2 lỗi tạm 503 (#31, #32)
  const campKey = &#96;&#36;{PREFIX}:campaign:TOUR26&#96;;
  await redis.hset(campKey, 'status', 'RUNNING', 'sent', '0', 'permFail', '0', 'chunksDone', '0', 'chunksTotal', '4');
  const transient503 = new Set([31, 32]);
  const sentTracker = new Map();

  const wCampChunks = new Worker('court-campaign-chunks', async (job) =&gt; {
    const { campaignId, memberIds } = job.data;
    const retryIds = [];
    let processed = 0;
    for (const mid of memberIds) {
      processed++;
      const exists = db.prepare('SELECT status FROM tournament_deliveries WHERE campaign_id = ? AND member_id = ?').get(campaignId, mid);
      if (!exists) {
        await sleep(3); // giả lập độ trễ lô nền để chứng minh làn interactive vẫn nhanh
        if (mid === 30) {
          const ins = db.prepare("INSERT OR IGNORE INTO tournament_deliveries VALUES (?, ?, 'PERMANENT_FAIL')").run(campaignId, mid);
          if (ins.changes === 1) await redis.hincrby(campKey, 'permFail', 1);
        } else if (transient503.has(mid)) {
          transient503.delete(mid);
          retryIds.push(mid);
        } else {
          const ins = db.prepare("INSERT OR IGNORE INTO tournament_deliveries VALUES (?, ?, 'SENT')").run(campaignId, mid);
          if (ins.changes === 1) {
            await redis.hincrby(campKey, 'sent', 1);
            sentTracker.set(mid, (sentTracker.get(mid) ?? 0) + 1);
          }
        }
      }
      if (processed === 13 || processed === memberIds.length) {
        await job.updateProgress({ done: processed, total: memberIds.length, pct: Math.round((processed / memberIds.length) * 100) });
      }
    }
    if (retryIds.length &gt; 0) throw new Error(&#96;TRANSIENT_503_&#36;{retryIds.length}&#96;);
    await redis.hincrby(campKey, 'chunksDone', 1);
    return { settled: memberIds.length };
  }, { connection: workerConn, prefix: PREFIX, concurrency: 2 });

  const wCampSummary = new Worker('court-campaign-summary', async (job) =&gt; {
    const vals = await job.getChildrenValues();
    await redis.hset(campKey, 'status', 'COMPLETED', 'summaryChunks', String(Object.keys(vals).length));
    return { chunks: Object.keys(vals).length };
  }, { connection: workerConn, prefix: PREFIX });

  workers.push(wMedia, wPromo, wFlowDone, wInteractive, wCampChunks, wCampSummary);
  await Promise.all(workers.map((w) =&gt; w.waitUntilReady()));

  // Chạy 1: Flow đặt sân CS-901
  const bookingFlow = await flowProd.add({
    name: 'finalize-booking-notify',
    queueName: 'court-flow-done',
    data: { bookingId: 'CS-901' },
    children: [
      { name: 'verify-receipt', queueName: 'court-media', data: { bookingId: 'CS-901' } },
      { name: 'optional-promo-sms', queueName: 'court-promo', data: { bookingId: 'CS-901' }, opts: { attempts: 1, ignoreDependencyOnFailure: true } },
    ],
  });

  // Chạy 2: Keyset chia 100 hội viên thành 4 lô x 25 gắn dưới cha tournament-summary
  const chunkChildren = [];
  let lastId = 0;
  let chunkNo = 0;
  for (;;) {
    const rows = db.prepare('SELECT id FROM club_members WHERE id &gt; ? ORDER BY id ASC LIMIT 25').all(lastId);
    if (!rows.length) break;
    chunkNo++;
    lastId = rows[rows.length - 1].id;
    chunkChildren.push({
      name: &#96;tour-chunk-&#36;{chunkNo}&#96;,
      queueName: 'court-campaign-chunks',
      data: { campaignId: 'TOUR26', chunkNo, memberIds: rows.map((x) =&gt; x.id) },
      opts: { jobId: &#96;cs-tour26-chunk-&#36;{chunkNo}&#96;, attempts: 3, backoff: { type: 'fixed', delay: 40 }, ignoreDependencyOnFailure: true },
    });
  }
  const campFlow = await flowProd.add({
    name: 'tournament-summary',
    queueName: 'court-campaign-summary',
    data: { campaignId: 'TOUR26' },
    children: chunkChildren,
  });

  // Đẩy 4 email xác nhận khẩn đúng lúc 4 lô giải đấu đang chạy song song!
  await sleep(15);
  for (let i = 1; i &lt;= 4; i++) {
    await qInteractive.add('confirm-booking', { to: &#96;vip&#36;{i}@courtslot.test&#96;, enqueuedAt: Date.now() }, { attempts: 2 });
  }

  // Kiểm thử Admission Control theo CLB (trần 4 job chờ / CLB)
  let clubRejected = 0;
  const clubKey = &#96;&#36;{PREFIX}:club:pending:clb-cau-long-a&#96;;
  for (let i = 1; i &lt;= 6; i++) {
    const n = await redis.incr(clubKey);
    if (n &gt; 4) {
      await redis.eval(SAFE_DECR_LUA, 1, clubKey);
      clubRejected++;
    } else {
      await qClubFair.add('club-export', { i }, { priority: Math.max(1, n) });
    }
  }
  await redis.del(clubKey);

  await waitUntil(async () =&gt; {
    const bState = await (await qFlowDone.getJob(bookingFlow.job.id)).getState();
    const cState = await (await qCampSummary.getJob(campFlow.job.id)).getState();
    const ic = await qInteractive.getJobCounts('completed', 'failed');
    return bState === 'completed' &amp;&amp; cState === 'completed' &amp;&amp; ic.completed === 4;
  }, 4500);

  let dupSends = 0;
  for (const c of sentTracker.values()) if (c &gt; 1) dupSends += c - 1;
  const campHash = await redis.hgetall(campKey);
  const chunkEventsLen = await redis.xlen(&#96;&#36;{PREFIX}:court-campaign-chunks:events&#96;);
  const interCounts = await qInteractive.getJobCounts('completed', 'failed');

  console.log(&#96;[MỐC 5 · FLOW] booking=CS-901 | okChildren=&#36;{flowSummary.okChildren} | ignoredFails=&#36;{flowSummary.ignoredFails}&#96;);
  console.log(&#96;[MỐC 5 · LIMITER &amp; 429] completed=&#36;{interCounts.completed} | failed=&#36;{interCounts.failed} | http200=&#36;{provider.stats.ok} | http429=&#36;{provider.stats.limited429}&#96;);
  console.log(&#96;[MỐC 5 · BULKHEAD &amp; FAIR] urgentFirstPickMaxMs=&#36;{Math.max(...urgentWaits)}ms | clubAdmissionRejected=&#36;{clubRejected}&#96;);
  console.log(&#96;[MỐC 5 · BATCH &amp; TIẾN ĐỘ] status=&#36;{campHash.status} | sent=&#36;{campHash.sent} | permFail=&#36;{campHash.permFail} | dupSends=&#36;{dupSends} | chunks=&#36;{campHash.chunksDone}/&#36;{campHash.chunksTotal} | eventsLen=&#36;{chunkEventsLen}&#96;);
} finally {
  for (const w of workers) await w.close();
  if (flowProd) await flowProd.close();
  for (const q of queues) await q.close();
  await provider.close();
  await r.tat();
  db.close();
  console.log('[MỐC 5 · COURTSLOT] Tắt êm đúng thứ tự Worker -&gt; FlowProducer -&gt; Queue -&gt; HTTP -&gt; Redis -&gt; SQLite.');
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — một lần chạy):</p>
<div class="out">[MỐC 5 · FLOW] booking=CS-901 | okChildren=1 | ignoredFails=1
[MỐC 5 · LIMITER &amp; 429] completed=4 | failed=0 | http200=4 | http429=1
[MỐC 5 · BULKHEAD &amp; FAIR] urgentFirstPickMaxMs=10ms | clubAdmissionRejected=2
[MỐC 5 · BATCH &amp; TIẾN ĐỘ] status=COMPLETED | sent=99 | permFail=1 | dupSends=0 | chunks=4/4 | eventsLen=30
[MỐC 5 · COURTSLOT] Tắt êm đúng thứ tự Worker -&gt; FlowProducer -&gt; Queue -&gt; HTTP -&gt; Redis -&gt; SQLite.</div>

<p>Cấu trúc thư mục gợi ý sau Mốc 5:</p>
<pre><code class="language-text">your-capstone-repo/
├── src/
│   ├── queues/
│   │   ├── connection.ts       # maxRetriesPerRequest: 2 (producer) vs null (worker)
│   │   ├── queues.ts           # [M5] Dùng chung prefix + tách làn Bulkhead (interactive / standard / campaign / maintenance)
│   │   ├── router.ts           # [M5] Điều tuyến làn phía server + Admission Control theo tenant &amp; ưu tiên động
│   │   └── schedulers.ts       # [M4] syncJobSchedulers() tập trung + lượt quét Priority Aging
│   ├── flows/
│   │   └── booking-flow.ts     # [M5] Cây FlowProducer có chính sách lỗi con tường minh
│   ├── workers/
│   │   ├── mail.worker.ts      # [M5] setGlobalRateLimit + 429 Retry-After RFC 9110 + hoãn tràn hạn mức ngày
│   │   ├── campaign.worker.ts  # [M5] Keyset Fan-Out + Sổ cái lỗi một phần + tiết lưu updateProgress()
│   │   ├── reminder.worker.ts  # [M4] Nhắc lịch Phòng thủ 2 lớp + bộ đối soát Rolling Horizon
│   │   └── maintenance.worker.ts # [M4] Dọn lô + queue.clean() + sao lưu kiểm chứng + Kill Switch
│   └── db/
│       └── schema.sql          # [M5] dispatch_checkpoints, campaign_deliveries, email_ledger
├── scripts/
│   └── verify-milestone-5.mjs  # [M5] Tự kiểm flow, 429, bulkhead, fairness, keyset &amp; tiến độ
└── docs/
    └── flows-rate-limits-batching.md # [M5] Sơ đồ flow, hạn mức API, bảng làn &amp; phép tính cỡ lô</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mốc 0–2</span><span class="lz-t">Nền tảng &amp; Xử lý lỗi</span><span class="lz-d">Redis <code>noeviction</code>, payload mỏng, backoff tuỳ biến, DLQ ẩn PII, <code>AbortSignal</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 3</span><span class="lz-t">Idempotency &amp; Thứ tự</span><span class="lz-d"><code>processed_jobs</code> nguyên tử, gọi ngoài 3 pha, chống trùng 2 lớp, khoá lạc quan CAS.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 4</span><span class="lz-t">Cron, Nhắc lịch &amp; Ca đêm</span><span class="lz-d">Job Scheduler đa máy, múi giờ IANA, nhắc lịch Rolling Horizon, sao lưu kiểm chứng.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 5 (Hiện tại)</span><span class="lz-t">Luồng, Hạn mức, Công bằng &amp; Lô</span><span class="lz-d"><code>FlowProducer</code> có chính sách lỗi, <code>429</code> động, Bulkhead + trần tenant, Keyset chịu lỗi một phần &amp; tiến độ tiết lưu.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 6–9 &amp; Ch. 10</span><span class="lz-t">Outbox, Broker &amp; Vận hành</span><span class="lz-d">Transactional Outbox Postgres, so sánh RabbitMQ/SQS/Kafka, Docker Compose &amp; bảo vệ cuối khoá.</span></div>
</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 5)</strong></p><ul><li><code>scripts/verify-milestone-5.mjs</code> chứng minh sống cả 4 trụ cột: một job con tuỳ chọn hỏng không bao giờ làm cha kẹt ở <code>waiting-children</code>; một lần <code>429 Retry-After</code> tạm dừng hàng đợi mà không đốt <code>attemptsMade</code>; job tương tác khẩn luôn nhanh khi các lô chiến dịch đang chạy; và retry giữa lô tạo ra 0 lượt gửi trùng đồng thời cập nhật tiến độ chiến dịch sạch sẽ.</li><li><code>docs/flows-rate-limits-batching.md</code> ghi rõ các làn hàng đợi, ngân sách concurrency, khoảng đệm hạn mức API bên thứ ba, phép tính chọn cỡ lô và chính sách lỗi con của từng luồng.</li><li>Mọi tài nguyên đóng êm đúng thứ tự (<code>Worker → FlowProducer → Queue → HTTP → Redis → DB</code>), không bỏ lại bộ hẹn giờ hay tiến trình nền mồ côi.</li></ul></div>

<p><strong>📤 Nộp Mốc dự án 5:</strong> Đẩy mã nguồn lên GitHub, gắn thẻ chú thích <code>milestone-5</code> (<code>git tag -a milestone-5 -m "Milestone 5: flows, rate limits, fairness &amp; batching"</code>), rồi dán link commit kèm kết quả chạy <code>verify-milestone-5</code> vào README dự án của bạn.</p>

<h3>🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Một factory tạo Queue/Worker/FlowProducer dùng chung <code>prefix</code>:</strong> Đội kỹ thuật không bao giờ tự gõ <code>new FlowProducer(...)</code> hay <code>new Queue(...)</code> rải rác với <code>prefix</code> rời rạc; mọi đối tượng đi qua một hàm dựng tập trung bơm chung <code>prefix</code>, kết nối và tuỳ chọn giữ lịch sử (<code>removeOnComplete</code>/<code>removeOnFail</code>) để lệch prefix không bao giờ âm thầm làm mồ côi cây luồng cha–con.</li>
  <li><strong>Tách hàng đợi giới hạn tần suất theo nhà cung cấp và mức khẩn:</strong> Không bao giờ gom email OTP đặt lại mật khẩu chung hàng đợi giới hạn tần suất với chiến dịch bản tin 10.000 người — chỉ cần chiến dịch dính <code>429</code> gọi <code>queue.rateLimit(waitMs)</code> là cả hàng đợi đóng băng theo.</li>
  <li><strong>Runbook (sổ tay xử lý sự cố) cho luồng treo &amp; chiến dịch đứng hình:</strong> Đội vận hành chuẩn bị sẵn lệnh kiểm số lượng <code>waiting-children</code>, liệt kê con hỏng, chạy lại con lỗi tạm hoặc gọi <code>removeChildDependency()</code>, và đối chiếu Redis <code>HASH</code> tiến độ chiến dịch với sổ cái giao hàng trong SQL.</li>
  <li><strong>Danh sách kiểm 5 câu khi review PR cho mã Chương 5:</strong> Kỹ sư nhiều kinh nghiệm luôn hỏi: <em>"(1) Con này hỏng thì cha đi đâu? (2) Đã đặt global/worker limiter trước khi gọi <code>queue.rateLimit()</code> chưa? (3) Một người dùng lớn có thể bỏ đói OTP hoặc làm đầy RAM Redis không? (4) Nếu lô #2 sập giữa chừng rồi retry thì ai bị gửi trùng? (5) <code>updateProgress()</code> sẽ ghi bao nhiêu dòng mỗi giây vào stream <code>:events</code>?"</em></li>
</ul>

<h3>🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>(Intern / Fresher) Vì sao job cha của <code>FlowProducer</code> bị treo mãi ở trạng thái <code>waiting-children</code> khi một job con tuỳ chọn thất bại, và sửa thế nào?</strong>
    <br><em>Câu trả lời mẫu:</em> Mặc định BullMQ yêu cầu mọi con trong tập <code>:dependencies</code> phải hoàn thành thành công; con thất bại vẫn còn nằm chờ nên cha không bao giờ chuyển sang <code>:wait</code>. Gắn <code>ignoreDependencyOnFailure: true</code> cho con tuỳ chọn sẽ ghi lý do lỗi vào hash <code>:failed</code> của cha và tự mở khoá cha khi các con còn lại xong hết; lúc đó cha đọc kết quả thành công qua <code>getChildrenValues()</code> và đọc danh sách lỗi bị bỏ qua qua <code>getIgnoredChildrenFailures()</code>.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Tại sao không dùng luôn <code>Promise.all()</code> trong một job duy nhất thay cho <code>FlowProducer</code>? (Vì nếu bước 3 hỏng hoặc worker sập giữa chừng sẽ mất hết kết quả bước 1–2, chiếm giữ suất worker trong lúc chờ và không thể phân bổ bước nặng media sang cụm worker riêng.)
    <br><em>Lỗi trả lời hay gặp:</em> Tưởng đặt <code>removeOnFail: true</code> ở con sẽ tự mở khoá cha — hoặc nhắc hàm cũ đã đánh dấu bỏ <code>getFailedChildrenValues()</code> mà không biết <code>getIgnoredChildrenFailures()</code>.</li>
  <li><strong>(1–2 năm) Khi gọi API gửi email bên thứ ba trả về <code>HTTP 429</code> kèm <code>Retry-After</code>, vì sao ném <code>Error</code> thường lại gây hại và BullMQ 5 cung cấp cơ chế gì thay thế?</strong>
    <br><em>Câu trả lời mẫu:</em> Ném <code>Error</code> thường sẽ đốt sạch <code>attemptsMade</code> (làm job hợp lệ chết vĩnh viễn sau 2–3 lần thử) trong khi các worker anh em vẫn tiếp tục nã request gây bão 429. Thay vào đó, ta đặt limiter dùng chung (<code>setGlobalRateLimit</code>), phân tích <code>Retry-After</code>, gọi <code>await queue.rateLimit(waitMs)</code> để tạm dừng toàn bộ hàng đợi trên Redis, rồi ném <code>Worker.RateLimitError()</code> để trả job về đầu <code>:wait</code> mà không tăng <code>attemptsMade</code> (đồng thời chặn vòng lặp vô hạn bằng <code>job.attemptsStarted</code>).
    <br><em>Câu hỏi đào sâu "vì sao":</em> Chuyện gì xảy ra nếu gọi <code>queue.rateLimit(waitMs)</code> mà quên đặt <code>opts.limiter</code> lẫn <code>setGlobalRateLimit</code>? (Kịch bản Lua <code>getRateLimitTTL.lua</code> thấy <code>maxJobs == nil</code> nên bỏ qua kiểm tra TTL, khiến các worker anh em phớt lờ thời gian nghỉ.)
    <br><em>Lỗi trả lời hay gặp:</em> Viết <code>await sleep(retryAfterMs)</code> ngay trong hàm xử lý worker — làm kẹt suất concurrency và dễ hết hạn khoá lock dẫn tới stalled job.</li>
  <li><strong>(2–3 năm) Một khách hàng doanh nghiệp đổ 50.000 job xuất báo cáo vào hàng đợi BullMQ làm trễ toàn bộ email OTP của người dùng khác. Chỉ đặt <code>priority: 1</code> cho OTP có đủ không?</strong>
    <br><em>Câu trả lời mẫu:</em> Không đủ, vì ưu tiên tĩnh trong một hàng đợi vẫn vướng <em>non-preemptive blocking (chặn không cướp quyền)</em> khi các job nặng đã vào <code>active</code> chiếm hết suất worker, dính chung lệnh tạm dừng rate limit, và phình bộ nhớ/<code>ZSET</code>. Bước đầu tiên bắt buộc là <strong>tách làn Bulkhead</strong> (hàng đợi + cụm worker <code>interactive</code> riêng cho OTP, tách khỏi <code>bulk</code>). Bên trong một làn dùng chung nhiều tenant, kết hợp Admission Control (chặn trần job chờ theo tenant trên Redis) với phạt ưu tiên động (luôn <code>&gt;= 1</code>, tránh <code>0</code>) hoặc xoay vòng có trọng số, kèm quét Priority Aging để job ưu tiên thấp không bị bỏ đói.
    <br><em>Câu hỏi đào sâu "vì sao":</em> Tại sao khi gán ưu tiên động tuyệt đối không được để lọt <code>priority: 0</code>? (BullMQ đưa job <code>priority: 0</code> vào <code>:wait</code> và luôn bốc <code>:wait</code> trước <code>:prioritized</code>, nên <code>0</code> vô tình nhảy vượt mặt cả <code>priority: 1</code>.)
    <br><em>Lỗi trả lời hay gặp:</em> Đề xuất tạo riêng một cặp <code>Queue</code> + <code>Worker</code> cho từng <code>userId</code>, làm bùng nổ kết nối Redis và chi phí hỏi việc khi số người dùng tăng lên.</li>
  <li><strong>(3+ năm / Senior) Thiết kế dịch vụ gửi thông báo chiến dịch cho 100.000 người dùng chạy ổn định trên một VPS 6 GB RAM mà không gây tràn RAM (OOM) Node/Redis và không gửi trùng khi lô hỏng một phần.</strong>
    <br><em>Câu trả lời mẫu:</em> Dùng đường ống 3 chặng: (1) bộ rải Keyset Fan-Out (<code>WHERE id &gt; last_id ORDER BY id ASC LIMIT page</code>) lưu checkpoint trong PostgreSQL và nạp các lô vừa phải (ví dụ 25–50 người/lô) bằng <code>addBulk()</code> chia cụm kèm <code>jobId</code> tất định để crash xong nối tiếp gọn mà không tải cả 100.000 dòng lên RAM; (2) worker xử lý lô tra sổ cái giao hàng SQL (<code>PRIMARY KEY (campaign_id, user_id)</code>) để chốt lỗi vĩnh viễn <code>400</code> một lần, bỏ qua người đã <code>SENT</code> khi retry, chỉ ném lỗi chạy lại cho lỗi tạm <code>5xx</code> (kèm khoá idempotency với nhà cung cấp nếu hỗ trợ); (3) tiết lưu <code>updateProgress()</code> và cộng dồn Redis <code>HASH</code> theo đúng số dòng mới ghi từ SQL, kèm bước tổng kết chịu lỗi (không nhét hàng nghìn lô con vào một lệnh <code>FlowProducer.add()</code> khổng lồ duy nhất).
    <br><em>Câu hỏi đào sâu "vì sao":</em> Tại sao worker không nên gọi <code>job.updateProgress()</code> sau từng người trong lô 1.000 người? (Mỗi lần gọi đều chạy <code>HSET</code> và <code>XADD :events</code>; gọi dày đặc vừa tốn CPU Redis vừa đẩy trôi các sự kiện khác khỏi giới hạn mặc định ~10.000 dòng của stream.)
    <br><em>Lỗi trả lời hay gặp:</em> Nhồi 100.000 object người dùng vào payload một job duy nhất hoặc cho retry cả lô mà không có sổ cái theo từng người nhận.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy bản khởi đầu cố tình hỏng <code>node chay/job-5-5-lab/01-khoi-dau-hong.mjs</code> và đọc kỹ toàn bộ chỉ số trên cả 5 dòng <code>[FAIL]</code>.</li>
    <li>Chép <code>chay/job-5-5-lab/01-khoi-dau-hong.mjs</code> sang một tệp nháp (ví dụ <code>my-lab5.mjs</code>) rồi tự sửa đủ 5 mục <code>TODO</code> — chỉ đọc gợi ý 3 bậc từng bậc một khi thật sự kẹt — cho tới khi in ra <code>TỔNG KẾT: 5/5 PASS</code>.</li>
    <li>Chạy <code>node chay/job-5-5-lab/02-loi-giai-chuan.mjs</code> và so sánh với cách viết của bạn (đặc biệt là giữ suất hạn mức ngày đồng bộ trong SQLite, <code>SAFE_DECR_LUA</code>, <code>parseRetryAfterMs</code> và phục hồi Keyset checkpoint).</li>
    <li>Chạy ví dụ Mốc dự án 5 <code>node chay/job-5-5-lab/03-moc-du-an-5-mau.mjs</code>, rồi nâng cấp kho mã nguồn dự án xuyên suốt của riêng bạn, viết <code>docs/flows-rate-limits-batching.md</code> và gắn tag <code>milestone-5</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Tệp HackDay Hub bạn tự sửa in ra <code>TỔNG KẾT: 5/5 PASS</code> mà không sửa bất kỳ điều kiện chấm nào, <code>03-moc-du-an-5-mau.mjs</code> chạy ra <code>ignoredFails=1</code>, <code>failed=0</code>, <code>urgentFirstPickMaxMs</code> dưới 50ms, <code>dupSends=0</code>, và dự án xuyên suốt của bạn chạy xanh <code>verify-milestone-5</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">FlowProducer &amp; <code>waiting-children</code> (bộ tạo luồng &amp; chờ con)</span><span class="v">Công cụ của BullMQ nạp nguyên tử cây job cha–con qua nhiều hàng đợi để job cha tự chờ các job con xong mới chạy.</span></div>
  <div class="kv"><span class="k"><code>ignoreDependencyOnFailure</code> (bỏ qua phụ thuộc khi con lỗi)</span><span class="v">Tuỳ chọn job con giúp ghi nhận lỗi vào <code>:failed</code> của cha mà không làm kẹt cha, đọc lại qua <code>getIgnoredChildrenFailures()</code>.</span></div>
  <div class="kv"><span class="k">Dynamic Children (con sinh động — <code>moveToWaitingChildren</code>)</span><span class="v">Mẫu 2 pha (<code>DISCOVER → AGGREGATE</code>) ném <code>WaitingChildrenError</code> khi chỉ biết số lượng job con lúc đang chạy.</span></div>
  <div class="kv"><span class="k"><code>setGlobalRateLimit</code> &amp; <code>Worker.RateLimitError()</code> (hạn mức toàn cục &amp; lỗi tạm dừng)</span><span class="v">Lưu hạn mức dùng chung trong Redis <code>HASH :meta</code>, đi kèm tạm dừng động khi gặp <code>429</code> mà không đốt <code>attemptsMade</code>.</span></div>
  <div class="kv"><span class="k">Bulkhead Isolation (cô lập vách ngăn / hàng đợi riêng)</span><span class="v">Tách job tương tác khẩn khỏi job lô nặng sang các hàng đợi và cụm worker riêng để hàng xóm ồn ào không thể chặn OTP.</span></div>
  <div class="kv"><span class="k">Admission Control &amp; Priority Aging (kiểm soát tiếp nhận &amp; lão hoá ưu tiên)</span><span class="v">Chặn trần job chờ theo từng tenant ngay cửa nạp, đồng thời định kỳ nâng ưu tiên job chờ lâu bằng <code>changePriority()</code>.</span></div>
  <div class="kv"><span class="k">Keyset Fan-Out &amp; Partial Failure Ledger (rải việc theo con trỏ &amp; sổ cái lỗi một phần)</span><span class="v">Chia lô bằng <code>WHERE id &gt; ?</code> có checkpoint sống qua crash, kết hợp sổ cái SQL từng người nhận để retry không gửi trùng.</span></div>
  <div class="kv"><span class="k">Throttled Progress (tiết lưu tiến độ — <code>updateProgress</code>)</span><span class="v">Chỉ cập nhật tiến độ theo mốc lớn thay vì sau từng phần tử để không làm ngập stream <code>:events</code> của BullMQ trên Redis.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Luôn khai báo chính sách lỗi con tường minh (như <code>ignoreDependencyOnFailure: true</code>) cho mọi cây <code>FlowProducer</code>, và dùng <code>moveToWaitingChildren(token)</code> + <code>WaitingChildrenError</code> khi số con chỉ biết lúc chạy.</li>
  <li>Cấu hình <code>setGlobalRateLimit()</code> trước khi dùng lệnh dừng động <code>queue.rateLimit(waitMs)</code> + <code>Worker.RateLimitError()</code> cho <code>HTTP 429</code>, chặn lỗi <code>400/422</code> bằng <code>UnrecoverableError</code> và giữ suất hạn mức ngày đồng bộ trước khi gọi API ngoài.</li>
  <li>Cô lập lưu lượng khẩn khỏi lô nặng bằng hàng đợi riêng (Bulkhead) trước tiên, sau đó mới bổ sung Admission Control theo tenant, phạt ưu tiên động (<code>&gt;= 1</code>, tránh <code>0</code>) và Priority Aging phân trang cho làn dùng chung.</li>
  <li>Thay vòng lặp <code>OFFSET</code> bằng Keyset Fan-Out có checkpoint + <code>addBulk()</code> kèm <code>jobId</code> tất định, và dùng sổ cái SQL từng người nhận để thử lại lỗi một phần đạt đúng 0 lượt gửi trùng.</li>
  <li>Tiết lưu <code>job.updateProgress()</code> để không làm ngập stream <code>:events</code> của Redis, và gom tiến độ toàn chiến dịch idempotent vào một Redis <code>HASH</code> kết hợp job cha tổng kết bền lỗi.</li>
  <li>Sẵn sàng tự kiểm tra phản xạ Chương 5? Làm tiếp <a href="/courses/background-jobs/learn?lessonSlug=job-5-6-quiz">Bài kiểm tra Chương 5 (Bài 5.6)</a>, sau đó bước sang <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Chương 6 — Vấn đề ghi hai nơi (Bài 6.1)</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tra cứu đầy đủ Flows, <code>ignoreDependencyOnFailure</code>, rate limiting động, độ ưu tiên, <code>addBulk()</code> và tiến độ job.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn taskforcesh/bullmq (GitHub)</span><span class="lc-sub">Xem trực tiếp kịch bản Lua phía sau <code>FlowProducer</code>, <code>getRateLimitTTL.lua</code>, <code>moveJobFromPrioritizedToActive.lua</code> và <code>updateProgress-3.lua</code>.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu kịch bản Lua, Stream (<code>XLEN</code> / <code>MAXLEN</code>), Hash (<code>HINCRBY</code>), Sorted Set và chính sách <code>maxmemory-policy noeviction</code>.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Amazon SQS Developer Guide</span><span class="lc-sub">Đối chiếu các mẫu công bằng đa tenant trong BullMQ OSS với hàng đợi công bằng (fair queues) và chia lô trên SQS.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Tra cứu <code>node:sqlite</code>, <code>node:http</code> và hàm <code>fetch</code> dựng sẵn dùng xuyên suốt ba kịch bản trong bài lab này.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5",
      slug: "job-5-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 5: FlowProducer với 5 chính sách lỗi con và luồng động moveToWaitingChildren, bộ giới hạn tần suất BullMQ cùng bẫy queue.rateLimit() khi thiếu limiter và xử lý 429/hạn mức ngày, hàng đợi riêng Bulkhead với bẫy priority 0 và chia công bằng đa tenant bản OSS, rải lô Keyset với sổ cái lỗi một phần, và theo dõi tiến độ chiến dịch chống tràn stream :events.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.6 · Quiz</span>
<h2>Check whether flows, rate limits, fairness, and batching really stuck</h2>
<p class="lead">Eight production-style scenarios testing every lesson in Chapter 5: parent–child flows and dynamic children with <code>FlowProducer</code>, outbound rate limiting and dynamic HTTP <code>429</code> cooldowns, Bulkhead queue isolation and multi-tenant fairness in BullMQ 5 OSS, Keyset Fan-Out with partial-failure delivery ledgers, and campaign progress tracking without flooding <code>:events</code>. Reason from what BullMQ 5.81.6 Lua scripts and Redis actually execute rather than guessing from names.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 (12 minutes).</strong> Questions follow the exact order of Chapter 5 lessons (5.1 through 5.5). Two engineering instincts separate resilient async pipelines from midnight pages: (1) know what BullMQ 5's Lua scripts actually check in Redis — <code>queue.rateLimit()</code> is ignored if <code>maxJobs</code> is missing, <code>priority: 0</code> in <code>:wait</code> beats <code>priority: 1</code> in <code>:prioritized</code>, and <code>addBulk()</code> uses a non-atomic pipeline rather than <code>MULTI/EXEC</code>; and (2) isolate blast radius everywhere — split workloads into dedicated Bulkhead queues, guard Redis RAM with Admission Control, and back chunk retries with a database delivery ledger.</p>
</div>

<h3>Quick abbreviations &amp; terms</h3>
<p>Chapter 5 brings together BullMQ 5 Flow Lua scripts, outbound rate-limiter keys, multi-tenant scheduling, and chunked campaign tracking across all 8 questions below. Scan this quick legend before starting the timer:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>FlowProducer</code> &amp; <code>:waiting-children</code></span><span class="v">Enqueues a parent–child tree atomically via Redis <code>MULTI/EXEC</code>; the parent sits in ZSET <code>:waiting-children</code> with pending child keys in SET <code>:dependencies</code> and finished child return values copied into HASH <code>:processed</code> (read via <code>getChildrenValues()</code>) — like a restaurant combo tray waiting at the counter until every side dish arrives.</span></div>
  <div class="kv"><span class="k">5 Child Failure Policies</span><span class="v">Default freezes the parent in <code>:waiting-children</code> until <code>child.retry()</code> or <code>removeChildDependency()</code>; <code>failParentOnFailure</code> fails the parent; <code>ignoreDependencyOnFailure</code> waits for all siblings and records errors for <code>getIgnoredChildrenFailures()</code>; <code>removeDependencyOnFailure</code> silently drops the child; <code>continueParentOnFailure</code> wakes the parent immediately even while siblings are still pending/<code>:active</code>.</span></div>
  <div class="kv"><span class="k">Dynamic Children (<code>moveToWaitingChildren</code> + <code>WaitingChildrenError</code>)</span><span class="v">When child count is unknown upfront, run a persisted <code>DISCOVER → AGGREGATE</code> step machine, enqueue children with <code>parent: { id: job.id, queue: job.queueQualifiedName }</code>, call <code>await job.moveToWaitingChildren(token)</code>, and if <code>true</code>, <code>throw new WaitingChildrenError()</code> to release the Worker slot cleanly without burning <code>attemptsMade</code>.</span></div>
  <div class="kv"><span class="k">Outbound <code>limiter</code> &amp; <code>STRING :limiter</code></span><span class="v">All Workers on a queue share ONE Redis <code>STRING :limiter</code> counter incremented with <code>INCR</code> + <code>PEXPIRE</code> when a job starts (<code>prepareJobForProcessing.lua</code>) — like a single toll booth before a narrow bridge; because it is a fixed window, bursts straddling the window edge can hit up to 2×, so always leave headroom.</span></div>
  <div class="kv"><span class="k">Dynamic 429 (<code>queue.rateLimit()</code> + <code>Worker.RateLimitError()</code>)</span><span class="v">On HTTP <code>429</code>, parse <code>Retry-After</code> (seconds or RFC 9110 HTTP-date), call <code>queue.rateLimit(waitMs)</code> (writes <code>Number.MAX_SAFE_INTEGER</code> with <code>PX</code>), and <code>throw Worker.RateLimitError()</code> so BullMQ <code>RPUSH</code>es the job to the head of <code>:wait</code> without incrementing <code>attemptsMade</code> (only <code>attemptsStarted</code> rises — cap it!).</span></div>
  <div class="kv"><span class="k"><code>setGlobalRateLimit()</code> &amp; <code>HASH :meta</code></span><span class="v">Stores global <code>max</code> and <code>duration</code> in <code>HASH :meta</code> for hot runtime updates without restarting Workers — and ensures <code>maxJobs</code> is non-nil so sibling Workers actually honor <code>queue.rateLimit()</code>. Clear a stuck cooldown immediately with <code>queue.removeRateLimitKey()</code>.</span></div>
  <div class="kv"><span class="k">Noisy Neighbor &amp; Bulkhead (Dedicated Queues)</span><span class="v">When one heavy tenant or bulk export floods a shared FIFO queue and delays urgent OTPs (like one full-cart shopper blocking the only supermarket checkout lane). Fix first by splitting into Dedicated Queues (<code>interactive</code>, <code>standard</code>, <code>bulk</code>) with separate Workers — never one Queue+Worker per user.</span></div>
  <div class="kv"><span class="k"><code>priority: 0</code> (<code>:wait</code>) vs <code>:prioritized</code></span><span class="v">In BullMQ 5.81.6, omitted priority (<code>0</code>) lives in LIST <code>:wait</code> while <code>priority: 1..2097151</code> live in ZSET <code>:prioritized</code>. <code>fetchNextJob.lua</code> ALWAYS pops <code>:wait</code> BEFORE <code>:prioritized</code>, so an unprioritized job jumps ahead of <code>priority: 1</code>!</span></div>
  <div class="kv"><span class="k">Admission Control &amp; Priority Spoofing</span><span class="v">Fair scheduling cannot protect Redis RAM from a 50,000-job burst — think of Admission Control as a club bouncer capping how many guests can enter so the room never overflows: enforce a per-tenant pending cap at the API (returning HTTP <code>429</code>) and always derive <code>tenantId</code>/tier on the server so users cannot forge <code>priority: 1</code>.</span></div>
  <div class="kv"><span class="k">Dynamic Priority / WRR &amp; Priority Aging</span><span class="v">Two BullMQ 5 OSS fairness patterns inside a shared lane: Dynamic Priority Penalty (<code>priority = Math.max(1, pending)</code> + atomic Lua <code>SAFE_DECR_LUA</code>) or Two-Tier Weighted Round-Robin (per-tenant Redis <code>LIST</code> + atomic WRR Lua dispatcher — like a kitchen serving 3 VIP plates for every 1 standard plate in alternating turns so no table waits forever). Pair with paginated Priority Aging (<code>getPrioritized()</code> + <code>changePriority()</code>) to stop starvation.</span></div>
  <div class="kv"><span class="k"><code>addBulk()</code> Pipeline vs <code>MULTI/EXEC</code></span><span class="v"><code>Queue.addBulk()</code> calls <code>Job.createBulk()</code> over <code>client.pipeline()</code> — faster network round-trips than sequential <code>add()</code>, but NOT an atomic transaction; a crash mid-enqueue leaves partial jobs, so combine with deterministic <code>jobId</code>s and a DB checkpoint.</span></div>
  <div class="kv"><span class="k">Keyset Fan-Out</span><span class="v">Paginate large recipient lists with <code>WHERE id &gt; lastId ORDER BY id ASC LIMIT pageSize</code> (plus <code>snapshot_at</code>) into bounded chunks (e.g. 50 IDs/job) — like placing a bookmark at the last page you read instead of recounting from page 1 every time.</span></div>
  <div class="kv"><span class="k">Delivery Ledger (Partial Failure)</span><span class="v">Record each recipient in a DB Delivery Ledger (<code>SENT</code> / <code>PERMANENT_FAIL</code>) so chunk retries skip settled users and resend only transient <code>503</code> failures — like a courier's signed clipboard ticking off each delivered parcel so a retry trip never drops the same box twice.</span></div>
  <div class="kv"><span class="k"><code>updateProgress()</code> &amp; <code>:events</code> Cap (<code>10,000</code>)</span><span class="v">Every <code>job.updateProgress()</code> runs <code>HSET progress</code> + <code>XADD :events MAXLEN ~ maxEvents</code> (default <code>10,000</code>). Throttle progress calls (e.g. every ~5–10% or &gt;= 500 ms), avoid <code>removeOnComplete: true</code> when polling <code>getJob()</code>, and aggregate multi-chunk campaigns in a Redis <code>HASH</code> via <code>HINCRBY</code>.</span></div>
  <div class="kv"><span class="k"><code>UnrecoverableError</code> &amp; <code>DelayedError</code></span><span class="v">Special BullMQ 5 Worker control errors: throw <code>new UnrecoverableError()</code> to stop retrying permanent errors (like HTTP <code>400</code> invalid email) immediately; call <code>job.moveToDelayed(ts, token)</code> + throw <code>new DelayedError()</code> to defer work cleanly (e.g. daily quota reset) without burning <code>attemptsMade</code>.</span></div>
</div>

<h3>Self-check before you start</h3>
<p>Take 30 seconds to scan these five short checklists. If any point feels fuzzy, jump to the linked lesson before starting the timer:</p>

<h4>1. Parent–child flows &amp; dynamic children</h4>
<ul>
  <li>Trace the Redis keys created by <code>FlowProducer.add()</code> (<code>:waiting-children</code>, <code>:dependencies</code>, <code>:processed</code>) and compare all 5 child failure policies — especially why default freezes the parent and why <code>continueParentOnFailure</code> fails with <code>has pending dependencies</code> if a sibling is still <code>:active</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>).</li>
  <li>Build dynamic children with a persisted <code>DISCOVER → AGGREGATE</code> step machine, <code>parent: { id: job.id, queue: job.queueQualifiedName }</code>, <code>moveToWaitingChildren(token)</code>, and <code>throw new WaitingChildrenError()</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>).</li>
  <li>Avoid the 3 flow traps: bloating <code>HASH :processed</code> with large binary/base64 return values, losing <code>getFlow()</code> child nodes due to <code>removeOnComplete: true</code>, and mismatching <code>prefix</code> across <code>FlowProducer</code>/<code>Queue</code>/<code>Worker</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>).</li>
</ul>

<h4>2. Outbound rate limits, dynamic 429 &amp; daily quotas</h4>
<ul>
  <li>Explain how BullMQ's shared <code>STRING :limiter</code> fixed window behaves across multiple Workers (including up to 2× boundary bursts) and why throwing plain <code>Error</code> on HTTP <code>429</code> causes a retry storm (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>).</li>
  <li>Handle HTTP <code>429</code> properly by parsing <code>Retry-After</code> (seconds and RFC 9110 HTTP-date), calling <code>queue.rateLimit(waitMs)</code>, throwing <code>Worker.RateLimitError()</code>, and capping <code>job.attemptsStarted</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>).</li>
  <li>Catch the silent <code>queue.rateLimit()</code> no-limiter trap (<code>maxJobs = nil</code> in <code>getRateLimitTTL.lua</code>), update limits hot with <code>setGlobalRateLimit()</code> / <code>removeRateLimitKey()</code>, throw <code>UnrecoverableError</code> on HTTP <code>400</code>, and defer daily-quota overflow with <code>moveToDelayed()</code> + <code>DelayedError</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>).</li>
</ul>

<h4>3. Fairness, priorities &amp; multi-tenant isolation</h4>
<ul>
  <li>Explain why static <code>priority</code> inside one shared queue fails under noisy neighbors: <code>priority: 0</code> in <code>:wait</code> beats <code>priority: 1</code> in <code>:prioritized</code>, priority is non-preemptive, strict <code>ZPOPMIN</code> starves low-priority work, and bulk <code>429</code> pauses OTPs (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>).</li>
  <li>Design Dedicated Queues / Bulkhead by workload class (<code>interactive</code>, <code>standard</code>, <code>bulk</code>) instead of spawning a Queue+Worker per user (which explodes blocking Redis connections) (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>).</li>
  <li>Implement multi-tenant fairness in BullMQ 5 OSS with server-derived <code>tenantId</code>, Admission Control (stopping Redis OOM), Dynamic Priority Penalty (never <code>0</code>, atomic Lua decrement) or Two-Tier Weighted Round-Robin, plus paginated Priority Aging (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>).</li>
</ul>

<h4>4. Batching, partial failures &amp; campaign progress</h4>
<ul>
  <li>Compare the 3 batch strategies for 1,000 notifications (1 giant job vs 1,000 single jobs vs 20 chunks × 50) and explain why <code>Queue.addBulk()</code> uses <code>client.pipeline()</code> (fast, NOT atomic <code>MULTI/EXEC</code>) (<a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Lesson 5.4</a>).</li>
  <li>Build a crash-resumable Keyset Fan-Out Dispatcher (<code>WHERE id &gt; lastId</code> + <code>snapshot_at</code> + checkpoint + deterministic <code>jobId</code>) and a DB Delivery Ledger (<code>SENT</code> / <code>PERMANENT_FAIL</code>) so chunk retries skip settled users and only resend transient <code>503</code> failures (<a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Lesson 5.4</a>).</li>
  <li>Throttle <code>job.updateProgress()</code> so it does not flood the <code>:events</code> stream (default cap <code>10,000</code>), avoid <code>removeOnComplete: true</code> when polling <code>getJob()</code>, and aggregate campaign progress via Redis <code>HASH</code> <code>HINCRBY</code> + summary parent with <code>ignoreDependencyOnFailure: true</code> (or counter completion for thousands of chunks) (<a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Lesson 5.4</a>).</li>
</ul>

<h4>5. Production synthesis &amp; Lab 5 invariants</h4>
<ul>
  <li>Combine dynamic 2-phase Flows, <code>setGlobalRateLimit</code> + 429/daily quota, Bulkhead + Admission Control + Dynamic Priority + Priority Aging, Keyset Fan-Out + Delivery Ledger, and throttled progress + <code>COMPLETED_WITH_ERRORS</code> summary in one coherent system (<a href="/courses/background-jobs/learn?lessonSlug=job-5-5-lab">Lesson 5.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Trap 1 — three silent BullMQ 5 traps in Flows and Rate Limits (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>):</strong></p>
<ul>
  <li><strong><code>queue.rateLimit(waitMs)</code> is silently ignored if neither <code>opts.limiter</code> nor <code>setGlobalRateLimit()</code> is set:</strong> in <code>fetchNextJob.lua</code> + <code>getRateLimitTTL.lua</code>, <code>maxJobs</code> is <code>nil</code> so sibling Workers never read <code>PTTL :limiter</code> and keep hammering the 429'd API!</li>
  <li><strong><code>continueParentOnFailure: true</code> vs still-<code>:active</code> siblings:</strong> it wakes the parent immediately while other children may still be locked <code>:active</code>; <code>removeUnprocessedChildren()</code> only deletes waiting/delayed siblings, so returning fails the parent with <code>has pending dependencies</code> — use <code>ignoreDependencyOnFailure: true</code> when the parent should wait for all siblings and inspect failures.</li>
  <li><strong>Forgetting <code>throw new WaitingChildrenError()</code> after <code>moveToWaitingChildren(token)</code>:</strong> returning normally instead of throwing causes the Worker to call <code>moveToCompleted()</code> on a job that has already left <code>:active</code>.</li>
</ul>
</div>

<pre><code class="language-javascript">import { Queue, Worker, UnrecoverableError, WaitingChildrenError } from 'bullmq';
<span class="tok-comment">// Assume emailQueue = new Queue('email', { connection })</span>
<span class="tok-comment">// parseRetryAfterMs() is our custom helper written in Lesson 5.2</span>

<span class="tok-comment">// 1) Enable global limiter BEFORE relying on queue.rateLimit() on HTTP 429</span>
await emailQueue.setGlobalRateLimit(8, 1000);
<span class="tok-comment">// Inside Worker processor on HTTP 429 with Retry-After:</span>
if (res.status === 429) {
  if (job.attemptsStarted &gt;= 6) throw new UnrecoverableError('Too many 429 pauses');
  await emailQueue.rateLimit(parseRetryAfterMs(res.headers.get('retry-after')));
  throw Worker.RateLimitError(); <span class="tok-comment">// RPUSHes to :wait without incrementing attemptsMade</span>
}
<span class="tok-comment">// 2) Dynamic children: ALWAYS throw WaitingChildrenError when shouldWait is true</span>
const shouldWait = await job.moveToWaitingChildren(token);
if (shouldWait) throw new WaitingChildrenError();</code></pre>

<div class="pitfall co-tieu-de">
<p><strong>Trap 2 — three silent BullMQ 5 traps in Priority, Bulk Enqueue, and Progress (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Lesson 5.4</a>):</strong></p>
<ul>
  <li><strong><code>priority: 0</code> (omitted) jumps AHEAD of <code>priority: 1</code>:</strong> BullMQ puts <code>0</code> in LIST <code>:wait</code> and <code>1..2097151</code> in ZSET <code>:prioritized</code>, and <code>fetchNextJob.lua</code> ALWAYS pops <code>:wait</code> first — always pass <code>priority: Math.max(1, ...)</code> on every job in a prioritized queue!</li>
  <li><strong><code>Queue.addBulk()</code> uses <code>client.pipeline()</code>, NOT atomic <code>MULTI/EXEC</code>:</strong> a crash mid-enqueue leaves partial chunks in Redis — pair chunked <code>addBulk()</code> with deterministic <code>jobId</code>s and a persisted Keyset checkpoint.</li>
  <li><strong>Calling <code>job.updateProgress()</code> on every single item floods <code>:events</code>:</strong> each call runs <code>HSET</code> + <code>XADD :events MAXLEN ~ 10000</code>, evicting older <code>completed</code>/<code>failed</code> events — throttle progress updates and aggregate multi-chunk campaigns in a Redis <code>HASH</code> via <code>HINCRBY</code>.</li>
</ul>
</div>

<pre><code class="language-javascript">import { Queue, FlowProducer } from 'bullmq';
<span class="tok-comment">// Assume standardQueue, chunkQueue are Queue instances and flowProducer = new FlowProducer({ connection })</span>

<span class="tok-comment">// 1) Never assign priority: 0 inside a prioritized queue (clamp to &gt;= 1)</span>
const priority = Math.max(1, pendingForTenant);
await standardQueue.add('notify', payload, { priority });

<span class="tok-comment">// 2) Standalone chunked addBulk() with deterministic jobId (no parent =&gt; no ignoreDependencyOnFailure)</span>
await chunkQueue.addBulk(chunks.map((c) =&gt; ({
  name: 'send-chunk',
  data: { campaignId, chunkNo: c.no, userIds: c.ids },
  opts: { jobId: 'camp-' + campaignId + '-chunk-' + c.no }
})));

<span class="tok-comment">// 3) When wiring chunks under a summary parent, use FlowProducer so ignoreDependencyOnFailure applies</span>
await flowProducer.add({
  name: 'summary',
  queueName: 'campaigns',
  data: { campaignId },
  children: chunks.map((c) =&gt; ({
    name: 'send-chunk',
    queueName: 'chunks',
    data: { campaignId, chunkNo: c.no, userIds: c.ids },
    opts: { jobId: 'camp-' + campaignId + '-chunk-' + c.no, ignoreDependencyOnFailure: true }
  }))
});</code></pre>

<h3>Chapter 5 recap in one flow</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 5.1</span><span class="lz-t">Coordinate parent–child flows</span><span class="lz-d">Use FlowProducer for atomic small/medium trees, pick the right child failure policy (ignoreDependencyOnFailure for partial summaries), use moveToWaitingChildren + WaitingChildrenError for dynamic children, and keep :processed tiny.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 5.2</span><span class="lz-t">Protect third-party APIs</span><span class="lz-d">Share a single Redis :limiter via setGlobalRateLimit(), handle HTTP 429 dynamically with Retry-After + queue.rateLimit() + Worker.RateLimitError() + attemptsStarted cap, throw UnrecoverableError on 400, and defer daily quotas with moveToDelayed().</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 5.3</span><span class="lz-t">Isolate &amp; share fairly</span><span class="lz-d">Split workloads into Dedicated Queues (Bulkhead), enforce server-side Admission Control to prevent Redis OOM, never mix priority: 0 with prioritized jobs, and apply Dynamic Priority Penalty or Weighted Round-Robin + Priority Aging in OSS.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · 5.4</span><span class="lz-t">Batch &amp; track at scale</span><span class="lz-d">Stream recipients with a Keyset Fan-Out Dispatcher + checkpoint + chunked addBulk() (50 IDs/chunk), isolate partial failures via a DB Delivery Ledger, throttle updateProgress(), and aggregate campaign progress in a Redis HASH.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · 5.5</span><span class="lz-t">Prove all 5 invariants together</span><span class="lz-d">Verify 2-phase Flows, 429/daily-quota discipline, OTP Bulkhead + OSS fairness, zero-duplicate partial retries, and clean campaign finalization in Lab 5 and Milestone 5.</span></div>
</div>

<h4>Batch data flow: Dispatcher → addBulk → Worker → Ledger → HINCRBY</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Dispatcher</span><span class="lz-t">Keyset scan &amp; checkpoint</span><span class="lz-d">Reads recipients page by page (WHERE id &gt; lastId + snapshot_at), slices 50-ID chunks, and saves last_enqueued_id in the DB.</span></div>
  <div class="lz-step"><span class="lz-k">2. addBulk()</span><span class="lz-t">Pipelined chunk enqueue</span><span class="lz-d">Sends chunks over Redis pipeline with deterministic jobIds so a crash-recovery restart never creates duplicate chunks.</span></div>
  <div class="lz-step"><span class="lz-k">3. Worker</span><span class="lz-t">Send &amp; isolate transient errors</span><span class="lz-d">Processes 50 recipients per chunk, skips settled rows, logs HTTP 400 once, and throws only for transient 503 retries.</span></div>
  <div class="lz-step"><span class="lz-k">4. Ledger</span><span class="lz-t">DB delivery truth</span><span class="lz-d">Records SENT or PERMANENT_FAIL per recipient in PostgreSQL/SQLite so retries never email the same person twice.</span></div>
  <div class="lz-step"><span class="lz-k">5. HINCRBY</span><span class="lz-t">Campaign progress HASH</span><span class="lz-d">Increments campaign totals in one Redis HASH by exact ledger insert deltas, powering live progress bars without flooding :events.</span></div>
</div>

<h3>How companies handle this in production</h3>
<div class="note-ct">
<p><strong>When reviewing multi-step flows, third-party API integrations, and bulk notification pipelines in real Node.js services, backend teams enforce four non-negotiable guardrails:</strong></p>
<ul>
  <li><strong>One shared queue factory for <code>prefix</code>, bounded retention, and thin payloads:</strong> Centralize Redis connection and <code>prefix</code> across <code>FlowProducer</code>, <code>Queue</code>, and <code>Worker</code> so flows never split silently; store binary artifacts in object storage (like Cloudflare R2 on <code>cuongthai.com</code>) so <code>HASH :processed</code> stays tiny; and never put thousands of children into a single <code>FlowProducer.add()</code> <code>MULTI/EXEC</code>.</li>
  <li><strong>Separate rate-limited queues per provider and urgency tier:</strong> Give each third-party API key and urgency class its own queue (so bulk HTTP <code>429</code> pauses never freeze login OTPs), leave headroom below the provider cap for fixed-window boundary bursts, and keep a runbook command for <code>removeRateLimitKey()</code> and <code>setGlobalRateLimit()</code>. Also enforce non-prod email sandboxes (preventing real bounces like <code>cuongthai.com</code>'s 10/10/2026 dev-email incident).</li>
  <li><strong>Bulkhead lanes + Admission Control before any fair scheduler:</strong> Real incidents — Scribd Engineering (21/12/2020, bulk jobs starving the shared Sidekiq <code>default</code> queue for ~6 hours) and Slack Engineering (06/12/2017, updated 06/2020, Redis RAM backlog stalling even dequeue) — prove that lane separation and per-tenant pending caps come first; fair scheduling inside a lane comes second.</li>
  <li><strong>Resumable fan-out + ledger-backed retries + campaign-level observability:</strong> Use Keyset pagination (see <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">Cursor Pagination</a>) with persisted checkpoints for dispatching, DB delivery ledgers for zero-duplicate partial retries, and throttled progress + Redis <code>HASH</code> counters (updated by exact DB insert deltas) for live dashboards.</li>
</ul>
</div>

<h3>What interviewers will ask</h3>
<p>Three high-frequency backend interview questions directly anchored in Chapter 5 — practice delivering each answer crisply:</p>
<ul>
  <li><strong>"You remove <code>opts.limiter</code> from your BullMQ Workers because you only want to pause on HTTP <code>429</code> using <code>queue.rateLimit(5000)</code> + <code>Worker.RateLimitError()</code>. Why do your other Workers keep firing requests?"</strong> — Because in BullMQ 5's <code>fetchNextJob.lua</code> and <code>getRateLimitTTL.lua</code>, the rate-limit check only runs when <code>maxJobs</code> is configured (via <code>opts.limiter.max</code> or <code>queue.setGlobalRateLimit(max, duration)</code>); if both are absent, <code>maxJobs</code> is <code>nil</code> and sibling Workers ignore <code>:limiter</code> completely. Always set <code>setGlobalRateLimit()</code> (which also allows hot updates) and guard <code>job.attemptsStarted</code> against infinite 429 loops.</li>
  <li><strong>"Why isn't setting <code>priority: 1</code> on OTP emails inside a single shared queue enough to protect them from a noisy tenant submitting 10,000 bulk jobs?"</strong> — Four reasons: (1) any job that forgets <code>priority</code> defaults to <code>0</code> in <code>:wait</code>, which BullMQ pops BEFORE <code>priority: 1</code> in <code>:prioritized</code>; (2) priority is non-preemptive (cannot interrupt an already-<code>:active</code> heavy job); (3) strict priority starves lower-priority work under continuous load; and (4) a single queue shares HTTP <code>429</code> pauses and Redis RAM blast radius. Fix it with Dedicated Queues (Bulkhead) + Admission Control first, then OSS fairness (Dynamic Priority Penalty or WRR + Aging) inside the shared lane.</li>
  <li><strong>"How do you send 10,000 notifications reliably when 20 recipients have invalid emails (HTTP 400), 15 hit transient 503s, and the Worker crashes halfway through?"</strong> — Dispatch via a Keyset Fan-Out Dispatcher with a persisted checkpoint and chunked <code>addBulk()</code> (e.g. 50 IDs/chunk, deterministic <code>jobId</code>s, knowing <code>addBulk()</code> is a non-atomic pipeline). Inside each chunk, record every recipient in a DB Delivery Ledger (<code>SENT</code> / <code>PERMANENT_FAIL</code>): log <code>400</code> once without retrying, throw to retry ONLY the <code>503</code> recipients (skipping settled rows so nobody gets emailed twice, backed by provider idempotency keys), throttle <code>updateProgress()</code> so <code>:events</code> does not overflow, and aggregate campaign totals in a Redis <code>HASH</code> using exact ledger deltas.</li>
</ul>

<p>Once you hit at least 7/8 and review the explanation for every question that made you pause, continue to Chapter 6 starting with Lesson 6.1 — The dual-write problem to solve the reliability gap between PostgreSQL writes and BullMQ enqueues using the Transactional Outbox pattern and Sagas.</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Authoritative reference for Flows (FlowProducer, child failure options, dynamic children), Rate Limiting, Priorities, addBulk(), and Job Progress.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Repository (taskforcesh/bullmq)</span><span class="lc-sub">Inspect the exact BullMQ 5.81.6 implementation: moveChildFromDependenciesIfNeeded.lua, fetchNextJob.lua, getRateLimitTTL.lua, updateProgress-3.lua, and flow-producer.js.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Redis pipelining vs MULTI/EXEC transactions, Lua scripting, ZSET/LIST/HASH structures, and Stream XADD MAXLEN ~ trimming.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon SQS Developer Guide</span><span class="lc-sub">Cloud reference for multi-tenant noisy-neighbor mitigation (including SQS fair queues) and comparing managed queue fairness against BullMQ 5 OSS patterns.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.6 · Kiểm tra</span>
<h2>Kiểm tra xem luồng cha–con, giới hạn tần suất, công bằng và chia lô đã thật sự chắc chưa</h2>
<p class="lead">Tám câu hỏi tình huống sát thực tế kiểm tra trọn bộ kiến thức Chương 5: luồng cha–con và con động với <code>FlowProducer</code>, giới hạn tần suất gọi API ngoài và xử lý HTTP <code>429</code> động, tách hàng đợi riêng (Bulkhead) cùng chia công bằng đa tenant trên BullMQ 5 OSS, rải lô Keyset kèm sổ cái lỗi một phần, và theo dõi tiến độ chiến dịch không làm tràn stream <code>:events</code>. Hãy suy luận từ đúng script Lua BullMQ 5.81.6 và Redis chạy thật thay vì đoán theo tên hàm.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu (12 phút).</strong> Các câu hỏi đi đúng thứ tự các bài trong Chương 5 (từ Bài 5.1 tới Bài 5.5). Hai phản xạ kỹ thuật phân biệt hệ thống chạy nền vững tay với những đêm bị gọi dậy xử lý sự cố là: (1) hiểu rõ script Lua của BullMQ 5 thật sự kiểm gì trong Redis — <code>queue.rateLimit()</code> bị phớt lờ nếu thiếu <code>maxJobs</code>, <code>priority: 0</code> trong <code>:wait</code> vượt mặt <code>priority: 1</code> trong <code>:prioritized</code>, và <code>addBulk()</code> dùng pipeline không nguyên tử chứ không phải <code>MULTI/EXEC</code>; và (2) khoanh vùng bán kính lỗi ở mọi tầng — tách làn Bulkhead, chặn tràn RAM Redis bằng Admission Control và chốt retry từng lô bằng sổ cái CSDL.</p>
</div>

<h3>Từ viết tắt &amp; thuật ngữ nhanh</h3>
<p>Chương 5 kết hợp nội bộ Lua của BullMQ Flow, khoá giới hạn tốc độ chiều gọi đi, lập lịch công bằng đa tenant và gom tiến độ chiến dịch lớn xuyên suốt 8 câu hỏi bên dưới. Lướt qua bảng tra nhanh này một lượt trước khi bấm giờ:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>FlowProducer</code> &amp; <code>:waiting-children</code> (Bộ tạo luồng cha–con)</span><span class="v">Nạp cả cây cha–con nguyên tử qua <code>MULTI/EXEC</code> của Redis; cha nằm chờ ở ZSET <code>:waiting-children</code> với danh sách con chưa xong ở SET <code>:dependencies</code> và kết quả con xong chép vào HASH <code>:processed</code> (đọc bằng <code>getChildrenValues()</code>) — giống khay combo ở quầy bếp chỉ bưng ra khi đủ hết các món phụ.</span></div>
  <div class="kv"><span class="k">5 chính sách lỗi job con (Child Failure Policies)</span><span class="v">Mặc định làm cha treo mãi ở <code>:waiting-children</code> tới khi gọi <code>child.retry()</code> hoặc <code>removeChildDependency()</code>; <code>failParentOnFailure</code> đánh hỏng cha; <code>ignoreDependencyOnFailure</code> đợi đủ con anh em rồi ghi lỗi cho <code>getIgnoredChildrenFailures()</code>; <code>removeDependencyOnFailure</code> bỏ thầm con lỗi; <code>continueParentOnFailure</code> đánh thức cha ngay dù con anh em còn đang chờ hoặc đang <code>:active</code>.</span></div>
  <div class="kv"><span class="k">Con động (<code>moveToWaitingChildren</code> + <code>WaitingChildrenError</code>)</span><span class="v">Khi lúc đầu chưa biết số job con, dùng máy trạng thái bền vững <code>DISCOVER → AGGREGATE</code>, nạp con với <code>parent: { id: job.id, queue: job.queueQualifiedName }</code>, gọi <code>await job.moveToWaitingChildren(token)</code>, và nếu trả <code>true</code> thì <code>throw new WaitingChildrenError()</code> để nhả slot Worker êm không đốt <code>attemptsMade</code>.</span></div>
  <div class="kv"><span class="k">Outbound <code>limiter</code> &amp; <code>STRING :limiter</code> (Giới hạn chiều gọi đi)</span><span class="v">Mọi Worker cùng hàng đợi dùng chung MỘT khoá Redis <code>STRING :limiter</code> tăng bằng <code>INCR</code> + <code>PEXPIRE</code> ngay lúc job bắt đầu (<code>prepareJobForProcessing.lua</code>) — giống một trạm thu phí duy nhất trước cây cầu hẹp; vì là cửa sổ cố định nên mép cửa sổ có thể vọt tải tới 2×, luôn cần chừa khoảng đệm.</span></div>
  <div class="kv"><span class="k">Xử lý 429 động (<code>queue.rateLimit()</code> + <code>Worker.RateLimitError()</code>)</span><span class="v">Khi gặp HTTP <code>429</code>, phân tích header <code>Retry-After</code> (số giây hoặc HTTP-date RFC 9110), gọi <code>queue.rateLimit(waitMs)</code> (ghi <code>Number.MAX_SAFE_INTEGER</code> kèm <code>PX</code>), và <code>throw Worker.RateLimitError()</code> để BullMQ <code>RPUSH</code> job về đầu <code>:wait</code> mà không tăng <code>attemptsMade</code> (chỉ tăng <code>attemptsStarted</code> — nhớ đặt trần!).</span></div>
  <div class="kv"><span class="k"><code>setGlobalRateLimit()</code> &amp; <code>HASH :meta</code> (Hạn mức toàn cục đổi nóng)</span><span class="v">Lưu <code>max</code> và <code>duration</code> toàn cục trong <code>HASH :meta</code> để đổi tốc độ lúc đang chạy không cần khởi động lại Worker — đồng thời đảm bảo <code>maxJobs</code> khác <code>nil</code> để Worker anh em thực sự tuân theo <code>queue.rateLimit()</code>. Dùng <code>queue.removeRateLimitKey()</code> để gỡ ngay cooldown bị kẹt.</span></div>
  <div class="kv"><span class="k">Noisy Neighbor &amp; Bulkhead (Hàng xóm ồn ào &amp; Vách ngăn hàng đợi riêng)</span><span class="v">Khi một người dùng hoặc lô báo cáo nặng chiếm kín hàng đợi FIFO chung khiến email OTP khẩn đứng chờ hàng phút (như một khách xe hàng đầy chặn quầy thu ngân duy nhất). Giải pháp gốc là tách Hàng đợi riêng (<code>interactive</code>, <code>standard</code>, <code>bulk</code>) với Worker riêng — tuyệt đối không tạo Queue+Worker theo từng user.</span></div>
  <div class="kv"><span class="k"><code>priority: 0</code> (<code>:wait</code>) vs <code>:prioritized</code></span><span class="v">Trong BullMQ 5.81.6, job bỏ trống <code>priority</code> (<code>0</code>) nằm ở LIST <code>:wait</code> còn <code>priority: 1..2097151</code> nằm ở ZSET <code>:prioritized</code>. <code>fetchNextJob.lua</code> LUÔN rút <code>:wait</code> TRƯỚC <code>:prioritized</code>, nên job quên đặt priority sẽ vượt mặt cả <code>priority: 1</code>!</span></div>
  <div class="kv"><span class="k">Admission Control &amp; Priority Spoofing (Kiểm soát đầu vào &amp; Giả mạo ưu tiên)</span><span class="v">Lập lịch công bằng không cứu nổi RAM Redis trước đợt bão 50.000 job — hãy hình dung Admission Control như bảo vệ cửa quán giới hạn số khách vào để phòng không bao giờ quá tải: chặn trần số job chờ theo từng tenant ngay ở API (trả HTTP <code>429</code>) và luôn xác định <code>tenantId</code>/hạng dịch vụ phía server để người dùng không giả mạo được <code>priority: 1</code>.</span></div>
  <div class="kv"><span class="k">Ưu tiên động / WRR &amp; Priority Aging (Chia công bằng OSS &amp; Lão hoá ưu tiên)</span><span class="v">Hai mẫu chia công bằng trên BullMQ 5 OSS trong cùng một làn: Ưu tiên phạt động (<code>priority = Math.max(1, pending)</code> + Lua nguyên tử <code>SAFE_DECR_LUA</code>) hoặc Weighted Round-Robin hai tầng (Redis <code>LIST</code> từng tenant + Lua WRR nguyên tử — như bếp luân phiên ra 3 đĩa bàn VIP rồi 1 đĩa bàn thường để không bàn nào bị bỏ đói). Ghép thêm Priority Aging phân trang (<code>getPrioritized()</code> + <code>changePriority()</code>) để chống bỏ đói.</span></div>
  <div class="kv"><span class="k"><code>addBulk()</code> Pipeline vs <code>MULTI/EXEC</code></span><span class="v"><code>Queue.addBulk()</code> gọi <code>Job.createBulk()</code> qua <code>client.pipeline()</code> — giảm mạnh vòng mạng so với <code>add()</code> lẻ, nhưng KHÔNG phải giao dịch nguyên tử; sập giữa chừng sẽ nạp dở, nên cần ghép <code>jobId</code> xác định cùng checkpoint CSDL.</span></div>
  <div class="kv"><span class="k">Keyset Fan-Out (Rải lô theo con trỏ khoá)</span><span class="v">Quét danh sách người nhận lớn bằng con trỏ <code>WHERE id &gt; lastId ORDER BY id ASC LIMIT pageSize</code> (kèm <code>snapshot_at</code>) thành các lô vừa tay (vd. 50 ID/job) — như kẹp dấu sách ngay trang vừa đọc để lật tiếp chứ không đếm lại từ trang 1 mỗi lần mở.</span></div>
  <div class="kv"><span class="k">Delivery Ledger (Sổ cái giao nhận xử lý lỗi một phần)</span><span class="v">Ghi kết quả từng người vào Sổ cái giao nhận CSDL (<code>SENT</code> / <code>PERMANENT_FAIL</code>) để khi lô chạy lại chỉ gửi bù các lỗi tạm <code>503</code> mà không gửi trùng người đã nhận — như sổ ký nhận của shipper đánh dấu từng khách đã giao xong để chuyến giao bù không giao đúp đơn cũ.</span></div>
  <div class="kv"><span class="k"><code>updateProgress()</code> &amp; Trần stream <code>:events</code> (<code>10.000</code>)</span><span class="v">Mỗi lệnh <code>job.updateProgress()</code> chạy <code>HSET progress</code> + <code>XADD :events MAXLEN ~ maxEvents</code> (mặc định <code>10.000</code>). Cần tiết lưu tần suất gọi (vd. mỗi ~5–10% hoặc &gt;= 500 ms), tránh <code>removeOnComplete: true</code> khi API polling <code>getJob()</code>, và gom tiến độ chiến dịch nhiều lô bằng Redis <code>HASH</code> qua <code>HINCRBY</code>.</span></div>
  <div class="kv"><span class="k"><code>UnrecoverableError</code> &amp; <code>DelayedError</code> (Ngoại lệ điều khiển Worker)</span><span class="v">Hai lớp lỗi đặc biệt của BullMQ 5: ném <code>new UnrecoverableError()</code> để dừng retry ngay với lỗi vĩnh viễn (như HTTP <code>400</code> sai email); gọi <code>job.moveToDelayed(ts, token)</code> + ném <code>new DelayedError()</code> để dời job sang mốc sau (như chờ mở lại hạn mức ngày) mà không đốt <code>attemptsMade</code>.</span></div>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Dành 30 giây rà nhanh 5 nhóm gạch đầu dòng dưới đây. Ý nào còn lờ mờ thì bấm mở đúng bài để ôn nhanh trước khi bấm giờ:</p>

<h4>1. Luồng cha–con và con động</h4>
<ul>
  <li>Đọc được các khoá Redis do <code>FlowProducer.add()</code> tạo ra (<code>:waiting-children</code>, <code>:dependencies</code>, <code>:processed</code>) và phân biệt đủ 5 chính sách lỗi con — đặc biệt vì sao mặc định làm cha treo và vì sao <code>continueParentOnFailure</code> văng lỗi <code>has pending dependencies</code> khi còn con anh em đang <code>:active</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>).</li>
  <li>Dựng được luồng con động bằng máy trạng thái bền vững <code>DISCOVER → AGGREGATE</code>, <code>parent: { id: job.id, queue: job.queueQualifiedName }</code>, <code>moveToWaitingChildren(token)</code> và <code>throw new WaitingChildrenError()</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>).</li>
  <li>Tránh được 3 bẫy luồng cha–con: làm phình <code>HASH :processed</code> bằng returnvalue nặng/base64, mất nút con trong <code>getFlow()</code> vì <code>removeOnComplete: true</code>, và lệch <code>prefix</code> giữa <code>FlowProducer</code>/<code>Queue</code>/<code>Worker</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>).</li>
</ul>

<h4>2. Giới hạn tần suất chiều gọi đi, 429 động và hạn mức ngày</h4>
<ul>
  <li>Giải thích được cách khoá dùng chung <code>STRING :limiter</code> theo cửa sổ cố định chạy qua nhiều Worker (kể cả cú vọt tải tới 2× ở mép cửa sổ) và vì sao ném <code>Error</code> thường lúc gặp HTTP <code>429</code> gây bão thử lại (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>).</li>
  <li>Xử lý chuẩn HTTP <code>429</code> bằng cách phân tích <code>Retry-After</code> (số giây và HTTP-date RFC 9110), gọi <code>queue.rateLimit(waitMs)</code>, ném <code>Worker.RateLimitError()</code> và đặt trần <code>job.attemptsStarted</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>).</li>
  <li>Bắt gọn bẫy ngầm <code>queue.rateLimit()</code> khi thiếu limiter (<code>maxJobs = nil</code> trong <code>getRateLimitTTL.lua</code>), đổi hạn mức nóng bằng <code>setGlobalRateLimit()</code> / <code>removeRateLimitKey()</code>, ném <code>UnrecoverableError</code> cho HTTP <code>400</code> và dời phần tràn hạn mức ngày bằng <code>moveToDelayed()</code> + <code>DelayedError</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>).</li>
</ul>

<h4>3. Công bằng, ưu tiên và cô lập đa tenant</h4>
<ul>
  <li>Giải thích được vì sao đặt <code>priority</code> tĩnh trong một hàng đợi chung vẫn thất bại trước hàng xóm ồn ào: <code>priority: 0</code> trong <code>:wait</code> vượt mặt <code>priority: 1</code> trong <code>:prioritized</code>, priority không ngắt ngang job đang chạy, <code>ZPOPMIN</code> cứng gây bỏ đói việc ưu tiên thấp, và <code>429</code> ở làn bulk đóng băng luôn OTP (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>).</li>
  <li>Thiết kế Hàng đợi riêng (Bulkhead) theo nhóm tải (<code>interactive</code>, <code>standard</code>, <code>bulk</code>) thay vì tạo Queue+Worker riêng theo từng người dùng (gây bùng nổ kết nối chặn chờ Redis) (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>).</li>
  <li>Cài đặt chia công bằng đa tenant trên BullMQ 5 OSS gồm xác định <code>tenantId</code> phía server, Admission Control (chặn tràn RAM Redis), Ưu tiên phạt động (không bao giờ dùng <code>0</code>, giảm bộ đếm bằng Lua nguyên tử) hoặc Weighted Round-Robin hai tầng, kèm Priority Aging phân trang (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>).</li>
</ul>

<h4>4. Chia lô, lỗi một phần và theo dõi tiến độ chiến dịch</h4>
<ul>
  <li>So sánh được 3 chiến lược gửi 1.000 thông báo (1 job khổng lồ vs 1.000 job lẻ vs 20 lô × 50) và hiểu vì sao <code>Queue.addBulk()</code> dùng <code>client.pipeline()</code> (nhanh, KHÔNG phải <code>MULTI/EXEC</code> nguyên tử) (<a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Bài 5.4</a>).</li>
  <li>Dựng được Keyset Fan-Out Dispatcher chạy tiếp qua crash (<code>WHERE id &gt; lastId</code> + <code>snapshot_at</code> + checkpoint + <code>jobId</code> xác định) và Sổ cái giao nhận CSDL (<code>SENT</code> / <code>PERMANENT_FAIL</code>) để retry lô bỏ qua người đã chốt và chỉ gửi lại lỗi tạm <code>503</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Bài 5.4</a>).</li>
  <li>Biết tiết lưu <code>job.updateProgress()</code> để không làm tràn stream <code>:events</code> (trần mặc định <code>10.000</code>), tránh <code>removeOnComplete: true</code> khi polling <code>getJob()</code>, và gom tiến độ toàn chiến dịch bằng Redis <code>HASH</code> <code>HINCRBY</code> + job cha tổng kết có <code>ignoreDependencyOnFailure: true</code> (hoặc kiểm bộ đếm khi có hàng nghìn lô) (<a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Bài 5.4</a>).</li>
</ul>

<h4>5. Tổng hợp thực chiến và các bất biến Lab 5</h4>
<ul>
  <li>Ghép trọn luồng con động 2 pha, <code>setGlobalRateLimit</code> + 429/hạn mức ngày, Bulkhead + Admission Control + Ưu tiên động + Aging, Keyset Fan-Out + Sổ cái giao nhận, và tiến độ tiết lưu + tổng kết <code>COMPLETED_WITH_ERRORS</code> thành một hệ thống thống nhất (<a href="/courses/background-jobs/learn?lessonSlug=job-5-5-lab">Bài 5.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy 1 — ba cái bẫy âm thầm trong Luồng cha–con và Giới hạn tần suất BullMQ 5 (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>):</strong></p>
<ul>
  <li><strong><code>queue.rateLimit(waitMs)</code> bị phớt lờ hoàn toàn nếu thiếu cả <code>opts.limiter</code> lẫn <code>setGlobalRateLimit()</code>:</strong> trong <code>fetchNextJob.lua</code> + <code>getRateLimitTTL.lua</code>, <code>maxJobs</code> bằng <code>nil</code> nên các Worker anh em bỏ qua <code>PTTL :limiter</code> và vẫn bắn thẳng vào API đang trả 429!</li>
  <li><strong><code>continueParentOnFailure: true</code> khi còn con anh em đang <code>:active</code>:</strong> cờ này đánh thức cha ngay trong lúc các con anh em vẫn có thể đang bị khoá <code>:active</code>; <code>removeUnprocessedChildren()</code> chỉ dọn được con đang waiting/delayed nên khi cha return hoàn tất, BullMQ đánh hỏng cha với lỗi <code>has pending dependencies</code> — hãy dùng <code>ignoreDependencyOnFailure: true</code> nếu muốn cha đợi đủ anh em rồi đọc lý do lỗi.</li>
  <li><strong>Quên <code>throw new WaitingChildrenError()</code> sau khi <code>moveToWaitingChildren(token)</code> trả <code>true</code>:</strong> gọi <code>return</code> bình thường thay vì ném lỗi này khiến Worker gọi <code>moveToCompleted()</code> trên một job đã rời trạng thái <code>:active</code>.</li>
</ul>
</div>

<pre><code class="language-javascript">import { Queue, Worker, UnrecoverableError, WaitingChildrenError } from 'bullmq';
<span class="tok-comment">// Giả sử emailQueue = new Queue('email', { connection })</span>
<span class="tok-comment">// parseRetryAfterMs() là hàm tự viết ở Bài 5.2</span>

<span class="tok-comment">// 1) Bật global limiter TRƯỚC KHI dựa vào queue.rateLimit() cho HTTP 429</span>
await emailQueue.setGlobalRateLimit(8, 1000);
<span class="tok-comment">// Trong processor Worker khi gặp HTTP 429 kèm Retry-After:</span>
if (res.status === 429) {
  if (job.attemptsStarted &gt;= 6) throw new UnrecoverableError('Too many 429 pauses');
  await emailQueue.rateLimit(parseRetryAfterMs(res.headers.get('retry-after')));
  throw Worker.RateLimitError(); <span class="tok-comment">// RPUSH về đầu :wait mà không tăng attemptsMade</span>
}
<span class="tok-comment">// 2) Con động: LUÔN ném WaitingChildrenError khi shouldWait === true</span>
const shouldWait = await job.moveToWaitingChildren(token);
if (shouldWait) throw new WaitingChildrenError();</code></pre>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy 2 — ba cái bẫy âm thầm trong Ưu tiên, Nạp hàng loạt và Tiến độ BullMQ 5 (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-5-4-batch">Bài 5.4</a>):</strong></p>
<ul>
  <li><strong><code>priority: 0</code> (bỏ trống) nhảy lên TRƯỚC cả <code>priority: 1</code>:</strong> BullMQ đặt <code>0</code> vào LIST <code>:wait</code> còn <code>1..2097151</code> vào ZSET <code>:prioritized</code>, và <code>fetchNextJob.lua</code> LUÔN rút <code>:wait</code> trước — luôn kẹp <code>priority: Math.max(1, ...)</code> cho mọi job trong hàng đợi có dùng ưu tiên!</li>
  <li><strong><code>Queue.addBulk()</code> dùng <code>client.pipeline()</code>, KHÔNG phải giao dịch nguyên tử <code>MULTI/EXEC</code>:</strong> sập giữa lúc nạp vẫn để lại lô nạp dở trong Redis — luôn ghép <code>addBulk()</code> chia cụm với <code>jobId</code> xác định và checkpoint Keyset lưu bền vững.</li>
  <li><strong>Gọi <code>job.updateProgress()</code> sau từng phần tử làm tràn <code>:events</code>:</strong> mỗi lần gọi chạy <code>HSET</code> + <code>XADD :events MAXLEN ~ 10000</code>, đẩy trôi các sự kiện <code>completed</code>/<code>failed</code> cũ hơn — hãy tiết lưu tần suất gọi và gom tiến độ toàn chiến dịch trong một Redis <code>HASH</code> bằng <code>HINCRBY</code>.</li>
</ul>
</div>

<pre><code class="language-javascript">import { Queue, FlowProducer } from 'bullmq';
<span class="tok-comment">// Giả sử standardQueue, chunkQueue là các Queue và flowProducer = new FlowProducer({ connection })</span>

<span class="tok-comment">// 1) Không bao giờ gán priority: 0 trong hàng đợi ưu tiên (luôn kẹp &gt;= 1)</span>
const priority = Math.max(1, pendingForTenant);
await standardQueue.add('notify', payload, { priority });

<span class="tok-comment">// 2) addBulk() độc lập với jobId xác định (không có cha =&gt; không gắn ignoreDependencyOnFailure)</span>
await chunkQueue.addBulk(chunks.map((c) =&gt; ({
  name: 'send-chunk',
  data: { campaignId, chunkNo: c.no, userIds: c.ids },
  opts: { jobId: 'camp-' + campaignId + '-chunk-' + c.no }
})));

<span class="tok-comment">// 3) Khi cần job cha tổng kết, dùng FlowProducer để ignoreDependencyOnFailure có tác dụng trên job con</span>
await flowProducer.add({
  name: 'summary',
  queueName: 'campaigns',
  data: { campaignId },
  children: chunks.map((c) =&gt; ({
    name: 'send-chunk',
    queueName: 'chunks',
    data: { campaignId, chunkNo: c.no, userIds: c.ids },
    opts: { jobId: 'camp-' + campaignId + '-chunk-' + c.no, ignoreDependencyOnFailure: true }
  }))
});</code></pre>

<h3>Ôn nhanh mạch Chương 5 trong một dòng chảy</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 5.1</span><span class="lz-t">Điều phối luồng cha–con</span><span class="lz-d">Dùng FlowProducer cho cây nhỏ/vừa nguyên tử, chọn đúng chính sách lỗi con (ignoreDependencyOnFailure để gom kết quả có lỗi), dùng moveToWaitingChildren + WaitingChildrenError cho con động và giữ :processed thật gọn.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 5.2</span><span class="lz-t">Bảo vệ API bên thứ ba</span><span class="lz-d">Dùng chung một :limiter trên Redis qua setGlobalRateLimit(), xử lý HTTP 429 động bằng Retry-After + queue.rateLimit() + Worker.RateLimitError() + trần attemptsStarted, ném UnrecoverableError cho 400 và dời hạn mức ngày bằng moveToDelayed().</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 5.3</span><span class="lz-t">Cô lập &amp; chia công bằng</span><span class="lz-d">Tách tải sang Hàng đợi riêng (Bulkhead), áp Admission Control phía server để chặn tràn RAM Redis, không trộn priority: 0 với job ưu tiên, và dùng Ưu tiên phạt động hoặc Weighted Round-Robin + Priority Aging trên bản OSS.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · 5.4</span><span class="lz-t">Chia lô &amp; bám tiến độ</span><span class="lz-d">Rải danh sách bằng Keyset Fan-Out Dispatcher + checkpoint + addBulk() chia cụm (50 ID/lô), xử lý lỗi một phần qua Sổ cái CSDL, tiết lưu updateProgress() và gom tiến độ chiến dịch trong Redis HASH.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · 5.5</span><span class="lz-t">Kiểm chứng trọn 5 bất biến</span><span class="lz-d">Xác minh luồng 2 pha, kỷ luật 429/hạn mức ngày, Bulkhead OTP + công bằng OSS, retry lỗi một phần không gửi trùng và chốt tổng kết sạch trong Lab 5 cùng Mốc dự án 5.</span></div>
</div>

<h4>Luồng dữ liệu xử lý lô: Dispatcher → addBulk → Worker → Sổ cái → HINCRBY</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Dispatcher</span><span class="lz-t">Quét Keyset &amp; lưu checkpoint</span><span class="lz-d">Đọc người nhận từng trang (WHERE id &gt; lastId + snapshot_at), cắt lô 50 ID và lưu mốc last_enqueued_id xuống CSDL.</span></div>
  <div class="lz-step"><span class="lz-k">2. addBulk()</span><span class="lz-t">Nạp lô qua pipeline</span><span class="lz-d">Đẩy cụm lô vào Redis bằng pipeline kèm jobId xác định để chạy lại sau sự cố không tạo lô trùng.</span></div>
  <div class="lz-step"><span class="lz-k">3. Worker</span><span class="lz-t">Gửi &amp; khoanh vùng lỗi tạm</span><span class="lz-d">Xử lý 50 người mỗi lô, bỏ qua người đã chốt, ghi HTTP 400 một lần và chỉ ném lỗi retry cho 503 tạm thời.</span></div>
  <div class="lz-step"><span class="lz-k">4. Sổ cái (Ledger)</span><span class="lz-t">Chốt trạng thái ở CSDL</span><span class="lz-d">Ghi SENT hoặc PERMANENT_FAIL cho từng người trong PostgreSQL/SQLite để lượt chạy lại không bao giờ gửi trùng.</span></div>
  <div class="lz-step"><span class="lz-k">5. HINCRBY</span><span class="lz-t">Gom tiến độ trong Redis HASH</span><span class="lz-d">Cộng tổng chiến dịch vào một Redis HASH theo đúng phần tăng thực tế từ sổ cái, cấp thanh tiến độ trực tiếp mà không làm tràn :events.</span></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<div class="note-ct">
<p><strong>Khi review luồng nhiều bước, gọi API bên thứ ba và chiến dịch gửi thông báo hàng loạt ở các dịch vụ Node.js thật, đội kỹ thuật luôn giữ vững 4 chốt vận hành:</strong></p>
<ul>
  <li><strong>Một factory hàng đợi dùng chung <code>prefix</code>, giữ lịch sử có trần và payload mỏng:</strong> Khởi tạo <code>FlowProducer</code>, <code>Queue</code> và <code>Worker</code> từ cùng một cấu hình <code>prefix</code> để luồng không bị tách mù; lưu tệp lớn ra lưu trữ đối tượng (như Cloudflare R2 trên <code>cuongthai.com</code>) để <code>HASH :processed</code> không phình RAM; và không nhồi hàng nghìn con vào một lệnh <code>FlowProducer.add()</code> <code>MULTI/EXEC</code>.</li>
  <li><strong>Tách hàng đợi rate-limited theo từng nhà cung cấp và mức độ khẩn:</strong> Tách riêng hàng đợi theo từng API key và mức khẩn (để <code>429</code> ở làn bulk không bao giờ đóng băng OTP đăng nhập), chừa khoảng đệm dưới trần nhà cung cấp phòng cú vọt tải mép cửa sổ, và chuẩn bị sẵn lệnh runbook <code>removeRateLimitKey()</code> / <code>setGlobalRateLimit()</code>. Đồng thời bắt buộc hộp cát email ở dev/staging (tránh sự cố bắn email thật ra ngoài như ngày 10/10/2026 trên <code>cuongthai.com</code>).</li>
  <li><strong>Tách làn Bulkhead + Admission Control trước khi tinh chỉnh lập lịch công bằng:</strong> Hai sự cố công khai kinh điển — Scribd Engineering (21/12/2020, lô job nặng làm bỏ đói hàng đợi <code>default</code> Sidekiq suốt ~6 giờ) và Slack Engineering (06/12/2017, cập nhật 06/2020, tồn đọng đầy RAM Redis làm tắc cả dequeue) — chứng minh tách làn và chặn trần job chờ theo tenant luôn là tuyến phòng thủ số 1, sau đó mới tới chia công bằng trong cùng làn.</li>
  <li><strong>Rải việc chạy tiếp được + sổ cái chống gửi trùng + quan sát ở cấp chiến dịch:</strong> Dùng phân trang Keyset (xem <a href="/courses/api-design/learn?lessonSlug=api-3-2-cursor">Phân trang con trỏ</a>) có checkpoint khi rải việc, dùng sổ cái CSDL để retry lỗi một phần không gửi lặp, và ghép tiết lưu tiến độ với bộ đếm Redis <code>HASH</code> (cộng đúng theo phần tăng thực tế từ sổ cái) cho giao diện theo dõi.</li>
</ul>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Ba câu phỏng vấn backend tần suất cao bám sát Chương 5 — hãy tập trả lời gọn gàng trong một hơi:</p>
<ul>
  <li><strong>"Bạn bỏ <code>opts.limiter</code> khỏi BullMQ Worker vì chỉ muốn dừng tạm khi gặp HTTP <code>429</code> bằng <code>queue.rateLimit(5000)</code> + <code>Worker.RateLimitError()</code>. Vì sao các Worker anh em vẫn tiếp tục bắn request bình thường?"</strong> — Vì trong <code>fetchNextJob.lua</code> và <code>getRateLimitTTL.lua</code> của BullMQ 5, chốt kiểm tra giới hạn tốc độ chỉ chạy khi có <code>maxJobs</code> (từ <code>opts.limiter.max</code> hoặc <code>queue.setGlobalRateLimit(max, duration)</code>); thiếu cả hai thì <code>maxJobs</code> bằng <code>nil</code> nên Worker anh em phớt lờ <code>:limiter</code> hoàn toàn. Luôn đặt <code>setGlobalRateLimit()</code> (vừa kích hoạt vừa đổi nóng được) và chặn trần <code>job.attemptsStarted</code> chống lặp 429 vô hạn.</li>
  <li><strong>"Vì sao chỉ đặt <code>priority: 1</code> cho email OTP trong cùng một hàng đợi chung vẫn chưa đủ bảo vệ trước một tenant đẩy 10.000 job hàng loạt?"</strong> — Bốn lý do: (1) bất kỳ job nào quên đặt <code>priority</code> sẽ mang giá trị <code>0</code> ở <code>:wait</code> và bị BullMQ rút TRƯỚC cả <code>priority: 1</code> trong <code>:prioritized</code>; (2) priority không ngắt ngang được job nặng đang <code>:active</code>; (3) ưu tiên cứng bỏ đói các việc ưu tiên thấp khi tải cao liên tục; và (4) dùng chung hàng đợi thì dùng chung luôn cooldown HTTP <code>429</code> lẫn bán kính tràn RAM Redis. Hãy tách Hàng đợi riêng (Bulkhead) + Admission Control trước, rồi mới thêm chia công bằng OSS (Ưu tiên động hoặc WRR + Aging) bên trong làn chung.</li>
  <li><strong>"Làm sao gửi 10.000 thông báo tin cậy khi có 20 người sai email (HTTP 400), 15 người gặp lỗi tạm 503 và Worker sập giữa đường?"</strong> — Rải việc bằng Keyset Fan-Out Dispatcher có checkpoint lưu CSDL và <code>addBulk()</code> chia cụm (vd. 50 ID/lô, <code>jobId</code> xác định, nhớ rằng <code>addBulk()</code> là pipeline không nguyên tử). Trong từng lô, ghi từng người vào Sổ cái giao nhận CSDL (<code>SENT</code> / <code>PERMANENT_FAIL</code>): chốt <code>400</code> một lần không retry, chỉ ném lỗi retry với <code>503</code> (lượt chạy lại bỏ qua người đã chốt để không gửi đúp, kết hợp idempotency key ở phía nhà cung cấp), tiết lưu <code>updateProgress()</code> tránh tràn <code>:events</code>, và gom tổng tiến độ chiến dịch trong Redis <code>HASH</code> theo đúng phần tăng thực tế của sổ cái.</li>
</ul>

<p>Khi đã đạt tối thiểu 7/8 và đọc kỹ giải thích ở những câu còn phân vân, bạn đã sẵn sàng bước sang Chương 6 với Bài 6.1 — Vấn đề ghi hai nơi (Dual-write) để giải quyết khoảng hở tin cậy giữa thao tác ghi PostgreSQL và đẩy việc vào BullMQ bằng mẫu Transactional Outbox và Saga.</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu nhanh luồng cha–con (FlowProducer, tuỳ chọn lỗi con, con động), Rate Limiting, Priorities, addBulk() và Job Progress.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn chính thức BullMQ (taskforcesh/bullmq)</span><span class="lc-sub">Đọc trực tiếp mã cài đặt BullMQ 5.81.6: moveChildFromDependenciesIfNeeded.lua, fetchNextJob.lua, getRateLimitTTL.lua, updateProgress-3.lua và flow-producer.js.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io/docs)</span><span class="lc-sub">Tra cứu khác biệt giữa Redis pipelining với giao dịch MULTI/EXEC, kịch bản Lua, cấu trúc ZSET/LIST/HASH và lệnh cắt stream XADD MAXLEN ~.</span></span>
</a>
<a class="link-card" href="https://docs.aws.amazon.com/AWSSimpleQueueService/latest/SQSDeveloperGuide/welcome.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Amazon SQS Developer Guide</span><span class="lc-sub">Tham chiếu cloud về xử lý hàng xóm ồn ào đa tenant (gồm SQS fair queues) để đối chiếu với các kiến trúc công bằng trên BullMQ 5 OSS.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In LabFlow Notify, a certificate Flow (1 parent + 3 children) hits two bugs: (1) with default options, one optional child failing freezes the parent forever; (2) switching to continueParentOnFailure: true while a sibling is still active makes the parent fail with 'has pending dependencies' (and removeOnComplete: true makes getFlow() return undefined children). What causes this and how do you fix it?|||Trong LabFlow Notify, luồng gói chứng nhận (1 cha + 3 con) gặp hai lỗi: (1) để mặc định thì một con tuỳ chọn lỗi làm cha treo vĩnh viễn; (2) đổi sang continueParentOnFailure: true lúc con anh em còn đang chạy lại khiến cha lỗi 'has pending dependencies' (còn removeOnComplete: true làm getFlow() trả con undefined). Nguyên nhân và cách sửa là gì?",
            "options": [
              "Default auto-fails the parent on any child error, so moving all jobs to one queue fixes the freeze; keep removeOnComplete: true because getFlow() reads from the parent instead.|||Mặc định tự đánh hỏng cha khi con lỗi nên chỉ cần gom mọi job về một hàng đợi; giữ nguyên removeOnComplete: true vì getFlow() đọc từ job cha.",
              "Default keeps failed children blocking the parent, and continueParentOnFailure wakes the parent before active siblings finish; use ignoreDependencyOnFailure + getIgnoredChildrenFailures() and bounded removeOnComplete.|||Mặc định giữ con lỗi chặn cha, còn continueParentOnFailure gọi cha trước khi con anh em chạy xong; hãy dùng ignoreDependencyOnFailure + getIgnoredChildrenFailures() và removeOnComplete có giới hạn.",
              "continueParentOnFailure waits for all siblings to finish while ignoreDependencyOnFailure aborts active siblings immediately; removeOnComplete: true also wipes getChildrenValues().|||continueParentOnFailure đợi mọi con anh em xong còn ignoreDependencyOnFailure huỷ ngay con đang chạy; ngoài ra removeOnComplete: true cũng xoá sạch getChildrenValues().",
              "FlowProducer cannot link jobs across queues without separate prefixes per queue, and removeUnprocessedChildren() cancels active siblings once failParentOnFailure is enabled.|||FlowProducer không nối được cha–con khác hàng đợi nếu thiếu prefix riêng, và removeUnprocessedChildren() sẽ huỷ con đang chạy khi bật failParentOnFailure."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. In plain terms: default mode waits for you to fix or detach a failed child, continueParentOnFailure starts the parent too early while other children are still running, and removeOnComplete: true deletes finished child records before getFlow() can read them. Under the hood in BullMQ 5.81.6 (commands/includes/moveChildFromDependenciesIfNeeded.lua lines 36–69, classes/job.d.ts; Lesson 5.1 Demos 2 & 4): (1) With default options, a failed child stays inside the parent's SET :dependencies, leaving the parent parked in ZSET :waiting-children until you call child.retry() (if not removeOnFail: true) or child.removeChildDependency(); (2) continueParentOnFailure: true wakes the parent immediately while siblings may still be locked :active — job.removeUnprocessedChildren() only removes waiting/delayed siblings, so returning from the parent fails with 'has pending dependencies'. For an optional child where the parent must still wait for all siblings, set ignoreDependencyOnFailure: true and inspect errors with await job.getIgnoredChildrenFailures() (getFailedChildrenValues() is deprecated); (3) removeOnComplete: true deletes the child Hash right away so flowProducer.getFlow() returns undefined child entries even though the parent's HASH :processed still serves getChildrenValues() — use bounded removeOnComplete (e.g. { count: 200 }) and share one prefix across FlowProducer, Queue, and Worker. The most tempting wrong option is C: engineers often swap the semantics of continueParentOnFailure vs ignoreDependencyOnFailure or think removeOnComplete: true clears getChildrenValues().|||B đúng. Nói ngắn gọn: chế độ mặc định giữ cha chờ bạn xử lý con lỗi, continueParentOnFailure đánh thức cha quá sớm khi con anh em còn đang chạy, còn removeOnComplete: true xoá bản ghi con ngay trước khi getFlow() kịp đọc. Chi tiết nội bộ trong BullMQ 5.81.6 (commands/includes/moveChildFromDependenciesIfNeeded.lua dòng 36–69, classes/job.d.ts; Demo 2 & 4 Bài 5.1): (1) Mặc định, con hỏng nằm lại trong SET :dependencies nên cha treo ở ZSET :waiting-children tới khi bạn gọi child.retry() (nếu không bật removeOnFail: true) hoặc child.removeChildDependency(); (2) continueParentOnFailure: true gọi cha ngay trong khi anh em vẫn có thể đang khoá :active — job.removeUnprocessedChildren() chỉ dọn được con waiting/delayed nên khi cha return hoàn tất sẽ lỗi 'has pending dependencies'. Với con tuỳ chọn cần đợi đủ anh em rồi đọc lỗi, dùng ignoreDependencyOnFailure: true và gọi await job.getIgnoredChildrenFailures() (getFailedChildrenValues() đã lỗi thời); (3) removeOnComplete: true xoá ngay Hash của con làm flowProducer.getFlow() trả undefined dù HASH :processed của cha vẫn còn dữ liệu cho getChildrenValues() — hãy đặt removeOnComplete có giới hạn (vd. { count: 200 }) và dùng chung một prefix cho FlowProducer, Queue, Worker. Phương án hấp dẫn nhất là C: nhiều người dễ đảo ngược ý nghĩa giữa continueParentOnFailure với ignoreDependencyOnFailure hoặc tưởng removeOnComplete: true làm mất luôn getChildrenValues()."
          },
          {
            "question": "A nightly LabFlow export does not know upfront how many labs (1–40) had bookings today. Returning immediately after adding children with parent: { id, queue } finishes the parent early, while running Promise.all() inside one job with 500 KB base64 PDFs bloats Redis and risks lock loss. What is the right BullMQ 5 pattern?|||Job xuất báo cáo đêm LabFlow không biết trước số phòng lab có lịch đặt (1–40 phòng). Gọi return ngay sau khi thêm con có parent: { id, queue } làm cha chốt sớm, còn chạy Promise.all() trong một job và trả PDF base64 500 KB gây phình RAM và dễ mất khoá. Mẫu BullMQ 5 chuẩn là gì?",
            "options": [
              "Returning right after adding dynamic children automatically parks the parent to wait, and 500 KB base64 PDFs are safe because BullMQ spills child results to disk.|||Gọi return ngay sau khi thêm con động sẽ tự đưa cha sang trạng thái chờ, và trả PDF base64 500 KB vẫn an toàn vì BullMQ đẩy kết quả con xuống đĩa.",
              "Call moveToWaitingChildren(token) and return null without throwing so discovery ends cleanly, or keep Promise.all() with a 30-minute lockDuration.|||Gọi moveToWaitingChildren(token) rồi return null không cần ném lỗi để kết thúc pha đầu, hoặc giữ Promise.all() kèm lockDuration 30 phút.",
              "BullMQ 5 forbids adding children after a parent starts, so pre-create 40 placeholder jobs in FlowProducer.add() and pass bare queue.name without any prefix.|||BullMQ 5 cấm thêm con sau khi cha đã chạy, nên phải tạo sẵn 40 con giữ chỗ trong FlowProducer.add() và truyền queue.name trần không kèm prefix.",
              "Use a persisted DISCOVER -> AGGREGATE step machine with job.queueQualifiedName, call moveToWaitingChildren(token) + throw WaitingChildrenError(), and store PDFs in R2 returning only lightweight keys.|||Dùng máy trạng thái DISCOVER -> AGGREGATE bền vững với job.queueQualifiedName, gọi moveToWaitingChildren(token) + ném WaitingChildrenError(), và lưu PDF lên R2 chỉ trả khoá gọn nhẹ."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. A parent processor that returns normally is marked completed immediately, so dynamic children require explicitly parking the parent and keeping binary payloads out of Redis RAM. Under the hood in BullMQ 5.81.6 (classes/job.d.ts, classes/errors/waiting-children-error.d.ts, types/processor.d.ts; Lesson 5.1 Demos 3 & 4, Lab 5.5 Check 1): (1) Normal return triggers moveToCompleted(), not :waiting-children; (2) Running Promise.all() for 40 labs inside one job occupies the Worker slot, risks lock expiry/stalling, and forces all 40 labs to restart on a crash; (3) In the DISCOVER -> AGGREGATE step machine (persisted in DB or job data), enqueue children with parent: { id: job.id, queue: job.queueQualifiedName } (includes the Redis prefix, unlike bare queue.name) and deterministic jobIds, advance to AGGREGATE, then call const shouldWait = await job.moveToWaitingChildren(token). If true, you MUST throw new WaitingChildrenError() so BullMQ releases the Worker lock cleanly without marking the job completed/failed or burning attemptsMade; (4) Every child returnvalue is copied into the parent's HASH :processed in Redis RAM (40 × 500 KB ≈ 20 MB for a single report) — upload files to Cloudflare R2/object storage and return only lightweight pointers/checksums. The most tempting wrong option is B: returning null instead of throwing WaitingChildrenError() causes BullMQ to call moveToCompleted() on a job that already left :active.|||D đúng. Hàm xử lý cha mà return bình thường sẽ bị chốt completed ngay, nên với con động bạn phải chủ động đưa cha vào trạng thái chờ và không nhồi tệp nhị phân vào RAM Redis. Chi tiết nội bộ trong BullMQ 5.81.6 (classes/job.d.ts, classes/errors/waiting-children-error.d.ts, types/processor.d.ts; Demo 3 & 4 Bài 5.1, Lab 5.5 Check 1): (1) Return bình thường kích hoạt moveToCompleted(), không tự đưa sang :waiting-children; (2) Chạy Promise.all() 40 phòng trong một job giữ cứng slot Worker, dễ hết hạn lock/stalled và sập giữa đường phải làm lại cả 40 phòng; (3) Với máy trạng thái DISCOVER -> AGGREGATE (lưu bền vững ở CSDL hoặc job data), nạp con với parent: { id: job.id, queue: job.queueQualifiedName } (có đủ prefix Redis, khác queue.name trần) kèm jobId xác định, chuyển pha sang AGGREGATE rồi gọi const shouldWait = await job.moveToWaitingChildren(token). Nếu true, BẮT BUỘC throw new WaitingChildrenError() để BullMQ nhả khoá êm không chốt completed/failed và không đốt attemptsMade; (4) Mọi returnvalue của con đều chép vào HASH :processed của cha trong RAM Redis (40 × 500 KB ≈ 20 MB cho một báo cáo) — hãy tải tệp lên Cloudflare R2/lưu trữ đối tượng và chỉ trả con trỏ/checksum nhỏ gọn. Phương án hấp dẫn nhất là B: return null thay vì ném WaitingChildrenError() sẽ khiến Worker gọi moveToCompleted() trên một job đã rời :active."
          },
          {
            "question": "Three Node.js Workers (concurrency: 4 each) send emails to a 10 req/s provider using limiter: { max: 10, duration: 1000 }. Whenever the API returns HTTP 429 with 'Retry-After: 5', the processor throws a plain Error, triggering a retry storm that drains attempts: 3 into failed jobs. Why, and how do you handle 429 cleanly?|||Ba Worker Node.js (mỗi Worker concurrency: 4) gửi email qua nhà cung cấp giới hạn 10 req/s với limiter: { max: 10, duration: 1000 }. Khi gặp HTTP 429 kèm 'Retry-After: 5', code ném Error thường gây bão thử lại và đốt sạch attempts: 3 vào failed. Vì sao, và xử lý 429 chuẩn thế nào?",
            "options": [
              "All Workers share one fixed-window limiter and plain Error burns retries without pausing siblings; parse Retry-After for queue.rateLimit(), throw Worker.RateLimitError(), and cap attemptsStarted.|||Mọi Worker dùng chung một limiter cửa sổ cố định và Error thường đốt retry không dừng anh em; hãy đọc Retry-After cho queue.rateLimit(), ném Worker.RateLimitError() và chặn trần attemptsStarted.",
              "Each Worker counts limits locally in memory (reaching 30 req/s total); drop concurrency to 1 and throw plain Error with exponential backoff so siblings pause automatically.|||Mỗi Worker đếm giới hạn riêng trong RAM (tổng tới 30 req/s); hãy hạ concurrency về 1 và ném Error thường kèm backoff luỹ thừa để Worker anh em tự dừng.",
              "Use worker.rateLimit(5000) because it reads HTTP Retry-After automatically and increments attemptsMade by 1 so stuck jobs stop after 3 tries without extra guards.|||Dùng worker.rateLimit(5000) vì hàm này tự đọc HTTP Retry-After và tăng attemptsMade thêm 1 để job kẹt tự dừng sau 3 lượt không cần chốt chặn.",
              "BullMQ uses a strict sliding window with zero edge bursts, so move queue.rateLimit(waitMs) into a QueueEvents 'failed' listener instead of throwing RateLimitError.|||BullMQ dùng cửa sổ trượt chặt không bao giờ vọt tải mép, nên hãy chuyển queue.rateLimit(waitMs) sang listener 'failed' của QueueEvents thay vì ném RateLimitError."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. BullMQ's rate limiter is shared across all Workers in Redis (not local per container), but its fixed window can still send up to 2x bursts across window edges — and throwing a normal Error wastes retries without telling sibling Workers to pause. Under the hood in BullMQ 5.81.6 (prepareJobForProcessing.lua lines 17–24 & 42, moveJobFromActiveToWait-9.lua lines 48–67, classes/queue.js lines 301–310, classes/worker.js lines 31–32 & 406–419; Lesson 5.2 Demos 1–2): (1) All Workers share ONE Redis key STRING <prefix>:<queue>:limiter incremented via INCR + PEXPIRE when a job starts, so configure headroom below the provider cap; (2) Throwing plain Error increments attemptsMade into :failed and lets sibling Workers keep firing into the 429; (3) Instead, parse Retry-After (integer seconds or RFC 9110 HTTP-date + jitter/cap), call await queue.rateLimit(waitMs) (writes Number.MAX_SAFE_INTEGER with PX; worker.rateLimit() is @deprecated and removed in v6), and throw Worker.RateLimitError(). Lua then RPUSHes the job back to the head of :wait without incrementing attemptsMade — only attemptsStarted ('ats' in job Hash) rises, so always enforce a cap on job.attemptsStarted to stop infinite 429 loops. The most tempting wrong option is B: many developers assume Worker limiter is local per process or that throwing Error pauses sibling Workers.|||A đúng. Bộ giới hạn của BullMQ dùng chung trên Redis cho mọi Worker (không đếm cục bộ từng container), nhưng cửa sổ cố định vẫn có thể vọt tải tới 2x ở mép cửa sổ — còn ném Error thường vừa đốt lượt retry vừa không báo Worker anh em dừng lại. Chi tiết nội bộ trong BullMQ 5.81.6 (prepareJobForProcessing.lua dòng 17–24 & 42, moveJobFromActiveToWait-9.lua dòng 48–67, classes/queue.js dòng 301–310, classes/worker.js dòng 31–32 & 406–419; Demo 1–2 Bài 5.2): (1) Mọi Worker chung MỘT khoá STRING <prefix>:<queue>:limiter tăng bằng INCR + PEXPIRE ngay khi job bắt đầu, nên cần chừa đệm dưới trần nhà cung cấp; (2) Ném Error thường làm tăng attemptsMade đẩy job vào :failed trong khi các Worker anh em vẫn nã request vào API đang trả 429; (3) Thay vào đó, phân tích Retry-After (số giây hoặc HTTP-date RFC 9110 kèm jitter/trần), gọi await queue.rateLimit(waitMs) (ghi Number.MAX_SAFE_INTEGER kèm PX; worker.rateLimit() đã @deprecated và bỏ ở v6), rồi throw Worker.RateLimitError(). Lua sẽ RPUSH job về đầu :wait mà không tăng attemptsMade — chỉ tăng attemptsStarted (trường 'ats'), nên phải đặt trần job.attemptsStarted để tránh lặp 429 vô hạn. Phương án hấp dẫn nhất là B: nhiều người dễ nhầm limiter chạy riêng từng container hoặc tưởng ném Error thường sẽ làm các Worker anh em tự dừng."
          },
          {
            "question": "A team removes opts.limiter from their Workers and calls queue.rateLimit(5000) + Worker.RateLimitError() on HTTP 429, yet sibling Workers completely ignore the 5-second pause. They also need hot rate-limit updates without restarts, instant stop on HTTP 400 invalid emails, and clean deferral when a 100/day quota runs out. What is the complete fix?|||Một nhóm bỏ opts.limiter khỏi Worker rồi gọi queue.rateLimit(5000) + Worker.RateLimitError() lúc gặp 429, nhưng Worker anh em phớt lờ hoàn toàn 5 giây nghỉ. Họ cũng cần đổi hạn mức nóng không restart, dừng ngay lỗi HTTP 400 sai email, và dời phần tràn hạn mức 100 thư/ngày sang hôm sau. Cách sửa trọn bộ là gì?",
            "options": [
              "Pass 5 instead of 5000 (seconds, not ms), edit process.env for hot updates, throw plain Error on HTTP 400, and call queue.pause() until tomorrow for daily quota.|||Truyền 5 thay vì 5000 (giây chứ không phải ms), sửa process.env để đổi nóng, ném Error thường cho 400 và gọi queue.pause() tới mai khi hết hạn mức ngày.",
              "Lower concurrency to 1 because rate limits are only checked once at startup, restart containers to change limits, and return false on HTTP 400 to skip retries.|||Hạ concurrency về 1 vì limiter chỉ kiểm một lần lúc khởi động, restart container khi đổi hạn mức và return false khi gặp HTTP 400 để bỏ qua retry.",
              "Configure setGlobalRateLimit(max, duration) so siblings honor cooldowns and support hot updates, throw UnrecoverableError on 400, and defer daily overflow with moveToDelayed() + DelayedError.|||Bật setGlobalRateLimit(max, duration) để Worker anh em tuân cooldown và đổi nóng được, ném UnrecoverableError cho 400, và dời phần tràn ngày bằng moveToDelayed() + DelayedError.",
              "Dynamic rate limiting is BullMQ Pro only, so pause/resume the Worker on a 5-second cron timer, let HTTP 400 exhaust retries, and drop emails past 100/day.|||Giới hạn động chỉ có ở BullMQ Pro, nên dùng cron mỗi 5 giây để pause/resume Worker, để HTTP 400 đốt hết retry và bỏ các thư vượt 100/ngày."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. BullMQ skips rate-limit checks completely unless a max limit is configured somewhere — so removing opts.limiter without setting a global limit makes queue.rateLimit() a silent no-op for sibling Workers. Under the hood in BullMQ 5.81.6 (commands/includes/fetchNextJob.lua lines 44 & 57, commands/includes/getRateLimitTTL.lua lines 4–17, classes/queue.js lines 114–140 & 449, classes/worker.js lines 703–714; Lesson 5.2 Demos 3–4, Lab 5.5 Check 2): (1) getRateLimitTTL checks 'if maxJobs and maxJobs <= tonumber(rcall(\"GET\", rateLimiterKey) or 0)' where maxJobs comes from HASH :meta (setGlobalRateLimit) OR opts.limiter.max; when both are missing, maxJobs is nil and getRateLimitTTL always returns 0! (2) await queue.setGlobalRateLimit(max, duration) activates the check and stores limits in HASH :meta for hot runtime updates without container restarts (note: opts.limiter.duration overrides :meta duration if set in Worker code, so manage both via setGlobalRateLimit for live duration changes; use removeRateLimitKey() to clear a stuck cooldown); (3) Throw new UnrecoverableError() on permanent HTTP 400/422 errors to stop retries immediately; (4) For daily quotas, reserve quota atomically with an idempotent ledger and call await job.moveToDelayed(nextResetMs, token) + throw new DelayedError() to park jobs in :delayed without burning attemptsMade. The most tempting wrong option is A: engineers often guess a seconds/ms mismatch or reach for queue.pause() (which halts the whole queue indefinitely if nobody unpauses it).|||C đúng. BullMQ sẽ bỏ qua hoàn toàn bước kiểm giới hạn tốc độ nếu chưa cấu hình ngưỡng tối đa ở bất kỳ đâu — nên gỡ opts.limiter mà không bật hạn mức toàn cục khiến queue.rateLimit() bị Worker anh em phớt lờ âm thầm. Chi tiết nội bộ trong BullMQ 5.81.6 (commands/includes/fetchNextJob.lua dòng 44 & 57, commands/includes/getRateLimitTTL.lua dòng 4–17, classes/queue.js dòng 114–140 & 449, classes/worker.js dòng 703–714; Demo 3–4 Bài 5.2, Lab 5.5 Check 2): (1) getRateLimitTTL kiểm 'if maxJobs and maxJobs <= tonumber(rcall(\"GET\", rateLimiterKey) or 0)' với maxJobs lấy từ HASH :meta (setGlobalRateLimit) hoặc opts.limiter.max; thiếu cả hai thì maxJobs là nil nên luôn trả 0! (2) Gọi await queue.setGlobalRateLimit(max, duration) vừa bật chốt kiểm vừa lưu trong HASH :meta để đổi nóng không cần restart container (lưu ý opts.limiter.duration trong code Worker đè duration ở :meta nên muốn đổi nóng cả duration hãy quản lý qua setGlobalRateLimit; dùng removeRateLimitKey() để gỡ cooldown bị kẹt); (3) Ném new UnrecoverableError() với lỗi vĩnh viễn HTTP 400/422 để dừng retry ngay; (4) Khi chạm hạn mức ngày, giữ suất nguyên tử kèm sổ cái idempotent rồi gọi await job.moveToDelayed(nextResetMs, token) + throw new DelayedError() để dời sang :delayed mà không đốt attemptsMade. Phương án hấp dẫn nhất là A: nhiều người hay đoán nhầm sang lệch đơn vị giây/ms hoặc dùng queue.pause() (làm dừng chết hàng đợi nếu quên mở lại)."
          },
          {
            "question": "A department dumps 2,000 bulk reports into the same queue as OTP login emails. Setting priority: 1 on OTPs and priority: 10 on reports still fails: a newsletter job with omitted priority runs ahead of OTPs, and an active 30-second PDF export keeps blocking OTPs. Why, and what is the foundational fix?|||Một khoa đẩy 2.000 job báo cáo vào chung hàng đợi với email OTP đăng nhập. Dù đặt priority: 1 cho OTP và priority: 10 cho báo cáo, hệ thống vẫn hỏng: job bản tin quên đặt priority lại chạy trước OTP, còn job PDF 30 giây đang chạy vẫn chặn OTP. Vì sao, và giải pháp gốc là gì?",
            "options": [
              "Omitted priority (0) jumps ahead of priority: 1, priority cannot preempt active jobs, and one queue shares 429 pauses; split into Dedicated Queues by workload class, not per user.|||Job thiếu priority (0) nhảy trước cả priority: 1, priority không ngắt job đang chạy và dùng chung cooldown 429; hãy tách Hàng đợi riêng theo nhóm tải, không tách theo từng user.",
              "Omitted priority (0) has the lowest rank and priority: 1 preempts the active 30-second PDF; simply keep one shared queue and raise Worker concurrency to 100.|||Job thiếu priority (0) xếp thấp nhất và priority: 1 tự ngắt ngang PDF 30 giây đang chạy; chỉ cần giữ một hàng đợi chung rồi nâng concurrency lên 100.",
              "Spawn a separate Queue and Worker dynamically for every userId so each student has an isolated lane with zero extra Redis connections or RAM cost.|||Tạo động một cặp Queue và Worker riêng cho từng userId để mỗi sinh viên có làn riêng mà không tốn thêm kết nối hay RAM Redis.",
              "Enable lifo: true on OTP jobs inside the same shared queue so OTPs skip bulk 429 cooldowns and low-priority reports never starve.|||Bật lifo: true cho job OTP trong cùng hàng đợi chung để OTP không dính cooldown 429 của làn bulk và báo cáo ưu tiên thấp không bị bỏ đói."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. Static priority inside a single shared queue cannot protect urgent OTPs from noisy neighbors (just like Scribd Engineering's 21/12/2020 Sidekiq incident where bulk jobs starved the shared default queue for ~6 hours) — isolating traffic by workload class into Dedicated Queues (Bulkhead) is the foundational fix. Under the hood in BullMQ 5.81.6 (commands/includes/fetchNextJob.lua lines 59–80, commands/includes/moveJobFromPrioritizedToActive.lua, classes/worker.js lines 462 & 907; Lesson 5.3 Demos 1–2): (1) Omitted priority defaults to 0 in LIST :wait, whereas priority: 1..2097151 sit in ZSET :prioritized — fetchNextJob.lua ALWAYS runs RPOPLPUSH on :wait BEFORE ZPOPMIN on :prioritized, so unprioritized newsletters beat priority: 1 OTPs; (2) Priority is non-preemptive (cannot interrupt an already-:active 30-second PDF); (3) Strict ZPOPMIN starves priority: 10 under continuous priority: 1 traffic; (4) One shared queue also shares HTTP 429 pauses. Split into workload-class queues ('interactive', 'standard', 'bulk', 'vip') with separate Workers — NEVER spawn a Queue+Worker per user because each Worker opens a blocking Redis connection (bclient.bzpopmin()), exhausting maxclients and RAM. The most tempting wrong option is B: beginners almost always assume priority: 0 means 'lowest priority' and expect priority: 1 to preempt running jobs.|||A đúng. Đặt priority tĩnh trong một hàng đợi chung không bảo vệ nổi OTP khẩn trước hàng xóm ồn ào (giống sự cố Sidekiq ngày 21/12/2020 của Scribd Engineering khi lô job nặng làm bỏ đói hàng đợi default suốt ~6 giờ) — tách tải theo nhóm thành Hàng đợi riêng (Bulkhead) mới là giải pháp gốc. Chi tiết nội bộ trong BullMQ 5.81.6 (commands/includes/fetchNextJob.lua dòng 59–80, commands/includes/moveJobFromPrioritizedToActive.lua, classes/worker.js dòng 462 & 907; Demo 1–2 Bài 5.3): (1) Job thiếu priority mang giá trị 0 vào LIST :wait, còn priority: 1..2097151 vào ZSET :prioritized — fetchNextJob.lua LUÔN rút RPOPLPUSH từ :wait TRƯỚC ZPOPMIN trên :prioritized, nên bản tin quên priority vượt mặt cả OTP priority: 1; (2) Priority không ngắt ngang được job PDF 30 giây đang :active; (3) ZPOPMIN ưu tiên cứng làm bỏ đói priority: 10 khi priority: 1 đổ vào liên tục; (4) Chung hàng đợi là chung luôn cooldown 429. Hãy tách làn theo nhóm tải ('interactive', 'standard', 'bulk', 'vip') với Worker riêng — TUYỆT ĐỐI KHÔNG tạo Queue+Worker theo từng user vì mỗi Worker mở một kết nối Redis chặn chờ (bclient.bzpopmin()), nhanh chóng cạn maxclients và RAM. Phương án hấp dẫn nhất là B: người mới rất hay tưởng priority: 0 nghĩa là 'ưu tiên thấp nhất' và nghĩ priority: 1 ngắt ngang được job đang chạy."
          },
          {
            "question": "Inside a shared 'standard' BullMQ 5 OSS lane used by 500 clubs, one buggy tenant bursts 50,000 jobs while another spoofs 'X-Priority: 1' to cut the line. How do you protect Redis RAM, prevent spoofing, and interleave tenants fairly without starving low-priority work?|||Trong một làn 'standard' dùng chung của BullMQ 5 OSS có 500 câu lạc bộ, một tenant dính lỗi bắn liền 50.000 job còn người khác giả header 'X-Priority: 1' để chen hàng. Bạn bảo vệ RAM Redis, chặn giả mạo và chia lượt công bằng chống bỏ đói thế nào?",
            "options": [
              "Enable BullMQ OSS's built-in group: { id: tenantId } option, validate client X-Priority between 1 and 10, and rely on round-robin alone to prevent Redis OOM.|||Bật tuỳ chọn group: { id: tenantId } có sẵn trong BullMQ OSS, kiểm X-Priority của client trong khoảng 1..10 và chỉ dựa vào xoay vòng để chống tràn RAM Redis.",
              "Set priority = pendingCount - 1 (starting at 0), decrement counters with separate GET + DECR calls in JS, and scan only the first 50 prioritized jobs daily for aging.|||Đặt priority = pendingCount - 1 (từ 0), giảm bộ đếm bằng hai lệnh GET + DECR rời trong JS và mỗi ngày chỉ quét 50 job ưu tiên đầu tiên để aging.",
              "Derive tenant/tier on the server, cap per-tenant backlog via Admission Control (HTTP 429), interleave with Dynamic Priority (>= 1 + atomic Lua) or Two-Tier WRR, and run paginated Priority Aging.|||Xác định tenant/hạng phía server, chặn trần job chờ theo tenant bằng Admission Control (HTTP 429), đan xen bằng Ưu tiên động (>= 1 + Lua nguyên tử) hoặc WRR hai tầng, và chạy Priority Aging phân trang.",
              "Set Redis maxmemory-policy to volatile-lru so Redis evicts excess jobs at 80% RAM, eliminating any need for API admission limits or server-side tenant checks.|||Đặt maxmemory-policy của Redis thành volatile-lru để Redis tự đẩy job thừa ở mức 80% RAM, khỏi cần giới hạn đầu vào API hay kiểm tenant phía server."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. Fair scheduling alone cannot protect Redis RAM when one tenant floods 50,000 jobs (as in Slack Engineering's 06/12/2017 incident, updated 06/2020, where a backlog filled Redis RAM and stalled even dequeue operations), and BullMQ 5 OSS does not include BullMQ Pro's commercial Groups API. Under the hood in BullMQ 5.81.6 (Lesson 5.3 Demos 3–4, Lab 5.5 Check 3): (1) Always derive tenantId and service tier from server-side auth to stop Priority Spoofing; (2) Enforce Admission Control (per-tenant pending cap at the API returning HTTP 429) before Redis RAM fills; (3) Interleave tenants inside the shared lane with either Pattern A — Dynamic Priority Penalty (priority = Math.max(1, pending) so no job lands on 0 in :wait, paired with atomic Lua SAFE_DECR_LUA so duplicate cleanup never drifts counters negative) — or Pattern B — Two-Tier Weighted Round-Robin (per-tenant Redis LISTs + atomic WRR Lua dispatcher feeding a bounded queue, noting the LPOP-to-enqueue crash window and Redis Cluster hash tags); (4) Prevent starvation with paginated Priority Aging over the full :prioritized ZSET via queue.getPrioritized(start, end) + job.changePriority({ priority }). The most tempting wrong option is B: pendingCount - 1 sends every tenant's first job to priority: 0 (:wait), separate GET+DECR races under concurrency, and scanning only (0, 50) misses starved jobs deeper in :prioritized.|||C đúng. Chỉ chia lượt công bằng không cứu nổi RAM Redis khi một tenant đẩy 50.000 job (như sự cố Slack Engineering ngày 06/12/2017, cập nhật 06/2020, khi tồn đọng đầy RAM làm tắc cả thao tác dequeue), và BullMQ 5 OSS không có API Groups thương mại của BullMQ Pro. Chi tiết nội bộ trong BullMQ 5.81.6 (Demo 3–4 Bài 5.3, Lab 5.5 Check 3): (1) Luôn xác định tenantId và hạng dịch vụ từ phiên xác thực phía server để chặn Priority Spoofing; (2) Áp Admission Control (trần job chờ theo tenant trả HTTP 429 ở API) trước khi đầy RAM Redis; (3) Chia công bằng trong làn chung bằng Mẫu A — Ưu tiên phạt động (priority = Math.max(1, pending) để không lọt sang 0 ở :wait, kèm Lua nguyên tử SAFE_DECR_LUA tránh âm bộ đếm) — hoặc Mẫu B — Weighted Round-Robin hai tầng (Redis LIST theo tenant + Lua WRR nguyên tử bơm vào hàng đợi thực thi có trần, lưu ý khe hở crash giữa LPOP với nạp job và hash tag trên Redis Cluster); (4) Chống bỏ đói bằng Priority Aging quét phân trang hết ZSET :prioritized qua queue.getPrioritized(start, end) + job.changePriority({ priority }). Phương án hấp dẫn nhất là B: tính pendingCount - 1 vô tình đẩy job đầu tiên sang priority: 0 (:wait), tách GET+DECR dễ race dưới concurrency, và chỉ quét (0, 50) sẽ bỏ sót các job bị bỏ đói nằm sâu trong :prioritized."
          },
          {
            "question": "To notify 1,000 students of a room change, a developer loads all rows with findMany(), treats queue.addBulk() as an atomic transaction, and throws inside a 50-student chunk on error #48 without tracking who already succeeded — re-emailing 45 students on retry. What is broken and what is the production batch pattern?|||Để báo đổi phòng gấp cho 1.000 sinh viên, một lập trình viên tải hết bảng bằng findMany(), tưởng queue.addBulk() là giao dịch nguyên tử, và trong lô 50 người cứ lỗi ở #48 là ném ngoại lệ không lưu ai đã nhận — khiến retry gửi lặp 45 người. Thiết kế này sai ở đâu và mẫu chuẩn là gì?",
            "options": [
              "Put all 1,000 students in 1 giant job to use a single Redis key, and call job.updateData() after each email because it commits atomically with SMTP calls.|||Gom cả 1.000 sinh viên vào 1 job khổng lồ cho gọn khoá Redis, và gọi job.updateData() sau mỗi email vì lệnh này chốt nguyên tử với SMTP.",
              "Keep 1,000 sequential queue.add() calls because addBulk() is slower, and use SQL OFFSET pagination so the dispatcher resumes cleanly without checkpoints or deterministic IDs.|||Giữ 1.000 lệnh queue.add() lẻ vì addBulk() chậm hơn, và dùng phân trang SQL OFFSET để chạy tiếp gọn không cần checkpoint hay ID xác định.",
              "Queue.addBulk() rolls back all chunks atomically on crash, and wrapping the 50-student loop in try/catch to swallow both 400 and 503 errors prevents duplicate emails safely.|||Queue.addBulk() tự hoàn tác toàn bộ lô khi sập, còn bọc try/catch nuốt cả lỗi 400 lẫn 503 trong lô 50 người là đủ tránh gửi trùng an toàn.",
              "addBulk() is a non-atomic pipeline; use Keyset Fan-Out with a DB checkpoint + chunked addBulk() (50 IDs, deterministic jobId) and a DB Delivery Ledger so retries resend only transient 503s.|||addBulk() là pipeline không nguyên tử; hãy dùng Keyset Fan-Out có checkpoint + addBulk() chia lô (50 ID, jobId xác định) và Sổ cái CSDL để retry chỉ gửi lại lỗi tạm 503."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. Batch notification pipelines need bounded chunks, crash-resumable dispatching, and per-recipient state so partial retries never email anyone twice. Under the hood in BullMQ 5.81.6 (classes/queue.js lines 211–241, classes/job.js lines 158–179; Lesson 5.4 Demos 1–3, Lab 5.5 Check 4): (1) Queue.addBulk() calls Job.createBulk() over client.pipeline() — much faster network RTT (4.9x faster in Demo 2), NOT an atomic Redis MULTI/EXEC transaction, so a crash mid-enqueue leaves partial chunks in Redis; (2) Avoid both extremes: 1 giant job (×1,000) has huge blast radius and lock-expiry risk, while 1,000 single jobs create ~1,005 keys (~296.9 KB measured vs ~16.2 KB for 20 chunks × 50); (3) Loading 1,000 rows with findMany() does not cause OOM by itself (only a few MB), but this pattern does not scale to 100,000+ rows and leaves no resume checkpoint if the dispatcher crashes mid-way — instead run a Keyset Fan-Out Dispatcher (WHERE id > lastId ORDER BY id ASC LIMIT pageSize, anchored by snapshot_at if recipients change mid-flight) that enqueues chunked addBulk() batches using deterministic jobIds ('camp:<id>:chunk:<n>') and persists a DB checkpoint (last_enqueued_id, last_chunk_no); (4) Inside each 50-recipient chunk, use a DB Delivery Ledger (SENT / PERMANENT_FAIL): record permanent HTTP 400 once and throw ONLY when transient 503 failures remain — retries skip settled rows (0 duplicates in Demo 3; close the tiny crash gap between send and DB insert with a provider idempotency key or PENDING row). The most tempting wrong option is C: many engineers wrongly assume addBulk() runs inside atomic MULTI/EXEC like FlowProducer.add().|||D đúng. Quy trình gửi thông báo theo lô cần kích thước lô vừa tay, cơ chế rải việc chạy tiếp được sau sự cố và trạng thái từng người nhận để retry lỗi một phần không gửi đúp ai. Chi tiết nội bộ trong BullMQ 5.81.6 (classes/queue.js dòng 211–241, classes/job.js dòng 158–179; Demo 1–3 Bài 5.4, Lab 5.5 Check 4): (1) Queue.addBulk() gọi Job.createBulk() qua client.pipeline() — giảm mạnh vòng mạng (nhanh hơn 4,9x ở Demo 2), KHÔNG phải giao dịch Redis MULTI/EXEC nguyên tử nên sập giữa đường vẫn để lại các lô nạp dở; (2) Tránh hai thái cực: 1 job khổng lồ (×1.000) có bán kính lỗi lớn và dễ hết hạn khoá, còn 1.000 job lẻ tạo tới ~1.005 khoá (~296,9 KB đo thật so với ~16,2 KB cho 20 lô × 50); (3) Nạp 1.000 dòng bằng findMany() chưa gây OOM (chỉ vài MB), nhưng cách này không mở rộng lên 100.000+ dòng và không có điểm tiếp tục khi tiến trình sập giữa chừng — hãy dùng Keyset Fan-Out Dispatcher (WHERE id > lastId ORDER BY id ASC LIMIT pageSize, neo thêm snapshot_at nếu danh sách đổi giữa chừng) đẩy addBulk() chia cụm kèm jobId xác định ('camp:<id>:chunk:<n>') và lưu checkpoint CSDL (last_enqueued_id, last_chunk_no); (4) Trong từng lô 50 người, dùng Sổ cái giao nhận CSDL (SENT / PERMANENT_FAIL): chốt HTTP 400 một lần và CHỈ ném lỗi retry khi còn lỗi tạm 503 — lượt chạy lại bỏ qua người đã chốt (0 email trùng ở Demo 3; đóng khe hở giữa gọi gửi và INSERT bằng idempotency key phía nhà cung cấp hoặc trạng thái PENDING). Phương án hấp dẫn nhất là C: nhiều người dễ nhầm addBulk() là giao dịch nguyên tử MULTI/EXEC giống FlowProducer.add()."
          },
          {
            "question": "For a 10,000-student campaign (200 chunks × 50), a developer calls job.updateProgress(i) after every student, sets removeOnComplete: true while polling queue.getJob(id), and attaches a FlowProducer summary parent without ignoreDependencyOnFailure (planning to scale that single FlowProducer.add() to 5,000 chunks). What breaks and how do you fix it?|||Với chiến dịch 10.000 sinh viên (200 lô × 50), lập trình viên gọi job.updateProgress(i) sau từng người, đặt removeOnComplete: true dù API polling queue.getJob(id), và gắn cha tổng kết FlowProducer thiếu ignoreDependencyOnFailure (lại định mở rộng đúng lệnh đó lên 5.000 lô). Điều gì hỏng và sửa thế nào?",
            "options": [
              "updateProgress() only updates local Worker RAM, removeOnComplete: true keeps progress for 24 hours, and FlowProducer.add() scales past 5,000 children with zero Redis lag.|||updateProgress() chỉ sửa biến cục bộ trong RAM Worker, removeOnComplete: true vẫn giữ tiến độ 24 giờ và FlowProducer.add() nhồi 5.000+ con không làm chậm Redis.",
              "Throttle updateProgress() to avoid flooding events, avoid removeOnComplete: true when polling getJob(), and track campaign totals via ledger-delta HINCRBY (plus fan-out + counters at 5,000 chunks).|||Tiết lưu updateProgress() tránh tràn sự kiện, tránh removeOnComplete: true khi polling getJob(), và gom tổng chiến dịch bằng HINCRBY theo sổ cái (cùng fan-out + bộ đếm khi tới 5.000 lô).",
              "Calling updateProgress() inside chunk Workers auto-aggregates into the parent's progress, and failParentOnFailure: true still compiles the 199 succeeded chunks into COMPLETED_WITH_ERRORS.|||Gọi updateProgress() trong từng lô tự cộng dồn lên progress của cha, còn failParentOnFailure: true vẫn tổng hợp 199 lô thành công sang COMPLETED_WITH_ERRORS.",
              "BullMQ retains unlimited events by default so 10,000 progress calls never evict anything, and keeping all 200 completed jobs forever is the only way to track progress.|||BullMQ lưu sự kiện vô hạn nên 10.000 lần báo tiến độ không làm mất gì, và giữ vĩnh viễn cả 200 job đã xong là cách duy nhất để theo dõi tiến độ."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. Every progress update writes to Redis, deleting completed jobs breaks direct polling, and large campaigns need lightweight campaign-level counters rather than giant single-transaction Flows. Under the hood in BullMQ 5.81.6 (commands/updateProgress-3.lua lines 24–30, commands/includes/getOrSetMaxEvents.lua lines 4–10, classes/flow-producer.js lines 95–139; Lesson 5.4 Demo 4, Lab 5.5 Check 5): (1) Each job.updateProgress() runs HSET <jobKey> progress + XADD :events MAXLEN ~ maxEvents (default maxEvents = 10,000), so calling it 10,000 times floods Redis I/O and evicts older completed/failed events — throttle updates (e.g. every 5–10% or >= 500 ms, plus final 100%); (2) removeOnComplete: true deletes the job key immediately upon completion, making queue.getJob(id) return null; (3) Without ignoreDependencyOnFailure: true, even 1 failed chunk freezes the FlowProducer summary parent in :waiting-children (while failParentOnFailure fails the parent immediately without summarizing the 199 good chunks); (4) Aggregate multi-chunk totals in a dedicated Redis HASH via atomic HINCRBY using exact DB ledger insert deltas (r.changes) so retries never double-count, and let the summary mark COMPLETED_WITH_ERRORS when failedChunks > 0 — at 5,000 chunks, never stuff all children into one giant FlowProducer.add() MULTI/EXEC (stalls single-threaded Redis); use Keyset Fan-Out + counter completion (chunksDone + chunksFailed === chunksTotal). The most tempting wrong option is C: engineers often expect BullMQ Flows to auto-sum child progress or confuse failParentOnFailure with ignoreDependencyOnFailure.|||B đúng. Mỗi lệnh cập nhật tiến độ đều ghi vào Redis, xoá ngay job đã xong sẽ làm hỏng API polling trực tiếp, và chiến dịch lớn cần bộ đếm riêng thay vì nhồi hàng nghìn con vào một giao dịch Flow khổng lồ. Chi tiết nội bộ trong BullMQ 5.81.6 (commands/updateProgress-3.lua dòng 24–30, commands/includes/getOrSetMaxEvents.lua dòng 4–10, classes/flow-producer.js dòng 95–139; Demo 4 Bài 5.4, Lab 5.5 Check 5): (1) Mỗi job.updateProgress() chạy HSET <jobKey> progress + XADD :events MAXLEN ~ maxEvents (mặc định 10.000), nên gọi 10.000 lần vừa tốn I/O vừa đẩy trôi sự kiện completed/failed cũ hơn — cần tiết lưu (vd. mỗi 5–10% hoặc >= 500 ms, kèm mốc 100%); (2) removeOnComplete: true xoá ngay khoá job lúc vừa xong nên queue.getJob(id) trả null; (3) Thiếu ignoreDependencyOnFailure: true khiến chỉ 1 lô lỗi làm cha tổng kết treo vĩnh viễn ở :waiting-children (còn failParentOnFailure đánh hỏng luôn cha mà không tổng hợp 199 lô thành công); (4) Gom tổng tiến độ nhiều lô vào một Redis HASH bằng HINCRBY nguyên tử theo đúng phần tăng thực tế r.changes từ sổ cái CSDL để retry không cộng đúp, và chốt COMPLETED_WITH_ERRORS khi failedChunks > 0 — ở quy mô 5.000 lô, KHÔNG nhồi hết vào một lệnh FlowProducer.add() MULTI/EXEC (gây khựng Redis đơn luồng); hãy dùng Keyset Fan-Out + kiểm chunksDone + chunksFailed === chunksTotal. Phương án hấp dẫn nhất là C: rất dễ tưởng BullMQ Flow tự cộng tiến độ con lên cha hoặc nhầm failParentOnFailure với ignoreDependencyOnFailure."
          }
        ]
      },
    },
  ],
};
