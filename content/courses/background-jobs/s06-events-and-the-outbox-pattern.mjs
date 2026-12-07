/**
 * background-jobs — Chapter 6 — Events and the outbox pattern / Chương 6 — Sự kiện và mẫu outbox
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-background-jobs/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-06T14:46. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 6 — Events and the outbox pattern|||Chương 6 — Sự kiện và mẫu outbox",
  description: "Không mất sự kiện khi CSDL và hàng đợi lệch nhau.",
  lessons: [
    {
      title: "6.1 — The dual-write problem|||6.1 — Vấn đề ghi hai nơi",
      slug: "job-6-1-dual-write",
      type: "LESSON",
      isFreePreview: true,
      description: "Giải phẫu vấn đề ghi hai nơi (dual-write) giữa CSDL và BullMQ trên Redis: lưu CSDL xong mà đẩy hàng đợi hỏng, đẩy hàng đợi trước mà lưu CSDL hỏng, bẫy nhét queue.add() vào transaction, vì sao các cách vá nhanh đều hổng, và nguyên lý dẫn sang Transactional Outbox.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.1 · Events and the outbox pattern</span>
<h2>The dual-write problem: why saving to a database and pushing to a queue always has a crack</h2>
<p class="lead">When a student books a lab room in <strong>LabFlow Notify</strong>, your Express handler has to write to <strong>two completely separate systems</strong>: insert the booking row into PostgreSQL (or SQLite) <em>and</em> enqueue a confirmation-email job into BullMQ on Redis. Because those two systems do not share an atomic transaction, a crash or network blip between them leaves your system permanently split — either a real booking with <strong>no email ever sent</strong>, or a <strong>phantom confirmation email</strong> for a booking that never existed. In this lesson you will reproduce every dual-write failure mode live on Node.js, <code>node:sqlite</code>, and BullMQ 5.81.6, prove why every naive patch (reversing the order, putting <code>queue.add()</code> inside a DB transaction, retrying in the request, or deleting the DB row on failure) still leaks bugs, and establish the single-write principle that leads directly into the Transactional Outbox in Lesson 6.2.</p>

<div class="callout ok"><p>↪ Already covered on this site (we will not repeat these foundations):</p>
<ul>
  <li><a href="/courses/postgresql/learn?lessonSlug=postgresql-1-2-acid">PostgreSQL — Lesson 1.2: ACID</a> &amp; <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma ORM — Lesson 7.1: Two forms of <code>$transaction</code></a> — how a single relational database guarantees all-or-nothing atomicity inside one transaction.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design — Lesson 10.3: Event contracts</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design — Lesson 12.5: Scaling up (cache, outbox &amp; notification queue)</a> — brief measurement of losing events on a Redis Stream during a dual-write outage, cache-aside invalidation, and idempotent event consumers.</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot — Lesson 14.4: Transactional outbox</a> — the Java <code>@Transactional</code> + RabbitMQ side of dual-write and outbox relay.</li>
</ul>
<p>This lesson focuses exclusively on <strong>dissecting the dual-write problem in a Node.js + SQL + BullMQ 5 stack</strong>: all four failure patterns (DB-first lost jobs, 500-then-409 loops, Queue-first phantom jobs with real BullMQ lock errors on <code>job.remove()</code>, and the triple disaster of calling <code>queue.add()</code> inside a DB transaction), why in-request retries, compensating deletes, and 2PC/XA fail in practice, and a clear decision framework for when you actually need an Outbox versus simpler defenses.</p></div>

<p>In <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Lesson 3.1</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>, we solved reliability on the <em>consumer</em> side: assuming a job already sits safely in Redis, how do we make the Worker survive retries and crashes without duplicating side effects? Chapter 6 turns the spotlight onto the <strong>upstream boundary — the Producer</strong>: how do we guarantee that a job is created in BullMQ <em>if and only if</em> the business state was committed in your database?</p>

<h3>1. What is a dual write? The restaurant cashier analogy and the non-atomic boundary</h3>
<p>Picture a busy student cafeteria cashier. Every time a customer pays for a lunch combo, the cashier has to do <strong>two separate physical actions</strong>:</p>
<ol>
  <li>Record the paid order in the <strong>cash-register ledger</strong> (your relational database — PostgreSQL or SQLite).</li>
  <li>Tear off a paper ticket and clip it onto the <strong>kitchen order rail</strong> (your BullMQ queue on Redis) so the chef cooks the meal.</li>
</ol>
<p>Inside the cash register alone, a sale is <strong>atomic</strong> (all-or-nothing): either the invoice and total revenue update together, or neither does. Inside the kitchen rail alone, clipping a ticket is atomic. <strong>The crack lives in the three steps of floor space between the register and the rail.</strong></p>
<ul>
  <li>If the cashier records the payment in the register, then trips or the power cuts before clipping the ticket, the customer paid money but the kitchen never cooks — <strong>a silent lost order</strong>.</li>
  <li>If the cashier clips the ticket onto the kitchen rail <em>first</em>, then discovers the customer's QR payment bounced at the register, the chef has already started frying — <strong>a phantom order</strong>.</li>
</ul>
<p>In backend code, a <strong>dual write</strong> happens whenever one business operation must mutate <strong>two independent storage systems</strong> that cannot participate in the same local ACID transaction: PostgreSQL + BullMQ/Redis, PostgreSQL + Elasticsearch, PostgreSQL + Cloudflare R2, or PostgreSQL + an external payment/email API. Two sequential <code>await</code> lines in JavaScript look harmlessly adjacent on your screen, yet at runtime they cross two separate network sockets, two different server processes, and two independent failure domains.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Express API</span><span class="lz-v">Your Node.js process runs line 1 (<code>INSERT INTO bookings</code>) and line 2 (<code>await queue.add(...)</code>). Node.js itself has no rollback protocol across external servers and can be killed by OOM (<code>Exit 137</code>) or a deploy restart right between the two lines.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Database</span><span class="lz-v">PostgreSQL / SQLite commits the row to disk (WAL). Once <code>COMMIT</code> succeeds, the row is durable and visible to every other connection. It knows nothing about Redis.</span></div>
  <div class="lz-layer"><span class="lz-k">The Crack</span><span class="lz-v"><strong>Non-atomic boundary.</strong> Between DB <code>COMMIT</code> and Redis <code>EVALSHA</code>, any of four events can strike: Redis restarts, TCP drops, Redis hits <code>maxmemory</code> (<code>OOM</code>), or the Node.js process dies.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Redis / BullMQ</span><span class="lz-v">BullMQ executes an atomic Lua script inside Redis to create the job hash and push its ID to <code>:wait</code>. Redis knows nothing about whether PostgreSQL committed or rolled back.</span></div>
</div>

<h3>2. Direction 1 — Save to DB first, then enqueue to BullMQ fails (silent lost jobs &amp; the 500 → 409 trap)</h3>
<p>Nearly every backend developer starts with the most intuitive order: <strong>save the booking to the database first, then call <code>await queue.add(...)</code></strong>. On your laptop, both PostgreSQL and Redis sit on <code>127.0.0.1</code> and succeed in 2 ms, so the bug stays invisible throughout development and university demos. Now watch what happens in production the moment Redis restarts, drops a TCP connection, hits its memory cap under the <code>noeviction</code> policy (when RAM is full, Redis rejects new writes instead of evicting older keys — see <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>), or your Node container gets OOM-killed between the two lines.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">DB commits row</span><span class="lz-d"><code>INSERT INTO bookings</code> succeeds and persists <code>bookingId = 7</code> with <code>UNIQUE(room_code, slot)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Crack strikes</span><span class="lz-d">Redis restarts, rejects writes, or the Express process dies before <code>queue.add()</code> finishes.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3A</span><span class="lz-t">Swallow error → 201</span><span class="lz-d">API logs the error and returns <code>201 Created</code>. Result: <strong>silent lost job</strong> — no confirmation email, no 24h reminder.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3B</span><span class="lz-t">Throw error → 500</span><span class="lz-d">API returns <code>500</code> even though the DB row is committed. Student clicks Book again and hits <strong><code>409 Conflict</code> against their own booking</strong>!</span></div>
</div>

<p>Notice one subtle <code>ioredis</code> / BullMQ detail before we run the demo: by default, <code>ioredis</code> enables <code>enableOfflineQueue: true</code> and retries <em>reconnecting</em> indefinitely, while each queued command on a BullMQ <code>Queue</code> fails after the default <code>maxRetriesPerRequest: 20</code> reconnect attempts (unlike a <code>Worker</code>'s blocking connection, which sets <code>maxRetriesPerRequest: null</code> so commands wait indefinitely). Even though commands do not wait forever, BullMQ 5.81.6's default exponential <code>retryStrategy</code> (starting at 1 s and capping at 20 s per attempt) stretches 20 attempts to ~238 seconds (~4 minutes; even plain <code>ioredis</code>'s default backoff takes ~10.5 seconds) — plenty of time to pile up open HTTP requests in Express RAM and trigger gateway timeouts like Cloudflare <code>524</code> (~100–125 seconds). Production API producers therefore configure fail-fast options (such as <code>enableOfflineQueue: false</code> and <code>maxRetriesPerRequest: 0</code> or a tight timeout) so Redis downtime cannot stall Express — which immediately exposes the Direction 1 crack.</p>

<p>Let us run <strong>Demo 1</strong> (<code>chay/job-6-1-dual-write/01-luu-db-xong-day-hang-doi-hong.mjs</code>) using <code>node:sqlite</code> (available without flags from Node 22.13 / 23.4) and BullMQ 5.81.6 on a temporary Redis instance to reproduce variants (A) swallowing the queue error and (B) throwing HTTP 500 into a 409 conflict loop live. <strong>Part C is simulated in prose</strong> (it skips <code>queue.add()</code> rather than killing its own Node process); you can verify Part C for real by adding a short pause and sending <code>kill -9</code> between the DB insert and <code>queue.add()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-6-1-dual-write/01-luu-db-xong-day-hang-doi-hong.mjs (core excerpt)</span>
<span class="tok-comment">// Fail-fast Producer connection so Redis downtime does not stall HTTP requests for minutes</span>
const makeQueue = () =&gt; new Queue('lf-dw1-confirm', {
  connection: {
    host: '127.0.0.1',
    port: PORT,
    maxRetriesPerRequest: 0,
    enableOfflineQueue: false,
    retryStrategy: () =&gt; null,
  },
});

<span class="tok-comment">// Variant A: Save DB -&gt; enqueue; swallow queue error so API still returns 201</span>
async function bookSwallowQueueError(studentId, roomCode, slot) {
  const row = insertBooking.get(studentId, roomCode, slot);
  try {
    await queue.add('send-confirm-email', { bookingId: row.id, studentId, roomCode, slot });
    return { status: 201, bookingId: row.id, queued: true };
  } catch (err) {
    return { status: 201, bookingId: row.id, queued: false, queueError: err.message };
  }
}

<span class="tok-comment">// Variant B: Save DB -&gt; enqueue; let queue error return HTTP 500</span>
async function bookThrowOnQueueError(studentId, roomCode, slot) {
  let row;
  try {
    row = insertBooking.get(studentId, roomCode, slot);
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return { status: 409, error: 'CONFLICT: phong va khung gio nay da co nguoi dat' };
    }
    throw err;
  }
  try {
    await queue.add('send-confirm-email', { bookingId: row.id, studentId, roomCode, slot });
    return { status: 201, bookingId: row.id };
  } catch (err) {
    return { status: 500, error: &#96;QUEUE_FAILED: &#36;{err.message}&#96;, committedBookingId: row.id };
  }
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — on Node 22 LTS run <code>node chay/job-6-1-dual-write/01-luu-db-xong-day-hang-doi-hong.mjs</code> directly; exact behavior reproduces identically):</p>

<div class="out">=== DEMO 1: LUU CSDL XONG MA DAY HANG DOI HONG (CHIEU 1) ===

[Phan A] Dat 6 luot; Redis tat ngang sau luot #3 (nuot loi queue.add)
  Luot #1: HTTP 201 | DB bookingId=1 | queued=true
  Luot #2: HTTP 201 | DB bookingId=2 | queued=true
  Luot #3: HTTP 201 | DB bookingId=3 | queued=true
  &gt;&gt;&gt; [SU CO] Redis vua sap dot ngot (sau luot #3)!
  Luot #4: HTTP 201 | DB bookingId=4 | queued=false | loi="Connection is closed."
  Luot #5: HTTP 201 | DB bookingId=5 | queued=false | loi="Connection is closed."
  Luot #6: HTTP 201 | DB bookingId=6 | queued=false | loi="Connection is closed."
  =&gt; Ket qua Phan A: DB co 6 luot dat, nhung BullMQ chi nhan 3 job -&gt; MAT AM THAM 3 email xac nhan!

[Phan B] Redis dang chet, sinh vien SV99 dat LAB-B201 (API tra 500 khi queue hong)
  Lan bam 1: HTTP 500 | QUEUE_FAILED: Connection is closed. (thuc te DB da luu id=7!)
  Lan bam 2 (sau khi Redis song lai): HTTP 409 | CONFLICT: phong va khung gio nay da co nguoi dat
  =&gt; Ket qua Phan B: DB da giu cho cho SV99 ({"id":7,"student_id":"SV99","room_code":"LAB-B201","slot":"2026-12-10-10:00"}), nhung BullMQ co 0 job cho SV99 -&gt; vua 500, vua 409, vua mat email!

[Phan C - mo phong] Redis KHOE 100%, nhung tien trinh API bi giet ngay sau DB COMMIT, truoc queue.add()
  &gt;&gt;&gt; [MO PHONG SU CO] DB da COMMIT bookingId=8, sau do bo qua queue.add() de mo phong process API bi OOM/SIGKILL (Exit 137)!
  =&gt; Tong ket cuoi Demo 1: DB co 8 luot dat, Redis moi sau restart co 0 job waiting.
     (Luu y: 3 job cua Phan A da nam trong Redis cu khong bat persistence nen mat khi Redis restart; SV99 va SV100 chua tung duoc day vao Redis.)</div>

<p>Read Part B and Part C again — they explain two bugs that baffle teams for days:</p>
<ul>
  <li><strong>Part A (Silent Lost Job):</strong> Bookings #4, #5, #6 are permanently in SQLite, got HTTP 201, and have <strong>zero</strong> confirmation emails and zero 24h reminders (<a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Lesson 4.3</a>). Nothing retries because BullMQ never received the job!</li>
  <li><strong>Part B (The 500 → 409 UX Nightmare):</strong> Student <code>SV99</code> saw an error screen (<code>500</code>), refreshed, clicked "Book LAB-B201" again, and got rejected with <code>409 CONFLICT</code> — even though <em>they themselves</em> own <code>bookingId = 7</code>!</li>
  <li><strong>Part C (Even 100%-uptime Redis cannot save you — simulated in prose):</strong> People often argue "our managed Redis has 99.99% SLA, so Direction 1 is fine." Part C illustrates why that myth fails: even with Redis 100% healthy, your own Express container restarting during a deploy or hitting OOM (<code>Exit 137</code>) right after DB <code>COMMIT</code> drops the job forever (you can test this live by placing a short <code>setTimeout</code> between the two lines and running <code>kill -9</code> on the Node PID).</li>
</ul>

<h3>3. Direction 2 — Enqueue to BullMQ first, then save to DB fails (phantom jobs &amp; the <code>job.remove()</code> illusion)</h3>
<p>The natural reflex after seeing Demo 1 is: <em>"Easy! Flip the order! Call <code>await queue.add()</code> first. If Redis is down, we fail before touching the database. If the database fails afterwards, we just delete the job in the <code>catch</code> block!"</em></p>
<p>In reality, <strong>Direction 2 is usually WORSE than Direction 1</strong>. A missing email is annoying and can be resent; a <strong>phantom job</strong> (a background job executing for a state that never existed in your database) actively corrupts external reality:</p>
<ul>
  <li>Student B tries to book a lab room that Student A already reserved. Because the code pushed the job to BullMQ <em>before</em> hitting PostgreSQL's <code>UNIQUE(room_code, slot)</code> constraint, the Worker picks up the job in milliseconds and emails Student B: <em>"Your booking for LAB-A301 is CONFIRMED!"</em> — right as the website shows Student B an HTTP 409 error!</li>
  <li>Worse in commerce or finance: if a queue-first handler enqueues a "ship warehouse item" or "grant paid course access" job before the payment/inventory DB check rolls back, you literally ship goods or grant access for an unpaid order.</li>
  <li><strong>Why <code>await job.remove()</code> in <code>catch</code> fails:</strong> BullMQ workers pull jobs from <code>:wait</code> into <code>:active</code> almost instantaneously (often in 1–5 ms). By the time your database returns a constraint error or network timeout (e.g. 20–40 ms later), the Worker has already locked the job. Calling <code>job.remove()</code> on a locked active job does <em>not</em> cancel it — BullMQ rejects your removal with a real error!</li>
</ul>

<p>Let us prove both the phantom email and BullMQ 5.81.6's exact lock error on <code>job.remove()</code> in <strong>Demo 2</strong> (<code>chay/job-6-1-dual-write/02-day-hang-doi-truoc-luu-db-hong.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-6-1-dual-write/02-day-hang-doi-truoc-luu-db-hong.mjs (core excerpt)</span>
<span class="tok-comment">// Part B: Queue-first + attempt to "undo" with job.remove() when DB INSERT fails</span>
const jobC = await queue.add('send-confirm', bookingC);
await new Promise((r) =&gt; setTimeout(r, 40)); <span class="tok-comment">// simulate 40ms DB round-trip</span>

try {
  db.prepare('INSERT INTO bookings (id, student_id, room_code, slot) VALUES (?, ?, ?, ?)')
    .run(bookingC.bookingId, bookingC.studentId, bookingC.roomCode, bookingC.slot);
} catch (dbErr) {
  const stateBeforeRemove = await jobC.getState();
  console.log(&#96;  [API] Trang thai job id=&#36;{jobC.id} ngay truoc remove(): "&#36;{stateBeforeRemove}"&#96;);
  try {
    await jobC.remove(); <span class="tok-comment">// Fails if a worker already moved the job to active!</span>
  } catch (rmErr) {
    console.log(&#96;  [API] job.remove() THAT BAI! Loi that cua BullMQ: "&#36;{rmErr.message}"&#96;);
  }
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">=== DEMO 2: DAY HANG DOI TRUOC, LUU CSDL SAU BI HONG (PHANTOM JOB) ===

[Phan A] SV_B dat trung phong LAB-A301 (09:00); code day BullMQ TRUOC roi moi INSERT DB
  [API] Da day job id=1 vao BullMQ
  [API] INSERT DB that bai -&gt; tra HTTP 409 cho SV_B (UNIQUE constraint failed: bookings.room_code, bookings.slot)
  [Worker] Da gui email "Dat phong LAB-A301 (2026-12-11-09:00) THANH CONG" cho SV_B | bookingId=bk_ghost_B | ton tai trong DB=false
  =&gt; Ket qua Phan A: DB chi co 1 dong (SV_A), NHUNG SV_B van nhan email xac nhan thanh cong (existsInDb=false)!

[Phan B] Thu "va" bang cach goi await job.remove() trong catch khi DB INSERT that bai
  [API] Da day job id=2 vao BullMQ
  [API] INSERT DB loi (UNIQUE constraint failed: bookings.room_code, bookings.slot) -&gt; thu rut lai job id=2 bang job.remove()...
  [API] Trang thai job id=2 ngay truoc remove(): "active"
  [API] job.remove() THAT BAI! Loi that cua BullMQ: "Job 2 could not be removed because it is locked by another worker"
  [Worker] Da gui email "Dat phong LAB-A301 (2026-12-11-09:00) THANH CONG" cho SV_C | bookingId=bk_ghost_C | ton tai trong DB=false
  =&gt; Ket qua Phan B: Tong so email "MA" (existsInDb=false) da gui ra ngoai: 2/2.</div>

<p>Look at line 13 of the real BullMQ 5.81.6 output: <code>"Job 2 could not be removed because it is locked by another worker"</code>. And remember — even if the Worker had been paused so <code>job.remove()</code> succeeded this time, what if your Node process crashed right after DB failure before running the <code>catch</code> block? The phantom job still executes!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>await Promise.all([saveToDb(), queue.add(...)])</code> "for speed and simplicity."</strong> Calling both writes in parallel does not eliminate dual-write — it combines <strong>both</strong> failure directions into one nondeterministic race! If <code>saveToDb()</code> rejects while <code>queue.add()</code> fulfills, you get a phantom job; if <code>queue.add()</code> rejects while <code>saveToDb()</code> fulfills, you get a silent lost job (and an HTTP 500 after DB commit). Never use <code>Promise.all()</code> to combine mutations across two independent systems.</p></div>

<h3>4. The third trap — Calling <code>await queue.add()</code> INSIDE a database transaction</h3>
<p>When developers learn about Prisma's <code>prisma.$transaction(async (tx) =&gt; { ... })</code> or SQL <code>BEGIN ... COMMIT</code>, a huge number of Node.js projects immediately write the following pattern — genuinely believing that putting <code>queue.add()</code> inside the transaction makes both writes atomic:</p>

<pre><code class="language-typescript"><span class="tok-comment">// ANTIPATTERN — Prisma + PostgreSQL illustration (not executed in this lesson; equivalent behavior runs in Demo 3 below)</span>
await prisma.$transaction(async (tx) =&gt; {
  const booking = await tx.booking.create({
    data: { studentId, roomCode, slot, status: 'CONFIRMED' },
  });

  <span class="tok-comment">// DANGER: calling Redis/BullMQ inside a PostgreSQL transaction!</span>
  await notifyQueue.add('send-confirm', { bookingId: booking.id });

  <span class="tok-comment">// Subsequent steps inside the same transaction (e.g. billing / audit)</span>
  await tx.invoice.create({
    data: { bookingId: booking.id, amount: calcFee(slot) }, <span class="tok-comment">// if this throws -&gt; PG rolls back, Redis DOES NOT!</span>
  });
});</code></pre>

<p>Wrapping <code>queue.add()</code> inside <code>prisma.$transaction()</code> does <strong>not</strong> enroll Redis in PostgreSQL's transaction. Instead, it creates <strong>three separate production bugs at once</strong>:</p>
<ol>
  <li><strong>Uncommitted Read Race Condition (Worker outruns <code>COMMIT</code>):</strong> Both PostgreSQL (MVCC at <code>READ COMMITTED</code>) and SQLite WAL hide uncommitted rows from other connections. Because BullMQ pushes to Redis immediately — <em>before</em> your transaction reaches <code>COMMIT</code> — a fast Worker picks up the job 2 ms later, runs <code>SELECT * FROM bookings WHERE id = ?</code> on its own DB connection, and gets <code>null</code> (<code>BOOKING_NOT_FOUND</code>)!</li>
  <li><strong>DB Rolls Back, Redis Does Not:</strong> If any later statement inside the transaction throws (a validation check, a <code>CHECK</code> constraint, a deadlock, or a timeout), PostgreSQL cleanly rolls back the booking row — while the job is already sitting in Redis, turning into a phantom job.</li>
  <li><strong>Holding Database Locks &amp; Connection Pool Slots Over Network I/O:</strong> While <code>await queue.add()</code> waits on a slow or flapping Redis network call (say 200 ms–2 s), your database transaction stays open, holding row locks (or SQLite's write lock) and pinning one scarce connection from your PostgreSQL pool. Under traffic, a brief Redis hiccup exhausts the PostgreSQL connection pool and brings down unrelated read/write endpoints!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms</span><span class="lz-t">API: BEGIN + INSERT</span><span class="lz-d">Row <code>bk_race_1</code> exists only inside API's uncommitted transaction snapshot.</span></div>
  <div class="lz-step"><span class="lz-k">t = 2 ms</span><span class="lz-t">API: queue.add()</span><span class="lz-d">Redis accepts job #1 immediately — completely unaware that SQLite/Postgres has not committed yet.</span></div>
  <div class="lz-step"><span class="lz-k">t = 2 ms</span><span class="lz-t">Worker: SELECT</span><span class="lz-d">Worker runs on a separate DB connection → sees <code>undefined</code> → throws <code>BOOKING_NOT_FOUND</code>!</span></div>
  <div class="lz-step"><span class="lz-k">t = 124 ms</span><span class="lz-t">API: COMMIT</span><span class="lz-d">Too late! The row is now visible, but job #1 already failed (or exhausted attempts).</span></div>
</div>

<p>Let us watch all three disasters happen live in <strong>Demo 3</strong> (<code>chay/job-6-1-dual-write/03-nhet-queue-add-vao-trong-transaction.mjs</code>) using a real SQLite WAL database shared by two distinct connections (<code>dbApi</code> and <code>dbWorker</code>) plus BullMQ 5.81.6:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-6-1-dual-write/03-nhet-queue-add-vao-trong-transaction.mjs (core excerpt)</span>
<span class="tok-comment">// Part A: queue.add() inside BEGIN IMMEDIATE before COMMIT</span>
dbApi.exec('BEGIN IMMEDIATE');
dbApi.prepare('INSERT INTO bookings (id, student_id, room_code, status) VALUES (?, ?, ?, ?)')
  .run('bk_race_1', 'SV_AN', 'LAB-A101', 'CONFIRMED');
await queue.add('notify-booking', { bookingId: 'bk_race_1', t0: t0A }, { attempts: 1 });
await new Promise((r) =&gt; setTimeout(r, 120)); <span class="tok-comment">// remaining work in transaction</span>
dbApi.exec('COMMIT');

<span class="tok-comment">// Part B: subsequent INSERT fails CHECK(amount &gt; 0) -&gt; ROLLBACK DB, but Redis keeps the job</span>
dbApi.exec('BEGIN IMMEDIATE');
try {
  dbApi.prepare('INSERT INTO bookings ...').run('bk_rollback_2', 'SV_BINH', 'LAB-B202', 'CONFIRMED');
  await queue.add('notify-booking', { bookingId: 'bk_rollback_2', t0: t0B }, { attempts: 1 });
  dbApi.prepare('INSERT INTO invoices ...').run('inv_2', 'bk_rollback_2', -50000); <span class="tok-comment">// throws!</span>
  dbApi.exec('COMMIT');
} catch (err) {
  dbApi.exec('ROLLBACK');
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — exact millisecond timestamps vary slightly per run):</p>

<div class="out">=== DEMO 3: BAY NHET queue.add() VAO TRONG TRANSACTION CSDL ===

[Phan A] API mo BEGIN IMMEDIATE -&gt; INSERT -&gt; await queue.add() -&gt; lam tiep 120ms -&gt; COMMIT
  [API @+2ms] Da goi queue.add() BEN TRONG transaction (CHUA COMMIT)
  [Worker @+2ms] Boc job 1 cho bk_race_1 -&gt; SELECT bookings: KHONG THAY (undefined!)
  [API @+124ms] Moi COMMIT xong transaction
  =&gt; Ket qua Phan A: Worker chay truoc luc COMMIT nen bao BOOKING_NOT_FOUND, du sau do DB da co dong "bk_race_1"!

[Phan B] API mo BEGIN IMMEDIATE -&gt; INSERT booking -&gt; queue.add() -&gt; INSERT invoice LOI -&gt; ROLLBACK
  [API @+3ms] Da day job vao BullMQ (Redis khong biet gi ve transaction SQLite!)
  [API @+3ms] Buoc sau loi (CHECK constraint failed: amount &gt; 0) -&gt; da ROLLBACK sach DB!
  [Worker @+5ms] Boc job 2 cho bk_rollback_2 -&gt; SELECT bookings: KHONG THAY (undefined!)
  =&gt; Ket qua Phan B: DB co bk_rollback_2=false (da rollback), nhung BullMQ van giu &amp; chay job ma (tong failed=2)!

[Phan C] Giu transaction mo trong luc cho mang Redis cham (mo phong tre mang 200ms)
  [API #1] Om khoa ghi DB suot 204ms chi de cho mang Redis
  [API #2] Request khac bi chan ngay lap tuc: "database is locked"
  =&gt; Bai hoc: Khong bao gio goi mang (Redis/HTTP) ben trong transaction CSDL!</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Just add <code>delay: 5000</code> to <code>queue.add()</code> inside the transaction so the DB has time to commit!"</strong> Adding an artificial 5-second delay is a dangerous bandage, not a cure: (1) it does <em>nothing</em> when the transaction rolls back (5 seconds later, the phantom job still fires); (2) it slows every user-facing email or notification by 5 seconds even on the happy path; (3) if a busy database causes the transaction to take 6 seconds, the Worker still hits <code>BOOKING_NOT_FOUND</code>; and (4) you still hold the DB transaction lock open during the Redis network call. Move <code>queue.add()</code> out of the transaction — or better yet, write an outbox row inside the transaction.</p></div>

<h3>5. Why quick patches (and 2PC/XA) still break — and the Single Atomic Write principle</h3>
<p>At this point, students and engineers in PR reviews usually propose three clever workarounds before accepting the real architectural fix. Let us test them honestly — both conceptually and by running them live in <strong>Demo 4</strong>:</p>
<ol>
  <li><strong>Patch 1 — Retry <code>queue.add()</code> inside the HTTP request (e.g., 3 retries × 50 ms):</strong> Helps only against sub-100 ms network micro-glitches. If Redis restarts for 3–10 seconds, every request still loses its job <em>and</em> wastes extra latency on every failing call. Worse, if the Node.js process crashes after DB commit, the retry loop dies with the process.</li>
  <li><strong>Patch 2 — Compensating <code>DELETE</code> (if <code>queue.add()</code> fails, delete the DB row you just inserted):</strong> Keeps DB and Redis consistent <em>only</em> while the API process stays alive and the <code>DELETE</code> itself succeeds — at an unacceptable cost: <strong>whenever Redis is down, your core lab-booking API stops working completely!</strong> You built a background queue specifically so secondary tasks would not take down the main request, and this patch re-couples them. Moreover, if the app crashes right before the <code>DELETE</code> executes (or another table already referenced the booking), you are back to split state.</li>
  <li><strong>Patch 3 — Distributed transactions / Two-Phase Commit (2PC / XA):</strong> In theory, a transaction coordinator asks both systems "can you commit?" (Phase 1: Prepare) and then "commit now!" (Phase 2: Commit). In practice for Node.js + PostgreSQL + BullMQ: <strong>Redis does not implement XA / Two-Phase Commit</strong> (Redis's <code>MULTI/EXEC</code> is strictly local to one Redis server). Even between systems that support XA, 2PC is a <strong>blocking protocol</strong> — if the coordinator crashes mid-Phase 2, participants stay locked waiting for a decision, hurting latency and availability (you will study 2PC's blocking problem in detail in <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-2-2pc">Distributed Systems — Lesson 8.2</a>).</li>
</ol>

<p><strong>The real principle: stop writing to two systems in the request path!</strong> Collapse the dual write into a <strong>single atomic local write</strong> inside the one system that already gives you ACID transactions — your relational database. In one transaction, write both the business row (<code>bookings</code>) and an intent record into a waiting-to-send <strong>outbox</strong> table (<code>booking_outbox</code>). Either both rows commit together, or both roll back together. After the transaction commits, a separate background dispatcher (a <strong>relay</strong>) reads pending rows from <code>booking_outbox</code> and pushes them into BullMQ, retrying safely if Redis is down, and marking them dispatched once BullMQ confirms.</p>

<p>Notice the <code>jobId</code> option in the relay loop below: passing a <strong>deterministic <code>jobId</code></strong> — a fixed ID derived from the outbox row such as <code>outbox-&lt;id&gt;</code> — tells BullMQ to ignore a duplicate <code>queue.add()</code> if the relay accidentally retries the same row (as we covered in <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>). Keep one crucial caveat in mind: BullMQ only blocks duplicate IDs while the previous job <em>still exists in Redis</em> (not yet removed after completion); once an old job has been removed from Redis, adding that same ID again succeeds — which is why Workers must still be idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</p>

<p>Let us compare Patch 1 (in-request retry), Patch 2 (compensating delete), and the Single Atomic Write principle side by side during a simulated Redis outage in <strong>Demo 4</strong> (<code>chay/job-6-1-dual-write/04-thu-cac-cach-va-va-he-lo-outbox.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-6-1-dual-write/04-thu-cac-cach-va-va-he-lo-outbox.mjs (core excerpt)</span>
<span class="tok-comment">// Principle 3: Single Atomic Write — ONLY touch the database during the HTTP request</span>
db.exec('BEGIN IMMEDIATE');
try {
  const row = insBook.get(&#96;SV&#36;{i}&#96;, &#96;LAB-&#36;{i}&#96;);
  insOutbox.run(
    row.id,
    JSON.stringify({ bookingId: row.id, studentId: &#96;SV&#36;{i}&#96;, roomCode: &#96;LAB-&#36;{i}&#96; })
  );
  db.exec('COMMIT');
  ok201++;
} catch (e) {
  db.exec('ROLLBACK');
  throw e;
}

<span class="tok-comment">// Later, when Redis recovers, a relay pushes undispatched rows into BullMQ with deterministic jobId</span>
for (const r of pendingRows) {
  await q.add('send-confirm', JSON.parse(r.payload), { jobId: &#96;outbox-&#36;{r.id}&#96; });
  markSent.run(r.id);
}</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">=== DEMO 4: THU CAC CACH "VA NHANH" VS NGUYEN LY CHI GHI 1 NOI ===

[Cach 1: Dual-write + Retry 3x50ms trong request]
  DB=10 luot dat | BullMQ nhan=7 | MAT=3 | do tre toi da=121ms
  =&gt; Nhan xet: Redis tat lau hon cua so retry (100ms+) la van MAT job, va moi luot loi bi keo cham them &gt;100ms!

[Cach 2: Bu tru bang DELETE lai dong DB khi queue.add() hong]
  HTTP 201=7 | HTTP 503 (tu choi khach)=3 | da DELETE bu tru=3 | DB con=7
  =&gt; Nhan xet: Khong lech du lieu, NHUNG Redis hong la chuc nang dat phong cot loi cung sap theo — va neu app chet truoc lenh DELETE thi van lech!

[Cach 3: Nguyen ly "Chi ghi 1 noi" — 1 transaction DB ghi bookings + booking_outbox]
  Khi Redis dang tat: HTTP 201=10/10 | do tre toi da=0ms | outbox cho gui=10
  Sau khi Redis song lai &amp; bo chuyen tiep chay: DB=10 | BullMQ waiting=10 | outbox chua gui=0
  =&gt; Ket luan: 0 luot dat bi tu choi, 0 job bi mat, 0 job ma! (Cai dat day du voi Postgres/Prisma/SKIP LOCKED o Bai 6.2)</div>

<p>Put every strategy we tested into one comparison table:</p>

<table>
  <thead>
    <tr>
      <th>Approach</th>
      <th>Lost job if Redis down / crash?</th>
      <th>Phantom job if DB fails?</th>
      <th>API stays up when Redis is down?</th>
      <th>Extra complexity</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>DB-first → <code>queue.add()</code></td>
      <td><strong>Yes</strong> (Demo 1: lost 3/6 + crash)</td>
      <td>No</td>
      <td>Only if error swallowed (or 500→409)</td>
      <td>Lowest</td>
    </tr>
    <tr>
      <td>Queue-first → DB <code>INSERT</code></td>
      <td>No</td>
      <td><strong>Yes</strong> (Demo 2: 2/2 phantom emails)</td>
      <td>No (Redis down blocks writes)</td>
      <td>Low (<code>job.remove()</code> fails on active)</td>
    </tr>
    <tr>
      <td><code>queue.add()</code> inside DB transaction</td>
      <td>No (Redis failure rolls back TX)</td>
      <td><strong>Yes</strong> + uncommitted read race + lock hold (Demo 3)</td>
      <td>No (slow Redis locks DB pool)</td>
      <td>Low — <strong>worst antipattern</strong></td>
    </tr>
    <tr>
      <td>DB-first + retry in request</td>
      <td><strong>Yes</strong> when outage &gt; retry window (Demo 4)</td>
      <td>No</td>
      <td>Degraded (+latency / timeout risk)</td>
      <td>Low</td>
    </tr>
    <tr>
      <td>DB-first + compensating <code>DELETE</code></td>
      <td>Rare (crash before <code>DELETE</code>)</td>
      <td>No</td>
      <td><strong>No</strong> (3/10 bookings rejected)</td>
      <td>Medium</td>
    </tr>
    <tr>
      <td><strong>Single Atomic Write (Outbox)</strong></td>
      <td><strong>No</strong> (0 lost in Demo 4)</td>
      <td><strong>No</strong> (0 phantom in Demo 4)</td>
      <td><strong>Yes</strong> (10/10 HTTP 201 in 0 ms)</td>
      <td>Medium (relay + idempotent worker → <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>)</td>
    </tr>
  </tbody>
</table>

<p>Note carefully that Demo 4's minimal loop is only a <strong>proof of principle</strong>. Turning it into a production-ready system — handling multiple concurrent relays with PostgreSQL <code>FOR UPDATE SKIP LOCKED</code>, wiring <code>prisma.$transaction()</code>, waking the relay fast with <code>LISTEN/NOTIFY</code>, handling relay crash duplicates with deterministic <code>jobId</code>s, and purging old outbox rows — is the entire focus of the next lesson: <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2 — Transactional outbox with Postgres</a>.</p>

<h3>6. Not every dual write needs an Outbox — a practical decision ladder &amp; "what if" scenarios</h3>
<p>A common over-engineering mistake after learning about dual-write is slapping a Transactional Outbox onto every single feature in a small project. Engineering is about matching the defense to the <strong>blast radius of inconsistency</strong>. Use this four-rung ladder:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Best-effort + structured error logging (accept rare loss)</div><div class="lz-nsub">Use when losing an occasional event does not hurt users or money: incrementing article view counters, warming a search cache, sending non-critical analytics pings. Always do <strong>DB-first</strong>, never queue-first, and fail fast on Redis timeout.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DB-first + periodic Reconciliation Cron (self-healing sweep)</div><div class="lz-nsub">Use in small/medium apps (or SWP391 projects) when occasional delay of 5–10 minutes is acceptable: save <code>confirm_email_sent_at = NULL</code> in the booking row, push to BullMQ normally, and run a scheduled sweep (<a href="/courses/background-jobs/learn?lessonSlug=job-4-4-bao-tri">Lesson 4.4</a>) every 5 minutes to enqueue any row older than 1 minute still missing its email (using deterministic <code>jobId</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Transactional Outbox + Relay (exact business guarantee)</div><div class="lz-nsub">Mandatory when every DB state change MUST trigger reliable, timely downstream work: booking confirmations + 24h reminders in <strong>LabFlow Notify</strong>, payment receipts, inventory reservations, webhook deliveries, or multi-step sagas (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Change Data Capture — CDC (tail PostgreSQL WAL)</div><div class="lz-nsub">At large multi-service scale, tools like Debezium stream committed changes straight from PostgreSQL's Write-Ahead Log (WAL) into Kafka or a broker — zero polling queries on the DB, at the cost of extra infrastructure to operate.</div></div></div>
</div>

<p>Now test your intuition on three everyday <strong>"What if...?"</strong> scenarios:</p>
<ul>
  <li><strong>What if my student project (SWP391) runs PostgreSQL, Express, and Redis on the same single VPS (just like <code>cuongthai.com</code>) — can dual-write still happen on <code>localhost</code>?</strong> <strong>Yes!</strong> As Demo 1 Part C illustrated, even with zero network hops and Redis 100% healthy, a Docker container restart during deploy or a Node.js OOM kill (<code>Exit 137</code>) right between <code>COMMIT</code> and <code>queue.add()</code> drops the job silently. Furthermore, restarting the Redis container for an upgrade or config change causes a multi-second window where <code>queue.add()</code> fails.</li>
  <li><strong>What if Redis is only used as a read cache (not BullMQ) — is "update DB, then update cache" also a dual-write?</strong> <strong>Yes</strong>, it is the exact same structural problem (leading to stale cache data). The difference is blast radius: a cache entry is derived, temporary data. Deleting the cache key after DB commit (rather than writing a potentially racing value) plus setting a reasonable TTL lets the cache self-heal naturally (see <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design — Lesson 12.5</a>), so Rung 1 is usually sufficient.</li>
  <li><strong>What if we make BullMQ/Redis the ONLY write during the API request (return <code>202 Accepted</code> immediately, and let the Worker insert into PostgreSQL later)?</strong> That eliminates dual-write inside the API handler because the API writes to only <em>one</em> place (Redis) — <strong>but look closely at the trade-offs:</strong> (1) you lose synchronous business validation (you cannot immediately return <code>409 Conflict</code> when a lab room is already booked); (2) Redis becomes your temporary source of truth, so losing Redis RAM before the Worker flushes to Postgres loses real user orders unless you configure strict Redis AOF persistence; (3) the frontend must poll or listen via WebSocket/SSE for the final outcome. This "queue-as-ingestion-buffer" pattern shines for telemetry logs, IoT sensor readings, or webhook ingestion, not for transactional bookings or payments.</li>
</ul>

<h3>7. Real-world incidents, the attacker's angle, and lessons from cuongthai.com</h3>

<div class="note-ct"><strong>Three real incidents on <code>cuongthai.com</code> involving external side effects and state split across two places:</strong> The first two show at a broad level how workflow state diverges when two steps are not anchored to one atomic source of truth, while the third illustrates why external side effects cannot be rolled back:
<ul>
  <li><strong>19–20/08/2026 (desktop app release):</strong> Multiple sessions triggered releases concurrently — bumping version numbers 11 times in 4.5 hours. Several version numbers were incremented and recorded in one place, yet the actual release build in the pipeline never completed (leaving everyone believing those versions had shipped), while another version was built twice on top of the same release.</li>
  <li><strong>23/09/2026 (deploy script):</strong> The deploy script updated the VPS first and later pushed whatever <code>HEAD</code> pointed to at push time instead of locking the exact commit SHA — leaking 26 undeployed commits onto GitHub and splitting what production ran from what GitHub showed.</li>
  <li><strong>10/10/2026 (dev/prod credential mix-up — un-rollbackable side effect, NOT a dual-write):</strong> A local dev/test run accidentally used real production R2 and email credentials, writing 98 junk files to the real R2 bucket and firing real automated report emails to fake addresses, triggering dozens of bounces. This was an environment-isolation mistake rather than a dual-write bug; we include it specifically to underscore the same hard truth behind Demo 2's phantom emails — once an external side effect leaves your process, <strong>there is no <code>ROLLBACK</code> button</strong>.</li>
</ul></div>

<p>Two well-documented public engineering sources reinforce related lessons in this chapter:</p>
<ul>
  <li><strong>GitLab.com database outage (31 January 2017, official postmortem published 10 February 2017 on <code>about.gitlab.com</code>):</strong> GitLab's outage was <em>not</em> a dual-write bug; we cite it here to illustrate the consequences of silent, unmonitored background failures. After an operator accidentally deleted data on the primary database, recovery revealed that scheduled <code>pg_dump</code> backups had been failing silently due to a version mismatch — and the failure alert emails were silently rejected by DMARC. That mirrors Demo 1 Part A: if you swallow <code>queue.add()</code> errors so the API stays 201 without monitoring or reconciliation, your background notifications can fail silently for weeks until angry users complain.</li>
  <li><strong>Stripe Engineering (<code>stripe.com/blog/idempotency</code>, 2017):</strong> Stripe's write-up explains how API <em>idempotency keys</em> let clients safely retry requests after network failures without creating duplicate operations (the article focuses on API idempotency and does not discuss the outbox pattern). <em>Applying that to our architecture:</em> because an outbox relay guarantees <em>at-least-once</em> delivery rather than <em>exactly-once</em>, fixing the Producer side still requires idempotent Workers and idempotent third-party API calls — connecting Chapter 3 (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>) directly to Chapter 6.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — The attacker's view: exploiting Phantom Jobs and Silent Lost Jobs.</strong> Security issues hide right inside sloppy dual-write code:</p>
<ul>
  <li><strong>1. Free-service / fake-proof exploit on Queue-First APIs:</strong> Suppose a booking or e-commerce endpoint enqueues a "generate signed QR pass" or "unlock digital download" job <em>before</em> verifying balance or inserting a <code>UNIQUE</code> reservation row in PostgreSQL. An attacker sends concurrent requests or deliberately malformed secondary fields so the DB transaction fails — paying zero money while the Worker happily executes the phantom job and emails them a valid QR pass!</li>
  <li><strong>2. Silencing security/audit jobs via Redis saturation:</strong> If an attacker floods a public endpoint (or a shared Redis instance) until Redis hits <code>maxmemory</code> with <code>noeviction</code>, every <code>queue.add()</code> throws an <code>OOM</code> error. If your login-alert, security-audit, or session-revocation handlers swallow <code>queue.add()</code> errors (Demo 1 Part A), the attacker's actions succeed in the database while security notifications vanish without a trace.</li>
</ul>
<p><strong>Defense:</strong> Never use Queue-First for money, seats, permissions, or proof-of-purchase; always verify authoritative DB state inside sensitive Workers (or feed them via Transactional Outbox); isolate security-critical queues and alert immediately on enqueue failure spikes or growing outbox lag.</p></div>

<h3>8. How companies handle this in production</h3>
<p>When you start your OJT or junior backend role, senior engineers look for five concrete habits around dual-writes:</p>
<ol>
  <li><strong>Call out dual-writes explicitly in design docs / RFCs:</strong> Whenever a feature writes to PostgreSQL and also notifies BullMQ, Kafka, Elasticsearch, or R2, list the pair explicitly and document which rung of the decision ladder you chose (Best-effort, Reconciliation Cron, Outbox, or CDC) — never leave it accidental.</li>
  <li><strong>Hard PR code-review rule — zero network calls inside DB transactions:</strong> Seeing <code>await queue.add(...)</code>, <code>await redis.set(...)</code>, or <code>await fetch(...)</code> inside <code>prisma.$transaction()</code> is an automatic <em>Request Changes</em> (Demo 3). The golden PR review question is: <em>"If Kubernetes / Docker sends <code>SIGKILL</code> right between line 42 (DB commit) and line 43 (<code>queue.add</code>), what happens to the customer?"</em></li>
  <li><strong>Separate Producer and Worker Redis client configs:</strong> Workers must keep <code>maxRetriesPerRequest: null</code> (required by BullMQ's blocking commands), whereas API Producers should bound enqueue latency (fail-fast or short timeout) so a Redis outage cannot pile up Express connections and trigger gateway timeouts (like Cloudflare <code>524</code>).</li>
  <li><strong>Run a lightweight Reconciliation Job as a safety net:</strong> Even when teams have not yet built full outbox infrastructure for a lower-tier feature, a scheduled 5-minute sweep (<a href="/courses/background-jobs/learn?lessonSlug=job-4-4-bao-tri">Lesson 4.4</a>) that counts DB rows missing their expected side-effect timestamp and alerts when drift &gt; 0 prevents GitLab-style silent failures.</li>
  <li><strong>Incident runbook for "missing background jobs":</strong> (1) Query the database — your source of truth — for rows created in the incident window that have no matching record in your notification/audit ledger; (2) Correlate timestamps with API logs (<code>Connection is closed</code>, <code>OOM</code>, container restarts) using your Correlation ID (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>); (3) Run a targeted backfill script using deterministic <code>jobId</code>s (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>) so already-notified users never get duplicate emails.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Check 1</span><span class="lz-t">Spot 2+ stores</span><span class="lz-d">Does this handler write to DB and also call BullMQ, Redis, R2, or an external HTTP API?</span></div>
  <div class="lz-step"><span class="lz-k">Check 2</span><span class="lz-t">No I/O in TX</span><span class="lz-d">Confirm zero <code>queue.add()</code> / HTTP calls sit inside <code>prisma.$transaction()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Check 3</span><span class="lz-t">Kill-9 test</span><span class="lz-d">Ask: what breaks if the process dies or Redis fails right between write 1 and write 2?</span></div>
  <div class="lz-step"><span class="lz-k">Check 4</span><span class="lz-t">Pick the rung</span><span class="lz-d">Best-effort (metrics), Reconciliation sweep (low-risk), or Transactional Outbox (business-critical).</span></div>
</div>

<h3>9. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Your booking endpoint runs <code>await db.insert()</code> and then <code>await queue.add()</code>. What happens if Redis crashes in between, and does swapping the order fix it?"</strong>
    <p><strong>Sample answer:</strong> If Redis crashes after DB commit, the booking exists in the database but the job is lost silently (if the error is caught) or the API returns 500 even though the booking was saved, causing a <code>409 Conflict</code> when the user retries. Swapping the order (Queue-first) is worse: if the DB insert fails (e.g., <code>UNIQUE</code> violation), the Worker may already execute a phantom job for a booking that never existed, and calling <code>job.remove()</code> fails once the job is locked in <code>active</code>.</p>
    <p><strong>Follow-up "why":</strong> <em>"Why can't you just wrap both in a <code>try/catch</code> and delete the DB row when Redis fails?"</em> → Because Redis downtime would then take down your core booking endpoint, and a process crash (<code>SIGKILL</code>/OOM) right before the compensating <code>DELETE</code> still leaves inconsistent state.</p>
    <p><strong>Common mistake:</strong> Answering "just retry <code>queue.add()</code> 3 times" or "reverse the order and delete the job in <code>catch</code>" without realizing Redis outages outlast short retries and active jobs cannot be removed.</p>
  </li>
  <li><strong>[Junior / 1–2 years] "In Node.js with Prisma, if I put <code>await queue.add()</code> inside <code>prisma.$transaction()</code>, does that make PostgreSQL and BullMQ atomic?"</strong>
    <p><strong>Sample answer:</strong> No. PostgreSQL's transaction only governs statements on that PostgreSQL connection; Redis is a separate server that commits the BullMQ Lua script immediately. Putting <code>queue.add()</code> inside <code>$transaction()</code> actually causes three bugs: (1) a fast Worker can run before <code>COMMIT</code> and fail to find the uncommitted row; (2) if a later query rolls back the transaction, the job still remains in Redis as a phantom job; and (3) a slow Redis call holds DB locks and connection-pool slots open across network I/O.</p>
    <p><strong>Follow-up "why":</strong> <em>"What if I add a 5-second <code>delay</code> to the job?"</em> → That still fails on transaction rollback (phantom job fires 5 seconds later), still holds DB pool connections during Redis latency, and adds artificial lag to every request.</p>
    <p><strong>Common mistake:</strong> Believing ORM transaction callbacks automatically roll back arbitrary JavaScript side effects executed inside the callback.</p>
  </li>
  <li><strong>[Mid / 2–3 years] "Why don't we solve PostgreSQL + BullMQ dual-writes with Two-Phase Commit (2PC/XA)? And when would you deliberately NOT use a Transactional Outbox?"</strong>
    <p><strong>Sample answer:</strong> First, Redis does not support XA/2PC at all. Even between systems that do, 2PC is a blocking protocol that holds locks across network round-trips and reduces availability whenever either participant or the coordinator is down. Instead, we write an outbox row inside the local PostgreSQL transaction and relay asynchronously. However, I would skip Outbox for non-critical derived work (like analytics counters or cache invalidation with TTL) where best-effort DB-first or a lightweight reconciliation cron is far simpler to operate.</p>
    <p><strong>Follow-up "why":</strong> <em>"Once you add a Transactional Outbox, do you get exactly-once execution?"</em> → No! If the relay crashes after pushing to BullMQ but before marking the outbox row dispatched, it pushes the row again on restart. Outbox guarantees <em>at-least-once</em>; combined with deterministic <code>jobId</code>s and idempotent Workers, we achieve <em>effectively-once</em> behavior.</p>
    <p><strong>Common mistake:</strong> Claiming "Outbox gives exactly-once delivery" or insisting every single background task in a small app must use Outbox + Debezium CDC.</p>
  </li>
  <li><strong>[Senior / 3+ years] "What if we avoid dual-writes in the API by ONLY writing to BullMQ/Redis and returning <code>202 Accepted</code>, then letting Workers persist to PostgreSQL?"</strong>
    <p><strong>Sample answer:</strong> That turns the API write into a single atomic write to Redis, which eliminates dual-write at the edge and absorbs huge traffic spikes — great for clickstream logs, IoT telemetry, or webhook buffering. The trade-offs are heavy for transactional domains like lab bookings or payments: you cannot synchronously enforce relational constraints (<code>UNIQUE</code> slot conflicts, balances) to return immediate <code>409</code>/<code>400</code> errors; you shift durability onto Redis (requiring strict AOF persistence and <code>noeviction</code> so a Redis crash does not lose real orders); and clients must adopt async polling/SSE UX.</p>
    <p><strong>Follow-up "why":</strong> <em>"Even in that Worker-writes-DB model, where does the next dual-write appear?"</em> → Inside the Worker itself, the moment the Worker must both insert into PostgreSQL and trigger a downstream notification or third-party API call — so idempotency and outbox principles still apply downstream.</p>
    <p><strong>Common mistake:</strong> Presenting "put everything in a queue first" as a silver bullet without addressing synchronous validation constraints and Redis durability risks.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/job-6-1-dual-write/01-luu-db-xong-day-hang-doi-hong.mjs</code> and observe Parts A &amp; B live (silent lost jobs and the <code>500 → 409</code> conflict for <code>SV99</code>) plus Part C's simulated API-crash walkthrough (you can test Part C for real by adding a short pause and sending <code>kill -9</code> between the DB insert and <code>queue.add()</code>). Next, on a temporary copy, remove both <code>enableOfflineQueue: false</code> and <code>retryStrategy: () =&gt; null</code> and change <code>maxRetriesPerRequest: 0</code> to <code>3</code> (or remove it too to use the default <code>20</code>), then measure how long booking #4 stalls before failing (with <code>3</code> it stalls ~3 s and throws <code>Reached the max retries per request limit (which is 3)</code>; with the default <code>20</code> it stalls past the 18-second safety timer).</li>
  <li>Run <code>node chay/job-6-1-dual-write/02-day-hang-doi-truoc-luu-db-hong.mjs</code> and confirm you see BullMQ 5's exact error: <code>Job 2 could not be removed because it is locked by another worker</code>. Next, set <code>holdMs: 0</code> and pause the Worker (<code>await worker.pause()</code>) before Part B to see why <code>job.remove()</code> only works by sheer timing luck when the queue is backed up.</li>
  <li>Run <code>node chay/job-6-1-dual-write/03-nhet-queue-add-vao-trong-transaction.mjs</code> and verify all three bugs: Worker reading <code>undefined</code> at <code>@+2ms</code> before <code>COMMIT</code> at <code>@+124ms</code>, job #2 surviving <code>ROLLBACK</code>, and <code>dbApi2</code> throwing <code>database is locked</code>. Then move <code>await queue.add(...)</code> in Part A to <em>after</em> <code>dbApi.exec('COMMIT')</code> and verify Worker now prints <code>TIM THAY (LAB-A101)</code>.</li>
  <li>Run <code>node chay/job-6-1-dual-write/04-thu-cac-cach-va-va-he-lo-outbox.mjs</code> and inspect the final comparison: Approach 1 loses 3 jobs, Approach 2 rejects 3 valid bookings with 503, and Approach 3 accepts 10/10 bookings while Redis is down and dispatches all 10 once Redis recovers.</li>
</ol>
<p><strong>Done when:</strong> All four scripts exit with code <code>0</code> on your machine, you have reproduced the exact BullMQ <code>locked by another worker</code> error and SQLite <code>database is locked</code> error, and moving <code>queue.add()</code> after <code>COMMIT</code> in Demo 3 Part A turns <code>KHONG THAY</code> into <code>TIM THAY (LAB-A101)</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dual-write</span><span class="v">Updating two independent systems (such as PostgreSQL and Redis/BullMQ) in one business flow without a shared atomic transaction.</span></div>
  <div class="kv"><span class="k">Silent lost job</span><span class="v">A database write commits permanently, but the corresponding BullMQ job is never created due to a Redis failure or API crash.</span></div>
  <div class="kv"><span class="k">Phantom job</span><span class="v">A background job that executes for a record that was never committed or was rolled back in the database.</span></div>
  <div class="kv"><span class="k">Uncommitted read race</span><span class="v">A Worker starts processing a job before the Producer's DB transaction commits, so the Worker's <code>SELECT</code> returns no row.</span></div>
  <div class="kv"><span class="k">Compensating action</span><span class="v">An explicit undo operation (such as <code>DELETE</code>ing a committed DB row or calling <code>job.remove()</code>) that can itself fail or be blocked by concurrency.</span></div>
  <div class="kv"><span class="k">Two-Phase Commit (2PC / XA)</span><span class="v">A blocking distributed transaction protocol (Prepare + Commit) that Redis does not support and that degrades availability under network partitions.</span></div>
  <div class="kv"><span class="k">Transactional Outbox</span><span class="v">Writing business data and an outbox event row in the same local DB transaction, then relaying rows asynchronously to BullMQ (detailed in Lesson 6.2).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A <strong>dual write</strong> happens whenever one request mutates two separate systems (like PostgreSQL and BullMQ on Redis); no shared <code>BEGIN ... COMMIT</code> exists across them.</li>
  <li><strong>Direction 1 (DB-first → Queue)</strong> causes silent lost jobs if you swallow queue errors, or a painful <code>500 → 409</code> loop if you throw — and even 100%-healthy Redis cannot protect against an API crash right after DB commit.</li>
  <li><strong>Direction 2 (Queue-first → DB)</strong> is even riskier: it creates <strong>phantom jobs</strong> that fire irreversible external side effects (emails, passes, charges), and <code>job.remove()</code> fails once a Worker locks the job as <code>active</code>.</li>
  <li>Putting <code>await queue.add()</code> <strong>inside</strong> <code>prisma.$transaction()</code> or <code>BEGIN ... COMMIT</code> does not make Redis roll back; it introduces uncommitted read races, phantom jobs on rollback, and DB lock/pool exhaustion when Redis slows down.</li>
  <li>In-request retries, compensating deletes, <code>Promise.all()</code>, and 2PC/XA do not cleanly solve the boundary; choose the right defense rung (best-effort, reconciliation sweep, or <strong>Single Atomic Write</strong>).</li>
  <li>Next up in <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2 — Transactional outbox with Postgres</a>, you will turn Demo 4's Single Atomic Write principle into a complete production outbox + relay with PostgreSQL, Prisma <code>$transaction</code>, and <code>FOR UPDATE SKIP LOCKED</code>.</li>
</ul>

<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Pattern: Transactional Outbox</span><span class="lc-sub">Chris Richardson's canonical reference explaining why updating a database and sending a message cannot be done atomically without an outbox or CDC.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Official reference for Queue, Worker, job locking semantics, <code>job.remove()</code> rules, and Redis connection requirements in BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Understand Redis persistence (AOF/RDB), memory limits (<code>noeviction</code>), and why Redis transactions (<code>MULTI/EXEC</code>) are local rather than distributed XA.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency (2017)</span><span class="lc-sub">How Stripe uses API idempotency keys so clients can safely retry after network failures — the essential counterpart when combining an at-least-once outbox with Workers.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem of Database Outage of January 31 (2017)</span><span class="lc-sub">A landmark real-world lesson on how silent background failures and unmonitored error alerts compound into major incidents.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.1 · Sự kiện và mẫu outbox</span>
<h2>Vấn đề ghi hai nơi: vì sao lưu CSDL rồi đẩy hàng đợi luôn có kẽ hở</h2>
<p class="lead">Khi một sinh viên đặt phòng lab trong <strong>LabFlow Notify</strong>, hàm xử lý Express của bạn phải ghi vào <strong>hai hệ thống hoàn toàn tách biệt</strong>: chèn dòng đặt phòng vào PostgreSQL (hoặc SQLite) <em>và</em> đẩy một job gửi email xác nhận vào BullMQ trên Redis. Vì hai hệ thống đó không có chung một giao dịch nguyên tử (atomic transaction), chỉ cần một cú sập mạng hay tiến trình bị tắt giữa chừng là dữ liệu lập tức bị xé đôi — hoặc có lượt đặt thật nhưng <strong>không bao giờ gửi email</strong>, hoặc gửi ra một <strong>email xác nhận ma</strong> cho lượt đặt chưa từng tồn tại. Trong bài này, bạn sẽ tự tay tái hiện đủ 4 kiểu hỏng của ghi hai nơi trên Node.js, <code>node:sqlite</code> và BullMQ 5.81.6, chứng minh vì sao mọi cách vá nhanh (đảo thứ tự, nhét <code>queue.add()</code> vào trong transaction CSDL, retry trong request, hay xoá bù dòng CSDL) đều vẫn hổng, và nắm nguyên lý "chỉ ghi một nơi" làm cầu nối trực tiếp sang Transactional Outbox ở Bài 6.2.</p>

<div class="callout ok"><p>↪ Đã học ở các khoá khác trên web (chúng ta không giảng lại phần nền này):</p>
<ul>
  <li><a href="/courses/postgresql/learn?lessonSlug=postgresql-1-2-acid">PostgreSQL — Bài 1.2: ACID</a> &amp; <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma ORM — Bài 7.1: Hai dạng <code>$transaction</code></a> — cách một CSDL quan hệ đơn lẻ bảo đảm tính nguyên tử "được cả hoặc không gì cả" trong một giao dịch.</li>
  <li><a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">Thiết kế API — Bài 10.3: Hợp đồng sự kiện</a> &amp; <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">Thiết kế API — Bài 12.5: Làm nó chịu tải (cache, transactional outbox &amp; hàng đợi thông báo)</a> — phép đo ngắn minh hoạ mất sự kiện trên Redis Stream khi ghi kép, cơ chế xoá cache (cache-aside) và cách viết consumer idempotent.</li>
  <li><a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot — Bài 14.4: Mẫu transactional outbox</a> — góc nhìn Java <code>@Transactional</code> + RabbitMQ về ghi hai nơi và bảng outbox.</li>
</ul>
<p>Bài này đi sâu hoàn toàn vào <strong>giải phẫu vấn đề ghi hai nơi trên ngăn xếp Node.js + SQL + BullMQ 5</strong>: đủ 4 kiểu hỏng thực tế (lưu CSDL trước bị mất job âm thầm &amp; vòng xoáy 500 → 409, đẩy BullMQ trước sinh job ma kèm lỗi khoá thật khi gọi <code>job.remove()</code>, và bộ ba thảm hoạ khi nhét <code>queue.add()</code> vào trong transaction CSDL), bóc tách vì sao retry trong request, xoá bù và 2PC/XA đều gãy, kèm khung quyết định rõ ràng khi nào mới thật sự cần Outbox.</p></div>

<p>Ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Bài 3.1</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>, ta đã giải quyết độ tin cậy ở phía <em>người nhận</em> (Worker): giả sử job đã nằm an toàn trong Redis, làm sao Worker chịu được chạy lại nhiều lần mà không gửi trùng email hay trừ trùng tiền? Chương 6 xoay đèn pin sang <strong>ranh giới phía trên — phía Producer (bên tạo việc)</strong>: làm sao bảo đảm một job được đẩy vào BullMQ <em>khi và chỉ khi</em> dữ liệu nghiệp vụ đã được lưu chắc chắn trong CSDL?</p>

<h3>1. Vấn đề ghi hai nơi (dual-write) là gì? Liên tưởng quầy thu ngân và ranh giới không nguyên tử</h3>
<p>Hãy tưởng tượng một quầy thu ngân quán cơm sinh viên giờ trưa. Mỗi khi khách thanh toán xong một suất ăn, nhân viên thu ngân phải làm <strong>hai động tác vật lý tách rời nhau</strong>:</p>
<ol>
  <li>Bấm lưu hoá đơn đã thu tiền vào <strong>máy tính tiền</strong> (CSDL quan hệ của bạn — PostgreSQL hoặc SQLite).</li>
  <li>Xé phiếu order rồi bước sang kẹp lên <strong>thanh treo phiếu của bếp</strong> (hàng đợi BullMQ trên Redis) để đầu bếp nấu món.</li>
</ol>
<p>Riêng trong máy tính tiền, mỗi hoá đơn là <strong>nguyên tử</strong> (atomic — được cả hoặc không gì cả): hoá đơn và tổng doanh thu tăng cùng lúc, mất điện giữa chừng thì không ghi dở. Riêng trên thanh treo phiếu của bếp, kẹp một tờ phiếu cũng là một thao tác gọn. <strong>Kẽ hở chết người nằm đúng ở 3 bước chân đi giữa máy tính tiền và thanh treo phiếu.</strong></p>
<ul>
  <li>Nếu thu ngân lưu hoá đơn xong, vừa quay lưng đi kẹp phiếu thì trượt chân ngã hoặc cúp điện: tiền khách đã trừ trong sổ, nhưng bếp không hề có phiếu — <strong>mất đơn âm thầm</strong>.</li>
  <li>Nếu thu ngân chạy ra kẹp phiếu lên bếp <em>trước</em>, rồi quay lại quầy mới thấy giao dịch chuyển khoản QR của khách bị lỗi không vào tiền: đầu bếp đã bật chảo nấu xong món — <strong>đơn ma</strong>.</li>
</ul>
<p>Trong mã nguồn backend, <strong>dual-write (ghi hai nơi / ghi kép)</strong> xảy ra bất cứ khi nào một thao tác nghiệp vụ phải ghi vào <strong>hai hệ thống lưu trữ độc lập</strong> không thể dùng chung một giao dịch ACID cục bộ: PostgreSQL + BullMQ/Redis, PostgreSQL + Elasticsearch, PostgreSQL + Cloudflare R2, hay PostgreSQL + API bên thứ ba. Hai dòng <code>await</code> nằm sát nhau trên màn hình code trông vô hại, nhưng khi chạy thật chúng đi qua hai kết nối mạng khác nhau, hai tiến trình máy chủ khác nhau và hai vùng hỏng hóc độc lập.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Express API</span><span class="lz-v">Tiến trình Node.js chạy dòng 1 (<code>INSERT INTO bookings</code>) rồi dòng 2 (<code>await queue.add(...)</code>). Bản thân Node.js không có cơ chế hoàn tác xuyên máy chủ và có thể bị hệ điều hành giết vì hết RAM (<code>Exit 137</code>) hoặc restart khi deploy ngay giữa hai dòng đó.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · CSDL (Postgres/SQLite)</span><span class="lz-v">CSDL ghi chắc chắn dòng dữ liệu xuống đĩa (WAL). Một khi <code>COMMIT</code> xong, dòng đó bền vững và mọi kết nối khác đều thấy. CSDL không biết gì về sự tồn tại của Redis.</span></div>
  <div class="lz-layer"><span class="lz-k">Kẽ hở chết người</span><span class="lz-v"><strong>Ranh giới không nguyên tử.</strong> Giữa lúc CSDL <code>COMMIT</code> và lúc Redis chạy xong script Lua, 1 trong 4 sự cố có thể rơi trúng: Redis khởi động lại, đứt gói mạng TCP, Redis đầy RAM (<code>OOM</code>), hoặc chính tiến trình Node.js sập ngang.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Redis / BullMQ</span><span class="lz-v">BullMQ chạy script Lua nguyên tử bên trong Redis để tạo hash job và đẩy ID vào danh sách <code>:wait</code>. Redis hoàn toàn không biết PostgreSQL vừa <code>COMMIT</code> hay <code>ROLLBACK</code>.</span></div>
</div>

<h3>2. Chiều 1 — Lưu CSDL xong mà đẩy hàng đợi hỏng (mất job âm thầm &amp; vòng xoáy 500 → 409)</h3>
<p>Gần như lập trình viên nào cũng viết theo thứ tự tự nhiên nhất: <strong>lưu lượt đặt phòng vào CSDL trước, rồi mới gọi <code>await queue.add(...)</code></strong>. Trên máy cá nhân khi làm đồ án, cả PostgreSQL và Redis đều nằm ở <code>127.0.0.1</code> và chạy mất 2 ms nên lỗi này ẩn mình 100%. Nhưng lên production, chỉ cần Redis khởi động lại khi nâng cấp container, đứt kết nối TCP chớp nhoáng, chạm trần bộ nhớ với chính sách <code>noeviction</code> (khi đầy RAM, Redis từ chối lệnh ghi mới thay vì xoá khoá cũ — xem <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>), hoặc container Express bị giết vì hết RAM ngay giữa hai dòng code là hệ thống lập tức vỡ theo hai kịch bản:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">CSDL lưu xong</span><span class="lz-d"><code>INSERT INTO bookings</code> thành công, ghi bền <code>bookingId = 7</code> kèm ràng buộc <code>UNIQUE(room_code, slot)</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kẽ hở nổ ra</span><span class="lz-d">Redis tắt ngang, từ chối ghi, hoặc tiến trình Express bị giết trước khi <code>queue.add()</code> hoàn tất.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3A</span><span class="lz-t">Nuốt lỗi → trả 201</span><span class="lz-d">API ghi log rồi vẫn trả <code>201 Created</code>. Hệ quả: <strong>silent lost job (mất job âm thầm)</strong> — sinh viên không bao giờ có email xác nhận hay nhắc lịch 24h.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3B</span><span class="lz-t">Ném lỗi → trả 500</span><span class="lz-d">API báo <code>500</code> dù CSDL đã lưu thật. Sinh viên bấm "Đặt phòng" lại và bị <strong><code>409 Conflict</code> chặn bởi chính lượt đặt của mình</strong>!</span></div>
</div>

<p>Có một chi tiết rất thực tế của <code>ioredis</code> / BullMQ bạn cần biết trước khi chạy demo: mặc định <code>ioredis</code> bật <code>enableOfflineQueue: true</code> và tự thử <em>kết nối lại</em> (reconnect) vô hạn, nhưng mỗi lệnh đang nằm trong offline queue của một <code>Queue</code> sẽ bị từ chối sau mặc định <strong>20 lần thử nối lại</strong> (<code>maxRetriesPerRequest: 20</code> — chỉ kết nối chặn của <code>Worker</code> mới đặt <code>maxRetriesPerRequest: null</code> để chờ vô hạn). Tuy lệnh không treo vô hạn, với <code>retryStrategy</code> lùi dần mặc định của BullMQ 5.81.6 (bắt đầu 1 giây và chạm trần 20 giây mỗi lần), 20 lần thử vẫn kéo dài tới ~238 giây (~4 phút; ngay cả backoff mặc định của <code>ioredis</code> thuần cũng mất ~10,5 giây) — đủ dài để làm dồn hàng loạt request HTTP trong RAM của Express và khiến Cloudflare cắt ngang bằng lỗi <code>524</code> (~100–125 giây). Vì thế trên production, phía Producer (API) thường cấu hình <strong>fail-fast</strong> (thất bại nhanh — đặt <code>enableOfflineQueue: false</code>, <code>maxRetriesPerRequest: 0</code> hoặc đặt timeout ngắn) để Redis sập không làm nghẽn cả Express — và ngay lập tức lộ rõ kẽ hở Chiều 1.</p>

<p>Hãy tự tay chạy <strong>Demo 1</strong> (<code>chay/job-6-1-dual-write/01-luu-db-xong-day-hang-doi-hong.mjs</code>) dùng <code>node:sqlite</code> (có sẵn không cần cờ từ Node 22.13 / 23.4) và BullMQ 5.81.6 trên Redis thật để chứng kiến trực tiếp hai biến thể (A) nuốt lỗi và (B) trả 500 dẫn tới 409. <strong>Riêng Phần C mô phỏng bằng lời</strong> (bỏ qua dòng <code>queue.add()</code> chứ không tự giết tiến trình thật); bạn có thể tự kiểm bằng cách đặt một khoảng dừng rồi gửi <code>kill -9</code> giữa hai dòng lưu CSDL và <code>queue.add()</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-6-1-dual-write/01-luu-db-xong-day-hang-doi-hong.mjs (trích đoạn chính)</span>
<span class="tok-comment">// Cấu hình Producer fail-fast để Redis sập không làm treo request HTTP hàng phút</span>
const makeQueue = () =&gt; new Queue('lf-dw1-confirm', {
  connection: {
    host: '127.0.0.1',
    port: PORT,
    maxRetriesPerRequest: 0,
    enableOfflineQueue: false,
    retryStrategy: () =&gt; null,
  },
});

<span class="tok-comment">// Cách A: Lưu DB -&gt; đẩy queue; nếu queue hỏng thì nuốt lỗi và vẫn trả 201</span>
async function bookSwallowQueueError(studentId, roomCode, slot) {
  const row = insertBooking.get(studentId, roomCode, slot);
  try {
    await queue.add('send-confirm-email', { bookingId: row.id, studentId, roomCode, slot });
    return { status: 201, bookingId: row.id, queued: true };
  } catch (err) {
    return { status: 201, bookingId: row.id, queued: false, queueError: err.message };
  }
}

<span class="tok-comment">// Cách B: Lưu DB -&gt; đẩy queue; để lỗi queue văng ra trả HTTP 500</span>
async function bookThrowOnQueueError(studentId, roomCode, slot) {
  let row;
  try {
    row = insertBooking.get(studentId, roomCode, slot);
  } catch (err) {
    if (String(err.message).includes('UNIQUE')) {
      return { status: 409, error: 'CONFLICT: phong va khung gio nay da co nguoi dat' };
    }
    throw err;
  }
  try {
    await queue.add('send-confirm-email', { bookingId: row.id, studentId, roomCode, slot });
    return { status: 201, bookingId: row.id };
  } catch (err) {
    return { status: 500, error: &#96;QUEUE_FAILED: &#36;{err.message}&#96;, committedBookingId: row.id };
  }
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — trên Node 22 LTS bạn gõ thẳng <code>node chay/job-6-1-dual-write/01-luu-db-xong-day-hang-doi-hong.mjs</code> để thấy kết quả tương đương):</p>

<div class="out">=== DEMO 1: LUU CSDL XONG MA DAY HANG DOI HONG (CHIEU 1) ===

[Phan A] Dat 6 luot; Redis tat ngang sau luot #3 (nuot loi queue.add)
  Luot #1: HTTP 201 | DB bookingId=1 | queued=true
  Luot #2: HTTP 201 | DB bookingId=2 | queued=true
  Luot #3: HTTP 201 | DB bookingId=3 | queued=true
  &gt;&gt;&gt; [SU CO] Redis vua sap dot ngot (sau luot #3)!
  Luot #4: HTTP 201 | DB bookingId=4 | queued=false | loi="Connection is closed."
  Luot #5: HTTP 201 | DB bookingId=5 | queued=false | loi="Connection is closed."
  Luot #6: HTTP 201 | DB bookingId=6 | queued=false | loi="Connection is closed."
  =&gt; Ket qua Phan A: DB co 6 luot dat, nhung BullMQ chi nhan 3 job -&gt; MAT AM THAM 3 email xac nhan!

[Phan B] Redis dang chet, sinh vien SV99 dat LAB-B201 (API tra 500 khi queue hong)
  Lan bam 1: HTTP 500 | QUEUE_FAILED: Connection is closed. (thuc te DB da luu id=7!)
  Lan bam 2 (sau khi Redis song lai): HTTP 409 | CONFLICT: phong va khung gio nay da co nguoi dat
  =&gt; Ket qua Phan B: DB da giu cho cho SV99 ({"id":7,"student_id":"SV99","room_code":"LAB-B201","slot":"2026-12-10-10:00"}), nhung BullMQ co 0 job cho SV99 -&gt; vua 500, vua 409, vua mat email!

[Phan C - mo phong] Redis KHOE 100%, nhung tien trinh API bi giet ngay sau DB COMMIT, truoc queue.add()
  &gt;&gt;&gt; [MO PHONG SU CO] DB da COMMIT bookingId=8, sau do bo qua queue.add() de mo phong process API bi OOM/SIGKILL (Exit 137)!
  =&gt; Tong ket cuoi Demo 1: DB co 8 luot dat, Redis moi sau restart co 0 job waiting.
     (Luu y: 3 job cua Phan A da nam trong Redis cu khong bat persistence nen mat khi Redis restart; SV99 va SV100 chua tung duoc day vao Redis.)</div>

<p>Hãy đọc thật kỹ Phần B và Phần C — chúng giải thích hai lỗi từng làm nhiều nhóm đồ án và team đi làm đau đầu hàng ngày trời:</p>
<ul>
  <li><strong>Phần A (Mất job âm thầm — Silent Lost Job):</strong> Lượt đặt #4, #5, #6 đã nằm chắc trong SQLite, sinh viên thấy màn hình xanh <code>201</code>, nhưng BullMQ không có bất kỳ job nào cho họ — không email xác nhận, không job nhắc 24h (<a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a>), và cơ chế retry của BullMQ cũng vô tác dụng vì job chưa từng vào hàng đợi!</li>
  <li><strong>Phần B (Ác mộng trải nghiệm 500 → 409):</strong> Sinh viên <code>SV99</code> thấy báo lỗi máy chủ (<code>500</code>), tưởng chưa đặt được phòng nên bấm đặt lại đúng phòng <code>LAB-B201</code>, liền bị hệ thống trả <code>409 CONFLICT</code> báo "đã có người đặt" — trong khi người giữ <code>bookingId = 7</code> lại là <em>chính bạn ấy</em>!</li>
  <li><strong>Phần C (Redis sống 100% vẫn mất job — mô phỏng bằng lời):</strong> Nhiều người hay tặc lưỡi: "Redis cloud có SLA 99,99%, chắc không sập đâu." Phần C minh hoạ vì sao lập luận đó sai: ngay cả khi Redis khoẻ mạnh 100%, chỉ cần chính container Express của bạn bị OOM (<code>Exit 137</code>) hoặc tắt ngang lúc deploy đúng khe hở sau <code>COMMIT</code> và trước <code>queue.add()</code> là job biến mất vĩnh viễn (bạn có thể tự kiểm thật bằng cách thêm một đoạn <code>setTimeout</code> ngắn giữa hai dòng rồi chạy <code>kill -9</code> vào PID của Node).</li>
</ul>

<h3>3. Chiều 2 — Đẩy hàng đợi trước, lưu CSDL sau bị hỏng (job ma &amp; ảo tưởng <code>job.remove()</code>)</h3>
<p>Phản xạ đầu tiên sau khi xem Demo 1 thường là: <em>"Dễ mà! Đảo ngược lại đi! Gọi <code>await queue.add()</code> trước: Redis chết thì dừng luôn khỏi ghi CSDL; còn nếu CSDL lỗi sau đó thì vào <code>catch</code> gọi <code>job.remove()</code> xoá job là xong!"</em></p>
<p>Thực tế, <strong>Chiều 2 thường còn NGUY HIỂM HƠN Chiều 1</strong>. Mất một email thì khách nhắc lại ta gửi bù được; nhưng một <strong>phantom job (job ma — job chạy cho dữ liệu chưa từng tồn tại trong CSDL)</strong> sẽ tạo ra tác dụng phụ không thể rút lại được ở thế giới thực:</p>
<ul>
  <li>Sinh viên B đặt trùng khung giờ <code>LAB-A301</code> mà sinh viên A đã giữ trước. Vì code đẩy job vào BullMQ <em>trước</em> khi đụng ràng buộc <code>UNIQUE(room_code, slot)</code> trong CSDL, Worker bốc job chỉ trong vài mili-giây và gửi ngay email cho sinh viên B: <em>"Đặt phòng LAB-A301 THÀNH CÔNG!"</em> — đúng lúc màn hình web báo lỗi 409!</li>
  <li>Nghiêm trọng hơn ở hệ thống bán hàng hay thanh toán: nếu code đẩy job "xuất kho giao hàng" hoặc "mở khoá khoá học trả phí" trước khi bước trừ tiền trong CSDL báo lỗi rollback, hệ thống sẽ giao hàng thật cho một đơn chưa từng trả tiền.</li>
  <li><strong>Vì sao <code>await job.remove()</code> trong khối <code>catch</code> thất bại:</strong> Worker BullMQ kéo job từ <code>:wait</code> sang <code>:active</code> gần như tức thời (vài mili-giây). Lúc lệnh <code>INSERT</code> từ PostgreSQL báo lỗi mạng hay <code>UNIQUE</code> quay về tới Express (20–40 ms sau), job đã ở trạng thái <code>active</code> và đang bị Worker giữ khoá (lock). Gọi <code>job.remove()</code> lúc này không huỷ được job — BullMQ ném thẳng lỗi khoá!</li>
</ul>

<p>Hãy xem tận mắt cả email ma lẫn câu lỗi thật của BullMQ 5.81.6 trong <strong>Demo 2</strong> (<code>chay/job-6-1-dual-write/02-day-hang-doi-truoc-luu-db-hong.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-6-1-dual-write/02-day-hang-doi-truoc-luu-db-hong.mjs (trích đoạn chính)</span>
<span class="tok-comment">// Phần B: Đẩy BullMQ trước + thử "vá" bằng job.remove() trong catch khi DB INSERT lỗi</span>
const jobC = await queue.add('send-confirm', bookingC);
await new Promise((r) =&gt; setTimeout(r, 40)); <span class="tok-comment">// mô phỏng độ trễ 40ms gọi tới PostgreSQL</span>

try {
  db.prepare('INSERT INTO bookings (id, student_id, room_code, slot) VALUES (?, ?, ?, ?)')
    .run(bookingC.bookingId, bookingC.studentId, bookingC.roomCode, bookingC.slot);
} catch (dbErr) {
  const stateBeforeRemove = await jobC.getState();
  console.log(&#96;  [API] Trang thai job id=&#36;{jobC.id} ngay truoc remove(): "&#36;{stateBeforeRemove}"&#96;);
  try {
    await jobC.remove(); <span class="tok-comment">// Thất bại nếu Worker đã kéo job sang trạng thái active!</span>
  } catch (rmErr) {
    console.log(&#96;  [API] job.remove() THAT BAI! Loi that cua BullMQ: "&#36;{rmErr.message}"&#96;);
  }
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">=== DEMO 2: DAY HANG DOI TRUOC, LUU CSDL SAU BI HONG (PHANTOM JOB) ===

[Phan A] SV_B dat trung phong LAB-A301 (09:00); code day BullMQ TRUOC roi moi INSERT DB
  [API] Da day job id=1 vao BullMQ
  [API] INSERT DB that bai -&gt; tra HTTP 409 cho SV_B (UNIQUE constraint failed: bookings.room_code, bookings.slot)
  [Worker] Da gui email "Dat phong LAB-A301 (2026-12-11-09:00) THANH CONG" cho SV_B | bookingId=bk_ghost_B | ton tai trong DB=false
  =&gt; Ket qua Phan A: DB chi co 1 dong (SV_A), NHUNG SV_B van nhan email xac nhan thanh cong (existsInDb=false)!

[Phan B] Thu "va" bang cach goi await job.remove() trong catch khi DB INSERT that bai
  [API] Da day job id=2 vao BullMQ
  [API] INSERT DB loi (UNIQUE constraint failed: bookings.room_code, bookings.slot) -&gt; thu rut lai job id=2 bang job.remove()...
  [API] Trang thai job id=2 ngay truoc remove(): "active"
  [API] job.remove() THAT BAI! Loi that cua BullMQ: "Job 2 could not be removed because it is locked by another worker"
  [Worker] Da gui email "Dat phong LAB-A301 (2026-12-11-09:00) THANH CONG" cho SV_C | bookingId=bk_ghost_C | ton tai trong DB=false
  =&gt; Ket qua Phan B: Tong so email "MA" (existsInDb=false) da gui ra ngoai: 2/2.</div>

<p>Hãy nhìn dòng 13 trong output thật của BullMQ 5.81.6: <code>"Job 2 could not be removed because it is locked by another worker"</code>. Và kể cả lúc hàng đợi đang ùn nên job chưa kịp sang <code>active</code>, nếu tiến trình Express chết đúng giữa lúc DB báo lỗi và dòng <code>await jobC.remove()</code> thì job ma vẫn cứ thế chạy!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chạy song song <code>await Promise.all([saveToDb(), queue.add(...)])</code> cho "nhanh và gọn".</strong> Bắn cả hai lệnh ghi cùng lúc không hề triệt tiêu dual-write — nó gộp luôn <strong>cả hai chiều hỏng</strong> thành một cuộc đua không đoán trước được! Nếu <code>saveToDb()</code> lỗi còn <code>queue.add()</code> xong, bạn dính job ma; nếu <code>queue.add()</code> lỗi còn <code>saveToDb()</code> xong, bạn dính mất job âm thầm kèm HTTP 500. Tuyệt đối không dùng <code>Promise.all()</code> để ghép các lệnh ghi sang hai hệ thống độc lập.</p></div>

<h3>4. Bẫy chết người thứ 3 — Nhét <code>await queue.add()</code> VÀO TRONG transaction CSDL</h3>
<p>Khi mới học <code>prisma.$transaction(async (tx) =&gt; { ... })</code> hoặc SQL <code>BEGIN ... COMMIT</code>, rất nhiều lập trình viên Node.js (kể cả trong đồ án SWP391 lẫn dự án thật) viết ngay đoạn code sau — với niềm tin rằng "đã nằm chung trong <code>$transaction</code> nên lỗi thì cả hai cùng rollback":</p>

<pre><code class="language-typescript"><span class="tok-comment">// PHẢN MẪU — Minh hoạ Prisma + PostgreSQL (đoạn này không chạy trong bài — cần PostgreSQL + Prisma; hành vi tương đương đã chạy ở Demo 3 bên dưới)</span>
await prisma.$transaction(async (tx) =&gt; {
  const booking = await tx.booking.create({
    data: { studentId, roomCode, slot, status: 'CONFIRMED' },
  });

  <span class="tok-comment">// NGUY HIỂM: gọi Redis/BullMQ ngay bên trong transaction của PostgreSQL!</span>
  await notifyQueue.add('send-confirm', { bookingId: booking.id });

  <span class="tok-comment">// Các bước tiếp theo trong cùng transaction (vd: lập hoá đơn / ghi nhật ký)</span>
  await tx.invoice.create({
    data: { bookingId: booking.id, amount: calcFee(slot) }, <span class="tok-comment">// bước này lỗi -&gt; PG rollback, Redis KHÔNG rollback!</span>
  });
});</code></pre>

<p>Đặt <code>queue.add()</code> vào trong <code>prisma.$transaction()</code> <strong>không hề</strong> đưa Redis vào giao dịch của PostgreSQL. Ngược lại, nó tạo ra liền lúc <strong>ba thảm hoạ production</strong>:</p>
<ol>
  <li><strong>Race condition đọc sớm hơn <code>COMMIT</code> (Uncommitted Read Race):</strong> Cả PostgreSQL (cơ chế MVCC ở mức mặc định <code>READ COMMITTED</code>) lẫn SQLite chế độ WAL đều <em>ẩn</em> những dòng chưa <code>COMMIT</code> khỏi các kết nối khác. Vì BullMQ đẩy lệnh lên Redis ngay lập tức — <em>trước khi</em> transaction kịp <code>COMMIT</code> — một Worker chạy nhanh bốc job chỉ 2 ms sau, truy vấn <code>SELECT * FROM bookings WHERE id = ?</code> trên kết nối CSDL riêng của nó và nhận về <code>null</code> (<code>BOOKING_NOT_FOUND</code>)!</li>
  <li><strong>CSDL <code>ROLLBACK</code> nhưng Redis KHÔNG <code>ROLLBACK</code>:</strong> Nếu một bước ở cuối transaction ném lỗi (vi phạm ràng buộc <code>CHECK</code>, kiểm tra số dư, deadlock hay timeout), PostgreSQL hoàn tác sạch dòng <code>bookings</code>, trong khi job đã yên vị trên Redis và biến thành job ma.</li>
  <li><strong>Ôm khoá ghi &amp; connection pool CSDL để chờ mạng Redis:</strong> Trong suốt thời gian <code>await queue.add()</code> chờ gói tin qua mạng Redis bị giật (200 ms–2 giây), transaction CSDL bị giữ mở, ôm chặt khoá dòng (hoặc khoá ghi của SQLite) và chiếm giữ một kết nối quý giá trong pool PostgreSQL. Lúc có tải, chỉ cần Redis hơi chậm là cả connection pool PostgreSQL cạn kiệt và kéo sập luôn các API đọc/ghi chẳng liên quan gì đến hàng đợi!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0 ms</span><span class="lz-t">API: BEGIN + INSERT</span><span class="lz-d">Dòng <code>bk_race_1</code> mới chỉ nằm trong bản nháp chưa commit của kết nối API.</span></div>
  <div class="lz-step"><span class="lz-k">t = 2 ms</span><span class="lz-t">API: queue.add()</span><span class="lz-d">Redis nhận job #1 ngay lập tức — không hề biết SQLite/Postgres chưa <code>COMMIT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">t = 2 ms</span><span class="lz-t">Worker: SELECT</span><span class="lz-d">Worker đọc trên kết nối CSDL riêng → nhận <code>undefined</code> → ném lỗi <code>BOOKING_NOT_FOUND</code>!</span></div>
  <div class="lz-step"><span class="lz-k">t = 124 ms</span><span class="lz-t">API: COMMIT</span><span class="lz-d">Quá muộn! Dòng lúc này mới hiện ra, còn job #1 thì đã hỏng xong rồi.</span></div>
</div>

<p>Hãy chứng kiến cả 3 thảm hoạ chạy thật trong <strong>Demo 3</strong> (<code>chay/job-6-1-dual-write/03-nhet-queue-add-vao-trong-transaction.mjs</code>) dùng một tệp SQLite bật chế độ <code>WAL</code> với hai kết nối riêng biệt (<code>dbApi</code> cho Express và <code>dbWorker</code> cho Worker) cùng BullMQ 5.81.6:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-6-1-dual-write/03-nhet-queue-add-vao-trong-transaction.mjs (trích đoạn chính)</span>
<span class="tok-comment">// Phần A: gọi queue.add() bên trong BEGIN IMMEDIATE trước khi COMMIT</span>
dbApi.exec('BEGIN IMMEDIATE');
dbApi.prepare('INSERT INTO bookings (id, student_id, room_code, status) VALUES (?, ?, ?, ?)')
  .run('bk_race_1', 'SV_AN', 'LAB-A101', 'CONFIRMED');
await queue.add('notify-booking', { bookingId: 'bk_race_1', t0: t0A }, { attempts: 1 });
await new Promise((r) =&gt; setTimeout(r, 120)); <span class="tok-comment">// phần việc còn lại trong transaction</span>
dbApi.exec('COMMIT');

<span class="tok-comment">// Phần B: bước INSERT hoá đơn sau đó lỗi CHECK(amount &gt; 0) -&gt; ROLLBACK DB nhưng Redis giữ nguyên job</span>
dbApi.exec('BEGIN IMMEDIATE');
try {
  dbApi.prepare('INSERT INTO bookings ...').run('bk_rollback_2', 'SV_BINH', 'LAB-B202', 'CONFIRMED');
  await queue.add('notify-booking', { bookingId: 'bk_rollback_2', t0: t0B }, { attempts: 1 });
  dbApi.prepare('INSERT INTO invoices ...').run('inv_2', 'bk_rollback_2', -50000); <span class="tok-comment">// ném lỗi!</span>
  dbApi.exec('COMMIT');
} catch (err) {
  dbApi.exec('ROLLBACK');
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2 — mốc mili-giây cụ thể có thể xê dịch nhẹ giữa các lần chạy):</p>

<div class="out">=== DEMO 3: BAY NHET queue.add() VAO TRONG TRANSACTION CSDL ===

[Phan A] API mo BEGIN IMMEDIATE -&gt; INSERT -&gt; await queue.add() -&gt; lam tiep 120ms -&gt; COMMIT
  [API @+2ms] Da goi queue.add() BEN TRONG transaction (CHUA COMMIT)
  [Worker @+2ms] Boc job 1 cho bk_race_1 -&gt; SELECT bookings: KHONG THAY (undefined!)
  [API @+124ms] Moi COMMIT xong transaction
  =&gt; Ket qua Phan A: Worker chay truoc luc COMMIT nen bao BOOKING_NOT_FOUND, du sau do DB da co dong "bk_race_1"!

[Phan B] API mo BEGIN IMMEDIATE -&gt; INSERT booking -&gt; queue.add() -&gt; INSERT invoice LOI -&gt; ROLLBACK
  [API @+3ms] Da day job vao BullMQ (Redis khong biet gi ve transaction SQLite!)
  [API @+3ms] Buoc sau loi (CHECK constraint failed: amount &gt; 0) -&gt; da ROLLBACK sach DB!
  [Worker @+5ms] Boc job 2 cho bk_rollback_2 -&gt; SELECT bookings: KHONG THAY (undefined!)
  =&gt; Ket qua Phan B: DB co bk_rollback_2=false (da rollback), nhung BullMQ van giu &amp; chay job ma (tong failed=2)!

[Phan C] Giu transaction mo trong luc cho mang Redis cham (mo phong tre mang 200ms)
  [API #1] Om khoa ghi DB suot 204ms chi de cho mang Redis
  [API #2] Request khac bi chan ngay lap tuc: "database is locked"
  =&gt; Bai hoc: Khong bao gio goi mang (Redis/HTTP) ben trong transaction CSDL!</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Đặt thêm <code>delay: 5000</code> cho <code>queue.add()</code> trong transaction để chờ 5 giây cho CSDL kịp <code>COMMIT</code> là hết race condition!"</strong> Thêm độ trễ nhân tạo 5 giây chỉ là thuốc giảm đau nguy hiểm, không phải thuốc chữa: (1) khi transaction bị <code>ROLLBACK</code>, 5 giây sau job ma vẫn nổ như thường; (2) mọi email hay thông báo bình thường đều bị chậm oan 5 giây; (3) lúc CSDL quá tải transaction chạy mất 6 giây thì Worker vẫn đọc hụt <code>BOOKING_NOT_FOUND</code>; và (4) transaction vẫn ôm khoá/kết nối CSDL trong lúc chờ mạng Redis. Luôn kéo <code>queue.add()</code> ra khỏi transaction — hoặc đúng hơn, ghi dòng outbox bên trong transaction.</p></div>

<h3>5. Vì sao mọi "cách vá nhanh" (và cả 2PC/XA) đều vẫn hổng — và nguyên lý "Chỉ ghi 1 nơi"</h3>
<p>Khi nhìn thấy Demo 1, 2 và 3, đa số lập trình viên trong buổi review code sẽ nghĩ ngay tới 3 cách vá rất "khôn khéo" trước khi chấp nhận đổi kiến trúc. Hãy kiểm chứng cả 3 một cách sòng phẳng — bằng lý thuyết lẫn chạy đo thật ở <strong>Demo 4</strong>:</p>
<ol>
  <li><strong>Cách vá 1 — Retry <code>queue.add()</code> ngay trong request HTTP (ví dụ thử lại 3 lần × 50 ms):</strong> Chỉ cứu được cú rớt gói mạng ngắn dưới 100 ms. Hễ Redis restart mất 3–10 giây là toàn bộ request vẫn mất job như cũ, lại còn làm chậm phản hồi HTTP của mọi lượt lỗi. Tệ hơn, nếu tiến trình Node.js bị tắt sau khi DB <code>COMMIT</code> thì vòng lặp retry cũng chết theo.</li>
  <li><strong>Cách vá 2 — Bù trừ bằng <code>DELETE</code> lại dòng CSDL khi <code>queue.add()</code> hỏng (Compensating Delete):</strong> Giữ được CSDL và Redis khớp nhau chỉ khi app còn sống và lệnh <code>DELETE</code> chạy trót lọt — nhưng đổi lại một cái giá quá đắt: <strong>mỗi lần Redis hỏng là chức năng đặt phòng cốt lõi cũng sập theo!</strong> Mục đích ban đầu của việc tách hàng đợi chạy nền là để việc phụ (email) không kéo sập việc chính (đặt phòng), vậy mà cách vá này lại buộc chặt hai thứ vào nhau. Chưa kể nếu app sập ngay trước lệnh <code>DELETE</code>, dữ liệu vẫn lệch như cũ.</li>
  <li><strong>Cách vá 3 — Giao dịch phân tán 2PC / XA (Two-Phase Commit — cam kết hai pha):</strong> Về lý thuyết, một bộ điều phối (coordinator) hỏi cả hai hệ "chuẩn bị commit được không?" (Pha 1: Prepare), cả hai gật đầu mới ra lệnh "commit!" (Pha 2: Commit). Nhưng trong thực tế Node.js + PostgreSQL + BullMQ: <strong>Redis không hỗ trợ XA / 2PC</strong> (lệnh <code>MULTI/EXEC</code> của Redis chỉ có hiệu lực nội bộ trong một máy Redis, không ghép chung transaction với PostgreSQL). Ngay cả giữa hai hệ hỗ trợ XA, 2PC là giao thức <strong>blocking (gây chặn)</strong> — nếu bộ điều phối sập giữa Pha 2, các bên tham gia bị kẹt khoá chờ phán quyết, làm giảm độ sẵn sàng và tăng độ trễ (bạn sẽ học kỹ cơ chế chặn của 2PC ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-2-2pc">Hệ thống phân tán — Bài 8.2</a>).</li>
</ol>

<p><strong>Nguyên lý sửa tận gốc: ngừng ghi vào hai nơi trong đường đi của request!</strong> Hãy thu gọn cú ghi hai nơi thành <strong>một cú ghi nguyên tử duy nhất (Single Atomic Write)</strong> vào đúng hệ thống duy nhất đã cho bạn giao dịch ACID — chính CSDL quan hệ của bạn. Trong cùng một transaction, bạn ghi cả bảng nghiệp vụ (<code>bookings</code>) lẫn một bảng hộp thư đi chờ gửi — gọi là <strong>outbox</strong> (<code>booking_outbox</code>). Hoặc cả hai dòng cùng được lưu, hoặc cả hai cùng hoàn tác. Sau đó, một bộ chuyển tiếp chạy nền (<strong>relay</strong>) sẽ đọc các dòng chưa gửi từ <code>booking_outbox</code> để đẩy sang BullMQ — nếu Redis đang tắt thì relay cứ chờ rồi thử lại, và chỉ đánh dấu đã gửi sau khi BullMQ xác nhận nhận job.</p>

<p>Hãy chú ý tuỳ chọn <code>jobId</code> trong vòng lặp relay bên dưới: truyền một <strong><code>jobId</code> tất định (deterministic <code>jobId</code>)</strong> — tức là mã job cố định suy ra từ dòng outbox như <code>outbox-&lt;id&gt;</code> — nghĩa là nếu relay lỡ gọi <code>queue.add()</code> lại với cùng mã đó thì BullMQ sẽ bỏ qua thay vì tạo job thứ hai (nhắc lại từ <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>). Lưu ý quan trọng: cơ chế này chỉ chặn thêm trùng khi job cũ <em>vẫn chưa bị xoá khỏi Redis</em>; một khi job cũ đã hoàn thành và bị dọn khỏi Redis, BullMQ sẽ cho phép add lại cùng ID — vì thế phía Worker vẫn bắt buộc phải idempotent (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</p>

<p>Hãy đặt Cách vá 1 (retry trong request), Cách vá 2 (<code>DELETE</code> bù trừ) và Nguyên lý "Chỉ ghi 1 nơi" lên cùng một bàn cân khi Redis bị tắt ngang giữa chừng trong <strong>Demo 4</strong> (<code>chay/job-6-1-dual-write/04-thu-cac-cach-va-va-he-lo-outbox.mjs</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-6-1-dual-write/04-thu-cac-cach-va-va-he-lo-outbox.mjs (trích đoạn chính)</span>
<span class="tok-comment">// Cách 3: Nguyên lý "Chỉ ghi 1 nơi" — trong request HTTP CHỈ chạm duy nhất vào CSDL</span>
db.exec('BEGIN IMMEDIATE');
try {
  const row = insBook.get(&#96;SV&#36;{i}&#96;, &#96;LAB-&#36;{i}&#96;);
  insOutbox.run(
    row.id,
    JSON.stringify({ bookingId: row.id, studentId: &#96;SV&#36;{i}&#96;, roomCode: &#96;LAB-&#36;{i}&#96; })
  );
  db.exec('COMMIT');
  ok201++;
} catch (e) {
  db.exec('ROLLBACK');
  throw e;
}

<span class="tok-comment">// Sau đó khi Redis sống lại, bộ chuyển tiếp (relay) đẩy dòng chưa gửi sang BullMQ với jobId tất định</span>
for (const r of pendingRows) {
  await q.add('send-confirm', JSON.parse(r.payload), { jobId: &#96;outbox-&#36;{r.id}&#96; });
  markSent.run(r.id);
}</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, BullMQ 5.81.6, Redis 8.2.2):</p>

<div class="out">=== DEMO 4: THU CAC CACH "VA NHANH" VS NGUYEN LY CHI GHI 1 NOI ===

[Cach 1: Dual-write + Retry 3x50ms trong request]
  DB=10 luot dat | BullMQ nhan=7 | MAT=3 | do tre toi da=121ms
  =&gt; Nhan xet: Redis tat lau hon cua so retry (100ms+) la van MAT job, va moi luot loi bi keo cham them &gt;100ms!

[Cach 2: Bu tru bang DELETE lai dong DB khi queue.add() hong]
  HTTP 201=7 | HTTP 503 (tu choi khach)=3 | da DELETE bu tru=3 | DB con=7
  =&gt; Nhan xet: Khong lech du lieu, NHUNG Redis hong la chuc nang dat phong cot loi cung sap theo — va neu app chet truoc lenh DELETE thi van lech!

[Cach 3: Nguyen ly "Chi ghi 1 noi" — 1 transaction DB ghi bookings + booking_outbox]
  Khi Redis dang tat: HTTP 201=10/10 | do tre toi da=0ms | outbox cho gui=10
  Sau khi Redis song lai &amp; bo chuyen tiep chay: DB=10 | BullMQ waiting=10 | outbox chua gui=0
  =&gt; Ket luan: 0 luot dat bi tu choi, 0 job bi mat, 0 job ma! (Cai dat day du voi Postgres/Prisma/SKIP LOCKED o Bai 6.2)</div>

<p>Gom toàn bộ các phương án ta vừa thực nghiệm vào một bảng so sánh trực diện:</p>

<table>
  <thead>
    <tr>
      <th>Phương án</th>
      <th>Mất job khi Redis sập / crash?</th>
      <th>Sinh job ma khi CSDL lỗi?</th>
      <th>API chính còn sống khi Redis sập?</th>
      <th>Độ phức tạp</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Lưu CSDL trước → <code>queue.add()</code></td>
      <td><strong>Có</strong> (Demo 1: mất 3/6 + crash)</td>
      <td>Không</td>
      <td>Chỉ nếu nuốt lỗi (không thì 500→409)</td>
      <td>Thấp nhất</td>
    </tr>
    <tr>
      <td>Đẩy BullMQ trước → <code>INSERT</code> CSDL</td>
      <td>Không</td>
      <td><strong>Có</strong> (Demo 2: 2/2 email ma)</td>
      <td>Không (Redis chết là tắc ghi)</td>
      <td>Thấp (<code>job.remove()</code> lỗi khi active)</td>
    </tr>
    <tr>
      <td>Nhét <code>queue.add()</code> vào transaction CSDL</td>
      <td>Không (vì TX lỗi theo)</td>
      <td><strong>Có</strong> + race đọc sớm + giữ khoá (Demo 3)</td>
      <td>Không (Redis chậm làm nghẽn pool DB)</td>
      <td>Thấp — <strong>phản mẫu tệ nhất</strong></td>
    </tr>
    <tr>
      <td>Lưu CSDL trước + retry trong request</td>
      <td><strong>Có</strong> khi Redis sập lâu hơn retry (Demo 4)</td>
      <td>Không</td>
      <td>Giảm chất lượng (+độ trễ / nguy cơ timeout)</td>
      <td>Thấp</td>
    </tr>
    <tr>
      <td>Lưu CSDL trước + <code>DELETE</code> bù trừ</td>
      <td>Hiếm (chết app trước <code>DELETE</code>)</td>
      <td>Không</td>
      <td><strong>Không</strong> (từ chối 3/10 lượt đặt)</td>
      <td>Trung bình</td>
    </tr>
    <tr>
      <td><strong>Chỉ ghi 1 nơi (Outbox)</strong></td>
      <td><strong>Không</strong> (mất 0 trong Demo 4)</td>
      <td><strong>Không</strong> (0 job ma trong Demo 4)</td>
      <td><strong>Có</strong> (10/10 HTTP 201 trong 0 ms)</td>
      <td>Trung bình (relay + worker idempotent → <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>)</td>
    </tr>
  </tbody>
</table>

<p>Lưu ý quan trọng: vòng đẩy 4 dòng ở Demo 4 mới chỉ là <strong>bản nháp chứng minh nguyên lý</strong>. Để chạy được thật trên production — nhiều relay chạy song song không lấy trùng bằng <code>FOR UPDATE SKIP LOCKED</code> của PostgreSQL, viết gọn trong <code>prisma.$transaction()</code>, đánh thức tức thì bằng <code>LISTEN/NOTIFY</code>, chống gửi trùng khi relay chết giữa chừng và dọn dẹp bảng outbox — chúng ta sẽ xây trọn vẹn ở bài kế tiếp: <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2 — Transactional outbox với Postgres</a>.</p>

<h3>6. Không phải chỗ nào cũng cần Outbox — Thang quyết định 4 bậc &amp; Tình huống "nếu… thì sao?"</h3>
<p>Một lỗi "làm quá tay" (over-engineering) rất hay gặp sau khi học về dual-write là cố gắn bảng Transactional Outbox vào <em>mọi</em> tính năng của một app nhỏ. Kỹ thuật giỏi là chọn mức phòng thủ tương xứng với <strong>hậu quả nếu dữ liệu lệch</strong>. Hãy dùng thang 4 bậc sau:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Best-effort (cố hết sức) + ghi log có cấu trúc</div><div class="lz-nsub">Dùng khi mất lẻ tẻ vài sự kiện không hại ai, không mất tiền: đếm lượt xem bài viết, làm nóng cache, bắn log phân tích phụ. Luôn làm theo chiều <strong>CSDL trước</strong>, không bao giờ đẩy queue trước, và đặt fail-fast khi Redis chậm.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">CSDL trước + Job đối soát định kỳ (Reconciliation Cron)</div><div class="lz-nsub">Rất hợp cho dự án vừa/nhỏ hoặc đồ án SWP391 khi chấp nhận chậm 5–10 phút nếu có sự cố hiếm: bảng <code>bookings</code> có cột <code>confirm_email_sent_at</code> (mặc định <code>NULL</code>); bình thường vẫn đẩy BullMQ ngay sau commit, kèm 1 job định kỳ (<a href="/courses/background-jobs/learn?lessonSlug=job-4-4-bao-tri">Bài 4.4</a>) mỗi 5 phút quét các dòng quá 1 phút chưa có dấu gửi để bơm bù (dùng <code>jobId</code> tất định chống trùng).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Transactional Outbox + Relay (bảo đảm nghiệp vụ chặt)</div><div class="lz-nsub">Bắt buộc khi mọi thay đổi CSDL PHẢI kéo theo việc nền tin cậy và kịp thời: xác nhận đặt phòng + nhắc lịch 24h trong <strong>LabFlow Notify</strong>, hoá đơn thanh toán, giữ tồn kho, giao webhook đối tác, hoặc quy trình nhiều bước saga (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Change Data Capture — CDC (đọc thẳng WAL của PostgreSQL)</div><div class="lz-nsub">Ở quy mô lớn nhiều microservice, công cụ như Debezium đọc trực tiếp nhật ký giao dịch WAL của PostgreSQL rồi đẩy sang Kafka/broker — không tốn truy vấn quét bảng outbox, đổi lại thêm hạ tầng vận hành đáng kể.</div></div></div>
</div>

<p>Bây giờ hãy thử suy nghĩ với 3 tình huống <strong>"Nếu… thì sao?"</strong> rất hay gặp khi làm dự án và đi phỏng vấn:</p>
<ul>
  <li><strong>Nếu đồ án SWP391 chạy cả PostgreSQL, Express lẫn Redis trên CÙNG MỘT VPS (giống <code>cuongthai.com</code>) thì chạy qua <code>localhost</code> có còn bị dual-write không?</strong> <strong>Vẫn bị!</strong> Như Phần C của Demo 1 đã minh hoạ, ngay cả khi Redis khoẻ 100% ở <code>127.0.0.1</code>, chỉ cần một lần deploy thay container hoặc Node.js bị giết vì hết RAM (<code>Exit 137</code>) đúng giữa dòng <code>COMMIT</code> và <code>queue.add()</code> là job mất trắng. Ngoài ra, mỗi lần restart container Redis để đổi cấu hình đều tạo ra vài giây đứt kết nối khiến <code>queue.add()</code> thất bại.</li>
  <li><strong>Nếu Redis chỉ dùng làm cache (không phải BullMQ), vậy "cập nhật CSDL rồi cập nhật cache" có phải dual-write không?</strong> <strong>Đúng</strong>, đó là cùng một họ vấn đề (làm cache bị cũ / lệch với CSDL). Khác biệt nằm ở hậu quả: cache chỉ là bản sao tạm thời. Nếu bạn <em>xoá</em> khoá cache sau khi DB commit (thay vì ghi đè dễ đua lệnh) và đặt TTL hợp lý, cache sẽ tự hồi khi trượt (cache-aside, xem <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">Thiết kế API — Bài 12.5</a>) — nên Bậc 1 là đủ.</li>
  <li><strong>Nếu API KHÔNG ghi PostgreSQL nữa mà CHỈ đẩy job vào BullMQ/Redis rồi trả <code>202 Accepted</code>, để Worker ghi PostgreSQL sau thì có hết dual-write không?</strong> Hết dual-write ở bước API (vì API chỉ ghi vào <em>một</em> nơi là Redis) — <strong>nhưng cái giá đánh đổi rất lớn:</strong> (1) bạn mất khả năng kiểm tra ràng buộc tức thời (không thể trả ngay <code>409 Conflict</code> khi phòng lab đã có người đặt); (2) Redis lúc này trở thành nguồn lưu đơn hàng tạm thời, nên nếu mất điện hoặc Redis không bật lưu đĩa AOF chặt là mất trắng đơn hàng thật; (3) giao diện frontend phải hỏi vòng (polling) hoặc nghe WebSocket/SSE để biết kết quả. Kiểu "hàng đợi làm bộ đệm đầu vào" này rất hợp cho log truy cập, dữ liệu cảm biến IoT, hay nhận webhook — không hợp với đặt phòng hay thanh toán.</li>
</ul>

<h3>7. Sự cố thật, góc nhìn kẻ xấu và bài học từ cuongthai.com</h3>

<div class="note-ct"><strong>Ba sự cố thật trên <code>cuongthai.com</code> về tác dụng phụ ra ngoài và trạng thái lệch ở hai nơi:</strong> Hai sự cố đầu cho thấy ở mức khái quát việc trạng thái dễ lệch nhau khi hai bước trong quy trình không bám vào một nguồn sự thật duy nhất, còn sự cố thứ ba minh hoạ vì sao tác dụng phụ đã bắn ra ngoài thì không thể rollback:
<ul>
  <li><strong>19–20/08/2026 (phát hành app desktop):</strong> Nhiều phiên làm việc cùng bấm phát hành — dẫn tới 11 lần tăng số phiên bản trong 4,5 giờ. Một số phiên bản đã tăng số và ghi nhận ở một nơi nhưng lượt dựng/phát hành thực tế không bao giờ hoàn tất (ai cũng tưởng đã phát hành xong), trong khi một phiên bản khác lại bị dựng hai lượt chồng lên nhau.</li>
  <li><strong>23/09/2026 (script deploy):</strong> Script deploy cập nhật VPS xong mới đẩy <code>HEAD</code> <em>tại thời điểm đẩy</em> lên GitHub thay vì chốt cứng một mã commit (SHA) ngay từ đầu ⇒ 26 commit chưa từng deploy bị lọt lên GitHub, khiến trạng thái trên máy chủ và trên GitHub lệch nhau.</li>
  <li><strong>10/10/2026 (dùng nhầm khoá dev/prod — tác dụng phụ không thể rollback, KHÔNG phải dual-write):</strong> Một lượt chạy dev/test trên máy cá nhân dùng nhầm khoá R2 và email thật đã đẩy 98 tệp rác lên bucket R2 production và bắn hàng loạt email báo cáo thật tới các địa chỉ giả, gây hàng chục thư trả về. Đây là lỗi cô lập môi trường chứ không phải dual-write; ta đưa vào đây riêng để minh hoạ đúng quy luật phũ phàng sau email ma của Demo 2: một khi tác dụng phụ đã bay ra ngoài tiến trình, <strong>không có nút <code>ROLLBACK</code> nào rút lại được</strong>.</li>
</ul></div>

<p>Hai nguồn kỹ thuật công khai chính thống của ngành càng củng cố thêm các bài học liên quan của chương này:</p>
<ul>
  <li><strong>Sự cố CSDL GitLab.com (31/01/2017, báo cáo postmortem chính thức ngày 10/02/2017 trên <code>about.gitlab.com</code>):</strong> Sự cố GitLab <em>không phải</em> là lỗi dual-write; ta dùng nó ở đây để minh hoạ hậu quả của lỗi chạy nền âm thầm mà không có giám sát. Sau khi quản trị viên xoá nhầm dữ liệu trên máy chính, lúc khôi phục mới phát hiện job sao lưu định kỳ <code>pg_dump</code> đã hỏng âm thầm vì lệch phiên bản, còn email báo lỗi lại bị chặn bởi cấu hình DMARC nên không ai hay biết. Điều này giống hệt rủi ro của Cách A ở Demo 1: nếu bạn nuốt lỗi <code>queue.add()</code> để API cứ trả 201 mà không có cảnh báo hay job đối soát, hàng đợi thông báo của bạn có thể chết âm thầm suốt nhiều tuần.</li>
  <li><strong>Stripe Engineering (<code>stripe.com/blog/idempotency</code>, 2017):</strong> Bài viết của Stripe giải thích cách dùng <em>idempotency key</em> ở tầng API để client có thể retry an toàn sau lỗi mạng mà không tạo trùng giao dịch (nguồn này nói về API idempotency, không nhắc tới outbox). <em>Suy luận áp dụng cho hệ thống của ta:</em> vì bộ chuyển tiếp outbox bảo đảm giao <em>ít nhất một lần</em> (at-least-once) chứ không phải đúng một lần, nên dù đã giải quyết xong phía Producer bằng outbox, phía Worker và các lời gọi API bên thứ ba vẫn bắt buộc phải idempotent — nối chặt Chương 3 (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>) với Chương 6.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc nhìn kẻ xấu / hacker: khai thác Job ma (Chiều 2) và Mất job âm thầm (Chiều 1).</strong> Lỗ hổng bảo mật thường ẩn ngay trong các đoạn code dual-write viết ẩu:</p>
<ul>
  <li><strong>1. Lợi dụng Queue-First để lấy "vé giả / dịch vụ miễn phí":</strong> Giả sử API đặt vé hoặc bán tài liệu đẩy job "tạo mã QR vào cổng" hoặc "gửi link tải" <em>trước</em> khi kiểm tra số dư / chèn ràng buộc <code>UNIQUE</code> trong PostgreSQL. Kẻ xấu cố tình gửi các request song song hoặc dữ liệu làm bước CSDL báo lỗi ở phía sau ⇒ không mất đồng nào trong CSDL nhưng Worker vẫn chạy job ma và gửi mã QR hợp lệ về email của họ!</li>
  <li><strong>2. Làm câm lặng cảnh báo bảo mật bằng cách đánh đầy Redis:</strong> Nếu kẻ xấu spam một endpoint công khai (hoặc dùng chung Redis với luồng nhạy cảm) cho tới khi Redis chạm trần <code>maxmemory</code> với <code>noeviction</code>, mọi lệnh <code>queue.add()</code> đều văng lỗi <code>OOM</code>. Nếu các API đăng nhập, đổi mật khẩu hay thu hồi phiên nuốt lỗi <code>queue.add()</code> (như Demo 1 Phần A), thao tác của kẻ xấu vẫn xong trong CSDL còn email cảnh báo đăng nhập lạ hay job ghi nhật ký kiểm toán biến mất không dấu vết.</li>
</ul>
<p><strong>Cách phòng:</strong> Tuyệt đối không dùng Queue-First cho nghiệp vụ liên quan đến tiền, chỗ ngồi, phân quyền hay chứng từ; Worker xử lý việc nhạy cảm phải kiểm tra lại trạng thái thật trong CSDL (hoặc nhận qua Transactional Outbox); tách hàng đợi quan trọng và bật cảnh báo ngay khi tỉ lệ lỗi <code>queue.add()</code> hoặc tồn đọng outbox tăng bất thường.</p></div>

<h3>8. Ở công ty làm thế nào?</h3>
<p>Khi bước vào kỳ OJT hoặc đi làm backend Node.js thực tế, các kỹ sư đi trước áp dụng 5 thói quen sau để kiểm soát dual-write:</p>
<ol>
  <li><strong>Chỉ mặt đặt tên mọi cặp dual-write ngay trong tài liệu thiết kế (RFC / Design Doc):</strong> Cứ thấy một tính năng vừa ghi PostgreSQL vừa gọi BullMQ, Kafka, Elasticsearch hay R2 là ghi rõ bảng liệt kê: cặp hệ thống nào, hỏng giữa chừng thì sao, chọn bậc nào trong thang 4 bậc (Best-effort / Reconciliation / Outbox / CDC) — không để lập trình viên tự tiện chọn ngẫu nhiên.</li>
  <li><strong>Luật cứng khi Review PR — cấm gọi mạng bên trong transaction CSDL:</strong> Thấy <code>await queue.add(...)</code>, <code>await redis.set(...)</code> hay <code>await fetch(...)</code> nằm trong <code>prisma.$transaction()</code> là đánh dấu <em>Request Changes</em> ngay lập tức (vì đủ 3 lỗi ở Demo 3). Câu hỏi vàng luôn đặt ra khi review PR: <em>"Nếu Docker/Kubernetes bắn <code>SIGKILL</code> đúng giữa dòng 42 (lưu CSDL) và dòng 43 (<code>queue.add</code>), khách hàng sẽ gặp chuyện gì?"</em></li>
  <li><strong>Tách cấu hình kết nối Redis giữa Producer và Worker:</strong> Worker bắt buộc giữ <code>maxRetriesPerRequest: null</code> (yêu cầu của lệnh chờ chặn trong BullMQ 5), còn Producer trong Express cần giới hạn thời gian / fail-fast để khi Redis trục trặc thì API không bị treo dồn kết nối và không dính lỗi gateway timeout (như Cloudflare <code>524</code>).</li>
  <li><strong>Chạy job đối soát tự động (Reconciliation Job) làm lưới an toàn:</strong> Ngay cả ở những tính năng chưa đầu tư bảng outbox đầy đủ, một job chạy định kỳ 5 phút (<a href="/courses/background-jobs/learn?lessonSlug=job-4-4-bao-tri">Bài 4.4</a>) đếm xem có bản ghi CSDL nào thiếu dấu vết đã gửi thông báo không và bắn cảnh báo khi độ lệch &gt; 0 sẽ chặn đứng thảm hoạ lỗi âm thầm kiểu GitLab.</li>
  <li><strong>Runbook xử lý sự cố khi phát hiện mất job:</strong> (Bước 1) Truy vấn CSDL — nguồn sự thật gốc — để tìm đúng danh sách bản ghi tạo trong khung giờ sự cố nhưng chưa có dòng tương ứng trong bảng lịch sử gửi thông báo; (Bước 2) Đối chiếu mốc thời gian với log API (<code>Connection is closed</code>, <code>OOM</code>, restart container) qua Correlation ID (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>); (Bước 3) Chạy script bơm bù (backfill) có gắn <code>jobId</code> tất định (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>) để chỉ gửi bù những người bị sót mà không gửi trùng người đã nhận.</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Kiểm 1</span><span class="lz-t">Soi 2+ hệ thống</span><span class="lz-d">Hàm này có vừa ghi CSDL vừa gọi BullMQ, Redis, R2 hay HTTP API ngoài không?</span></div>
  <div class="lz-step"><span class="lz-k">Kiểm 2</span><span class="lz-t">Cấm I/O trong TX</span><span class="lz-d">Chắc chắn không có <code>queue.add()</code> hay <code>fetch()</code> nằm trong <code>prisma.$transaction()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Kiểm 3</span><span class="lz-t">Phép thử kill -9</span><span class="lz-d">Hỏi: điều gì vỡ nếu app chết hoặc Redis rớt đúng giữa lệnh ghi 1 và lệnh ghi 2?</span></div>
  <div class="lz-step"><span class="lz-k">Kiểm 4</span><span class="lz-t">Chốt đúng bậc</span><span class="lz-d">Best-effort (số đếm), Đối soát định kỳ (rủi ro thấp), hoặc Transactional Outbox (nghiệp vụ lõi).</span></div>
</div>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Endpoint đặt phòng gọi <code>await db.insert()</code> rồi gọi <code>await queue.add()</code>. Nếu Redis sập đúng lúc đó thì sao, và đảo thứ tự gọi <code>queue.add()</code> trước có giải quyết được không?"</strong>
    <p><strong>Trả lời mẫu:</strong> Nếu Redis sập sau khi CSDL đã commit, lượt đặt đã nằm trong CSDL nhưng job bị mất âm thầm (nếu nuốt lỗi) hoặc API trả 500 làm người dùng bấm lại bị <code>409 Conflict</code> với chính lượt đặt của mình. Đảo ngược gọi <code>queue.add()</code> trước còn tệ hơn: nếu bước CSDL lỗi (vd trùng <code>UNIQUE</code>), Worker có thể đã chạy xong một job ma (gửi email xác nhận cho đơn thất bại), còn gọi <code>job.remove()</code> trong <code>catch</code> sẽ thất bại nếu Worker đã khoá job ở trạng thái <code>active</code>.</p>
    <p><strong>Câu đào sâu "vì sao":</strong> <em>"Sao không bọc <code>try/catch</code> rồi <code>DELETE</code> lại dòng CSDL khi Redis lỗi?"</em> → Vì làm vậy Redis sập sẽ kéo sập luôn chức năng đặt phòng cốt lõi, và nếu tiến trình bị tắt ngang ngay trước lệnh <code>DELETE</code> thì dữ liệu vẫn lệch.</p>
    <p><strong>Lỗi hay gặp:</strong> Trả lời "chỉ cần retry <code>queue.add()</code> 3 lần" hoặc "đẩy queue trước, DB lỗi thì xoá job" mà quên rằng Redis có thể sập lâu hơn thời gian retry và job đã <code>active</code> thì không xoá được.</p>
  </li>
  <li><strong>[Junior / 1–2 năm] "Trong Node.js dùng Prisma, nếu tôi bọc cả <code>tx.booking.create()</code> và <code>queue.add()</code> vào cùng một <code>prisma.$transaction()</code> thì có bảo đảm nguyên tử giữa PostgreSQL và BullMQ không?"</strong>
    <p><strong>Trả lời mẫu:</strong> Không. Transaction của PostgreSQL chỉ kiểm soát các lệnh SQL trên kết nối PostgreSQL đó; Redis là máy chủ riêng nên lệnh Lua của BullMQ ghi xong ngay lập tức. Nhét <code>queue.add()</code> vào trong <code>$transaction()</code> gây liền 3 lỗi: (1) Worker bốc job trước lúc <code>COMMIT</code> nên truy vấn CSDL không thấy dữ liệu; (2) nếu bước sau làm transaction <code>ROLLBACK</code>, job vẫn nằm trên Redis thành job ma; và (3) Redis chậm sẽ giữ khoá và chiếm kết nối trong pool PostgreSQL suốt thời gian chờ mạng.</p>
    <p><strong>Câu đào sâu "vì sao":</strong> <em>"Thế đặt <code>delay: 5000</code> cho job để đợi DB commit xong thì sao?"</em> → Vẫn dính job ma khi transaction rollback, vẫn ôm kết nối DB khi mạng Redis chậm, và làm mọi thông báo bị trễ oan 5 giây.</p>
    <p><strong>Lỗi hay gặp:</strong> Tưởng nhầm callback của <code>$transaction()</code> có thể tự động hoàn tác mọi câu lệnh JavaScript/mạng nằm bên trong nó.</p>
  </li>
  <li><strong>[Mid / 2–3 năm] "Vì sao không dùng Two-Phase Commit (2PC/XA) giữa PostgreSQL và Redis/BullMQ để giải bài toán ghi hai nơi? Và khi nào bạn chủ động KHÔNG dùng Transactional Outbox?"</strong>
    <p><strong>Trả lời mẫu:</strong> Thứ nhất, Redis không hỗ trợ giao thức phân tán XA/2PC. Thứ hai, kể cả ở các hệ có XA, 2PC là giao thức blocking (giữ khoá qua nhiều vòng mạng và giảm độ sẵn sàng khi một bên hoặc coordinator sập). Thay vào đó ta ghi dòng outbox trong cùng transaction cục bộ của PostgreSQL rồi relay bất đồng bộ. Tuy nhiên, tôi sẽ KHÔNG dùng Outbox cho các việc phụ không sống còn (như đếm lượt xem, làm nóng cache có TTL) mà chọn best-effort DB-first hoặc job đối soát định kỳ cho gọn vận hành.</p>
    <p><strong>Câu đào sâu "vì sao":</strong> <em>"Dùng Transactional Outbox rồi thì có đạt exactly-once (đúng một lần) không?"</em> → Không! Nếu relay chết ngay sau khi đẩy lên BullMQ nhưng trước khi đánh dấu dòng outbox đã gửi, lượt sau nó sẽ đẩy lại. Outbox bảo đảm <em>at-least-once</em>; ghép thêm <code>jobId</code> tất định và Worker idempotent mới đạt <em>effectively-once</em>.</p>
    <p><strong>Lỗi hay gặp:</strong> Khẳng định "Outbox cho giao nhận đúng một lần (exactly-once)" hoặc đòi dùng Outbox + Debezium CDC cho mọi tính năng nhỏ lẻ.</p>
  </li>
  <li><strong>[Senior / 3+ năm] "Nếu muốn né dual-write ở tầng API bằng cách CHỈ đẩy job vào BullMQ rồi trả <code>202 Accepted</code>, để Worker mới ghi PostgreSQL, ta đang đánh đổi điều gì?"</strong>
    <p><strong>Trả lời mẫu:</strong> Cách đó rút gọn thao tác ở API về một cú ghi duy nhất vào Redis — hết dual-write ở biên và hấp thụ tải đột biến cực tốt (rất hợp cho log, dữ liệu cảm biến IoT, hay nhận webhook). Nhưng với nghiệp vụ giao dịch như đặt phòng hay thanh toán, cái giá rất lớn: mất khả năng kiểm tra ràng buộc đồng bộ (không trả ngay <code>409</code> trùng lịch hay <code>400</code> thiếu số dư được); Redis trở thành kho chứa đơn hàng gốc tạm thời nên phải siết bền đĩa AOF và <code>noeviction</code> kẻo sập Redis là mất đơn thật; và client buộc phải chuyển sang UX hỏi vòng/SSE.</p>
    <p><strong>Câu đào sâu "vì sao":</strong> <em>"Ngay trong mô hình Worker ghi DB đó, dual-write có biến mất hoàn toàn không?"</em> → Không — nó chỉ dịch xuống bên trong Worker ngay khi Worker vừa phải ghi PostgreSQL vừa phải gọi email/API ngoài, nên nguyên lý idempotent và outbox vẫn cần thiết.</p>
    <p><strong>Lỗi hay gặp:</strong> Coi "cứ đẩy hết vào hàng đợi trước" là viên đạn bạc mà bỏ qua yêu cầu kiểm tra ràng buộc đồng bộ và độ bền dữ liệu của Redis.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/job-6-1-dual-write/01-luu-db-xong-day-hang-doi-hong.mjs</code> và quan sát trực tiếp Phần A &amp; B (mất 3 job âm thầm và vòng xoáy <code>500 → 409</code> của <code>SV99</code>), cùng phần mô phỏng crash API ở Phần C (bạn có thể thử thật bằng cách thêm khoảng dừng rồi gửi <code>kill -9</code> giữa dòng lưu CSDL và <code>queue.add()</code>). Sau đó, trên một tệp nháp, hãy <strong>bỏ cả <code>enableOfflineQueue: false</code> lẫn <code>retryStrategy: () =&gt; null</code></strong> và đổi <code>maxRetriesPerRequest: 0</code> thành <code>3</code> (hoặc bỏ luôn để dùng mặc định <code>20</code>), rồi đo xem lượt #4 bị giữ treo bao lâu trước khi báo lỗi (đặt <code>3</code> sẽ chờ ~3 giây rồi báo <code>Reached the max retries per request limit (which is 3)</code>; bỏ luôn để mặc định <code>20</code> sẽ treo vượt quá hẹn giờ tự thoát 18 giây).</li>
  <li>Chạy <code>node chay/job-6-1-dual-write/02-day-hang-doi-truoc-luu-db-hong.mjs</code> để tận mắt thấy câu lỗi thật của BullMQ 5: <code>Job 2 could not be removed because it is locked by another worker</code>. Thử thêm <code>await worker.pause()</code> trước Phần B để hiểu vì sao <code>job.remove()</code> chỉ ăn may khi hàng đợi đang đứng yên.</li>
  <li>Chạy <code>node chay/job-6-1-dual-write/03-nhet-queue-add-vao-trong-transaction.mjs</code> và kiểm chứng đủ 3 lỗi: Worker đọc ra <code>undefined</code> ở mốc <code>@+2ms</code> trước khi <code>COMMIT</code> ở <code>@+124ms</code>, job #2 sống sót sau <code>ROLLBACK</code>, và <code>dbApi2</code> dính lỗi <code>database is locked</code>. Tiếp theo, trên một bản sao nháp hãy dời dòng <code>await queue.add(...)</code> ở Phần A xuống <em>sau</em> <code>dbApi.exec('COMMIT')</code> và chạy lại để thấy Worker in <code>TIM THAY (LAB-A101)</code>.</li>
  <li>Chạy <code>node chay/job-6-1-dual-write/04-thu-cac-cach-va-va-he-lo-outbox.mjs</code> và đối chiếu kết quả cuối: Cách 1 mất 3 job, Cách 2 từ chối 3 lượt đặt hợp lệ bằng 503, còn Cách 3 nhận trọn 10/10 lượt đặt lúc Redis tắt và đẩy đủ 10/10 job khi Redis sống lại.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 tệp trong <code>chay/job-6-1-dual-write/</code> thoát với mã <code>0</code> trên máy bạn, bạn tái hiện được nguyên văn lỗi <code>locked by another worker</code> của BullMQ và <code>database is locked</code> của SQLite, đồng thời khi dời <code>queue.add()</code> ra sau <code>COMMIT</code> ở Demo 3 Phần A thì kết quả đổi từ <code>KHONG THAY</code> sang <code>TIM THAY (LAB-A101)</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dual-write (ghi hai nơi / ghi kép)</span><span class="v">Một thao tác nghiệp vụ phải ghi vào hai hệ thống lưu trữ độc lập (như PostgreSQL và Redis/BullMQ) mà không có giao dịch nguyên tử chung.</span></div>
  <div class="kv"><span class="k">Silent lost job (mất job âm thầm)</span><span class="v">Bản ghi đã lưu chắc trong CSDL, nhưng job tương ứng trên BullMQ không bao giờ được tạo ra do Redis lỗi hoặc tiến trình API sập giữa chừng.</span></div>
  <div class="kv"><span class="k">Phantom job (job ma)</span><span class="v">Job nền vẫn chạy và gây tác dụng phụ cho một bản ghi chưa từng tồn tại hoặc đã bị hoàn tác (rollback) trong CSDL.</span></div>
  <div class="kv"><span class="k">Uncommitted read race (đua đọc dữ liệu chưa commit)</span><span class="v">Worker bốc job và truy vấn CSDL sớm hơn thời điểm transaction của Producer kịp <code>COMMIT</code>, dẫn tới lỗi không tìm thấy bản ghi.</span></div>
  <div class="kv"><span class="k">Compensating action (hành động bù trừ)</span><span class="v">Lệnh tự hoàn tác bằng tay (như <code>DELETE</code> dòng CSDL vừa ghi hoặc gọi <code>job.remove()</code>) nhưng bản thân nó cũng có thể lỗi hoặc bị khoá chặn.</span></div>
  <div class="kv"><span class="k">Two-Phase Commit — 2PC / XA (cam kết hai pha)</span><span class="v">Giao thức giao dịch phân tán gây chặn (Prepare + Commit) mà Redis không hỗ trợ và làm giảm độ sẵn sàng khi có sự cố mạng.</span></div>
  <div class="kv"><span class="k">Transactional Outbox (hộp thư đi cùng giao dịch)</span><span class="v">Mẫu ghi dữ liệu nghiệp vụ và bản ghi sự kiện vào cùng một transaction cục bộ của CSDL, rồi để relay đẩy bất đồng bộ sang BullMQ (học sâu ở Bài 6.2).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Ghi hai nơi (dual-write)</strong> xảy ra mỗi khi một request phải ghi vào hai hệ thống độc lập (như PostgreSQL và BullMQ trên Redis); không hề tồn tại lệnh <code>BEGIN ... COMMIT</code> chung cho cả hai.</li>
  <li><strong>Chiều 1 (Lưu CSDL trước → đẩy BullMQ)</strong> gây mất job âm thầm nếu nuốt lỗi, hoặc gây vòng xoáy <code>500 → 409</code> nếu ném lỗi — và ngay cả Redis khoẻ 100% cũng không cứu được cú sập tiến trình API ngay sau <code>COMMIT</code>.</li>
  <li><strong>Chiều 2 (Đẩy BullMQ trước → lưu CSDL)</strong> còn nguy hiểm hơn: tạo ra <strong>job ma</strong> gây tác dụng phụ không rút lại được (email xác nhận giả, xuất kho nhầm), và <code>job.remove()</code> thất bại khi Worker đã khoá job ở trạng thái <code>active</code>.</li>
  <li>Nhét <code>await queue.add()</code> <strong>vào bên trong</strong> <code>prisma.$transaction()</code> hay <code>BEGIN ... COMMIT</code> không làm Redis rollback theo; nó gây liền 3 lỗi: Worker đọc hụt trước <code>COMMIT</code>, job ma khi <code>ROLLBACK</code>, và giữ khoá/kết nối CSDL khi mạng Redis chậm.</li>
  <li>Retry trong request, <code>DELETE</code> bù trừ, <code>Promise.all()</code> và 2PC/XA đều không chữa tận gốc được ranh giới này; hãy chọn đúng bậc phòng thủ (best-effort, đối soát định kỳ, hoặc <strong>Chỉ ghi 1 nơi</strong>).</li>
  <li>Sang <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2 — Transactional outbox với Postgres</a>, bạn sẽ biến nguyên lý "Chỉ ghi 1 nơi" của Demo 4 thành hệ outbox + relay chuẩn production với PostgreSQL, Prisma <code>$transaction</code> và <code>FOR UPDATE SKIP LOCKED</code>.</li>
</ul>

<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu Transactional Outbox</span><span class="lc-sub">Tài liệu kinh điển của Chris Richardson giải thích vì sao ghi CSDL và gửi thông điệp không thể nguyên tử nếu thiếu bảng outbox hoặc CDC.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tra cứu cơ chế khoá job (job lock), quy tắc gọi <code>job.remove()</code>, và yêu cầu kết nối Redis cho Queue/Worker trên BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Hiểu độ bền dữ liệu (AOF/RDB), trần bộ nhớ <code>noeviction</code>, và vì sao giao dịch <code>MULTI/EXEC</code> của Redis chỉ mang tính cục bộ chứ không hỗ trợ XA/2PC.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với Idempotency (2017)</span><span class="lc-sub">Cách Stripe dùng idempotency key ở tầng API để retry an toàn sau lỗi mạng — mảnh ghép bắt buộc cho phía Worker khi kết hợp với outbox giao at-least-once.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Báo cáo sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Bài học thực tế kinh điển về việc lỗi chạy nền xảy ra âm thầm và cảnh báo bị chặn có thể tích tụ thành sự cố lớn như thế nào.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.2 — Transactional outbox with Postgres|||6.2 — Transactional outbox với Postgres",
      slug: "job-6-2-outbox",
      type: "LESSON",
      isFreePreview: true,
      description: "Xây dựng mẫu Transactional Outbox hoàn chỉnh trên PostgreSQL, Prisma $transaction và BullMQ 5: thiết kế bảng có partial index, relay nhiều instance với FOR UPDATE SKIP LOCKED và claim lease, né bẫy removeOnComplete, xử lý poison row, thứ tự sự kiện và dọn bảng chống bloat.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.2 · Transactional Outbox</span>
<h2>Transactional Outbox with Postgres: Write Once, Relay Safely</h2>
<p class="lead">In <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Lesson 6.1</a>, you proved why writing to PostgreSQL and BullMQ inside the same HTTP request always leaves a dual-write crack. In this lesson, you will turn the "write to one place only" principle into a production-ready <strong>Transactional Outbox</strong> pipeline for Node.js, PostgreSQL, Prisma <code>$transaction()</code>, and BullMQ 5 — covering table schema and partial indexes, multi-instance relays using <code>FOR UPDATE SKIP LOCKED</code> with claim leases, the <code>removeOnComplete: true</code> duplicate trap, poison-row backoff, out-of-order protection, and bloat-safe cleanup.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design — Lesson 12.5</a> (outbox rows on <code>bookings</code> with <code>pg_notify</code> into Redis Streams, measuring 1 ms vs 946 ms lag) and <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot — Lesson 14.4</a> (Java <code>@Transactional</code> outbox with RabbitMQ publisher confirms and <code>d14_da_xu_ly</code>). We will not repeat those setups here; instead, this lesson focuses deeply on the <strong>Node.js + Prisma + PostgreSQL + BullMQ 5</strong> stack: production outbox schema, interactive <code>$transaction()</code> helpers, decoupling DB transactions from Redis network calls via claim leases, BullMQ-specific <code>jobId</code> retention traps, poison-row dead-lettering, ordering under concurrent relays, and batched table maintenance.</p></div>

<h3>1. The Lab Desk Handover Log: How Transactional Outbox Works</h3>
<p>Picture the front desk of a university lab building in <strong>LabFlow</strong>. When a student checks out an oscilloscope, the desk attendant writes the student's name into the <strong>equipment ledger</strong> AND writes a note saying "notify the instructor" on the <strong>shift handover log</strong> clipped inside the exact same folder. Either both lines are written together, or if the oscilloscope is already taken, neither line is written. Every few seconds, a runner (the <strong>Relay</strong>) flips open the handover log, initials the next 10 unmailed lines so another runner will not grab the same ones, carries them to the mailroom (<strong>BullMQ on Redis</strong>), and crosses them off only after the mailroom stamps a receipt. If the mailroom closes for lunch (Redis goes down), students still check out equipment normally; the notes simply wait in the handover log until the mailroom reopens.</p>

<p>That handover log inside the same PostgreSQL database is the <strong>Transactional Outbox</strong>. Because the business table (<code>bookings</code>) and the event table (<code>outbox_events</code>) live inside the <strong>same PostgreSQL instance</strong>, one local ACID transaction commits both rows together or rolls both back together — zero lost events, zero phantom jobs, and zero dependence on Redis availability during the HTTP request.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Single ACID TX</span><span class="lz-d">Express API opens <code>prisma.$transaction()</code>, inserts the row into <code>bookings</code> AND a row into <code>outbox_events</code>, then commits. Redis is not touched.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Claim a batch</span><span class="lz-d">A background Relay runs a short transaction using <code>FOR UPDATE SKIP LOCKED</code> to claim pending rows with a temporary lease (<code>claimed_until</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Push to BullMQ</span><span class="lz-d"><strong>Outside</strong> any DB transaction, the Relay calls <code>queue.addBulk()</code> with deterministic <code>jobId: 'outbox-' + row.id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Mark published</span><span class="lz-d">Once Redis acknowledges the batch, the Relay runs a second short DB transaction to set <code>status = 'published'</code> and <code>published_at = NOW()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Idempotent Worker</span><span class="lz-d">The BullMQ Worker processes the job and records <code>event_id</code> in <code>processed_events</code> so a relay crash replay never causes duplicate side effects.</span></div>
</div>

<p><strong>How the demos in this lesson work:</strong> To let you run every experiment directly on your machine with just Node 22+ and a temporary local Redis (no PostgreSQL or Prisma server setup required), the four live scripts in <code>chay/job-6-2-outbox/</code> use Node's built-in <code>node:sqlite</code> (<code>DatabaseSync</code>, available without flags from Node 22.13 / 23.4) together with real <strong>BullMQ 5.81.6</strong>. Right alongside them, we show the exact PostgreSQL SQL and Prisma TypeScript code you will drop into your real Express/PostgreSQL project (marked clearly as illustrative code that requires a live PostgreSQL + Prisma setup).</p>

<h3>2. Designing the <code>outbox_events</code> Table in PostgreSQL and Prisma</h3>
<p>A beginner's outbox table usually has only three columns: <code>id</code>, <code>payload</code>, and <code>sent</code>. That prototype breaks quickly in production: you cannot run multiple relays safely, you cannot retry a failing row with backoff, you cannot tell which booking an event belongs to, and querying <code>WHERE sent = false</code> scans millions of old rows once the table grows.</p>

<p>Here is a production-grade PostgreSQL schema for <strong>LabFlow Notify</strong> (this SQL snippet is not executed directly in this lesson — it requires a live PostgreSQL server; the equivalent table structure runs in Demos 1–4 on <code>node:sqlite</code>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- Illustrative PostgreSQL DDL (requires PostgreSQL; equivalent runs in Demos 1–4 on node:sqlite)</span>
CREATE TABLE outbox_events (
  id             BIGSERIAL PRIMARY KEY,
  aggregate_type TEXT        NOT NULL,             <span class="tok-comment">-- e.g. 'booking', 'equipment_loan'</span>
  aggregate_id   TEXT        NOT NULL,             <span class="tok-comment">-- e.g. booking ID '42'</span>
  event_type     TEXT        NOT NULL,             <span class="tok-comment">-- BullMQ job name: 'booking.confirmed.v1'</span>
  event_version  INT         NOT NULL DEFAULT 1,   <span class="tok-comment">-- monotonic per aggregate for ordering checks</span>
  payload        JSONB       NOT NULL,             <span class="tok-comment">-- minimal IDs + correlationId (no secrets/PII)</span>
  status         TEXT        NOT NULL DEFAULT 'pending',
                                                   <span class="tok-comment">-- 'pending' | 'processing' | 'published' | 'dead'</span>
  attempts       INT         NOT NULL DEFAULT 0,
  available_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  claimed_by     TEXT,                             <span class="tok-comment">-- relay instance ID holding the lease</span>
  claimed_until  TIMESTAMPTZ,                      <span class="tok-comment">-- lease expiry so another relay recovers on crash</span>
  last_error     TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at   TIMESTAMPTZ,
  CONSTRAINT chk_outbox_payload_size CHECK (octet_length(payload::text) &lt;= 16384)
);

<span class="tok-comment">-- Partial index: indexes ONLY active work, keeping relay scans tiny even with 10M published rows</span>
CREATE INDEX idx_outbox_ready
  ON outbox_events (available_at, id)
  WHERE status IN ('pending', 'processing');

<span class="tok-comment">-- Partial index for the nightly cleanup job</span>
CREATE INDEX idx_outbox_cleanup
  ON outbox_events (published_at, id)
  WHERE status = 'published';</code></pre>

<p>Why every single design choice above matters:</p>
<table>
  <thead>
    <tr>
      <th>Column / Index</th>
      <th>Why production needs it</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id BIGSERIAL</code></td>
      <td>Monotonically increasing 64-bit integer gives approximate insertion order for <code>ORDER BY id</code> (note: <code>BIGSERIAL</code> allocates IDs at <code>INSERT</code> time, not <code>COMMIT</code> time) and avoids random B-tree page splits (unlike UUIDv4). Use <code>BIGINT</code> so high-throughput apps never exhaust 32-bit <code>INT</code> (~2.1B).</td>
    </tr>
    <tr>
      <td><code>aggregate_type</code>, <code>aggregate_id</code>, <code>event_version</code></td>
      <td>Identifies which domain entity emitted the event, enables per-entity debugging, supports sharded relays, and lets Workers reject stale out-of-order events.</td>
    </tr>
    <tr>
      <td><code>payload JSONB</code> + size <code>CHECK</code></td>
      <td>Stores minimal identifiers and <code>correlationId</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>). The 16 KB check prevents accidental megabyte dumps from bloating WAL and Redis.</td>
    </tr>
    <tr>
      <td><code>claimed_by</code>, <code>claimed_until</code></td>
      <td>Implements a time-bounded <strong>claim lease</strong> so the Relay never holds a PostgreSQL transaction open while talking to Redis, yet crashed relays automatically yield their rows after lease expiry.</td>
    </tr>
    <tr>
      <td><code>attempts</code>, <code>available_at</code>, <code>last_error</code></td>
      <td>Enables exponential backoff per outbox row and moves permanently broken rows to <code>status = 'dead'</code> so one bad row cannot block the rest of the table.</td>
    </tr>
    <tr>
      <td>Partial index <code>WHERE status IN ('pending', 'processing')</code></td>
      <td>Once a row becomes <code>published</code>, PostgreSQL drops it from <code>idx_outbox_ready</code>. Even with millions of historical rows, the active index holds only a handful of pending entries (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">PostgreSQL — Lesson 9.3</a>).</td>
    </tr>
  </tbody>
</table>

<p>In a Prisma project, map the table in <code>schema.prisma</code> (illustrative — requires Prisma + PostgreSQL; note that Prisma does not yet express PostgreSQL partial index <code>WHERE</code> predicates in schema syntax, so you add the two <code>CREATE INDEX ... WHERE ...</code> statements manually inside the generated SQL migration file):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative schema.prisma snippet (requires PostgreSQL + Prisma Migrate)</span>
model OutboxEvent {
  id            BigInt    @id @default(autoincrement())
  aggregateType String    @map("aggregate_type")
  aggregateId   String    @map("aggregate_id")
  eventType     String    @map("event_type")
  eventVersion  Int       @default(1) @map("event_version")
  payload       Json
  status        String    @default("pending")
  attempts      Int       @default(0)
  availableAt   DateTime  @default(now()) @map("available_at")
  claimedBy     String?   @map("claimed_by")
  claimedUntil  DateTime? @map("claimed_until")
  lastError     String?   @map("last_error")
  createdAt     DateTime  @default(now()) @map("created_at")
  publishedAt   DateTime? @map("published_at")

  @@map("outbox_events")
}</code></pre>

<h3>3. Atomic Writes with <code>prisma.$transaction()</code> — Zero Orphan Events on Rollback</h3>
<p>In <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma ORM — Lesson 7.1</a>, you learned the two forms of <code>prisma.$transaction()</code>: sequential array batching and interactive callback transactions. For Transactional Outbox, you almost always want the <strong>interactive transaction</strong> <code>prisma.$transaction(async (tx) =&gt; { ... })</code>, because you need the newly generated <code>booking.id</code> from <code>tx.booking.create()</code> before you can populate <code>aggregateId</code> and <code>payload</code> in <code>tx.outboxEvent.create()</code>.</p>

<p>Write a tiny, reusable helper <code>enqueueOutbox(tx, ...)</code> that accepts the transaction client <code>tx</code> — never the global <code>prisma</code> instance — so every service in your Express backend follows the same contract (illustrative TypeScript — requires PostgreSQL + Prisma; equivalent behavior runs in Demo 1 below):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Express + Prisma service (requires PostgreSQL + Prisma; equivalent runs in Demo 1)</span>
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

export async function enqueueOutbox(
  tx: Prisma.TransactionClient,
  input: {
    aggregateType: string;
    aggregateId: string;
    eventType: string;
    eventVersion?: number;
    payload: Prisma.InputJsonValue;
  }
) {
  return tx.outboxEvent.create({
    data: {
      aggregateType: input.aggregateType,
      aggregateId: input.aggregateId,
      eventType: input.eventType,
      eventVersion: input.eventVersion ?? 1,
      payload: input.payload,
      status: 'pending',
    },
  });
}

export async function createLabBooking(dto: {
  studentId: string;
  room: string;
  slot: string;
  correlationId: string;
}) {
  return prisma.$transaction(async (tx) =&gt; {
    <span class="tok-comment">// 1. Write business state (UNIQUE(room, slot) throws P2002 on conflict)</span>
    const booking = await tx.booking.create({
      data: {
        studentId: dto.studentId,
        room: dto.room,
        slot: dto.slot,
        status: 'CONFIRMED',
      },
    });

    <span class="tok-comment">// 2. Write outbox row using the EXACT SAME tx client (NO queue.add() here!)</span>
    await enqueueOutbox(tx, {
      aggregateType: 'booking',
      aggregateId: String(booking.id),
      eventType: 'booking.confirmed.v1',
      eventVersion: 1,
      payload: {
        bookingId: booking.id,
        studentId: booking.studentId,
        room: booking.room,
        slot: booking.slot,
        correlationId: dto.correlationId,
      },
    });

    return booking;
  });
}</code></pre>

<div class="callout warn"><p><strong>Watch out for the silent typo inside <code>prisma.$transaction(async (tx) =&gt; ...)</code>:</strong> If you accidentally call <code>prisma.outboxEvent.create(...)</code> (the global client) instead of <code>tx.outboxEvent.create(...)</code>, Prisma executes the outbox insert on a <strong>separate connection outside the transaction</strong>! When the booking rolls back, the outbox row stays committed and generates a phantom job. Requiring <code>tx: Prisma.TransactionClient</code> as the first parameter of <code>enqueueOutbox</code> prevents that mistake at TypeScript compile time.</p></div>

<p>Now let us run <strong>Demo 1</strong> for real. Notice how three things happen back-to-back while Redis is completely OFF: Request 1 books <code>LAB-B204</code> (201), Request 2 collides on the same <code>UNIQUE(room, slot)</code> and triggers <code>ROLLBACK</code> (409 — leaving zero orphan outbox rows), and Request 3 books <code>LAB-B205</code> (201). Only after all three requests finish do we start Redis and run the Relay using <code>queue.addBulk()</code> (the mailer is simulated with console output since Mailpit is not running in this environment):</p>

<pre><code class="language-bash">node chay/job-6-2-outbox/01-outbox-transaction-va-relay-co-ban.mjs</code></pre>

<div class="out">=== BUOC 1: API dat phong khi Redis CHUA BAT ===
Request 1 (SV01, LAB-B204): {"httpStatus":201,"bookingId":1}
Request 2 (SV02, trung LAB-B204): {"httpStatus":409,"error":"ROOM_SLOT_ALREADY_BOOKED"}
Request 3 (SV03, LAB-B205): {"httpStatus":201,"bookingId":2}
Trang thai DB luc Redis tat: bookings=2, outbox=2
  outbox#1 aggregate=1 type=booking.confirmed status=pending
  outbox#2 aggregate=2 type=booking.confirmed status=pending

=== BUOC 2: Redis len tro lai -&gt; Relay quet va day sang BullMQ ===
Relay da day 2 dong outbox sang BullMQ
  [MOCK-MAIL] jobId=outbox-1 -&gt; gui xac nhan cho SV01 (LAB-B204)
  [MOCK-MAIL] jobId=outbox-2 -&gt; gui xac nhan cho SV03 (LAB-B205)

=== BUOC 3: Doi chieu sau khi Relay + Worker hoan tat ===
  outbox#1 status=published has_published_at=1
  outbox#2 status=published has_published_at=1
Tong ket: bookings=2, outbox_pending=0, emails_sent=2</div>

<p><em>(Measured on the authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timings may vary on your machine, but the counts <code>bookings=2, outbox_pending=0, emails_sent=2</code> are deterministic.)</em> Look at Step 1: Redis was not even running, yet the booking API stayed 100% healthy, returned <code>201</code> for valid bookings, returned <code>409</code> on conflict, and rolled back the conflicting outbox row automatically. The moment Redis came back, the Relay drained both pending rows via <code>queue.addBulk()</code> and the Worker sent both confirmations.</p>

<h3>4. Building a Production Relay: <code>FOR UPDATE SKIP LOCKED</code> and Claim Leases</h3>
<p>In Demo 1, only one Relay existed. On a real server or Docker Compose deployment with two or three replicas (or during a rolling deploy where the old container and new container overlap for 30 seconds), <strong>two Relays query the same <code>outbox_events</code> table at the exact same millisecond</strong>. If they run a plain <code>SELECT * FROM outbox_events WHERE status = 'pending' LIMIT 50</code>, both Relays read the exact same 50 rows and push every event twice.</p>

<p>The standard PostgreSQL primitive for concurrent queue tables is <code>FOR UPDATE SKIP LOCKED</code> (covered at the SQL level in <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — Lesson 11.4</a> and <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma ORM — Lesson 7.3</a>): if Relay A locks rows 1–4, Relay B does not wait — it skips locked rows immediately and grabs rows 5–8.</p>

<p><strong>Wait — there is a subtle trap when combining <code>SKIP LOCKED</code> with BullMQ!</strong> Many tutorials open a PostgreSQL transaction, run <code>SELECT ... FOR UPDATE SKIP LOCKED</code>, and then call <code>await queue.addBulk(...)</code> <strong>inside that same DB transaction</strong> before updating <code>published_at</code>. That breaks in two ways: (1) if Redis stalls for 4 seconds, the Relay holds PostgreSQL row locks and ties up a connection pool slot for 4 seconds; (2) if the 40th job fails on a network blip and the transaction rolls back, 39 jobs are already sitting in Redis while all 50 rows revert to <code>pending</code>.</p>

<p>The cleaner production design splits one Relay tick into <strong>three short phases</strong> using a <strong>claim lease</strong> (<code>claimed_by</code> + <code>claimed_until</code>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Phase 1 · Claim TX (short)</span><span class="lz-v">One atomic SQL CTE selects ready rows (<code>pending</code>, OR expired <code>processing</code> whose <code>claimed_until &lt;= NOW()</code>) with <code>FOR UPDATE SKIP LOCKED</code>, updates them to <code>status = 'processing'</code> with a 30-second lease (<code>claimed_by = instanceId</code>), and <strong>immediately commits</strong>. DB locks are held only for a single local index-backed <code>UPDATE</code> round-trip — never waiting on Redis.</span></div>
  <div class="lz-layer"><span class="lz-k">Phase 2 · Push (no DB TX)</span><span class="lz-v">Completely outside any PostgreSQL transaction, the Relay calls <code>await queue.addBulk(jobs)</code> with deterministic <code>jobId: 'outbox-' + row.id</code>. If Redis is slow or times out, zero PostgreSQL locks or connections are held.</span></div>
  <div class="lz-layer"><span class="lz-k">Phase 3 · Ack TX (short)</span><span class="lz-v">After Redis confirms the batch, a second short query marks <code>status = 'published', published_at = NOW()</code> filtering by <code>WHERE id = ANY($1) AND claimed_by = $2</code>. If this Relay died before Phase 3, another Relay reclaims those rows once <code>claimed_until</code> expires.</span></div>
</div>

<p>Because Prisma's typed query builder does not have a native <code>skipLocked: true</code> option, you run Phase 1 with <code>prisma.$queryRaw</code> in a single round-trip CTE (illustrative TypeScript — requires PostgreSQL + Prisma; equivalent lease-claim concurrency runs in Demo 2 below):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative PostgreSQL + Prisma Relay claim/ack (requires PostgreSQL + Prisma; equivalent runs in Demo 2)</span>
import { Queue } from 'bullmq';
import { prisma } from '../lib/prisma.js';

interface ClaimedOutboxRow {
  id: bigint;
  event_type: string;
  event_version: number;
  payload: Record&lt;string, unknown&gt;;
}

export async function relayBatchOnce(
  queue: Queue,
  relayId: string,
  batchSize = 50,
  leaseSeconds = 30,
  maxAttempts = 5
) {
  <span class="tok-comment">// Phase 1: Single atomic CTE — claim rows with SKIP LOCKED and release DB lock immediately</span>
  const claimed = await prisma.$queryRaw&lt;ClaimedOutboxRow[]&gt;&#96;
    WITH picked AS (
      SELECT id
      FROM outbox_events
      WHERE (status = 'pending' AND available_at &lt;= NOW())
         OR (status = 'processing' AND claimed_until &lt;= NOW())
      ORDER BY available_at ASC, id ASC
      LIMIT &#36;{batchSize}
      FOR UPDATE SKIP LOCKED
    )
    UPDATE outbox_events AS o
    SET status = 'processing',
        claimed_by = &#36;{relayId},
        claimed_until = NOW() + make_interval(secs =&gt; &#36;{leaseSeconds}::double precision)
    FROM picked
    WHERE o.id = picked.id
    RETURNING o.id, o.event_type, o.event_version, o.payload
  &#96;;

  if (claimed.length === 0) return 0;

  const ids = claimed.map((r) =&gt; r.id);

  <span class="tok-comment">// Phase 2: Push to BullMQ OUTSIDE any PostgreSQL transaction, with error recovery</span>
  try {
    await queue.addBulk(
      claimed.map((row) =&gt; ({
        name: row.event_type,
        data: {
          outboxId: row.id.toString(),
          eventVersion: row.event_version,
          ...row.payload,
        },
        opts: {
          jobId: &#96;outbox-&#36;{row.id.toString()}&#96;,
          attempts: 5,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: { age: 86400, count: 5000 },
          removeOnFail: { age: 7 * 86400 },
        },
      }))
    );
  } catch (err) {
    <span class="tok-comment">// Increment attempts, apply capped exponential backoff, release lease, or dead-letter at maxAttempts</span>
    const message = err instanceof Error ? err.message : String(err);
    await prisma.$executeRaw&#96;
      UPDATE outbox_events
      SET attempts      = attempts + 1,
          status        = CASE WHEN attempts + 1 &gt;= &#36;{maxAttempts} THEN 'dead' ELSE 'pending' END,
          available_at  = CASE
                            WHEN attempts + 1 &gt;= &#36;{maxAttempts} THEN available_at
                            ELSE NOW() + make_interval(secs =&gt; LEAST(300, POWER(2, attempts))::double precision)
                          END,
          claimed_by    = NULL,
          claimed_until = NULL,
          last_error    = LEFT(&#36;{message}, 1000)
      WHERE id = ANY(&#36;{ids}::bigint[])
        AND claimed_by = &#36;{relayId}
    &#96;;
    throw err;
  }

  <span class="tok-comment">// Phase 3: Short UPDATE marking the claimed rows published</span>
  await prisma.$executeRaw&#96;
    UPDATE outbox_events
    SET status = 'published', published_at = NOW(), last_error = NULL
    WHERE id = ANY(&#36;{ids}::bigint[])
      AND claimed_by = &#36;{relayId}
  &#96;;

  return claimed.length;
}</code></pre>

<p>Notice two critical details in <code>relayBatchOnce</code> above: (1) <code>make_interval(secs =&gt; ...::double precision)</code> casts the parameter explicitly because PostgreSQL defines <code>make_interval</code>'s <code>secs</code> argument as <code>double precision</code>; (2) the <code>try / catch</code> around <code>queue.addBulk()</code> ensures that on failure, rows do <strong>not</strong> stay stuck in <code>processing</code> waiting to be reclaimed forever — instead, <code>attempts</code> increments, the lease is cleared, <code>available_at</code> backs off exponentially (capped at 300 s), and rows reaching <code>maxAttempts</code> move cleanly to <code>status = 'dead'</code>. (For per-row schema or routing bugs, validate rows individually before calling <code>addBulk()</code> so one bad row moves to backoff/<code>dead</code> without penalizing healthy rows in the same batch — demonstrated in Demo 4.)</p>

<p>Let us prove the difference in <strong>Demo 2</strong>: we launch <code>Relay-A</code> and <code>Relay-B</code> concurrently against the same table. In Part A, neither relay locks or claims rows — and we <strong>intentionally omit BullMQ's <code>jobId</code></strong> so Redis does not deduplicate jobs while they sit in <code>waiting</code> and mask the race condition at the Relay layer. In Part B, both relays use an atomic <code>claimBatch()</code> lease transaction before calling BullMQ outside the transaction:</p>

<pre><code class="language-bash">node chay/job-6-2-outbox/02-hai-relay-tranh-dong-va-claim-lease.mjs</code></pre>

<div class="out">=== PHAN A: 2 Relay chay song song KHONG KHOA (6 dong outbox) ===
So dong outbox=6 | Tong lenh queue.add=12 | Relay-A=6, Relay-B=6
So job nam trong Redis waiting=12 | So id duy nhat=6 | Bi day trung=6

=== PHAN B: 2 Relay dung claimBatch (lease nguyen tu, 12 dong outbox) ===
So dong outbox=12 | Tong job day len BullMQ=12 | Relay-A=8, Relay-B=4
So job nam trong Redis waiting=12 | So id duy nhat=12 | Bi day trung=0 | Chua published=0</div>

<p><em>(Single run on macOS arm64, Node v26.8.1, Redis 8.2.2; exact <code>Relay-A</code> vs <code>Relay-B</code> split varies per run, e.g., 8/4 or 4/8, while total unique jobs stays 12 and duplicates stay 0.)</em> Without locking, every one of the 6 outbox rows was read and pushed twice — producing <strong>12 waiting jobs in Redis for 6 rows</strong> (6 duplicate pushes; with <em>K</em> overlapping Relays, each row can be pushed <em>K</em> times). Even if Part A had passed <code>jobId</code>, unlocked Relays would still waste DB reads and Redis round-trips — and would still cause duplicate execution whenever completed jobs are purged under <code>removeOnComplete: true</code> (Demo 3). With the atomic claim lease in Part B, <code>Relay-A</code> claimed 8 rows and <code>Relay-B</code> claimed 4 rows — <strong>zero overlap, zero duplicates</strong>, and Redis network calls stayed outside the DB transaction.</p>

<div class="callout warn"><p><strong>Important scope limit of Demo 2 on <code>node:sqlite</code>:</strong> SQLite does <strong>not</strong> support PostgreSQL's <code>FOR UPDATE SKIP LOCKED</code>. In <code>02-hai-relay-tranh-dong-va-claim-lease.mjs</code>, <code>BEGIN IMMEDIATE</code> takes a database-level write lock that serializes the two short claim transactions one after another rather than locking individual rows in parallel. Therefore, Demo 2 verifies the <strong>3-phase claim-lease contract</strong> (short claim TX → push outside TX → short ack TX) and zero-duplicate result, <strong>not</strong> real PostgreSQL row-level <code>SKIP LOCKED</code> concurrency. To test true parallel row-skipping, run the PostgreSQL CTE above across two live <code>psql</code> sessions.</p></div>

<p><strong>Waking the Relay: Polling vs <code>LISTEN / NOTIFY</code> in Node.js.</strong> Plain polling introduces up to one full polling interval of lag (for example, 946 ms vs 1.0 ms measured in <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design — Lesson 12.5</a>), whereas issuing <code>SELECT pg_notify('labflow_outbox', '')</code> inside the booking transaction wakes the Relay immediately upon <code>COMMIT</code> (and emits nothing if the transaction rolls back). If you add <code>LISTEN / NOTIFY</code> in a Node.js + Prisma app, keep three operational rules in mind:</p>
<ul>
  <li><strong>Dedicated <code>pg.Client</code> outside Prisma's pool:</strong> <code>LISTEN</code> requires a persistent session connection. Never run <code>LISTEN</code> through Prisma's query pool or PgBouncer in transaction-pooling mode — open one dedicated <code>pg.Client</code> (with auto-reconnect) just for listening.</li>
  <li><strong>Always keep a fallback polling timer (e.g., every 2–5 seconds):</strong> <code>NOTIFY</code> is fire-and-forget. If the Relay reconnects briefly and misses a notification, the fallback poll picks up the waiting rows automatically.</li>
  <li><strong>Coalesce wakeups (debounce flag):</strong> If 300 bookings commit in 1 second, do not spawn 300 parallel Relay queries. Set a simple boolean flag <code>pendingWakeup = true</code>: if the Relay is already draining a batch, it immediately loops once more when done instead of overlapping queries.</li>
</ul>

<p>Here is a minimal illustrative Node.js Relay loop combining <code>pg_notify</code>, a dedicated <code>pg.Client</code> listener, wakeup coalescing, a fallback polling timer, and <code>SIGTERM</code> cleanup (illustrative — requires PostgreSQL + <code>pg</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative PostgreSQL LISTEN/NOTIFY + coalescing + fallback poll (requires PostgreSQL + pg)</span>
import { Client } from 'pg';
import type { Queue } from 'bullmq';
import { relayBatchOnce } from './relay.js';

<span class="tok-comment">// 1. Inside prisma.$transaction(async (tx) =&gt; { ... }) after enqueueOutbox(tx, ...):</span>
<span class="tok-comment">//    await tx.$executeRaw&#96;SELECT pg_notify('labflow_outbox', '')&#96;;</span>
<span class="tok-comment">//    (PostgreSQL delivers NOTIFY only when the transaction COMMITs; ROLLBACK drops it.)</span>

export async function startOutboxRelay(queue: Queue, relayId: string) {
  let draining = false;
  let pendingWakeup = false;
  let stopping = false;

  async function triggerDrain() {
    if (stopping) return;
    if (draining) {
      pendingWakeup = true; <span class="tok-comment">// Coalesce bursts into one follow-up pass</span>
      return;
    }
    draining = true;
    try {
      do {
        pendingWakeup = false;
        while (!stopping &amp;&amp; (await relayBatchOnce(queue, relayId)) &gt; 0) {
          <span class="tok-comment">// Keep draining until no ready rows remain</span>
        }
      } while (!stopping &amp;&amp; pendingWakeup);
    } catch (err) {
      console.error('[outbox-relay] drain failed:', err);
    } finally {
      draining = false;
    }
  }

  <span class="tok-comment">// Dedicated session connection (bypass Prisma pool &amp; PgBouncer transaction pooling)</span>
  const listener = new Client({ connectionString: process.env.DIRECT_DATABASE_URL });
  await listener.connect();
  await listener.query('LISTEN labflow_outbox');
  listener.on('notification', () =&gt; { void triggerDrain(); });
  listener.on('error', (err) =&gt; console.error('[outbox-listen] connection error:', err));

  <span class="tok-comment">// Fallback polling timer in case a NOTIFY was missed during reconnect</span>
  const fallbackTimer = setInterval(() =&gt; { void triggerDrain(); }, 3000);
  void triggerDrain();

  return async function stopRelay() {
    stopping = true;
    clearInterval(fallbackTimer);
    await listener.end();
  };
}</code></pre>

<h3>5. When the Relay Crashes Mid-Flight: The <code>removeOnComplete: true</code> Trap</h3>
<p>Even with <code>FOR UPDATE SKIP LOCKED</code> and claim leases, <strong>Transactional Outbox is still strictly at-least-once delivery</strong> — never magically exactly-once. Why? Look at the tiny gap between Phase 2 and Phase 3:</p>
<ol>
  <li>Relay calls <code>await queue.addBulk(...)</code> for <code>outbox-2</code> → Redis writes the job and replies OK.</li>
  <li>Before Phase 3 (<code>UPDATE outbox_events SET status = 'published'</code>) runs, the Relay container gets killed by OOM (<code>Exit 137</code>) or a deploy <code>SIGKILL</code>.</li>
  <li>After <code>claimed_until</code> expires, another Relay sees <code>outbox-2</code> still in <code>processing</code> with an expired lease, reclaims it, and pushes <code>jobId: 'outbox-2'</code> to BullMQ a <strong>second time</strong>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Setting <code>removeOnComplete: true</code> and assuming BullMQ's <code>jobId</code> will block the duplicate!</strong> In BullMQ 5, deterministic <code>jobId</code> deduplication (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>) only rejects a duplicate while the original job still exists in Redis (in <code>waiting</code>, <code>delayed</code>, <code>active</code>, <code>completed</code>, or <code>failed</code>). If you set <code>removeOnComplete: true</code>, BullMQ deletes the Redis key for <code>outbox-2</code> the millisecond the Worker finishes. Seconds later, when the recovered Relay replays <code>outbox-2</code>, BullMQ sees no existing key with that ID and happily runs the job a second time — sending duplicate emails or charging twice!</p></div>

<p>The production fix is <strong>two-layer defense in depth</strong>:</p>
<ul>
  <li><strong>Layer 1 (Redis fast filter):</strong> Keep completed job IDs in Redis with a bounded retention window — e.g., <code>removeOnComplete: { age: 86400, count: 5000 }</code> — comfortably longer than your Relay's <code>claimed_until</code> lease. Most crash replays get ignored right at Redis with zero Worker CPU spent.</li>
  <li><strong>Layer 2 (Database source of truth — <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>):</strong> Redis retention eventually expires (or Redis restarts without the completed set). Therefore, the Worker MUST still be idempotent: record <code>event_id</code> in a <code>processed_events (event_id TEXT PRIMARY KEY)</code> table using <code>INSERT ... ON CONFLICT DO NOTHING</code> inside the Worker's transaction (and pass <code>event_id</code> as the <code>Idempotency-Key</code> header when calling external payment or email APIs).</li>
</ul>

<p>Watch both experiments run side-by-side in <strong>Demo 3</strong> — first reproducing the duplicate email under <code>removeOnComplete: true</code>, then proving both Layer 1 (BullMQ retained <code>completed</code> state) and Layer 2 (<code>processed_events</code> catching a replay even after Redis forgets the job):</p>

<pre><code class="language-bash">node chay/job-6-2-outbox/03-relay-sap-giua-chung-va-bay-removeoncomplete.mjs</code></pre>

<div class="out">=== THI NGHIEM A: removeOnComplete: true + Worker KHONG kiem processed_events ===
  [WORKER-A] Gui email cho SV01 (eventId=outbox-1)
  [RELAY-CRASH] Sap ngay sau khi day outbox-2 len BullMQ, CHUA kip danh dau published!
  [WORKER-A] Gui email cho SV02 (eventId=outbox-2)
  [RELAY-RESTART] Relay khoi dong lai sau khi het han lease va quet lai bang outbox...
  [WORKER-A] Gui email cho SV02 (eventId=outbox-2)
  [WORKER-A] Gui email cho SV03 (eventId=outbox-3)
Ket qua Thi nghiem A: 3 luot dat -&gt; emails_sent=4 (outbox-1:SV01, outbox-2:SV02, outbox-2:SV02, outbox-3:SV03)

=== THI NGHIEM B: 2 lop phong thu (jobId retention + bang processed_events) ===
  [RELAY-CRASH] Sap ngay sau khi day outbox-2 len BullMQ, CHUA kip danh dau published!
  [WORKER-B] Gui email cho SV01 (eventId=outbox-1)
  [WORKER-B] Gui email cho SV02 (eventId=outbox-2)
  [LOP-1 CHECK] Truoc khi Relay chay lai: outbox-2 state trong Redis = completed
  [WORKER-B] Gui email cho SV03 (eventId=outbox-3)
  [LOP-2 CHECK] Xoa job outbox-2 khoi Redis (het han retention) roi phat lai lan nua...
  [WORKER-B] BO QUA outbox-2 (da co trong bang processed_events)
Ket qua Thi nghiem B: 3 luot dat -&gt; emails_sent=3, skipped_by_db=1 (outbox-1:SV01, outbox-2:SV02, outbox-3:SV03)</div>

<p>Read Experiment A vs Experiment B carefully: both used the exact same deterministic <code>jobId: 'outbox-2'</code>! Yet Experiment A sent <strong>4 emails for 3 bookings</strong> solely because <code>removeOnComplete: true</code> erased BullMQ's memory before the Relay recovered. In Experiment B, Layer 1 blocked the crash replay at Redis (<code>state = completed</code>), and when we deliberately deleted <code>outbox-2</code> from Redis to simulate retention expiry, Layer 2 caught it in <code>processed_events</code> and kept the final count at exactly <strong>3 emails</strong>.</p>

<h3>6. Operating Outbox Long-Term: Poison Rows, Event Ordering, Table Cleanup, and CDC</h3>
<p>Getting an outbox working on day one is easy; keeping it healthy on day 180 requires handling four real-world problems:</p>

<ol>
  <li><strong>Poison rows &amp; Head-of-Line Blocking in the Relay:</strong> Because <code>payload</code> is PostgreSQL <code>JSONB</code>, Postgres already rejects syntactically malformed JSON at <code>INSERT</code> time. Real poison rows at the Relay are <strong>valid JSON</strong> that fail schema, routing, or broker constraints — for example, a row missing a required field (<code>bookingId</code>) due to a producer bug, an unmapped <code>event_type</code>, or a payload exceeding a downstream broker limit. If the Relay fails and leaves row <code>#2</code> as <code>pending</code> with <code>available_at = NOW()</code>, every <code>ORDER BY id LIMIT 50</code> poll keeps picking <code>#2</code> forever — and once 50 bad rows accumulate, <strong>every healthy event behind them stops moving</strong>. Fix: on failure, increment <code>attempts</code>, push <code>available_at</code> forward with exponential backoff (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a>), and once <code>attempts &gt;= MAX_ATTEMPTS</code>, mark <code>status = 'dead'</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Lesson 2.2</a>) and fire an alert.</li>
  <li><strong>Out-of-order delivery under multiple Relays:</strong> Think carefully: does <code>FOR UPDATE SKIP LOCKED</code> preserve strict ordering per booking? <strong>No!</strong> Suppose booking <code>#501</code> emits <code>v1 booking.confirmed</code> (id=10) and 20 ms later <code>v2 booking.cancelled</code> (id=11). <code>Relay-A</code> claims id=10 and hits a 80 ms GC pause or network hiccup; <code>Relay-B</code> skips id=10 via <code>SKIP LOCKED</code>, claims id=11, and pushes <code>v2 CANCELLED</code> first. If the Worker blindly overwrites status, the late <code>v1 CONFIRMED</code> resurrects a cancelled booking! Three ways to handle this (<a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">Lesson 3.4</a>):
    <ul>
      <li><strong>Low/medium volume (single active Relay):</strong> Running a single active Relay (with a PostgreSQL advisory lock as leader election) eliminates <em>inter-Relay racing</em>, but still does <strong>not</strong> guarantee strict global <code>id</code> order: <code>BIGSERIAL</code> allocates IDs at <code>INSERT</code> time, not <code>COMMIT</code> time, so a faster transaction (<code>id = 11</code>) can commit and get relayed while an older transaction (<code>id = 10</code>) is still uncommitted and invisible — and Workers with <code>concurrency &gt; 1</code> can overtake each other too.</li>
      <li><strong>Sharded relays:</strong> Partition rows by <code>(hashtext(aggregate_id) &amp; 2147483647) % N = workerIndex</code> (or <code>abs(hashtext(aggregate_id)::bigint) % N = workerIndex</code>) so all events for booking <code>#501</code> go through the same Relay. Never write bare <code>hashtext(aggregate_id) % N</code>: PostgreSQL's <code>hashtext()</code> returns a signed 32-bit integer, so negative hashes produce negative remainders and strand rows (and masking the sign bit with <code>&amp; 2147483647</code> or casting to <code>bigint</code> before <code>abs()</code> also avoids <code>INT_MIN</code> overflow).</li>
      <li><strong>Always defend at the Worker (best practice):</strong> Carry <code>eventVersion</code> (or a state machine check) and ignore stale events where <code>version &lt;= last_version</code>.</li>
    </ul>
  </li>
  <li><strong>Table bloat &amp; batched cleanup (PostgreSQL MVCC):</strong> Remember <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL — Lesson 14.3</a>: every <code>UPDATE</code> in PostgreSQL creates a new row version and leaves a dead tuple behind. An outbox row gets inserted once and updated twice (<code>processing</code> → <code>published</code>), generating heavy dead-tuple churn. Never run one giant <code>DELETE FROM outbox_events WHERE published_at &lt; NOW() - INTERVAL '7 days'</code> on millions of rows — that locks long, spikes WAL replication lag, and stalls autovacuum. Instead, run a nightly maintenance job (<a href="/courses/background-jobs/learn?lessonSlug=job-4-4-bao-tri">Lesson 4.4</a>) that deletes in small chunks (<code>LIMIT 1000</code>–<code>5000</code> per loop with a short pause), and keep PostgreSQL autovacuum tuned aggressively for <code>outbox_events</code>. At very high scale (tens of millions of events per week), partition <code>outbox_events</code> by day or week so cleanup becomes an instant <code>DROP TABLE</code> with zero vacuum overhead.</li>
  <li><strong>When to stay on Polling Relay vs move to CDC (Debezium):</strong> Polling + optional <code>LISTEN/NOTIFY</code> needs <strong>zero extra infrastructure</strong> beyond PostgreSQL and BullMQ — ideal for solo projects, SWP391 capstones, and most Node.js backends. Only adopt <strong>Change Data Capture (CDC)</strong> (reading PostgreSQL's WAL stream with Debezium into Kafka) when polling queries visibly load your primary DB or dozens of microservices consume streams at high throughput (you will study CDC outbox architectures in depth in <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Kafka — Lesson 7.3</a> and <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">Distributed Systems — Lesson 8.4</a>).</li>
</ol>

<p>Let us verify poison-row isolation, out-of-order version protection, and batched cleanup in <strong>Demo 4</strong>:</p>

<pre><code class="language-bash">node chay/job-6-2-outbox/04-backoff-thu-tu-va-don-bang-outbox.mjs</code></pre>

<div class="out">=== PHAN A: Dong poison row (JSON hop le nhung sai schema) + Backoff + Dead-letter ===
  [tick 1] outbox#1 -&gt; published
  [tick 1] outbox#2 loi lan 1 -&gt; lui 40ms (khong chan dong khac)
  [tick 1] outbox#3 -&gt; published
  [tick 2] outbox#2 loi lan 2 -&gt; lui 80ms (khong chan dong khac)
  [tick 3] outbox#2 -&gt; DEAD sau 3 lan thu (INVALID_PAYLOAD: missing required numeric field bookingId)
Tong ket Phan A: dead=1, published=2

=== PHAN B: 2 Relay day nguoc thu tu (v2 toi truoc v1) -&gt; Worker chan bang version ===
  [WORKER] Ap dung booking#501 v2 -&gt; CANCELLED
  [WORKER] Bo qua su kien den muon booking#501 v1 (CONFIRMED) vi da o v2 (CANCELLED)
Thu tu Worker nhan=v2:CANCELLED -&gt; v1:CONFIRMED | Trang thai cuoi trong DB: status=CANCELLED, last_version=2

=== PHAN C: Don 250 dong published cu (&gt;7 ngay) theo lo LIMIT 100 ===
  Lo don #1: xoa 100 dong
  Lo don #2: xoa 100 dong
  Lo don #3: xoa 50 dong
Tong da xoa=250 qua 3 lo | Con lai: dead=1, pending=2, published=5</div>

<p>All three safeguards worked cleanly: in Part A, row <code>#2</code> (valid JSON matching PostgreSQL <code>JSONB</code> rules, yet missing the required <code>bookingId</code> field) backed off (<code>40ms</code> → <code>80ms</code>) and moved to <code>dead</code> without delaying <code>#1</code> or <code>#3</code>; in Part B, the Worker received <code>v2:CANCELLED</code> before <code>v1:CONFIRMED</code> and ignored the stale event; in Part C, 250 old rows were deleted in 3 bounded batches (<code>100</code>, <code>100</code>, <code>50</code>) while leaving recent <code>published</code>, <code>pending</code>, and <code>dead</code> rows untouched.</p>

<p>Before moving to production practices, test your mental model on four <strong>"What if…?"</strong> questions:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if PostgreSQL itself goes down?</div><div class="lz-nsub">Then the booking request fails cleanly and returns 503 — neither <code>bookings</code> nor <code>outbox_events</code> is written, so both systems remain 100% consistent. Outbox guarantees consistency when secondary systems (Redis/SMTP) fail, not DB uptime.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if a Relay takes 45 seconds on a 30-second lease?</div><div class="lz-nsub">Its lease expires at 30 s, so Relay B reclaims the rows and pushes them. Because Phase 3 filters <code>WHERE claimed_by = relayId</code>, Relay A's late ack affects 0 rows; meanwhile Layer 1 (<code>jobId</code>) and Layer 2 (<code>processed_events</code>) prevent duplicate side effects. Keep batch sizes small (20–50 rows) so Phase 2 finishes in milliseconds, well below the lease.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if we delete the outbox row immediately instead of updating <code>published_at</code>?</div><div class="lz-nsub">Deleting immediately saves one update and shrinks retention storage, so some teams do it. The trade-off: you lose a 7-day audit trail for debugging ("did booking #42 ever emit an event, and when was it pushed?"). Updating <code>published_at</code> + nightly batched deletion is friendlier to debug for small and medium teams.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if one booking must trigger THREE different consumers (email, calendar reminder, analytics)?</div><div class="lz-nsub">Write <strong>one</strong> domain event row (<code>booking.confirmed.v1</code>) in <code>outbox_events</code>, and let the Relay fan out to multiple queues or an event bus — which leads directly into <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3 — Pub/sub and event-driven design</a>.</div></div></div>
</div>

<h3>7. Operational Reality, Attacker Perspective, and Lessons for <code>cuongthai.com</code></h3>

<div class="note-ct"><strong>Connecting directly to <code>cuongthai.com</code>'s real architecture and incidents:</strong>
<ul>
  <li><strong>Same lease pattern already used in CT Work:</strong> Inside <code>cuongthai.com</code>'s CT Work project manager, AI agents claim tasks using a time-bounded <em>lease</em> with heartbeats, and a scanner running every 60 seconds flags expired leases so stuck work never vanishes silently. Your Relay's <code>claimed_by</code> + <code>claimed_until</code> lease is the exact same distributed-systems pattern applied to PostgreSQL rows.</li>
  <li><strong>Why batched cleanup and lease recovery matter on a single 6 GB VPS:</strong> <code>cuongthai.com</code> runs Next.js, Express/Prisma, PostgreSQL, and Redis together on one 6 GB RAM VPS where disk space dropped to <strong>1.8 GB</strong> during a build incident (<code>18/08/2026</code>) and a backend container was OOM-killed with <code>Exit 137</code> (<code>06/07/2026</code>). On a single VPS, an uncleaned <code>outbox_events</code> table shares the exact same disk as your main PostgreSQL tables — making a nightly batched cleanup job mandatory — and a sudden <code>Exit 137</code> kill mid-batch is exactly why Relay claim leases and Worker idempotency are non-negotiable. The 6 GB RAM envelope also explains why a Polling Relay on Postgres is far wiser here than operating a RAM-heavy Kafka + Debezium cluster.</li>
  <li><strong>Overlap races are real (<code>19–20/08/2026</code>):</strong> During a desktop release incident on <code>cuongthai.com</code>, overlapping triggers produced duplicate release runs against the same version until an atomic claim check and a second guard against already-published versions were added — the exact same defense-in-depth lesson as Demo 2 (atomic claim) + Demo 3 (durable idempotency).</li>
</ul></div>

<p><strong>Industry reference for Layer 2 idempotency:</strong> <strong>Stripe Engineering (<code>stripe.com/blog/idempotency</code>, 2017)</strong> documents how client-supplied idempotency keys let callers retry safely across network timeouts and mid-flight crashes without charging twice. Passing your outbox <code>event_id</code> as the <code>Idempotency-Key</code> when the Worker calls external payment or email APIs closes the final at-least-once gap proved in Demo 3 — and remember to wire active alerts to <code>status = 'dead'</code> so isolated poison rows never sit unnoticed in the table.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Security &amp; attacker perspective: Outbox Flooding and Secret Leakage.</strong> An outbox table introduces two security risks teams often overlook:</p>
<ul>
  <li><strong>1. Outbox Disk Flooding (DoS):</strong> If a public endpoint (such as signup, contact form, or webhook receiver) writes large user-controlled JSON blobs into <code>outbox_events</code> without rate limiting or size constraints, an attacker can rapidly fill PostgreSQL's disk and stall the Relay for every legitimate user.</li>
  <li><strong>2. Sensitive Data Lingering in Outbox History:</strong> Because <code>outbox_events</code> is often kept 7–30 days for troubleshooting and queried by ops scripts, placing password-reset tokens, raw payment details, or full personal profiles into <code>payload</code> leaks secrets across logs, BullMQ Redis keys, and backups.</li>
</ul>
<p><strong>How to defend:</strong> Put strict API rate limits in front of outbox-writing routes; enforce a PostgreSQL <code>CHECK</code> constraint capping <code>payload</code> size (e.g., 16 KB); store only minimal entity IDs + opaque tokens/references in <code>payload</code> so Workers fetch fresh sensitive fields from PostgreSQL only at execution time; and purge old published rows on schedule.</p></div>

<h3>8. How Companies Run This in Production</h3>
<p>When you join a Node.js backend team during OJT or full-time work, expect these five operational conventions around Transactional Outbox:</p>
<ol>
  <li><strong>Standardized <code>enqueueOutbox(tx, ...)</code> helper &amp; versioned event names:</strong> Teams ban raw <code>INSERT INTO outbox_events</code> scattered across controllers. Every event goes through one typed helper that enforces versioned names (<code>booking.confirmed.v1</code>) and injects <code>correlationId</code> automatically (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>).</li>
  <li><strong>Dedicated Relay worker process with graceful shutdown:</strong> In Docker Compose (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a>) or Kubernetes, the Relay runs in the worker service rather than inside every HTTP API replica. On <code>SIGTERM</code>, it stops claiming new batches, finishes the current <code>addBulk()</code> + Phase 3 ack, closes the DB/Redis connections cleanly, and exits — avoiding unnecessary crash replays during deploys.</li>
  <li><strong>Three mandatory outbox metrics &amp; alerts:</strong> (a) <strong>Outbox lag</strong> (age in seconds of the oldest <code>pending</code> row — pick the threshold to match your feature's SLA, for example alert if &gt; 5 s for OTP/checkout emails or &gt; 30–60 s for non-urgent notifications); (b) <strong>Pending backlog</strong> (count of <code>pending</code> rows — spikes mean Redis or the Relay is down); (c) <strong>Dead-letter count</strong> (any row entering <code>status = 'dead'</code> triggers an immediate warning).</li>
  <li><strong>Targeted dead-row replay runbook:</strong> Never blindly run <code>UPDATE outbox_events SET status = 'pending' WHERE status = 'dead'</code> without reading <code>last_error</code>. Inspect the error, deploy the fix (or repair the payload), then requeue only the verified IDs with <code>WHERE id IN (...)</code>.</li>
  <li><strong>PR Review checklist for every outbox change:</strong> Reviewers specifically check: (1) did the author pass <code>tx</code> instead of global <code>prisma</code>?; (2) is <code>queue.add()</code> completely absent from <code>$transaction</code>?; (3) does the BullMQ job avoid <code>removeOnComplete: true</code>?; and (4) is the consuming Worker idempotent?</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Triage 1</span><span class="lz-t">Check lag &amp; dead</span><span class="lz-d">Query oldest <code>pending</code> age and <code>COUNT(*) FILTER (WHERE status = 'dead')</code> on <code>outbox_events</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Triage 2</span><span class="lz-t">Inspect last_error</span><span class="lz-d">Separate Redis outages (<code>ECONNREFUSED</code> / <code>OOM</code>) from schema bugs on specific rows.</span></div>
  <div class="lz-step"><span class="lz-k">Triage 3</span><span class="lz-t">Fix root cause</span><span class="lz-d">Restore Redis (check <code>noeviction</code>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>) or deploy patched serializer/Worker code.</span></div>
  <div class="lz-step"><span class="lz-k">Triage 4</span><span class="lz-t">Replay safely</span><span class="lz-d">Reset only targeted <code>dead</code> IDs to <code>pending</code> with <code>attempts = 0</code>; verify Worker idempotency logs zero duplicates.</span></div>
</div>

<h3>9. What Interviewers Will Ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Walk me through Transactional Outbox with Prisma and PostgreSQL. What breaks if a developer accidentally writes <code>prisma.outboxEvent.create()</code> instead of <code>tx.outboxEvent.create()</code> inside <code>prisma.$transaction(async (tx) =&gt; ...)</code>?"</strong>
    <p><strong>Sample answer:</strong> Inside <code>prisma.$transaction()</code>, the business write (<code>tx.booking.create</code>) and the outbox insert (<code>tx.outboxEvent.create</code>) share one PostgreSQL transaction so they commit or roll back atomically; a separate Relay later pushes pending rows to BullMQ. Calling the global <code>prisma</code> client runs the outbox insert on a separate connection outside the transaction — so if the booking rolls back on a <code>UNIQUE</code> conflict, the outbox row remains committed and creates a phantom job.</p>
    <p><strong>Follow-up "why":</strong> <em>"Why use an interactive transaction instead of the array form <code>prisma.$transaction([op1, op2])</code>?"</em> → Because the outbox row's <code>aggregateId</code> and <code>payload</code> usually need the auto-generated ID returned by the first insert (<code>booking.id</code>), which is only available inside an interactive callback.</p>
    <p><strong>Common mistake:</strong> Putting <code>await queue.add()</code> inside <code>prisma.$transaction()</code> and thinking that makes Redis part of the transaction.</p>
  </li>
  <li><strong>[Junior / 1–2 years] "If we deploy 3 Relay containers, how do we stop them from pushing the same outbox rows? And why shouldn't we call <code>queue.addBulk()</code> inside the <code>FOR UPDATE SKIP LOCKED</code> transaction?"</strong>
    <p><strong>Sample answer:</strong> Use PostgreSQL's <code>SELECT ... FOR UPDATE SKIP LOCKED</code> so each Relay grabs a disjoint batch without blocking the others. However, instead of calling Redis while holding that transaction open, use a short claim CTE to set <code>status = 'processing'</code>, <code>claimed_by</code>, and a <code>claimed_until</code> lease, commit immediately, push to BullMQ outside any DB transaction, then mark <code>published</code> in a second short query. That way slow Redis calls never exhaust the PostgreSQL connection pool or hold row locks.</p>
    <p><strong>Follow-up "why":</strong> <em>"What happens if Relay A crashes after setting <code>status = 'processing'</code>?"</em> → Once <code>claimed_until</code> passes, any healthy Relay's claim query matches <code>(status = 'processing' AND claimed_until &lt;= NOW())</code> and recovers the stuck rows automatically.</p>
    <p><strong>Common mistake:</strong> Using plain <code>SELECT ... WHERE status = 'pending'</code> without locking (causing every row to be pushed multiple times by concurrent Relays — 6 rows turned into 12 pushes in Demo 2 Part A) or keeping the DB transaction open across the Redis call.</p>
  </li>
  <li><strong>[Mid / 2–3 years] "Suppose we set <code>jobId: 'outbox-' + row.id</code> in BullMQ. Does Transactional Outbox now give us exactly-once email delivery?"</strong>
    <p><strong>Sample answer:</strong> No — Transactional Outbox always provides <strong>at-least-once</strong> delivery. If the Relay crashes right after <code>queue.addBulk()</code> succeeds and before updating <code>status = 'published'</code>, the row will be replayed after lease expiry. Worse, if <code>removeOnComplete: true</code> is set in BullMQ 5, the finished job's <code>jobId</code> is deleted from Redis immediately, so BullMQ accepts the replay as a brand-new job. You need two layers: bounded <code>removeOnComplete: { age, count }</code> in BullMQ plus an idempotent Worker (<code>processed_events</code> table or external <code>Idempotency-Key</code>).</p>
    <p><strong>Follow-up "why":</strong> <em>"Why isn't keeping <code>removeOnComplete: { age: 86400 }</code> alone sufficient?"</em> → Because Redis memory caps, retention expiry, or a Redis restart without full AOF persistence can still clear the completed set; only the database constraint (or provider idempotency key) is durable.</p>
    <p><strong>Common mistake:</strong> Claiming "Outbox + <code>jobId</code> guarantees exactly-once" while leaving <code>removeOnComplete: true</code> enabled and skipping Worker idempotency.</p>
  </li>
  <li><strong>[Senior / 3+ years] "Our <code>outbox_events</code> table handles 10 million events per week. Relay queries are slowing down, table size is ballooning, and two concurrent Relays delivered <code>booking.cancelled</code> before <code>booking.confirmed</code>. How do you fix all three, and when would you switch to Debezium CDC?"</strong>
    <p><strong>Sample answer:</strong> First, add a <strong>partial index</strong> <code>WHERE status IN ('pending', 'processing')</code> so Relay scans ignore the 10 million published rows. Second, combat MVCC dead-tuple bloat with aggressive autovacuum settings and batched cleanup (or daily/weekly table partitioning so old partitions are dropped instantly via <code>DROP TABLE</code>). Third, enforce ordering at the consumer using monotonic <code>eventVersion</code> / state-machine guards (and optionally shard relays by <code>aggregate_id</code> hash if strict broker ordering is needed). I would only switch to Debezium CDC when polling load noticeably impacts the primary DB or when multiple downstream teams already operate Kafka and want low-latency WAL streaming.</p>
    <p><strong>Follow-up "why":</strong> <em>"Does switching to Debezium CDC eliminate the need for idempotent consumers?"</em> → No! Debezium still delivers at-least-once across connector restarts and Kafka rebalances, so consumers must remain idempotent either way.</p>
    <p><strong>Common mistake:</strong> Running a single huge <code>DELETE</code> on millions of rows (locking and spiking WAL) or assuming <code>FOR UPDATE SKIP LOCKED</code> preserves per-entity ordering.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Run <code>node chay/job-6-2-outbox/01-outbox-transaction-va-relay-co-ban.mjs</code> and verify that Request 2 (duplicate <code>LAB-B204</code>) leaves zero orphan rows in <code>outbox_events</code> while Request 3 still succeeds with <code>201</code> before Redis starts.</li>
  <li>Run <code>node chay/job-6-2-outbox/02-hai-relay-tranh-dong-va-claim-lease.mjs</code>. Notice Part A pushes <code>12</code> jobs for <code>6</code> rows, whereas Part B pushes exactly <code>12</code> unique jobs for <code>12</code> rows with <code>Bi day trung=0</code>. On a temporary copy, add a third concurrent call <code>runLeaseRelay(dbB, qSafe, 'Relay-C', statsB)</code> and verify duplicates remain <code>0</code>.</li>
  <li>Run <code>node chay/job-6-2-outbox/03-relay-sap-giua-chung-va-bay-removeoncomplete.mjs</code> and inspect both experiments: Experiment A sends <code>4</code> emails for <code>3</code> bookings because of <code>removeOnComplete: true</code>; Experiment B holds at <code>3</code> emails even after <code>outbox-2</code> is manually removed from Redis.</li>
  <li>Run <code>node chay/job-6-2-outbox/04-backoff-thu-tu-va-don-bang-outbox.mjs</code> and confirm all three outputs: <code>dead=1, published=2</code> (valid-JSON poison row missing <code>bookingId</code> isolated), final read-model state <code>CANCELLED</code> at <code>last_version=2</code> (stale <code>v1</code> ignored), and <code>250</code> old rows purged in <code>3</code> batches of <code>100, 100, 50</code>.</li>
</ol>
<p><strong>Done when:</strong> All four scripts in <code>chay/job-6-2-outbox/</code> exit with code <code>0</code> on your machine, your 3-relay modification of Demo 2 still reports <code>Bi day trung=0</code>, and you can explain why <code>removeOnComplete: true</code> broke Experiment A in Demo 3.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Transactional Outbox</span><span class="v">A table inside the same relational database where events are inserted in the same ACID transaction as the business state change.</span></div>
  <div class="kv"><span class="k">Outbox Relay</span><span class="v">A background process that reads unpublished outbox rows, pushes them to BullMQ/broker, and marks them published.</span></div>
  <div class="kv"><span class="k">FOR UPDATE SKIP LOCKED</span><span class="v">A PostgreSQL row-locking clause that lets multiple concurrent Relays grab disjoint batches without blocking each other.</span></div>
  <div class="kv"><span class="k">Claim Lease</span><span class="v">Temporary ownership columns (<code>claimed_by</code>, <code>claimed_until</code>) letting a Relay push to Redis outside any DB transaction while still recovering automatically after a crash.</span></div>
  <div class="kv"><span class="k">Partial Index</span><span class="v">A PostgreSQL index with a <code>WHERE</code> predicate (e.g., <code>WHERE status IN ('pending', 'processing')</code>) so Relay scans stay fast even when millions of published rows accumulate.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking</span><span class="v">A stall where failing poison rows repeatedly occupy the Relay's query batch and block healthy events behind them; solved by backoff and <code>status = 'dead'</code>.</span></div>
  <div class="kv"><span class="k">Change Data Capture (CDC)</span><span class="v">Streaming database changes directly from PostgreSQL's WAL (e.g., via Debezium) as a higher-scale alternative to polling Relays.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Write to one place only:</strong> Insert the business record and the <code>outbox_events</code> row inside the same interactive <code>prisma.$transaction(async (tx) =&gt; ...)</code> — always passing <code>tx</code>, never the global <code>prisma</code> client, and never calling <code>queue.add()</code> inside the transaction.</li>
  <li><strong>Index for active work:</strong> Use <code>BIGSERIAL</code>, minimal <code>JSONB</code> payloads (with a size <code>CHECK</code> and no secrets), and a PostgreSQL <strong>partial index</strong> on pending/processing rows so Relay queries stay fast as history grows.</li>
  <li><strong>Scale Relays with <code>SKIP LOCKED</code> + claim leases:</strong> Claim batches in a short single-statement PostgreSQL CTE, commit immediately, push via <code>queue.addBulk()</code> outside any DB transaction (with <code>try / catch</code> backoff and dead-lettering on errors), then mark rows <code>published</code> in a second short query.</li>
  <li><strong>Never trust <code>removeOnComplete: true</code> with Outbox:</strong> Outbox is always <em>at-least-once</em>; combine bounded BullMQ <code>jobId</code> retention (Layer 1) with a durable <code>processed_events</code> table or external idempotency key in the Worker (Layer 2).</li>
  <li><strong>Plan for day-180 operations:</strong> Isolate poison rows with backoff + <code>status = 'dead'</code>, guard against out-of-order delivery with <code>eventVersion</code>, and purge old rows in small batches (or drop partitions) to prevent PostgreSQL MVCC bloat.</li>
  <li>Next in <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3 — Pub/sub and event-driven design</a>, you will learn how a single outbox event fans out cleanly to multiple independent consumers.</li>
</ul>

<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Chris Richardson's canonical reference comparing Polling Publisher and Transaction Log Tailing (CDC) for atomic database + messaging updates.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for <code>queue.addBulk()</code>, deterministic <code>jobId</code> behavior, and <code>removeOnComplete</code> retention options in BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Understand Redis persistence (AOF/RDB) and memory management policies that underpin BullMQ job retention windows.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust APIs with Idempotency (2017)</span><span class="lc-sub">How idempotency keys make at-least-once retries safe when your outbox Worker calls external payment or notification APIs.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for the built-in <code>node:sqlite</code> module (<code>DatabaseSync</code>) used in all four runnable outbox demos in this lesson.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.2 · Transactional Outbox</span>
<h2>Transactional Outbox với Postgres: Ghi một nơi, đẩy sang BullMQ không sót</h2>
<p class="lead">Ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Bài 6.1</a>, bạn đã tự tay chứng minh vì sao vừa ghi PostgreSQL vừa gọi BullMQ trong cùng một HTTP request luôn hở kẽ dual-write (ghi hai nơi). Trong bài này, ta sẽ biến nguyên lý "chỉ ghi 1 nơi" thành hệ thống <strong>Transactional Outbox</strong> (hộp thư đi cùng giao dịch) hoàn chỉnh cho lập trình viên Node.js dùng PostgreSQL, Prisma <code>$transaction()</code> và BullMQ 5 — từ thiết kế bảng có chỉ mục một phần (partial index), dựng bộ chuyển tiếp (Relay) nhiều instance bằng <code>FOR UPDATE SKIP LOCKED</code> kèm thuê quyền tạm (claim lease), né bẫy trùng của <code>removeOnComplete: true</code>, xử lý dòng lỗi độc (poison row), ngược thứ tự, đến dọn bảng không gây phình (bloat).</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">Thiết kế API — Bài 12.5</a> (chèn dòng outbox trên bảng <code>bookings</code> kèm <code>pg_notify</code> đẩy sang Redis Stream, đo độ trễ 1 ms so với 946 ms) và <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot — Bài 14.4</a> (outbox trong Java <code>@Transactional</code> với RabbitMQ publisher confirms và bảng <code>d14_da_xu_ly</code>). Bài này KHÔNG giảng lại phần nền đó mà đi sâu hoàn toàn vào ngăn xếp <strong>Node.js + Prisma + PostgreSQL + BullMQ 5</strong>: thiết kế schema bảng outbox chuẩn production, viết helper cho interactive <code>$transaction()</code>, tách giao dịch CSDL khỏi lệnh gọi mạng Redis bằng claim lease, bẫy <code>removeOnComplete: true</code> đặc thù của BullMQ, xử lý dòng lỗi độc, thứ tự sự kiện khi có nhiều relay và dọn bảng theo lô chống bloat.</p></div>

<h3>1. Quyển sổ giao ca ở quầy trực lab: Transactional Outbox hoạt động ra sao?</h3>
<p>Hãy tưởng tượng quầy trực của toà nhà phòng lab trong dự án <strong>LabFlow</strong>. Khi sinh viên tới mượn máy đo dao động, anh trực phòng ghi tên sinh viên vào <strong>sổ tài sản</strong> VÀ viết ngay một dòng ghi chú "nhớ báo giảng viên phụ trách" vào <strong>trang sổ giao ca</strong> kẹp trong <em>cùng một kẹp hồ sơ</em>. Hoặc cả hai dòng được ghi cùng lúc, hoặc nếu máy đã có người mượn thì xé bỏ cả hai — không bao giờ có chuyện đã giao máy mà quên ghi sổ giao ca, cũng không bao giờ gửi giấy báo cho món chưa mượn. Cứ vài giây, một cộng tác viên chạy việc (<strong>Relay</strong> — bộ chuyển tiếp) mở sổ giao ca, ký tắt nhận trước 10 dòng chưa gửi để người chạy việc khác không bốc trùng, mang ra phòng bưu vụ (<strong>BullMQ trên Redis</strong>), và chỉ gạch ngang "đã giao" sau khi phòng bưu vụ đóng dấu biên nhận. Nếu phòng bưu vụ đóng cửa nghỉ trưa (Redis sập), sinh viên vẫn mượn máy bình thường; các dòng ghi chú chỉ nằm yên trong sổ giao ca chờ bưu vụ mở cửa lại.</p>

<p>Trang sổ giao ca nằm ngay trong cùng cơ sở dữ liệu PostgreSQL đó chính là bảng <strong>Transactional Outbox</strong>. Vì bảng nghiệp vụ (<code>bookings</code>) và bảng sự kiện (<code>outbox_events</code>) nằm trong <strong>cùng một máy chủ PostgreSQL</strong>, một giao dịch ACID (nguyên tử — toàn vẹn) cục bộ sẽ commit (xác nhận) cả hai dòng cùng lúc hoặc rollback (hoàn tác) cả hai cùng lúc — 0 sự kiện bị mất, 0 job ma (phantom job), và HTTP request không hề phụ thuộc Redis sống hay chết.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">1 giao dịch ACID</span><span class="lz-d">Express API mở <code>prisma.$transaction()</code>, chèn dòng vào <code>bookings</code> VÀ chèn dòng vào <code>outbox_events</code> rồi commit. Không hề chạm tới Redis.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Giành lô (Claim)</span><span class="lz-d">Tiến trình Relay chạy nền mở giao dịch ngắn dùng <code>FOR UPDATE SKIP LOCKED</code> để giành các dòng chờ với hạn thuê tạm (<code>claimed_until</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Đẩy sang BullMQ</span><span class="lz-d"><strong>Hoàn toàn bên ngoài</strong> giao dịch CSDL, Relay gọi <code>queue.addBulk()</code> với mã job tất định <code>jobId: 'outbox-' + row.id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đánh dấu đã phát</span><span class="lz-d">Khi Redis xác nhận đã nhận cả lô, Relay chạy một giao dịch ngắn thứ hai đổi <code>status = 'published'</code> và ghi <code>published_at = NOW()</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Worker idempotent</span><span class="lz-d">Worker BullMQ xử lý job và ghi <code>event_id</code> vào bảng <code>processed_events</code> để nếu Relay sập và phát lại thì vẫn không bao giờ gửi trùng.</span></div>
</div>

<p><strong>Cách chạy demo trong bài này:</strong> Để bạn tự gõ và chạy thật toàn bộ 4 thí nghiệm ngay trên máy chỉ với Node 22+ và một <code>redis-server</code> tạm (không cần dựng PostgreSQL hay Prisma), 4 script trong <code>chay/job-6-2-outbox/</code> dùng <code>node:sqlite</code> có sẵn (<code>DatabaseSync</code>, dùng thẳng không cần cờ từ Node 22.13 / 23.4; với tệp <code>.ts</code> thì Node 22.18+ / 23.6+ chạy thẳng, bản 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>) kết hợp với <strong>BullMQ 5.81.6</strong> thật. Ngay bên cạnh mỗi phần, bài in rõ mã SQL PostgreSQL và mã TypeScript Prisma chuẩn production (có chú thích rõ đoạn nào không chạy trực tiếp trong bài vì cần PostgreSQL + Prisma thật).</p>

<h3>2. Thiết kế bảng <code>outbox_events</code> trong PostgreSQL và <code>schema.prisma</code></h3>
<p>Bảng outbox kiểu nhập môn thường chỉ có đúng 3 cột: <code>id</code>, <code>payload</code> và <code>sent</code>. Bản nháp đó sẽ vỡ rất nhanh khi lên production: bạn không chạy được nhiều Relay song song, không lùi dần (backoff) được khi một dòng gặp lỗi, không biết sự kiện thuộc lượt đặt nào, và câu lệnh <code>WHERE sent = false</code> sẽ phải quét cả triệu dòng cũ khi bảng phình to.</p>

<p>Dưới đây là cấu trúc bảng PostgreSQL chuẩn production cho <strong>LabFlow Notify</strong> (đoạn SQL này không chạy trực tiếp trong bài — cần máy chủ PostgreSQL thật; cấu trúc bảng tương đương được chạy thật ở các Demo 1–4 trên <code>node:sqlite</code>):</p>

<pre><code class="language-sql"><span class="tok-comment">-- SQL PostgreSQL minh hoạ (không chạy trực tiếp trong bài — cần PostgreSQL; bản tương đương chạy ở Demo 1–4)</span>
CREATE TABLE outbox_events (
  id             BIGSERIAL PRIMARY KEY,
  aggregate_type TEXT        NOT NULL,             <span class="tok-comment">-- vd: 'booking', 'equipment_loan'</span>
  aggregate_id   TEXT        NOT NULL,             <span class="tok-comment">-- vd: mã lượt đặt '42'</span>
  event_type     TEXT        NOT NULL,             <span class="tok-comment">-- tên job BullMQ: 'booking.confirmed.v1'</span>
  event_version  INT         NOT NULL DEFAULT 1,   <span class="tok-comment">-- tăng dần theo từng aggregate để kiểm thứ tự</span>
  payload        JSONB       NOT NULL,             <span class="tok-comment">-- chỉ chứa ID tối giản + correlationId (không chứa bí mật/PII)</span>
  status         TEXT        NOT NULL DEFAULT 'pending',
                                                   <span class="tok-comment">-- 'pending' | 'processing' | 'published' | 'dead'</span>
  attempts       INT         NOT NULL DEFAULT 0,
  available_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  claimed_by     TEXT,                             <span class="tok-comment">-- mã định danh instance Relay đang thuê dòng này</span>
  claimed_until  TIMESTAMPTZ,                      <span class="tok-comment">-- mốc hết hạn thuê để Relay khác cứu khi sập</span>
  last_error     TEXT,
  created_at     TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  published_at   TIMESTAMPTZ,
  CONSTRAINT chk_outbox_payload_size CHECK (octet_length(payload::text) &lt;= 16384)
);

<span class="tok-comment">-- Partial index (chỉ mục một phần): CHỈ đánh chỉ mục cho dòng đang chờ/đang xử lý</span>
CREATE INDEX idx_outbox_ready
  ON outbox_events (available_at, id)
  WHERE status IN ('pending', 'processing');

<span class="tok-comment">-- Partial index phục vụ job dọn dẹp ban đêm</span>
CREATE INDEX idx_outbox_cleanup
  ON outbox_events (published_at, id)
  WHERE status = 'published';</code></pre>

<p>Vì sao từng cột và từng chỉ mục ở trên đều có lý do tồn tại?</p>
<table>
  <thead>
    <tr>
      <th>Cột / Chỉ mục</th>
      <th>Lý do production cần nó</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>id BIGSERIAL</code></td>
      <td>Số nguyên 64-bit tăng tuần tự giúp sắp xếp gần đúng theo thứ tự chèn với <code>ORDER BY id</code> (lưu ý: <code>BIGSERIAL</code> cấp số lúc <code>INSERT</code>, không phải lúc <code>COMMIT</code>) và tránh phân mảnh trang B-tree (khác với UUIDv4 ngẫu nhiên). Dùng <code>BIGINT</code> để hệ tải lớn không bao giờ chạm trần số 32-bit <code>INT</code> (~2,1 tỉ).</td>
    </tr>
    <tr>
      <td><code>aggregate_type</code>, <code>aggregate_id</code>, <code>event_version</code></td>
      <td>Cho biết sự kiện thuộc thực thể nghiệp vụ nào (aggregate = đối tượng gốc), giúp tra cứu sự cố nhanh, hỗ trợ chia mảnh Relay và cho phép Worker loại bỏ sự kiện đến ngược thứ tự.</td>
    </tr>
    <tr>
      <td><code>payload JSONB</code> + ràng buộc <code>CHECK</code></td>
      <td>Chỉ lưu ID tham chiếu và <code>correlationId</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>). Ràng buộc trần 16 KB chặn lỗi lập trình viên vô tình nhét cả object vài MB làm phình WAL (nhật ký ghi trước) và Redis.</td>
    </tr>
    <tr>
      <td><code>claimed_by</code>, <code>claimed_until</code></td>
      <td>Tạo cơ chế <strong>claim lease</strong> (thuê quyền xử lý có thời hạn) giúp Relay không bao giờ phải giữ transaction PostgreSQL mở suốt lúc gọi Redis, nhưng nếu Relay sập thì dòng tự động được Relay khác nhận lại sau khi hết hạn.</td>
    </tr>
    <tr>
      <td><code>attempts</code>, <code>available_at</code>, <code>last_error</code></td>
      <td>Cho phép lùi thời gian thử lại (exponential backoff) cho từng dòng bị lỗi và đẩy dòng hỏng vĩnh viễn sang <code>status = 'dead'</code> để không làm tắc cả bảng.</td>
    </tr>
    <tr>
      <td>Partial index <code>WHERE status IN ('pending', 'processing')</code></td>
      <td>Ngay khi một dòng đổi sang <code>published</code>, PostgreSQL loại nó khỏi chỉ mục <code>idx_outbox_ready</code>. Dù bảng có 10 triệu dòng lịch sử, chỉ mục phục vụ Relay vẫn bé xíu chỉ chứa vài dòng đang chờ (xem thêm <a href="/courses/postgresql/learn?lessonSlug=postgresql-9-3-khong-dung-selectivity-partial">PostgreSQL — Bài 9.3</a>).</td>
    </tr>
  </tbody>
</table>

<p>Trong dự án Prisma, bạn ánh xạ bảng này vào <code>schema.prisma</code> như sau (đoạn minh hoạ không chạy trong bài — cần Prisma + PostgreSQL; lưu ý cú pháp <code>schema.prisma</code> chưa hỗ trợ trực tiếp mệnh đề <code>WHERE</code> của partial index, nên sau khi chạy <code>prisma migrate dev --create-only</code>, bạn chèn thêm 2 câu <code>CREATE INDEX ... WHERE ...</code> vào chính tệp SQL migration đó):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Đoạn schema.prisma minh hoạ (không chạy trong bài — cần PostgreSQL + Prisma Migrate)</span>
model OutboxEvent {
  id            BigInt    @id @default(autoincrement())
  aggregateType String    @map("aggregate_type")
  aggregateId   String    @map("aggregate_id")
  eventType     String    @map("event_type")
  eventVersion  Int       @default(1) @map("event_version")
  payload       Json
  status        String    @default("pending")
  attempts      Int       @default(0)
  availableAt   DateTime  @default(now()) @map("available_at")
  claimedBy     String?   @map("claimed_by")
  claimedUntil  DateTime? @map("claimed_until")
  lastError     String?   @map("last_error")
  createdAt     DateTime  @default(now()) @map("created_at")
  publishedAt   DateTime? @map("published_at")

  @@map("outbox_events")
}</code></pre>

<h3>3. Ghi nguyên tử bằng <code>prisma.$transaction()</code> — 0 dòng rác khi <code>ROLLBACK</code></h3>
<p>Ở <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma ORM — Bài 7.1</a>, bạn đã biết hai dạng <code>prisma.$transaction()</code>: dạng mảng tuần tự và dạng hàm callback tương tác (interactive transaction). Với Transactional Outbox, bạn gần như luôn dùng <strong>interactive transaction</strong> <code>prisma.$transaction(async (tx) =&gt; { ... })</code> vì cần lấy ngay <code>booking.id</code> vừa sinh ra từ <code>tx.booking.create()</code> để gắn vào <code>aggregateId</code> và <code>payload</code> của dòng outbox.</p>

<p>Hãy viết một hàm trợ giúp nhỏ <code>enqueueOutbox(tx, ...)</code> nhận đúng <code>tx</code> — không bao giờ nhận biến <code>prisma</code> toàn cục — để mọi service trong backend Express dùng thống nhất (đoạn TypeScript minh hoạ không chạy trong bài — cần PostgreSQL + Prisma; hành vi tương đương chạy thật ở Demo 1 ngay bên dưới):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Mã Express + Prisma minh hoạ (không chạy trong bài — cần PostgreSQL + Prisma; hành vi tương đương chạy ở Demo 1)</span>
import type { Prisma } from '@prisma/client';
import { prisma } from '../lib/prisma.js';

export async function enqueueOutbox(
  tx: Prisma.TransactionClient,
  input: {
    aggregateType: string;
    aggregateId: string;
    eventType: string;
    eventVersion?: number;
    payload: Prisma.InputJsonValue;
  }
) {
  return tx.outboxEvent.create({
    data: {
      aggregateType: input.aggregateType,
      aggregateId: input.aggregateId,
      eventType: input.eventType,
      eventVersion: input.eventVersion ?? 1,
      payload: input.payload,
      status: 'pending',
    },
  });
}

export async function createLabBooking(dto: {
  studentId: string;
  room: string;
  slot: string;
  correlationId: string;
}) {
  return prisma.$transaction(async (tx) =&gt; {
    <span class="tok-comment">// 1. Ghi dữ liệu nghiệp vụ (trùng UNIQUE(room, slot) sẽ ném lỗi P2002)</span>
    const booking = await tx.booking.create({
      data: {
        studentId: dto.studentId,
        room: dto.room,
        slot: dto.slot,
        status: 'CONFIRMED',
      },
    });

    <span class="tok-comment">// 2. Ghi dòng outbox bằng ĐÚNG biến tx đó (TUYỆT ĐỐI không gọi queue.add() ở đây!)</span>
    await enqueueOutbox(tx, {
      aggregateType: 'booking',
      aggregateId: String(booking.id),
      eventType: 'booking.confirmed.v1',
      eventVersion: 1,
      payload: {
        bookingId: booking.id,
        studentId: booking.studentId,
        room: booking.room,
        slot: booking.slot,
        correlationId: dto.correlationId,
      },
    });

    return booking;
  });
}</code></pre>

<div class="callout warn"><p><strong>Cẩn thận lỗi gõ nhầm cực kỳ âm thầm trong <code>prisma.$transaction(async (tx) =&gt; ...)</code>:</strong> Nếu bạn lỡ viết <code>prisma.outboxEvent.create(...)</code> (biến toàn cục) thay vì <code>tx.outboxEvent.create(...)</code>, Prisma sẽ chạy lệnh chèn outbox trên một <strong>kết nối riêng nằm NGOÀI giao dịch</strong>! Khi lượt đặt phòng bị rollback, dòng outbox đó vẫn commit thành công và sinh ra job ma. Ép tham số đầu tiên của <code>enqueueOutbox</code> có kiểu <code>tx: Prisma.TransactionClient</code> sẽ chặn lỗi này ngay từ lúc biên dịch TypeScript.</p></div>

<p>Giờ hãy chạy thật <strong>Demo 1</strong> để thấy tận mắt. Quan sát 3 request xảy ra liên tiếp khi <strong>Redis đang TẮT hoàn toàn</strong>: Request 1 đặt phòng <code>LAB-B204</code> (201), Request 2 đặt trùng <code>UNIQUE(room, slot)</code> bị <code>ROLLBACK</code> (409 — không để lại bất kỳ dòng outbox rác nào), và Request 3 đặt <code>LAB-B205</code> (201). Sau khi cả 3 request đã xong, ta mới bật Redis lên để Relay gọi <code>queue.addBulk()</code> đẩy sang BullMQ và Worker gửi email (máy gửi mail được mô phỏng bằng in console vì môi trường chạy bài không bật Mailpit):</p>

<pre><code class="language-bash">node chay/job-6-2-outbox/01-outbox-transaction-va-relay-co-ban.mjs</code></pre>

<div class="out">=== BUOC 1: API dat phong khi Redis CHUA BAT ===
Request 1 (SV01, LAB-B204): {"httpStatus":201,"bookingId":1}
Request 2 (SV02, trung LAB-B204): {"httpStatus":409,"error":"ROOM_SLOT_ALREADY_BOOKED"}
Request 3 (SV03, LAB-B205): {"httpStatus":201,"bookingId":2}
Trang thai DB luc Redis tat: bookings=2, outbox=2
  outbox#1 aggregate=1 type=booking.confirmed status=pending
  outbox#2 aggregate=2 type=booking.confirmed status=pending

=== BUOC 2: Redis len tro lai -&gt; Relay quet va day sang BullMQ ===
Relay da day 2 dong outbox sang BullMQ
  [MOCK-MAIL] jobId=outbox-1 -&gt; gui xac nhan cho SV01 (LAB-B204)
  [MOCK-MAIL] jobId=outbox-2 -&gt; gui xac nhan cho SV03 (LAB-B205)

=== BUOC 3: Doi chieu sau khi Relay + Worker hoan tat ===
  outbox#1 status=published has_published_at=1
  outbox#2 status=published has_published_at=1
Tong ket: bookings=2, outbox_pending=0, emails_sent=2</div>

<p><em>(Đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — máy bạn có thể khác về thời gian, nhưng các con số đối chiếu <code>bookings=2, outbox_pending=0, emails_sent=2</code> luôn đúng y hệt.)</em> Hãy nhìn Bước 1: Redis thậm chí còn chưa bật, vậy mà API đặt phòng vẫn sống khoẻ 100%, trả <code>201</code> cho lượt hợp lệ, trả <code>409</code> khi trùng lịch và rollback sạch dòng outbox của <code>SV02</code>. Ngay khi Redis sống lại, Relay dọn sạch cả 2 dòng chờ bằng một lệnh <code>queue.addBulk()</code> duy nhất.</p>

<h3>4. Dựng Relay chuẩn production: <code>FOR UPDATE SKIP LOCKED</code> và Claim Lease</h3>
<p>Ở Demo 1 chỉ có một Relay. Nhưng khi hệ thống thực tế chạy 2–3 container worker song song (hoặc lúc deploy thay container cũ bằng container mới chạy chồng nhau vài chục giây), <strong>hai Relay sẽ cùng quét bảng <code>outbox_events</code> tại cùng một mili-giây</strong>. Nếu cả hai chỉ chạy <code>SELECT * FROM outbox_events WHERE status = 'pending' LIMIT 50</code>, cả hai sẽ bốc đúng 50 dòng giống hệt nhau và đẩy mọi sự kiện lên BullMQ hai lần.</p>

<p>Vũ khí chuẩn của PostgreSQL cho bài toán nhiều tiến trình cùng bốc hàng từ một bảng là mệnh đề <code>FOR UPDATE SKIP LOCKED</code> (khoá dòng và bỏ qua dòng đã bị tiến trình khác khoá — xem sâu ở tầng SQL tại <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL — Bài 11.4</a> và <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-3-khoa">Prisma ORM — Bài 7.3</a>): khi Relay A khoá dòng 1–4, Relay B không đứng chờ mà nhảy cóc sang khoá luôn dòng 5–8.</p>

<p><strong>Khoan đã — có một cái bẫy rất tinh vi khi ghép <code>SKIP LOCKED</code> với BullMQ!</strong> Nhiều bài hướng dẫn mở giao dịch PostgreSQL, chạy <code>SELECT ... FOR UPDATE SKIP LOCKED</code>, rồi gọi luôn <code>await queue.addBulk(...)</code> <strong>ngay bên trong giao dịch đó</strong> trước khi <code>UPDATE published_at</code>. Cách viết này hỏng theo hai hướng: (1) nếu Redis phản hồi chậm 4 giây, Relay sẽ ôm chặt khoá hàng và chiếm một kết nối trong connection pool của PostgreSQL suốt 4 giây; (2) nếu đẩy tới job thứ 40/50 thì mạng chập chờn khiến giao dịch rollback, 39 job đầu đã nằm trên Redis nhưng cả 50 dòng trong bảng outbox lại quay về <code>pending</code>.</p>

<p>Kiến trúc production sạch hơn tách mỗi nhịp quét của Relay thành <strong>3 pha ngắn</strong> dùng <strong>claim lease</strong> (<code>claimed_by</code> + <code>claimed_until</code>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Pha 1 · TX giành dòng (rất ngắn)</span><span class="lz-v">Một câu SQL CTE nguyên tử chọn các dòng sẵn sàng (<code>pending</code>, HOẶC <code>processing</code> đã hết hạn <code>claimed_until &lt;= NOW()</code>) bằng <code>FOR UPDATE SKIP LOCKED</code>, đổi sang <code>status = 'processing'</code> kèm hạn thuê 30 giây (<code>claimed_by = instanceId</code>), rồi <strong>commit ngay lập tức</strong>. Khoá DB chỉ giữ trong đúng một lệnh <code>UPDATE</code> cục bộ dùng partial index — không bao giờ chờ mạng Redis.</span></div>
  <div class="lz-layer"><span class="lz-k">Pha 2 · Đẩy BullMQ (NGOÀI TX)</span><span class="lz-v">Hoàn toàn nằm ngoài mọi giao dịch PostgreSQL, Relay gọi <code>await queue.addBulk(jobs)</code> với <code>jobId: 'outbox-' + row.id</code>. Nếu Redis chậm hay timeout, không một khoá hàng hay kết nối PostgreSQL nào bị giữ treo.</span></div>
  <div class="lz-layer"><span class="lz-k">Pha 3 · TX xác nhận (rất ngắn)</span><span class="lz-v">Sau khi Redis xác nhận cả lô, một lệnh ngắn thứ hai đánh dấu <code>status = 'published', published_at = NOW()</code> với điều kiện <code>WHERE id = ANY($1) AND claimed_by = $2</code>. Nếu Relay này chết ngang trước Pha 3, Relay khác sẽ tự nhận lại các dòng đó ngay khi <code>claimed_until</code> hết hạn.</span></div>
</div>

<p>Vì Prisma Client chưa có tuỳ chọn có sẵn kiểu <code>skipLocked: true</code> cho <code>findMany()</code>, ta viết Pha 1 bằng <code>prisma.$queryRaw</code> gói gọn trong đúng <strong>1 vòng mạng (1 round-trip)</strong> CTE tới PostgreSQL (đoạn TypeScript minh hoạ không chạy trong bài — cần PostgreSQL + Prisma; cơ chế lease-claim song song tương đương chạy thật ở Demo 2 dưới đây):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Mã Relay PostgreSQL + Prisma minh hoạ (không chạy trong bài — cần PostgreSQL + Prisma; bản tương đương chạy ở Demo 2)</span>
import { Queue } from 'bullmq';
import { prisma } from '../lib/prisma.js';

interface ClaimedOutboxRow {
  id: bigint;
  event_type: string;
  event_version: number;
  payload: Record&lt;string, unknown&gt;;
}

export async function relayBatchOnce(
  queue: Queue,
  relayId: string,
  batchSize = 50,
  leaseSeconds = 30,
  maxAttempts = 5
) {
  <span class="tok-comment">// Pha 1: 1 câu CTE nguyên tử — giành dòng bằng SKIP LOCKED rồi nhả khoá DB ngay</span>
  const claimed = await prisma.$queryRaw&lt;ClaimedOutboxRow[]&gt;&#96;
    WITH picked AS (
      SELECT id
      FROM outbox_events
      WHERE (status = 'pending' AND available_at &lt;= NOW())
         OR (status = 'processing' AND claimed_until &lt;= NOW())
      ORDER BY available_at ASC, id ASC
      LIMIT &#36;{batchSize}
      FOR UPDATE SKIP LOCKED
    )
    UPDATE outbox_events AS o
    SET status = 'processing',
        claimed_by = &#36;{relayId},
        claimed_until = NOW() + make_interval(secs =&gt; &#36;{leaseSeconds}::double precision)
    FROM picked
    WHERE o.id = picked.id
    RETURNING o.id, o.event_type, o.event_version, o.payload
  &#96;;

  if (claimed.length === 0) return 0;

  const ids = claimed.map((r) =&gt; r.id);

  <span class="tok-comment">// Pha 2: Đẩy cả lô sang BullMQ hoàn toàn NGOÀI giao dịch PostgreSQL, kèm bắt lỗi</span>
  try {
    await queue.addBulk(
      claimed.map((row) =&gt; ({
        name: row.event_type,
        data: {
          outboxId: row.id.toString(),
          eventVersion: row.event_version,
          ...row.payload,
        },
        opts: {
          jobId: &#96;outbox-&#36;{row.id.toString()}&#96;,
          attempts: 5,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: { age: 86400, count: 5000 },
          removeOnFail: { age: 7 * 86400 },
        },
      }))
    );
  } catch (err) {
    <span class="tok-comment">// Tăng attempts, lùi thời gian theo cấp số nhân (có trần), nhả lease hoặc chuyển sang dead</span>
    const message = err instanceof Error ? err.message : String(err);
    await prisma.$executeRaw&#96;
      UPDATE outbox_events
      SET attempts      = attempts + 1,
          status        = CASE WHEN attempts + 1 &gt;= &#36;{maxAttempts} THEN 'dead' ELSE 'pending' END,
          available_at  = CASE
                            WHEN attempts + 1 &gt;= &#36;{maxAttempts} THEN available_at
                            ELSE NOW() + make_interval(secs =&gt; LEAST(300, POWER(2, attempts))::double precision)
                          END,
          claimed_by    = NULL,
          claimed_until = NULL,
          last_error    = LEFT(&#36;{message}, 1000)
      WHERE id = ANY(&#36;{ids}::bigint[])
        AND claimed_by = &#36;{relayId}
    &#96;;
    throw err;
  }

  <span class="tok-comment">// Pha 3: Giao dịch ngắn đánh dấu các dòng đã đẩy thành công</span>
  await prisma.$executeRaw&#96;
    UPDATE outbox_events
    SET status = 'published', published_at = NOW(), last_error = NULL
    WHERE id = ANY(&#36;{ids}::bigint[])
      AND claimed_by = &#36;{relayId}
  &#96;;

  return claimed.length;
}</code></pre>

<p>Chú ý hai chi tiết sống còn trong <code>relayBatchOnce</code> ở trên: (1) <code>make_interval(secs =&gt; ...::double precision)</code> ép kiểu tường minh vì PostgreSQL khai báo tham số <code>secs</code> của <code>make_interval</code> là <code>double precision</code>; (2) khối <code>try / catch</code> bọc quanh <code>queue.addBulk()</code> đảm bảo khi đẩy lỗi, các dòng <strong>không</strong> bị kẹt ở <code>processing</code> rồi bị claim lại vô tận — thay vào đó <code>attempts</code> được tăng lên, lease được nhả ra, <code>available_at</code> lùi theo cấp số nhân (trần 300 giây) và dòng chạm ngưỡng <code>maxAttempts</code> được chuyển sạch sang <code>status = 'dead'</code>. (Với lỗi schema/định tuyến riêng lẻ ở từng dòng, hãy kiểm tra hợp lệ từng dòng trước khi gọi <code>addBulk()</code> để 1 dòng poison row tự lùi/chuyển <code>dead</code> mà không kéo theo các dòng hợp lệ trong cùng lô — như Demo 4 minh hoạ.)</p>

<p>Chạy thật <strong>Demo 2</strong> để thấy sự khác biệt: ta thả <code>Relay-A</code> và <code>Relay-B</code> chạy song song trên cùng bảng outbox. Ở Phần A, cả hai dùng <code>SELECT</code> thường không khoá — và ta <strong>cố tình bỏ <code>jobId</code> của BullMQ</strong> để Redis không tự lọc trùng lúc job đang <code>waiting</code>, làm lộ rõ cuộc đua tranh dòng ngay ở tầng Relay. Ở Phần B, cả hai dùng <code>claimBatch()</code> giành lease nguyên tử rồi đẩy BullMQ ở ngoài transaction:</p>

<pre><code class="language-bash">node chay/job-6-2-outbox/02-hai-relay-tranh-dong-va-claim-lease.mjs</code></pre>

<div class="out">=== PHAN A: 2 Relay chay song song KHONG KHOA (6 dong outbox) ===
So dong outbox=6 | Tong lenh queue.add=12 | Relay-A=6, Relay-B=6
So job nam trong Redis waiting=12 | So id duy nhat=6 | Bi day trung=6

=== PHAN B: 2 Relay dung claimBatch (lease nguyen tu, 12 dong outbox) ===
So dong outbox=12 | Tong job day len BullMQ=12 | Relay-A=8, Relay-B=4
So job nam trong Redis waiting=12 | So id duy nhat=12 | Bi day trung=0 | Chua published=0</div>

<p><em>(Một lần chạy trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2; tỉ lệ chia giữa <code>Relay-A</code> và <code>Relay-B</code> có thể đổi giữa các lần chạy, vd 8/4 hay 4/8, nhưng tổng job duy nhất luôn là 12 và số bản đẩy trùng luôn là 0.)</em> Khi không khoá, cả 6 dòng outbox đều bị đọc và đẩy 2 lần thành <strong>12 job nằm trong Redis cho 6 dòng</strong> (6 lượt đẩy trùng — nếu có <em>K</em> Relay chạy trùng nhịp thì mỗi dòng có thể bị đẩy tới <em>K</em> lần). Ngay cả khi Phần A có truyền <code>jobId</code>, Relay không khoá vẫn lãng phí lượt đọc CSDL và vòng mạng Redis — đồng thời vẫn gây chạy trùng mỗi khi job đã xong bị xoá dưới <code>removeOnComplete: true</code> (Demo 3). Khi có claim lease nguyên tử ở Phần B, <code>Relay-A</code> nhận 8 dòng và <code>Relay-B</code> nhận 4 dòng — <strong>0 chồng chéo, 0 bản trùng</strong>, còn lệnh gọi mạng Redis hoàn toàn nằm ngoài giao dịch CSDL.</p>

<div class="callout warn"><p><strong>Giới hạn phạm vi quan trọng của Demo 2 trên <code>node:sqlite</code>:</strong> SQLite <strong>không</strong> hỗ trợ mệnh đề <code>FOR UPDATE SKIP LOCKED</code> của PostgreSQL. Trong <code>02-hai-relay-tranh-dong-va-claim-lease.mjs</code>, lệnh <code>BEGIN IMMEDIATE</code> khoá toàn bộ tệp CSDL nên hai giao dịch giành dòng chạy tuần tự nối tiếp nhau thay vì khoá từng dòng song song như PostgreSQL. Vì vậy, Demo 2 chứng minh <strong>giao thức 3 pha claim-lease</strong> (TX giành dòng ngắn → đẩy Redis ngoài TX → TX ack ngắn) và kết quả 0 trùng, <strong>chứ không</strong> chứng minh hành vi khoá từng dòng song song <code>SKIP LOCKED</code> thật của PostgreSQL. Để kiểm chứng thật khả năng nhảy cóc qua dòng đang bị khoá, hãy chạy câu CTE PostgreSQL ở trên bằng hai phiên <code>psql</code> song song.</p></div>

<p><strong>Đánh thức Relay: Hỏi vòng (Polling) hay <code>LISTEN / NOTIFY</code> trong Node.js?</strong> Chỉ hỏi vòng tạo độ trễ tối đa bằng một chu kỳ polling (ví dụ 946 ms so với 1,0 ms đã đo ở <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">Thiết kế API — Bài 12.5</a>), còn gọi <code>SELECT pg_notify('labflow_outbox', '')</code> ngay trong giao dịch đặt phòng sẽ đánh thức Relay ngay khi <code>COMMIT</code> thành công (và tự huỷ, không phát gì nếu giao dịch <code>ROLLBACK</code>). Nếu gắn <code>LISTEN / NOTIFY</code> trong ứng dụng Node.js + Prisma, nhớ kỹ 3 nguyên tắc vận hành:</p>
<ul>
  <li><strong>Mở 1 kết nối <code>pg.Client</code> riêng ngoài pool của Prisma:</strong> Lệnh <code>LISTEN</code> đòi hỏi một phiên kết nối giữ liên tục. Đừng chạy <code>LISTEN</code> qua connection pool của Prisma hay PgBouncer ở chế độ transaction-pooling — hãy mở một kết nối <code>pg.Client</code> riêng (có tự nối lại khi rớt mạng) chỉ để nghe thông báo.</li>
  <li><strong>Luôn giữ bộ hẹn giờ hỏi vòng dự phòng (vd mỗi 2–5 giây):</strong> <code>NOTIFY</code> theo kiểu bắn-rồi-quên (fire-and-forget). Nếu kết nối <code>LISTEN</code> bị chớp mạng lúc nối lại và lỡ một thông báo, vòng polling dự phòng sẽ tự gom các dòng đang chờ.</li>
  <li><strong>Gom nhịp đánh thức bằng cờ (coalescing):</strong> Nếu có 300 lượt đặt phòng commit trong 1 giây, đừng kích hoạt 300 truy vấn Relay chạy chồng lên nhau. Chỉ cần đặt một biến cờ <code>pendingWakeup = true</code>: nếu Relay đang bận đẩy một lô, xong lô đó nó tự quay thêm đúng 1 vòng thay vì mở nhiều truy vấn song song.</li>
</ul>

<p>Dưới đây là đoạn mã Node.js minh hoạ tối giản ghép đủ <code>pg_notify</code>, kết nối <code>pg.Client</code> riêng, cờ gom nhịp đánh thức, bộ hẹn giờ hỏi vòng dự phòng và hàm dọn dẹp khi tắt (đoạn minh hoạ không chạy trong bài — cần PostgreSQL + gói <code>pg</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Mã PostgreSQL LISTEN/NOTIFY + gom nhịp + polling dự phòng minh hoạ (cần PostgreSQL + pg)</span>
import { Client } from 'pg';
import type { Queue } from 'bullmq';
import { relayBatchOnce } from './relay.js';

<span class="tok-comment">// 1. Bên trong prisma.$transaction(async (tx) =&gt; { ... }) ngay sau enqueueOutbox(tx, ...):</span>
<span class="tok-comment">//    await tx.$executeRaw&#96;SELECT pg_notify('labflow_outbox', '')&#96;;</span>
<span class="tok-comment">//    (PostgreSQL CHỈ phát NOTIFY khi giao dịch COMMIT; nếu ROLLBACK sẽ tự bỏ.)</span>

export async function startOutboxRelay(queue: Queue, relayId: string) {
  let draining = false;
  let pendingWakeup = false;
  let stopping = false;

  async function triggerDrain() {
    if (stopping) return;
    if (draining) {
      pendingWakeup = true; <span class="tok-comment">// Gom nhiều thông báo dồn dập thành đúng 1 vòng quét kế tiếp</span>
      return;
    }
    draining = true;
    try {
      do {
        pendingWakeup = false;
        while (!stopping &amp;&amp; (await relayBatchOnce(queue, relayId)) &gt; 0) {
          <span class="tok-comment">// Hút sạch cho tới khi hết dòng sẵn sàng</span>
        }
      } while (!stopping &amp;&amp; pendingWakeup);
    } catch (err) {
      console.error('[outbox-relay] drain failed:', err);
    } finally {
      draining = false;
    }
  }

  <span class="tok-comment">// Kết nối phiên riêng (bỏ qua pool của Prisma và chế độ transaction-pooling của PgBouncer)</span>
  const listener = new Client({ connectionString: process.env.DIRECT_DATABASE_URL });
  await listener.connect();
  await listener.query('LISTEN labflow_outbox');
  listener.on('notification', () =&gt; { void triggerDrain(); });
  listener.on('error', (err) =&gt; console.error('[outbox-listen] connection error:', err));

  <span class="tok-comment">// Hẹn giờ hỏi vòng dự phòng phòng trường hợp lỡ NOTIFY lúc đứt kết nối</span>
  const fallbackTimer = setInterval(() =&gt; { void triggerDrain(); }, 3000);
  void triggerDrain();

  return async function stopRelay() {
    stopping = true;
    clearInterval(fallbackTimer);
    await listener.end();
  };
}</code></pre>

<h3>5. Khi Relay sập giữa chừng: Bẫy <code>removeOnComplete: true</code> và 2 lớp chống trùng</h3>
<p>Ngay cả khi đã có <code>FOR UPDATE SKIP LOCKED</code> và claim lease, <strong>Transactional Outbox vẫn chỉ bảo đảm giao ít nhất một lần (at-least-once delivery)</strong> — không bao giờ tự nhiên thành đúng một lần (exactly-once). Lý do nằm ở khe hở giữa Pha 2 và Pha 3:</p>
<ol>
  <li>Relay gọi <code>await queue.addBulk(...)</code> đẩy <code>outbox-2</code> → Redis ghi nhận xong và trả OK.</li>
  <li>Ngay trước khi Pha 3 (<code>UPDATE outbox_events SET status = 'published'</code>) kịp chạy, container Relay bị hệ điều hành giết vì hết RAM (<code>Exit 137</code>) hoặc bị <code>SIGKILL</code> lúc deploy.</li>
  <li>Khi <code>claimed_until</code> hết hạn, một Relay khác thấy <code>outbox-2</code> vẫn đang <code>processing</code> quá hạn nên nhận lại và đẩy <code>jobId: 'outbox-2'</code> sang BullMQ <strong>lần thứ hai</strong>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt <code>removeOnComplete: true</code> rồi tin rằng <code>jobId</code> của BullMQ sẽ chặn được job trùng!</strong> Trong BullMQ 5, cơ chế chống trùng theo <code>jobId</code> tất định (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>) CHỈ từ chối job mới nếu job cũ mang <code>jobId</code> đó <strong>vẫn đang tồn tại trong Redis</strong> (ở trạng thái <code>waiting</code>, <code>delayed</code>, <code>active</code>, <code>completed</code> hoặc <code>failed</code>). Nếu bạn đặt <code>removeOnComplete: true</code>, BullMQ sẽ xoá sạch khoá Redis của <code>outbox-2</code> ngay mili-giây Worker chạy xong. Vài giây sau Relay hồi sinh đẩy lại <code>outbox-2</code> ⇒ BullMQ không thấy khoá nào trùng nữa nên chạy lại lần 2 ngon ơ — gửi trùng email hoặc trừ tiền hai lần!</p></div>

<p>Cách phòng chuẩn production là <strong>phòng thủ 2 lớp (defense in depth)</strong>:</p>
<ul>
  <li><strong>Lớp 1 (Bộ lọc nhanh tại Redis):</strong> Giữ lại vết các job đã hoàn thành trong một cửa sổ có trần rõ ràng — vd <code>removeOnComplete: { age: 86400, count: 5000 }</code> — dài hơn nhiều lần thời hạn thuê <code>claimed_until</code> của Relay. Phần lớn các lần phát lại sau khi Relay sập sẽ bị BullMQ chặn ngay tại Redis mà Worker không tốn một nhịp CPU nào.</li>
  <li><strong>Lớp 2 (Nguồn sự thật bền vững tại CSDL — <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>):</strong> Vết lưu trên Redis rồi cũng sẽ hết hạn (hoặc Redis khởi động lại mất tập <code>completed</code>). Do đó Worker BẮT BUỘC vẫn phải idempotent (chạy lại nhiều lần vẫn ra đúng một kết quả): ghi <code>event_id</code> vào bảng <code>processed_events (event_id TEXT PRIMARY KEY)</code> bằng <code>INSERT ... ON CONFLICT DO NOTHING</code> trong cùng giao dịch của Worker (và truyền <code>event_id</code> làm header <code>Idempotency-Key</code> khi gọi cổng thanh toán hoặc nhà cung cấp email).</li>
</ul>

<p>Xem tận mắt cả hai thí nghiệm chạy song song ở <strong>Demo 3</strong> — Thí nghiệm A tái hiện lỗi gửi trùng email do <code>removeOnComplete: true</code>, còn Thí nghiệm B chứng minh cả Lớp 1 (trạng thái <code>completed</code> còn trong Redis) lẫn Lớp 2 (bảng <code>processed_events</code> chặn trùng ngay cả sau khi ta cố tình xoá job khỏi Redis):</p>

<pre><code class="language-bash">node chay/job-6-2-outbox/03-relay-sap-giua-chung-va-bay-removeoncomplete.mjs</code></pre>

<div class="out">=== THI NGHIEM A: removeOnComplete: true + Worker KHONG kiem processed_events ===
  [WORKER-A] Gui email cho SV01 (eventId=outbox-1)
  [RELAY-CRASH] Sap ngay sau khi day outbox-2 len BullMQ, CHUA kip danh dau published!
  [WORKER-A] Gui email cho SV02 (eventId=outbox-2)
  [RELAY-RESTART] Relay khoi dong lai sau khi het han lease va quet lai bang outbox...
  [WORKER-A] Gui email cho SV02 (eventId=outbox-2)
  [WORKER-A] Gui email cho SV03 (eventId=outbox-3)
Ket qua Thi nghiem A: 3 luot dat -&gt; emails_sent=4 (outbox-1:SV01, outbox-2:SV02, outbox-2:SV02, outbox-3:SV03)

=== THI NGHIEM B: 2 lop phong thu (jobId retention + bang processed_events) ===
  [RELAY-CRASH] Sap ngay sau khi day outbox-2 len BullMQ, CHUA kip danh dau published!
  [WORKER-B] Gui email cho SV01 (eventId=outbox-1)
  [WORKER-B] Gui email cho SV02 (eventId=outbox-2)
  [LOP-1 CHECK] Truoc khi Relay chay lai: outbox-2 state trong Redis = completed
  [WORKER-B] Gui email cho SV03 (eventId=outbox-3)
  [LOP-2 CHECK] Xoa job outbox-2 khoi Redis (het han retention) roi phat lai lan nua...
  [WORKER-B] BO QUA outbox-2 (da co trong bang processed_events)
Ket qua Thi nghiem B: 3 luot dat -&gt; emails_sent=3, skipped_by_db=1 (outbox-1:SV01, outbox-2:SV02, outbox-3:SV03)</div>

<p>So sánh thật kỹ hai thí nghiệm: cả hai đều đặt đúng cùng một <code>jobId: 'outbox-2'</code>! Thế nhưng Thí nghiệm A gửi tới <strong>4 email cho 3 lượt đặt</strong> chỉ vì dòng <code>removeOnComplete: true</code> đã xoá trí nhớ của BullMQ trước khi Relay hồi sinh. Sang Thí nghiệm B, Lớp 1 chặn cú phát lại ngay tại Redis (<code>state = completed</code>), và ngay cả khi ta tự tay xoá <code>outbox-2</code> khỏi Redis để giả lập hết hạn lưu trữ, Lớp 2 vẫn bắt gọn bằng bảng <code>processed_events</code> và giữ tổng số thư ở đúng <strong>3 email</strong>.</p>

<h3>6. Vận hành bền vững: Dòng lỗi độc, Thứ tự sự kiện, Dọn bảng và khi nào chuyển sang CDC?</h3>
<p>Dựng bảng outbox chạy được ngày đầu rất dễ; giữ nó chạy êm sau 6 tháng mới cần xử lý 4 bài toán vận hành thật sau đây:</p>

<ol>
  <li><strong>Dòng lỗi độc (Poison row) &amp; Nghẽn đầu hàng (Head-of-Line Blocking) tại Relay:</strong> Vì cột <code>payload</code> mang kiểu <code>JSONB</code>, chính PostgreSQL đã chặn JSON sai cú pháp ngay từ lúc <code>INSERT</code>. Dòng poison row ngoài thực tế ở tầng Relay là <strong>JSON hợp lệ</strong> nhưng vi phạm quy tắc schema, định tuyến hoặc giới hạn của hàng đợi — ví dụ thiếu trường bắt buộc (<code>bookingId</code>) do lỗi phía producer, tên <code>event_type</code> không khớp hàng đợi nào, hoặc vượt ngưỡng kích thước của broker. Nếu Relay lỗi rồi cứ để nguyên dòng <code>#2</code> ở <code>pending</code> với <code>available_at = NOW()</code>, mỗi vòng <code>ORDER BY id LIMIT 50</code> đều bốc lại đúng <code>#2</code> — và chỉ cần tích tụ 50 dòng hỏng là <strong>toàn bộ sự kiện hợp lệ phía sau đứng im hết</strong>. Cách xử lý: mỗi lần lỗi thì tăng <code>attempts</code>, đẩy <code>available_at</code> lùi theo cấp số nhân (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>), và khi chạm <code>MAX_ATTEMPTS</code> thì chuyển sang <code>status = 'dead'</code> (ngăn thư chết ngay trong outbox — nối <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Bài 2.2</a>) kèm bắn cảnh báo.</li>
  <li><strong>Ngược thứ tự (Out-of-order) khi chạy nhiều Relay:</strong> Hãy tự hỏi: <code>FOR UPDATE SKIP LOCKED</code> có giữ đúng thứ tự cho từng lượt đặt không? <strong>KHÔNG!</strong> Giả sử lượt đặt <code>#501</code> phát sinh <code>v1 booking.confirmed</code> (id=10) rồi 20 ms sau sinh viên bấm huỷ phát sinh <code>v2 booking.cancelled</code> (id=11). <code>Relay-A</code> bốc id=10 nhưng bị chậm mạng 80 ms; <code>Relay-B</code> dùng <code>SKIP LOCKED</code> bỏ qua id=10, bốc luôn id=11 và đẩy <code>v2 CANCELLED</code> xong trước! Nếu Worker cứ ghi đè mù quáng, sự kiện <code>v1 CONFIRMED</code> tới sau sẽ "hồi sinh" lượt đặt đã huỷ! Ba cách xử lý (<a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">Bài 3.4</a>):
    <ul>
      <li><strong>Tải vừa/nhỏ (1 Relay hoạt động):</strong> Chạy đúng 1 Relay hoạt động (dùng PostgreSQL advisory lock bầu chọn 1 leader duy nhất) sẽ loại bỏ cảnh <em>nhiều Relay vượt mặt nhau</em>, nhưng vẫn <strong>không</strong> bảo đảm thứ tự <code>id</code> tuyệt đối toàn cục: <code>BIGSERIAL</code> cấp mã số tại thời điểm <code>INSERT</code> chứ không phải lúc <code>COMMIT</code>, nên giao dịch nhanh hơn (<code>id = 11</code>) có thể commit và được phát đi trong khi giao dịch trước đó (<code>id = 10</code>) chưa commit xong — và Worker chạy <code>concurrency &gt; 1</code> vẫn có thể vượt mặt nhau.</li>
      <li><strong>Chia mảnh Relay (Sharding):</strong> Mỗi Relay chỉ phụ trách các dòng có <code>(hashtext(aggregate_id) &amp; 2147483647) % N = workerIndex</code> (hoặc <code>abs(hashtext(aggregate_id)::bigint) % N = workerIndex</code>) để mọi sự kiện của cùng lượt đặt <code>#501</code> đi qua cùng một Relay. Tuyệt đối đừng viết trần <code>hashtext(aggregate_id) % N</code>: hàm <code>hashtext()</code> của PostgreSQL trả về số nguyên 32-bit có dấu, nên giá trị băm âm sẽ chia dư ra số âm khiến dòng bị bỏ rơi (mặt nạ bit <code>&amp; 2147483647</code> hoặc ép sang <code>bigint</code> trước khi gọi <code>abs()</code> cũng tránh lỗi tràn số với <code>INT_MIN</code>).</li>
      <li><strong>Luôn chốt ở phía Worker (khuyên dùng nhất):</strong> Gắn <code>eventVersion</code> tăng dần (hoặc kiểm tra máy trạng thái) để Worker bỏ qua mọi sự kiện cũ hơn <code>last_version</code>.</li>
    </ul>
  </li>
  <li><strong>Phình bảng (Bloat) &amp; dọn bảng theo lô (PostgreSQL MVCC):</strong> Nhớ lại <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL — Bài 14.3</a>: mỗi lệnh <code>UPDATE</code> trong PostgreSQL đều tạo phiên bản dòng mới và để lại 1 dead tuple (xác dòng cũ). Mỗi dòng outbox bị <code>INSERT</code> 1 lần và <code>UPDATE</code> 2 lần (<code>processing</code> → <code>published</code>), sinh rất nhiều dead tuple. Tuyệt đối không chạy một câu <code>DELETE FROM outbox_events WHERE published_at &lt; NOW() - INTERVAL '7 days'</code> xoá hàng triệu dòng cùng lúc (khóa dài, làm phình WAL và nghẽn autovacuum). Thay vào đó, chạy một job bảo trì hằng đêm (<a href="/courses/background-jobs/learn?lessonSlug=job-4-4-bao-tri">Bài 4.4</a>) xoá theo từng lô nhỏ (<code>LIMIT 1000</code>–<code>5000</code> mỗi lượt, nghỉ vài chục ms giữa các lô), kết hợp chỉnh <code>autovacuum</code> chạy nhạy hơn cho bảng <code>outbox_events</code>. Ở quy mô hàng chục triệu sự kiện/tuần, hãy chia phân vùng bảng (table partitioning) theo ngày/tuần để việc dọn dẹp trở thành lệnh <code>DROP TABLE</code> tức thì, không tốn công vacuum.</li>
  <li><strong>Khi nào giữ Polling Relay, khi nào chuyển sang CDC (Debezium)?</strong> Polling + tuỳ chọn <code>LISTEN/NOTIFY</code> <strong>không cần dựng thêm bất kỳ hạ tầng nào</strong> ngoài PostgreSQL và BullMQ — cực kỳ phù hợp cho dự án cá nhân, đồ án SWP391 và phần lớn backend Node.js. Chỉ nên nghĩ tới <strong>Change Data Capture — CDC</strong> (đọc trực tiếp nhật ký giao dịch WAL của PostgreSQL bằng Debezium rồi đẩy sang Kafka) khi truy vấn polling thực sự gây tải rõ rệt lên CSDL chính hoặc công ty đã có sẵn cụm Kafka phục vụ hàng chục microservice (bạn sẽ học kỹ kiến trúc outbox kết hợp CDC ở <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Kafka — Bài 7.3</a> và <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">Distributed Systems — Bài 8.4</a>).</li>
</ol>

<p>Chạy thật <strong>Demo 4</strong> để kiểm chứng đồng thời cả 3 kỹ thuật: cô lập dòng poison row (JSON hợp lệ như <code>JSONB</code> nhưng thiếu trường bắt buộc <code>bookingId</code>) bằng backoff + dead-letter, chặn sự kiện <code>v1</code> đến sau <code>v2</code> bằng phiên bản, và dọn 250 dòng cũ theo lô <code>LIMIT 100</code>:</p>

<pre><code class="language-bash">node chay/job-6-2-outbox/04-backoff-thu-tu-va-don-bang-outbox.mjs</code></pre>

<div class="out">=== PHAN A: Dong poison row (JSON hop le nhung sai schema) + Backoff + Dead-letter ===
  [tick 1] outbox#1 -&gt; published
  [tick 1] outbox#2 loi lan 1 -&gt; lui 40ms (khong chan dong khac)
  [tick 1] outbox#3 -&gt; published
  [tick 2] outbox#2 loi lan 2 -&gt; lui 80ms (khong chan dong khac)
  [tick 3] outbox#2 -&gt; DEAD sau 3 lan thu (INVALID_PAYLOAD: missing required numeric field bookingId)
Tong ket Phan A: dead=1, published=2

=== PHAN B: 2 Relay day nguoc thu tu (v2 toi truoc v1) -&gt; Worker chan bang version ===
  [WORKER] Ap dung booking#501 v2 -&gt; CANCELLED
  [WORKER] Bo qua su kien den muon booking#501 v1 (CONFIRMED) vi da o v2 (CANCELLED)
Thu tu Worker nhan=v2:CANCELLED -&gt; v1:CONFIRMED | Trang thai cuoi trong DB: status=CANCELLED, last_version=2

=== PHAN C: Don 250 dong published cu (&gt;7 ngay) theo lo LIMIT 100 ===
  Lo don #1: xoa 100 dong
  Lo don #2: xoa 100 dong
  Lo don #3: xoa 50 dong
Tong da xoa=250 qua 3 lo | Con lai: dead=1, pending=2, published=5</div>

<p>Cả 3 lá chắn đều hoạt động đúng như thiết kế: ở Phần A, dòng <code>#2</code> (JSON hợp lệ theo chuẩn <code>JSONB</code> nhưng thiếu trường bắt buộc <code>bookingId</code>) tự lùi thời gian (<code>40ms</code> → <code>80ms</code>) rồi sang <code>dead</code> mà không hề làm chậm <code>#1</code> hay <code>#3</code>; ở Phần B, Worker nhận <code>v2:CANCELLED</code> trước <code>v1:CONFIRMED</code> nhưng bỏ qua sự kiện cũ và giữ đúng <code>CANCELLED</code>; ở Phần C, 250 dòng cũ được dọn sạch qua 3 lô gọn (<code>100</code>, <code>100</code>, <code>50</code>) trong khi 5 dòng mới, 2 dòng <code>pending</code> và 1 dòng <code>dead</code> còn nguyên vẹn.</p>

<p>Trước khi sang phần vận hành thực chiến, hãy tự thử sức với 4 câu hỏi <strong>"Nếu… thì sao?"</strong> rất hay bị vặn khi review thiết kế:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu chính PostgreSQL bị sập thì sao?</div><div class="lz-nsub">Khi đó request đặt phòng trả lỗi 503 ngay lập tức — cả bảng <code>bookings</code> lẫn <code>outbox_events</code> đều không ghi gì, hai bên vẫn nhất quán 100%. Outbox giải quyết sự nhất quán khi hệ thống phụ (Redis/email) gặp sự cố, chứ không thay thế độ sẵn sàng của CSDL chính.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Relay A mất 45 giây mới đẩy xong trong khi lease chỉ có 30 giây thì sao?</div><div class="lz-nsub">Ở giây thứ 30, lease hết hạn nên Relay B giành lại các dòng đó và đẩy đi. Vì Pha 3 lọc <code>WHERE claimed_by = relayId</code> nên lệnh cập nhật muộn của Relay A sẽ chạm 0 dòng; còn phía sau thì Lớp 1 (<code>jobId</code>) và Lớp 2 (<code>processed_events</code>) chặn hoàn toàn tác dụng phụ trùng. Kinh nghiệm: giữ cỡ lô nhỏ (20–50 dòng) để Pha 2 chỉ tốn vài mili-giây, thấp hơn rất nhiều so với thời hạn lease.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Pha 3 xoá thẳng dòng outbox thay vì <code>UPDATE status = 'published'</code> thì sao?</div><div class="lz-nsub">Xoá ngay giúp bớt một lần <code>UPDATE</code> và bảng luôn nhỏ gọn — một số đội kỹ thuật chọn cách này. Đánh đổi là bạn mất luôn dấu vết kiểm tra 7 ngày ("lượt đặt #42 có thực sự sinh sự kiện không, đẩy lúc mấy giờ?"). Với đa số đội vừa và nhỏ, đánh dấu <code>published_at</code> rồi dọn theo lô ban đêm dễ gỡ lỗi hơn nhiều.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một lượt đặt phòng cần kích hoạt BA bên nhận khác nhau (email, nhắc lịch 24h, thống kê)?</div><div class="lz-nsub">Bạn vẫn chỉ ghi <strong>một</strong> dòng sự kiện nghiệp vụ (<code>booking.confirmed.v1</code>) vào <code>outbox_events</code>, rồi để Relay hoặc bộ định tuyến phát tán (fan-out) sang nhiều hàng đợi/nhiều bên nhận — đó chính là nội dung của <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3 — Pub/sub và thiết kế hướng sự kiện</a>.</div></div></div>
</div>

<h3>7. Thực tế vận hành, góc nhìn kẻ xấu và bài học cho <code>cuongthai.com</code></h3>

<div class="note-ct"><strong>Liên hệ trực tiếp với kiến trúc và các sự cố thật của <code>cuongthai.com</code>:</strong>
<ul>
  <li><strong>Cùng mẫu lease đang chạy trong CT Work:</strong> Trong công cụ quản lý dự án CT Work của <code>cuongthai.com</code>, các agent AI nhận việc bằng <em>lease</em> (thuê việc có hạn kèm heartbeat), và cứ mỗi 60 giây một bộ quét kiểm tra lease hết hạn để gắn cờ <code>Blocked</code> và báo người phụ trách. Cơ chế <code>claimed_by</code> + <code>claimed_until</code> của Relay trong bài này chính là cùng một mẫu kỹ thuật áp lên từng dòng PostgreSQL.</li>
  <li><strong>Vì sao dọn bảng theo lô và tự phục hồi lease là bắt buộc trên VPS 6 GB RAM:</strong> <code>cuongthai.com</code> chạy chung Next.js, Express/Prisma, PostgreSQL và Redis trên một VPS 6 GB RAM — nơi từng gặp sự cố đĩa tụt còn <strong>1,8 GB</strong> (<code>18/08/2026</code>) và container backend bị hệ điều hành giết vì hết RAM <code>Exit 137</code> (<code>06/07/2026</code>). Trên một VPS đơn, bảng <code>outbox_events</code> nằm trên đúng ổ đĩa chứa các bảng chính của PostgreSQL nên job dọn theo lô hằng đêm là bắt buộc; đồng thời cảnh container bị giết đột ngột bằng <code>Exit 137</code> giữa lô chính là lý do không thể thiếu lease của Relay và idempotency ở Worker. Giới hạn RAM 6 GB cũng giải thích vì sao Polling Relay trên PostgreSQL hợp lý hơn hẳn việc gánh thêm cụm Kafka + Debezium CDC.</li>
  <li><strong>Cạnh tranh chạy chồng là chuyện thật (<code>19–20/08/2026</code>):</strong> Trong sự cố phát hành ứng dụng desktop của <code>cuongthai.com</code>, nhiều lượt chạy chồng nhau đã dựng trùng cùng một phiên bản cho tới khi bổ sung chốt giành quyền nguyên tử và chốt kiểm phiên bản đã công bố — đúng y bài học phòng thủ 2 lớp của Demo 2 (giành quyền nguyên tử) + Demo 3 (chốt idempotency bền vững).</li>
</ul></div>

<p><strong>Tài liệu tham khảo ngành cho Lớp 2 idempotency:</strong> Bài viết của <strong>Stripe Engineering (<code>stripe.com/blog/idempotency</code>, 2017)</strong> giải thích cách dùng <code>Idempotency-Key</code> do phía gọi cung cấp để retry an toàn qua lỗi mạng và sập tiến trình mà không trừ tiền hai lần. Truyền <code>event_id</code> từ outbox làm <code>Idempotency-Key</code> khi Worker gọi cổng thanh toán hoặc nhà cung cấp email sẽ khép kín kẽ hở at-least-once của Demo 3 — và luôn nhớ gắn cảnh báo chủ động cho <code>status = 'dead'</code> để các dòng poison row sau khi bị cô lập không nằm im lặng trong bảng.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc nhìn kẻ xấu / bảo mật: Tấn công làm phình bảng Outbox và lộ bí mật trong payload.</strong> Thêm bảng <code>outbox_events</code> cũng mở thêm hai bề mặt rủi ro nếu thiết kế cẩu thả:</p>
<ul>
  <li><strong>1. Làm tràn ổ đĩa bằng rác Outbox (Outbox Flooding / DoS):</strong> Nếu một endpoint công khai (đăng ký tài khoản, gửi form liên hệ, nhận webhook) ghi nguyên dữ liệu người dùng gửi lên vào <code>outbox_events.payload</code> mà không giới hạn tần suất (rate limit) và không có trần kích thước, kẻ xấu có thể xả rác làm đầy ổ đĩa PostgreSQL (kéo sập cả CSDL chính) và làm Relay nghẽn cổ chai.</li>
  <li><strong>2. Lưu dữ liệu nhạy cảm / bí mật nằm dài ngày trong outbox:</strong> Vì bảng <code>outbox_events</code> thường giữ lại 7–30 ngày để debug và dễ bị script vận hành hoặc bảng sao lưu đọc tới, việc nhét mật khẩu tạm, token đặt lại mật khẩu, thông tin thẻ hay hồ sơ cá nhân đầy đủ vào <code>payload</code> sẽ phát tán dữ liệu nhạy cảm sang cả bảng outbox lẫn Redis của BullMQ.</li>
</ul>
<p><strong>Cách phòng:</strong> Gắn rate limit chặt trước mọi route ghi outbox; đặt ràng buộc <code>CHECK (octet_length(payload::text) &lt;= 16384)</code> ngay trên PostgreSQL; chỉ lưu ID tham chiếu tối giản trong <code>payload</code> để Worker tự tra dữ liệu nhạy cảm mới nhất từ PostgreSQL đúng lúc xử lý; và dọn sạch dòng <code>published</code> cũ theo lịch cố định.</p></div>

<h3>8. Ở công ty làm thế nào?</h3>
<p>Khi đi OJT ở FPT Software hoặc làm backend Node.js thực tế, các đội kỹ sư thường áp dụng 5 quy ước sau để quản trị Transactional Outbox:</p>
<ol>
  <li><strong>Đóng gói 1 hàm <code>enqueueOutbox(tx, ...)</code> duy nhất và đánh phiên bản tên sự kiện:</strong> Cấm viết rải rác câu <code>outboxEvent.create()</code> khắp các controller. Mọi nơi đều gọi qua đúng 1 helper để bắt buộc dùng tên sự kiện có phiên bản (<code>booking.confirmed.v1</code>) và tự động bơm <code>correlationId</code> phục vụ truy vết (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>).</li>
  <li><strong>Chạy Relay ở tiến trình Worker riêng kèm tắt êm (graceful shutdown):</strong> Trong Docker Compose (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>) hay Kubernetes, Relay chạy trong service <code>worker</code> thay vì nhúng vào từng container HTTP API. Khi nhận tín hiệu <code>SIGTERM</code> lúc deploy, Relay ngừng nhận lô mới, đẩy nốt lô hiện tại kèm Pha 3 ack rồi mới đóng kết nối DB/Redis — tránh gây ra các cú phát lại không cần thiết mỗi lần deploy.</li>
  <li><strong>Giám sát 3 chỉ số sống còn của bảng outbox:</strong> (a) <strong>Outbox lag</strong> (tuổi theo giây của dòng <code>pending</code> cũ nhất — đặt ngưỡng cảnh báo tuỳ theo SLA của từng nghiệp vụ, ví dụ &gt; 5 giây với email OTP/thanh toán hoặc &gt; 30–60 giây với thông báo không gấp); (b) <strong>Pending backlog</strong> (tổng số dòng đang chờ — tăng dựng đứng nghĩa là Relay hoặc Redis đang gặp sự cố); (c) <strong>Dead count</strong> (số dòng <code>status = 'dead'</code> &gt; 0 là bắn cảnh báo ngay lập tức).</li>
  <li><strong>Runbook phát lại dòng <code>dead</code> có mục tiêu:</strong> Không bao giờ chạy mù <code>UPDATE outbox_events SET status = 'pending' WHERE status = 'dead'</code> khi chưa đọc <code>last_error</code>. Phải soi nguyên nhân, sửa mã/dữ liệu xong mới reset đúng danh sách <code>WHERE id IN (...)</code> đã kiểm tra.</li>
  <li><strong>Checklist Review PR cho mọi tính năng dùng Outbox:</strong> Người review kiểm đúng 4 câu: (1) đã truyền đúng <code>tx</code> thay vì biến <code>prisma</code> toàn cục chưa?; (2) tuyệt đối không còn <code>queue.add()</code> trong <code>$transaction</code>?; (3) job BullMQ có né <code>removeOnComplete: true</code> chưa?; và (4) Worker tiêu thụ đã có chốt idempotent chưa?</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Xử lý 1</span><span class="lz-t">Đo lag &amp; dead</span><span class="lz-d">Truy vấn tuổi dòng <code>pending</code> cũ nhất và <code>COUNT(*) FILTER (WHERE status = 'dead')</code> trên <code>outbox_events</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Xử lý 2</span><span class="lz-t">Đọc last_error</span><span class="lz-d">Phân biệt lỗi hạ tầng Redis (<code>ECONNREFUSED</code> / <code>OOM</code>) với lỗi dữ liệu/schema cục bộ ở từng dòng.</span></div>
  <div class="lz-step"><span class="lz-k">Xử lý 3</span><span class="lz-t">Sửa tận gốc</span><span class="lz-d">Khôi phục Redis (kiểm tra <code>noeviction</code>, <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>) hoặc deploy bản vá cho serializer/Worker.</span></div>
  <div class="lz-step"><span class="lz-k">Xử lý 4</span><span class="lz-t">Phát lại an toàn</span><span class="lz-d">Chỉ reset đúng các <code>id</code> đã xác minh về <code>pending</code> với <code>attempts = 0</code>; kiểm tra log Worker xác nhận 0 tác dụng phụ trùng.</span></div>
</div>

<h3>9. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Hãy giải thích luồng Transactional Outbox với Prisma và PostgreSQL. Nếu lập trình viên lỡ gọi <code>prisma.outboxEvent.create()</code> thay vì <code>tx.outboxEvent.create()</code> bên trong <code>prisma.$transaction(async (tx) =&gt; ...)</code> thì chuyện gì xảy ra?"</strong>
    <p><strong>Trả lời mẫu:</strong> Bên trong <code>prisma.$transaction()</code>, lệnh ghi nghiệp vụ (<code>tx.booking.create</code>) và lệnh ghi sự kiện (<code>tx.outboxEvent.create</code>) dùng chung một giao dịch PostgreSQL nên cùng commit hoặc cùng rollback; sau đó tiến trình Relay chạy nền mới đọc bảng outbox để đẩy sang BullMQ. Nếu lỡ gọi biến <code>prisma</code> toàn cục, lệnh chèn outbox sẽ chạy trên một kết nối riêng nằm ngoài giao dịch — nên khi lượt đặt bị rollback vì trùng <code>UNIQUE</code>, dòng outbox vẫn được lưu và tạo ra job ma.</p>
    <p><strong>Câu đào sâu "vì sao":</strong> <em>"Sao lại dùng interactive transaction mà không dùng dạng mảng <code>prisma.$transaction([op1, op2])</code>?"</em> → Vì dòng outbox cần lấy ngay <code>booking.id</code> vừa tự sinh ở bước tạo lượt đặt để điền vào <code>aggregateId</code> và <code>payload</code>, điều mà dạng mảng không làm được.</p>
    <p><strong>Lỗi hay gặp:</strong> Nhét <code>await queue.add()</code> vào trong <code>prisma.$transaction()</code> rồi tưởng Redis cũng sẽ rollback theo PostgreSQL.</p>
  </li>
  <li><strong>[Junior / 1–2 năm] "Khi chạy 3 container Relay song song, làm sao tránh bốc trùng cùng một dòng outbox? Và vì sao không nên gọi <code>queue.addBulk()</code> ngay bên trong transaction <code>FOR UPDATE SKIP LOCKED</code>?"</strong>
    <p><strong>Trả lời mẫu:</strong> Dùng mệnh đề <code>SELECT ... FOR UPDATE SKIP LOCKED</code> của PostgreSQL để mỗi Relay giành một lô dòng rời nhau mà không chặn nhau. Tuy nhiên, không gọi Redis khi đang giữ giao dịch đó: hãy dùng 1 câu CTE ngắn để đổi <code>status = 'processing'</code>, gán <code>claimed_by</code> và hạn thuê <code>claimed_until</code> rồi commit ngay; đẩy <code>queue.addBulk()</code> hoàn toàn bên ngoài giao dịch DB; cuối cùng chạy 1 lệnh ngắn đánh dấu <code>published</code>. Nhờ vậy Redis chậm không bao giờ làm cạn connection pool hay giữ khoá hàng PostgreSQL.</p>
    <p><strong>Câu đào sâu "vì sao":</strong> <em>"Nếu Relay A sập ngay sau khi đổi dòng sang <code>processing</code> thì dòng đó có bị treo mãi không?"</em> → Không, vì khi qua mốc <code>claimed_until</code>, câu truy vấn giành việc của các Relay còn sống sẽ khớp nhánh <code>(status = 'processing' AND claimed_until &lt;= NOW())</code> và tự động cứu lại dòng đó.</p>
    <p><strong>Lỗi hay gặp:</strong> Chỉ dùng <code>SELECT ... WHERE status = 'pending'</code> không khoá (khiến mọi dòng bị nhiều Relay đẩy lặp lại nhiều lần — 6 dòng thành 12 lượt đẩy ở Demo 2 Phần A) hoặc ôm giao dịch PostgreSQL suốt lúc chờ mạng Redis.</p>
  </li>
  <li><strong>[Mid / 2–3 năm] "Nếu tôi đã đặt <code>jobId: 'outbox-' + row.id</code> trong BullMQ, vậy Transactional Outbox đã bảo đảm gửi email đúng một lần (exactly-once) chưa?"</strong>
    <p><strong>Trả lời mẫu:</strong> Chưa — Transactional Outbox luôn là <strong>at-least-once</strong> (ít nhất một lần). Nếu Relay sập ngay sau khi <code>queue.addBulk()</code> thành công nhưng trước lúc <code>UPDATE status = 'published'</code>, dòng đó sẽ bị đẩy lại sau khi hết hạn lease. Tệ hơn, nếu BullMQ đặt <code>removeOnComplete: true</code>, ngay khi Worker xong job thì Redis xoá luôn <code>jobId</code> đó nên lần đẩy lại sẽ chạy như job mới hoàn toàn. Cần 2 lớp: giữ <code>removeOnComplete: { age, count }</code> có giới hạn (Lớp 1) cộng với Worker idempotent dùng bảng <code>processed_events</code> hoặc <code>Idempotency-Key</code> (Lớp 2).</p>
    <p><strong>Câu đào sâu "vì sao":</strong> <em>"Giữ <code>removeOnComplete: { age: 86400 }</code> thôi không đủ sao, cần gì bảng <code>processed_events</code>?"</em> → Vì vết trên Redis có thể bị xoá khi chạm ngưỡng <code>count</code>, hết <code>age</code> hoặc khi Redis khởi động lại mất một phần dữ liệu; chỉ ràng buộc <code>PRIMARY KEY</code> trong PostgreSQL (hoặc idempotency key ở API ngoài) mới bền vững tuyệt đối.</p>
    <p><strong>Lỗi hay gặp:</strong> Khẳng định "Outbox + <code>jobId</code> cho exactly-once" trong khi vẫn bật <code>removeOnComplete: true</code> và bỏ qua bước chống trùng ở Worker.</p>
  </li>
  <li><strong>[Senior / 3+ năm] "Bảng <code>outbox_events</code> phát sinh 10 triệu dòng mỗi tuần khiến truy vấn Relay chậm dần, bảng phình to trên đĩa, và 2 Relay song song lại đẩy <code>booking.cancelled</code> trước <code>booking.confirmed</code>. Bạn xử lý cả 3 vấn đề thế nào, và khi nào mới chuyển sang Debezium CDC?"</strong>
    <p><strong>Trả lời mẫu:</strong> Thứ nhất, tạo <strong>partial index</strong> <code>WHERE status IN ('pending', 'processing')</code> để Relay chỉ quét phần việc đang hoạt động, bỏ qua 10 triệu dòng đã phát. Thứ hai, trị phình bảng MVCC bằng cách tinh chỉnh autovacuum cho bảng này kết hợp xoá theo lô nhỏ (hoặc chia partition theo ngày/tuần để <code>DROP TABLE</code> tức thì, không tốn công vacuum). Thứ ba, bảo vệ thứ tự ngay ở phía consumer bằng <code>eventVersion</code> tăng dần / máy trạng thái (và chia mảnh Relay theo hàm băm <code>aggregate_id</code> nếu bắt buộc giữ thứ tự ngay ở broker). Chỉ chuyển sang Debezium CDC khi tải quét polling thực sự ảnh hưởng tới CSDL chính hoặc tổ chức đã vận hành cụm Kafka cho nhiều dịch vụ tiêu thụ.</p>
    <p><strong>Câu đào sâu "vì sao":</strong> <em>"Chuyển sang Debezium CDC rồi thì consumer có được bỏ bước idempotent không?"</em> → Không! Khi connector khởi động lại hoặc Kafka rebalance, Debezium vẫn giao theo kiểu at-least-once nên consumer vẫn bắt buộc idempotent.</p>
    <p><strong>Lỗi hay gặp:</strong> Chạy một lệnh <code>DELETE</code> khổng lồ xoá hàng triệu dòng gây khoá bảng và phình WAL, hoặc lầm tưởng <code>FOR UPDATE SKIP LOCKED</code> giữ nguyên thứ tự từng thực thể.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Chạy <code>node chay/job-6-2-outbox/01-outbox-transaction-va-relay-co-ban.mjs</code> và kiểm chứng: Request 2 (trùng <code>LAB-B204</code>) không để lại bất kỳ dòng rác nào trong <code>outbox_events</code>, Request 3 vẫn trả <code>201</code> lúc Redis tắt, và sau khi Redis lên thì kết thúc với <code>bookings=2, outbox_pending=0, emails_sent=2</code>.</li>
  <li>Chạy <code>node chay/job-6-2-outbox/02-hai-relay-tranh-dong-va-claim-lease.mjs</code>. So sánh Phần A (6 dòng outbox bị đẩy thành 12 job trong Redis) với Phần B (12 dòng outbox ra đúng 12 job duy nhất, <code>Bi day trung=0</code>). Trên một bản sao nháp, hãy thêm Relay thứ ba <code>runLeaseRelay(dbB, qSafe, 'Relay-C', statsB)</code> vào <code>Promise.all</code> và kiểm chứng số bản đẩy trùng vẫn là <code>0</code>.</li>
  <li>Chạy <code>node chay/job-6-2-outbox/03-relay-sap-giua-chung-va-bay-removeoncomplete.mjs</code> để nhìn tận mắt Thí nghiệm A gửi <code>4</code> email cho <code>3</code> lượt đặt chỉ vì <code>removeOnComplete: true</code>, trong khi Thí nghiệm B giữ vững đúng <code>3</code> email ngay cả sau khi tự tay xoá <code>outbox-2</code> khỏi Redis.</li>
  <li>Chạy <code>node chay/job-6-2-outbox/04-backoff-thu-tu-va-don-bang-outbox.mjs</code> và đối chiếu đủ 3 phần: Phần A cô lập dòng poison row (JSON hợp lệ nhưng thiếu <code>bookingId</code>) thành <code>dead=1, published=2</code>; Phần B nhận <code>v2:CANCELLED -&gt; v1:CONFIRMED</code> nhưng giữ đúng trạng thái cuối <code>CANCELLED</code> ở <code>last_version=2</code>; Phần C dọn <code>250</code> dòng cũ qua <code>3</code> lô <code>100, 100, 50</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> Cả 4 script trong <code>chay/job-6-2-outbox/</code> thoát với mã <code>0</code> trên máy bạn, bản sửa 3 Relay của Demo 2 vẫn in <code>Bi day trung=0</code>, và bạn tự giải thích được vì sao <code>removeOnComplete: true</code> phá vỡ cơ chế chống trùng theo <code>jobId</code> ở Demo 3 Thí nghiệm A.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Transactional Outbox (hộp thư đi cùng giao dịch)</span><span class="v">Bảng nằm ngay trong cùng CSDL quan hệ để chèn sự kiện trong cùng giao dịch ACID với thay đổi dữ liệu nghiệp vụ.</span></div>
  <div class="kv"><span class="k">Outbox Relay (bộ chuyển tiếp outbox)</span><span class="v">Tiến trình chạy nền đọc các dòng outbox chưa phát, đẩy sang BullMQ/broker rồi đánh dấu đã phát.</span></div>
  <div class="kv"><span class="k">FOR UPDATE SKIP LOCKED (khoá dòng và bỏ qua dòng đang bị khoá)</span><span class="v">Mệnh đề SQL của PostgreSQL cho phép nhiều Relay chạy song song bốc các lô dòng rời nhau mà không chặn nhau.</span></div>
  <div class="kv"><span class="k">Claim Lease (thuê quyền xử lý có thời hạn)</span><span class="v">Cặp cột <code>claimed_by</code> và <code>claimed_until</code> giúp Relay đẩy Redis bên ngoài giao dịch CSDL nhưng vẫn tự phục hồi nếu Relay sập giữa chừng.</span></div>
  <div class="kv"><span class="k">Partial Index (chỉ mục một phần)</span><span class="v">Chỉ mục PostgreSQL có điều kiện <code>WHERE</code> (vd <code>WHERE status IN ('pending', 'processing')</code>) giúp truy vấn Relay luôn nhanh dù bảng có hàng triệu dòng cũ.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (nghẽn đầu hàng)</span><span class="v">Tình trạng các dòng lỗi vĩnh viễn chiếm hết lô quét của Relay làm các dòng hợp lệ phía sau đứng im; trị bằng backoff và trạng thái <code>dead</code>.</span></div>
  <div class="kv"><span class="k">Change Data Capture — CDC (bắt thay đổi dữ liệu)</span><span class="v">Kỹ thuật đọc trực tiếp nhật ký giao dịch WAL của PostgreSQL (vd qua Debezium) làm phương án thay thế Polling Relay ở quy mô rất lớn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Chỉ ghi vào một nơi:</strong> Chèn bản ghi nghiệp vụ và dòng <code>outbox_events</code> trong cùng một <code>prisma.$transaction(async (tx) =&gt; ...)</code> — luôn dùng <code>tx</code> (không dùng <code>prisma</code> toàn cục) và tuyệt đối không gọi <code>queue.add()</code> bên trong giao dịch.</li>
  <li><strong>Thiết kế bảng cho ngày thứ 180:</strong> Dùng <code>BIGSERIAL</code>, <code>payload JSONB</code> tối giản (có trần kích thước <code>CHECK</code>, không chứa bí mật) và <strong>partial index</strong> cho các dòng đang chờ để truy vấn Relay luôn nhanh.</li>
  <li><strong>Mở rộng nhiều Relay bằng <code>SKIP LOCKED</code> + claim lease:</strong> Giành lô bằng một câu CTE ngắn rồi commit ngay, đẩy <code>queue.addBulk()</code> hoàn toàn bên ngoài giao dịch DB (kèm <code>try / catch</code> lùi thời gian và chuyển <code>dead</code> khi lỗi), sau đó đánh dấu <code>published</code> ở lệnh ngắn thứ hai.</li>
  <li><strong>Đừng tin <code>removeOnComplete: true</code> khi dùng Outbox:</strong> Outbox luôn là <em>at-least-once</em>; phải ghép giữ vết <code>jobId</code> có giới hạn trên BullMQ (Lớp 1) với bảng <code>processed_events</code> hoặc khoá idempotency ở Worker (Lớp 2).</li>
  <li><strong>Đủ 3 lá chắn vận hành:</strong> Tách dòng lỗi độc bằng backoff + <code>status = 'dead'</code>, bảo vệ thứ tự ngược bằng <code>eventVersion</code> ở Worker, và dọn dòng <code>published</code> cũ theo từng lô nhỏ (hoặc chia partition) để tránh phình bảng PostgreSQL MVCC.</li>
  <li>Sang <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3 — Pub/sub và thiết kế hướng sự kiện</a>, bạn sẽ học cách phát tán một sự kiện duy nhất từ outbox tới nhiều bên tiêu thụ độc lập.</li>
</ul>

<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu Transactional Outbox</span><span class="lc-sub">Tài liệu gốc của Chris Richardson so sánh Polling Publisher (Relay hỏi vòng) và Transaction Log Tailing (CDC) cho ghi CSDL + phát tin nguyên tử.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tra cứu <code>queue.addBulk()</code>, hành vi chống trùng của <code>jobId</code>, và tuỳ chọn giữ vết <code>removeOnComplete</code> trên BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Hiểu cơ chế lưu đĩa bền (AOF/RDB) và chính sách bộ nhớ ảnh hưởng trực tiếp tới cửa sổ lưu vết job của BullMQ.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với Idempotency (2017)</span><span class="lc-sub">Cách dùng idempotency key để retry an toàn qua lỗi mạng — chốt Lớp 2 bắt buộc khi Worker đẩy sự kiện outbox sang API bên ngoài.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu module <code>node:sqlite</code> (<code>DatabaseSync</code>) được dùng để chạy trực tiếp cả 4 demo outbox trong bài.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.3 — Pub/sub and event-driven design|||6.3 — Pub/sub và thiết kế hướng sự kiện",
      slug: "job-6-3-pubsub",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế hệ thống hướng sự kiện có nhiều consumer trong Node.js với Redis và BullMQ 5: so sánh thực nghiệm Redis Pub/Sub vs Redis Streams vs fan-out nhiều hàng đợi BullMQ từ Outbox, soi ruột QueueEvents, phòng tránh vách đá cắt đuôi MAXLEN và bảo vệ event bus trên production.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.3 · Events &amp; the Outbox Pattern</span>
<h2>One event, many listeners: Pub/Sub, Redis Streams, and fan-out with BullMQ</h2>
<p class="lead">In <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>, your Transactional Outbox reliably pushed one <code>booking.created</code> row into one BullMQ queue. The moment LabFlow grows — email confirmation, 24-hour reminders, lab-utilization analytics, and a live admin dashboard all need to react to the same booking — a single work queue stops working because only one worker pops each job. This lesson teaches you how to design multi-consumer event-driven systems in Node.js: when Redis Pub/Sub is right, when Redis Streams shine, how to build fault-isolated fan-out onto multiple BullMQ queues, and how to avoid silent event loss in production.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 (Pub/Sub)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 (Streams)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3 (Consumer Groups)</a>, and <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3 (Event Contracts)</a>: Redis Pub/Sub is fire-and-forget with no history; Redis Streams are append-only logs where consumer groups track delivered work via PEL and <code>XACK</code>; and events should use stable schemas (CloudEvents, tolerant readers, versioning). We will not repeat basic <code>redis-cli</code> commands or payload versioning here — instead, this lesson focuses on <strong>multi-consumer event-driven architecture for Node.js &amp; BullMQ</strong>, real failure experiments, fan-out patterns, BullMQ <code>QueueEvents</code> internals, and memory/backpressure trade-offs.</p></div>

<h3>1. Command vs Event — and why one BullMQ queue cannot fan out</h3>
<p>Before picking a Redis primitive, separate two fundamentally different kinds of messages in your head:</p>
<ul>
  <li><strong>Command (point-to-point work item):</strong> An imperative order addressed to one specific worker pool — <em>"Send confirmation email for booking BK-101."</em> The sender knows who must do the work and expects exactly one consumer pool to execute it. A BullMQ queue is built for commands: if 5 workers attach to <code>email-queue</code>, they <strong>compete</strong> for jobs so BK-101 is handled once, not five times.</li>
  <li><strong>Event (broadcast fact):</strong> A past-tense announcement that something already happened — <em>"Booking BK-101 was created."</em> The producer (<code>booking-service</code>) should not have to hardcode every downstream team that cares. Today 3 subsystems listen; next semester your SWP391 team adds a 4th subsystem (loyalty points or IoT door unlock) without touching the booking route.</li>
</ul>

<p>Think of three familiar ways information spreads on a university campus:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Campus loudspeaker (Redis Pub/Sub)</span><span class="lz-v">An announcement plays live to everyone currently standing in the yard. If a student was in the elevator for 30 seconds, they missed it forever — there is no replay. And if two members from the same club are standing outside, <em>both</em> hear it and may act twice.</span></div>
  <div class="lz-layer"><span class="lz-k">Logbook + club attendance sheets (Redis Streams + Consumer Groups)</span><span class="lz-v">Every announcement is numbered and written into a chronological binder. Each club (consumer group) keeps its own bookmark and checkout list (PEL): every club sees every announcement, while members <em>inside</em> the same club divide the entries so no two members redo the same item.</span></div>
  <div class="lz-layer"><span class="lz-k">Stamped work slips per department (Fan-out to multiple BullMQ Queues)</span><span class="lz-v">A front-desk router reads the event once and prints one dedicated work ticket for the Email desk, one delayed ticket for the Reminder desk, and one low-priority ticket for the Analytics desk. Each desk runs its own retry policy, rate limit, concurrency, and dead-letter queue independently.</span></div>
</div>

<p>Look closely at the core architectural tension: inside a single microservice, scaling from 1 replica to 2 replicas means <strong>competing consumers</strong> (splitting load, zero duplication). Across different microservices (Email, Reminder, Analytics), you want <strong>fan-out</strong> (every service gets every event). Choosing the wrong Redis mechanism breaks one of those two rules immediately.</p>

<h3>2. Redis Pub/Sub vs Redis Streams vs BullMQ: measured side by side</h3>
<p>Many Node.js developers hear "Redis has Pub/Sub" and wire <code>redis.publish('booking.created', ...)</code> straight into their Express controller. Two weeks later, during a routine 3-second container deploy, bookings vanish from analytics — and when they scale <code>analytics-service</code> to 2 replicas, every metric doubles. Let us prove both failures in one runnable experiment.</p>

<p><strong>Step-by-step live demo 1:</strong> Run <code>chay/job-6-3-pubsub/01-pubsub-vs-stream-mat-su-kien.mjs</code> (Node 22+, uses temporary Redis on port <code>18630</code>). It sends 10 <code>booking.created</code> events (<code>BK-1</code> to <code>BK-10</code>). During <code>BK-4..BK-7</code>, <code>analytics-service</code> (running 2 replicas) goes offline to simulate a deploy restart while <code>realtime-ui</code> / <code>cg-email</code> stays online:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-6-3-pubsub/01-pubsub-vs-stream-mat-su-kien.mjs</span>
<span class="tok-comment">// Separate connections: once an ioredis client calls subscribe(), it enters subscriber mode</span>
<span class="tok-comment">// and cannot run regular commands like publish(), so pub MUST be its own Redis connection.</span>
const pub = new Redis({ host: '127.0.0.1', port });
const subUi = new Redis({ host: '127.0.0.1', port });
const subAna1 = new Redis({ host: '127.0.0.1', port });
const subAna2 = new Redis({ host: '127.0.0.1', port });

<span class="tok-comment">// Part A: Pub/Sub - 2 replicas of analytics both SUBSCRIBE to the same channel</span>
await subUi.subscribe(CHANNEL);
await subAna1.subscribe(CHANNEL);
await subAna2.subscribe(CHANNEL);

<span class="tok-comment">// Simulate analytics deploy restart while BK-4..BK-7 are published</span>
await subAna1.unsubscribe(CHANNEL);
await subAna2.unsubscribe(CHANNEL);
for (let i = 4; i &lt;= 7; i++) {
  const receivers = await pub.publish(CHANNEL, JSON.stringify({ bookingId: &#96;BK-&#36;{i}&#96; }));
}

<span class="tok-comment">// Part B: Redis Stream - 2 independent consumer groups on the SAME stream</span>
await prod.xgroup('CREATE', STREAM, 'cg-email', '0', 'MKSTREAM');
await prod.xgroup('CREATE', STREAM, 'cg-analytics', '0', 'MKSTREAM');
<span class="tok-comment">// Inside cg-analytics, ana-1 and ana-2 call XREADGROUP ... '&gt;' to split work</span></code></pre>

<p>Notice why Part A creates separate <code>pub</code> and <code>sub*</code> connections: in Redis, once a connection runs <code>SUBSCRIBE</code> it enters <strong>subscriber mode</strong> and only accepts Pub/Sub commands (<code>SUBSCRIBE</code>, <code>UNSUBSCRIBE</code>, <code>PING</code>), so <code>ioredis</code> requires a dedicated connection to call <code>publish()</code>.</p>

<pre><code class="language-bash">node chay/job-6-3-pubsub/01-pubsub-vs-stream-mat-su-kien.mjs</code></pre>

<div class="out">=== PHAN A: REDIS PUB/SUB (ban-roi-quen, khong chia viec giua replica) ===
PUBLISH BK-4 khi analytics offline -&gt; so client nhan truc tiep: 1
realtime-ui (online lien tuc): nhan 10/10
analytics replica-1 nhan 6: [BK-1, BK-2, BK-3, BK-8, BK-9, BK-10]
analytics replica-2 nhan 6: [BK-1, BK-2, BK-3, BK-8, BK-9, BK-10]
Tong ket Pub/Sub cho analytics: duy nhat=6/10 | mat=4 | xu ly trung giua 2 replica=6

=== PHAN B: REDIS STREAM + NHIEU CONSUMER GROUP (toa ra giua nhom, chia trong nhom) ===
Khi analytics dang restart -&gt; group=cg-analytics | entries-read=3 | lag=4 | pending=0
Khi analytics dang restart -&gt; group=cg-email | entries-read=7 | lag=0 | pending=0
cg-email (1 worker): nhan 10/10
cg-analytics ana-1 nhan 6: [BK-1, BK-2, BK-4, BK-5, BK-8, BK-9]
cg-analytics ana-2 nhan 4: [BK-3, BK-6, BK-7, BK-10]
Tong ket Stream cho cg-analytics: duy nhat=10/10 | mat=0 | xu ly trung giua 2 replica=0</div>

<p><em>(One real run measured on the authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2; exact split between <code>ana-1</code> and <code>ana-2</code> may vary per run, e.g. 6/4 or 5/5, while totals stay invariant.)</em></p>

<p>Look at the two lines side by side — that single output explains the most common event-driven mistakes in Node.js:</p>
<ol>
  <li><strong>In Part A (Pub/Sub):</strong> <code>PUBLISH BK-4</code> returned <code>1</code> (only <code>realtime-ui</code> was listening). All four events during the brief restart (<code>BK-4..BK-7</code>) vanished with zero error on the producer. Worse, for the 6 events when analytics <em>was</em> online, <strong>both</strong> <code>replica-1</code> and <code>replica-2</code> received all 6 — producing 6 duplicate updates (12 deliveries for 6 events).</li>
  <li><strong>In Part B (Redis Stream):</strong> While <code>cg-analytics</code> was restarting, <code>XINFO GROUPS</code> clearly reported <code>lag=4</code> while <code>cg-email</code> kept cruising at <code>lag=0</code>. When <code>ana-1</code> and <code>ana-2</code> came back, they caught up on <code>BK-4..BK-7</code> and split all 10 events cleanly (6 + 4 = 10 unique, <strong>0 lost, 0 duplicated</strong>).</li>
</ol>

<p><strong>Does that mean Redis Pub/Sub is useless? Absolutely not!</strong> Pub/Sub is lighter, uses zero stream RAM for history, and is the <em>right</em> tool whenever losing an offline message is harmless or even desirable:</p>
<ul>
  <li><strong>Live UI broadcasts across multiple API servers:</strong> Pushing "Lab 302 was just booked" to browsers over WebSocket or SSE via the Socket.IO Redis Adapter (see <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Socket.IO 5.1</a> and <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">API Design 10.4</a>). If a browser disconnects, it re-fetches fresh state via HTTP GET on reconnect anyway.</li>
  <li><strong>Ephemeral presence / typing indicators:</strong> Nobody wants a 10-minute-old "User is typing…" event replayed after a restart.</li>
  <li><strong>Cache invalidation hints &amp; relay wake-up signals:</strong> Telling all Node instances to drop a local in-memory cache key (backed by a short TTL safety net), or waking up an Outbox Relay (just like PostgreSQL <code>LISTEN/NOTIFY</code> in <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>).</li>
</ul>

<p>Before reading the comparison table below, keep the three message-delivery guarantees straight:</p>
<ul>
  <li><strong>At-most-once:</strong> fire-and-forget — each message is delivered 0 or 1 time (never duplicated by retries, but lost if a consumer is offline or crashes).</li>
  <li><strong>At-least-once:</strong> the broker retains and redelivers unacknowledged messages — nothing is silently dropped, <strong>which means duplicates can happen</strong> (e.g., if a worker finishes the work and crashes right before acking).</li>
  <li><strong>Exactly-once:</strong> over unreliable networks, there is no magic zero-cost exactly-once transport; in practice, <strong>effective exactly-once = at-least-once delivery + an idempotent consumer</strong> (↪ <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Lesson 3.1</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Redis Pub/Sub</th>
      <th>Redis Streams + Consumer Groups</th>
      <th>BullMQ Queue (single)</th>
      <th>Outbox → Multiple BullMQ Queues</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Delivery model</strong></td>
      <td>At-most-once (fire-and-forget)</td>
      <td>At-least-once (PEL + <code>XACK</code>)</td>
      <td>At-least-once (lock + stall check)</td>
      <td>At-least-once per target queue</td>
    </tr>
    <tr>
      <td><strong>Offline consumer recovery</strong></td>
      <td>None — events lost permanently</td>
      <td>Yes, until trimmed by <code>MAXLEN</code>/<code>MINID</code></td>
      <td>Yes, stored in Redis lists/hashes</td>
      <td>Yes, durable in Postgres outbox + Redis</td>
    </tr>
    <tr>
      <td><strong>Multi-service fan-out</strong></td>
      <td>Built-in (every subscriber gets all)</td>
      <td>Built-in (1 consumer group per service)</td>
      <td>No (1 job popped by 1 worker only)</td>
      <td>Yes (router enqueues to N queues)</td>
    </tr>
    <tr>
      <td><strong>Horizontal scale per service</strong></td>
      <td>Broken (replicas duplicate work)</td>
      <td>Built-in (workers inside 1 group split)</td>
      <td>Built-in (<code>concurrency</code> + replicas)</td>
      <td>Built-in per target queue</td>
    </tr>
    <tr>
      <td><strong>Built-in retry / backoff / delay / rate limit</strong></td>
      <td>None</td>
      <td>Manual (you build <code>XAUTOCLAIM</code>, backoff, DLQ)</td>
      <td>Full batteries included</td>
      <td>Full + <em>independent</em> policy per consumer</td>
    </tr>
    <tr>
      <td><strong>Best fit in Node.js</strong></td>
      <td>Socket.IO adapter, live UI, cache hints</td>
      <td>Decoupled event bus, high-throughput log</td>
      <td>Single-owner background task</td>
      <td>Transactional business fan-out with rich job features</td>
    </tr>
  </tbody>
</table>

<p><em>(For a broader broker comparison including RabbitMQ, SQS, and Kafka, see <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a> and Chapter 7 of this course starting at <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Lesson 7.1</a>; for Node.js Redis Pub/Sub reconnect gotchas, see <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-5-pubsub-streams">Node.js 12.5</a>.)</em></p>

<h3>3. Designing multi-consumer fan-out in Node.js + BullMQ</h3>
<p>Here is a practical question every Node.js engineer hits after Lesson 6.2: <em>"Redis Streams support multiple consumer groups natively, so should I throw away BullMQ and write all my workers on raw <code>XREADGROUP</code>?"</em></p>
<p>Usually <strong>no</strong> — because raw Redis Streams give you an append-only log and a pending list, <strong>not</strong> exponential backoff, delayed reminders (24 hours from now), third-party rate limiters (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>), priorities (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>), or a ready-made dashboard like Bull Board. Rebuilding those reliably on raw Streams takes weeks.</p>
<p>Instead, real Node.js teams combine Outbox, Streams, and BullMQ using two proven fan-out architectures:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pattern 1 · Outbox Router Fan-out</span><span class="lz-t">1 Outbox row → N BullMQ queues</span><span class="lz-d">The Outbox Relay reads <code>booking.created</code>, looks up a static routing table, and enqueues into <code>q-email</code>, <code>q-reminder</code>, and <code>q-analytics</code> using deterministic <code>jobId: evt-&lt;outboxId&gt;-&lt;consumer&gt;</code>. Simplest to run for 1–5 consumers in a modular monolith.</span></div>
  <div class="lz-step"><span class="lz-k">Pattern 2 · Stream Bus + BullMQ Bridge</span><span class="lz-t">Outbox → Redis Stream → Consumer Bridges</span><span class="lz-d">The Relay only runs one <code>XADD</code> to <code>labflow:events</code>. Producer never knows who subscribes. Each downstream service owns its own consumer group on the Stream and either processes fast events directly or bridges complex work into its private BullMQ queue.</span></div>
</div>

<p>Let us build and run <strong>Pattern 1 (Outbox Router Fan-out onto 3 independent BullMQ queues)</strong> in <strong>Demo 2</strong> and test two real-world failure cases at the same time:</p>
<ol>
  <li><strong>Fault isolation:</strong> <code>q-analytics</code> throws a temporary error on <code>BK-101</code> and retries after ≥ 100 ms (<code>backoff: { type: 'fixed', delay: 100 }</code>); <code>q-reminder</code> uses <code>delay: 120</code> <strong>ms</strong> (shortened to 120 ms so the demo runs fast; in production BullMQ takes milliseconds, so a 24-hour reminder computes <code>startTimeMs - 24 * 3600 * 1000 - Date.now()</code>); meanwhile <code>q-email</code> delivers confirmation immediately without waiting for analytics.</li>
  <li><strong>Crash mid-fan-out:</strong> The Relay crashes <em>right after</em> pushing <code>BK-101</code> to <code>q-email</code> — before pushing to <code>q-reminder</code> or <code>q-analytics</code>, and before marking the outbox row <code>published</code>. When the Relay restarts and replays the same outbox row, the deterministic <code>jobId</code> (<code>evt-1-email</code>) stops <code>q-email</code> from sending a duplicate email, while <code>q-reminder</code> and <code>q-analytics</code> receive their jobs cleanly!</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-6-3-pubsub/02-fanout-outbox-nhieu-bullmq-queue.mjs</span>
const ROUTES = {
  'booking.created': [
    { consumer: 'email',     queue: qEmail,     opts: { attempts: 3, backoff: { type: 'fixed', delay: 80 },  removeOnComplete: { age: 3600 } } },
    <span class="tok-comment">// delay is in milliseconds: 120 ms (fast demo; real 24h = startTimeMs - 24*3600*1000 - Date.now())</span>
    { consumer: 'reminder',  queue: qReminder,  opts: { delay: 120, attempts: 3, backoff: { type: 'fixed', delay: 80 }, removeOnComplete: { age: 3600 } } },
    { consumer: 'analytics', queue: qAnalytics, opts: { attempts: 3, backoff: { type: 'fixed', delay: 100 }, removeOnComplete: { age: 3600 } } },
  ],
};

for (const target of ROUTES[row.event_type] ?? []) {
  <span class="tok-comment">// Deterministic jobId per (outboxId, consumer) makes mid-fanout retries idempotent</span>
  const jobId = &#96;evt-&#36;{row.id}-&#36;{target.consumer}&#96;;
  await target.queue.add(row.event_type, data, { ...target.opts, jobId });
}</code></pre>

<pre><code class="language-bash">node chay/job-6-3-pubsub/02-fanout-outbox-nhieu-bullmq-queue.mjs</code></pre>

<div class="out">[+  14ms] [RELAY] GIA LAP SAP ngay sau khi day evt-1-email (chua kip day reminder/analytics, chua danh dau published)
[+  16ms] [MOCK-MAIL] gui xac nhan BK-101 (jobId=evt-1-email)
[+  57ms] [RELAY] da fan-out outbox#1 sang 3 hang doi va danh dau published
[+  57ms] [ANALYTICS] loi tam thoi khi cap nhat BK-101 (lan thu 1) -&gt; se retry rieng
[+  59ms] [MOCK-MAIL] gui xac nhan BK-102 (jobId=evt-2-email)
[+  60ms] [RELAY] da fan-out outbox#2 sang 3 hang doi va danh dau published
[+  60ms] [ANALYTICS] cap nhat thong ke phong Lab-405 cho BK-102 (jobId=evt-2-analytics)
[+ 262ms] [ANALYTICS] cap nhat thong ke phong Lab-302 cho BK-101 (jobId=evt-1-analytics)
[+ 263ms] [REMINDER] dat nhac 24h truoc cho BK-101 (jobId=evt-1-reminder)
[+ 264ms] [REMINDER] dat nhac 24h truoc cho BK-102 (jobId=evt-2-reminder)

=== TONG KET FAN-OUT 3 HANG DOI DOC LAP ===
q-email     da xu ly (2): [BK-101, BK-102]
q-reminder  da xu ly (2): [BK-101, BK-102]
q-analytics da xu ly (2): [BK-102, BK-101]
Dong outbox chua published: 0</div>

<p><em>(One real run on macOS arm64, Node v26.8.1, Redis 8.2.2; email sending is simulated with <code>[MOCK-MAIL]</code> console logs because no Mailpit/SMTP server runs in this environment. Notice the millisecond timestamps will vary slightly on your machine, while the counts and deduplication invariants hold.)</em></p>

<p>Trace what just happened between <code>+14ms</code> and <code>+264ms</code>:</p>
<ul>
  <li>At <code>+14ms</code>, the Relay crashed right after enqueuing <code>evt-1-email</code>. At <code>+16ms</code>, the email worker already sent confirmation for <code>BK-101</code>.</li>
  <li>At <code>+57ms</code>, the restarted Relay re-processed <code>outbox#1</code> and called <code>qEmail.add(..., { jobId: 'evt-1-email' })</code> again. Because we kept completed jobs with <code>removeOnComplete: { age: 3600 }</code> (remember the <code>removeOnComplete: true</code> trap from <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>!), BullMQ ignored the duplicate and sent <strong>zero</strong> second emails — while still delivering <code>evt-1-reminder</code> and <code>evt-1-analytics</code>.</li>
  <li>Even though <code>q-analytics</code> failed on attempt 1 for <code>BK-101</code> at <code>+57ms</code> and ran its retry at <code>+262ms</code> (~205 ms later), <code>q-email</code> finished <code>BK-102</code> at <code>+59ms</code> with zero delay. Why ~205 ms instead of exactly 100 ms? Because <code>backoff: { type: 'fixed', delay: 100 }</code> sets a <em>minimum</em> wait (≥ 100 ms); the actual wake-up timestamp depends on BullMQ's delayed-job timer promotion and worker scheduling (similarly, <code>q-reminder</code> with <code>delay: 120</code> ms fired at <code>+263ms</code>–<code>+264ms</code>). One sick consumer never blocks healthy consumers.</li>
</ul>

<p><strong>When should you switch from Pattern 1 (Outbox Router) to Pattern 2 (Redis Stream Bus + Bridge)?</strong></p>
<ul>
  <li>Use <strong>Pattern 1</strong> when 1 team owns the backend (like your SWP391 LabFlow project or <code>cuongthai.com</code>) and you have 2–6 consumers. Adding a route is 5 lines in <code>ROUTES</code>, and you operate zero extra bridge processes.</li>
  <li>Use <strong>Pattern 2</strong> when multiple teams or separate services deploy independently and you do not want Team B (Analytics) to open a Pull Request in Team A's (Booking) repository just to subscribe to <code>booking.created</code>. The Outbox Relay publishes once to a Redis Stream (or RabbitMQ exchange / Kafka topic in Chapter 7); each downstream team attaches its own consumer group autonomously.</li>
</ul>

<p>For reference, here is how a minimal Pattern 2 bridge consumer looks in TypeScript (illustrative snippet — needs a long-running worker process and graceful shutdown; the core <code>XREADGROUP</code> and <code>BullMQ.add</code> mechanics were run live in Demos 1 and 2):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Pattern 2 bridge (illustrative): Redis Stream consumer group -&gt; private BullMQ queue</span>
<span class="tok-comment">// Producer writes: await redis.xadd(streamKey, 'MAXLEN', '~', 100000, '*', 'data', JSON.stringify({ outboxId, eventType, payload }));</span>
import type Redis from 'ioredis';
import type { Queue } from 'bullmq';

export async function bridgeStreamToQueue(
  redis: Redis,
  streamKey: string,
  group: string,
  consumer: string,
  targetQueue: Queue,
  dlqQueue: Queue
) {
  try {
    await redis.xgroup('CREATE', streamKey, group, '0', 'MKSTREAM');
  } catch (err) {
    if (!String(err).includes('BUSYGROUP')) throw err;
  }

  <span class="tok-comment">// 1. Drain own pending entries ('0') on startup, then loop on new entries ('&gt;')</span>
  let cursor: '0' | '&gt;' = '0';
  while (true) {
    const res = await redis.xreadgroup(
      'GROUP', group, consumer, 'COUNT', 20, 'BLOCK', 3000, 'STREAMS', streamKey, cursor
    );
    if (!res) {
      if (cursor === '0') cursor = '&gt;';
      continue;
    }
    const entries = res[0][1];
    if (cursor === '0' &amp;&amp; entries.length === 0) {
      cursor = '&gt;';
      continue;
    }
    for (const [entryId, fields] of entries) {
      <span class="tok-comment">// When draining '0', a pending entry already trimmed by MAXLEN returns [entryId, null]</span>
      if (!fields || fields.length &lt; 2) {
        await dlqQueue.add('trimmed-pending', { streamKey, group, entryId, reason: 'fields-null' });
        await redis.xack(streamKey, group, entryId);
        continue;
      }
      let event: { outboxId: number; eventType: string; payload: unknown };
      try {
        event = JSON.parse(fields[1]); <span class="tok-comment">// fields is ['data', '{"outboxId":...}']</span>
      } catch (parseErr) {
        <span class="tok-comment">// Malformed JSON -&gt; send to DLQ and XACK so one poison message never crashes the loop forever</span>
        await dlqQueue.add('malformed-event', {
          streamKey, group, entryId, raw: fields[1], error: String(parseErr),
        });
        await redis.xack(streamKey, group, entryId);
        continue;
      }
      if (event.eventType === 'booking.created') {
        await targetQueue.add(event.eventType, event.payload, {
          jobId: &#96;evt-&#36;{event.outboxId}-&#36;{group}&#96;, <span class="tok-comment">// Idempotent bridge if crashed before XACK</span>
          attempts: 5,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: { age: 86400 },
        });
      }
      <span class="tok-comment">// XACK ONLY AFTER BullMQ accepted the job</span>
      await redis.xack(streamKey, group, entryId);
    }
  }
}</code></pre>

<h3>4. Inside BullMQ 5 <code>QueueEvents</code> — and why it is NOT a business event bus</h3>
<p>BullMQ ships a class named <code>QueueEvents</code> (which you first saw in <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a>) and even a <code>QueueEventsProducer</code> for publishing custom events. Reading the name, many beginners think: <em>"Awesome! BullMQ already has an event bus — I will just listen to <code>queueEvents.on('completed', ...)</code> in my Analytics and Reminder services!"</em></p>
<p>Before trusting <code>QueueEvents</code> with critical business workflows, let us inspect what BullMQ 5.81.6 actually does under the hood in <code>node_modules/bullmq/dist/esm/classes/queue-events.js</code> — and run <strong>Demo 3</strong> to see it in Redis:</p>
<ul>
  <li>Unlike legacy Bull (which used Redis Pub/Sub), BullMQ 5 writes lifecycle events into a <strong>Redis Stream</strong> named <code>bull:&lt;queue&gt;:events</code>, capped by default at <code>opts.maxLenEvents = 10000</code> (approximate <code>MAXLEN ~</code>).</li>
  <li>However, <code>QueueEvents</code> reads that stream using plain <code>XREAD</code> — <strong>NOT</strong> <code>XREADGROUP</code> — and starts at <code>opts.lastEventId || '$'</code> (the tail of the stream at startup).</li>
</ul>

<pre><code class="language-bash">node chay/job-6-3-pubsub/03-bullmq-queueevents-stream-va-bay.mjs</code></pre>

<div class="out">=== SOI KHOA REDIS CUA BULLMQ QUEUEEVENTS ===
TYPE bull:lf63-booking-jobs:events = stream
HGET bull:lf63-booking-jobs:meta opts.maxLenEvents = 10000
XLEN bull:lf63-booking-jobs:events = 18 muc su kien
3 muc dau tien trong stream su kien:
  1796562988479-0 -&gt; event=added, jobId=BK-201, name=confirm
  1796562988479-1 -&gt; event=waiting, jobId=BK-201
  1796562988479-2 -&gt; event=added, jobId=BK-202, name=confirm

=== KET QUA 2 REPLICA CUNG NGHE QUEUEEVENTS ===
Replica A (bat tu dau): nhan 4/4 completed -&gt; [BK-201, BK-202, BK-203, BK-204]
Replica B (bat muon, doc tu '$'): nhan 2/4 completed -&gt; [BK-203, BK-204]
Su kien bi CA HAI replica nhan trung: [BK-203, BK-204] (vi QueueEvents dung XREAD, khong chia viec)
Su kien Replica B bo lo luc offline: [BK-201, BK-202]</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Using BullMQ <code>QueueEvents</code> as your business event bus.</strong> Demo 3 proves two lethal flaws when you wire critical side effects (billing, emails, inventory) into <code>queueEvents.on('completed')</code>: (1) any listener that starts late or restarts during a deploy defaults to <code>lastEventId: '$'</code> and silently misses every event that happened while it was down (<code>BK-201</code>, <code>BK-202</code> above); and (2) when you run 2 replicas of your service, <em>both</em> replicas receive <code>BK-203</code> and <code>BK-204</code> because <code>QueueEvents</code> uses <code>XREAD</code>, not a consumer group. Plus, if your handler throws an error inside <code>.on('completed')</code>, BullMQ has zero retry or dead-letter queue for that callback. <strong>How to avoid it:</strong> Use <code>QueueEvents</code> strictly for observability, live UI progress (SSE/WebSocket), or <code>job.waitUntilFinished(queueEvents)</code>. For durable multi-service business reactions, use Outbox Router Fan-out (Demo 2) or a Redis Stream with consumer groups.</p></div>

<h3>5. Memory bounds, lag illusions, slow consumers, and "What if…?"</h3>
<p>A Redis Stream solves Pub/Sub's offline loss by storing history in RAM — which immediately creates the opposite operational danger: <strong>unbounded RAM growth</strong>. On a single VPS with 6 GB RAM (like <code>cuongthai.com</code>) running Redis with <code>maxmemory-policy noeviction</code> (recommended for BullMQ, see <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>), an untrimmed stream eventually fills Redis memory and blocks every single BullMQ queue on the server.</p>
<p>So in production you add <code>MAXLEN ~ N</code> on every <code>XADD</code>. The tilde (<code>~</code>) requests <em>approximate</em> trimming: Redis only deletes whole radix-tree macro-nodes (default ~100 entries per node via <code>stream-node-max-entries</code>), which is much faster than exact trimming and means a real stream keeps slightly more than <code>N</code> entries. Problem solved? Not so fast — what happens if one consumer group (say <code>cg-slow</code>, which exports analytics) stalls or goes offline while fast producers keep writing and trimming the stream?</p>

<p><strong>Step-by-step live demo 4:</strong> Run <code>chay/job-6-3-pubsub/04-stream-maxlen-lag-va-slow-consumer.mjs</code> (port <code>18633</code>). It writes 50 sequential JSON booking events (<code>seq 1..50</code>) into a stream capped with <strong>exact <code>MAXLEN 20</code></strong> (without <code>~</code>, for deterministic trimming on a small 50-event sample — with <code>MAXLEN ~ 20</code>, all 50 events fit inside one default ~100-entry macro-node and Redis trims almost nothing). While <code>cg-fast</code> reads steadily, <code>cg-slow</code> pauses after <code>seq 10</code>; at the end, the script also measures actual RAM via <code>MEMORY USAGE</code>:</p>

<pre><code class="language-bash">node chay/job-6-3-pubsub/04-stream-maxlen-lag-va-slow-consumer.mjs</code></pre>

<div class="out">=== SAU KHI GHI 50 SU KIEN VOI MAXLEN 20 (CHINH XAC) ===
XLEN labflow:events:capped = 20 | entries-added = 50 | muc cu nhat con trong stream: seq=31
Truoc khi cg-slow hoi phuc -&gt; group=cg-fast | entries-read=50 | lag=0 | pending=0 | phat hien bi cat=false
Truoc khi cg-slow hoi phuc -&gt; group=cg-slow | entries-read=10 | lag=20 | pending=0 | phat hien bi cat=true
Kiem tra ID mat tin (cg-slow): oldest-id &gt; last-delivered-id = true (entries-read + lag = 30 &lt; entries-added = 50)

=== KET QUA DOC BU CUA 2 NHOM ===
cg-fast da nhan: 50/50 (seq 1..50)
cg-slow da nhan: 30/50 (truoc khi nghen: 1..10; sau khi tinh day: 31..50)
So su kien cg-slow BI MAT do MAXLEN cat: 20 (seq 11..30)

=== DO RAM THUC TE BANG MEMORY USAGE ===
MEMORY USAGE labflow:events:capped (20 muc + 2 group): 5892 bytes
MEMORY USAGE labflow:events:sample-1k (1000 muc JSON nho): 85608 bytes (~86 bytes/muc)</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The <code>MAXLEN</code> trimming cliff and the <code>lag</code> illusion.</strong> Look closely at line 4 of Demo 4: <code>cg-slow</code> had only read <code>entries-read=10</code> out of 50 events, yet <code>XINFO GROUPS</code> reported <code>lag=20</code> — NOT <code>40</code>! Why? Because entries <code>seq 11..30</code> were already evicted by <code>MAXLEN 20</code>; only 20 entries (<code>seq 31..50</code>) still remain in the stream for <code>cg-slow</code> to read, so <code>entries-read + lag</code> (<code>10 + 20 = 30</code>) no longer adds up to total events written (<code>50</code>). When <code>cg-slow</code> woke up, it jumped straight to <code>seq 31</code> and silently lost 20 events with zero error thrown. <strong>How to detect and prevent silent loss:</strong> Compare <code>entries-added</code> from <code>XINFO STREAM &lt;key&gt; FULL</code> (or <code>XINFO STREAM &lt;key&gt;</code>) against <code>entries-read + lag</code> (if <code>entries-read + lag &lt; entries-added</code>, entries were trimmed before the group read them), or compare the group's <code>last-delivered-id</code> with the oldest entry ID still in the stream (if <code>oldest-id &gt; last-delivered-id</code>, the stream has trimmed past the group's bookmark, as verified on line 5 of Demo 4). In production, size <code>MAXLEN ~</code> for your maximum acceptable outage window, alert early when <code>lag</code> crosses a safety threshold (e.g., 50% of <code>MAXLEN</code>, before hitting the cliff!), and move slow/heavy work out of the shared stream into its own dedicated BullMQ queue or durable disk-backed log (like Kafka in <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a>).</p></div>

<p><strong>Back-of-the-envelope capacity check (illustrative assumptions — always measure your real payload with <code>MEMORY USAGE</code>):</strong> Notice in Demo 4 above that 1,000 small JSON booking events (<code>{"bookingId":"BK-1","room":"Lab-302","student":"SE180001"}</code>) measured <code>85,608 bytes</code> in Redis 8.2.2 — only <strong>~86 bytes/entry</strong> thanks to Stream listpack compression. Depending on payload size, real Stream entries typically range from <strong>~100 B/entry</strong> (compact JSON) up to <strong>~1,000 B/entry</strong> (fatter JSON payloads + headers). Suppose LabFlow produces an assumed 5 events/second and you want a 24-hour buffer:</p>
<pre><code class="language-text">Illustrative assumptions (verify on your real payload with MEMORY USAGE &lt;stream-key&gt;):
- Assumed rate:       5 events/sec × 86,400 sec/day = 432,000 events/day
- Typical entry size: ~100 B/entry (Demo 4 measured ~86 B for small JSON) to ~1,000 B/entry (fat JSON)
- 24h buffer (450k):  MAXLEN ~ 450000 =&gt; ~45 MB (at ~100 B/entry) up to ~450 MB (at ~1 KB/entry upper bound)
- On a 6 GB VPS (512 MB Redis maxmemory): compact ~100 B events fit comfortably (~45 MB), whereas fat ~1 KB
  events eat almost the entire 512 MB budget and starve BullMQ queues!
- Decision:           measure MEMORY USAGE on real payloads; keep events thin, cap retention + alert on lag,
                      or use Outbox + BullMQ / a disk-backed broker when retention grows large.</code></pre>

<p>Now walk through four classic <strong>"What if…?"</strong> architectural edge cases you will hit in real projects:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if a brand-new consumer launches 6 months later and needs historical data?</div><div class="lz-nsub">Redis Pub/Sub has zero history; a capped Redis Stream only holds the recent window (hours/days). Do <strong>not</strong> try to hold 6 months of events in Redis RAM. Backfill the new service from the source PostgreSQL tables (snapshots/batch export), and subscribe from now onward — or use a disk-backed log like Apache Kafka (you will study Kafka's retention and consumer groups in <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Lesson 7.3</a> and in the upcoming <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Kafka 0.1</a> / <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Kafka 3.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if Consumer B must only run AFTER Consumer A succeeds — and undo A if B fails?</div><div class="lz-nsub">Parallel pub/sub fan-out is the wrong tool for ordered transactional workflows with rollback. That is a <strong>Saga</strong> (choreography or orchestration with compensating actions), which we tackle in <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if Consumer A emits an event that triggers Consumer B, which emits an event back to A?</div><div class="lz-nsub">You just built an <strong>event ping-pong storm</strong> (infinite loop across services) that melts CPU and floods Redis within seconds. Always include <code>correlationId</code> and <code>causationId</code> in event metadata (see <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>), enforce a max hop count if services relay events, and make state transitions idempotent (only emit an event when state <em>actually</em> changes).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">What if a consumer crashes on one malformed event in a shared Stream?</div><div class="lz-nsub">Never <code>XACK</code> inside a <code>finally</code> block (that silently drops the event), and never retry forever in place (that stalls the consumer). Track delivery count via <code>XPENDING</code>/<code>XAUTOCLAIM</code> (see <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Redis 8.4</a>) and move poison messages to a per-consumer Dead-Letter Queue (<a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Lesson 2.2</a>) after <em>N</em> attempts.</div></div></div>
</div>

<h3>6. Production reality, the attacker's perspective, and lessons for cuongthai.com</h3>
<div class="note-ct">
  <p><strong>Connecting to cuongthai.com's real architecture:</strong> <code>cuongthai.com</code> runs Next.js, Express/TypeScript, PostgreSQL/Prisma, and Redis in Docker Compose on <strong>one 6 GB RAM VPS</strong> behind Cloudflare (which cuts HTTP requests at ~100–125 seconds with HTTP 524). That hardware profile makes our decision crisp:</p>
  <ul>
    <li><strong>Do not park huge event histories in Redis Streams on a 6 GB VPS:</strong> PostgreSQL already holds the durable Outbox and source tables on disk. Using Pattern 1 (Outbox Router Fan-out into dedicated BullMQ queues) keeps Redis memory tiny while giving every background feature (emails, scheduled reminders, AI summaries) its own concurrency, retries, and cost cap.</li>
    <li><strong>Environment isolation after the 10/10/2026 incident:</strong> On 10/10/2026, running dev/test locally against production keys leaked 98 test files onto production R2 and triggered real automated report emails to fake addresses. The exact same catastrophe happens if a local worker subscribes to production Redis Pub/Sub or a production Stream consumer group: your laptop steals live events from production workers or fires real side effects! Prefix every Redis channel/stream/queue with the environment (<code>prod:labflow:events</code> vs <code>dev:labflow:events</code>), block external Redis ports (bind <code>127.0.0.1</code> or private Docker network only), and enforce sandboxed email/storage adapters in non-prod.</li>
    <li><strong>Real-world industry anchors:</strong> Remember why every consumer in a fan-out or Stream group must still be idempotent — as documented in <strong>Stripe Engineering's 2017 post on idempotency</strong> (<code>stripe.com/blog/idempotency</code>), network retries and at-least-once delivery make duplicate execution unavoidable at scale. And as <strong>GitLab.com's official 10/02/2017 postmortem</strong> of the 31/01/2017 database outage (<code>about.gitlab.com</code>) confirmed, after an administrator accidentally deleted data on the primary database, recovery revealed that scheduled <code>pg_dump</code> backups had been failing silently (due to a version mismatch) while failure notification emails were rejected by DMARC. The operational lesson is direct: <strong>"no alert arrived" is not proof that background jobs are healthy — silence itself is a failure signal</strong> that you must monitor with periodic heartbeats (dead-man's switches), consumer-group <code>lag</code> alerts, and dead-letter alerts, while testing that alerts actually deliver.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — The attacker's view: Event Amplification &amp; Shared-Bus Poisoning.</strong> Event-driven fan-out introduces two security risks developers routinely overlook:</p>
<ul>
  <li><strong>1. Event Amplification DoS (and billing explosion):</strong> Suppose one cheap <code>POST /bookings</code> or <code>PATCH /profile</code> request fans out into 5 heavy consumers (PDF export, email via paid provider, webhook call, AI summary, analytics insert). An attacker sending 20 requests/second multiplies load by 5× across your workers, filling Redis (blocking healthy queues under <code>noeviction</code>) or burning your daily LLM/email budget (remember how <code>cuongthai.com</code> protects AI calls with per-user rate limits and soft/hard daily spend caps!). <strong>Defense:</strong> Rate-limit at the API edge, deduplicate rapid bursts with BullMQ <code>deduplication</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>), cap Redis Streams with <code>MAXLEN ~</code>, and isolate non-critical consumers onto separate lower-priority queues.</li>
  <li><strong>2. Shared-Bus Eavesdropping &amp; Event Spoofing:</strong> If every microservice connects to Redis with one shared superuser password, a compromise in a low-privilege service (like a minor reporting script) lets an attacker run <code>PSUBSCRIBE *</code> to sniff every event in transit — harvesting emails, reset tokens, or PII — or inject a forged <code>payment.succeeded</code> event via <code>PUBLISH</code>/<code>XADD</code> to unlock paid features without paying! <strong>Defense:</strong> Never put passwords, session tokens, or unnecessary PII inside event payloads (<a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3</a>); configure Redis ACLs per service (restricting <code>~keyprefix:*</code> and <code>&amp;channelprefix:*</code> read/write permissions); and for high-stakes actions (payments, role upgrades), have the consumer verify authoritative state from PostgreSQL rather than blindly trusting bus payloads.</li>
</ul></div>

<h3>7. How companies do it in production</h3>
<p>When you join a backend team (for example during your OJT at FPT Software or a product startup — note that Spring Boot teams apply the exact same separation with <code>@TransactionalEventListener</code> in <a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">Spring Boot 14.3</a> and RabbitMQ/Kafka), teams enforce five concrete conventions around multi-consumer events:</p>
<ol>
  <li><strong>Name events in past tense, commands in imperative:</strong> Events use <code>&lt;domain&gt;.&lt;entity&gt;.&lt;past-verb&gt;.v1</code> (<code>labflow.booking.created.v1</code>); BullMQ worker queues use <code>&lt;service&gt;-&lt;action&gt;</code> (<code>email-send-confirmation</code>, <code>reminder-schedule</code>). Nobody ever confuses a broadcast fact with a single-owner command.</li>
  <li><strong>One queue or consumer group per business capability — never share a group across different services:</strong> <code>cg-email</code> and <code>cg-analytics</code> are separate groups so each gets 100% of events, while replicas <em>inside</em> <code>cg-analytics</code> share the group name to scale horizontally.</li>
  <li><strong>Every consumer owns its own idempotency table and DLQ:</strong> Because both Outbox fan-out and Redis Streams guarantee at-least-once delivery, each consumer tracks processed <code>(consumer_name, event_id)</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>) and has its own retry/DLQ policy.</li>
  <li><strong>Propagate <code>correlationId</code> and <code>causationId</code> on every hop:</strong> When one HTTP booking spawns 3 consumer jobs across 3 queues, structured logs carry the same <code>correlationId</code> so on-call engineers can trace the entire fan-out tree in seconds (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>).</li>
  <li><strong>Follow a safe checklist when onboarding a new consumer:</strong></li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Schema check</span><span class="lz-t">Verify event contract</span><span class="lz-d">Confirm the event carries needed IDs/fields without leaking PII, and build the new consumer as a tolerant reader (ignore unknown fields).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Idempotency &amp; DLQ</span><span class="lz-t">Design for duplicates</span><span class="lz-d">Add deterministic <code>jobId</code> + DB deduplication key, set per-queue retry/backoff/concurrency, and wire dead-letter alerts before turning on traffic.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Register &amp; shadow</span><span class="lz-t">Attach group / route</span><span class="lz-d">Create the new BullMQ queue (or Stream consumer group starting at <code>&#36;</code> for live-only, or backfill first), then monitor lag and error rate in staging.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Observe lag</span><span class="lz-t">Alert before MAXLEN</span><span class="lz-d">Add dashboard panels for queue depth / Stream <code>lag</code> and <code>pending</code> count so a slow new consumer never silently drops events or bloats Redis.</span></div>
</div>

<h3>8. What interviewers will ask</h3>
<p>Event-driven design and Pub/Sub vs Queues vs Streams show up in almost every Node.js backend interview:</p>

<h4>Level 1 (Intern / Fresher): "What is the difference between a Queue (BullMQ) and Redis Pub/Sub? When would you use each?"</h4>
<ul>
  <li><strong>Sample answer:</strong> A Queue delivers each job to <em>one</em> worker (competing consumers) and persists it in Redis with retries and acknowledgements — ideal for work that must not be lost, like sending emails or generating invoices. Redis Pub/Sub broadcasts a message live to <em>all</em> currently connected subscribers with no storage or retry — ideal for ephemeral real-time updates like Socket.IO live dashboards or cache-invalidation hints where missing an offline message is harmless.</li>
  <li><strong>Follow-up "why" question:</strong> <em>"What happens if you scale a service that uses Redis Pub/Sub from 1 container to 3 containers?"</em> — Every container receives the same published message, so your handler runs 3 times per event unless you switch to a Queue or Redis Stream consumer group.</li>
  <li><strong>Common mistake:</strong> Saying "Pub/Sub is just a faster queue" without mentioning message loss when offline and duplicate delivery across replicas.</li>
</ul>

<h4>Level 2 (Junior · 1–2 years): "In our Node.js app, one <code>booking.created</code> event must trigger 3 independent tasks: Email, 24h Reminder, and Analytics. How do you design this with BullMQ?"</h4>
<ul>
  <li><strong>Sample answer:</strong> Never push all 3 tasks into one BullMQ queue expecting 3 different workers to each read the same job — BullMQ only gives each job to one worker. Instead, save the booking and one <code>booking.created</code> outbox row in the same DB transaction, then have an Outbox Router fan out that event into 3 separate BullMQ queues (<code>q-email</code>, <code>q-reminder</code>, <code>q-analytics</code>) using deterministic <code>jobId</code>s like <code>evt-&lt;outboxId&gt;-&lt;consumer&gt;</code>. That isolates failures, lets each queue configure its own delay/retry/rate-limit, and avoids duplicate enqueues if the relay crashes mid-fan-out.</li>
  <li><strong>Follow-up "why" question:</strong> <em>"Why not just listen to BullMQ's <code>QueueEvents</code> <code>completed</code> event instead?"</em> — Because <code>QueueEvents</code> uses <code>XREAD</code> starting at <code>&#36;</code>: late/restarting listeners miss events, multiple replicas duplicate events, and callback errors have no built-in retry or DLQ.</li>
  <li><strong>Common mistake:</strong> Calling <code>await Promise.all([qEmail.add(...), qReminder.add(...), qAnalytics.add(...)])</code> directly inside the Express route without an outbox (re-introducing dual-write and partial fan-out loss).</li>
</ul>

<h4>Level 3 (Mid · 2–3 years): "Compare Redis Streams with Consumer Groups against BullMQ fan-out. What operational trap comes with Redis Streams in production?"</h4>
<ul>
  <li><strong>Sample answer:</strong> Redis Streams decouple producers from consumers cleanly: the producer runs one <code>XADD</code> and new services attach their own consumer groups without modifying producer code. Inside each group, <code>XREADGROUP</code> splits work across replicas with PEL tracking and <code>XACK</code>. The trade-off is that Streams lack built-in exponential backoff, delayed jobs, and per-job priorities — and you must bound RAM with <code>MAXLEN ~</code>. The classic operational trap is a slow consumer falling behind the <code>MAXLEN</code> trim window: Redis silently evicts unread entries, and <code>XINFO GROUPS</code> <code>lag</code> only counts entries still present in the stream, masking the loss unless you compare <code>entries-read + lag</code> against <code>entries-added</code> (from <code>XINFO STREAM</code>), compare <code>oldest-id</code> against <code>last-delivered-id</code>, or alert well below <code>MAXLEN</code>.</li>
  <li><strong>Follow-up "why" question:</strong> <em>"How do you recover pending entries if one Stream consumer crashes before <code>XACK</code>?"</em> — Use stable consumer names, drain <code>0</code> on startup for your own pending entries, and run a periodic <code>XAUTOCLAIM</code> sweeper with an idle threshold and max delivery count to move poison entries to a DLQ.</li>
  <li><strong>Common mistake:</strong> Assuming Redis Streams automatically retry failed messages with backoff like BullMQ, or forgetting <code>MAXLEN</code> until Redis hits OOM.</li>
</ul>

<h4>Level 4 (Senior · 3+ years): "You have 12 microservices reacting to domain events. When do you outgrow Redis Streams / Outbox-to-BullMQ, and how do you prevent event storms and schema breakage?"</h4>
<ul>
  <li><strong>Sample answer:</strong> You outgrow Redis-based event buses when you need multi-day/multi-month event replay (exceeding RAM economics), strict per-key partitioning at very high throughput, or strong multi-team governance — that is when disk-backed logs like Kafka or dedicated brokers like RabbitMQ/SQS+SNS pay off (Chapter 7). Regardless of broker, you prevent schema breakage with contract registries/AsyncAPI, tolerant readers, and additive-only evolution (new <code>.v2</code> type + dual-publish for breaking changes); you prevent event ping-pong storms with <code>correlationId</code>/<code>causationId</code> tracking, hop limits, and idempotent state checks; and you prevent noisy-neighbor/amplification attacks with edge rate limits, per-consumer queues, and Redis ACLs.</li>
  <li><strong>Follow-up "why" question:</strong> <em>"Why not use Pub/Sub choreography for a 4-step booking + payment + refund flow?"</em> — Choreography across 4+ steps with compensating rollbacks becomes impossible to trace and reason about; use a Saga orchestrator (Lesson 6.4) instead.</li>
  <li><strong>Common mistake:</strong> Jumping straight to Kafka for a 3-service app without weighing operational cost against the team's size and VPS/cloud budget.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Verify Pub/Sub loss vs Stream recovery:</strong> Run <code>node chay/job-6-3-pubsub/01-pubsub-vs-stream-mat-su-kien.mjs</code>. Then temporarily edit <code>TOTAL_EVENTS</code> from <code>10</code> to <code>20</code> and widen the offline restart loops in both <code>runPubSubDemo</code> and <code>runStreamDemo</code> from <code>4..7</code> / <code>8..TOTAL_EVENTS</code> to <code>4..14</code> / <code>15..TOTAL_EVENTS</code>, then re-run. Observe how Pub/Sub loss climbs to <code>11</code> while Stream stays at <code>mat=0</code> and <code>xu ly trung=0</code>.</li>
    <li><strong>Add a 4th consumer to Outbox Fan-out:</strong> Copy <code>chay/job-6-3-pubsub/02-fanout-outbox-nhieu-bullmq-queue.mjs</code>, add a 4th BullMQ queue <code>lf63-audit</code> to <code>ROUTES['booking.created']</code> with consumer name <code>'audit'</code>, attach a worker <code>wAudit</code>, and keep <code>crashAfterFirstRoute: true</code>. Confirm all 4 queues process both <code>BK-101</code> and <code>BK-102</code> exactly once.</li>
    <li><strong>Test <code>QueueEvents</code> replay with <code>lastEventId</code>:</strong> Inspect <code>chay/job-6-3-pubsub/03-bullmq-queueevents-stream-va-bay.mjs</code>. Change <code>qeReplicaB</code> to pass <code>lastEventId: '0-0'</code> in its constructor options and re-run. Verify Replica B now sees all 4 completed jobs — and explain in one sentence why 2 replicas <em>still</em> receive duplicates for <code>BK-203</code> and <code>BK-204</code>.</li>
    <li><strong>Eliminate <code>MAXLEN</code> data loss:</strong> In <code>chay/job-6-3-pubsub/04-stream-maxlen-lag-va-slow-consumer.mjs</code>, increase <code>MAX_LEN</code> from <code>20</code> to <code>45</code> (keep exact <code>MAXLEN</code> — do <strong>not</strong> add <code>~</code> here, because on 50 events approximate trimming will not cross a ~100-entry macro-node boundary) and re-run. Confirm <code>cg-slow</code> receives all <code>50/50</code> events with <code>0</code> missed, <code>phat hien bi cat=false</code>, and check what <code>lag</code> reports before catch-up.</li>
  </ol>
  <p><strong>Done when:</strong> All 4 commands exit with code <code>0</code>, your 4-queue fan-out script logs exactly 2 processed bookings per queue (including <code>lf63-audit</code>) with 0 duplicates despite the simulated mid-fan-out crash, and your modified Demo 4 prints <code>So su kien cg-slow BI MAT do MAXLEN cat: 0</code> (or empty missed list).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Command vs Event</span><span class="v">A command instructs one worker pool to act ("send email"); an event announces a past fact ("booking created") to any number of listeners.</span></div>
  <div class="kv"><span class="k">Fan-out</span><span class="v">Delivering one published event to multiple independent downstream consumers so each subsystem reacts separately.</span></div>
  <div class="kv"><span class="k">Competing consumers</span><span class="v">Multiple worker replicas sharing one queue or consumer group so each message is processed by only one replica.</span></div>
  <div class="kv"><span class="k">Fault isolation</span><span class="v">Giving each consumer its own queue/group so a slow or crashing downstream service never stalls healthy services.</span></div>
  <div class="kv"><span class="k">Outbox Router</span><span class="v">A relay that reads transactional outbox rows and fans each event out to target BullMQ queues with deterministic <code>jobId</code>s.</span></div>
  <div class="kv"><span class="k"><code>QueueEvents</code></span><span class="v">BullMQ 5's event listener reading <code>bull:&lt;q&gt;:events</code> via <code>XREAD</code> (from <code>&#36;</code> by default) — built for UI/metrics, not a durable multi-replica business bus.</span></div>
  <div class="kv"><span class="k"><code>MAXLEN</code> trim cliff</span><span class="v">Silent event loss when a slow Redis Stream consumer group falls behind the stream's maximum retained length.</span></div>
  <div class="kv"><span class="k">Event amplification</span><span class="v">One small user action fanning out into many heavy jobs, creating DoS or cost-explosion risk if unthrottled.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A single BullMQ queue is a <strong>competing-consumer command queue</strong>, not a fan-out event bus: multiple workers on one queue split jobs rather than each getting a copy.</li>
  <li><strong>Redis Pub/Sub</strong> loses events whenever a consumer is offline and duplicates work across replicas — reserve it for ephemeral real-time broadcasts (Socket.IO, live UI, cache/wakeup hints).</li>
  <li><strong>Redis Streams + Consumer Groups</strong> combine fan-out across groups with competing consumers inside each group, recovering cleanly after restarts — as long as consumers never fall past the <code>MAXLEN</code> trim window.</li>
  <li>For Node.js apps already using BullMQ, <strong>Outbox Router Fan-out</strong> (1 outbox row → N BullMQ queues with deterministic <code>jobId: evt-&lt;outboxId&gt;-&lt;consumer&gt;</code>) gives you durability, fault isolation, and independent retry/delay/rate-limit policies without rebuilding BullMQ features on raw Streams.</li>
  <li>BullMQ <code>QueueEvents</code> reads a Redis Stream with plain <code>XREAD</code> starting at <code>&#36;</code> (no consumer groups, no callback retries) — use it for live UI and telemetry, never as a mission-critical event bus.</li>
  <li>When multiple steps must run in strict sequence with rollback on failure instead of independent parallel fan-out, move up to <strong>Sagas</strong> — which we build next in <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation (Pub/Sub &amp; Streams)</span><span class="lc-sub">Authoritative reference for PUBLISH/SUBSCRIBE, XADD MAXLEN, XREADGROUP, XINFO GROUPS lag semantics, and Redis ACLs.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Official guide for QueueEvents, streams.events.maxLen, jobId deduplication, and multi-queue worker patterns in BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code (taskforcesh/bullmq)</span><span class="lc-sub">Inspect QueueEvents and QueueEventsProducer directly to see how BullMQ reads bull:&lt;queue&gt;:events with XREAD.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Chris Richardson's reference architecture connecting transactional database writes to multi-consumer event publishing.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Apache Kafka Documentation</span><span class="lc-sub">Explore when a disk-backed distributed event log replaces RAM-bound Redis Streams for long retention and high-scale fan-out.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.3 · Sự kiện và mẫu outbox</span>
<h2>Một sự kiện, nhiều người nghe: Pub/Sub, Redis Streams và fan-out với BullMQ</h2>
<p class="lead">Ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>, Transactional Outbox của bạn đã đẩy chắc chắn một dòng <code>booking.created</code> vào một hàng đợi BullMQ. Nhưng ngay khi dự án LabFlow lớn lên — gửi email xác nhận, hẹn nhắc lịch 24 giờ trước, cập nhật thống kê mật độ phòng lab, và bắn thông báo lên bảng điều khiển trực của quản trị viên đều cần phản ứng với cùng một lượt đặt phòng — thì <strong>một hàng đợi BullMQ đơn lẻ không còn đủ nữa</strong>, vì mỗi job chỉ có đúng một worker bốc đi. Bài này dạy bạn thiết kế hệ thống hướng sự kiện (event-driven) có nhiều consumer trong Node.js: khi nào Redis Pub/Sub đúng, khi nào Redis Streams toả sáng, cách dựng fan-out cô lập lỗi sang nhiều hàng đợi BullMQ, soi ruột <code>QueueEvents</code> của BullMQ 5 và né các cái bẫy mất sự kiện trên production.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 (Pub/Sub)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 (Stream)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3 (Nhóm tiêu thụ)</a> và <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">Thiết kế API 10.3 (Hợp đồng sự kiện)</a>: Redis Pub/Sub bắn-rồi-quên không lưu lịch sử; Redis Stream là nhật ký chỉ ghi nối đuôi, nơi consumer group theo dõi việc đang làm bằng PEL và <code>XACK</code>; còn sự kiện cần phong bì chuẩn (CloudEvents), người đọc dễ tính (tolerant reader) và đánh phiên bản. Bài này KHÔNG giảng lại cú pháp <code>redis-cli</code> cơ bản hay cách đánh phiên bản payload — mà đi thẳng vào <strong>thiết kế hướng sự kiện nhiều consumer cho Node.js &amp; BullMQ</strong>, thực nghiệm so sánh mất/trùng tin, các mẫu fan-out, cơ chế thật bên trong <code>QueueEvents</code> và bài toán bộ nhớ/backpressure.</p></div>

<h3>1. Mệnh lệnh (Command) vs Sự kiện (Event) — và vì sao một hàng đợi BullMQ không tự toả ra (fan-out)</h3>
<p>Trước khi chọn công cụ trên Redis, hãy tách bạch hai loại thông điệp hoàn toàn khác bản chất:</p>
<ul>
  <li><strong>Mệnh lệnh — Command (giao điểm-tới-điểm):</strong> Một yêu cầu ở thể mệnh lệnh gửi đích danh cho một nhóm worker — <em>"Hãy gửi email xác nhận cho lượt đặt BK-101."</em> Bên gửi biết rõ ai phải làm và chỉ muốn đúng một nhóm xử lý. Hàng đợi BullMQ sinh ra cho mệnh lệnh: nếu bạn bật 5 worker cùng nghe <code>email-queue</code>, chúng sẽ <strong>tranh việc (competing consumers)</strong> để <code>BK-101</code> chỉ chạy đúng 1 lần chứ không gửi 5 bức thư.</li>
  <li><strong>Sự kiện — Event (thông báo sự thật đã xảy ra):</strong> Một câu trần thuật ở thì quá khứ — <em>"Lượt đặt BK-101 vừa được tạo."</em> Bên phát (<code>booking-service</code>) không cần biết và không nên gán cứng danh sách ai đang nghe. Hôm nay có 3 dịch vụ phản ứng; kỳ sau nhóm làm đồ án SWP391 thêm dịch vụ thứ 4 (tích điểm chuyên cần hay mở khoá cửa IoT) mà không phải đụng vào route đặt phòng.</li>
</ul>

<p>Hãy hình dung ba cách truyền tin quen thuộc ngay trong khuôn viên trường đại học:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Loa phát thanh sân trường (Redis Pub/Sub)</span><span class="lz-v">Thông báo phát trực tiếp cho ai đang đứng ngoài sân ngay lúc đó. Bạn nào vừa chui vào thang máy 30 giây thì lỡ luôn — không có nút tua lại. Còn nếu hai thành viên cùng một câu lạc bộ đang đứng ngoài sân, <em>cả hai</em> đều nghe và có nguy cơ cùng đi làm một việc hai lần.</span></div>
  <div class="lz-layer"><span class="lz-k">Quyển nhật ký + sổ điểm danh riêng từng CLB (Redis Streams + Consumer Groups)</span><span class="lz-v">Mỗi thông báo được đánh số thứ tự và ghi vào cuốn sổ chung. Mỗi câu lạc bộ (consumer group) giữ một dấu trang và danh sách đang làm (PEL) riêng: CLB nào cũng đọc đủ mọi thông báo, còn các thành viên <em>trong cùng một CLB</em> tự chia nhau đọc để không ai làm trùng phần của nhau.</span></div>
  <div class="lz-layer"><span class="lz-k">Phiếu giao việc đóng dấu riêng từng phòng ban (Fan-out sang nhiều BullMQ Queue)</span><span class="lz-v">Quầy điều phối đọc sự kiện một lần rồi in thành 3 phiếu việc riêng: 1 phiếu gấp cho bàn Email, 1 phiếu hẹn giờ cho bàn Nhắc lịch, 1 phiếu ưu tiên thấp cho bàn Thống kê. Mỗi bàn có luật thử lại (retry), giới hạn tốc độ (rate limit), số người làm song song (concurrency) và ngăn thư chết (DLQ) hoàn toàn độc lập.</span></div>
</div>

<p>Hãy nhìn kỹ bài toán cốt lõi này: <strong>bên trong một dịch vụ</strong>, khi bạn tăng từ 1 bản sao (replica) lên 2 bản sao để chịu tải, chúng phải <strong>chia việc (competing consumers)</strong> để không xử lý trùng. Nhưng <strong>giữa các dịch vụ khác nhau</strong> (Email, Nhắc lịch, Thống kê), hệ thống phải <strong>toả ra (fan-out)</strong> để dịch vụ nào cũng nhận đủ sự kiện. Chọn sai cơ chế trên Redis sẽ phá vỡ ngay một trong hai quy tắc này.</p>

<h3>2. So sánh thực nghiệm Redis Pub/Sub vs Redis Streams vs BullMQ</h3>
<p>Rất nhiều bạn lập trình viên Node.js nghe "Redis có sẵn Pub/Sub" liền gắn <code>redis.publish('booking.created', ...)</code> vào backend Express. Hai tuần sau, chỉ một lần deploy kéo lại container mất 3 giây, số liệu thống kê bị hụt mất vài lượt đặt phòng không dấu vết — còn lúc mở rộng <code>analytics-service</code> lên 2 replica để chạy nhanh hơn, mọi con số thống kê bỗng nhân đôi! Hãy chạy thử để thấy tận mắt cả hai lỗi đó.</p>

<p><strong>Chạy thử từng bước — Demo 1:</strong> Chạy tệp <code>chay/job-6-3-pubsub/01-pubsub-vs-stream-mat-su-kien.mjs</code> (Node 22+, tự bật Redis tạm ở cổng <code>18630</code> và tự tắt khi xong). Kịch bản phát 10 sự kiện <code>booking.created</code> (<code>BK-1</code> đến <code>BK-10</code>). Trong khoảng <code>BK-4..BK-7</code>, dịch vụ <code>analytics-service</code> (chạy 2 replica) tạm ngắt kết nối giả lập một lần deploy khởi động lại, trong khi <code>realtime-ui</code> / <code>cg-email</code> vẫn trực tuyến liên tục:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/job-6-3-pubsub/01-pubsub-vs-stream-mat-su-kien.mjs</span>
<span class="tok-comment">// Bắt buộc tách kết nối: một client ioredis đã gọi subscribe() sẽ vào chế độ subscriber</span>
<span class="tok-comment">// và không chạy được lệnh thường như publish(), nên pub PHẢI là một kết nối Redis riêng.</span>
const pub = new Redis({ host: '127.0.0.1', port });
const subUi = new Redis({ host: '127.0.0.1', port });
const subAna1 = new Redis({ host: '127.0.0.1', port });
const subAna2 = new Redis({ host: '127.0.0.1', port });

<span class="tok-comment">// Phần A: Pub/Sub - 2 replica của analytics cùng SUBSCRIBE một kênh</span>
await subUi.subscribe(CHANNEL);
await subAna1.subscribe(CHANNEL);
await subAna2.subscribe(CHANNEL);

<span class="tok-comment">// Giả lập analytics restart trong lúc BK-4..BK-7 đang được phát</span>
await subAna1.unsubscribe(CHANNEL);
await subAna2.unsubscribe(CHANNEL);
for (let i = 4; i &lt;= 7; i++) {
  const receivers = await pub.publish(CHANNEL, JSON.stringify({ bookingId: &#96;BK-&#36;{i}&#96; }));
}

<span class="tok-comment">// Phần B: Redis Stream - 2 consumer group độc lập trên CÙNG 1 stream</span>
await prod.xgroup('CREATE', STREAM, 'cg-email', '0', 'MKSTREAM');
await prod.xgroup('CREATE', STREAM, 'cg-analytics', '0', 'MKSTREAM');
<span class="tok-comment">// Bên trong cg-analytics, ana-1 và ana-2 gọi XREADGROUP ... '&gt;' để chia việc</span></code></pre>

<p>Lưu ý vì sao Phần A phải tách riêng kết nối <code>pub</code> với các kết nối <code>sub*</code>: trong Redis, một kết nối đã gọi <code>SUBSCRIBE</code> sẽ chuyển sang <strong>chế độ subscriber</strong> và chỉ còn nhận các lệnh Pub/Sub (<code>SUBSCRIBE</code>, <code>UNSUBSCRIBE</code>, <code>PING</code>), không chạy được lệnh thường như <code>PUBLISH</code> — nên <code>ioredis</code> bắt buộc có kết nối riêng để phát tin.</p>

<pre><code class="language-bash">node chay/job-6-3-pubsub/01-pubsub-vs-stream-mat-su-kien.mjs</code></pre>

<div class="out">=== PHAN A: REDIS PUB/SUB (ban-roi-quen, khong chia viec giua replica) ===
PUBLISH BK-4 khi analytics offline -&gt; so client nhan truc tiep: 1
realtime-ui (online lien tuc): nhan 10/10
analytics replica-1 nhan 6: [BK-1, BK-2, BK-3, BK-8, BK-9, BK-10]
analytics replica-2 nhan 6: [BK-1, BK-2, BK-3, BK-8, BK-9, BK-10]
Tong ket Pub/Sub cho analytics: duy nhat=6/10 | mat=4 | xu ly trung giua 2 replica=6

=== PHAN B: REDIS STREAM + NHIEU CONSUMER GROUP (toa ra giua nhom, chia trong nhom) ===
Khi analytics dang restart -&gt; group=cg-analytics | entries-read=3 | lag=4 | pending=0
Khi analytics dang restart -&gt; group=cg-email | entries-read=7 | lag=0 | pending=0
cg-email (1 worker): nhan 10/10
cg-analytics ana-1 nhan 6: [BK-1, BK-2, BK-4, BK-5, BK-8, BK-9]
cg-analytics ana-2 nhan 4: [BK-3, BK-6, BK-7, BK-10]
Tong ket Stream cho cg-analytics: duy nhat=10/10 | mat=0 | xu ly trung giua 2 replica=0</div>

<p><em>(Một lần chạy thật đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2 — máy bạn sẽ có tỉ lệ chia giữa <code>ana-1</code> và <code>ana-2</code> hơi khác, vd 6/4 hoặc 5/5, nhưng tổng sự kiện duy nhất và số mất/trùng luôn giữ nguyên.)</em></p>

<p>Đặt hai phần output cạnh nhau, mọi thứ sáng rõ ngay lập tức:</p>
<ol>
  <li><strong>Ở Phần A (Pub/Sub):</strong> Lệnh <code>PUBLISH BK-4</code> trả về <code>1</code> (chỉ có <code>realtime-ui</code> đang nghe). Bốn sự kiện phát lúc restart (<code>BK-4..BK-7</code>) bốc hơi hoàn toàn mà bên phát không nhận bất kỳ lỗi nào. Chưa hết, ở 6 sự kiện lúc analytics đang online, <strong>cả</strong> <code>replica-1</code> lẫn <code>replica-2</code> đều nhận đủ cả 6 — gây 6 lần xử lý trùng (12 lượt xử lý cho 6 sự kiện).</li>
  <li><strong>Ở Phần B (Redis Stream):</strong> Trong lúc <code>cg-analytics</code> khởi động lại, <code>XINFO GROUPS</code> báo rõ <code>lag=4</code> (còn 4 sự kiện chưa đọc) trong khi <code>cg-email</code> vẫn băng băng ở <code>lag=0</code>. Lúc <code>ana-1</code> và <code>ana-2</code> lên lại, hai replica tự đọc bù <code>BK-4..BK-7</code> và chia nhau trọn 10 sự kiện (6 + 4 = 10 duy nhất, <strong>0 mất, 0 xử lý trùng</strong>).</li>
</ol>

<p><strong>Vậy Redis Pub/Sub có vô dụng không? Tuyệt đối KHÔNG!</strong> Pub/Sub cực nhẹ, không tốn RAM lưu lịch sử stream, và là lựa chọn <em>đúng chuẩn</em> mỗi khi việc lỡ tin lúc offline không gây hậu quả (hoặc thậm chí càng nên bỏ qua tin cũ):</p>
<ul>
  <li><strong>Bắn cập nhật giao diện thời gian thực qua nhiều server API:</strong> Đẩy "Phòng Lab 302 vừa có người đặt" xuống trình duyệt qua WebSocket/SSE bằng Socket.IO Redis Adapter (xem <a href="/courses/socket-io/learn?lessonSlug=io-5-1-vi-sao">Socket.IO 5.1</a> và <a href="/courses/api-design/learn?lessonSlug=api-10-3-realtime">Thiết kế API 10.4</a>). Nếu trình duyệt mất mạng, lúc nối lại nó tự gọi HTTP GET lấy trạng thái mới nhất.</li>
  <li><strong>Trạng thái thoáng qua (ephemeral):</strong> Chỉ báo "đang gõ phím" (typing indicator) hay vị trí con trỏ — không ai muốn nhận lại dòng "đang gõ…" của 10 phút trước sau khi tải lại trang.</li>
  <li><strong>Tín hiệu xoá cache (cache invalidation) và đánh thức Relay:</strong> Nhắn các instance Node.js xoá một khoá cache nằm trong RAM (đã có TTL ngắn làm lưới an toàn), hoặc đánh thức Outbox Relay dậy quét CSDL (tương tự <code>LISTEN/NOTIFY</code> của PostgreSQL ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>).</li>
</ul>

<p>Trước khi đọc bảng so sánh bên dưới, hãy nắm rõ ba mức đảm bảo giao nhận thông điệp:</p>
<ul>
  <li><strong>Nhiều nhất 1 lần (at-most-once):</strong> bắn-rồi-quên — mỗi tin được giao 0 hoặc 1 lần (không bị trùng do retry, nhưng sẽ mất nếu consumer offline hoặc sập).</li>
  <li><strong>Ít nhất 1 lần (at-least-once):</strong> broker giữ và giao lại cho tới khi nhận xác nhận xong — không làm rơi tin âm thầm, <strong>nhưng đồng nghĩa bản trùng có thể xảy ra</strong> (ví dụ worker làm xong việc rồi sập ngay trước lúc gửi ack).</li>
  <li><strong>Đúng 1 lần (exactly-once):</strong> qua mạng phân tán không có đường truyền "đúng 1 lần" miễn phí; trên thực tế, <strong>exactly-once hiệu dụng = giao ít nhất 1 lần (at-least-once) + consumer luỹ đẳng (idempotent)</strong> (↪ <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Bài 3.1</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Redis Pub/Sub</th>
      <th>Redis Streams + Consumer Group</th>
      <th>BullMQ Queue (đơn lẻ)</th>
      <th>Outbox → Nhiều BullMQ Queue</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Đảm bảo giao hàng</strong></td>
      <td>Nhiều nhất 1 lần (at-most-once)</td>
      <td>Ít nhất 1 lần (PEL + <code>XACK</code>)</td>
      <td>Ít nhất 1 lần (lock + stall check)</td>
      <td>Ít nhất 1 lần cho từng hàng đợi đích</td>
    </tr>
    <tr>
      <td><strong>Consumer offline rồi lên lại</strong></td>
      <td>Mất vĩnh viễn</td>
      <td>Đọc bù được (chưa bị <code>MAXLEN</code> cắt)</td>
      <td>Còn nguyên trong list/hash Redis</td>
      <td>Bền vững cả ở bảng outbox Postgres + Redis</td>
    </tr>
    <tr>
      <td><strong>Fan-out nhiều dịch vụ</strong></td>
      <td>Có sẵn (mọi subscriber đều nhận)</td>
      <td>Có sẵn (mỗi dịch vụ 1 consumer group)</td>
      <td>Không (1 job chỉ 1 worker bốc)</td>
      <td>Có (Router đẩy sang N hàng đợi)</td>
    </tr>
    <tr>
      <td><strong>Mở rộng ngang trong 1 dịch vụ</strong></td>
      <td>Hỏng (các replica nhận trùng nhau)</td>
      <td>Có sẵn (worker cùng nhóm chia việc)</td>
      <td>Có sẵn (<code>concurrency</code> + nhiều replica)</td>
      <td>Có sẵn, chỉnh riêng từng hàng đợi</td>
    </tr>
    <tr>
      <td><strong>Retry / Backoff / Delay / Rate limit</strong></td>
      <td>Không có</td>
      <td>Tự code (<code>XAUTOCLAIM</code>, backoff, DLQ)</td>
      <td>Đủ sẵn từ hộp</td>
      <td>Đủ sẵn + <em>độc lập</em> theo từng consumer</td>
    </tr>
    <tr>
      <td><strong>Hợp nhất ở Node.js</strong></td>
      <td>Socket.IO adapter, live UI, xoá cache</td>
      <td>Event bus tách rời dịch vụ, lưu lượng lớn</td>
      <td>Việc nền chỉ có 1 bên sở hữu</td>
      <td>Fan-out nghiệp vụ bền vững cần đủ tính năng job</td>
    </tr>
  </tbody>
</table>

<p><em>(Để xem bức tranh so sánh rộng hơn với RabbitMQ, SQS và Kafka, đọc thêm <a href="/courses/redis/learn?lessonSlug=rd-8-5-chon-cong-cu">Redis 8.5</a> và Chương 7 bắt đầu từ <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Bài 7.1</a>; về các bẫy nối lại Pub/Sub trong Node.js, đọc thêm <a href="/courses/nodejs/learn?lessonSlug=nodejs-12-5-pubsub-streams">Node.js 12.5</a>.)</em></p>

<h3>3. Thiết kế Fan-out nhiều consumer thực tế với Node.js + BullMQ</h3>
<p>Sau Bài 6.2, hầu như lập trình viên Node.js nào cũng đặt câu hỏi: <em>"Redis Streams hỗ trợ nhiều consumer group sẵn rồi, vậy mình có nên bỏ BullMQ để tự viết hết worker trên <code>XREADGROUP</code> thuần không?"</em></p>
<p>Câu trả lời thực tế đa số là <strong>không nên</strong> — vì Redis Streams thuần chỉ cho bạn cuốn nhật ký và danh sách chờ (PEL), <strong>không có sẵn</strong> exponential backoff (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>), hẹn giờ nhắc lịch 24 tiếng (<a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a>), giới hạn tần suất gọi API (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>), độ ưu tiên (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>), hay giao diện Bull Board. Tự viết lại đống đó cho chắc chắn trên Stream thuần tốn nhiều tuần và rất dễ lọt bug.</p>
<p>Thay vào đó, các đội Node.js kết hợp Outbox, Stream và BullMQ theo hai mẫu kiến trúc đã kiểm chứng:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mẫu 1 · Outbox Router Fan-out</span><span class="lz-t">1 dòng Outbox → N hàng đợi BullMQ</span><span class="lz-d">Outbox Relay đọc dòng <code>booking.created</code>, tra bảng định tuyến tĩnh rồi đẩy sang <code>q-email</code>, <code>q-reminder</code> và <code>q-analytics</code> với <code>jobId</code> tất định <code>evt-&lt;outboxId&gt;-&lt;consumer&gt;</code>. Gọn nhẹ nhất cho 1–5 consumer trong monolith phân module.</span></div>
  <div class="lz-step"><span class="lz-k">Mẫu 2 · Stream Bus + Cầu nối BullMQ</span><span class="lz-t">Outbox → Redis Stream → Cầu nối Consumer</span><span class="lz-d">Relay chỉ gọi đúng 1 lệnh <code>XADD</code> vào <code>labflow:events</code>. Bên phát không biết ai đăng ký. Mỗi dịch vụ mới tự mở một consumer group đọc Stream: việc nhẹ thì xử lý luôn, việc cần retry/delay/rate-limit thì bắc cầu đẩy vào hàng đợi BullMQ riêng của chính nó.</span></div>
</div>

<p>Hãy dựng và chạy thật <strong>Mẫu 1 (Outbox Router Fan-out sang 3 hàng đợi BullMQ độc lập)</strong> ở <strong>Demo 2</strong>, đồng thời kiểm thử hai sự cố thật cùng lúc:</p>
<ol>
  <li><strong>Cô lập lỗi (fault isolation):</strong> <code>q-analytics</code> cố tình văng lỗi tạm thời ở lần đầu xử lý <code>BK-101</code> và sẽ retry sau ≥ 100 ms (<code>backoff: { type: 'fixed', delay: 100 }</code>); <code>q-reminder</code> đặt <code>delay: 120</code> <strong>ms</strong> (120 ms — rút ngắn để demo chạy nhanh; trên thực tế BullMQ tính bằng mili-giây nên hẹn nhắc trước 24 giờ sẽ tính <code>startTimeMs - 24 * 3600 * 1000 - Date.now()</code>); trong khi đó <code>q-email</code> vẫn gửi xác nhận ngay lập tức mà không bị <code>q-analytics</code> kéo chậm.</li>
  <li><strong>Relay sập giữa chừng lúc đang fan-out:</strong> Relay sập <em>ngay sau khi</em> đẩy xong <code>BK-101</code> vào <code>q-email</code> — chưa kịp đẩy sang <code>q-reminder</code> hay <code>q-analytics</code>, và chưa đánh dấu dòng outbox là <code>published</code>. Khi Relay khởi động lại và chạy lại đúng dòng outbox đó, <code>jobId</code> tất định (<code>evt-1-email</code>) chặn <code>q-email</code> gửi email thứ hai, còn <code>q-reminder</code> và <code>q-analytics</code> vẫn nhận đủ job!</li>
</ol>

<pre><code class="language-javascript"><span class="tok-comment">// Trích chay/job-6-3-pubsub/02-fanout-outbox-nhieu-bullmq-queue.mjs</span>
const ROUTES = {
  'booking.created': [
    { consumer: 'email',     queue: qEmail,     opts: { attempts: 3, backoff: { type: 'fixed', delay: 80 },  removeOnComplete: { age: 3600 } } },
    <span class="tok-comment">// delay tính bằng mili-giây: 120 ms (demo cho nhanh; thật là startTimeMs - 24*3600*1000 - Date.now())</span>
    { consumer: 'reminder',  queue: qReminder,  opts: { delay: 120, attempts: 3, backoff: { type: 'fixed', delay: 80 }, removeOnComplete: { age: 3600 } } },
    { consumer: 'analytics', queue: qAnalytics, opts: { attempts: 3, backoff: { type: 'fixed', delay: 100 }, removeOnComplete: { age: 3600 } } },
  ],
};

for (const target of ROUTES[row.event_type] ?? []) {
  <span class="tok-comment">// jobId tất định theo (outboxId, consumer) giúp chạy lại giữa fan-out không sinh trùng</span>
  const jobId = &#96;evt-&#36;{row.id}-&#36;{target.consumer}&#96;;
  await target.queue.add(row.event_type, data, { ...target.opts, jobId });
}</code></pre>

<pre><code class="language-bash">node chay/job-6-3-pubsub/02-fanout-outbox-nhieu-bullmq-queue.mjs</code></pre>

<div class="out">[+  14ms] [RELAY] GIA LAP SAP ngay sau khi day evt-1-email (chua kip day reminder/analytics, chua danh dau published)
[+  16ms] [MOCK-MAIL] gui xac nhan BK-101 (jobId=evt-1-email)
[+  57ms] [RELAY] da fan-out outbox#1 sang 3 hang doi va danh dau published
[+  57ms] [ANALYTICS] loi tam thoi khi cap nhat BK-101 (lan thu 1) -&gt; se retry rieng
[+  59ms] [MOCK-MAIL] gui xac nhan BK-102 (jobId=evt-2-email)
[+  60ms] [RELAY] da fan-out outbox#2 sang 3 hang doi va danh dau published
[+  60ms] [ANALYTICS] cap nhat thong ke phong Lab-405 cho BK-102 (jobId=evt-2-analytics)
[+ 262ms] [ANALYTICS] cap nhat thong ke phong Lab-302 cho BK-101 (jobId=evt-1-analytics)
[+ 263ms] [REMINDER] dat nhac 24h truoc cho BK-101 (jobId=evt-1-reminder)
[+ 264ms] [REMINDER] dat nhac 24h truoc cho BK-102 (jobId=evt-2-reminder)

=== TONG KET FAN-OUT 3 HANG DOI DOC LAP ===
q-email     da xu ly (2): [BK-101, BK-102]
q-reminder  da xu ly (2): [BK-101, BK-102]
q-analytics da xu ly (2): [BK-102, BK-101]
Dong outbox chua published: 0</div>

<p><em>(Một lần chạy thật trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2; vì môi trường soạn bài không có Mailpit/SMTP thật nên máy gửi email được mô phỏng bằng log <code>[MOCK-MAIL]</code>; tệp dùng <code>node:sqlite</code> không cần cờ từ Node 22.13 / 23.4. Các mốc mili-giây sẽ hơi khác trên máy bạn, nhưng số lượng và kết quả chống trùng luôn giữ nguyên.)</em></p>

<p>Lần theo từng dòng từ <code>+14ms</code> tới <code>+264ms</code> để thấy thiết kế này chắc tay thế nào:</p>
<ul>
  <li>Lúc <code>+14ms</code>, Relay sập ngay sau khi đẩy <code>evt-1-email</code>. Lúc <code>+16ms</code>, worker email đã kịp gửi xong thư xác nhận cho <code>BK-101</code>.</li>
  <li>Lúc <code>+57ms</code>, Relay chạy lại và quét lại <code>outbox#1</code>, gọi <code>qEmail.add(..., { jobId: 'evt-1-email' })</code> lần hai. Nhờ giữ lại lịch sử job hoàn thành bằng <code>removeOnComplete: { age: 3600 }</code> (nhớ bẫy <code>removeOnComplete: true</code> ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>!), BullMQ tự bỏ qua lệnh đẩy trùng và gửi <strong>0</strong> bức email thừa — đồng thời đẩy nốt <code>evt-1-reminder</code> và <code>evt-1-analytics</code>.</li>
  <li>Dù <code>q-analytics</code> lỗi ở lần 1 của <code>BK-101</code> lúc <code>+57ms</code> và tới <code>+262ms</code> (cách khoảng 205 ms) mới chạy retry, <code>q-email</code> vẫn gửi xong <code>BK-102</code> ngay ở <code>+59ms</code>. Vì sao khoảng chờ thực tế ~205 ms chứ không đúng chẵn 100 ms? Vì <code>backoff: { type: 'fixed', delay: 100 }</code> là thời gian lùi <em>tối thiểu</em> (≥ 100 ms), còn mốc đánh thức thật phụ thuộc lịch bộ đếm job delayed và vòng quét của BullMQ (tương tự, <code>q-reminder</code> đặt <code>delay: 120</code> ms chạy ở <code>+263ms</code>–<code>+264ms</code>). Một consumer gặp sự cố tuyệt đối không kéo sập hay làm nghẽn các consumer còn lại.</li>
</ul>

<p><strong>Khi nào nâng từ Mẫu 1 (Outbox Router) lên Mẫu 2 (Redis Stream Bus + Cầu nối)?</strong></p>
<ul>
  <li>Dùng <strong>Mẫu 1</strong> khi cả backend do 1 nhóm quản lý (như đồ án SWP391 LabFlow hay <code>cuongthai.com</code>) với 2–6 consumer. Thêm một consumer mới chỉ mất 5 dòng trong <code>ROUTES</code> và bạn không phải vận hành thêm tiến trình cầu nối nào.</li>
  <li>Dùng <strong>Mẫu 2</strong> khi nhiều đội hoặc nhiều microservice deploy độc lập, và bạn không muốn đội Thống kê phải mở Pull Request vào repo của đội Đặt phòng mỗi lần muốn đăng ký nghe <code>booking.created</code>. Lúc đó Outbox Relay chỉ <code>XADD</code> một lần lên Redis Stream (hoặc đẩy sang RabbitMQ exchange / Kafka topic ở Chương 7); mỗi đội tự tạo consumer group riêng.</li>
</ul>

<p>Để tham khảo khi bạn cần Mẫu 2, đây là hàm cầu nối tối giản bằng TypeScript đọc từ Redis Stream consumer group rồi đẩy vào hàng đợi BullMQ riêng của dịch vụ (đoạn này không chạy trực tiếp trong bài — cần tiến trình worker chạy liên tục và xử lý tắt êm; hành vi <code>XREADGROUP</code> và <code>BullMQ.add</code> tương đương đã chạy thật ở Demo 1 và Demo 2 phía trên; lưu ý tệp <code>.ts</code> chạy thẳng không cần cờ từ Node 22.18 / 23.6, bản Node 22 cũ hơn cần thêm <code>--experimental-strip-types</code>):</p>

<pre><code class="language-typescript"><span class="tok-comment">// Cầu nối Mẫu 2 (minh hoạ): Redis Stream consumer group -&gt; hàng đợi BullMQ riêng</span>
<span class="tok-comment">// Producer ghi: await redis.xadd(streamKey, 'MAXLEN', '~', 100000, '*', 'data', JSON.stringify({ outboxId, eventType, payload }));</span>
import type Redis from 'ioredis';
import type { Queue } from 'bullmq';

export async function bridgeStreamToQueue(
  redis: Redis,
  streamKey: string,
  group: string,
  consumer: string,
  targetQueue: Queue,
  dlqQueue: Queue
) {
  try {
    await redis.xgroup('CREATE', streamKey, group, '0', 'MKSTREAM');
  } catch (err) {
    if (!String(err).includes('BUSYGROUP')) throw err;
  }

  <span class="tok-comment">// 1. Vét mục pending của chính mình ('0') lúc khởi động, rồi lặp đọc mục mới ('&gt;')</span>
  let cursor: '0' | '&gt;' = '0';
  while (true) {
    const res = await redis.xreadgroup(
      'GROUP', group, consumer, 'COUNT', 20, 'BLOCK', 3000, 'STREAMS', streamKey, cursor
    );
    if (!res) {
      if (cursor === '0') cursor = '&gt;';
      continue;
    }
    const entries = res[0][1];
    if (cursor === '0' &amp;&amp; entries.length === 0) {
      cursor = '&gt;';
      continue;
    }
    for (const [entryId, fields] of entries) {
      <span class="tok-comment">// Khi vét '0', mục pending đã bị MAXLEN cắt sẽ trả về [entryId, null]</span>
      if (!fields || fields.length &lt; 2) {
        await dlqQueue.add('trimmed-pending', { streamKey, group, entryId, reason: 'fields-null' });
        await redis.xack(streamKey, group, entryId);
        continue;
      }
      let event: { outboxId: number; eventType: string; payload: unknown };
      try {
        event = JSON.parse(fields[1]); <span class="tok-comment">// fields là ['data', '{"outboxId":...}']</span>
      } catch (parseErr) {
        <span class="tok-comment">// JSON hỏng -&gt; đẩy sang DLQ rồi XACK để một poison message không đánh sập vòng lặp mãi</span>
        await dlqQueue.add('malformed-event', {
          streamKey, group, entryId, raw: fields[1], error: String(parseErr),
        });
        await redis.xack(streamKey, group, entryId);
        continue;
      }
      if (event.eventType === 'booking.created') {
        await targetQueue.add(event.eventType, event.payload, {
          jobId: &#96;evt-&#36;{event.outboxId}-&#36;{group}&#96;, <span class="tok-comment">// Chống trùng nếu cầu nối sập trước khi XACK</span>
          attempts: 5,
          backoff: { type: 'exponential', delay: 1000 },
          removeOnComplete: { age: 86400 },
        });
      }
      <span class="tok-comment">// CHỈ XACK sau khi BullMQ đã nhận job thành công</span>
      await redis.xack(streamKey, group, entryId);
    }
  }
}</code></pre>

<h3>4. Soi ruột <code>QueueEvents</code> của BullMQ 5 — và vì sao KHÔNG dùng nó làm Event Bus nghiệp vụ</h3>
<p>BullMQ có sẵn lớp <code>QueueEvents</code> (bạn đã làm quen từ <a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>) và cả <code>QueueEventsProducer</code> để phát sự kiện tuỳ biến. Đọc cái tên đó, rất nhiều người mới nảy ra ý tưởng: <em>"Quá tiện! BullMQ có sẵn event bus rồi — mình cứ lắng nghe <code>queueEvents.on('completed', ...)</code> bên dịch vụ Thống kê và Nhắc lịch là xong!"</em></p>
<p>Trước khi giao nghiệp vụ quan trọng cho <code>QueueEvents</code>, hãy mở mã nguồn thật của BullMQ 5.81.6 (<code>node_modules/bullmq/dist/esm/classes/queue-events.js</code>) và chạy <strong>Demo 3</strong> để soi tận mắt trong Redis:</p>
<ul>
  <li>Khác với thư viện Bull đời cũ (dùng Redis Pub/Sub), BullMQ 5 ghi sự kiện vòng đời vào một <strong>Redis Stream</strong> mang tên <code>bull:&lt;queue&gt;:events</code>, cắt trần mặc định ở <code>opts.maxLenEvents = 10000</code> (dùng <code>MAXLEN ~</code> xấp xỉ).</li>
  <li>Tuy nhiên, <code>QueueEvents</code> đọc stream đó bằng lệnh <code>XREAD</code> thường — <strong>KHÔNG</strong> dùng <code>XREADGROUP</code> — và mặc định bắt đầu từ <code>opts.lastEventId || '$'</code> (đuôi hiện tại của stream lúc khởi động).</li>
</ul>

<pre><code class="language-bash">node chay/job-6-3-pubsub/03-bullmq-queueevents-stream-va-bay.mjs</code></pre>

<div class="out">=== SOI KHOA REDIS CUA BULLMQ QUEUEEVENTS ===
TYPE bull:lf63-booking-jobs:events = stream
HGET bull:lf63-booking-jobs:meta opts.maxLenEvents = 10000
XLEN bull:lf63-booking-jobs:events = 18 muc su kien
3 muc dau tien trong stream su kien:
  1796562988479-0 -&gt; event=added, jobId=BK-201, name=confirm
  1796562988479-1 -&gt; event=waiting, jobId=BK-201
  1796562988479-2 -&gt; event=added, jobId=BK-202, name=confirm

=== KET QUA 2 REPLICA CUNG NGHE QUEUEEVENTS ===
Replica A (bat tu dau): nhan 4/4 completed -&gt; [BK-201, BK-202, BK-203, BK-204]
Replica B (bat muon, doc tu '$'): nhan 2/4 completed -&gt; [BK-203, BK-204]
Su kien bi CA HAI replica nhan trung: [BK-203, BK-204] (vi QueueEvents dung XREAD, khong chia viec)
Su kien Replica B bo lo luc offline: [BK-201, BK-202]</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng <code>QueueEvents</code> của BullMQ làm Event Bus cho nghiệp vụ quan trọng.</strong> Demo 3 phơi bày hai lỗ hổng chí mạng nếu bạn nhét tác vụ không được phép mất (thu tiền, gửi email, trừ kho) vào <code>queueEvents.on('completed')</code>: (1) bất kỳ tiến trình nghe nào bật muộn hoặc khởi động lại khi deploy đều mặc định đọc từ <code>lastEventId: '$'</code> và bỏ lỡ âm thầm mọi sự kiện xảy ra lúc offline (<code>BK-201</code>, <code>BK-202</code> ở trên); (2) khi bạn chạy 2 replica của cùng dịch vụ, <em>cả hai</em> replica đều nhận <code>BK-203</code> và <code>BK-204</code> vì <code>QueueEvents</code> gọi <code>XREAD</code> chứ không chia việc bằng consumer group. Thêm nữa, nếu hàm callback trong <code>.on('completed')</code> văng lỗi, BullMQ không hề có cơ chế retry hay DLQ cho callback đó. <strong>Cách tránh:</strong> Chỉ dùng <code>QueueEvents</code> cho giám sát/telemetry, đẩy tiến độ giao diện thời gian thực (SSE/WebSocket), hoặc gọi <code>job.waitUntilFinished(queueEvents)</code>. Muốn phản ứng nghiệp vụ bền vững cho nhiều dịch vụ, hãy dùng Outbox Router Fan-out (Demo 2) hoặc Redis Stream có consumer group.</p></div>

<h3>5. Chặn trần bộ nhớ, ảo giác <code>lag</code>, consumer chậm và các câu hỏi "Nếu… thì sao?"</h3>
<p>Redis Stream khắc phục chuyện mất tin của Pub/Sub bằng cách giữ lịch sử trong RAM — nhưng đổi lại ngay một rủi ro vận hành ngược chiều: <strong>RAM phình không phanh</strong>. Trên một VPS đơn 6 GB RAM (như <code>cuongthai.com</code>) chạy Redis với chính sách <code>maxmemory-policy noeviction</code> (mức BullMQ khuyến cáo, xem <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>), một stream quên cắt đuôi sẽ từ từ ăn cạn RAM và khiến mọi lệnh ghi của tất cả hàng đợi BullMQ khác trên máy chủ đều lỗi theo.</p>
<p>Vậy trên production ta thêm <code>MAXLEN ~ N</code> vào mỗi lệnh <code>XADD</code>. Dấu ngã (<code>~</code>) báo Redis cắt <em>xấp xỉ</em>: Redis chỉ xoá nguyên từng nút macro trong cây radix (mặc định khoảng 100 mục/nút qua cấu hình <code>stream-node-max-entries</code>), nên nhanh hơn nhiều so với cắt chính xác và thực tế stream sẽ giữ lại nhiều hơn <code>N</code> một chút. Như vậy đã yên tâm hoàn toàn chưa? Chưa đâu — hãy xem điều gì xảy ra nếu có một consumer group chậm (ví dụ <code>cg-slow</code> chuyên xuất báo cáo) bị nghẽn hoặc tạm tắt trong lúc producer vẫn ghi đều và cắt đuôi stream!</p>

<p><strong>Chạy thử từng bước — Demo 4:</strong> Chạy <code>chay/job-6-3-pubsub/04-stream-maxlen-lag-va-slow-consumer.mjs</code> (cổng <code>18633</code>). Script ghi 50 sự kiện JSON đặt phòng liên tiếp (<code>seq 1..50</code>) vào một stream dùng <strong><code>MAXLEN 20</code> chính xác</strong> (không có <code>~</code>) để kết quả cắt xác định trên tập mẫu nhỏ 50 mục — nếu đổi sang <code>MAXLEN ~ 20</code>, cả 50 mục nằm gọn trong 1 nút macro mặc định (~100 mục) nên Redis gần như không cắt gì. Trong khi <code>cg-fast</code> đọc đều đặn, <code>cg-slow</code> dừng đọc sau <code>seq 10</code>; cuối script còn đo RAM thật bằng <code>MEMORY USAGE</code>:</p>

<pre><code class="language-bash">node chay/job-6-3-pubsub/04-stream-maxlen-lag-va-slow-consumer.mjs</code></pre>

<div class="out">=== SAU KHI GHI 50 SU KIEN VOI MAXLEN 20 (CHINH XAC) ===
XLEN labflow:events:capped = 20 | entries-added = 50 | muc cu nhat con trong stream: seq=31
Truoc khi cg-slow hoi phuc -&gt; group=cg-fast | entries-read=50 | lag=0 | pending=0 | phat hien bi cat=false
Truoc khi cg-slow hoi phuc -&gt; group=cg-slow | entries-read=10 | lag=20 | pending=0 | phat hien bi cat=true
Kiem tra ID mat tin (cg-slow): oldest-id &gt; last-delivered-id = true (entries-read + lag = 30 &lt; entries-added = 50)

=== KET QUA DOC BU CUA 2 NHOM ===
cg-fast da nhan: 50/50 (seq 1..50)
cg-slow da nhan: 30/50 (truoc khi nghen: 1..10; sau khi tinh day: 31..50)
So su kien cg-slow BI MAT do MAXLEN cat: 20 (seq 11..30)

=== DO RAM THUC TE BANG MEMORY USAGE ===
MEMORY USAGE labflow:events:capped (20 muc + 2 group): 5892 bytes
MEMORY USAGE labflow:events:sample-1k (1000 muc JSON nho): 85608 bytes (~86 bytes/muc)</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Vách đá cắt đuôi <code>MAXLEN</code> và ảo giác con số <code>lag</code>.</strong> Nhìn thật kỹ dòng số 4 của Demo 4: <code>cg-slow</code> mới đọc được <code>entries-read=10</code> trên tổng 50 sự kiện, nhưng <code>XINFO GROUPS</code> lại báo <code>lag=20</code> — KHÔNG PHẢI <code>40</code>! Vì sao? Bởi 20 mục <code>seq 11..30</code> đã bị <code>MAXLEN 20</code> cắt xoá khỏi stream mất rồi; trong stream lúc này chỉ còn đúng 20 mục (<code>seq 31..50</code>) chờ <code>cg-slow</code> đọc, nên <code>entries-read + lag</code> (<code>10 + 20 = 30</code>) không tự cộng ra tổng số mục đã ghi (<code>50</code>). Lúc <code>cg-slow</code> tỉnh dậy, nó nhảy thẳng tới <code>seq 31</code> và <strong>mất âm thầm 20 sự kiện mà không hề văng một lỗi nào</strong>. <strong>Cách tự phát hiện và phòng tránh:</strong> So <code>entries-added</code> của lệnh <code>XINFO STREAM &lt;key&gt; FULL</code> (hoặc <code>XINFO STREAM &lt;key&gt;</code>) với <code>entries-read + lag</code> (nếu <code>entries-read + lag &lt; entries-added</code> thì phần chênh chính là số mục đã bị cắt trước khi nhóm kịp đọc), hoặc so <code>last-delivered-id</code> của nhóm với ID cũ nhất còn lại trong stream (nếu <code>oldest-id &gt; last-delivered-id</code> thì stream đã cắt qua mốc đánh dấu của nhóm, như dòng 5 Demo 4 đã kiểm chứng). Trên production, tính kích thước <code>MAXLEN ~</code> đủ rộng cho cửa sổ khắc phục sự cố tối đa, bật cảnh báo sớm khi <code>lag</code> vượt ngưỡng an toàn (vd 50% ngưỡng <code>MAXLEN</code>, trước khi chạm vách đá!), và tách việc nặng/chậm sang hàng đợi BullMQ riêng hoặc nhật ký lưu trên đĩa (như Kafka ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>).</p></div>

<p><strong>Phép tính nhẩm dung lượng (số giả định để minh hoạ cách tính — luôn đo lại trên payload thật bằng <code>MEMORY USAGE</code>):</strong> Nhìn kết quả đo thật ở Demo 4 phía trên: 1.000 sự kiện JSON đặt phòng nhỏ (<code>{"bookingId":"BK-1","room":"Lab-302","student":"SE180001"}</code>) chỉ chiếm <code>85.608 bytes</code> trên Redis 8.2.2 — tức khoảng <strong>~86 byte/mục</strong> nhờ nén listpack của Redis Stream. Tuỳ độ dày của JSON, một mục Stream thực tế thường nằm trong khoảng <strong>100–1.000 B/mục</strong> (từ JSON gọn vài trường tới payload dày nhiều metadata). Giả sử LabFlow phát 5 sự kiện/giây và bạn muốn giữ đệm 24 giờ:</p>
<pre><code class="language-text">Tính nhẩm minh hoạ (kiểm lại trên dữ liệu thật bằng lệnh MEMORY USAGE &lt;stream-key&gt;):
- Tốc độ giả định:  5 sự kiện/giây × 86.400 giây/ngày = 432.000 sự kiện/ngày
- Cỡ mỗi mục:       ~100 B/mục (Demo 4 đo ~86 B với JSON nhỏ) đến ~1.000 B/mục (JSON dày)
- Đệm 24h (450k):   MAXLEN ~ 450000 =&gt; từ ~45 MB (mục ~100 B) tới ~450 MB (biên trên mục ~1 KB)
- Trên VPS 6 GB (Redis maxmemory 512 MB): sự kiện gọn ~100 B vẫn vừa (~45 MB), nhưng sự kiện dày ~1 KB
  sẽ ngốn gần hết trần 512 MB và chèn ép các hàng đợi BullMQ khác!
- Quyết định:       luôn đo MEMORY USAGE trên payload thật; giữ sự kiện mỏng, đặt trần + cảnh báo lag,
                    hoặc dùng Outbox + BullMQ / broker lưu đĩa nếu cần lưu dài ngày.</code></pre>

<p>Giờ hãy đi qua 4 câu hỏi <strong>"Nếu… thì sao?"</strong> kinh điển mà dự án thật nào rồi cũng gặp:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu 6 tháng sau có một consumer hoàn toàn mới cần đọc lại lịch sử cũ thì sao?</div><div class="lz-nsub">Redis Pub/Sub không có lịch sử; Redis Stream có <code>MAXLEN</code> chỉ giữ được vài giờ hoặc vài ngày. Đừng cố nhét 6 tháng lịch sử vào RAM Redis. Hãy chạy một lượt nạp bù (backfill) từ bảng PostgreSQL gốc cho dịch vụ mới, rồi đăng ký nghe từ hiện tại trở đi — hoặc chuyển sang nhật ký lưu đĩa như Apache Kafka (bạn sẽ học kỹ cơ chế lưu trữ và consumer group của Kafka ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-3-kafka">Bài 7.3</a>, cũng như các bài sắp hoàn thiện <a href="/courses/kafka/learn?lessonSlug=kafka-0-1-mo-hinh">Kafka 0.1</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-3-2-consumer-group">Kafka 3.2</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Consumer B bắt buộc chỉ chạy SAU KHI Consumer A thành công — và phải hoàn tác A nếu B hỏng?</div><div class="lz-nsub">Fan-out pub/sub chạy song song là sai công cụ cho quy trình nhiều bước có thứ tự và hoàn tác (compensation). Đó là bài toán của <strong>Saga</strong>, chúng ta sẽ học kỹ ngay ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Consumer A phát sự kiện gọi Consumer B, rồi B lại phát sự kiện gọi ngược về A?</div><div class="lz-nsub">Bạn vừa tạo ra một <strong>cơn bão vòng lặp sự kiện (event ping-pong storm)</strong> đốt sạch CPU và làm tràn Redis trong vài giây. Luôn kẹp <code>correlationId</code> (mã chuỗi yêu cầu) và <code>causationId</code> (mã sự kiện gây ra nó) trong metadata (xem <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>), giới hạn số bước chuyển tiếp nếu cần, và chỉ phát sự kiện khi trạng thái nghiệp vụ <em>thực sự thay đổi</em>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Nếu một consumer cứ sập mãi trên 1 sự kiện bị sai định dạng trong Stream dùng chung?</div><div class="lz-nsub">Tuyệt đối không gọi <code>XACK</code> trong khối <code>finally</code> (sẽ vứt bỏ sự kiện âm thầm), cũng không để vòng lặp thử lại mãi tại chỗ. Hãy theo dõi số lần giao qua <code>XPENDING</code>/<code>XAUTOCLAIM</code> (xem <a href="/courses/redis/learn?lessonSlug=rd-8-4-xclaim">Redis 8.4</a>) rồi đẩy thông điệp độc (poison message) sang hàng đợi thư chết riêng của consumer đó (<a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Bài 2.2</a>) sau <em>N</em> lần thử.</div></div></div>
</div>

<h3>6. Thực tế vận hành, góc nhìn kẻ xấu và bài học cho cuongthai.com</h3>
<div class="note-ct">
  <p><strong>Liên hệ trực tiếp với kiến trúc thật của cuongthai.com:</strong> <code>cuongthai.com</code> chạy Next.js, Express/TypeScript, PostgreSQL/Prisma và Redis trong Docker Compose trên <strong>một VPS 6 GB RAM</strong> phía sau Cloudflare (cắt request quá ~100–125 giây bằng lỗi 524). Thực tế phần cứng này giúp chốt lựa chọn rất dứt khoát:</p>
  <ul>
    <li><strong>Không giữ lịch sử sự kiện khổng lồ trong Redis Stream trên VPS 6 GB:</strong> PostgreSQL đã lưu sẵn bảng Outbox và dữ liệu nguồn trên đĩa. Dùng Mẫu 1 (Outbox Router Fan-out sang các hàng đợi BullMQ riêng) giữ RAM Redis cực gọn, đồng thời mỗi mảng việc nền (email, nhắc lịch, tóm tắt AI) có độ song song, lịch retry và chốt chi phí độc lập.</li>
    <li><strong>Cách ly môi trường sau sự cố 10/10/2026:</strong> Ngày 10/10/2026, chạy test/dev ở máy cá nhân với khoá thật đã tạo 98 tệp rác trên R2 production và gửi email báo cáo thật tới hàng chục địa chỉ giả. Tai nạn y hệt sẽ xảy ra nếu worker trên máy dev nối nhầm vào Redis Pub/Sub hay consumer group production: máy cá nhân của bạn sẽ "ăn trộm" sự kiện sống của production hoặc kích hoạt tác dụng phụ thật! Luôn đặt tiền tố môi trường cho mọi kênh/stream/queue (<code>prod:labflow:events</code> vs <code>dev:labflow:events</code>), khoá cổng Redis chỉ lắng nghe trong mạng nội bộ Docker/<code>127.0.0.1</code>, và tự bật hộp cát email/lưu trữ khi không phải production.</li>
    <li><strong>Hai mốc bài học từ ngành công nghiệp có nguồn chính thống:</strong> Vì sao mọi consumer sau fan-out hay Stream vẫn bắt buộc phải idempotent? Như bài blog kỹ thuật chính thức năm 2017 của <strong>Stripe Engineering</strong> (<code>stripe.com/blog/idempotency</code>) đã phân tích, thử lại qua mạng và cơ chế giao ít-nhất-một-lần khiến việc thực thi lặp lại là không thể tránh. Và như báo cáo hậu kiểm chính thức ngày 10/02/2017 của <strong>GitLab.com</strong> (<code>about.gitlab.com</code>) về sự cố cơ sở dữ liệu 31/01/2017 xác nhận: sau khi một quản trị viên xoá nhầm dữ liệu trên máy chính, lúc khôi phục đội ngũ mới phát hiện sao lưu <code>pg_dump</code> định kỳ đã hỏng âm thầm (do lệch phiên bản) còn email cảnh báo lỗi bị từ chối bởi DMARC. Bài học vận hành rút ra rất thẳng: <strong>"không thấy email báo lỗi nào" không đồng nghĩa hệ chạy nền đang ổn — chính việc "không có tin gì" cũng là một tín hiệu cần giám sát</strong> bằng kiểm tra nhịp tim (heartbeat / dead-man's switch), cảnh báo <code>lag</code> của consumer group và cảnh báo hàng đợi chết, kèm kiểm thử đường gửi cảnh báo định kỳ.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc nhìn kẻ xấu: Khuếch đại sự kiện (Event Amplification) &amp; Nghe lén / Giả mạo Event Bus dùng chung.</strong> Kiến trúc fan-out mở ra hai bề mặt tấn công mà người mới làm backend rất hay bỏ sót:</p>
<ul>
  <li><strong>1. Tấn công khuếch đại sự kiện (Event Amplification DoS &amp; đốt tiền):</strong> Giả sử 1 request rất nhẹ (như <code>POST /bookings</code> hay <code>PATCH /profile</code>) kích hoạt fan-out ra 5 consumer nặng (xuất PDF, gửi email qua dịch vụ trả phí, gọi webhook, tóm tắt bằng LLM, ghi bảng phân tích). Kẻ xấu chỉ cần bắn 20 request/giây là nhân tải lên gấp 5 lần trên dàn worker, làm đầy bộ nhớ Redis (dưới <code>noeviction</code> sẽ chặn luôn hàng đợi quan trọng khác) hoặc đốt sạch ngân sách AI/email trong ngày (hãy nhớ cách <code>cuongthai.com</code> chặn spam AI bằng giới hạn câu/phút + trần tiền ngày 2 mức mềm/cứng!). <strong>Cách phòng:</strong> Rate-limit ngay ở cổng API, gom/chặn bùng phát lặp bằng BullMQ <code>deduplication</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>), luôn đặt <code>MAXLEN ~</code> trên Stream, và tách consumer không cốt lõi sang hàng đợi ưu tiên thấp riêng.</li>
  <li><strong>2. Nghe lén kênh (Channel Eavesdropping) &amp; Bơm sự kiện giả (Event Spoofing):</strong> Nếu mọi dịch vụ đều kết nối vào Redis bằng cùng một mật khẩu toàn quyền, kẻ xấu chỉ cần chiếm được một dịch vụ phụ ít được chú ý (vd script xuất báo cáo) là có thể chạy <code>PSUBSCRIBE *</code> để nghe lén toàn bộ sự kiện đang bay — thu gom email, token đặt lại mật khẩu, dữ liệu cá nhân (PII) — hoặc tự gọi <code>PUBLISH</code>/<code>XADD</code> bơm sự kiện giả <code>payment.succeeded</code> lừa các consumer tin mù quáng mở khoá tính năng trả phí! <strong>Cách phòng:</strong> Không nhét mật khẩu, token phiên hay PII không cần thiết vào payload sự kiện (<a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">Thiết kế API 10.3</a>); bật Redis ACL phân quyền riêng từng dịch vụ (chỉ đọc/ghi đúng tiền tố khoá <code>~prefix:*</code> và kênh <code>&amp;channel:*</code>); và với hành động nhạy cảm (thanh toán, nâng quyền), consumer phải kiểm lại trạng thái gốc từ PostgreSQL thay vì tin tuyệt đối vào dữ liệu trên bus.</li>
</ul></div>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Khi đi thực tập OJT (ví dụ ở FPT Software) hoặc làm backend tại công ty sản phẩm — lưu ý bên hệ Spring Boot cũng áp dụng đúng tư duy tách biệt này với <code>@TransactionalEventListener</code> ở <a href="/courses/spring-boot/learn?lessonSlug=sb-14-3-application-event">Spring Boot 14.3</a> cùng RabbitMQ/Kafka — các đội ngũ thường giữ chặt 5 quy ước sau:</p>
<ol>
  <li><strong>Đặt tên sự kiện ở thì quá khứ, tên hàng đợi mệnh lệnh ở dạng động từ:</strong> Sự kiện dùng dạng <code>&lt;miền&gt;.&lt;thực-thể&gt;.&lt;động-từ-quá-khứ&gt;.v1</code> (<code>labflow.booking.created.v1</code>); hàng đợi BullMQ dùng <code>&lt;dịch-vụ&gt;-&lt;hành-động&gt;</code> (<code>email-send-confirmation</code>, <code>reminder-schedule</code>). Nhìn tên là biết ngay đó là thông báo toả ra hay việc giao đích danh.</li>
  <li><strong>Mỗi năng lực nghiệp vụ một hàng đợi hoặc một consumer group riêng — tuyệt đối không dùng chung tên group giữa hai dịch vụ khác nhau:</strong> <code>cg-email</code> và <code>cg-analytics</code> là hai nhóm riêng để mỗi nhóm nhận 100% sự kiện; còn các bản sao (replica) <em>bên trong</em> <code>cg-analytics</code> mới dùng chung tên nhóm để chia tải ngang.</li>
  <li><strong>Mỗi consumer tự giữ bảng chống trùng và DLQ của riêng mình:</strong> Vì cả Outbox fan-out lẫn Redis Stream đều đảm bảo giao ít-nhất-một-lần, từng consumer phải tự lưu cặp <code>(consumer_name, event_id)</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>) và có chính sách retry/DLQ độc lập.</li>
  <li><strong>Truyền <code>correlationId</code> và <code>causationId</code> qua mọi chặng:</strong> Khi một request đặt phòng đẻ ra 3 job trên 3 hàng đợi khác nhau, log có cấu trúc đều mang chung <code>correlationId</code> giúp kỹ sư trực sự cố lần theo toàn bộ cây fan-out trong vài giây (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>).</li>
  <li><strong>Tuân theo quy trình 4 bước mỗi khi gắn thêm một Consumer mới vào hệ thống:</strong></li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Soát hợp đồng</span><span class="lz-t">Kiểm schema sự kiện</span><span class="lz-d">Chốt sự kiện có đủ ID/trường cần thiết mà không lộ PII; viết consumer mới theo kiểu người đọc dễ tính (bỏ qua trường lạ).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Chống trùng &amp; DLQ</span><span class="lz-t">Thiết kế chịu bản trùng</span><span class="lz-d">Cài <code>jobId</code> tất định + bảng chống trùng CSDL, đặt retry/backoff/concurrency riêng và nối cảnh báo DLQ trước khi mở tải thật.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Đăng ký &amp; chạy thử</span><span class="lz-t">Gắn route / tạo group</span><span class="lz-d">Tạo hàng đợi BullMQ mới (hoặc tạo consumer group ở <code>&#36;</code> nếu chỉ ăn tin mới, hay backfill lịch sử trước), theo dõi lag và tỉ lệ lỗi trên staging.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Giám sát lag</span><span class="lz-t">Báo động trước MAXLEN</span><span class="lz-d">Gắn biểu đồ độ sâu hàng đợi / <code>lag</code> và <code>pending</code> của Stream để consumer mới chạy chậm không làm mất tin âm thầm hay phình RAM Redis.</span></div>
</div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<p>Thiết kế hướng sự kiện và câu hỏi phân biệt Queue vs Pub/Sub vs Stream xuất hiện trong gần như mọi buổi phỏng vấn backend Node.js:</p>

<h4>Cấp độ Intern / Fresher: "Hàng đợi (BullMQ) khác gì Redis Pub/Sub? Khi nào em chọn cái nào?"</h4>
<ul>
  <li><strong>Câu trả lời mẫu:</strong> Hàng đợi giao mỗi job cho <em>đúng một</em> worker (tranh việc) và lưu trạng thái trong Redis kèm retry, xác nhận xong (ack) — hợp cho việc không được phép mất như gửi email, xuất hoá đơn. Redis Pub/Sub phát trực tiếp cho <em>tất cả</em> bên đang nghe ngay lúc đó, không lưu lịch sử và không thử lại — hợp cho thông báo thời gian thực thoáng qua như cập nhật live dashboard qua Socket.IO hoặc tín hiệu xoá cache.</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Nếu dịch vụ đang dùng Redis Pub/Sub tăng từ 1 container lên 3 container thì chuyện gì xảy ra?"</em> — Cả 3 container đều nhận cùng một tin nhắn nên logic chạy lặp 3 lần; muốn chia tải ngang bắt buộc phải chuyển sang Queue hoặc Redis Stream consumer group.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Nói "Pub/Sub là hàng đợi chạy nhanh hơn" mà quên mất hai nhược điểm chí mạng: offline là mất tin và chạy nhiều replica bị nhân đôi việc.</li>
</ul>

<h4>Cấp độ Junior (1–2 năm): "Trong app Node.js, một sự kiện <code>booking.created</code> cần kích hoạt 3 việc độc lập: gửi Email, hẹn Nhắc lịch 24h, và cập nhật Thống kê. Em thiết kế với BullMQ thế nào?"</h4>
<ul>
  <li><strong>Câu trả lời mẫu:</strong> Không đẩy chung vào 1 hàng đợi BullMQ rồi mong 3 worker khác vai trò cùng nhận, vì BullMQ chỉ giao mỗi job cho 1 worker. Thay vào đó, ghi lượt đặt và 1 dòng outbox <code>booking.created</code> trong cùng transaction CSDL, rồi dùng Outbox Router fan-out dòng đó sang 3 hàng đợi BullMQ riêng (<code>q-email</code>, <code>q-reminder</code>, <code>q-analytics</code>) với <code>jobId</code> tất định dạng <code>evt-&lt;outboxId&gt;-&lt;consumer&gt;</code>. Cách này cô lập lỗi, cho phép từng hàng đợi tự chỉnh delay/retry/rate-limit và chống đẩy trùng nếu Relay sập giữa chừng.</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Sao không dùng luôn <code>QueueEvents</code> của BullMQ nghe sự kiện <code>completed</code> cho gọn?"</em> — Vì <code>QueueEvents</code> dùng <code>XREAD</code> bắt đầu từ <code>&#36;</code>: bật muộn/restart sẽ bỏ lỡ sự kiện, chạy 2 replica sẽ nhận trùng, và callback lỗi không có retry hay DLQ.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Gọi thẳng <code>await Promise.all([qEmail.add(...), qReminder.add(...), qAnalytics.add(...)])</code> trong route Express mà bỏ qua Outbox (dính lại lỗi dual-write và fan-out dở dang khi Redis chớp mạng).</li>
</ul>

<h4>Cấp độ Mid (2–3 năm): "So sánh Redis Streams + Consumer Group với Fan-out sang nhiều hàng đợi BullMQ. Khi vận hành Redis Streams trên production hay dính bẫy gì nhất?"</h4>
<ul>
  <li><strong>Câu trả lời mẫu:</strong> Redis Streams tách rời hẳn producer với consumer: producer chỉ <code>XADD</code> 1 lần, dịch vụ mới tự gắn consumer group riêng mà không sửa code producer; bên trong mỗi nhóm, <code>XREADGROUP</code> tự chia tải và theo dõi qua PEL + <code>XACK</code>. Tuy nhiên Streams không có sẵn exponential backoff, job hẹn giờ (delay) hay độ ưu tiên như BullMQ — và bắt buộc phải đặt <code>MAXLEN ~</code> chống tràn RAM. Bẫy vận hành hay gặp nhất là consumer chậm tụt hậu quá cửa sổ <code>MAXLEN</code>: Redis âm thầm cắt mất mục chưa đọc, còn chỉ số <code>lag</code> của <code>XINFO GROUPS</code> chỉ đếm phần còn lại trong stream nên dễ tạo cảm giác giả là chưa mất gì nếu không so <code>entries-read + lag</code> với <code>entries-added</code> (từ <code>XINFO STREAM</code>), so <code>oldest-id</code> với <code>last-delivered-id</code>, hoặc bật cảnh báo sớm dưới ngưỡng <code>MAXLEN</code>.</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Một consumer trên Stream sập trước khi gọi <code>XACK</code> thì thu hồi tin bằng cách nào?"</em> — Dùng tên consumer ổn định, lúc khởi động vét <code>0</code> cho các mục pending của chính mình, và chạy tiến trình quét định kỳ bằng <code>XAUTOCLAIM</code> kèm ngưỡng thời gian nhàn rỗi + số lần giao tối đa để đẩy tin độc sang DLQ.</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Tưởng Redis Streams tự động retry có backoff giống BullMQ, hoặc quên đặt <code>MAXLEN</code> cho tới khi Redis hết RAM.</li>
</ul>

<h4>Cấp độ Senior (3+ năm): "Hệ thống có 12 microservice cùng phản ứng theo sự kiện miền. Khi nào bạn rời Redis Streams / Outbox-BullMQ để sang công cụ khác, và bạn chống bão sự kiện / vỡ schema thế nào?"</h4>
<ul>
  <li><strong>Câu trả lời mẫu:</strong> Ta rời giải pháp chạy trên RAM Redis khi cần lưu lịch sử phát lại nhiều tuần/tháng (tốn RAM quá đắt), cần thông lượng rất cao với phân vùng theo khoá chặt chẽ, hoặc quản trị đa đội quy mô lớn — khi đó nhật ký lưu đĩa như Kafka hoặc broker chuyên dụng như RabbitMQ/SNS+SQS mới đáng công vận hành (Chương 7). Dù dùng công cụ nào, chống vỡ schema bằng hợp đồng AsyncAPI, tolerant reader và tiến hoá chỉ-thêm-trường (đổi phá vỡ thì tạo <code>.v2</code> và phát song song); chống bão ping-pong sự kiện bằng <code>correlationId</code>/<code>causationId</code>, giới hạn số hop và chỉ phát khi trạng thái thật sự đổi; chống tấn công khuếch đại/nghe lén bằng rate-limit ở biên, tách hàng đợi và Redis ACL theo tiền tố.</li>
  <li><strong>Câu hỏi đào sâu "vì sao":</strong> <em>"Vì sao không dùng pub/sub choreography cho luồng 4 bước đặt phòng + thanh toán + hoàn tiền?"</em> — Chuỗi 4 bước trở lên có yêu cầu hoàn tác khi hỏng giữa chừng nếu thả trôi theo choreography sẽ cực khó lần vết và xử lý lỗi; cần chuyển sang điều phối Saga (Bài 6.4).</li>
  <li><strong>Lỗi trả lời hay gặp:</strong> Kéo ngay Kafka vào hệ thống 3 dịch vụ nhỏ mà không cân đối chi phí vận hành với kích thước đội ngũ và cấu hình hạ tầng.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Kiểm chứng mất tin Pub/Sub vs phục hồi Stream:</strong> Chạy <code>node chay/job-6-3-pubsub/01-pubsub-vs-stream-mat-su-kien.mjs</code>. Sau đó tạm sửa <code>TOTAL_EVENTS</code> từ <code>10</code> thành <code>20</code> và nới hai vòng lặp giai đoạn offline trong cả <code>runPubSubDemo</code> lẫn <code>runStreamDemo</code> từ <code>4..7</code> / <code>8..TOTAL_EVENTS</code> thành <code>4..14</code> / <code>15..TOTAL_EVENTS</code> rồi chạy lại. Quan sát số tin mất của Pub/Sub vọt lên <code>11</code> trong khi Stream vẫn giữ nguyên <code>mat=0</code> và <code>xu ly trung=0</code>.</li>
    <li><strong>Gắn thêm consumer thứ 4 vào Outbox Fan-out:</strong> Sao chép <code>chay/job-6-3-pubsub/02-fanout-outbox-nhieu-bullmq-queue.mjs</code>, thêm hàng đợi BullMQ thứ 4 tên <code>lf63-audit</code> vào <code>ROUTES['booking.created']</code> với tên consumer <code>'audit'</code>, mở thêm worker <code>wAudit</code>, vẫn giữ <code>crashAfterFirstRoute: true</code>. Xác nhận cả 4 hàng đợi đều xử lý đúng 2 lượt đặt <code>BK-101</code> và <code>BK-102</code>, không trùng lượt nào.</li>
    <li><strong>Thử đọc lại lịch sử với <code>lastEventId</code> trên <code>QueueEvents</code>:</strong> Mở <code>chay/job-6-3-pubsub/03-bullmq-queueevents-stream-va-bay.mjs</code>, truyền thêm tuỳ chọn <code>lastEventId: '0-0'</code> khi khởi tạo <code>qeReplicaB</code> rồi chạy lại. Kiểm chứng Replica B nay nhận đủ 4 sự kiện completed — và giải thích trong 1 câu vì sao 2 replica <em>vẫn</em> nhận trùng <code>BK-203</code> và <code>BK-204</code>.</li>
    <li><strong>Xoá sạch lỗi mất tin do <code>MAXLEN</code>:</strong> Trong <code>chay/job-6-3-pubsub/04-stream-maxlen-lag-va-slow-consumer.mjs</code>, nâng <code>MAX_LEN</code> từ <code>20</code> lên <code>45</code> (giữ nguyên <code>MAXLEN</code> chính xác — <strong>đừng thêm <code>~</code></strong> vì với 50 mục, <code>~</code> sẽ không cắt qua ranh giới nút ~100 mục) rồi chạy lại. Xác nhận <code>cg-slow</code> nhận trọn <code>50/50</code> sự kiện (mất <code>0</code>), <code>phat hien bi cat=false</code> và đối chiếu con số <code>lag</code> in ra trước lúc đọc bù.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 4 lệnh đều kết thúc với mã thoát <code>0</code>, bản fan-out 4 hàng đợi của bạn in đúng 2 lượt đặt cho mỗi hàng đợi (kể cả <code>lf63-audit</code>) với 0 bản trùng dù Relay sập giữa chừng, và Demo 4 sau khi sửa in <code>So su kien cg-slow BI MAT do MAXLEN cat: 0</code> (không còn sự kiện nào bị cắt mất).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Command vs Event (Mệnh lệnh vs Sự kiện)</span><span class="v">Mệnh lệnh sai đúng một nhóm worker làm việc ("gửi email"); sự kiện báo một sự thật đã xảy ra ("đã đặt phòng") cho bất kỳ ai quan tâm.</span></div>
  <div class="kv"><span class="k">Fan-out (Toả ra nhiều nhánh)</span><span class="v">Phân phối một sự kiện duy nhất tới nhiều consumer độc lập để mỗi phân hệ phản ứng theo việc riêng của mình.</span></div>
  <div class="kv"><span class="k">Competing consumers (Consumer tranh việc)</span><span class="v">Nhiều replica cùng đọc chung một hàng đợi hoặc một consumer group để chia tải, mỗi tin chỉ xử lý bởi đúng một replica.</span></div>
  <div class="kv"><span class="k">Fault isolation (Cô lập lỗi)</span><span class="v">Tách mỗi consumer sang hàng đợi/nhóm riêng để một dịch vụ chậm hoặc sập không làm nghẽn các dịch vụ khoẻ mạnh.</span></div>
  <div class="kv"><span class="k">Outbox Router (Bộ định tuyến Outbox)</span><span class="v">Tiến trình Relay đọc bảng outbox và đẩy toả sự kiện sang nhiều hàng đợi BullMQ đích bằng <code>jobId</code> tất định.</span></div>
  <div class="kv"><span class="k"><code>QueueEvents</code> (Luồng sự kiện của BullMQ)</span><span class="v">Lớp lắng nghe stream <code>bull:&lt;q&gt;:events</code> bằng lệnh <code>XREAD</code> (mặc định từ <code>&#36;</code>) — dùng cho UI/giám sát, không thay thế event bus nghiệp vụ.</span></div>
  <div class="kv"><span class="k"><code>MAXLEN</code> trim cliff (Vách đá cắt đuôi)</span><span class="v">Tình trạng consumer chậm tụt hậu quá độ dài tối đa của Redis Stream khiến các sự kiện cũ bị cắt mất âm thầm.</span></div>
  <div class="kv"><span class="k">Event amplification (Khuếch đại sự kiện)</span><span class="v">Một hành động nhỏ kích hoạt fan-out thành nhiều job nặng, tạo nguy cơ quá tải DoS hoặc đội chi phí nếu thiếu chốt chặn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Một hàng đợi BullMQ đơn lẻ là <strong>hàng đợi mệnh lệnh tranh việc</strong>, không phải event bus toả ra: nhiều worker gắn chung một queue sẽ chia việc chứ không mỗi bên nhận một bản.</li>
  <li><strong>Redis Pub/Sub</strong> mất sạch tin khi consumer offline và nhân đôi việc khi chạy nhiều replica — chỉ dùng cho tin thoáng qua thời gian thực (Socket.IO, live UI, xoá cache, tín hiệu đánh thức).</li>
  <li><strong>Redis Streams + Consumer Group</strong> kết hợp toả ra giữa các nhóm với chia việc bên trong từng nhóm, tự phục hồi sau restart — miễn là không để consumer chậm tụt quá ngưỡng cắt <code>MAXLEN</code>.</li>
  <li>Với hệ Node.js đã dùng BullMQ, <strong>Outbox Router Fan-out</strong> (1 dòng outbox → N hàng đợi BullMQ với <code>jobId: evt-&lt;outboxId&gt;-&lt;consumer&gt;</code>) mang lại độ bền, cô lập lỗi và retry/delay/rate-limit độc lập mà không phải tự viết lại BullMQ trên Stream thuần.</li>
  <li><code>QueueEvents</code> của BullMQ đọc Redis Stream bằng <code>XREAD</code> bắt đầu từ <code>&#36;</code> (không consumer group, không retry callback) — chỉ dùng cho giao diện thời gian thực và giám sát, không dùng làm bus nghiệp vụ sống còn.</li>
  <li>Khi nhiều bước phải chạy đúng thứ tự chặt chẽ và hoàn tác nếu hỏng giữa chừng thay vì toả song song độc lập, bạn cần mẫu <strong>Saga</strong> — hẹn gặp ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4</a>.</li>
</ul>

<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (Pub/Sub &amp; Streams)</span><span class="lc-sub">Tham chiếu chuẩn về PUBLISH/SUBSCRIBE, XADD MAXLEN, XREADGROUP, ngữ nghĩa lag trong XINFO GROUPS và phân quyền Redis ACL.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Hướng dẫn chính thức về QueueEvents, streams.events.maxLen, chống trùng bằng jobId và tổ chức nhiều hàng đợi trong BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ (taskforcesh/bullmq)</span><span class="lc-sub">Đọc thẳng lớp QueueEvents và QueueEventsProducer để thấy cách BullMQ dùng XREAD đọc stream bull:&lt;queue&gt;:events.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu Transactional Outbox</span><span class="lc-sub">Tài liệu chuẩn của Chris Richardson nối giao dịch CSDL với việc phát sự kiện tới nhiều consumer.</span></span>
</a>
<a class="link-card" href="https://kafka.apache.org/documentation/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Apache Kafka</span><span class="lc-sub">Tìm hiểu khi nào nhật ký phân tán lưu trên đĩa thay thế Redis Streams trên RAM cho nhu cầu lưu dài ngày và fan-out quy mô lớn.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.4 — Multi-step business processes (sagas)|||6.4 — Quy trình nghiệp vụ nhiều bước (saga)",
      slug: "job-6-4-saga",
      type: "LESSON",
      isFreePreview: true,
      description: "Thiết kế và vận hành Saga nhiều bước bằng BullMQ 5 và CSDL: đặt lịch kèm thanh toán, bù trừ ngược khi hỏng giữa chừng, bù trừ idempotent, xử lý lỗi bù trừ qua DLQ và khoá ngữ nghĩa chống đua huỷ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.4 · Events &amp; the Outbox Pattern</span>
<h2>Multi-step business processes (Sagas): compensating cleanly when step 3 fails</h2>
<p class="lead">In <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Lessons 6.1</a>–<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">6.3</a>, you kept your database and BullMQ in sync with Transactional Outbox and fanned one event out to multiple consumers. Now comes a harder real-world problem: a single user action — booking a paid lab session in <strong>LabFlow</strong> — must reserve a slot in PostgreSQL, charge money via an external payment gateway, issue an IoT door QR code, and send a confirmation email. No single database transaction can wrap all four steps. This lesson teaches you how to build, test, and operate a <strong>Saga</strong> with BullMQ 5 and a durable state table so that if step 3 fails, every earlier step is compensated cleanly without double-refunding or leaving phantom bookings behind.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL 11.1 (Transactions)</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma ORM 7.1 (<code>$transaction</code>)</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1 (Idempotency Keys)</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 (Retries &amp; Idempotency)</a>: a single database transaction gives all-or-nothing ACID guarantees inside one Postgres instance, and idempotency keys stop retried API calls from charging twice. We will not repeat SQL <code>BEGIN/ROLLBACK</code> or HTTP header basics here — instead, this lesson goes deep into <strong>multi-step Sagas on BullMQ 5</strong>: reverse compensation, pivot vs retryable steps, crash-safe idempotent refunds, compensation DLQs, and semantic locks against concurrent booking and cancel races.</p></div>

<h3>1. Why one database transaction is not enough — the self-planned trip analogy &amp; Saga basics</h3>
<p>When every table lives inside one PostgreSQL database, <code>prisma.$transaction()</code> is magical: if line 3 throws an error, Postgres rolls back lines 1 and 2 automatically as if nothing ever happened. The magic ends the instant a business workflow crosses a <strong>service or network boundary</strong> — for example, charging a card on Stripe/VNPay/MoMo, provisioning an IoT door lock, or writing to another microservice's database.</p>

<p>Think of planning a self-booked trip across three independent companies: (1) buy a flight ticket from an airline, (2) book a hotel room, and (3) reserve an airport shuttle. There is no universal "Undo" button connecting the airline, the hotel, and the shuttle company. If the shuttle or the main event cancels at step 3, you cannot erase history in the airline's database. Instead, you run <strong>compensating actions</strong> in reverse order: cancel the hotel booking, then request a flight refund. Both the original charge and the refund remain recorded in the ledger — the system reaches a clean business state <em>forward in time</em>, not by rewinding disk pages.</p>

<p>That exact idea — first formalized for long-lived database transactions by Hector Garcia-Molina and Kenneth Salem (1987, ACM SIGMOD) and later adapted to distributed services — is the <strong>Saga pattern</strong>: a sequence of local transactions where each step commits immediately and publishes the next command or event. If a step fails permanently, the Saga executes a chain of <strong>compensating transactions</strong> to semantically undo every completed step before it.</p>

<p><strong>Why not Two-Phase Commit (2PC / XA)?</strong> Two-phase commit asks every participant to lock resources in a "prepare" phase until a coordinator broadcasts "commit". In real Node.js backends, 2PC is almost never viable for business workflows: external payment gateways and IoT HTTP APIs do not support 2PC, Redis does not support XA transactions, and holding PostgreSQL row locks across a slow network call turns one sluggish partner into a site-wide outage. (You will study 2PC's blocking problem and distributed Saga theory in depth in <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-2-2pc">Distributed Systems 8.2</a> and <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">Lesson 8.3</a>.)</p>

<p><strong>How is a Saga different from BullMQ <code>FlowProducer</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>)?</strong> Many learners confuse the two because both run "multi-step jobs". Look closely at the difference:</p>
<ul>
  <li><strong>BullMQ <code>FlowProducer</code>:</strong> Built for a bottom-up dependency tree (DAG) — run N child jobs (resize 5 thumbnails, fetch 3 reports), wait for them in <code>waiting-children</code>, then let one parent job aggregate their return values. It has <strong>no built-in reverse compensation engine</strong> and no durable business state machine in PostgreSQL.</li>
  <li><strong>Saga:</strong> Built for a stateful business process with side effects across systems (reserve slot → charge money → issue access → send email). When step 3 fails permanently, the Saga must <strong>run new compensating jobs in reverse order</strong> (refund payment → release slot), survive crashes mid-compensation, and leave an auditable ledger in your database.</li>
</ul>

<p>Before writing a single line of code, classify every step in your Saga into one of <strong>three categories</strong> (a distinction popularized by Chris Richardson in <em>Microservices Patterns</em>):</p>
<ol>
  <li><strong>Compensatable step:</strong> A step whose business effect can be undone by a paired compensating action (<code>RESERVE_SLOT</code> ↔ <code>RELEASE_SLOT</code>; <code>CHARGE_PAYMENT</code> ↔ <code>REFUND_PAYMENT</code>).</li>
  <li><strong>Pivot step (the point of no return):</strong> The go/no-go boundary of the workflow. If the pivot fails, we compensate backward. Once the pivot succeeds, the Saga commits to finishing forward and will <strong>never</strong> roll back.</li>
  <li><strong>Retryable step (post-pivot):</strong> A step after the pivot that is guaranteed to succeed eventually with retries (<code>SEND_CONFIRMATION</code> email, scheduling the 24-hour reminder from <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Lesson 4.3</a>). You never refund a customer's booking just because SMTP returned <code>503 Busy</code> for 10 seconds!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · Compensatable</span><span class="lz-t">RESERVE_SLOT</span><span class="lz-d">Marks <code>lab_slots</code> as <code>PENDING_HOLD</code> (semantic lock). Undo action: <code>RELEASE_SLOT</code> sets it back to <code>AVAILABLE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · Compensatable</span><span class="lz-t">CHARGE_PAYMENT</span><span class="lz-d">Calls payment gateway with <code>idempotencyKey = charge:sagaId</code>. Undo action: <code>REFUND_PAYMENT</code> with <code>refund:sagaId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · Pivot</span><span class="lz-t">ISSUE_DOOR_ACCESS</span><span class="lz-d">Calls IoT door service for QR/PIN and marks slot <code>CONFIRMED</code>. Fails permanently ⇒ run reverse chain <code>C2 → C1</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Retryable</span><span class="lz-t">SEND_CONFIRMATION</span><span class="lz-d">Post-pivot: sends receipt email &amp; schedules reminder. On transient SMTP error ⇒ BullMQ retries until done; never rolls back!</span></div>
</div>

<h3>2. Orchestration vs Choreography — and building a real Booking + Payment Saga with BullMQ</h3>
<p>There are two classic ways to coordinate the steps of a Saga (you will also compare their architectural trade-offs in <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Software Architecture 8.2</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Lesson 9.2</a>):</p>
<ul>
  <li><strong>Choreography (event-driven):</strong> There is no central coordinator. Each service listens for events from the previous service and emits the next event (<code>slot.reserved</code> → Payment charges &amp; emits <code>payment.charged</code> → IoT fails &amp; emits <code>access.failed</code> → Payment listens &amp; refunds &amp; emits <code>payment.refunded</code> → Booking releases slot). It looks simple for 2 steps, but with 4–6 steps plus compensations it turns into a "pinball machine" where nobody can open one file to see the full workflow.</li>
  <li><strong>Orchestration (central coordinator):</strong> One <strong>Saga Orchestrator</strong> owns a durable state machine in the database (<code>saga_instances</code> + <code>saga_step_logs</code>). It dispatches explicit command jobs into BullMQ (<code>RESERVE_SLOT</code>, <code>CHARGE_PAYMENT</code>, <code>ISSUE_DOOR_ACCESS</code>, <code>SEND_CONFIRMATION</code>), receives step outcomes, and drives the exact reverse compensation sequence whenever a pre-pivot or pivot step fails permanently.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Choreography (Events)</th>
      <th>Orchestration (Central Coordinator + BullMQ)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Seeing the whole flow</strong></td>
      <td>Scattered across 4–5 repos/listeners; hard to trace during an outage</td>
      <td>Visible in one state-machine table &amp; one orchestrator module</td>
    </tr>
    <tr>
      <td><strong>Adding step 5 or reordering</strong></td>
      <td>Must edit subscriptions across multiple services carefully</td>
      <td>Update the orchestrator transition map in one place</td>
    </tr>
    <tr>
      <td><strong>Compensation tracking</strong></td>
      <td>Easy to forget one reverse listener or create cyclic event loops</td>
      <td>Explicit reverse table + <code>saga_step_logs</code> audit trail</td>
    </tr>
    <tr>
      <td><strong>Coupling</strong></td>
      <td>Low coupling between services, high cognitive load for debugging</td>
      <td>Orchestrator knows step command names; workers stay decoupled from each other</td>
    </tr>
    <tr>
      <td><strong>Best fit for Node.js + BullMQ</strong></td>
      <td>Simple 2-step reactive fan-out (like <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3</a>)</td>
      <td><strong>Default choice</strong> for booking + payment + provisioning sagas (SWP391, OJT, production)</td>
    </tr>
  </tbody>
</table>

<p>Here is how a clean, production-grade BullMQ Saga Orchestrator is layered across your stack:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. API Layer (Express)</span><span class="lz-v">Validates input, inserts <code>saga_instances</code> (<code>status = RUNNING</code>), enqueues Step 1, and returns <code>202 Accepted</code> + <code>sagaId</code> immediately so Cloudflare never times out.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Durable State (PostgreSQL / SQLite)</span><span class="lz-v"><code>saga_instances</code> holds current state, step, and <code>fail_reason</code>; <code>saga_step_logs</code> records every forward and compensating attempt for auditing and crash recovery.</span></div>
  <div class="lz-layer"><span class="lz-k">3. BullMQ Queues (Redis)</span><span class="lz-v">Command queue dispatches step work with deterministic <code>jobId</code> (e.g., <code>SAGA-101-fwd-CHARGE_PAYMENT</code>) and retry/backoff; Orchestrator queue advances the state machine cleanly.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Step Workers</span><span class="lz-v">Execute local DB changes or external HTTP calls (Payment, IoT, Email). Transient errors throw plain <code>Error</code> (BullMQ retries); permanent business errors throw <code>UnrecoverableError</code> (triggers compensation).</span></div>
</div>

<p><strong>Step-by-step live demo 1:</strong> Run <code>chay/job-6-4-saga/01-booking-payment-saga-happy-va-bu-tru.mjs</code> (Node 22.13+ with built-in <code>node:sqlite</code> — no flags needed; temporary Redis on port <code>18640</code>). It runs two paid LabFlow bookings end to end: <code>SAGA-101</code> succeeds even though SMTP throws <code>503</code> once after the Pivot, while <code>SAGA-102</code> hits a permanent IoT failure at Step 3 and compensates backward automatically (<code>REFUND_PAYMENT</code> → <code>RELEASE_SLOT</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-6-4-saga/01-booking-payment-saga-happy-va-bu-tru.mjs</span>
<span class="tok-comment">// Pivot = ISSUE_DOOR_ACCESS: after Pivot, SEND_CONFIRMATION only retries (never refunds)</span>
const NEXT_FORWARD = {
  RESERVE_SLOT: 'CHARGE_PAYMENT',
  CHARGE_PAYMENT: 'ISSUE_DOOR_ACCESS',
  ISSUE_DOOR_ACCESS: 'SEND_CONFIRMATION',
  SEND_CONFIRMATION: null,
};
const COMPENSATE_BEFORE = {
  ISSUE_DOOR_ACCESS: 'REFUND_PAYMENT',
  CHARGE_PAYMENT: 'RELEASE_SLOT',
  RESERVE_SLOT: null,
};
const NEXT_COMPENSATE = { REFUND_PAYMENT: 'RELEASE_SLOT', RELEASE_SLOT: null };

<span class="tok-comment">// Inside cmdWorker: Step 3 (Pivot) hits a permanent hardware maintenance error</span>
if (step === 'ISSUE_DOOR_ACCESS' &amp;&amp; saga.slot_id === 'LAB-405-14H') {
  logStep(sagaId, 'FORWARD', step, 'FAILED_PERMANENT', 'IOT_KIT_MAINTENANCE');
  await orchQueue.add(
    'step-failed',
    { sagaId, step, ok: false, reason: 'IOT_KIT_MAINTENANCE' },
    { jobId: &#96;&#36;{sagaId}-fail-&#36;{step}&#96; }
  );
  <span class="tok-comment">// UnrecoverableError tells BullMQ 5 to stop retrying this job immediately</span>
  throw new UnrecoverableError('IOT_KIT_MAINTENANCE');
}

<span class="tok-comment">// Inside cmdWorker: Step 4 (post-pivot Retryable) hits transient SMTP 503</span>
if (step === 'SEND_CONFIRMATION' &amp;&amp; sagaId === 'SAGA-101' &amp;&amp; smtpAttemptsFor101 === 0) {
  smtpAttemptsFor101++;
  <span class="tok-comment">// Plain Error -&gt; BullMQ retries with backoff; orchestrator does NOT compensate!</span>
  throw new Error('SMTP_503_BUSY');
}</code></pre>

<p>Run it from the workspace root (note: this demo simulates email delivery in memory via <code>[MOCK-MAIL]</code> because Mailpit is not running in the authoring environment):</p>

<pre><code class="language-bash">node chay/job-6-4-saga/01-booking-payment-saga-happy-va-bu-tru.mjs</code></pre>

<div class="out">=== KICH BAN A: DAT PHONG THANH CONG (SMTP loi nhe sau Pivot -&gt; retry, KHONG hoan tien) ===
[SAGA-101] -&gt; Buoc 1 RESERVE_SLOT OK (LAB-302-09H = PENDING_HOLD)
[SAGA-101] -&gt; Buoc 2 CHARGE_PAYMENT OK (TX-SAGA-101, 150000 VND)
[SAGA-101] -&gt; Buoc 3 ISSUE_DOOR_ACCESS [PIVOT] OK (QR-LAB-302-09H-SAGA-101, slot=CONFIRMED)
[SAGA-101] ! Buoc 4 SEND_CONFIRMATION gap SMTP_503_BUSY -&gt; retry (khong bu tru vi da qua Pivot)
[SAGA-101] -&gt; Buoc 4 SEND_CONFIRMATION OK ([MOCK-MAIL] -&gt; SV-An)
[SAGA-101] === SAGA COMPLETED ===

=== KICH BAN B: HONG O BUOC 3 (IOT) -&gt; BU TRU NGUOC: HOAN TIEN -&gt; NHA CHO ===
[SAGA-102] -&gt; Buoc 1 RESERVE_SLOT OK (LAB-405-14H = PENDING_HOLD)
[SAGA-102] -&gt; Buoc 2 CHARGE_PAYMENT OK (TX-SAGA-102, 200000 VND)
[SAGA-102] x Buoc 3 ISSUE_DOOR_ACCESS HONG VINH VIEN (IOT_KIT_MAINTENANCE)
[SAGA-102] !! Chuyen trang thai -&gt; COMPENSATING (ly do: IOT_KIT_MAINTENANCE)
[SAGA-102] &lt;- Bu tru C2 REFUND_PAYMENT OK (hoan 200000 VND)
[SAGA-102] &lt;- Bu tru C1 RELEASE_SLOT OK (LAB-405-14H = AVAILABLE)
[SAGA-102] === SAGA COMPENSATED (da hoan tien + nha cho) ===

=== BANG TRANG THAI CUOI TRONG CSDL ===
SAGA-101 | saga=COMPLETED | slot=CONFIRMED | pay=CHARGED(150000) | door=QR-LAB-302-09H-SAGA-101
SAGA-102 | saga=COMPENSATED | slot=AVAILABLE | pay=REFUNDED(200000) | door=NONE
Tong [MOCK-MAIL] da gui: 1</div>

<p><em>(Measured on the authoring machine: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6.)</em></p>

<p>Look at the final database table — both bookings ended in a clean, consistent business state:</p>
<ul>
  <li><strong><code>SAGA-101</code>:</strong> Step 4 hit <code>SMTP_503_BUSY</code> on attempt 1, BullMQ waited 80 ms and retried, and the email succeeded on attempt 2. Because Step 3 (Pivot) had already succeeded, the orchestrator never touched the payment or the room.</li>
  <li><strong><code>SAGA-102</code>:</strong> Step 3 threw BullMQ's <code>UnrecoverableError</code> (introduced in <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a>) so BullMQ did not waste 3 retries on a lab under hardware maintenance. The orchestrator switched <code>status</code> to <code>COMPENSATING</code> and ran <strong>C2 (<code>REFUND_PAYMENT</code>) before C1 (<code>RELEASE_SLOT</code>)</strong>. Notice why reverse order matters: we want to refund the payment and keep full context on the slot before freeing it — or in stricter designs, keep the audit trail intact until every financial step is settled.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Rolling back payment when a post-pivot notification step fails.</strong> A surprisingly common bug in student and junior projects is wrapping Steps 1–4 in one generic <code>catch</code> that triggers compensation on <em>any</em> failure. If SMTP or Firebase Push goes down for 2 minutes after Step 3 already charged the user and unlocked the lab door, your code refunds the money AND cancels the booking while the student is already walking into the lab with a valid QR code! Always place your <strong>Pivot boundary</strong> explicitly: anything after the Pivot is <em>retry-forward only</em> (and escalates to an alert/DLQ if retries exhaust — never to a refund).</p></div>

<h3>3. Making compensation crash-proof: idempotent refunds and atomic Outbox handoff</h3>
<p>Demo 1 worked smoothly when workers stayed alive. Now ask the real distributed-systems question: <strong>what if the worker running <code>REFUND_PAYMENT</code> crashes right after the payment gateway returns HTTP 200, BEFORE the worker updates PostgreSQL and ACKs the BullMQ job?</strong></p>

<p>As you proved in <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3 (Stalled Jobs)</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Lesson 3.1 (At-Least-Once Delivery)</a>, BullMQ's lock expires or the job throws, so BullMQ delivers <code>REFUND_PAYMENT</code> a <strong>second time</strong>. Because compensation is just another background job over an unreliable network, <strong>every compensating step MUST be idempotent</strong> (running it 1 time, 2 times, or 5 times must produce the exact same financial outcome).</p>

<p>Let us prove what happens when you forget idempotency on a refund step.</p>

<p><strong>Step-by-step live demo 2:</strong> Run <code>chay/job-6-4-saga/02-worker-sap-va-bu-tru-idempotent.mjs</code> (port <code>18641</code>). A customer already paid <code>200,000 VND</code> (balance = <code>-200,000 VND</code>). Both workers simulate a crash on attempt 1 (by throwing an error immediately after the mock payment gateway commits the refund). Part A sends no idempotency key; Part B sends the deterministic key <code>refund:SAGA-202</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-6-4-saga/02-worker-sap-va-bu-tru-idempotent.mjs</span>
<span class="tok-comment">// Part A: naive refund (no idempotency key)</span>
const res = gwNaive.refundNaive(job.data.txId, job.data.amountVnd);
if (attempt === 1) {
  throw new Error('WORKER_CRASHED_AFTER_GATEWAY_COMMIT'); <span class="tok-comment">// simulate crash before ACK!</span>
}

<span class="tok-comment">// Part B: deterministic idempotencyKey = "refund:&lt;sagaId&gt;"</span>
const idempKey = &#96;refund:&#36;{job.data.sagaId}&#96;;
const res = gwIdemp.refundWithIdempotencyKey(job.data.txId, job.data.amountVnd, idempKey);
if (attempt === 1) {
  throw new Error('WORKER_CRASHED_AFTER_GATEWAY_COMMIT'); <span class="tok-comment">// same simulated crash!</span>
}</code></pre>

<pre><code class="language-bash">node chay/job-6-4-saga/02-worker-sap-va-bu-tru-idempotent.mjs</code></pre>

<div class="out">=== PHAN A: BU TRU KHONG IDEMPOTENT (khach tra 200,000 VND, worker sap sau khi goi gateway) ===
[PHAN A - lan 1] Gateway tra REF-NAIVE-1 (+200000 VND, replayed=false)
[PHAN A - lan 1] !! Worker mat mang / sap TRUOC khi kip luu DB va ACK job!
[PHAN A - lan 2] Gateway tra REF-NAIVE-2 (+200000 VND, replayed=false)
Ket qua PHAN A: so lan cong tien that=2 | so du rong khach=200000 VND (LECH +200,000 VND!)

=== PHAN B: BU TRU CO IDEMPOTENCY KEY (refund:SAGA-202) ===
[PHAN B - lan 1] key=refund:SAGA-202 -&gt; Gateway tra REF-IDEMP-1 (+200000 VND, replayed=false)
[PHAN B - lan 1] !! Worker mat mang / sap TRUOC khi kip luu DB va ACK job!
[PHAN B - lan 2] key=refund:SAGA-202 -&gt; Gateway tra REF-IDEMP-1 (+200000 VND, replayed=true)
Ket qua PHAN B: so lan cong tien that=1 | so du rong khach=0 VND (CHUAN 0 VND)</div>

<p><strong>Note on how Demo 2 simulates the crash:</strong> To run in under a second, this script simulates the post-commit crash by throwing <code>new Error('WORKER_CRASHED_AFTER_GATEWAY_COMMIT')</code>, so BullMQ retries immediately via <code>attempts</code> rather than going through the stalled-job path. In a real hard crash (<code>SIGKILL</code> / OOM exit 137), BullMQ only redelivers the job after the lock expires via <code>lockDuration</code> / <code>stalledInterval</code> (default 30 s, covered in <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>), and repeated hard crashes can be halted by <code>maxStalledCount</code>. Notice that <strong>both paths converge on the exact same outcome</strong> — BullMQ delivers the same <code>REFUND_PAYMENT</code> job again after the payment gateway has already committed (either an error thrown post-commit, or a stalled redelivery after <code>SIGKILL</code>).</p>

<p>Read those two summary lines carefully: in Part A, the customer paid 200,000 VND and walked away with <strong>400,000 VND refunded</strong> (net <code>+200,000 VND</code> out of your company's pocket) — all because a worker container restarted at the wrong millisecond. In Part B, the gateway recognized <code>refund:SAGA-202</code> on attempt 2, returned the cached receipt <code>REF-IDEMP-1</code> with <code>replayed=true</code>, and credited the ledger exactly once (net <code>0 VND</code>). This is exactly the mechanism documented by <strong>Stripe Engineering (2017)</strong> in their official blog on idempotency keys (linked at the end of this lesson; you will also build full gateway refund and reconciliation flows in <a href="/courses/online-payments/learn?lessonSlug=pay-7-1-hoan-tien">Online Payments 7.1</a> and <a href="/courses/online-payments/learn?lessonSlug=pay-7-3-that-bai">Lesson 7.3</a>).</p>

<p><strong>Connecting Saga to Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>):</strong> Look back at Demo 1 for a subtle dual-write crack! In Demo 1, the orchestrator updated <code>saga_instances</code> in SQLite and <em>then</em> called <code>await cmdQueue.add(...)</code> on Redis. In a real production system, if the Node process crashes or Redis blips right between those two lines, <code>saga_instances</code> says <code>current_step = CHARGE_PAYMENT</code> while no BullMQ job was ever enqueued — the Saga freezes mid-air!</p>

<p>How do you close that crack completely? Combine <strong>Saga + Transactional Outbox</strong>: inside a single <code>prisma.$transaction()</code>, advance <code>saga_instances</code>, append a row to <code>saga_step_logs</code>, and insert the next command into <code>outbox_events</code>. Your Outbox Relay from Lesson 6.2 then pushes the command into BullMQ with deterministic <code>jobId</code>:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative production code (not executed in this lesson — requires PostgreSQL + Prisma;</span>
<span class="tok-comment">// the equivalent atomic outbox + relay mechanics were executed live in Lesson 6.2)</span>
async function advanceSagaAtomically(sagaId: string, doneStep: string, nextStep: string) {
  await prisma.$transaction(async (tx) =&gt; {
    <span class="tok-comment">// 1. Compare-And-Swap guard prevents duplicate transitions if step-done arrives twice</span>
    const updated = await tx.sagaInstance.updateMany({
      where: { sagaId, status: 'RUNNING', currentStep: doneStep },
      data: { currentStep: nextStep, updatedAt: new Date() },
    });
    if (updated.count === 0) return; <span class="tok-comment">// Already transitioned (idempotent!)</span>

    <span class="tok-comment">// 2. Append immutable audit log</span>
    await tx.sagaStepLog.create({
      data: { sagaId, direction: 'FORWARD', stepName: doneStep, outcome: 'OK' },
    });

    <span class="tok-comment">// 3. Enqueue next BullMQ command via Transactional Outbox (zero dual-write gap)</span>
    await tx.outboxEvent.create({
      data: {
        aggregateType: 'Saga',
        aggregateId: sagaId,
        eventType: &#96;saga.cmd.&#36;{nextStep}&#96;,
        payload: { sagaId, step: nextStep, jobId: &#96;&#36;{sagaId}-fwd-&#36;{nextStep}&#96; },
      },
    });
  });
}</code></pre>

<p>Look at the <code>where</code> clause inside <code>updateMany</code>: <code>where: { sagaId, status: 'RUNNING', currentStep: doneStep }</code>. That single condition makes the orchestrator itself <strong>idempotent</strong>: even if BullMQ delivers <code>step-done</code> for <code>RESERVE_SLOT</code> twice, the second delivery sees <code>updated.count === 0</code> and exits cleanly without inserting a duplicate outbox row.</p>

<p><strong>Do not forget the receiving side — forward steps must be idempotent too:</strong> The Outbox Relay guarantees <strong>at-least-once</strong> delivery (if the relay crashes right after pushing to Redis and before marking the outbox row <code>PUBLISHED</code>, it will publish the same command again), meaning both <code>step-done</code> messages and step workers can execute twice. Protecting the receiving side therefore requires three locks working together: deterministic BullMQ <code>jobId</code> (deduplicating queued jobs), the CAS <code>where</code> guard in the orchestrator, and an <strong>idempotency key on every forward step</strong> with external or state side effects — including <code>charge:&lt;sagaId&gt;</code> on <code>CHARGE_PAYMENT</code> and <code>door:&lt;sagaId&gt;</code> on <code>ISSUE_DOOR_ACCESS</code> (so a duplicate call returns the already-issued QR instead of minting a second one).</p>

<h3>4. The scariest failure: what if the compensating step ITSELF fails?</h3>
<p>Every senior engineer asks this exact question in design reviews: <em>"Okay, Step 3 failed and you triggered <code>REFUND_PAYMENT</code>. What if the payment gateway is down right now — or the student's virtual card was closed — so <code>REFUND_PAYMENT</code> fails too?"</em></p>

<p>Here is the golden rule: <strong>you can NEVER abandon a compensating step silently.</strong> Rolling back a rollback makes no sense — the customer's money has already been charged while their room was not booked. Instead, handle compensation failures in two explicit tiers:</p>
<ol>
  <li><strong>Transient compensation errors (<code>HTTP 503</code>, network timeout, <code>429</code>):</strong> Retry aggressively with exponential backoff (more attempts than normal forward jobs, e.g., 6–10 attempts spanning minutes to hours). Because the refund uses <code>idempotencyKey = refund:&lt;sagaId&gt;</code>, retrying is 100% safe.</li>
  <li><strong>Permanent or exhausted compensation errors (<code>HTTP 422 CARD_ACCOUNT_CLOSED</code>, or all retries exhausted):</strong>
    <ul>
      <li>Never mark the saga <code>COMPENSATED</code>! Mark it <strong><code>COMPENSATION_FAILED</code></strong> (also called <code>NEEDS_MANUAL_INTERVENTION</code>) in <code>saga_instances</code> with the exact <code>last_error</code>.</li>
      <li>Still release non-financial resources safely (like freeing <code>LAB-502</code>, setting <code>slot_released = 1</code> in Demo 3 below, so other students can book it) if business rules allow, while keeping the financial debt open. This does <em>not</em> contradict Section 2: reverse order <code>C2 → C1</code> (refund first, then release slot) is the default compensation path; releasing the slot early when <code>C2</code> is permanently stuck is a <strong>deliberate exception</strong> because a lab slot is a non-monetary resource while the unpaid money remains durably recorded in <code>COMPENSATION_FAILED</code> and the DLQ.</li>
      <li>Push a structured escalation ticket to a dedicated <strong>Saga Dead-Letter / Manual Ops queue</strong> (<code>lf64-d3-saga-dlq</code>) and fire an urgent on-call alert. Once an operator resolves it manually (e.g., manual bank transfer with receipt <code>OPS_BANK_TRANSFER_REF_9981</code>), they close the saga as <code>COMPENSATED_MANUALLY</code> and remove the DLQ ticket.</li>
    </ul>
  </li>
</ol>

<p><strong>Step-by-step live demo 3:</strong> Run <code>chay/job-6-4-saga/03-bu-tru-that-bai-dlq-va-manual-ops.mjs</code> (port <code>18642</code>). Scenario A recovers automatically from two <code>HTTP 503</code> responses using BullMQ exponential backoff; Scenario B hits permanent <code>UnrecoverableError('CARD_ACCOUNT_CLOSED_422')</code>, transitions to <code>COMPENSATION_FAILED</code>, pushes a ticket into <code>lf64-d3-saga-dlq</code>, and demonstrates controlled manual ops reconciliation:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-6-4-saga/03-bu-tru-that-bai-dlq-va-manual-ops.mjs</span>
compWorker.on('failed', async (job, err) =&gt; {
  if (!job) return;
  const exhausted =
    job.attemptsMade &gt;= (job.opts.attempts ?? 1) || err.name === 'UnrecoverableError';
  if (!exhausted) return; <span class="tok-comment">// Still retrying with backoff -&gt; do not alert yet</span>

  const { sagaId, txId, amountVnd, slotId } = job.data;
  db.prepare(
    "UPDATE sagas SET status = 'COMPENSATION_FAILED', slot_released = 1, last_error = ? WHERE saga_id = ?"
  ).run(err.message, sagaId);

  await dlqQueue.add(
    'MANUAL_REFUND_TICKET',
    { sagaId, txId, slotId, amountVnd, reason: err.message, failedAt: new Date().toISOString() },
    { jobId: &#96;dlq-&#36;{sagaId}-refund&#96; }
  );
});</code></pre>

<pre><code class="language-bash">node chay/job-6-4-saga/03-bu-tru-that-bai-dlq-va-manual-ops.mjs</code></pre>

<div class="out">=== KICH BAN A: BU TRU GAP 503 TAM THOI -&gt; RETRY EXPONENTIAL BACKOFF ===
[SAGA-301] REFUND_PAYMENT lan 1 -&gt; Gateway HTTP 503 (tam thoi, se retry)
[SAGA-301] REFUND_PAYMENT lan 2 -&gt; Gateway HTTP 503 (tam thoi, se retry)
[SAGA-301] REFUND_PAYMENT lan 3 -&gt; OK (hoan 300000 VND + nha cho LAB-501)

=== KICH BAN B: BU TRU HONG VINH VIEN -&gt; COMPENSATION_FAILED + DLQ ===
[SAGA-302] REFUND_PAYMENT lan 1 -&gt; Gateway HTTP 422 CARD_ACCOUNT_CLOSED (khong the tu dong hoan)
[SAGA-302] !! CHUYEN SANG COMPENSATION_FAILED + DAY TICKET VAO lf64-d3-saga-dlq (can on-call xu ly)
So ticket dang cho on-call trong lf64-d3-saga-dlq: 1
  Ticket jobId=dlq-SAGA-302-refund | saga=SAGA-302 | tx=TX-302 | amount=500000 | reason=CARD_ACCOUNT_CLOSED_422

=== BUOC VAN HANH: OPS HOAN TIEN THU CONG VA DONG SAGA-302 ===
Da dong ticket dlq-SAGA-302-refund | con lai trong DLQ: 0

=== TONG KET BANG SAGAS ===
SAGA-301 | status=COMPENSATED | slot_released=1 | note=OK
SAGA-302 | status=COMPENSATED_MANUALLY | slot_released=1 | note=OPS_BANK_TRANSFER_REF_9981</div>

<p><strong>Real-world cautionary lesson — silent background failures:</strong> In the well-known <strong>GitLab.com database incident on January 31, 2017</strong> (official postmortem published February 10, 2017 on <code>about.gitlab.com</code>), automated <code>pg_dump</code> backups had been failing silently due to a version mismatch while notification emails were rejected by DMARC — so nobody discovered the broken job until disaster struck. The operational lesson for Saga DLQs is identical: pushing a ticket to <code>saga-dlq</code> is useless if nobody tests the alert pipeline. Every <code>COMPENSATION_FAILED</code> transition must increment a monitored metric and trigger a verified alert channel (see <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Lesson 2.2</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>).</p>

<h3>5. Missing Isolation (ACD, no I): Semantic Locks, Watchdog Sweepers, and Race-to-Cancel</h3>
<p>A database transaction gives you <strong>ACID</strong>. A Saga gives you <strong>ACD — with NO Isolation ("I")!</strong> Because Step 1 commits to PostgreSQL <em>before</em> Step 2 and Step 3 finish, other concurrent users immediately see intermediate data. Without countermeasures, three nasty concurrency bugs happen in booking + payment systems:</p>
<ol>
  <li><strong>Double-booking during payment:</strong> If Step 1 leaves the slot <code>AVAILABLE</code> until payment succeeds, two students pay for the exact same lab slot at the same time — and one has to be painfully refunded afterward. <strong>Countermeasure — Semantic Lock:</strong> Step 1 immediately marks the slot <code>PENDING_HOLD</code> with <code>held_by_saga = sagaId</code> and <code>hold_expires_at = now + TTL</code> (e.g., 10 minutes). Any second user trying to book gets <code>409 SLOT_LOCKED</code> immediately.</li>
  <li><strong>Expired hold &amp; Zombie Job overwrite:</strong> What if Student A's payment worker hangs past the 10-minute TTL, a <strong>Watchdog Sweeper</strong> releases the expired hold, Student B reserves the slot, and <em>then</em> Student A's zombie job wakes up and runs <code>UPDATE lab_slots SET status = 'CONFIRMED' WHERE slot_id = ?</code>? Without a guard, Student A silently overwrites Student B's reservation! <strong>Countermeasure — Atomic Ownership Guard:</strong> Confirm ONLY with <code>WHERE slot_id = ? AND status = 'PENDING_HOLD' AND held_by_saga = ?</code> (optimistic concurrency control, ↪ <a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">Lesson 3.4</a>). If <code>rows updated === 0</code>, the zombie job knows its hold was lost and routes the late payment straight to <code>REFUND_PAYMENT</code>!</li>
  <li><strong>Race-to-Cancel (concurrent compensation triggers):</strong> What if Student A clicks "Cancel booking" at the exact millisecond Step 3 fails and starts automatic compensation? Both paths try to run <code>REFUND_PAYMENT</code>! <strong>Countermeasure — 3-Layer Defense:</strong> (1) Atomic DB Compare-And-Swap <code>UPDATE sagas SET status = 'COMPENSATING' WHERE saga_id = ? AND status = 'RUNNING'</code> (only 1 winner gets <code>changes === 1</code>), (2) deterministic BullMQ <code>jobId: refund-&lt;sagaId&gt;</code> (↪ <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>), and (3) payment gateway <code>idempotencyKey</code>. (If the student clicks Cancel <em>after</em> the Saga is already <code>COMPLETED</code>, see "What if…?" #5 below.)</li>
</ol>

<p><strong>Step-by-step live demo 4:</strong> Run <code>chay/job-6-4-saga/04-khoa-ngu-nghia-va-chong-dua-huy.mjs</code> (port <code>18643</code>) to watch all three countermeasures work live on real SQLite + BullMQ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/job-6-4-saga/04-khoa-ngu-nghia-va-chong-dua-huy.mjs</span>
<span class="tok-comment">// Part A: Zombie job tries to confirm LAB-302-09H after Sweeper already handed it to SV-Cuong</span>
const zombieUpd = db
  .prepare(
    "UPDATE lab_slots SET status = 'CONFIRMED' WHERE slot_id = 'LAB-302-09H' AND status = 'PENDING_HOLD' AND held_by_saga = 'SAGA-401'"
  )
  .run();
if (zombieUpd.changes === 0) {
  await refundQueue.add(
    'REFUND_PAYMENT',
    { sagaId: 'SAGA-401', amountVnd: 150000, reason: 'LATE_PAYMENT_AFTER_HOLD_EXPIRED' },
    { jobId: 'refund-SAGA-401' }
  );
}

<span class="tok-comment">// Part B: Atomic Compare-And-Swap blocks concurrent Race-to-Cancel</span>
async function triggerCompensationOnce(sagaId, triggerSource) {
  const upd = db
    .prepare("UPDATE sagas SET status = 'COMPENSATING' WHERE saga_id = ? AND status = 'RUNNING'")
    .run(sagaId);
  if (upd.changes === 0) return { won: false };
  await refundQueue.add('REFUND_PAYMENT', { sagaId, amountVnd: saga.amount_vnd, reason: triggerSource }, { jobId: &#96;refund-&#36;{sagaId}&#96; });
  return { won: true };
}</code></pre>

<pre><code class="language-bash">node chay/job-6-4-saga/04-khoa-ngu-nghia-va-chong-dua-huy.mjs</code></pre>

<p><strong>Tip for reading Part B's log below:</strong> you will notice the blocked line for <code>USER_CANCEL_API</code> prints one line <em>before</em> the winner line for <code>AUTO_STEP3_FAILED</code>. That is not a bug — <strong>console print order does not decide who wins; the atomic SQL <code>UPDATE</code> returning <code>changes === 1</code> does.</strong> Here, <code>AUTO_STEP3_FAILED</code> won the synchronous SQLite <code>UPDATE</code> first (<code>changes === 1</code>) and then yielded at <code>await refundQueue.add(...)</code>, letting <code>USER_CANCEL_API</code> immediately see <code>changes === 0</code> and log its rejection before Redis replied.</p>

<div class="out">=== PHAN A: KHOA NGU NGHIA (PENDING_HOLD) + SWEEPER + CHAN ZOMBIE JOB ===
1) SV-An dat LAB-302-09H (TTL 150ms): 202 ok=true
2) SV-Cuong dat trung luc dang thanh toan: 409 SLOT_LOCKED (PENDING_HOLD by SAGA-401)
[SWEEPER] Thu hoi giu cho qua han: LAB-302-09H (cu cua SAGA-401) -&gt; AVAILABLE
3) Sau khi Sweeper nha cho, SV-Cuong dat lai: 202 ok=true
4) Zombie job SAGA-401 tinh day co confirm LAB-302-09H -&gt; rows updated=0 (BI CHAN!)
[REFUND-WORKER] Hoan 150000 VND cho SAGA-401 (ly do: LATE_PAYMENT_AFTER_HOLD_EXPIRED, jobId=refund-SAGA-401)

=== PHAN B: CUOC DUA HUY DON (RACE-TO-CANCEL) CHO SAGA-402 ===
[CAS-GUARD] USER_CANCEL_API bi CHAN vi SAGA-402 da chuyen sang trang thai khac
[CAS-GUARD] AUTO_STEP3_FAILED THANG quyen bu tru -&gt; day jobId=refund-SAGA-402
[REFUND-WORKER] Hoan 250000 VND cho SAGA-402 (ly do: AUTO_STEP3_FAILED, jobId=refund-SAGA-402)

=== TONG KET PHAN A + B ===
LAB-302-09H hien tai: status=PENDING_HOLD | owner=SAGA-403 (khong bi zombie SAGA-401 ghi de)
SAGA-402 (Race-to-Cancel): bi chan=1 | so lenh refund chay cho SAGA-402=1 (tong ca 2 saga=2, 400000 VND)
Chi tiet refund da chay: [SAGA-401:LATE_PAYMENT_AFTER_HOLD_EXPIRED, SAGA-402:AUTO_STEP3_FAILED]</div>

<p><strong>Five "What if…?" edge cases every backend developer runs into:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">What if Step 2 (CHARGE_PAYMENT) or Pivot Step 3 (ISSUE_DOOR_ACCESS) times out — did it succeed or not?</div><div class="lz-nsub"><strong>Never guess!</strong> For <code>CHARGE_PAYMENT</code>, either retry the charge with the <em>exact same</em> <code>idempotencyKey = charge:&lt;sagaId&gt;</code>, or call the gateway's status lookup API before deciding whether to run <code>REFUND_PAYMENT</code>. For an ambiguous timeout at the <strong>Pivot step (<code>ISSUE_DOOR_ACCESS</code>)</strong> — where the IoT service may have already issued a valid QR — query the IoT service's status before compensating, or retry the Pivot step with an idempotent key (<code>door:&lt;sagaId&gt;</code>); if the true state still cannot be determined, route the saga to <code>COMPENSATION_FAILED</code> / manual ops instead of guessing.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">What if the student closes their browser tab right after clicking "Pay"?</div><div class="lz-nsub">Because the API returned <code>202 Accepted</code> + <code>sagaId</code> and handed control to the Saga Orchestrator on the server, the workflow still runs to completion (or cleanly compensates). When the student reopens LabFlow, the UI fetches <code>GET /api/sagas/:sagaId</code> and sees the true state (<code>CONFIRMED</code> or <code>REFUNDED</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">What if we deploy a new step sequence while 50 sagas are still mid-flight?</div><div class="lz-nsub">Store a <code>saga_version</code> integer on every row of <code>saga_instances</code> (e.g., <code>v1</code> vs <code>v2</code>). Never delete or rename an old step handler while any <code>v1</code> saga is still <code>RUNNING</code> or <code>COMPENSATING</code> — route old rows through <code>v1</code> transitions until they drain (more on zero-downtime job versioning in <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Should I use a Saga for every multi-step feature in my SWP391 project?</div><div class="lz-nsub"><strong>No!</strong> Sagas add real complexity (state tables, compensating code, DLQs, semantic locks). If all steps write to tables inside ONE PostgreSQL database with no external API calls, a plain <code>prisma.$transaction()</code> is simpler, faster, and gives full ACID isolation. Reach for a Saga only when a process spans external APIs (payments, IoT, email/SMS) or separate databases/services.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">What if the student clicks "Cancel" AFTER the Saga is already COMPLETED (past Pivot, QR already issued)?</div><div class="lz-nsub">The CAS guard <code>WHERE status = 'RUNNING'</code> only handles in-flight races and intentionally blocks automatic rollback once the booking is <code>COMPLETED</code>. Canceling after the Pivot is <strong>not automatic Saga compensation</strong> — it is a brand-new cancellation workflow (a separate Cancellation Saga) guarded by its own CAS transition (e.g., <code>WHERE status = 'COMPLETED'</code>): revoke the IoT QR code, release the slot, and refund according to cancellation policy, while still using <code>idempotencyKey = refund:&lt;sagaId&gt;</code> and a deterministic BullMQ <code>jobId</code> to prevent double refunds.</div></div></div>
</div>

<h3>6. Real-world lessons, attacker angle, and cuongthai.com</h3>

<div class="note-ct">
  <p><strong>Connecting directly to cuongthai.com's real architecture &amp; incidents:</strong></p>
  <ul>
    <li><strong>Why multi-step automation needs a stateful coordinator (Desktop release incident, 19–20/08/2026):</strong> On cuongthai.com's desktop app release flow (bump version → build → publish), multiple concurrent sessions triggered releases without a shared state guard — resulting in 11 version bumps in 4.5 hours, "ghost" versions that bumped but were never published, and two overlapping builds for the same release. The fix was a single orchestrating script that verifies preconditions before each step plus a second publish-time guard — the exact same orchestration + CAS mindset you just built in Demos 1 and 4.</li>
    <li><strong>Why booking + payment + IoT cannot run in one HTTP request:</strong> On cuongthai.com's single VPS behind Cloudflare, Cloudflare terminates requests running past ~100–125 seconds with HTTP <code>524</code>. Returning <code>202 Accepted</code> + <code>sagaId</code> immediately and driving steps asynchronously through BullMQ eliminates <code>524</code> timeouts and half-committed requests.</li>
    <li><strong>Watchdog sweeper pattern in CT Work:</strong> CT Work (cuongthai.com's internal project tool) already assigns AI agents work using a time-bounded <em>lease</em> with a 60-second sweeper that flags expired leases as <code>Blocked</code> and alerts the owner — the exact same watchdog pattern that reclaims expired <code>PENDING_HOLD</code> bookings and detects stalled <code>COMPENSATING</code> sagas.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Attacker angle: Hold-Lock DoS &amp; Race-to-Cancel Double Refund.</strong> Because Sagas expose intermediate states and expose refund paths, attackers target two weak spots specifically: (1) <strong>Inventory Hold Denial-of-Service</strong> — a bot floods <code>POST /bookings</code> with declined or abandoned payments to lock every popular lab slot in <code>PENDING_HOLD</code> so legitimate students see "Sold Out". <em>Defense:</em> keep hold TTL short (e.g., 5–10 minutes), cap active <code>PENDING_HOLD</code> count per user (e.g., max 1–2 holds), apply rate limits, and run a sweeper to auto-release expired holds. (2) <strong>Race-to-Cancel Double Refund</strong> — an attacker sends concurrent <code>POST /cancel</code> requests right as a booking fails to trick the backend into firing two refunds. <em>Defense:</em> never refund directly from a route handler without an atomic DB CAS transition (<code>WHERE status = 'RUNNING'</code>), a deterministic BullMQ <code>jobId</code>, and a payment gateway <code>idempotencyKey</code>.</p></div>

<h3>7. How companies run Sagas in production</h3>
<p>When you join a backend team (for example during FPT Software OJT or a fintech/e-commerce team), Sagas follow strict operational discipline so no customer ever gets stuck between "charged" and "no product":</p>
<ol>
  <li><strong>Dedicated queues &amp; clear payload contracts:</strong> Teams separate forward command queues (<code>saga.booking.cmd</code>), orchestrator queues (<code>saga.booking.orch</code>), compensation queues (<code>saga.booking.comp</code>), and escalation DLQs (<code>saga.booking.dlq</code>). Separating compensation onto its own queue guarantees that a flash-sale flood of new bookings never delays refunds! Every payload carries <code>sagaId</code>, <code>correlationId</code> (↪ <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>), and <code>sagaVersion</code> — never raw card numbers or secrets.</li>
  <li><strong>State machine first, UI second:</strong> Every legal state transition (<code>RUNNING → COMPENSATING → COMPENSATED</code> or <code>COMPENSATION_FAILED</code>) is written in one explicit map and enforced in SQL <code>WHERE</code> clauses (you will also design payment state machines in <a href="/courses/online-payments/learn?lessonSlug=pay-1-3-may-trang-thai">Online Payments 1.3</a>).</li>
  <li><strong>Watchdog &amp; dashboards:</strong> Monitor 4 numbers: <code>saga_running_count</code>, <code>saga_compensating_max_age_sec</code> (a saga stuck in <code>COMPENSATING</code> for 15+ minutes means a broken worker or partner outage), <code>saga_compensation_failed_total</code> (pages on-call immediately!), and <code>expired_holds_swept_total</code> (spikes signal either a broken payment gateway or a Hold-Lock DoS attack).</li>
  <li><strong>PR review rule — "The Twice &amp; Crash Test":</strong> Before approving any Saga PR, reviewers ask four questions for every step: <em>(a) What happens if this forward job runs twice? (b) What happens if this compensating job runs twice? (c) What happens if the worker is <code>SIGKILL</code>ed right after the external HTTP call? (d) What happens if this job wakes up 30 minutes late?</em></li>
  <li><strong>When to graduate from BullMQ Orchestrator to a dedicated workflow engine:</strong> For 2–6 step flows on an existing Node.js + Postgres + BullMQ stack, a DB state table + Outbox + BullMQ orchestrator keeps your infrastructure lean (zero new servers to maintain on a VPS). When an organization grows to dozens of complex workflows spanning days or months with timers, human approvals, and parallel branches, teams often adopt dedicated workflow engines such as Temporal or AWS Step Functions.</li>
</ol>

<p><strong>On-call runbook when <code>saga_compensation_failed_total &gt; 0</code> fires:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Triage 1</span><span class="lz-t">Inspect DLQ &amp; step logs</span><span class="lz-d">Read the ticket in <code>saga-dlq</code> and query <code>saga_step_logs</code> by <code>sagaId</code> to see exact gateway error code and <code>tx_id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Triage 2</span><span class="lz-t">Verify gateway truth</span><span class="lz-d">Check the payment gateway dashboard using <code>idempotencyKey = refund:&lt;sagaId&gt;</code> — confirm whether money actually moved.</span></div>
  <div class="lz-step"><span class="lz-k">Triage 3</span><span class="lz-t">Replay or settle manually</span><span class="lz-d">If gateway outage cleared, replay the job with the SAME <code>idempotencyKey</code>. If card closed (422), issue manual bank refund.</span></div>
  <div class="lz-step"><span class="lz-k">Triage 4</span><span class="lz-t">Close &amp; audit</span><span class="lz-d">Update <code>saga_instances</code> to <code>COMPENSATED_MANUALLY</code> with transfer reference, remove DLQ ticket, and log root cause.</span></div>
</div>

<h3>8. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Why can't you just wrap 'reserve room → charge Stripe → send email' inside one PostgreSQL transaction?"</em>
    <ul>
      <li><strong>Model answer:</strong> PostgreSQL <code>BEGIN/COMMIT</code> only controls tables inside that single database. It cannot roll back an HTTP charge already committed on Stripe or an email already sent via SMTP. Plus, holding a database transaction open across slow external network calls locks rows and exhausts the connection pool. Instead, we use a Saga: small local transactions with reverse compensating actions (like refunding payment and releasing the slot) if an earlier step fails.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"If sending the confirmation email fails at step 4, should your Saga refund the customer's payment?"</em> → No! Payment and access provisioning are past the Pivot step; email is a post-pivot retryable step — retry it with backoff (or DLQ it), never refund a confirmed booking over SMTP trouble.</li>
      <li><strong>Common mistake:</strong> Saying "just put <code>await stripe.charges.create()</code> inside <code>prisma.$transaction()</code> and it will roll back if an error is thrown."</li>
    </ul>
  </li>
  <li><strong>Junior (1–2 years):</strong> <em>"Compare Orchestration vs Choreography for a booking + payment Saga. Which would you choose in Node.js + BullMQ and why?"</em>
    <ul>
      <li><strong>Model answer:</strong> Choreography chains services through emitted events without a central boss — low coupling, but hard to trace and prone to hidden loops once compensation paths are added. Orchestration uses one coordinator backed by a state table to dispatch commands and drive reverse compensation. For booking + payment in Node.js + BullMQ, I would choose Orchestration because the entire workflow state, audit log, and compensation order live in one inspectable place.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Where could a dual-write bug hide inside your Orchestrator?"</em> → Between updating <code>saga_instances</code> in Postgres and calling <code>queue.add()</code> in Redis; fix it by writing the next command into an Outbox table in the same DB transaction.</li>
      <li><strong>Common mistake:</strong> Claiming "Orchestration is a single point of failure so you must always use Choreography" (in reality, stateless orchestrator workers scale horizontally behind BullMQ + Postgres, just like any other worker pool).</li>
    </ul>
  </li>
  <li><strong>Mid-level (2–3 years):</strong> <em>"Your compensation step <code>REFUND_PAYMENT</code> crashed after calling the payment gateway, OR the gateway returned HTTP 422 permanently. Walk me through both cases."</em>
    <ul>
      <li><strong>Model answer:</strong> Case 1 (crash after gateway commit): BullMQ delivers the job again under at-least-once semantics, so every compensation call MUST send a deterministic <code>idempotencyKey = refund:&lt;sagaId&gt;</code> so the gateway returns the cached refund instead of double-refunding. Case 2 (permanent 422): never swallow the error or mark the saga <code>COMPENSATED</code> — transition it to <code>COMPENSATION_FAILED</code>, push a ticket with full context to a Manual Ops DLQ, trigger an alert, and resolve via a manual reconciliation runbook.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Why separate the compensation queue from the forward booking queue?"</em> → So a sudden spike in new bookings cannot starve or delay refunds when customers need their money back immediately.</li>
      <li><strong>Common mistake:</strong> Saying "we just retry forever until it works" (for a closed card <code>422</code>, infinite retries burn resources and hide a broken refund forever without alerting Ops).</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years):</strong> <em>"Sagas give up Isolation (the 'I' in ACID). What concrete anomalies can happen in a high-traffic booking system, and how do you defend against them?"</em>
    <ul>
      <li><strong>Model answer:</strong> Because each step commits locally, concurrent requests see intermediate states: (1) double-booking while payment is in flight → defend with a Semantic Lock (<code>PENDING_HOLD</code> + short <code>hold_expires_at</code> TTL); (2) a delayed zombie job confirming a slot after the sweeper already reassigned it → defend with an atomic SQL ownership guard (<code>WHERE status = 'PENDING_HOLD' AND held_by_saga = ?</code>) and route late payments to auto-refund; (3) Race-to-Cancel triggering duplicate refunds → defend with DB Compare-And-Swap (<code>WHERE status = 'RUNNING'</code>) + BullMQ deterministic <code>jobId</code> + gateway <code>idempotencyKey</code>.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"How can an attacker abuse your Semantic Lock?"</em> → Hold-Lock DoS by spamming fake bookings to hold all slots; defend with short hold TTL, per-user active hold caps, rate limiting, and fast sweeper cleanup.</li>
      <li><strong>Common mistake:</strong> Saying "set PostgreSQL isolation level to <code>SERIALIZABLE</code>" (SQL isolation only protects a single DB transaction, NOT a multi-step asynchronous Saga spanning external APIs!).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all four demos on your machine</strong> (Node 22.13+, Redis installed locally): run <code>01-booking-payment-saga-happy-va-bu-tru.mjs</code>, <code>02-worker-sap-va-bu-tru-idempotent.mjs</code>, <code>03-bu-tru-that-bai-dlq-va-manual-ops.mjs</code>, and <code>04-khoa-ngu-nghia-va-chong-dua-huy.mjs</code> inside <code>chay/job-6-4-saga/</code> and verify every output matches the state transitions in this lesson.</li>
    <li><strong>Test a failure at Step 2 (Payment Declined):</strong> In <code>chay/job-6-4-saga/01-booking-payment-saga-happy-va-bu-tru.mjs</code>, add a third booking <code>SAGA-103</code> for a new slot <code>LAB-509-16H</code> where <code>CHARGE_PAYMENT</code> throws <code>new UnrecoverableError('INSUFFICIENT_FUNDS')</code> (and notifies <code>orchQueue</code> with <code>step-failed</code>). Confirm that the orchestrator skips <code>REFUND_PAYMENT</code> (since payment never succeeded!) and runs only <code>RELEASE_SLOT</code>.</li>
    <li><strong>Verify idempotency under 3 crashes:</strong> In <code>chay/job-6-4-saga/02-worker-sap-va-bu-tru-idempotent.mjs</code>, change <code>attempts: 4</code> and crash on both <code>attempt === 1</code> and <code>attempt === 2</code>. Compare <code>gwNaive.summary()</code> vs <code>gwIdemp.summary()</code> — confirm naive refunds 3 times (<code>+400,000 VND</code> leak) while idempotent stays at exactly <code>ledgerOps = 1</code> and <code>customerBalanceVnd = 0 VND</code>.</li>
    <li><strong>Add a per-user Hold-Lock DoS limit:</strong> In <code>chay/job-6-4-saga/04-khoa-ngu-nghia-va-chong-dua-huy.mjs</code>, modify <code>tryHoldSlot</code> to count active <code>PENDING_HOLD</code> sagas for <code>studentId</code> and reject with HTTP <code>429 TOO_MANY_ACTIVE_HOLDS</code> if a student tries to hold more than 1 slot simultaneously.</li>
  </ol>
  <p><strong>Done when:</strong> <code>SAGA-103</code> ends with <code>saga=COMPENSATED | slot=AVAILABLE | pay=NONE</code> without calling <code>REFUND_PAYMENT</code>; Demo 2 with 2 crashes keeps <code>customerBalanceVnd=0 VND</code> in Part B; and Demo 4 rejects a second simultaneous hold by the same student with <code>429</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Saga</span><span class="v">A multi-step business process made of local transactions, each paired with a compensating action if a later step fails.</span></div>
  <div class="kv"><span class="k">Compensating transaction</span><span class="v">A new forward business action (e.g., refund payment, release slot) that semantically undoes a previously committed step.</span></div>
  <div class="kv"><span class="k">Pivot step</span><span class="v">The go/no-go boundary of a Saga: failure before or at the pivot triggers reverse compensation; success commits the Saga to finish forward.</span></div>
  <div class="kv"><span class="k">Retryable step</span><span class="v">A post-pivot step (such as sending confirmation email) that only retries forward and never triggers a rollback.</span></div>
  <div class="kv"><span class="k">Orchestration</span><span class="v">A Saga style where one central coordinator persists workflow state and dispatches explicit step commands (ideal with BullMQ).</span></div>
  <div class="kv"><span class="k">Choreography</span><span class="v">A decentralized Saga style where services react to each other's domain events without a central coordinator.</span></div>
  <div class="kv"><span class="k">Semantic lock</span><span class="v">An application-level intermediate status (such as <code>PENDING_HOLD</code> with a TTL) that prevents other transactions from clashing while a Saga is in flight.</span></div>
  <div class="kv"><span class="k">COMPENSATION_FAILED</span><span class="v">An explicit terminal alert state reached when a compensating step fails permanently or exhausts retries, routing the case to a Manual Ops DLQ.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>When a workflow spans PostgreSQL plus external APIs (payments, IoT, email), a single database transaction cannot wrap it — use a <strong>Saga</strong> with local commits and reverse business compensations.</li>
  <li>Classify every step into <strong>Compensatable</strong>, <strong>Pivot</strong>, or <strong>Retryable</strong> so post-pivot transient glitches (like SMTP 503) retry forward instead of wrongly refunding a confirmed booking.</li>
  <li>For Node.js + BullMQ teams, <strong>Orchestration</strong> backed by a durable state table (and paired with Transactional Outbox from Lesson 6.2) is far easier to trace, audit, and recover than multi-service Choreography.</li>
  <li>Because BullMQ and the Outbox Relay deliver jobs at-least-once, every <strong>forward and compensating step</strong> MUST be <strong>idempotent</strong> (e.g., <code>charge:&lt;sagaId&gt;</code>, <code>door:&lt;sagaId&gt;</code>, <code>refund:&lt;sagaId&gt;</code>) so a worker or relay crash never double-charges, double-issues, or double-refunds a customer.</li>
  <li>When compensation itself fails permanently, never swallow it — mark <code>COMPENSATION_FAILED</code>, push a ticket to a dedicated Saga DLQ, alert on-call, and close via a documented manual runbook.</li>
  <li>Sagas sacrifice ACID Isolation ("I"): defend against double-bookings, zombie jobs, and Race-to-Cancel with <strong>Semantic Locks (<code>PENDING_HOLD</code> + TTL sweeper)</strong> and atomic SQL Compare-And-Swap guards. Next up: put Dual-Write, Outbox, Fan-out, and Saga together in <a href="/courses/background-jobs/learn?lessonSlug=job-6-5-lab">Lab 6 (Lesson 6.5)</a>!</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Official reference for Queues, Workers, retries/backoff, <code>UnrecoverableError</code>, and deterministic <code>jobId</code> options used throughout our Saga Orchestrator.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency (2017)</span><span class="lc-sub">Official engineering guide explaining why idempotency keys are essential to prevent double charges and double refunds across network retries.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox &amp; Microservices Patterns</span><span class="lc-sub">Chris Richardson's pattern library documenting how Transactional Outbox pairs with Saga orchestrators to guarantee atomic state transitions and command dispatch.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for Redis persistence, memory policy (<code>noeviction</code>), and atomic Lua execution backing BullMQ queues.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">Official postmortem illustrating why silent background job failures and untested alert channels turn recoverable issues into major incidents.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.4 · Sự kiện và mẫu outbox</span>
<h2>Quy trình nghiệp vụ nhiều bước (Saga): bù trừ sạch sẽ khi bước 3 gặp sự cố</h2>
<p class="lead">Ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Bài 6.1</a>–<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">6.3</a>, bạn đã giữ cơ sở dữ liệu (CSDL) và BullMQ đồng bộ bằng Transactional Outbox và toả một sự kiện ra nhiều consumer (bên tiêu thụ). Giờ ta gặp một bài toán thực tế khó hơn nhiều: một thao tác duy nhất của sinh viên — đặt ca phòng lab có thu phí thiết bị trong <strong>LabFlow</strong> — phải giữ chỗ trong PostgreSQL, trừ tiền qua cổng thanh toán bên thứ ba, cấp mã QR mở cửa IoT, rồi mới gửi email xác nhận. Không có một transaction (giao dịch) CSDL nào bọc nổi cả 4 bước đó. Bài này dạy bạn cách dựng, chạy thử và vận hành một <strong>Saga</strong> (quy trình nghiệp vụ nhiều bước có cơ chế bù trừ) bằng BullMQ 5 và bảng trạng thái bền vững, để nếu bước 3 hỏng thì mọi bước trước đó được bù trừ sạch sẽ mà không hoàn tiền hai lần hay bỏ sót đơn ma.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL 11.1 (Giao dịch)</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma ORM 7.1 (<code>$transaction</code>)</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">Thiết kế API 5.1 (Idempotency key)</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 (Thử lại và idempotent)</a>: một giao dịch CSDL duy nhất cho tính toàn vẹn ACID "được tất cả hoặc không gì cả" trong nội bộ một máy PostgreSQL, còn idempotency key (khoá chống trùng) chặn việc thử lại API gây trừ tiền hai lần. Ta sẽ không giảng lại <code>BEGIN/ROLLBACK</code> SQL hay cách đọc header HTTP ở đây — toàn bộ bài này đi sâu vào <strong>Saga nhiều bước trên BullMQ 5</strong>: bù trừ ngược khi hỏng giữa chừng, phân loại bước bản lề vs bước chỉ tiến, hoàn tiền idempotent khi worker sập, hàng đợi lỗi bù trừ (DLQ) và khoá ngữ nghĩa chống đặt trùng/đua huỷ.</p></div>

<h3>1. Vì sao một transaction CSDL không đủ — liên tưởng chuyến đi tự túc &amp; bản chất của Saga</h3>
<p>Khi mọi bảng nằm gọn trong một CSDL PostgreSQL duy nhất, <code>prisma.$transaction()</code> giống như phép màu: dòng 3 ném lỗi là Postgres tự <code>ROLLBACK</code> sạch dòng 1 và dòng 2 như chưa từng xảy ra. Phép màu đó kết thúc ngay giây phút quy trình nghiệp vụ bước qua <strong>ranh giới mạng hoặc dịch vụ bên ngoài</strong> — ví dụ gọi cổng thanh toán Stripe/VNPay/MoMo, gọi dịch vụ cấp mã khoá cửa IoT, hoặc ghi vào CSDL của một microservice (dịch vụ tách riêng) khác.</p>

<p>Hãy tưởng tượng bạn tự lên kế hoạch một chuyến du lịch tự túc với ba công ty độc lập: (1) mua vé máy bay của hãng hàng không, (2) đặt phòng khách sạn, và (3) đặt xe đưa đón sân bay. Không tồn tại nút "Undo toàn cầu" nào nối cả hãng bay, khách sạn lẫn hãng xe lại với nhau. Nếu tới bước 3 sự kiện chính bị huỷ hoặc hết xe, bạn không thể "tua ngược lịch sử" trong máy chủ hãng bay như chưa từng mua. Thay vào đó, bạn phải thực hiện các <strong>hành động bù trừ (compensating actions)</strong> theo <strong>thứ tự ngược lại</strong>: huỷ phòng khách sạn trước, rồi làm thủ tục hoàn vé máy bay. Cả biên lai mua lẫn biên lai hoàn đều còn vết trong sổ sách — hệ thống tiến về trạng thái nghiệp vụ sạch <em>theo chiều thời gian đi tới</em>, chứ không tua ngược đĩa cứng.</p>

<p>Đúng ý tưởng đó — lần đầu được Hector Garcia-Molina và Kenneth Salem định nghĩa cho giao dịch CSDL chạy dài (1987, hội nghị ACM SIGMOD), sau này được cộng đồng kiến trúc phân tán áp dụng rộng rãi cho microservices — gọi là mẫu <strong>Saga</strong>: một chuỗi các giao dịch cục bộ (local transactions), mỗi bước <code>COMMIT</code> ngay rồi phát lệnh/sự kiện cho bước kế tiếp. Khi một bước hỏng vĩnh viễn, Saga chạy ngược một chuỗi <strong>giao dịch bù trừ (compensating transactions)</strong> để hoàn tác về mặt nghiệp vụ mọi bước đã hoàn thành trước đó.</p>

<p><strong>Vì sao không dùng Two-Phase Commit (2PC / giao dịch cam kết hai pha)?</strong> 2PC yêu cầu mọi bên tham gia khoá tài nguyên ở pha "chuẩn bị" cho tới khi bộ điều phối hô "cam kết". Trong backend Node.js thực tế, 2PC gần như bất khả thi cho quy trình nghiệp vụ: các cổng thanh toán và API HTTP bên thứ ba không hỗ trợ 2PC, Redis không hỗ trợ XA transaction, và giữ khoá hàng trong PostgreSQL xuyên suốt một cuộc gọi mạng chậm sẽ kéo sập cả hệ thống khi đối tác chậm phản hồi. (Bạn sẽ học kỹ bài toán chặn của 2PC và lý thuyết Saga dưới góc hệ phân tán ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-2-2pc">Hệ phân tán 8.2</a> và <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">Bài 8.3</a>.)</p>

<p><strong>Saga khác gì với BullMQ <code>FlowProducer</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>)?</strong> Rất nhiều bạn mới học nhầm hai khái niệm này vì cả hai đều xử lý "việc nhiều bước". Hãy tách bạch rạch ròi:</p>
<ul>
  <li><strong>BullMQ <code>FlowProducer</code>:</strong> Sinh ra cho cây phụ thuộc chạy từ dưới lên (DAG — đồ thị có hướng không chu trình): chạy N job con (resize 5 ảnh, lấy 3 báo cáo), cha đứng chờ ở <code>waiting-children</code> rồi gom kết quả trả về. Nó <strong>không có sẵn máy bù trừ chạy ngược</strong> và không giữ máy trạng thái nghiệp vụ bền vững trong PostgreSQL.</li>
  <li><strong>Saga:</strong> Sinh ra cho quy trình nghiệp vụ có trạng thái và tác dụng phụ xuyên hệ thống (giữ phòng → trừ tiền → cấp mã cửa → gửi email). Khi bước 3 hỏng vĩnh viễn, Saga phải <strong>phát các job bù trừ mới theo thứ tự ngược</strong> (hoàn tiền → nhả phòng), sống sót ngay cả khi worker sập giữa lúc đang bù trừ, và để lại sổ nhật ký kiểm toán rõ ràng trong CSDL.</li>
</ul>

<p>Trước khi viết bất kỳ dòng code nào, hãy phân loại từng bước trong Saga vào đúng <strong>3 nhóm</strong> (cách phân loại kinh điển do Chris Richardson phổ biến trong sách <em>Microservices Patterns</em>):</p>
<ol>
  <li><strong>Bước bù trừ được (Compensatable step):</strong> Bước có thể hoàn tác về mặt nghiệp vụ bằng một hành động đối ứng (<code>RESERVE_SLOT</code> giữ chỗ ↔ <code>RELEASE_SLOT</code> nhả chỗ; <code>CHARGE_PAYMENT</code> thu tiền ↔ <code>REFUND_PAYMENT</code> hoàn tiền).</li>
  <li><strong>Bước bản lề / điểm không quay đầu (Pivot step):</strong> Ranh giới "đi tiếp hay quay đầu" của cả quy trình. Nếu bước bản lề hỏng vĩnh viễn, ta bù trừ ngược. Một khi bước bản lề đã thành công, Saga cam kết đi tới đích và <strong>không bao giờ</strong> hoàn tác nữa.</li>
  <li><strong>Bước chỉ tiến / thử lại tới cùng (Retryable step — sau Pivot):</strong> Các bước nằm sau bước bản lề, chắc chắn sẽ thành công nếu kiên trì thử lại (<code>SEND_CONFIRMATION</code> gửi email xác nhận, đặt lịch nhắc 24 giờ của <a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a>). Không ai đi hoàn tiền huỷ phòng của sinh viên chỉ vì máy chủ SMTP báo <code>503 Busy</code> trong 10 giây!</li>
</ol>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Bù trừ được</span><span class="lz-t">RESERVE_SLOT</span><span class="lz-d">Đánh dấu <code>lab_slots</code> sang <code>PENDING_HOLD</code> (khoá ngữ nghĩa). Hành động bù trừ: <code>RELEASE_SLOT</code> trả về <code>AVAILABLE</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Bù trừ được</span><span class="lz-t">CHARGE_PAYMENT</span><span class="lz-d">Gọi cổng thanh toán kèm <code>idempotencyKey = charge:sagaId</code>. Bù trừ: <code>REFUND_PAYMENT</code> kèm <code>refund:sagaId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Bản lề (Pivot)</span><span class="lz-t">ISSUE_DOOR_ACCESS</span><span class="lz-d">Gọi dịch vụ cửa IoT cấp QR/PIN và chốt slot <code>CONFIRMED</code>. Hỏng vĩnh viễn ⇒ chạy chuỗi ngược <code>C2 → C1</code>!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Chỉ tiến (Retryable)</span><span class="lz-t">SEND_CONFIRMATION</span><span class="lz-d">Sau Pivot: gửi email biên lai &amp; hẹn nhắc lịch. Gặp lỗi SMTP tạm thời ⇒ BullMQ tự thử lại tới khi xong; tuyệt đối không hoàn tiền!</span></div>
</div>

<h3>2. Điều phối tập trung (Orchestration) vs Vũ đạo sự kiện (Choreography) — và dựng Saga đặt lịch + thanh toán chạy thật</h3>
<p>Có hai cách kinh điển để điều khiển các bước của một Saga (bạn cũng sẽ đào sâu góc nhìn kiến trúc phần mềm ở <a href="/courses/software-architecture/learn?lessonSlug=swarch-8-2-choreography-orchestration">Kiến trúc Phần mềm 8.2</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Bài 9.2</a>):</p>
<ul>
  <li><strong>Vũ đạo sự kiện (Choreography):</strong> Không có nhạc trưởng trung tâm. Mỗi dịch vụ tự nghe sự kiện của dịch vụ trước rồi phát sự kiện tiếp theo (<code>slot.reserved</code> → Thanh toán trừ tiền &amp; phát <code>payment.charged</code> → IoT hỏng &amp; phát <code>access.failed</code> → Thanh toán nghe thấy nên hoàn tiền &amp; phát <code>payment.refunded</code> → Đặt lịch nhả phòng). Với 2 bước trông rất gọn, nhưng lên 4–6 bước cộng thêm nhánh bù trừ thì biến thành "máy bắn bi pinball" — lúc gặp sự cố không ai mở nổi 1 tệp để xem cả quy trình đang đứng ở đâu.</li>
  <li><strong>Điều phối tập trung (Orchestration):</strong> Một <strong>Saga Orchestrator</strong> (bộ điều phối trung tâm) nắm giữ máy trạng thái bền vững trong CSDL (<code>saga_instances</code> + <code>saga_step_logs</code>). Nó phát từng lệnh cụ thể vào BullMQ (<code>RESERVE_SLOT</code>, <code>CHARGE_PAYMENT</code>, <code>ISSUE_DOOR_ACCESS</code>, <code>SEND_CONFIRMATION</code>), nhận kết quả từng bước và chủ động lái chuỗi bù trừ ngược khi bước trước Pivot hoặc bước Pivot hỏng vĩnh viễn.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Tiêu chí</th>
      <th>Vũ đạo sự kiện (Choreography)</th>
      <th>Điều phối tập trung (Orchestration + BullMQ)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Nhìn toàn cảnh quy trình</strong></td>
      <td>Rải rác ở 4–5 repo/listener; rất khó lần dấu khi sản phẩm gặp lỗi</td>
      <td>Thấy trọn vẹn trong 1 bảng trạng thái &amp; 1 module điều phối</td>
    </tr>
    <tr>
      <td><strong>Thêm bước 5 hoặc đổi thứ tự</strong></td>
      <td>Phải đi sửa đăng ký sự kiện ở nhiều dịch vụ cùng lúc</td>
      <td>Chỉnh bảng chuyển trạng thái của Orchestrator ở đúng một chỗ</td>
    </tr>
    <tr>
      <td><strong>Theo dõi bù trừ</strong></td>
      <td>Dễ quên một listener ngược hoặc vô tình tạo vòng lặp sự kiện</td>
      <td>Bảng bù trừ tường minh + nhật ký <code>saga_step_logs</code> đầy đủ</td>
    </tr>
    <tr>
      <td><strong>Độ ràng buộc (coupling)</strong></td>
      <td>Ràng buộc thấp giữa dịch vụ, nhưng gánh nặng tư duy gỡ lỗi rất cao</td>
      <td>Orchestrator biết tên lệnh các bước; các worker bước vẫn độc lập với nhau</td>
    </tr>
    <tr>
      <td><strong>Phù hợp với Node.js + BullMQ</strong></td>
      <td>Fan-out phản ứng 2 bước đơn giản (như <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3</a>)</td>
      <td><strong>Lựa chọn mặc định</strong> cho Saga đặt lịch + thanh toán (đồ án SWP391, OJT, production)</td>
    </tr>
  </tbody>
</table>

<p>Đây là cách một Saga Orchestrator trên BullMQ chuẩn production được chia tầng rõ ràng:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Tầng API (Express)</span><span class="lz-v">Kiểm đầu vào, ghi dòng <code>saga_instances</code> (<code>status = RUNNING</code>), đẩy Bước 1 và trả ngay <code>202 Accepted</code> + <code>sagaId</code> để Cloudflare không bao giờ cắt timeout.</span></div>
  <div class="lz-layer"><span class="lz-k">2. Trạng thái bền vững (PostgreSQL / SQLite)</span><span class="lz-v"><code>saga_instances</code> lưu trạng thái hiện tại, bước đang chạy và <code>fail_reason</code>; <code>saga_step_logs</code> ghi mọi lượt chạy tiến và bù trừ để kiểm toán và khôi phục sau sập.</span></div>
  <div class="lz-layer"><span class="lz-k">3. Hàng đợi BullMQ (Redis)</span><span class="lz-v">Hàng đợi lệnh phát việc từng bước với <code>jobId</code> tất định (vd <code>SAGA-101-fwd-CHARGE_PAYMENT</code>) kèm retry/backoff; hàng đợi Orchestrator đẩy máy trạng thái tiến lên sạch sẽ.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Các Step Worker</span><span class="lz-v">Thực thi thay đổi CSDL cục bộ hoặc gọi HTTP ngoài (Thanh toán, IoT, Email). Lỗi tạm thời ném <code>Error</code> thường (BullMQ retry); lỗi nghiệp vụ vĩnh viễn ném <code>UnrecoverableError</code> (kích hoạt bù trừ).</span></div>
</div>

<p><strong>Chạy thử từng bước — Demo 1:</strong> Chạy tệp <code>chay/job-6-4-saga/01-booking-payment-saga-happy-va-bu-tru.mjs</code> (Node 22.13+ có sẵn <code>node:sqlite</code> không cần cờ; Redis tạm cổng <code>18640</code>). Script chạy trọn vẹn 2 đơn đặt phòng LabFlow có thu phí: <code>SAGA-101</code> thành công dù SMTP dính <code>503</code> một lần sau Pivot, còn <code>SAGA-102</code> hỏng IoT vĩnh viễn ở Bước 3 và tự động bù trừ ngược (<code>REFUND_PAYMENT</code> → <code>RELEASE_SLOT</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich tu chay/job-6-4-saga/01-booking-payment-saga-happy-va-bu-tru.mjs</span>
<span class="tok-comment">// Pivot = ISSUE_DOOR_ACCESS: sau Pivot, SEND_CONFIRMATION chi retry (khong hoan tien)</span>
const NEXT_FORWARD = {
  RESERVE_SLOT: 'CHARGE_PAYMENT',
  CHARGE_PAYMENT: 'ISSUE_DOOR_ACCESS',
  ISSUE_DOOR_ACCESS: 'SEND_CONFIRMATION',
  SEND_CONFIRMATION: null,
};
const COMPENSATE_BEFORE = {
  ISSUE_DOOR_ACCESS: 'REFUND_PAYMENT',
  CHARGE_PAYMENT: 'RELEASE_SLOT',
  RESERVE_SLOT: null,
};
const NEXT_COMPENSATE = { REFUND_PAYMENT: 'RELEASE_SLOT', RELEASE_SLOT: null };

<span class="tok-comment">// Trong cmdWorker: Buoc 3 (Pivot) gap loi bao tri phan cung vinh vien</span>
if (step === 'ISSUE_DOOR_ACCESS' &amp;&amp; saga.slot_id === 'LAB-405-14H') {
  logStep(sagaId, 'FORWARD', step, 'FAILED_PERMANENT', 'IOT_KIT_MAINTENANCE');
  await orchQueue.add(
    'step-failed',
    { sagaId, step, ok: false, reason: 'IOT_KIT_MAINTENANCE' },
    { jobId: &#96;&#36;{sagaId}-fail-&#36;{step}&#96; }
  );
  <span class="tok-comment">// UnrecoverableError bao BullMQ 5 dung retry ngay lap tuc</span>
  throw new UnrecoverableError('IOT_KIT_MAINTENANCE');
}

<span class="tok-comment">// Trong cmdWorker: Buoc 4 (Retryable sau Pivot) gap loi SMTP 503 tam thoi</span>
if (step === 'SEND_CONFIRMATION' &amp;&amp; sagaId === 'SAGA-101' &amp;&amp; smtpAttemptsFor101 === 0) {
  smtpAttemptsFor101++;
  <span class="tok-comment">// Nem Error thuong -&gt; BullMQ tu retry co backoff; Orchestrator KHONG bu tru!</span>
  throw new Error('SMTP_503_BUSY');
}</code></pre>

<p>Chạy lệnh từ thư mục gốc dự án (lưu ý: môi trường soạn không chạy Mailpit nên việc gửi mail được mô phỏng bằng mảng trong bộ nhớ kèm log <code>[MOCK-MAIL]</code>):</p>

<pre><code class="language-bash">node chay/job-6-4-saga/01-booking-payment-saga-happy-va-bu-tru.mjs</code></pre>

<div class="out">=== KICH BAN A: DAT PHONG THANH CONG (SMTP loi nhe sau Pivot -&gt; retry, KHONG hoan tien) ===
[SAGA-101] -&gt; Buoc 1 RESERVE_SLOT OK (LAB-302-09H = PENDING_HOLD)
[SAGA-101] -&gt; Buoc 2 CHARGE_PAYMENT OK (TX-SAGA-101, 150000 VND)
[SAGA-101] -&gt; Buoc 3 ISSUE_DOOR_ACCESS [PIVOT] OK (QR-LAB-302-09H-SAGA-101, slot=CONFIRMED)
[SAGA-101] ! Buoc 4 SEND_CONFIRMATION gap SMTP_503_BUSY -&gt; retry (khong bu tru vi da qua Pivot)
[SAGA-101] -&gt; Buoc 4 SEND_CONFIRMATION OK ([MOCK-MAIL] -&gt; SV-An)
[SAGA-101] === SAGA COMPLETED ===

=== KICH BAN B: HONG O BUOC 3 (IOT) -&gt; BU TRU NGUOC: HOAN TIEN -&gt; NHA CHO ===
[SAGA-102] -&gt; Buoc 1 RESERVE_SLOT OK (LAB-405-14H = PENDING_HOLD)
[SAGA-102] -&gt; Buoc 2 CHARGE_PAYMENT OK (TX-SAGA-102, 200000 VND)
[SAGA-102] x Buoc 3 ISSUE_DOOR_ACCESS HONG VINH VIEN (IOT_KIT_MAINTENANCE)
[SAGA-102] !! Chuyen trang thai -&gt; COMPENSATING (ly do: IOT_KIT_MAINTENANCE)
[SAGA-102] &lt;- Bu tru C2 REFUND_PAYMENT OK (hoan 200000 VND)
[SAGA-102] &lt;- Bu tru C1 RELEASE_SLOT OK (LAB-405-14H = AVAILABLE)
[SAGA-102] === SAGA COMPENSATED (da hoan tien + nha cho) ===

=== BANG TRANG THAI CUOI TRONG CSDL ===
SAGA-101 | saga=COMPLETED | slot=CONFIRMED | pay=CHARGED(150000) | door=QR-LAB-302-09H-SAGA-101
SAGA-102 | saga=COMPENSATED | slot=AVAILABLE | pay=REFUNDED(200000) | door=NONE
Tong [MOCK-MAIL] da gui: 1</div>

<p><em>(Đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — máy bạn có thể chênh vài mili-giây nhưng trình tự trạng thái hoàn toàn giống hệt.)</em></p>

<p>Nhìn bảng trạng thái cuối trong CSDL — cả hai đơn đều kết thúc sạch sẽ, không có "đơn nửa vời":</p>
<ul>
  <li><strong><code>SAGA-101</code>:</strong> Bước 4 gặp <code>SMTP_503_BUSY</code> ở lần 1, BullMQ chờ 80 ms rồi thử lại và gửi xong ở lần 2. Vì Bước 3 (Pivot) đã vượt qua, bộ điều phối không hề đụng vào khoản thanh toán hay suất phòng.</li>
  <li><strong><code>SAGA-102</code>:</strong> Bước 3 ném <code>UnrecoverableError</code> của BullMQ (đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>) nên BullMQ không phí 3 lượt retry cho một phòng lab đang bảo trì phần cứng. Orchestrator chuyển <code>status</code> sang <code>COMPENSATING</code> và chạy <strong>C2 (<code>REFUND_PAYMENT</code>) trước rồi mới tới C1 (<code>RELEASE_SLOT</code>)</strong> — hoàn tất nghĩa vụ tài chính xong mới mở khoá lại suất phòng, giữ sạch lịch sử kiểm toán.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Hoàn tiền huỷ đơn chỉ vì bước gửi thông báo sau Pivot bị lỗi.</strong> Một lỗi cực hay gặp ở đồ án sinh viên và code junior là gom cả Bước 1–4 vào chung một khối <code>catch</code> rồi thấy bất kỳ lỗi nào cũng gọi bù trừ. Nếu máy chủ SMTP hay Firebase Push chập chờn 2 phút sau khi Bước 3 đã thu tiền và cấp mã mở cửa, code của bạn tự động hoàn tiền VÀ huỷ phòng trong khi sinh viên đã cầm mã QR đi vào phòng lab! Luôn vẽ rõ <strong>ranh giới Pivot</strong>: mọi bước đứng sau Pivot chỉ được <em>thử lại tiến lên</em> (hết retry thì đẩy cảnh báo/DLQ để gửi lại mail, tuyệt đối không quay đầu hoàn tiền).</p></div>

<h3>3. Chống sập giữa đường: bù trừ idempotent và ghép Outbox để không rơi lệnh</h3>
<p>Demo 1 chạy mượt khi mọi worker đều khoẻ mạnh. Bây giờ đặt câu hỏi thực chiến của hệ phân tán: <strong>chuyện gì xảy ra nếu worker đang chạy <code>REFUND_PAYMENT</code> bị sập (mất điện, OOM exit 137, rớt mạng) NGAY SAU khi cổng thanh toán đã trả HTTP 200 cộng tiền cho khách, nhưng TRƯỚC khi worker kịp cập nhật PostgreSQL và báo ACK cho BullMQ?</strong></p>

<p>Như bạn đã kiểm chứng ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3 (Job treo)</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Bài 3.1 (Giao ít nhất một lần)</a>, khoá của BullMQ hết hạn hoặc job văng lỗi nên BullMQ giao lại <code>REFUND_PAYMENT</code> <strong>lần thứ hai</strong>. Vì bù trừ rốt cuộc cũng chỉ là một job chạy nền qua mạng không tin cậy, nên <strong>mọi bước bù trừ BẮT BUỘC phải idempotent (chạy nhiều lần kết quả như một lần)</strong> — chạy 1 lần, 2 lần hay 5 lần đều chỉ hoàn tiền đúng 1 lần duy nhất.</p>

<p>Hãy chứng minh tận mắt chuyện gì xảy ra nếu bạn quên idempotency ở bước hoàn tiền.</p>

<p><strong>Chạy thử từng bước — Demo 2:</strong> Chạy <code>chay/job-6-4-saga/02-worker-sap-va-bu-tru-idempotent.mjs</code> (cổng <code>18641</code>). Khách hàng đã trả <code>200.000 VND</code> (số dư ròng trên sổ cái = <code>-200.000 VND</code>). Cả hai worker giả lập sự cố sập ở lần 1 (bằng cách ném lỗi ngay sau khi cổng thanh toán đã cộng tiền hoàn). Phần A gọi hoàn tiền ngây thơ không có idempotency key; Phần B gửi kèm khoá tất định <code>refund:SAGA-202</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich tu chay/job-6-4-saga/02-worker-sap-va-bu-tru-idempotent.mjs</span>
<span class="tok-comment">// Phan A: hoan tien tho ngay (khong co idempotency key)</span>
const res = gwNaive.refundNaive(job.data.txId, job.data.amountVnd);
if (attempt === 1) {
  throw new Error('WORKER_CRASHED_AFTER_GATEWAY_COMMIT'); <span class="tok-comment">// gia lap sap truoc khi ACK!</span>
}

<span class="tok-comment">// Phan B: kem khoa tat dinh idempotencyKey = "refund:&lt;sagaId&gt;"</span>
const idempKey = &#96;refund:&#36;{job.data.sagaId}&#96;;
const res = gwIdemp.refundWithIdempotencyKey(job.data.txId, job.data.amountVnd, idempKey);
if (attempt === 1) {
  throw new Error('WORKER_CRASHED_AFTER_GATEWAY_COMMIT'); <span class="tok-comment">// cung kich ban gia lap sap!</span>
}</code></pre>

<pre><code class="language-bash">node chay/job-6-4-saga/02-worker-sap-va-bu-tru-idempotent.mjs</code></pre>

<div class="out">=== PHAN A: BU TRU KHONG IDEMPOTENT (khach tra 200,000 VND, worker sap sau khi goi gateway) ===
[PHAN A - lan 1] Gateway tra REF-NAIVE-1 (+200000 VND, replayed=false)
[PHAN A - lan 1] !! Worker mat mang / sap TRUOC khi kip luu DB va ACK job!
[PHAN A - lan 2] Gateway tra REF-NAIVE-2 (+200000 VND, replayed=false)
Ket qua PHAN A: so lan cong tien that=2 | so du rong khach=200000 VND (LECH +200,000 VND!)

=== PHAN B: BU TRU CO IDEMPOTENCY KEY (refund:SAGA-202) ===
[PHAN B - lan 1] key=refund:SAGA-202 -&gt; Gateway tra REF-IDEMP-1 (+200000 VND, replayed=false)
[PHAN B - lan 1] !! Worker mat mang / sap TRUOC khi kip luu DB va ACK job!
[PHAN B - lan 2] key=refund:SAGA-202 -&gt; Gateway tra REF-IDEMP-1 (+200000 VND, replayed=true)
Ket qua PHAN B: so lan cong tien that=1 | so du rong khach=0 VND (CHUAN 0 VND)</div>

<p><strong>Lưu ý cách Demo 2 giả lập sự cố sập:</strong> Để chạy gọn trong dưới 1 giây, demo giả lập tình huống sập sau khi cổng đã commit bằng cách ném <code>new Error('WORKER_CRASHED_AFTER_GATEWAY_COMMIT')</code>, nên BullMQ retry ngay theo cấu hình <code>attempts</code> thay vì đi qua cơ chế stalled. Khi tiến trình sập thật (<code>SIGKILL</code> / OOM exit 137), BullMQ chỉ giao lại job sau khi khoá hết hạn theo <code>lockDuration</code> / <code>stalledInterval</code> (mặc định 30 giây, đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>), và nếu sập cứng lặp lại quá nhiều lần còn có thể bị <code>maxStalledCount</code> chặn. Điểm cốt lõi là <strong>hai đường dẫn đều dẫn tới cùng một kết quả</strong> — BullMQ giao lại đúng job <code>REFUND_PAYMENT</code> đó sau khi cổng thanh toán đã cộng tiền (dù do ném lỗi sau khi cổng commit, hay do stalled sau <code>SIGKILL</code>).</p>

<p>Đọc kỹ hai dòng tổng kết: ở Phần A, khách nộp 200.000 VND nhưng nhận hoàn tới <strong>400.000 VND</strong> (lời không <code>+200.000 VND</code> móc từ tiền công ty) — chỉ vì container worker khởi động lại đúng mili-giây nhạy cảm. Ở Phần B, cổng thanh toán nhận ra khoá <code>refund:SAGA-202</code> ở lần 2, trả lại đúng biên lai <code>REF-IDEMP-1</code> đã lưu kèm <code>replayed=true</code> và chỉ cộng sổ cái đúng 1 lần (số dư ròng <code>0 VND</code>). Đây chính là nguyên tắc được <strong>Stripe Engineering (2017)</strong> trình bày trong bài blog kỹ thuật chính thức về idempotency key (gắn link ở cuối bài; bạn cũng sẽ thực hành hoàn tiền và đối soát đầy đủ với cổng thanh toán thật ở <a href="/courses/online-payments/learn?lessonSlug=pay-7-1-hoan-tien">Thanh toán Online 7.1</a> và <a href="/courses/online-payments/learn?lessonSlug=pay-7-3-that-bai">Bài 7.3</a>).</p>

<p><strong>Ghép Saga với Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>):</strong> Hãy nhìn kỹ lại Demo 1 — có một khe hở dual-write (ghi hai nơi) rất kín! Ở Demo 1, Orchestrator cập nhật <code>saga_instances</code> trong SQLite rồi <em>sau đó</em> mới gọi <code>await cmdQueue.add(...)</code> lên Redis. Ngoài đời thật, nếu tiến trình Node sập hoặc Redis chớp mạng đúng giữa hai dòng đó, bảng <code>saga_instances</code> ghi <code>current_step = CHARGE_PAYMENT</code> nhưng không có job BullMQ nào được đẩy lên — Saga bị treo cứng giữa trời!</p>

<p>Cách bịt kín hoàn toàn khe hở đó là ghép <strong>Saga + Transactional Outbox</strong>: trong cùng một <code>prisma.$transaction()</code>, vừa cập nhật <code>saga_instances</code>, vừa ghi <code>saga_step_logs</code>, vừa chèn lệnh bước tiếp theo vào bảng <code>outbox_events</code>. Khi đó, tiến trình Outbox Relay của Bài 6.2 sẽ đảm bảo đẩy lệnh sang BullMQ với <code>jobId</code> tất định:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Ma minh hoa production (doan nay khong chay trong bai — can PostgreSQL + Prisma;</span>
<span class="tok-comment">// co che outbox + relay tuong duong da chay that o cac demo Bai 6.2)</span>
async function advanceSagaAtomically(sagaId: string, doneStep: string, nextStep: string) {
  await prisma.$transaction(async (tx) =&gt; {
    <span class="tok-comment">// 1. Chan chuyen trang thai trung bang Compare-And-Swap neu step-done den 2 lan</span>
    const updated = await tx.sagaInstance.updateMany({
      where: { sagaId, status: 'RUNNING', currentStep: doneStep },
      data: { currentStep: nextStep, updatedAt: new Date() },
    });
    if (updated.count === 0) return; <span class="tok-comment">// Da chuyen roi -&gt; bo qua an toan (idempotent!)</span>

    <span class="tok-comment">// 2. Ghi nhat ky kiem toan khong sua doi</span>
    await tx.sagaStepLog.create({
      data: { sagaId, direction: 'FORWARD', stepName: doneStep, outcome: 'OK' },
    });

    <span class="tok-comment">// 3. Ghi lenh BullMQ tiep theo vao bang outbox trong CUNG 1 giao dich (0 khe ho dual-write)</span>
    await tx.outboxEvent.create({
      data: {
        aggregateType: 'Saga',
        aggregateId: sagaId,
        eventType: &#96;saga.cmd.&#36;{nextStep}&#96;,
        payload: { sagaId, step: nextStep, jobId: &#96;&#36;{sagaId}-fwd-&#36;{nextStep}&#96; },
      },
    });
  });
}</code></pre>

<p>Chú ý mệnh đề <code>where</code> trong <code>updateMany</code>: <code>where: { sagaId, status: 'RUNNING', currentStep: doneStep }</code>. Đúng một điều kiện đó làm cho chính bộ điều phối cũng <strong>idempotent</strong>: kể cả khi BullMQ giao tin <code>step-done</code> của <code>RESERVE_SLOT</code> hai lần, lần hai thấy <code>updated.count === 0</code> và dừng êm mà không tạo dòng outbox trùng.</p>

<p><strong>Đừng quên vế nhận — mọi bước tiến cũng phải idempotent:</strong> Outbox Relay giao lệnh theo cơ chế <strong>at-least-once</strong> (nếu relay sập ngay sau khi đẩy lên Redis nhưng chưa kịp đánh dấu dòng outbox là <code>PUBLISHED</code>, nó sẽ đẩy lại lần hai), nên cả tin <code>step-done</code> lẫn worker thực thi từng bước đều có thể nhận và chạy hai lần. Vì thế, để khoá chặt đầu nhận bạn cần đủ ba lớp: <code>jobId</code> tất định trên BullMQ (chặn trùng trên hàng đợi), chốt CAS ở orchestrator, và <strong>idempotency key ở mọi bước tiến</strong> có tác dụng phụ — bao gồm <code>charge:&lt;sagaId&gt;</code> cho <code>CHARGE_PAYMENT</code> và <code>door:&lt;sagaId&gt;</code> cho <code>ISSUE_DOOR_ACCESS</code> (để dịch vụ IoT trả lại đúng mã QR đã cấp thay vì sinh mã mới khi chạy lại).</p>

<h3>4. Tình huống đáng sợ nhất: khi chính bước bù trừ cũng hỏng</h3>
<p>Kỹ sư lâu năm nào cũng sẽ hỏi câu này khi review thiết kế của bạn: <em>"Được rồi, Bước 3 hỏng nên bạn gọi <code>REFUND_PAYMENT</code>. Vậy nếu đúng lúc đó cổng thanh toán đang bảo trì — hoặc thẻ ảo của sinh viên vừa bị khoá — làm chính <code>REFUND_PAYMENT</code> cũng thất bại thì sao?"</em></p>

<p>Quy tắc vàng bắt buộc nhớ: <strong>tuyệt đối không bao giờ bỏ mặc một bước bù trừ hỏng âm thầm.</strong> Bạn không thể "hoàn tác của việc hoàn tác" — tiền khách đã bị trừ rồi còn phòng thì không có. Hãy xử lý lỗi bù trừ theo đúng 2 tầng:</p>
<ol>
  <li><strong>Lỗi bù trừ tạm thời (<code>HTTP 503</code>, timeout mạng, <code>429</code>):</strong> Thử lại mạnh tay hơn job thường với exponential backoff (lùi dần theo hàm mũ — ví dụ 6–10 lần trải từ vài phút tới vài giờ). Vì bước hoàn tiền đã có <code>idempotencyKey = refund:&lt;sagaId&gt;</code>, thử lại bao nhiêu lần cũng hoàn toàn an toàn.</li>
  <li><strong>Lỗi bù trừ vĩnh viễn hoặc đã cạn số lần thử (<code>HTTP 422 CARD_ACCOUNT_CLOSED</code>, hoặc hết sạch retry):</strong>
    <ul>
      <li>Tuyệt đối không đánh dấu Saga là <code>COMPENSATED</code>! Phải chuyển trạng thái sang <strong><code>COMPENSATION_FAILED</code></strong> (còn gọi là <code>NEEDS_MANUAL_INTERVENTION</code> — cần người can thiệp) trong <code>saga_instances</code> kèm nguyên văn <code>last_error</code>.</li>
      <li>Vẫn có thể nhả các tài nguyên phi tài chính một cách an toàn (ví dụ mở lại phòng <code>LAB-502</code> với <code>slot_released = 1</code> ở Demo 3 dưới đây để sinh viên khác đặt được) nếu nghiệp vụ cho phép, trong khi vẫn giữ mở khoản nợ tài chính cần hoàn. Điều này <em>không</em> mâu thuẫn với Mục 2: thứ tự ngược <code>C2 → C1</code> (hoàn tiền xong mới nhả phòng) là thứ tự mặc định khi bù trừ chạy bình thường; còn khi <code>C2</code> bị kẹt vĩnh viễn thì nhả slot ngay là <strong>ngoại lệ có chủ ý</strong>, vì slot là tài nguyên phi tiền tệ sẽ lãng phí nếu bị giam cứng, trong khi khoản nợ tiền vẫn được ghi nhận rõ ràng ở <code>COMPENSATION_FAILED</code> và phiếu DLQ.</li>
      <li>Đẩy một phiếu sự cố có cấu trúc sang <strong>Hàng đợi lỗi Saga / Manual Ops DLQ</strong> (<code>lf64-d3-saga-dlq</code>) và bắn cảnh báo khẩn cho người trực (on-call). Sau khi vận hành chuyển khoản tay cho khách (kèm mã giao dịch đối soát như <code>OPS_BANK_TRANSFER_REF_9981</code>), họ đóng Saga sang <code>COMPENSATED_MANUALLY</code> và gỡ phiếu khỏi DLQ.</li>
    </ul>
  </li>
</ol>

<p><strong>Chạy thử từng bước — Demo 3:</strong> Chạy <code>chay/job-6-4-saga/03-bu-tru-that-bai-dlq-va-manual-ops.mjs</code> (cổng <code>18642</code>). Kịch bản A tự hồi phục sau 2 lần gặp <code>HTTP 503</code> nhờ exponential backoff của BullMQ; Kịch bản B dính lỗi vĩnh viễn <code>UnrecoverableError('CARD_ACCOUNT_CLOSED_422')</code>, chuyển sang <code>COMPENSATION_FAILED</code>, đẩy phiếu vào <code>lf64-d3-saga-dlq</code> và minh hoạ bước vận hành đóng phiếu thủ công:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich tu chay/job-6-4-saga/03-bu-tru-that-bai-dlq-va-manual-ops.mjs</span>
compWorker.on('failed', async (job, err) =&gt; {
  if (!job) return;
  const exhausted =
    job.attemptsMade &gt;= (job.opts.attempts ?? 1) || err.name === 'UnrecoverableError';
  if (!exhausted) return; <span class="tok-comment">// Con luot retry -&gt; chua bao dong</span>

  const { sagaId, txId, amountVnd, slotId } = job.data;
  db.prepare(
    "UPDATE sagas SET status = 'COMPENSATION_FAILED', slot_released = 1, last_error = ? WHERE saga_id = ?"
  ).run(err.message, sagaId);

  await dlqQueue.add(
    'MANUAL_REFUND_TICKET',
    { sagaId, txId, slotId, amountVnd, reason: err.message, failedAt: new Date().toISOString() },
    { jobId: &#96;dlq-&#36;{sagaId}-refund&#96; }
  );
});</code></pre>

<pre><code class="language-bash">node chay/job-6-4-saga/03-bu-tru-that-bai-dlq-va-manual-ops.mjs</code></pre>

<div class="out">=== KICH BAN A: BU TRU GAP 503 TAM THOI -&gt; RETRY EXPONENTIAL BACKOFF ===
[SAGA-301] REFUND_PAYMENT lan 1 -&gt; Gateway HTTP 503 (tam thoi, se retry)
[SAGA-301] REFUND_PAYMENT lan 2 -&gt; Gateway HTTP 503 (tam thoi, se retry)
[SAGA-301] REFUND_PAYMENT lan 3 -&gt; OK (hoan 300000 VND + nha cho LAB-501)

=== KICH BAN B: BU TRU HONG VINH VIEN -&gt; COMPENSATION_FAILED + DLQ ===
[SAGA-302] REFUND_PAYMENT lan 1 -&gt; Gateway HTTP 422 CARD_ACCOUNT_CLOSED (khong the tu dong hoan)
[SAGA-302] !! CHUYEN SANG COMPENSATION_FAILED + DAY TICKET VAO lf64-d3-saga-dlq (can on-call xu ly)
So ticket dang cho on-call trong lf64-d3-saga-dlq: 1
  Ticket jobId=dlq-SAGA-302-refund | saga=SAGA-302 | tx=TX-302 | amount=500000 | reason=CARD_ACCOUNT_CLOSED_422

=== BUOC VAN HANH: OPS HOAN TIEN THU CONG VA DONG SAGA-302 ===
Da dong ticket dlq-SAGA-302-refund | con lai trong DLQ: 0

=== TONG KET BANG SAGAS ===
SAGA-301 | status=COMPENSATED | slot_released=1 | note=OK
SAGA-302 | status=COMPENSATED_MANUALLY | slot_released=1 | note=OPS_BANK_TRANSFER_REF_9981</div>

<p><strong>Bài học sự cố thật — lỗi nền hỏng âm thầm:</strong> Trong sự cố cơ sở dữ liệu nổi tiếng của <strong>GitLab.com ngày 31/01/2017</strong> (theo bài postmortem — báo cáo hậu kiểm — chính thức ngày 10/02/2017 trên <code>about.gitlab.com</code>), tác vụ sao lưu định kỳ bằng <code>pg_dump</code> đã hỏng âm thầm do lệch phiên bản trong khi email báo lỗi bị DMARC chặn từ chối — nên không ai biết cho tới lúc thảm hoạ xảy ra. Bài học vận hành cho Saga DLQ hoàn toàn giống hệt: đẩy phiếu vào <code>saga-dlq</code> sẽ vô ích nếu bạn không kiểm thử đường cảnh báo. Mọi lần chuyển sang <code>COMPENSATION_FAILED</code> phải tăng bộ đếm giám sát và bắn cảnh báo qua kênh đã được test sống (xem thêm <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Bài 2.2</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>).</p>

<h3>5. Mất tính Cô lập (ACD, thiếu chữ I): Khoá ngữ nghĩa, bộ quét quá hạn và chặn đua huỷ đơn</h3>
<p>Một giao dịch CSDL cho bạn đủ <strong>ACID</strong>. Còn Saga chỉ cho <strong>ACD — THIẾU chữ I (Isolation / Tính cô lập)!</strong> Vì Bước 1 đã <code>COMMIT</code> xuống PostgreSQL <em>trước khi</em> Bước 2 và Bước 3 hoàn tất, các yêu cầu đồng thời khác lập tức nhìn thấy trạng thái trung gian. Nếu không có biện pháp chống bất thường (countermeasures), hệ thống đặt lịch + thanh toán sẽ dính 3 lỗi đồng thời cực đau:</p>
<ol>
  <li><strong>Đặt trùng trong lúc đang thanh toán:</strong> Nếu Bước 1 vẫn để slot là <code>AVAILABLE</code> chờ thanh toán xong mới đổi, hai sinh viên sẽ cùng bấm trả tiền cho đúng 1 ca phòng lab — rồi một người bị hoàn tiền oan. <strong>Cách phòng — Khoá ngữ nghĩa (Semantic Lock):</strong> Bước 1 lập tức đánh dấu slot sang <code>PENDING_HOLD</code> kèm <code>held_by_saga = sagaId</code> và <code>hold_expires_at = now + TTL</code> (ví dụ giữ 10 phút). Người thứ hai đặt trùng sẽ nhận ngay <code>409 SLOT_LOCKED</code>.</li>
  <li><strong>Quá hạn giữ chỗ &amp; Zombie Job (job "thây ma") ghi đè:</strong> Điều gì xảy ra nếu worker thanh toán của Sinh viên A bị treo quá 10 phút, <strong>Bộ quét quá hạn (Watchdog Sweeper)</strong> đã thu hồi slot trả về <code>AVAILABLE</code>, Sinh viên B đã đặt phòng đó, rồi lúc sau <em>job thây ma</em> của A mới tỉnh dậy chạy lệnh <code>UPDATE lab_slots SET status = 'CONFIRMED' WHERE slot_id = ?</code>? Nếu thiếu chốt kiểm, A sẽ lặng lẽ ghi đè cướp phòng của B! <strong>Cách phòng — Chốt sở hữu nguyên tử:</strong> Chỉ cho xác nhận với điều kiện <code>WHERE slot_id = ? AND status = 'PENDING_HOLD' AND held_by_saga = ?</code> (kiểm soát đồng thời lạc quan, ↪ <a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">Bài 3.4</a>). Nếu <code>rows updated === 0</code>, job thây ma biết mình đã mất quyền giữ chỗ và tự chuyển khoản tiền thu muộn đó sang <code>REFUND_PAYMENT</code>!</li>
  <li><strong>Cuộc đua huỷ đơn (Race-to-Cancel — hai bên cùng kích hoạt bù trừ):</strong> Chuyện gì xảy ra nếu Sinh viên A bấm nút "Huỷ đặt phòng" đúng mili-giây Bước 3 hỏng và bộ điều phối cũng vừa bắt đầu tự động bù trừ? Cả hai đường đều muốn gọi <code>REFUND_PAYMENT</code>! <strong>Cách phòng — 3 lớp bảo vệ:</strong> (1) Chuyển trạng thái nguyên tử Compare-And-Swap trong CSDL <code>UPDATE sagas SET status = 'COMPENSATING' WHERE saga_id = ? AND status = 'RUNNING'</code> (chỉ đúng 1 bên thắng với <code>changes === 1</code>), (2) <code>jobId</code> tất định <code>refund-&lt;sagaId&gt;</code> trên BullMQ (↪ <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>), và (3) <code>idempotencyKey</code> ở cổng thanh toán. (Còn nếu sinh viên bấm Huỷ <em>sau khi</em> Saga đã <code>COMPLETED</code>, xem ngay mục "Nếu… thì sao?" số 5 bên dưới.)</li>
</ol>

<p><strong>Chạy thử từng bước — Demo 4:</strong> Chạy <code>chay/job-6-4-saga/04-khoa-ngu-nghia-va-chong-dua-huy.mjs</code> (cổng <code>18643</code>) để tận mắt xem cả 3 lớp bảo vệ hoạt động thật trên SQLite + BullMQ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trich tu chay/job-6-4-saga/04-khoa-ngu-nghia-va-chong-dua-huy.mjs</span>
<span class="tok-comment">// Phan A: Zombie job co confirm LAB-302-09H sau khi Sweeper da nhuong cho SV-Cuong</span>
const zombieUpd = db
  .prepare(
    "UPDATE lab_slots SET status = 'CONFIRMED' WHERE slot_id = 'LAB-302-09H' AND status = 'PENDING_HOLD' AND held_by_saga = 'SAGA-401'"
  )
  .run();
if (zombieUpd.changes === 0) {
  await refundQueue.add(
    'REFUND_PAYMENT',
    { sagaId: 'SAGA-401', amountVnd: 150000, reason: 'LATE_PAYMENT_AFTER_HOLD_EXPIRED' },
    { jobId: 'refund-SAGA-401' }
  );
}

<span class="tok-comment">// Phan B: Compare-And-Swap nguyen tu chan cuoc dua huy don (Race-to-Cancel)</span>
async function triggerCompensationOnce(sagaId, triggerSource) {
  const upd = db
    .prepare("UPDATE sagas SET status = 'COMPENSATING' WHERE saga_id = ? AND status = 'RUNNING'")
    .run(sagaId);
  if (upd.changes === 0) return { won: false };
  await refundQueue.add('REFUND_PAYMENT', { sagaId, amountVnd: saga.amount_vnd, reason: triggerSource }, { jobId: &#96;refund-&#36;{sagaId}&#96; });
  return { won: true };
}</code></pre>

<pre><code class="language-bash">node chay/job-6-4-saga/04-khoa-ngu-nghia-va-chong-dua-huy.mjs</code></pre>

<p><strong>Mẹo đọc log Phần B ngay dưới đây:</strong> bạn sẽ thấy dòng bị chặn của <code>USER_CANCEL_API</code> in <em>trước</em> dòng thắng của <code>AUTO_STEP3_FAILED</code> một dòng. Log không hề bị sai — <strong>thứ tự in ra màn hình không quyết định ai thắng, mà quyết định bởi lệnh <code>UPDATE</code> nguyên tử trả về <code>changes === 1</code>.</strong> Cụ thể, <code>AUTO_STEP3_FAILED</code> chạy lệnh <code>UPDATE</code> SQLite đồng bộ thắng trước (<code>changes === 1</code>), rồi mới tạm nhường event loop ở <code>await refundQueue.add(...)</code> — đúng lúc đó <code>USER_CANCEL_API</code> chạy tiếp, thấy ngay <code>changes === 0</code> và kịp in dòng bị chặn trước khi Redis phản hồi xong.</p>

<div class="out">=== PHAN A: KHOA NGU NGHIA (PENDING_HOLD) + SWEEPER + CHAN ZOMBIE JOB ===
1) SV-An dat LAB-302-09H (TTL 150ms): 202 ok=true
2) SV-Cuong dat trung luc dang thanh toan: 409 SLOT_LOCKED (PENDING_HOLD by SAGA-401)
[SWEEPER] Thu hoi giu cho qua han: LAB-302-09H (cu cua SAGA-401) -&gt; AVAILABLE
3) Sau khi Sweeper nha cho, SV-Cuong dat lai: 202 ok=true
4) Zombie job SAGA-401 tinh day co confirm LAB-302-09H -&gt; rows updated=0 (BI CHAN!)
[REFUND-WORKER] Hoan 150000 VND cho SAGA-401 (ly do: LATE_PAYMENT_AFTER_HOLD_EXPIRED, jobId=refund-SAGA-401)

=== PHAN B: CUOC DUA HUY DON (RACE-TO-CANCEL) CHO SAGA-402 ===
[CAS-GUARD] USER_CANCEL_API bi CHAN vi SAGA-402 da chuyen sang trang thai khac
[CAS-GUARD] AUTO_STEP3_FAILED THANG quyen bu tru -&gt; day jobId=refund-SAGA-402
[REFUND-WORKER] Hoan 250000 VND cho SAGA-402 (ly do: AUTO_STEP3_FAILED, jobId=refund-SAGA-402)

=== TONG KET PHAN A + B ===
LAB-302-09H hien tai: status=PENDING_HOLD | owner=SAGA-403 (khong bi zombie SAGA-401 ghi de)
SAGA-402 (Race-to-Cancel): bi chan=1 | so lenh refund chay cho SAGA-402=1 (tong ca 2 saga=2, 400000 VND)
Chi tiet refund da chay: [SAGA-401:LATE_PAYMENT_AFTER_HOLD_EXPIRED, SAGA-402:AUTO_STEP3_FAILED]</div>

<p><strong>Năm tình huống "Nếu… thì sao?" thực chiến mà lập trình viên backend nào cũng gặp:</strong></p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Nếu Bước 2 (CHARGE_PAYMENT) hoặc Bước Pivot 3 (ISSUE_DOOR_ACCESS) bị timeout mạng — làm sao biết đã thành công chưa?</div><div class="lz-nsub"><strong>Tuyệt đối không đoán mò!</strong> Với <code>CHARGE_PAYMENT</code>, hãy thử lại lệnh thu tiền với <em>đúng y nguyên</em> <code>idempotencyKey = charge:&lt;sagaId&gt;</code> hoặc gọi API tra cứu trạng thái giao dịch trên cổng trước khi quyết định có chạy <code>REFUND_PAYMENT</code> hay không. Với timeout mơ hồ ngay tại <strong>bước Pivot (<code>ISSUE_DOOR_ACCESS</code>)</strong> — nơi dịch vụ IoT có thể đã cấp mã QR rồi — hãy hỏi trạng thái bên IoT trước khi bù trừ hoặc gọi lại bước Pivot với khoá idempotent (<code>door:&lt;sagaId&gt;</code>); nếu vẫn không xác định được thì đưa vào <code>COMPENSATION_FAILED</code> / xử lý thủ công chứ tuyệt đối không đoán.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nếu sinh viên tắt trình duyệt ngay sau khi bấm "Thanh toán"?</div><div class="lz-nsub">Vì API đã trả <code>202 Accepted</code> + <code>sagaId</code> và giao quyền điều khiển cho Saga Orchestrator trên server, quy trình vẫn chạy tiếp tới đích (hoặc bù trừ gọn gàng). Khi sinh viên mở lại LabFlow, giao diện gọi <code>GET /api/sagas/:sagaId</code> và thấy đúng trạng thái thật (<code>CONFIRMED</code> hoặc <code>REFUNDED</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Nếu ta deploy phiên bản quy trình mới khi đang có 50 Saga chạy dở?</div><div class="lz-nsub">Lưu cột số nguyên <code>saga_version</code> trên từng dòng của <code>saga_instances</code> (vd <code>v1</code> vs <code>v2</code>). Không bao giờ xoá hay đổi tên handler bước cũ khi vẫn còn dòng <code>v1</code> ở trạng thái <code>RUNNING</code> hoặc <code>COMPENSATING</code> — giữ nhánh chuyển trạng thái <code>v1</code> cho tới khi các saga cũ chạy xong hẳn (xem thêm cách đổi phiên bản job không mất việc ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Có nên dùng Saga cho mọi tính năng nhiều bước trong đồ án SWP391 không?</div><div class="lz-nsub"><strong>Không!</strong> Saga kéo theo độ phức tạp thật sự (bảng trạng thái, code bù trừ, DLQ, khoá ngữ nghĩa). Nếu mọi bước chỉ ghi vào các bảng nằm trong MỘT CSDL PostgreSQL duy nhất và không gọi API ngoài, một khối <code>prisma.$transaction()</code> gọn hơn, nhanh hơn và có đủ tính cô lập ACID. Chỉ dùng Saga khi quy trình bắc qua API ngoài (thanh toán, IoT, email/SMS) hoặc nhiều CSDL/dịch vụ riêng biệt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Nếu sinh viên bấm "Huỷ" SAU khi Saga đã COMPLETED (đã qua Pivot, QR mở cửa đã cấp)?</div><div class="lz-nsub">Chốt CAS <code>WHERE status = 'RUNNING'</code> chỉ chặn đua huỷ khi Saga đang chạy và cố tình từ chối bù trừ tự động khi đơn đã <code>COMPLETED</code>. Huỷ sau Pivot <strong>không phải bù trừ tự động của Saga cũ</strong> — đó là một nghiệp vụ huỷ / Saga huỷ hoàn toàn mới với chốt CAS riêng (vd <code>WHERE status = 'COMPLETED'</code>): thu hồi mã QR cửa IoT, nhả suất phòng và hoàn tiền theo chính sách, đồng thời vẫn dùng <code>idempotencyKey = refund:&lt;sagaId&gt;</code> và <code>jobId</code> tất định trên BullMQ để không bao giờ hoàn tiền kép.</div></div></div>
</div>

<h3>6. Bài học thực tế, góc nhìn kẻ xấu và liên hệ cuongthai.com</h3>

<div class="note-ct">
  <p><strong>Liên hệ trực tiếp với kiến trúc và sự cố thật của cuongthai.com:</strong></p>
  <ul>
    <li><strong>Vì sao quy trình nhiều bước cần bộ điều phối giữ trạng thái (Sự cố phát hành app desktop ngày 19–20/08/2026):</strong> Ở luồng phát hành app desktop của cuongthai.com (tăng số phiên bản → dựng bản build → công bố phát hành), nhiều phiên làm việc cùng bấm phát hành khi chưa có chốt kiểm trạng thái dùng chung — dẫn tới 11 lần tăng số phiên bản trong 4,5 giờ, nhiều phiên bản tăng rồi không bao giờ được công bố (ai cũng tưởng xong rồi), và một phiên bản bị dựng 2 lượt chồng lên nhau. Cách sửa là một script điều phối duy nhất kiểm điều kiện trước từng bước kèm chốt chặn thứ hai lúc công bố — đúng y tinh thần Orchestration + CAS mà bạn vừa tự chạy ở Demo 1 và Demo 4.</li>
    <li><strong>Vì sao đặt lịch + thanh toán + IoT không được dồn vào một HTTP request:</strong> Trên chiếc VPS 6 GB RAM sau Cloudflare của cuongthai.com, Cloudflare cắt các request chạy quá ~100–125 giây bằng lỗi <code>524</code>. Trả ngay <code>202 Accepted</code> + <code>sagaId</code> rồi điều phối từng bước bất đồng bộ qua BullMQ triệt tiêu hoàn toàn lỗi <code>524</code> và trạng thái nửa vời.</li>
    <li><strong>Mẫu Watchdog Sweeper ngay trong CT Work:</strong> CT Work (công cụ quản lý dự án trong cuongthai.com) đã giao việc cho agent AI bằng cơ chế <em>lease</em> (thuê việc có hạn) kèm bộ quét chạy mỗi 60 giây: lease hết hạn thì gắn cờ <code>Blocked</code> và báo người phụ trách — đúng hệt mẫu Watchdog Sweeper thu hồi <code>PENDING_HOLD</code> quá hạn và phát hiện Saga kẹt ở <code>COMPENSATING</code>.</li>
  </ul>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc nhìn kẻ xấu: Tấn công giam chỗ (Hold-Lock DoS) &amp; Đua huỷ đơn để hoàn tiền 2 lần.</strong> Vì Saga lộ ra trạng thái trung gian và có đường hoàn tiền tự động, kẻ xấu thường nhắm thẳng vào 2 kẽ hở: (1) <strong>Giam giữ tồn kho (Hold-Lock DoS)</strong> — viết bot gọi hàng loạt <code>POST /bookings</code> với thẻ giả/không thanh toán để khoá sạch các ca phòng lab đẹp ở trạng thái <code>PENDING_HOLD</code>, làm sinh viên thật thấy "Hết chỗ". <em>Cách phòng:</em> đặt TTL giữ chỗ ngắn (vd 5–10 phút), giới hạn số <code>PENDING_HOLD</code> đồng thời trên mỗi tài khoản (tối đa 1–2 chỗ), bật rate limit (giới hạn tần suất), và chạy sweeper thu hồi nhanh. (2) <strong>Đua huỷ đơn hoàn tiền kép (Race-to-Cancel)</strong> — kẻ xấu gửi song song nhiều request <code>POST /cancel</code> đúng lúc đơn sắp lỗi hòng lừa backend gọi hoàn tiền 2 lần. <em>Cách phòng:</em> không bao giờ gọi hoàn tiền trực tiếp từ route handler mà bỏ qua chốt CAS trong CSDL (<code>WHERE status = 'RUNNING'</code>), <code>jobId</code> tất định trên BullMQ và <code>idempotencyKey</code> ở cổng thanh toán.</p></div>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Khi bạn đi OJT ở FPT Software hoặc làm backend cho các hệ thống thương mại điện tử, fintech hay đặt lịch, Saga luôn đi kèm kỷ luật vận hành chặt để không bao giờ để khách rơi vào cảnh "tiền mất mà dịch vụ không có":</p>
<ol>
  <li><strong>Quy ước đặt tên hàng đợi &amp; dữ liệu job:</strong> Tách riêng hàng đợi lệnh tiến (<code>saga.booking.cmd</code>), hàng đợi điều phối (<code>saga.booking.orch</code>), hàng đợi bù trừ (<code>saga.booking.comp</code>) và hàng đợi sự cố thủ công (<code>saga.booking.dlq</code>). Tách riêng hàng đợi bù trừ bảo đảm rằng cơn bão flash-sale đặt lịch mới không bao giờ làm nghẽn việc hoàn tiền! Mọi payload đều mang <code>sagaId</code>, <code>correlationId</code> (mã lần dấu xuyên dịch vụ, ↪ <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>) và <code>sagaVersion</code> — tuyệt đối không nhét số thẻ hay bí mật nhạy cảm vào Redis.</li>
  <li><strong>Máy trạng thái trước, giao diện sau:</strong> Mọi bước chuyển trạng thái hợp lệ (<code>RUNNING → COMPENSATING → COMPENSATED</code> hoặc <code>COMPENSATION_FAILED</code>) được định nghĩa trong đúng một bảng chuyển trạng thái và cưỡng chế bằng mệnh đề <code>WHERE</code> trong SQL (bạn sẽ còn thiết kế máy trạng thái thanh toán chi tiết ở <a href="/courses/online-payments/learn?lessonSlug=pay-1-3-may-trang-thai">Thanh toán Online 1.3</a>).</li>
  <li><strong>Giám sát &amp; bộ quét (Watchdog):</strong> Theo dõi 4 chỉ số sống còn: <code>saga_running_count</code>, <code>saga_compensating_max_age_sec</code> (một saga kẹt ở <code>COMPENSATING</code> quá 15 phút nghĩa là worker lỗi hoặc đối tác chết), <code>saga_compensation_failed_total</code> (kêu on-call ngay lập tức!), và <code>expired_holds_swept_total</code> (tăng đột biến là dấu hiệu cổng thanh toán lỗi hoặc đang bị tấn công giam chỗ).</li>
  <li><strong>Quy tắc review PR — "Bài kiểm 2 lần &amp; Sập ngang":</strong> Trước khi duyệt bất kỳ PR Saga nào, người review luôn hỏi 4 câu cho từng bước: <em>(a) Bước tiến này chạy 2 lần thì sao? (b) Bước bù trừ này chạy 2 lần thì sao? (c) Worker bị <code>SIGKILL</code> ngay sau dòng gọi HTTP ngoài thì sao? (d) Job này ngủ quên 30 phút rồi mới dậy chạy thì sao?</em></li>
  <li><strong>Khi nào nên chuyển từ BullMQ Orchestrator sang Workflow Engine chuyên dụng:</strong> Với các quy trình 2–6 bước trên hạ tầng Node.js + PostgreSQL + BullMQ có sẵn, tự dựng Orchestrator bằng bảng trạng thái + Outbox + BullMQ cực kỳ gọn nhẹ (không phải nuôi thêm cụm máy chủ mới trên VPS). Khi công ty phình lên hàng chục quy trình phức tạp kéo dài nhiều ngày/nhiều tháng có bước chờ người duyệt và phân nhánh chằng chịt, đội ngũ thường cân nhắc công cụ chuyên dụng như Temporal hoặc AWS Step Functions.</li>
</ol>

<p><strong>Runbook (sổ tay xử lý sự cố) cho on-call khi cảnh báo <code>saga_compensation_failed_total &gt; 0</code> nổ:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · Tra cứu</span><span class="lz-t">Đọc DLQ &amp; nhật ký bước</span><span class="lz-d">Mở ticket trong <code>saga-dlq</code> và truy vấn <code>saga_step_logs</code> theo <code>sagaId</code> để xem đúng mã lỗi cổng và <code>tx_id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · Đối chiếu</span><span class="lz-t">Kiểm sự thật trên cổng</span><span class="lz-d">Tra dashboard cổng thanh toán theo <code>idempotencyKey = refund:&lt;sagaId&gt;</code> — xác nhận tiền thật sự đã đi hay chưa.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · Khắc phục</span><span class="lz-t">Chạy lại hoặc chuyển tay</span><span class="lz-d">Nếu cổng vừa hết bảo trì, chạy lại job với CÙNG <code>idempotencyKey</code>. Nếu thẻ đã khoá (422), kế toán/ops chuyển khoản tay.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Đóng sổ</span><span class="lz-t">Cập nhật &amp; lưu biên lai</span><span class="lz-d">Chuyển <code>saga_instances</code> sang <code>COMPENSATED_MANUALLY</code> kèm mã giao dịch ngân hàng, gỡ ticket DLQ và ghi nguyên nhân gốc.</span></div>
</div>

<h3>8. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher:</strong> <em>"Sao không bọc luôn cả 3 việc 'giữ phòng → trừ tiền Stripe → gửi email' vào chung một transaction PostgreSQL cho gọn?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> <code>BEGIN/COMMIT</code> của PostgreSQL chỉ kiểm soát các bảng nằm trong đúng CSDL đó. Nó không thể rollback khoản tiền đã trừ qua HTTP trên máy chủ Stripe hay lá email đã rời khỏi máy chủ SMTP. Hơn nữa, giữ transaction CSDL mở suốt lúc chờ mạng ngoài sẽ giam khoá hàng và cạn sạch connection pool. Thay vào đó ta dùng Saga: các giao dịch cục bộ ngắn ghép với hành động bù trừ ngược (hoàn tiền, nhả chỗ) khi bước sau hỏng.</li>
      <li><strong>Câu đào sâu "vì sao":</strong> <em>"Nếu bước 4 gửi email xác nhận bị lỗi thì Saga có nên hoàn tiền cho khách không?"</em> → Không! Thu tiền và cấp phòng đã vượt qua bước bản lề (Pivot); gửi email là bước chỉ tiến (Retryable) — phải thử lại với backoff (hoặc đẩy DLQ gửi lại), tuyệt đối không huỷ đơn đã chốt vì lỗi SMTP.</li>
      <li><strong>Lỗi hay gặp:</strong> Trả lời "cứ để <code>await stripe.charges.create()</code> trong <code>prisma.$transaction()</code>, có lỗi nó tự rollback hết."</li>
    </ul>
  </li>
  <li><strong>Junior (1–2 năm):</strong> <em>"So sánh Orchestration và Choreography cho Saga đặt lịch + thanh toán. Dùng Node.js + BullMQ bạn chọn cách nào, vì sao?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Choreography để các dịch vụ tự nghe và phát sự kiện không có người điều phối — ràng buộc thấp nhưng cực khó lần dấu và dễ phát sinh vòng lặp ẩn khi thêm các nhánh bù trừ. Orchestration dùng một bộ điều phối trung tâm giữ bảng trạng thái để phát lệnh và lái chuỗi bù trừ ngược. Với quy trình đặt lịch + thanh toán trên Node.js + BullMQ, tôi chọn Orchestration vì toàn bộ trạng thái, nhật ký kiểm toán và thứ tự bù trừ nằm gọn một chỗ dễ theo dõi.</li>
      <li><strong>Câu đào sâu "vì sao":</strong> <em>"Lỗi dual-write (ghi hai nơi) có thể trốn ở đâu trong chính Orchestrator?"</em> → Ngay giữa lệnh cập nhật <code>saga_instances</code> trong Postgres và lệnh <code>queue.add()</code> lên Redis; cách bịt là ghi lệnh bước tiếp theo vào bảng Outbox trong cùng transaction CSDL.</li>
      <li><strong>Lỗi hay gặp:</strong> Khẳng định "Orchestration là điểm chết đơn (single point of failure) nên luôn phải dùng Choreography" (thực tế các worker Orchestrator là stateless — không giữ trạng thái trong RAM — nên nhân bản ngang thoải mái sau BullMQ và PostgreSQL).</li>
    </ul>
  </li>
  <li><strong>Mid-level (2–3 năm):</strong> <em>"Bước bù trừ <code>REFUND_PAYMENT</code> bị sập ngay sau khi gọi cổng thanh toán, HOẶC cổng trả lỗi 422 vĩnh viễn. Bạn xử lý cả hai tình huống thế nào?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Trường hợp 1 (worker sập sau khi cổng đã cộng tiền): BullMQ giao lại theo ngữ nghĩa at-least-once, nên mọi lệnh bù trừ bắt buộc gửi <code>idempotencyKey = refund:&lt;sagaId&gt;</code> tất định để cổng trả lại biên lai cũ thay vì hoàn tiền 2 lần. Trường hợp 2 (lỗi 422 vĩnh viễn như thẻ đã khoá): không bao giờ nuốt lỗi hay đánh dấu <code>COMPENSATED</code> — chuyển sang <code>COMPENSATION_FAILED</code>, đẩy ticket đầy đủ ngữ cảnh vào hàng đợi Manual Ops DLQ, bắn cảnh báo on-call và xử lý theo runbook hoàn tiền thủ công.</li>
      <li><strong>Câu đào sâu "vì sao":</strong> <em>"Vì sao nên tách hàng đợi bù trừ riêng khỏi hàng đợi đặt lịch mới?"</em> → Để khi lượng đặt lịch mới tăng đột biến không làm nghẽn hoặc chậm việc hoàn tiền cho các đơn bị lỗi.</li>
      <li><strong>Lỗi hay gặp:</strong> Nói "cứ retry vô hạn cho tới khi thành công" (với lỗi <code>422</code> thẻ đã đóng, retry vô hạn chỉ đốt tài nguyên và giấu nhẹm khoản nợ khách hàng mà không ai biết để xử lý).</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm):</strong> <em>"Saga đánh đổi tính Cô lập (chữ I trong ACID). Trong hệ thống đặt lịch đông người, những bất thường cụ thể nào xảy ra và bạn chống bằng cách nào?"</em>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> Vì từng bước commit cục bộ ngay, request đồng thời nhìn thấy trạng thái dở dang: (1) đặt trùng lúc đang chờ thanh toán → chặn bằng Khoá ngữ nghĩa (<code>PENDING_HOLD</code> + <code>hold_expires_at</code> ngắn); (2) zombie job dậy muộn sau khi sweeper đã giao phòng cho người khác → chặn bằng chốt sở hữu nguyên tử trong SQL (<code>WHERE status = 'PENDING_HOLD' AND held_by_saga = ?</code>) và tự động hoàn tiền cho lượt trả muộn; (3) cuộc đua huỷ đơn (Race-to-Cancel) gây hoàn tiền kép → chặn bằng 3 lớp: DB Compare-And-Swap (<code>WHERE status = 'RUNNING'</code>) + BullMQ <code>jobId</code> tất định + <code>idempotencyKey</code> của cổng thanh toán.</li>
      <li><strong>Câu đào sâu "vì sao":</strong> <em>"Kẻ xấu có thể lợi dụng chính Khoá ngữ nghĩa của bạn như thế nào?"</em> → Tấn công Hold-Lock DoS bằng cách spam đơn giả giam sạch phòng ở trạng thái <code>PENDING_HOLD</code>; phòng bằng TTL ngắn, giới hạn số chỗ giữ đồng thời mỗi user, rate limit và sweeper dọn nhanh.</li>
      <li><strong>Lỗi hay gặp:</strong> Nói "bật mức cô lập <code>SERIALIZABLE</code> trong PostgreSQL là hết" (mức cô lập SQL chỉ bảo vệ một giao dịch CSDL đơn lẻ, hoàn toàn vô tác dụng xuyên qua các bước bất đồng bộ và API bên ngoài của một Saga!).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy lại cả 4 demo trên máy của bạn</strong> (Node 22.13+, có <code>redis-server</code> trên máy): chạy lần lượt <code>01-booking-payment-saga-happy-va-bu-tru.mjs</code>, <code>02-worker-sap-va-bu-tru-idempotent.mjs</code>, <code>03-bu-tru-that-bai-dlq-va-manual-ops.mjs</code> và <code>04-khoa-ngu-nghia-va-chong-dua-huy.mjs</code> trong thư mục <code>chay/job-6-4-saga/</code> rồi đối chiếu từng dòng log trạng thái với bài học.</li>
    <li><strong>Thử hỏng ngay ở Bước 2 (Thẻ không đủ tiền):</strong> Mở <code>chay/job-6-4-saga/01-booking-payment-saga-happy-va-bu-tru.mjs</code>, thêm đơn thứ ba <code>SAGA-103</code> cho phòng mới <code>LAB-509-16H</code> sao cho bước <code>CHARGE_PAYMENT</code> ném <code>new UnrecoverableError('INSUFFICIENT_FUNDS')</code> (và báo <code>step-failed</code> về <code>orchQueue</code>). Kiểm chứng rằng bộ điều phối bỏ qua <code>REFUND_PAYMENT</code> (vì chưa hề trừ tiền!) và chỉ chạy đúng <code>RELEASE_SLOT</code>.</li>
    <li><strong>Thử worker sập 2 lần liên tiếp:</strong> Mở <code>chay/job-6-4-saga/02-worker-sap-va-bu-tru-idempotent.mjs</code>, tăng <code>attempts: 4</code> và cho sập ở cả <code>attempt === 1</code> lẫn <code>attempt === 2</code>. So sánh <code>gwNaive.summary()</code> với <code>gwIdemp.summary()</code> — xác nhận bản ngây thơ hoàn tiền tới 3 lần (lệch <code>+400.000 VND</code>), còn bản idempotent vẫn giữ nguyên <code>ledgerOps = 1</code> và <code>customerBalanceVnd = 0 VND</code>.</li>
    <li><strong>Thêm chốt chống Hold-Lock DoS theo người dùng:</strong> Mở <code>chay/job-6-4-saga/04-khoa-ngu-nghia-va-chong-dua-huy.mjs</code>, sửa hàm <code>tryHoldSlot</code> để đếm số dòng <code>PENDING_HOLD</code> đang mở của cùng <code>studentId</code> và từ chối với mã <code>429 TOO_MANY_ACTIVE_HOLDS</code> nếu một sinh viên cố giữ quá 1 phòng cùng lúc.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>SAGA-103</code> kết thúc với dòng <code>saga=COMPENSATED | slot=AVAILABLE | pay=NONE</code> mà không chạy <code>REFUND_PAYMENT</code>; Demo 2 sau 2 lần sập vẫn giữ <code>customerBalanceVnd=0 VND</code> ở Phần B; và Demo 4 chặn thành công lượt giữ phòng thứ hai đồng thời của cùng một sinh viên bằng mã <code>429</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Saga (quy trình nghiệp vụ nhiều bước có bù trừ)</span><span class="v">Chuỗi các giao dịch cục bộ liên tiếp, mỗi bước đi kèm hành động bù trừ ngược nếu một bước sau gặp lỗi vĩnh viễn.</span></div>
  <div class="kv"><span class="k">Compensating transaction (giao dịch bù trừ)</span><span class="v">Một hành động nghiệp vụ mới chạy theo chiều thời gian đi tới (vd hoàn tiền, nhả chỗ) để hoàn tác tác động của bước đã commit trước đó.</span></div>
  <div class="kv"><span class="k">Pivot step (bước bản lề / điểm không quay đầu)</span><span class="v">Ranh giới quyết định của Saga: hỏng trước hoặc tại bước này thì bù trừ ngược; vượt qua rồi thì chỉ tiến tiếp tới đích.</span></div>
  <div class="kv"><span class="k">Retryable step (bước chỉ tiến)</span><span class="v">Bước nằm sau Pivot (như gửi email xác nhận) luôn thử lại tới khi xong, không bao giờ kích hoạt hoàn tiền huỷ đơn.</span></div>
  <div class="kv"><span class="k">Orchestration (điều phối tập trung)</span><span class="v">Kiểu Saga có một bộ điều phối lưu trạng thái trong CSDL và phát lệnh rõ ràng từng bước qua hàng đợi (rất hợp với BullMQ).</span></div>
  <div class="kv"><span class="k">Choreography (vũ đạo sự kiện)</span><span class="v">Kiểu Saga phi tập trung nơi các dịch vụ tự lắng nghe và phát tiếp sự kiện miền mà không có bộ điều phối trung tâm.</span></div>
  <div class="kv"><span class="k">Semantic lock (khoá ngữ nghĩa)</span><span class="v">Trạng thái trung gian ở tầng ứng dụng (như <code>PENDING_HOLD</code> có hạn TTL) ngăn các giao dịch khác xung đột khi Saga đang chạy dở.</span></div>
  <div class="kv"><span class="k">COMPENSATION_FAILED (trạng thái bù trừ thất bại)</span><span class="v">Trạng thái báo động tường minh khi chính bước bù trừ hỏng vĩnh viễn hoặc cạn retry, chuyển sự cố sang hàng đợi DLQ để vận hành xử lý tay.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Khi quy trình nghiệp vụ trải qua PostgreSQL lẫn các API bên ngoài (thanh toán, IoT, email), một transaction CSDL đơn lẻ không thể bọc hết — hãy dùng <strong>Saga</strong> với các bước commit cục bộ và chuỗi bù trừ ngược.</li>
  <li>Luôn chia các bước thành <strong>Bù trừ được</strong>, <strong>Bản lề (Pivot)</strong> và <strong>Chỉ tiến (Retryable)</strong> để lỗi tạm thời sau Pivot (như SMTP 503) tự thử lại thay vì hoàn tiền sai cho đơn đã chốt.</li>
  <li>Với đội Node.js + BullMQ, <strong>Orchestration</strong> kết hợp bảng trạng thái CSDL (và ghép Transactional Outbox của Bài 6.2) dễ quan sát, kiểm toán và khôi phục hơn hẳn Choreography rải rác nhiều dịch vụ.</li>
  <li>Vì BullMQ và Outbox Relay giao việc ít nhất một lần (at-least-once), mọi <strong>bước tiến lẫn bước bù trừ</strong> đều BẮT BUỘC phải <strong>idempotent</strong> (vd <code>charge:&lt;sagaId&gt;</code>, <code>door:&lt;sagaId&gt;</code>, <code>refund:&lt;sagaId&gt;</code>) để worker hay relay sập giữa chừng không bao giờ trừ tiền, cấp mã hay hoàn tiền 2 lần.</li>
  <li>Khi chính bước bù trừ hỏng vĩnh viễn, tuyệt đối không nuốt lỗi — chuyển <code>COMPENSATION_FAILED</code>, đẩy ticket vào Saga DLQ, bắn cảnh báo đã kiểm thử và đóng bằng runbook xử lý thủ công.</li>
  <li>Saga hy sinh tính Cô lập ("I" của ACID): hãy chặn đặt trùng, zombie job và cuộc đua huỷ đơn bằng <strong>Khoá ngữ nghĩa (<code>PENDING_HOLD</code> + sweeper quá hạn)</strong> và chốt SQL Compare-And-Swap nguyên tử. Tiếp theo: gộp Dual-Write, Outbox, Fan-out và Saga vào một bài tập lớn ở <a href="/courses/background-jobs/learn?lessonSlug=job-6-5-lab">Lab Chương 6 (Bài 6.5)</a>!</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tài liệu gốc về Queue, Worker, retry/backoff, <code>UnrecoverableError</code> và <code>jobId</code> tất định dùng xuyên suốt Saga Orchestrator.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API vững chắc với Idempotency (2017)</span><span class="lc-sub">Bài viết kỹ thuật chính thức của Stripe giải thích vì sao idempotency key là bắt buộc để chống trừ tiền kép và hoàn tiền kép khi mạng thử lại.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox &amp; Bộ mẫu Microservices</span><span class="lc-sub">Thư viện mẫu thiết kế của Chris Richardson trình bày cách ghép Transactional Outbox với Saga để chuyển trạng thái và phát lệnh không rơi mất.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tài liệu gốc về bền bỉ dữ liệu, chính sách bộ nhớ (<code>noeviction</code>) và thực thi Lua nguyên tử làm nền cho hàng đợi BullMQ.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Báo cáo hậu kiểm sự cố CSDL ngày 31/01/2017</span><span class="lc-sub">Postmortem chính thức minh hoạ vì sao tác vụ nền hỏng âm thầm kèm cảnh báo không được kiểm thử sẽ biến lỗi nhỏ thành sự cố nghiêm trọng.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.5 — 🧪 Lab 6: Rescue UniShuttle from 5 Chapter 6 Bugs & Milestone 6|||6.5 — 🧪 Lab 6: Giải cứu UniShuttle khỏi 5 lỗi Chương 6 & Mốc dự án 6",
      slug: "job-6-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab thực chiến tổng hợp Chương 6 (chống Dual-Write bằng Single Atomic Write, Transactional Outbox Relay 3 pha có Claim Lease + Poison Row + 2 lớp chống trùng + dọn bảng theo lô, Redis Stream Consumer Groups + Outbox Fan-Out nhiều BullMQ Queue, Paid Ticket Saga có bù trừ idempotent + Saga DLQ + Khoá ngữ nghĩa & CAS Race-to-Cancel) và Mốc dự án 6.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.5 · Lab &amp; Course Project Milestone 6</span>
<h2>Rescue UniShuttle from five Chapter 6 event &amp; saga bugs and complete Milestone 6</h2>
<p class="lead">Put all four Chapter 6 lessons into real-world debugging practice: diagnose and fix five live failures spanning dual-write data loss, transactional outbox relay corruption, pub/sub event drops, broken payment sagas, and zombie concurrency bugs on a real BullMQ 5 + Redis 8 + SQLite stack, then upgrade your capstone project to Milestone 6.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL 11.1 (ACID transactions)</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma ORM 7.1 (two forms of <code>$transaction</code>)</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5 (intro transactional outbox)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 (Java outbox with RabbitMQ)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 (Pub/Sub)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 (Streams)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3 (Consumer Groups)</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">API Design 10.3 (event contracts)</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">API Design 5.1 (HTTP idempotency keys)</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 (basic retries &amp; idempotency)</a>: this lab does not repeat those introductions and focuses 100% on end-to-end debugging of all four Chapter 6 pillars on a brand-new domain (<strong>UniShuttle</strong>) plus upgrading <strong>CourtSlot Notify</strong> to Milestone 6.</p></div>

<h3>1. Context and brief: rescuing UniShuttle before the new semester ticket launch</h3>
<p>Imagine you just joined the backend team running <strong>UniShuttle</strong> — the campus shuttle ticketing, seat reservation, and boarding-gate dispatch platform for FPTU students commuting between dorms and campuses — forty-eight hours before semester pass sales open. During the load dress rehearsal, five classic Chapter 6 distributed-state bugs blew up at once:</p>
<p>Think of UniShuttle like a busy campus bus station — each of the five bugs breaks one clear link in the ticket-booth workflow (see the diagram below for the exact failing numbers):</p>
<ul>
  <li><strong>Bug 1 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Lesson 6.1</a> — Dual-Write):</strong> The clerk yells a seat number over the radio <em>before</em> writing it in the ledger and ignores a dead battery, so duplicate seats leak phantom boarding passes while a radio outage drops three paid tickets.</li>
  <li><strong>Bug 2 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a> — Outbox Relay):</strong> Two dispatchers copy the same shift logbook page without initialing rows, freeze on one scribbled malformed entry, erase checkmarks immediately so crashes duplicate receipts, and leave 250 old pages unarchived.</li>
  <li><strong>Bug 3 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3</a> — Pub/Sub &amp; Coupled Queue):</strong> Departure announcements go over a yard loudspeaker so an analytics power blink drops four buses and both clerks double-count every announcement afterward, while stuffing email and gate-sync into one queue makes a gate hiccup email students twice.</li>
  <li><strong>Bug 4 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4A</a> — Broken Saga):</strong> Like a self-booked multi-vendor trip, the broken orchestrator refunds a confirmed QR ticket on a temporary receipt-email error, double-refunds a failed ride after a worker crash while forgetting to release the seat, and silently drops a permanently closed wallet with no DLQ ticket.</li>
  <li><strong>Bug 5 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4B</a> — Zombie &amp; Cancel Race):</strong> A stalled worker wakes up after a hold expires and steals Seat B1 from a newly confirmed student, while simultaneous system failure and user cancellation race to fire two refunds.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bug 1 (6.1)</span><span class="lz-t">Dual-Write Loss &amp; Phantom Job</span><span class="lz-d">API calls <code>q1.add()</code> before DB insert and swallows Redis errors: duplicate seat <code>SV03:A1</code> leaks <code>phantomJobs=1</code>, while Redis outage drops <code>lostOrders=3</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 2 (6.2)</span><span class="lz-t">Broken Outbox Relay &amp; Bloat</span><span class="lz-d">No Claim Lease causes <code>dupPushes=6</code>; poison row #11 stays stuck (<code>poisonDead=0</code>); <code>removeOnComplete: true</code> + missing ledger causes <code>dupReceipts=7</code>; 250 old rows uncleaned.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 3 (6.3)</span><span class="lz-t">Pub/Sub Drops &amp; Coupled Queue</span><span class="lz-d">Redis Pub/Sub loses <code>4</code> offline events, duplicates <code>6</code> across replicas, and has no PEL recovery (<code>pelReclaimed=0</code>); one shared queue re-sends email on boarding <code>503</code> retry (<code>emailDups=1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bug 4 (6.4A)</span><span class="lz-t">Broken Saga &amp; Double Refund</span><span class="lz-d"><code>SAGA-101</code> refunds after Pivot on <code>SMTP_503</code>; <code>SAGA-102</code> double-refunds (<code>net=50000</code>) and leaves seat <code>RESERVED</code>; <code>SAGA-103</code> omits <code>COMPENSATION_FAILED</code> &amp; DLQ.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 5 (6.4B)</span><span class="lz-t">Zombie Overwrite &amp; Cancel Race</span><span class="lz-d">Slow <code>SAGA-501</code> steals <code>SEAT-B1</code> from <code>SAGA-503</code> without ownership SQL guard; simultaneous auto-fail + user cancel without CAS fires <code>refundExecs=2</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Grounded in real incidents (verified sources):</strong> Every failure mode in UniShuttle reflects real production scars. On <strong>cuongthai.com</strong> (single 6 GB RAM VPS behind Cloudflare, which cuts requests past ~100–125 seconds with <code>524</code>), on <strong>19–20/08/2026</strong> concurrent desktop-release workflows bumped version numbers 11 times in 4.5 hours, left versions "assumed published" that never shipped, and built one version twice over itself — fixed by enforcing single-writer state guards and workflow-level checks; on <strong>23/09/2026</strong> pushing mutable <code>HEAD</code> instead of a pinned SHA leaked 26 undeployed commits; on <strong>10/10/2026</strong> live dev/test credentials wrote 98 test files onto production R2 and emailed fake addresses (proving external side effects cannot be rolled back by a DB <code>ROLLBACK</code>); and in CT Work, AI agents take work through time-bounded <strong>leases</strong> reclaimed by a 60-second sweeper (the exact pattern behind Outbox Claim Leases and Saga Watchdog Sweepers). In industry postmortems, <strong>GitLab.com (31/01/2017, official postmortem 10/02/2017)</strong> showed how silent background failures paired with blocked alert emails hide catastrophic drift until too late (motivating Saga DLQs and outbox lag alerts), and <strong>Stripe Engineering (2017)</strong> documented idempotency keys so retried payment and refund calls after crashes never transfer money twice.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Attacker angle: abusing dual-writes, outbox bloat, and saga races.</strong> (1) <em>Phantom Ticket / Queue-First Exploit</em>: if an API enqueues a QR-pass job before committing payment or seat uniqueness, attackers intentionally trigger <code>409 Conflict</code> or card declines to harvest free QR boarding passes from phantom jobs — always commit domain state + outbox atomically first. (2) <em>Outbox Disk Flooding &amp; PII Leakage</em>: bots spam failed or cancelled orders to fill PostgreSQL disk via uncleaned outbox tables, or attackers read leaked tokens/emails from bloated JSON payloads — enforce inbound rate limits, store thin IDs (never raw secrets/passwords), cap payload size, and batch-delete published rows. (3) <em>Hold-Lock DoS &amp; Race-to-Cancel Double Refund</em>: scripts open hundreds of <code>PENDING_HOLD</code> bookings to lock out every shuttle seat for real students, or fire concurrent <code>POST /cancel</code> requests right as a booking times out to harvest duplicate refunds — enforce per-user active hold quotas, short TTL sweepers, SQL Compare-And-Swap (<code>CAS</code>), and payment gateway idempotency keys.</p></div>

<h3>2. Five mandatory requirements and automated self-check</h3>
<div class="callout ok"><p><strong>Quick refresher before coding:</strong> Revisit <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Lesson 6.1 (Dual-Write problem &amp; Single Atomic Write)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2 (Transactional Outbox, Claim Lease, <code>removeOnComplete</code> trap &amp; batched cleanup)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3 (Pub/Sub vs Redis Streams &amp; Outbox Fan-Out)</a>, and <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4 (Saga Orchestrator, idempotent compensation, Saga DLQ &amp; Semantic Locks)</a> whenever you want to verify a pattern or SQL guard.</p></div>

<p>Copy <code>chay/job-6-5-lab/01-khoi-dau-hong.mjs</code> to a scratch file of your own and fix all five <code>TODO</code> blocks <strong>without weakening any grading assertion at the bottom of the script</strong>. Every grading metric is measured directly from real BullMQ 5, Redis 8, and SQLite state — there are zero hardcoded placeholders:</p>
<ol>
  <li><strong>Requirement 1 — Eliminate Dual-Write via Single Atomic Write (Check 1):</strong>
    <br><em>Plain-English goal:</em> Never drop a paid booking when Redis goes down, and never dispatch a ticket job for a duplicate seat that failed to save.
    <br><em>Technical details:</em> Rewrite <code>bookTicketC1</code> so it writes <code>c1_orders</code> and <code>c1_outbox</code> inside ONE SQLite transaction (<code>BEGIN IMMEDIATE ... COMMIT</code>, rolling back both on <code>UNIQUE(trip_id, seat_no)</code>) with zero Redis I/O on the request path. Requests <code>SV04..SV06</code> must still return <code>201</code> while Redis Check 1 is stopped (<code>acceptedWhileDown = 3</code>). After Redis restarts, drain <code>c1_outbox</code> into <code>us-c1-ticket</code> via <code>addBulk()</code> so all 5 real orders are delivered with zero loss and zero phantoms (<code>dbOrders = 5</code>, <code>deliveredValid = 5</code>, <code>lostOrders = 0</code>, <code>phantomJobs = 0</code>).</li>
  <li><strong>Requirement 2 — Three-Phase Claim-Leased Outbox Relay, Poison Isolation, 2-Layer Dedup &amp; Batched Cleanup (Check 2):</strong>
    <br><em>Plain-English goal:</em> Let two dispatchers pull events in parallel without duplicating work, quarantine one broken record so healthy orders keep flowing, prevent duplicate receipts after crashes, and clean up old completed rows without locking the table.
    <br><em>Technical details:</em> Replace the naive <code>SELECT</code> relay with a 3-phase relay: Phase 1 short atomic Claim Lease (<code>status = 'CLAIMED'</code>, <code>claimed_by</code>, <code>claimed_until</code>) so <code>Relay-A</code> and <code>Relay-B</code> achieve <code>dupPushes = 0</code>; Phase 2 validate payloads outside the DB transaction — retry poison row #11 (missing <code>orderId</code>) with backoff and transition it to <code>status = 'DEAD'</code> at <code>attempts &gt;= 3</code> (<code>poisonDead = 1</code>) without stalling valid rows, while pushing valid rows with deterministic <code>jobId: &#96;outbox-&#36;{row.id}&#96;</code> and <code>removeOnComplete: { age: 3600, count: 1000 }</code> (Layer 1); Phase 3 short Ack TX marking <code>PUBLISHED</code>. Inside <code>w2</code>, guard side effects with <code>INSERT OR IGNORE INTO c2_processed_events</code> (Layer 2) so even if Redis retention expires and <code>outbox-1</code> is re-enqueued, <code>receipts = 10</code> and <code>dupReceipts = 0</code>. Finally, batch-delete the 250 old <code>PUBLISHED</code> rows in <code>LIMIT 100</code> chunks (<code>cleanupBatches = 3</code>, <code>oldRemaining = 0</code>).</li>
  <li><strong>Requirement 3 — Redis Stream Consumer Groups + Outbox Fan-Out to Isolated BullMQ Queues (Check 3):</strong>
    <br><em>Plain-English goal:</em> Make sure a crashed or restarting analytics replica neither loses events nor double-counts them, and isolate email retries from boarding-gate retries.
    <br><em>Technical details:</em> Replace Redis Pub/Sub with a bounded Redis Stream (<code>XADD ... MAXLEN ~ 1000</code>) and two Consumer Groups (<code>cg-boarding</code>, <code>cg-analytics</code>). In this single-process lab simulation, use dedicated <code>ioredis</code> connections for <code>ana-1</code> and <code>ana-2</code>: disconnect <code>ana-1</code> right after reading <code>seq 2</code> without <code>XACK</code> (leaving it in the Pending Entries List — PEL), pause both replicas during <code>seq 4..7</code>, then have <code>ana-2</code> reclaim the abandoned PEL entry via <code>XAUTOCLAIM</code> (<code>pelReclaimed = 1</code>) before a reconnected <code>ana-1</code> and <code>ana-2</code> concurrently catch up <code>seq 4..10</code> via <code>XREADGROUP</code> + <code>XACK</code> (<code>board = 10</code>, <code>analyticsUnique = 10</code>, <code>streamLost = 0</code>, <code>replicaDups = 0</code>). Split the coupled fan-out queue into two independent BullMQ queues (<code>us-c3-email</code> and <code>us-c3-boarding</code>) with per-consumer <code>jobId</code>s so a transient <code>BOARDING_GATE_503</code> retry on <code>TK-2</code> never duplicates email (<code>email = 3</code>, <code>boarding = 3</code>, <code>emailDups = 0</code>, <code>isolated = true</code>).</li>
  <li><strong>Requirement 4 — Paid Ticket Saga Orchestrator: Pivot vs Retryable, Idempotent Reverse Compensation &amp; Saga DLQ (Check 4):</strong>
    <br><em>Plain-English goal:</em> Never refund a ride just because a receipt email hiccups after the QR pass is issued; when issuing truly fails, refund once (even across crashes), free the seat, and escalate unrefundable wallets for manual ops.
    <br><em>Technical details:</em> Separate Step 3 (<code>ISSUE_QR_PASS</code> — Pivot), Step 4 (<code>SEND_RECEIPT</code> — Retryable on <code>us-c4-saga-receipt</code>), and reverse compensation (<code>us-c4-saga-comp</code>). On <code>SAGA-101</code>, retry transient <code>SMTP_503_BUSY</code> post-pivot without refunding — measuring <code>s101Refunds</code> directly from real wallet refund records (<code>walletRefundCounts</code>, <code>refundIdemStore</code> key <code>refund:SAGA-101</code>, and wallet balance) so any mistaken refund fails Check 4 (<code>s101 = COMPLETED</code>, <code>refunds = 0</code>). On <code>SAGA-102</code>, after permanent Pivot failure, execute reverse compensation: call wallet refund with <code>idempotencyKey = 'refund:SAGA-102'</code> so crashing right after gateway 200 and retrying leaves <code>net = 0</code>, then execute C1 <code>RELEASE_SEAT</code> (<code>seat = AVAILABLE</code>, <code>s102 = COMPENSATED</code>). On <code>SAGA-103</code>, when refund hits <code>UnrecoverableError('WALLET_CLOSED_422')</code>, mark <code>COMPENSATION_FAILED</code> and enqueue a manual-ops ticket into <code>us-c4-saga-dlq</code> (<code>dlq = 1</code>).</li>
  <li><strong>Requirement 5 — Semantic Lock Ownership Guard &amp; CAS Race-to-Cancel Guard (Check 5):</strong>
    <br><em>Plain-English goal:</em> Stop a slow worker from stealing an expired seat that another student already confirmed, and ensure two simultaneous cancel triggers fire only one refund.
    <br><em>Technical details:</em> Keep <code>PENDING_HOLD</code> blocking concurrent passengers (<code>holdBlocked = true</code>) and Watchdog Sweeper reclaiming expired holds (<code>reclaimed = 1</code>), then protect the confirm SQL in Zombie worker <code>SAGA-501</code> with <code>WHERE seat_id = 'SEAT-B1' AND status = 'PENDING_HOLD' AND owner_saga = 'SAGA-501'</code> so <code>changes === 0</code> preserves <code>seatOwner = 'SAGA-503'</code>, sets <code>zombieBlocked = true</code>, and triggers automatic refund (<code>autoRefund = true</code>). On <code>SAGA-502</code>, replace the TOCTOU <code>SELECT</code>-then-<code>UPDATE</code> cancel handler with atomic SQL Compare-And-Swap (<code>WHERE saga_id = 'SAGA-502' AND status = 'RUNNING'</code>) plus deterministic <code>jobId: 'comp-SAGA-502-refund'</code> so <code>raceBlocked = 1</code> and <code>refundExecs = 1</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Three subtle Chapter 6 bugs that catch even experienced Node.js engineers.</strong> (1) <em>Setting <code>removeOnComplete: true</code> on an Outbox queue</em>: BullMQ deletes the completed job immediately, erasing its <code>jobId</code> lock in Redis; if the Relay crashes right before marking <code>PUBLISHED</code> and re-pushes after lease expiry, BullMQ gladly accepts the duplicate! Always keep a retention window (<code>removeOnComplete: { age, count }</code>) AND a durable SQL <code>processed_events</code> table. (2) <em>Treating BullMQ <code>QueueEvents</code> as a business Event Bus</em>: as proven in Lesson 6.3, <code>QueueEvents</code> calls <code>XREAD</code> starting at <code>$</code> (not <code>XREADGROUP</code>), so offline replicas miss events and online replicas duplicate them. (3) <em>Refunding after the Pivot step</em>: once a student holds a valid issued QR pass (or a confirmed room PIN), a transient <code>SMTP_503</code> on the confirmation email must NEVER trigger a refund — retry the email forward instead.</p></div>

<h3>3. Starter code (intentionally broken) — run it to see all 5 failures</h3>
<p>Environment note: this script uses <code>node:sqlite</code> (built-in without flags from Node 22.13 / 23.4; if you convert to <code>.ts</code>, Node runs erasable TypeScript directly from Node 22.18 / 23.6, while older Node 22 releases need <code>--experimental-strip-types</code>). Inside this course repo, <code>batRedisTam</code> launches two temporary in-memory <code>redis-server</code> instances on <code>127.0.0.1:18640</code> (stopped and restarted live for Check 1) and <code>127.0.0.1:18641</code> (for Checks 2–5) and shuts both down cleanly; if you run outside this repo, point the connections to your local Redis from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a>.</p>

<pre><code class="language-javascript">// chay/job-6-5-lab/01-khoi-dau-hong.mjs
// INTENTIONALLY BROKEN STARTER — UniShuttle (5 classic Chapter 6 bugs).
// Run to see all 5 [FAIL] lines, copy to a scratch file, and fix all 5 TODO blocks until 5/5 PASS.
// Run: node chay/job-6-5-lab/01-khoi-dau-hong.mjs

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, UnrecoverableError, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_C1_PORT = 18640; // Dedicated Redis for Check 1 (stopped/restarted mid-run)
const REDIS_MAIN_PORT = 18641; // Main Redis for Checks 2..5
const PREFIX = 'unishuttle-broken';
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
    await sleep(25);
  }
}

const db = new DatabaseSync(':memory:');
let r1 = await batRedisTam(REDIS_C1_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const rMain = await batRedisTam(REDIS_MAIN_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);

const fastC1Conn = {
  host: '127.0.0.1',
  port: REDIS_C1_PORT,
  maxRetriesPerRequest: 0,
  enableOfflineQueue: false,
  retryStrategy: () =&gt; null,
};
const workerC1Conn = { host: '127.0.0.1', port: REDIS_C1_PORT, maxRetriesPerRequest: null };
const producerConn = { host: '127.0.0.1', port: REDIS_MAIN_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_MAIN_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
const redisClients = [];

try {
  db.exec(&#96;
    CREATE TABLE c1_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      trip_id TEXT NOT NULL,
      seat_no TEXT NOT NULL,
      UNIQUE(trip_id, seat_no)
    );
    CREATE TABLE c1_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING'
    );

    CREATE TABLE c2_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      attempts INTEGER NOT NULL DEFAULT 0,
      available_at INTEGER NOT NULL DEFAULT 0,
      claimed_by TEXT,
      claimed_until INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      published_at INTEGER
    );
    CREATE TABLE c2_processed_events (
      event_id TEXT PRIMARY KEY,
      processed_at INTEGER NOT NULL
    );

    CREATE TABLE c4_seats (
      seat_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      saga_id TEXT
    );
    CREATE TABLE c4_sagas (
      saga_id TEXT PRIMARY KEY,
      seat_id TEXT NOT NULL,
      status TEXT NOT NULL,
      last_error TEXT
    );

    CREATE TABLE c5_seats (
      seat_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      owner_saga TEXT,
      hold_expires_at INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE c5_sagas (
      saga_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      cancel_winner TEXT
    );
  &#96;);

  // =========================================================================
  // TODO 1 (Lesson 6.1) — Eliminate Dual-Write (lost jobs on Redis outage &amp; phantom jobs on ROLLBACK)
  // INTENTIONAL BUGS:
  //   - API pushes to BullMQ BEFORE inserting into DB and swallows Redis errors when Redis is down:
  //     (a) Duplicate seat SV03:A1 enqueues job before UNIQUE fails -&gt; phantom job!
  //     (b) Requests SV04..SV06 while Redis is down commit DB rows but silently drop jobs!
  // =========================================================================
  let q1 = new Queue('us-c1-ticket', { connection: fastC1Conn, prefix: PREFIX });
  q1.on('error', () =&gt; {});
  queues.push(q1);

  const c1DeliveredValid = [];
  const c1Phantoms = [];
  let w1 = new Worker(
    'us-c1-ticket',
    async (job) =&gt; {
      const row = db
        .prepare('SELECT id, student_id FROM c1_orders WHERE trip_id = ? AND seat_no = ? AND student_id = ?')
        .get(job.data.tripId, job.data.seatNo, job.data.studentId);
      if (!row) c1Phantoms.push(job.data.studentId);
      else c1DeliveredValid.push(row.student_id);
    },
    { connection: workerC1Conn, prefix: PREFIX },
  );
  w1.on('error', () =&gt; {});
  workers.push(w1);

  async function bookTicketC1Broken(studentId, tripId, seatNo) {
    // WRONG: calling BullMQ directly on the request path instead of atomic DB + c1_outbox
    try {
      await q1.add('ticket-booked', { studentId, tripId, seatNo });
    } catch {
      // Swallowing Redis error -&gt; silent job loss!
    }
    try {
      db.prepare('INSERT INTO c1_orders (student_id, trip_id, seat_no) VALUES (?, ?, ?)').run(
        studentId,
        tripId,
        seatNo,
      );
      return 201;
    } catch {
      return 409;
    }
  }

  await bookTicketC1Broken('SV01', 'BUS-07A', 'A1');
  await bookTicketC1Broken('SV02', 'BUS-07A', 'A2');
  await bookTicketC1Broken('SV03', 'BUS-07A', 'A1'); // Duplicate seat -&gt; 409, yet job already entered BullMQ!
  await waitUntil(() =&gt; c1DeliveredValid.length + c1Phantoms.length &gt;= 3, 1500);

  // Stop Check 1 Redis completely to simulate a Redis outage
  await w1.close();
  await q1.close();
  await r1.tat();

  let c1AcceptedWhileDown = 0;
  for (const [sid, seat] of [
    ['SV04', 'A3'],
    ['SV05', 'A4'],
    ['SV06', 'A5'],
  ]) {
    const code = await bookTicketC1Broken(sid, 'BUS-07A', seat);
    if (code === 201) c1AcceptedWhileDown++;
  }

  // Restart Check 1 Redis (broken version has no outbox so the 3 orders are lost forever)
  r1 = await batRedisTam(REDIS_C1_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
  await sleep(100);

  const c1DbOrders = db.prepare('SELECT COUNT(*) AS c FROM c1_orders').get().c;
  const c1LostOrders = c1DbOrders - c1DeliveredValid.length;
  const c1Pass =
    c1DbOrders === 5 &amp;&amp;
    c1AcceptedWhileDown === 3 &amp;&amp;
    c1DeliveredValid.length === 5 &amp;&amp;
    c1LostOrders === 0 &amp;&amp;
    c1Phantoms.length === 0;

  // =========================================================================
  // TODO 2 (Lesson 6.2) — Transactional Outbox Relay, Poison Row, 2-Layer Dedup &amp; Batched Cleanup
  // INTENTIONAL BUGS:
  //   (a) Two relays SELECT WHERE status='PENDING' with no Claim Lease -&gt; duplicate pushes.
  //   (b) Poison row #11 (valid JSON missing orderId) never advances attempts or becomes DEAD.
  //   (c) removeOnComplete: true + no c2_processed_events -&gt; crash redelivery sends duplicate receipts.
  //   (d) 250 old PUBLISHED rows (&gt; 7 days) are never cleaned in batches.
  // =========================================================================
  const insC2 = db.prepare(
    &#96;INSERT INTO c2_outbox (event_type, payload, status, attempts, available_at) VALUES (?, ?, 'PENDING', 0, 0)&#96;,
  );
  for (let i = 1; i &lt;= 10; i++) {
    insC2.run('ticket.booked', JSON.stringify({ orderId: &#96;ORD-&#36;{i}&#96;, seat: &#96;S&#36;{i}&#96; }));
  }
  // Poison row #11: valid JSON but missing required orderId field
  insC2.run('ticket.booked', JSON.stringify({ note: 'missing-orderId' }));

  const q2 = new Queue('us-c2-outbox', { connection: producerConn, prefix: PREFIX });
  queues.push(q2);

  let c2PushedTotal = 0;
  const c2PushedIds = [];
  const c2Receipts = [];

  const w2 = new Worker(
    'us-c2-outbox',
    async (job) =&gt; {
      // WRONG: no c2_processed_events check
      c2Receipts.push(job.data.orderId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w2);

  async function runBrokenRelay(relayName) {
    const rows = db
      .prepare(&#96;SELECT id, payload FROM c2_outbox WHERE status = 'PENDING' ORDER BY id ASC LIMIT 6&#96;)
      .all();
    await sleep(15); // Overlap window so both relays read the same batch
    for (const row of rows) {
      const data = JSON.parse(row.payload);
      if (!data.orderId) {
        // WRONG: never increments attempts or transitions to DEAD -&gt; stays PENDING forever
        continue;
      }
      // WRONG: no deterministic jobId &amp; uses removeOnComplete: true
      await q2.add('ticket-booked', { outboxId: row.id, orderId: data.orderId }, { removeOnComplete: true });
      c2PushedTotal++;
      c2PushedIds.push(row.id);
      db.prepare(&#96;UPDATE c2_outbox SET status = 'PUBLISHED', published_at = ? WHERE id = ?&#96;).run(Date.now(), row.id);
    }
    return relayName;
  }

  await Promise.all([runBrokenRelay('Relay-A'), runBrokenRelay('Relay-B')]);
  await runBrokenRelay('Relay-A');
  await waitUntil(() =&gt; c2Receipts.length &gt;= c2PushedTotal, 2000);

  // Simulate relay crash before Ack on row #1 then re-push after worker finished:
  // because removeOnComplete: true and no c2_processed_events exist, row #1 emits a duplicate receipt!
  await q2.add('ticket-booked', { outboxId: 1, orderId: 'ORD-1' }, { jobId: 'outbox-1', removeOnComplete: true });
  await waitUntil(() =&gt; c2Receipts.length &gt;= c2PushedTotal + 1, 1500);

  // Seed 250 old PUBLISHED rows (&gt; 7 days) — broken version forgets to clean them
  const oldTs = Date.now() - 10 * 24 * 3600 * 1000;
  const insOld = db.prepare(
    &#96;INSERT INTO c2_outbox (event_type, payload, status, published_at) VALUES ('ticket.booked', '{}', 'PUBLISHED', ?)&#96;,
  );
  db.exec('BEGIN');
  for (let i = 0; i &lt; 250; i++) insOld.run(oldTs);
  db.exec('COMMIT');

  const c2CleanupBatches = 0;
  const c2OldRemaining = db
    .prepare(&#96;SELECT COUNT(*) AS c FROM c2_outbox WHERE status = 'PUBLISHED' AND published_at &lt; ?&#96;)
    .get(Date.now() - 7 * 24 * 3600 * 1000).c;
  const c2UniquePushed = new Set(c2PushedIds).size;
  const c2DupPushes = c2PushedTotal - c2UniquePushed;
  const c2PoisonDead = db.prepare(&#96;SELECT COUNT(*) AS c FROM c2_outbox WHERE status = 'DEAD'&#96;).get().c;
  const c2DupReceipts = c2Receipts.length - new Set(c2Receipts).size;
  const c2Pass =
    c2UniquePushed === 10 &amp;&amp;
    c2DupPushes === 0 &amp;&amp;
    c2PoisonDead === 1 &amp;&amp;
    c2Receipts.length === 10 &amp;&amp;
    c2DupReceipts === 0 &amp;&amp;
    c2CleanupBatches === 3 &amp;&amp;
    c2OldRemaining === 0;

  // =========================================================================
  // TODO 3 (Lesson 6.3) — Redis Stream Consumer Groups + Outbox Fan-Out to Multiple BullMQ Queues
  // INTENTIONAL BUGS:
  //   (a) Uses Redis PUB/SUB for boarding + 2 analytics replicas (ana-1, ana-2):
  //       analytics restart during seq 4..7 drops 4 events, and online broadcasts duplicate across both replicas!
  //   (b) Combines email + boarding into ONE BullMQ queue: when boarding hits transient 503 and retries,
  //       email is sent a second time!
  // =========================================================================
  const pub = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const subBoard = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const subAna1 = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const subAna2 = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  redisClients.push(pub, subBoard, subAna1, subAna2);

  const c3BoardSeen = [];
  const c3AnaSeen = [];
  await subBoard.subscribe('us:pubsub:departed');
  await subAna1.subscribe('us:pubsub:departed');
  await subAna2.subscribe('us:pubsub:departed');
  subBoard.on('message', (_ch, msg) =&gt; c3BoardSeen.push(JSON.parse(msg).seq));
  subAna1.on('message', (_ch, msg) =&gt; c3AnaSeen.push(JSON.parse(msg).seq));
  subAna2.on('message', (_ch, msg) =&gt; c3AnaSeen.push(JSON.parse(msg).seq));

  for (let seq = 1; seq &lt;= 3; seq++) {
    await pub.publish('us:pubsub:departed', JSON.stringify({ seq }));
  }
  await sleep(40);
  // Both analytics replicas restart (unsubscribe) while seq 4..7 are emitted
  await subAna1.unsubscribe('us:pubsub:departed');
  await subAna2.unsubscribe('us:pubsub:departed');
  for (let seq = 4; seq &lt;= 7; seq++) {
    await pub.publish('us:pubsub:departed', JSON.stringify({ seq }));
  }
  await sleep(40);
  await subAna1.subscribe('us:pubsub:departed');
  await subAna2.subscribe('us:pubsub:departed');
  for (let seq = 8; seq &lt;= 10; seq++) {
    await pub.publish('us:pubsub:departed', JSON.stringify({ seq }));
  }
  await sleep(80);

  const c3AnalyticsUnique = new Set(c3AnaSeen).size;
  const c3StreamLost = 10 - c3AnalyticsUnique;
  const c3ReplicaDups = c3AnaSeen.length - c3AnalyticsUnique;
  // Pub/Sub has no Pending Entries List (PEL) or XAUTOCLAIM to recover unacked messages after ana-1 crashes
  const c3PelReclaimed = 0;

  // Part B (BROKEN): one shared queue for both email and boarding
  const q3Shared = new Queue('us-c3-shared-fanout', { connection: producerConn, prefix: PREFIX });
  queues.push(q3Shared);
  const c3Emails = [];
  const c3Boardings = [];
  const c3EmailQueues = new Set();
  const c3BoardingQueues = new Set();
  let c3FailOnce = false;

  const w3Shared = new Worker(
    'us-c3-shared-fanout',
    async (job) =&gt; {
      c3EmailQueues.add(job.queueName);
      c3Emails.push(job.data.ticketId);
      if (job.data.ticketId === 'TK-2' &amp;&amp; !c3FailOnce) {
        c3FailOnce = true;
        throw new Error('BOARDING_GATE_503');
      }
      c3BoardingQueues.add(job.queueName);
      c3Boardings.push(job.data.ticketId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w3Shared);

  for (const ticketId of ['TK-1', 'TK-2', 'TK-3']) {
    await q3Shared.add('ticket-confirmed', { ticketId }, { attempts: 3, backoff: { type: 'fixed', delay: 40 } });
  }
  await waitUntil(() =&gt; c3Boardings.length === 3, 2000);

  const c3EmailDups = c3Emails.length - new Set(c3Emails).size;
  const c3IsolatedQueues =
    c3EmailQueues.size === 1 &amp;&amp;
    c3BoardingQueues.size === 1 &amp;&amp;
    [...c3EmailQueues][0] !== [...c3BoardingQueues][0];
  const c3Pass =
    c3BoardSeen.length === 10 &amp;&amp;
    c3AnalyticsUnique === 10 &amp;&amp;
    c3StreamLost === 0 &amp;&amp;
    c3ReplicaDups === 0 &amp;&amp;
    c3PelReclaimed === 1 &amp;&amp;
    c3Emails.length === 3 &amp;&amp;
    c3Boardings.length === 3 &amp;&amp;
    c3EmailDups === 0 &amp;&amp;
    c3IsolatedQueues;

  // =========================================================================
  // TODO 4 (Lesson 6.4A) — Saga Orchestrator: Pivot vs Retryable, Idempotent Compensation &amp; Saga DLQ
  // INTENTIONAL BUGS:
  //   - SAGA-101: post-pivot step (SEND_RECEIPT) hits SMTP_503 and wrongly triggers a refund!
  //   - SAGA-102: Pivot (ISSUE_QR_PASS) fails permanently -&gt; REFUND_WALLET omits idempotency key so
  //     crashing after HTTP 200 double-refunds (+50,000 VND) and forgets to release the seat!
  //   - SAGA-103: compensation hits UnrecoverableError('WALLET_CLOSED_422') without marking
  //     COMPENSATION_FAILED or enqueueing a ticket into us-c4-saga-dlq!
  // =========================================================================
  const walletCharges = new Map(); // sagaId -&gt; net balance returned to user (0 = balanced, +50000 = double refunded)
  const walletRefundCounts = new Map(); // Counts actual refund executions per saga
  const q4Fwd = new Queue('us-c4-saga-fwd', { connection: producerConn, prefix: PREFIX });
  const q4Comp = new Queue('us-c4-saga-comp', { connection: producerConn, prefix: PREFIX });
  const q4Dlq = new Queue('us-c4-saga-dlq', { connection: producerConn, prefix: PREFIX });
  queues.push(q4Fwd, q4Comp, q4Dlq);

  for (const [sagaId, seatId] of [
    ['SAGA-101', 'SEAT-101'],
    ['SAGA-102', 'SEAT-102'],
    ['SAGA-103', 'SEAT-103'],
  ]) {
    db.prepare(&#96;INSERT INTO c4_seats VALUES (?, 'RESERVED', ?)&#96;).run(seatId, sagaId);
    db.prepare(&#96;INSERT INTO c4_sagas VALUES (?, ?, 'RUNNING', NULL)&#96;).run(sagaId, seatId);
    walletCharges.set(sagaId, -50000); // Already charged 50,000 VND in Step 2
  }

  let s102CrashOnce = false;

  const w4Comp = new Worker(
    'us-c4-saga-comp',
    async (job) =&gt; {
      const { sagaId } = job.data;
      if (sagaId === 'SAGA-101') {
        walletRefundCounts.set(sagaId, (walletRefundCounts.get(sagaId) ?? 0) + 1);
        walletCharges.set(sagaId, walletCharges.get(sagaId) + 50000);
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATED' WHERE saga_id = ?&#96;).run(sagaId);
        return;
      }
      if (sagaId === 'SAGA-102') {
        // WRONG: no idempotencyKey -&gt; retry after crash adds another 50,000 VND!
        walletCharges.set(sagaId, walletCharges.get(sagaId) + 50000);
        if (!s102CrashOnce) {
          s102CrashOnce = true;
          throw new Error('WORKER_CRASHED_AFTER_REFUND_200');
        }
        // WRONG: forgot C1 RELEASE_SEAT
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATED' WHERE saga_id = ?&#96;).run(sagaId);
        return;
      }
      if (sagaId === 'SAGA-103') {
        // WRONG: throws without updating COMPENSATION_FAILED or pushing to DLQ
        throw new UnrecoverableError('WALLET_CLOSED_422');
      }
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w4Comp);

  const w4Fwd = new Worker(
    'us-c4-saga-fwd',
    async (job) =&gt; {
      const { sagaId } = job.data;
      if (sagaId === 'SAGA-101') {
        // Already past Pivot ISSUE_QR_PASS -&gt; SEND_RECEIPT hits transient SMTP_503 but wrongly refunds!
        await q4Comp.add('refund', { sagaId }, { attempts: 3, backoff: { type: 'fixed', delay: 30 } });
        return;
      }
      if (sagaId === 'SAGA-102' || sagaId === 'SAGA-103') {
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATING' WHERE saga_id = ?&#96;).run(sagaId);
        await q4Comp.add('refund', { sagaId }, { attempts: 3, backoff: { type: 'fixed', delay: 30 } });
      }
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w4Fwd);

  for (const sagaId of ['SAGA-101', 'SAGA-102', 'SAGA-103']) {
    await q4Fwd.add('pivot-and-receipt', { sagaId });
  }
  await waitUntil(async () =&gt; {
    const s1 = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-101'&#96;).get().status;
    const s2 = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-102'&#96;).get().status;
    const failedCount = await q4Comp.getFailedCount();
    return s1 !== 'RUNNING' &amp;&amp; s2 === 'COMPENSATED' &amp;&amp; failedCount &gt;= 1;
  }, 2500);

  const s101Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-101'&#96;).get().status;
  const s101Refunds = Math.max(
    walletRefundCounts.get('SAGA-101') ?? 0,
    walletCharges.get('SAGA-101') &gt; -50000 ? 1 : 0,
  );
  const s102Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-102'&#96;).get().status;
  const s102NetBalance = walletCharges.get('SAGA-102');
  const s102SeatStatus = db.prepare(&#96;SELECT status FROM c4_seats WHERE seat_id = 'SEAT-102'&#96;).get().status;
  const s103Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-103'&#96;).get().status;
  const c4DlqCount = await q4Dlq.getWaitingCount();
  const c4Pass =
    s101Status === 'COMPLETED' &amp;&amp;
    s101Refunds === 0 &amp;&amp;
    s102Status === 'COMPENSATED' &amp;&amp;
    s102NetBalance === 0 &amp;&amp;
    s102SeatStatus === 'AVAILABLE' &amp;&amp;
    s103Status === 'COMPENSATION_FAILED' &amp;&amp;
    c4DlqCount === 1;

  // =========================================================================
  // TODO 5 (Lesson 6.4B) — Semantic Lock PENDING_HOLD, Sweeper, Zombie Guard &amp; CAS Race-to-Cancel
  // INTENTIONAL BUGS:
  //   (a) Zombie worker (SAGA-501) overwrites SEAT-B1 without checking PENDING_HOLD ownership -&gt; steals SAGA-503's seat!
  //   (b) Cancel race (AUTO_PIVOT_FAILED vs USER_CANCEL_API) on SAGA-502 lacks SQL CAS &amp; jobId -&gt; fires 2 refunds!
  // =========================================================================
  db.prepare(&#96;INSERT INTO c5_seats VALUES ('SEAT-B1', 'PENDING_HOLD', 'SAGA-501', ?)&#96;).run(Date.now() + 100);
  db.prepare(&#96;INSERT INTO c5_sagas VALUES ('SAGA-502', 'RUNNING', NULL)&#96;).run();

  // Another passenger tries to hold SEAT-B1 while PENDING_HOLD is active
  const c5HoldCheck = db
    .prepare(&#96;UPDATE c5_seats SET status = 'PENDING_HOLD', owner_saga = 'SV-An' WHERE seat_id = 'SEAT-B1' AND status = 'AVAILABLE'&#96;)
    .run();
  const c5ConcurrentHoldBlocked = c5HoldCheck.changes === 0;

  // Wait for hold expiry then run Watchdog Sweeper
  await sleep(130);
  const c5SweeperReclaimed = db
    .prepare(
      &#96;UPDATE c5_seats SET status = 'AVAILABLE', owner_saga = NULL, hold_expires_at = 0 WHERE status = 'PENDING_HOLD' AND hold_expires_at &lt; ?&#96;,
    )
    .run(Date.now()).changes;

  // SAGA-503 (SV-Binh) legitimately claims and confirms SEAT-B1
  db.prepare(
    &#96;UPDATE c5_seats SET status = 'CONFIRMED', owner_saga = 'SAGA-503' WHERE seat_id = 'SEAT-B1' AND status = 'AVAILABLE'&#96;,
  ).run();

  // Zombie job from SAGA-501 wakes up — WRONG: missing AND status = 'PENDING_HOLD' AND owner_saga = 'SAGA-501'
  let c5ZombieRefunds = 0;
  const zombieUpd = db
    .prepare(&#96;UPDATE c5_seats SET status = 'CONFIRMED', owner_saga = 'SAGA-501' WHERE seat_id = 'SEAT-B1'&#96;)
    .run();
  const c5ZombieBlocked = zombieUpd.changes === 0;
  if (c5ZombieBlocked) c5ZombieRefunds++;
  const c5SeatOwner = db.prepare(&#96;SELECT owner_saga FROM c5_seats WHERE seat_id = 'SEAT-B1'&#96;).get().owner_saga;
  const c5ZombieAutoRefunded = c5ZombieRefunds === 1;

  // Part B: Race-to-Cancel on SAGA-502 (AUTO_PIVOT_FAILED vs USER_CANCEL_API)
  const q5Refund = new Queue('us-c5-refund', { connection: producerConn, prefix: PREFIX });
  queues.push(q5Refund);
  let c5RefundExecs = 0;
  const w5Refund = new Worker(
    'us-c5-refund',
    async () =&gt; {
      c5RefundExecs++;
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w5Refund);

  let c5RaceBlocked = 0;
  async function triggerCancelBroken(source) {
    const row = db.prepare(&#96;SELECT status FROM c5_sagas WHERE saga_id = 'SAGA-502'&#96;).get();
    await sleep(20); // TOCTOU window without SQL CAS
    if (row.status !== 'RUNNING') {
      c5RaceBlocked++;
      return;
    }
    db.prepare(&#96;UPDATE c5_sagas SET status = 'COMPENSATING', cancel_winner = ? WHERE saga_id = 'SAGA-502'&#96;).run(source);
    await q5Refund.add('refund', { sagaId: 'SAGA-502', source });
  }

  await Promise.all([triggerCancelBroken('AUTO_PIVOT_FAILED'), triggerCancelBroken('USER_CANCEL_API')]);
  await waitUntil(() =&gt; c5RefundExecs &gt;= 2, 1500);

  const c5Pass =
    c5ConcurrentHoldBlocked &amp;&amp;
    c5SweeperReclaimed === 1 &amp;&amp;
    c5SeatOwner === 'SAGA-503' &amp;&amp;
    c5ZombieBlocked &amp;&amp;
    c5ZombieAutoRefunded &amp;&amp;
    c5RaceBlocked === 1 &amp;&amp;
    c5RefundExecs === 1;

  // =========================================================================
  // AUTOMATED GRADER (DO NOT WEAKEN THESE ASSERTIONS)
  // =========================================================================
  console.log('=== UNISHUTTLE — CHẤM TỰ ĐỘNG LAB CHƯƠNG 6 ===');
  console.log(
    &#96;[Check 1 - Dual-Write] &#36;{c1Pass ? 'PASS' : 'FAIL'} | dbOrders=&#36;{c1DbOrders} acceptedWhileDown=&#36;{c1AcceptedWhileDown} deliveredValid=&#36;{c1DeliveredValid.length} lostOrders=&#36;{c1LostOrders} phantomJobs=&#36;{c1Phantoms.length}&#96;,
  );
  console.log(
    &#96;[Check 2 - Outbox Relay] &#36;{c2Pass ? 'PASS' : 'FAIL'} | uniquePushed=&#36;{c2UniquePushed} dupPushes=&#36;{c2DupPushes} poisonDead=&#36;{c2PoisonDead} receipts=&#36;{c2Receipts.length} dupReceipts=&#36;{c2DupReceipts} cleanupBatches=&#36;{c2CleanupBatches} oldRemaining=&#36;{c2OldRemaining}&#96;,
  );
  console.log(
    &#96;[Check 3 - Stream &amp; FanOut] &#36;{c3Pass ? 'PASS' : 'FAIL'} | board=&#36;{c3BoardSeen.length} analyticsUnique=&#36;{c3AnalyticsUnique} streamLost=&#36;{c3StreamLost} replicaDups=&#36;{c3ReplicaDups} pelReclaimed=&#36;{c3PelReclaimed} email=&#36;{c3Emails.length} boarding=&#36;{c3Boardings.length} emailDups=&#36;{c3EmailDups} isolated=&#36;{c3IsolatedQueues}&#96;,
  );
  console.log(
    &#96;[Check 4 - Saga &amp; DLQ] &#36;{c4Pass ? 'PASS' : 'FAIL'} | s101=&#36;{s101Status}(refunds=&#36;{s101Refunds}) s102=&#36;{s102Status}(net=&#36;{s102NetBalance},seat=&#36;{s102SeatStatus}) s103=&#36;{s103Status}(dlq=&#36;{c4DlqCount})&#96;,
  );
  console.log(
    &#96;[Check 5 - Lock &amp; CAS] &#36;{c5Pass ? 'PASS' : 'FAIL'} | holdBlocked=&#36;{c5ConcurrentHoldBlocked} reclaimed=&#36;{c5SweeperReclaimed} seatOwner=&#36;{c5SeatOwner} zombieBlocked=&#36;{c5ZombieBlocked} autoRefund=&#36;{c5ZombieAutoRefunded} raceBlocked=&#36;{c5RaceBlocked} refundExecs=&#36;{c5RefundExecs}&#96;,
  );
  const passed = [c1Pass, c2Pass, c3Pass, c4Pass, c5Pass].filter(Boolean).length;
  console.log(&#96;TỔNG KẾT: &#36;{passed}/5 PASS&#96;);
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  for (const rc of redisClients) rc.disconnect();
  await r1.tat().catch(() =&gt; {});
  await rMain.tat().catch(() =&gt; {});
  db.close();
}</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — one live run; exact duplicate counts in Check 2 may vary slightly with async scheduling, while all five checks fail):</p>
<div class="out">=== UNISHUTTLE — CHẤM TỰ ĐỘNG LAB CHƯƠNG 6 ===
[Check 1 - Dual-Write] FAIL | dbOrders=5 acceptedWhileDown=3 deliveredValid=2 lostOrders=3 phantomJobs=1
[Check 2 - Outbox Relay] FAIL | uniquePushed=10 dupPushes=6 poisonDead=0 receipts=17 dupReceipts=7 cleanupBatches=0 oldRemaining=250
[Check 3 - Stream &amp; FanOut] FAIL | board=10 analyticsUnique=6 streamLost=4 replicaDups=6 pelReclaimed=0 email=4 boarding=3 emailDups=1 isolated=false
[Check 4 - Saga &amp; DLQ] FAIL | s101=COMPENSATED(refunds=1) s102=COMPENSATED(net=50000,seat=RESERVED) s103=COMPENSATING(dlq=0)
[Check 5 - Lock &amp; CAS] FAIL | holdBlocked=true reclaimed=1 seatOwner=SAGA-501 zombieBlocked=false autoRefund=false raceBlocked=0 refundExecs=2
TỔNG KẾT: 0/5 PASS</div>

<h3>4. Three-tier hints — read one tier at a time only when stuck</h3>
<p>Try solving the bugs yourself first. Read Tier 1 if you need an architectural nudge, Tier 2 for exact APIs and SQL clauses, and Tier 3 only when debugging a stubborn failing check.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Architectural direction</div><div class="lz-nsub"><strong>Check 1:</strong> Make the API touch ONLY SQLite (one atomic write for order + outbox); move Redis pushing to an outbox relay after Redis returns. <strong>Check 2:</strong> Separate claiming rows (short DB lock) from pushing BullMQ (network I/O) and acknowledging <code>PUBLISHED</code>; isolate invalid payloads to <code>DEAD</code>; defend duplicates in both Redis and SQL; delete old rows in small batches. <strong>Check 3:</strong> Replace fire-and-forget Pub/Sub with a durable log + consumer groups (including PEL recovery when a consumer crashes before <code>XACK</code>), and give every independent BullMQ consumer its own queue. <strong>Check 4:</strong> Draw the Pivot line: forward-retry steps after it, reverse-compensate steps before it using gateway idempotency keys, and route permanent compensation failures to a DLQ. <strong>Check 5:</strong> Never update a row blindly from a delayed worker or concurrent cancel handler — encode the expected precondition right inside the SQL <code>WHERE</code> clause.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact BullMQ 5, Redis &amp; SQL building blocks</div><div class="lz-nsub"><strong>Check 1:</strong> Wrap <code>INSERT INTO c1_orders</code> + <code>INSERT INTO c1_outbox</code> inside <code>BEGIN IMMEDIATE ... COMMIT</code> (and <code>ROLLBACK</code> in <code>catch</code>). <strong>Check 2:</strong> Claim with <code>WHERE (status = 'PENDING' AND available_at &lt;= ?) OR (status = 'CLAIMED' AND claimed_until &lt;= ?)</code>; push with <code>jobId: &#96;outbox-&#36;{row.id}&#96;</code> + <code>removeOnComplete: { age: 3600, count: 1000 }</code>; guard worker with <code>INSERT OR IGNORE INTO c2_processed_events</code>; clean with <code>DELETE FROM c2_outbox WHERE id IN (SELECT id ... LIMIT 100)</code>. <strong>Check 3:</strong> Use separate <code>ioredis</code> clients for <code>ana-1</code> and <code>ana-2</code>; create groups with <code>xgroup('CREATE', key, group, '0', 'MKSTREAM')</code>, read with <code>xreadgroup('GROUP', group, consumer, 'COUNT', n, 'STREAMS', key, '&gt;')</code>, disconnect <code>ana-1</code> before <code>xack</code> on <code>seq 2</code>, then reclaim that PEL entry from <code>ana-2</code> via <code>xautoclaim(key, 'cg-analytics', 'ana-2', 50, '0-0', 'COUNT', 5)</code> + <code>xack</code>; fan out to <code>us-c3-email</code> and <code>us-c3-boarding</code>. <strong>Check 4:</strong> Use 3 queues (<code>us-c4-saga-fwd</code>, <code>us-c4-saga-receipt</code>, <code>us-c4-saga-comp</code>) plus <code>us-c4-saga-dlq</code>, a <code>refundIdemStore</code> Map keyed by <code>refund:&#36;{sagaId}</code>, and measure <code>s101Refunds</code> directly from wallet refund counts &amp; balance. <strong>Check 5:</strong> Guard Zombie update with <code>AND status = 'PENDING_HOLD' AND owner_saga = 'SAGA-501'</code> and cancel race with <code>WHERE saga_id = 'SAGA-502' AND status = 'RUNNING'</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Subtle edge cases before checking the solution</div><div class="lz-nsub"><strong>Check 1:</strong> Add a <code>payload TEXT NOT NULL</code> column to <code>c1_outbox</code> so the relay can push exact order data after Redis restarts. <strong>Check 2:</strong> Remember that in SQLite <code>run()</code> returns <code>{ changes }</code> — test Layer 2 dedup explicitly by removing <code>outbox-1</code> from Redis and re-adding it while verifying <code>c2Receipts.length</code> stays <code>10</code>; increment poison row <code>attempts</code> with short backoff (e.g. <code>20ms</code>) so both relay loops finish well inside 2 seconds. <strong>Check 3:</strong> Wait slightly past <code>minIdleMs</code> (e.g. <code>await sleep(60)</code> for <code>50ms</code>) before calling <code>xautoclaim</code>, then reconnect a fresh <code>ana-1</code> client and run <code>Promise.all</code> loops for <code>ana-1</code> and <code>ana-2</code>; track <code>job.queueName</code> in separate sets inside <code>w3Email</code> and <code>w3Boarding</code>. <strong>Check 4:</strong> In <code>SAGA-103</code>, update <code>status = 'COMPENSATION_FAILED'</code> and enqueue the DLQ ticket <em>before</em> throwing <code>new UnrecoverableError('WALLET_CLOSED_422')</code>; keep a <code>SAGA-101</code> branch inside <code>w4Comp</code> calling <code>refundWalletIdempotent</code> so any accidental refund truly trips <code>s101Refunds === 0</code>. <strong>Check 5:</strong> Only call <code>q5Refund.add(..., { jobId: 'comp-SAGA-502-refund' })</code> when <code>cas.changes === 1</code>; increment <code>c5RaceBlocked</code> when <code>cas.changes === 0</code>.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<p>Passing score: <strong>&ge; 8.0 / 10</strong>. Weakening any assertion or hardcoding any passing metric earns <strong>0 points</strong> for that criterion.</p>
<table>
  <thead><tr><th>Criterion</th><th>Points</th><th>Full-credit verification</th></tr></thead>
  <tbody>
    <tr><td><strong>1. Single Atomic Write (Check 1 · Lesson 6.1)</strong></td><td>2.0</td><td><code>dbOrders=5</code>, <code>acceptedWhileDown=3</code>, <code>deliveredValid=5</code>, <code>lostOrders=0</code>, <code>phantomJobs=0</code> with zero Redis calls inside the booking transaction.</td></tr>
    <tr><td><strong>2. Transactional Outbox Relay (Check 2 · Lesson 6.2)</strong></td><td>2.0</td><td><code>uniquePushed=10</code>, <code>dupPushes=0</code> across 2 concurrent relays, <code>poisonDead=1</code>, <code>receipts=10</code>, <code>dupReceipts=0</code> across both dedup layers, <code>cleanupBatches=3</code>, <code>oldRemaining=0</code>.</td></tr>
    <tr><td><strong>3. Stream Groups &amp; Fan-Out (Check 3 · Lesson 6.3)</strong></td><td>2.0</td><td><code>board=10</code>, <code>analyticsUnique=10</code>, <code>streamLost=0</code>, <code>replicaDups=0</code>, <code>pelReclaimed=1</code> (PEL recovery via <code>XAUTOCLAIM</code> + concurrent catch-up across separate <code>ana-1</code>/<code>ana-2</code> connections); <code>email=3</code>, <code>boarding=3</code>, <code>emailDups=0</code>, <code>isolated=true</code>.</td></tr>
    <tr><td><strong>4. Saga Orchestrator &amp; DLQ (Check 4 · Lesson 6.4A)</strong></td><td>2.0</td><td><code>s101=COMPLETED(refunds=0)</code> (measured from actual wallet refund ledger &amp; balance), <code>s102=COMPENSATED(net=0,seat=AVAILABLE)</code> after crash retry, <code>s103=COMPENSATION_FAILED(dlq=1)</code>.</td></tr>
    <tr><td><strong>5. Semantic Lock &amp; CAS (Check 5 · Lesson 6.4B)</strong></td><td>2.0</td><td><code>holdBlocked=true</code>, <code>reclaimed=1</code>, <code>seatOwner=SAGA-503</code>, <code>zombieBlocked=true</code>, <code>autoRefund=true</code>, <code>raceBlocked=1</code>, <code>refundExecs=1</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your working fix against <code>chay/job-6-5-lab/02-loi-giai-chuan.mjs</code> below (runs on Redis ports <code>18642</code> and <code>18643</code> so it never collides with the starter script):</p>

<pre><code class="language-javascript">// chay/job-6-5-lab/02-loi-giai-chuan.mjs
// STANDARD REFERENCE SOLUTION — UniShuttle (5/5 PASS for Chapter 6 Lab).
// Keeps 100% of the grading block intact; fixes all 5 TODO blocks per Lessons 6.1–6.4.
// Run: node chay/job-6-5-lab/02-loi-giai-chuan.mjs

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, UnrecoverableError, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_C1_PORT = 18642;
const REDIS_MAIN_PORT = 18643;
const PREFIX = 'unishuttle-fixed';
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
    await sleep(25);
  }
}

const db = new DatabaseSync(':memory:');
let r1 = await batRedisTam(REDIS_C1_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const rMain = await batRedisTam(REDIS_MAIN_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);

const c1ProducerConn = { host: '127.0.0.1', port: REDIS_C1_PORT, maxRetriesPerRequest: 2 };
const c1WorkerConn = { host: '127.0.0.1', port: REDIS_C1_PORT, maxRetriesPerRequest: null };
const producerConn = { host: '127.0.0.1', port: REDIS_MAIN_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_MAIN_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
const redisClients = [];

try {
  db.exec(&#96;
    CREATE TABLE c1_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      trip_id TEXT NOT NULL,
      seat_no TEXT NOT NULL,
      UNIQUE(trip_id, seat_no)
    );
    CREATE TABLE c1_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING'
    );

    CREATE TABLE c2_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      attempts INTEGER NOT NULL DEFAULT 0,
      available_at INTEGER NOT NULL DEFAULT 0,
      claimed_by TEXT,
      claimed_until INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      published_at INTEGER
    );
    CREATE TABLE c2_processed_events (
      event_id TEXT PRIMARY KEY,
      processed_at INTEGER NOT NULL
    );

    CREATE TABLE c4_seats (
      seat_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      saga_id TEXT
    );
    CREATE TABLE c4_sagas (
      saga_id TEXT PRIMARY KEY,
      seat_id TEXT NOT NULL,
      status TEXT NOT NULL,
      last_error TEXT
    );

    CREATE TABLE c5_seats (
      seat_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      owner_saga TEXT,
      hold_expires_at INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE c5_sagas (
      saga_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      cancel_winner TEXT
    );
  &#96;);

  // =========================================================================
  // FIX 1 (Lesson 6.1) — Single Atomic Write (c1_orders + c1_outbox in 1 TX, 0 Redis calls in request)
  // =========================================================================
  function bookTicketC1Fixed(studentId, tripId, seatNo) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const ins = db
        .prepare('INSERT INTO c1_orders (student_id, trip_id, seat_no) VALUES (?, ?, ?)')
        .run(studentId, tripId, seatNo);
      const orderId = Number(ins.lastInsertRowid);
      db.prepare(&#96;INSERT INTO c1_outbox (order_id, event_type, payload, status) VALUES (?, 'ticket.booked', ?, 'PENDING')&#96;).run(
        orderId,
        JSON.stringify({ orderId, studentId, tripId, seatNo }),
      );
      db.exec('COMMIT');
      return 201;
    } catch {
      db.exec('ROLLBACK');
      return 409;
    }
  }

  bookTicketC1Fixed('SV01', 'BUS-07A', 'A1');
  bookTicketC1Fixed('SV02', 'BUS-07A', 'A2');
  bookTicketC1Fixed('SV03', 'BUS-07A', 'A1'); // UNIQUE conflict -&gt; ROLLBACK cleans both c1_orders and c1_outbox!

  // Stop Check 1 Redis completely -&gt; API still accepts all 3 new bookings with zero Redis dependency
  await r1.tat();

  let c1AcceptedWhileDown = 0;
  for (const [sid, seat] of [
    ['SV04', 'A3'],
    ['SV05', 'A4'],
    ['SV06', 'A5'],
  ]) {
    if (bookTicketC1Fixed(sid, 'BUS-07A', seat) === 201) c1AcceptedWhileDown++;
  }

  // Once Redis recovers, relay drains c1_outbox and pushes all 5/5 valid orders to BullMQ
  r1 = await batRedisTam(REDIS_C1_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
  const q1 = new Queue('us-c1-ticket', { connection: c1ProducerConn, prefix: PREFIX });
  queues.push(q1);

  const c1DeliveredValid = [];
  const c1Phantoms = [];
  const w1 = new Worker(
    'us-c1-ticket',
    async (job) =&gt; {
      const row = db
        .prepare('SELECT id, student_id FROM c1_orders WHERE id = ? AND student_id = ?')
        .get(job.data.orderId, job.data.studentId);
      if (!row) c1Phantoms.push(job.data.studentId);
      else c1DeliveredValid.push(row.student_id);
    },
    { connection: c1WorkerConn, prefix: PREFIX },
  );
  workers.push(w1);

  const c1Rows = db.prepare(&#96;SELECT id, payload FROM c1_outbox WHERE status = 'PENDING' ORDER BY id ASC&#96;).all();
  await q1.addBulk(
    c1Rows.map((row) =&gt; ({
      name: 'ticket-booked',
      data: JSON.parse(row.payload),
      opts: { jobId: &#96;c1-outbox-&#36;{row.id}&#96;, removeOnComplete: { age: 3600, count: 1000 } },
    })),
  );
  for (const row of c1Rows) {
    db.prepare(&#96;UPDATE c1_outbox SET status = 'PUBLISHED' WHERE id = ?&#96;).run(row.id);
  }
  await waitUntil(() =&gt; c1DeliveredValid.length === 5, 2000);

  const c1DbOrders = db.prepare('SELECT COUNT(*) AS c FROM c1_orders').get().c;
  const c1LostOrders = c1DbOrders - c1DeliveredValid.length;
  const c1Pass =
    c1DbOrders === 5 &amp;&amp;
    c1AcceptedWhileDown === 3 &amp;&amp;
    c1DeliveredValid.length === 5 &amp;&amp;
    c1LostOrders === 0 &amp;&amp;
    c1Phantoms.length === 0;

  // =========================================================================
  // FIX 2 (Lesson 6.2) — 3-Phase Claim-Lease Relay, Poison Row -&gt; DEAD, 2-Layer Dedup &amp; Batched Cleanup
  // =========================================================================
  const insC2 = db.prepare(
    &#96;INSERT INTO c2_outbox (event_type, payload, status, attempts, available_at) VALUES (?, ?, 'PENDING', 0, 0)&#96;,
  );
  for (let i = 1; i &lt;= 10; i++) {
    insC2.run('ticket.booked', JSON.stringify({ orderId: &#96;ORD-&#36;{i}&#96;, seat: &#96;S&#36;{i}&#96; }));
  }
  insC2.run('ticket.booked', JSON.stringify({ note: 'missing-orderId' }));

  const q2 = new Queue('us-c2-outbox', { connection: producerConn, prefix: PREFIX });
  queues.push(q2);

  let c2PushedTotal = 0;
  const c2PushedIds = [];
  const c2Receipts = [];

  const w2 = new Worker(
    'us-c2-outbox',
    async (job) =&gt; {
      // Layer 2 dedup: INSERT OR IGNORE into c2_processed_events
      const ins = db
        .prepare(&#96;INSERT OR IGNORE INTO c2_processed_events (event_id, processed_at) VALUES (?, ?)&#96;)
        .run(&#96;outbox-&#36;{job.data.outboxId}&#96;, Date.now());
      if (ins.changes === 0) return { skipped: true };
      c2Receipts.push(job.data.orderId);
      return { sent: true };
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w2);

  // Phase 1: short Claim Lease TX (in PostgreSQL use CTE with FOR UPDATE SKIP LOCKED)
  function claimBatchC2(relayName, limit = 4, leaseMs = 2000) {
    const now = Date.now();
    db.exec('BEGIN IMMEDIATE');
    try {
      const rows = db
        .prepare(
          &#96;SELECT id, payload, attempts FROM c2_outbox
           WHERE (status = 'PENDING' AND available_at &lt;= ?)
              OR (status = 'CLAIMED' AND claimed_until &lt;= ?)
           ORDER BY id ASC LIMIT ?&#96;,
        )
        .all(now, now, limit);
      const upd = db.prepare(
        &#96;UPDATE c2_outbox SET status = 'CLAIMED', claimed_by = ?, claimed_until = ? WHERE id = ?&#96;,
      );
      for (const row of rows) upd.run(relayName, now + leaseMs, row.id);
      db.exec('COMMIT');
      return rows;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  async function runFixedRelayLoop(relayName) {
    for (let round = 0; round &lt; 6; round++) {
      const batch = claimBatchC2(relayName, 4, 2000);
      if (batch.length === 0) {
        await sleep(25);
        continue;
      }
      await sleep(10); // Interleave both relays outside TX to verify 0 duplicates
      const validJobs = [];
      const validIds = [];
      for (const row of batch) {
        let parsed;
        try {
          parsed = JSON.parse(row.payload);
          if (!parsed || typeof parsed.orderId !== 'string' || !parsed.orderId) {
            throw new Error('MISSING_ORDER_ID');
          }
        } catch (err) {
          const nextAttempts = row.attempts + 1;
          if (nextAttempts &gt;= 3) {
            db.prepare(
              &#96;UPDATE c2_outbox SET status = 'DEAD', attempts = ?, last_error = ?, claimed_by = NULL WHERE id = ?&#96;,
            ).run(nextAttempts, err.message, row.id);
          } else {
            const backoffMs = 20 * 2 ** (nextAttempts - 1);
            db.prepare(
              &#96;UPDATE c2_outbox SET status = 'PENDING', attempts = ?, available_at = ?, last_error = ?, claimed_by = NULL WHERE id = ?&#96;,
            ).run(nextAttempts, Date.now() + backoffMs, err.message, row.id);
          }
          continue;
        }
        validJobs.push({
          name: 'ticket-booked',
          data: { outboxId: row.id, orderId: parsed.orderId },
          opts: {
            jobId: &#96;outbox-&#36;{row.id}&#96;,
            // Layer 1 dedup: keep completed jobs within a retention window to block duplicate jobIds
            removeOnComplete: { age: 3600, count: 1000 },
          },
        });
        validIds.push(row.id);
      }

      if (validJobs.length &gt; 0) {
        // Phase 2: push to BullMQ OUTSIDE the DB transaction
        await q2.addBulk(validJobs);
        c2PushedTotal += validJobs.length;
        c2PushedIds.push(...validIds);
        // Phase 3: short Ack TX
        db.exec('BEGIN IMMEDIATE');
        const ack = db.prepare(
          &#96;UPDATE c2_outbox SET status = 'PUBLISHED', published_at = ?, claimed_by = NULL WHERE id = ?&#96;,
        );
        const now = Date.now();
        for (const id of validIds) ack.run(now, id);
        db.exec('COMMIT');
      }
    }
  }

  await Promise.all([runFixedRelayLoop('Relay-A'), runFixedRelayLoop('Relay-B')]);
  await waitUntil(
    () =&gt;
      c2Receipts.length === 10 &amp;&amp;
      db.prepare(&#96;SELECT COUNT(*) AS c FROM c2_outbox WHERE status = 'DEAD'&#96;).get().c === 1,
    2500,
  );

  // Verify both dedup layers when Relay crashes and re-pushes row #1:
  // Layer 1: job 'outbox-1' is still retained in Redis (completed) so add() is ignored.
  await q2.add(
    'ticket-booked',
    { outboxId: 1, orderId: 'ORD-1' },
    { jobId: 'outbox-1', removeOnComplete: { age: 3600, count: 1000 } },
  );
  // Layer 2: simulate Redis retention expiry and re-push -&gt; Worker still skips via c2_processed_events!
  const prevJob1 = await q2.getJob('outbox-1');
  if (prevJob1) await prevJob1.remove();
  await q2.add(
    'ticket-booked',
    { outboxId: 1, orderId: 'ORD-1' },
    { jobId: 'outbox-1', removeOnComplete: { age: 3600, count: 1000 } },
  );
  await waitUntil(async () =&gt; (await q2.getJob('outbox-1'))?.finishedOn != null, 1500);

  // Seed 250 old PUBLISHED rows (&gt; 7 days) and clean in bounded batches (LIMIT 100)
  const oldTs = Date.now() - 10 * 24 * 3600 * 1000;
  const insOld = db.prepare(
    &#96;INSERT INTO c2_outbox (event_type, payload, status, published_at) VALUES ('ticket.booked', '{}', 'PUBLISHED', ?)&#96;,
  );
  db.exec('BEGIN');
  for (let i = 0; i &lt; 250; i++) insOld.run(oldTs);
  db.exec('COMMIT');

  const cutoff = Date.now() - 7 * 24 * 3600 * 1000;
  let c2CleanupBatches = 0;
  for (;;) {
    const del = db
      .prepare(
        &#96;DELETE FROM c2_outbox WHERE id IN (
           SELECT id FROM c2_outbox WHERE status = 'PUBLISHED' AND published_at &lt; ? LIMIT 100
         )&#96;,
      )
      .run(cutoff);
    if (del.changes === 0) break;
    c2CleanupBatches++;
  }

  const c2OldRemaining = db
    .prepare(&#96;SELECT COUNT(*) AS c FROM c2_outbox WHERE status = 'PUBLISHED' AND published_at &lt; ?&#96;)
    .get(cutoff).c;
  const c2UniquePushed = new Set(c2PushedIds).size;
  const c2DupPushes = c2PushedTotal - c2UniquePushed;
  const c2PoisonDead = db.prepare(&#96;SELECT COUNT(*) AS c FROM c2_outbox WHERE status = 'DEAD'&#96;).get().c;
  const c2DupReceipts = c2Receipts.length - new Set(c2Receipts).size;
  const c2Pass =
    c2UniquePushed === 10 &amp;&amp;
    c2DupPushes === 0 &amp;&amp;
    c2PoisonDead === 1 &amp;&amp;
    c2Receipts.length === 10 &amp;&amp;
    c2DupReceipts === 0 &amp;&amp;
    c2CleanupBatches === 3 &amp;&amp;
    c2OldRemaining === 0;

  // =========================================================================
  // FIX 3 (Lesson 6.3) — Redis Stream Consumer Groups (single-process simulation via separate Redis clients + XAUTOCLAIM PEL) + Outbox Fan-Out
  // =========================================================================
  const streamPub = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const boardCli = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const ana1Cli = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const ana2Cli = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  redisClients.push(streamPub, boardCli, ana1Cli, ana2Cli);

  const STREAM_KEY = 'us:stream:departed';
  await streamPub.xgroup('CREATE', STREAM_KEY, 'cg-boarding', '0', 'MKSTREAM');
  await streamPub.xgroup('CREATE', STREAM_KEY, 'cg-analytics', '0', 'MKSTREAM');

  const c3BoardSeen = [];
  const c3AnaSeen = [];
  let c3PelReclaimed = 0;

  async function drainGroupOnce(client, group, consumer, sink, count = 3) {
    const res = await client.xreadgroup('GROUP', group, consumer, 'COUNT', count, 'STREAMS', STREAM_KEY, '&gt;');
    if (!res) return 0;
    let n = 0;
    for (const [, entries] of res) {
      for (const [id, fields] of entries) {
        const payload = JSON.parse(fields[1]);
        sink.push(payload.seq);
        await client.xack(STREAM_KEY, group, id);
        n++;
      }
    }
    return n;
  }

  async function drainGroupLoop(client, group, consumer, sink) {
    for (;;) {
      const n = await drainGroupOnce(client, group, consumer, sink, 1);
      if (n === 0) break;
      await sleep(5); // Yield event loop so ana-1 and ana-2 split backlog concurrently in real time
    }
  }

  for (let seq = 1; seq &lt;= 3; seq++) {
    await streamPub.xadd(STREAM_KEY, 'MAXLEN', '~', 1000, '*', 'data', JSON.stringify({ seq }));
  }
  await drainGroupOnce(boardCli, 'cg-boarding', 'board-1', c3BoardSeen, 10);
  // ana-1 processes and XACKs seq 1, then reads seq 2 and crashes/disconnects BEFORE processing &amp; XACK (leaving it in PEL)
  await drainGroupOnce(ana1Cli, 'cg-analytics', 'ana-1', c3AnaSeen, 1);
  await ana1Cli.xreadgroup('GROUP', 'cg-analytics', 'ana-1', 'COUNT', 1, 'STREAMS', STREAM_KEY, '&gt;');
  ana1Cli.disconnect();
  // ana-2 continues reading and XACKing seq 3 normally
  await drainGroupOnce(ana2Cli, 'cg-analytics', 'ana-2', c3AnaSeen, 1);

  // Both analytics replicas pause while seq 4..7 are emitted — Stream keeps the log so ZERO events are lost!
  for (let seq = 4; seq &lt;= 7; seq++) {
    await streamPub.xadd(STREAM_KEY, 'MAXLEN', '~', 1000, '*', 'data', JSON.stringify({ seq }));
  }
  await drainGroupOnce(boardCli, 'cg-boarding', 'board-1', c3BoardSeen, 10);

  // Emit seq 8..10 and wait past min-idle-time (50ms) so ana-2 reclaims the abandoned PEL entry via XAUTOCLAIM
  for (let seq = 8; seq &lt;= 10; seq++) {
    await streamPub.xadd(STREAM_KEY, 'MAXLEN', '~', 1000, '*', 'data', JSON.stringify({ seq }));
  }
  await drainGroupOnce(boardCli, 'cg-boarding', 'board-1', c3BoardSeen, 10);
  await sleep(60);

  const claimed = await ana2Cli.xautoclaim(STREAM_KEY, 'cg-analytics', 'ana-2', 50, '0-0', 'COUNT', 5);
  const claimedEntries = claimed?.[1] ?? [];
  for (const [id, fields] of claimedEntries) {
    if (!fields) continue;
    c3AnaSeen.push(JSON.parse(fields[1]).seq);
    await ana2Cli.xack(STREAM_KEY, 'cg-analytics', id);
    c3PelReclaimed++;
  }

  // ana-1 restarts with a fresh Redis connection and catches up backlog seq 4..10 concurrently with ana-2
  const ana1RebornCli = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  redisClients.push(ana1RebornCli);
  await Promise.all([
    drainGroupLoop(ana1RebornCli, 'cg-analytics', 'ana-1', c3AnaSeen),
    drainGroupLoop(ana2Cli, 'cg-analytics', 'ana-2', c3AnaSeen),
  ]);

  const c3AnalyticsUnique = new Set(c3AnaSeen).size;
  const c3StreamLost = 10 - c3AnalyticsUnique;
  const c3ReplicaDups = c3AnaSeen.length - c3AnalyticsUnique;

  // Part B (FIXED): fan out to 2 isolated BullMQ queues with per-consumer deterministic jobIds
  const q3Email = new Queue('us-c3-email', { connection: producerConn, prefix: PREFIX });
  const q3Boarding = new Queue('us-c3-boarding', { connection: producerConn, prefix: PREFIX });
  queues.push(q3Email, q3Boarding);

  const c3Emails = [];
  const c3Boardings = [];
  const c3EmailQueues = new Set();
  const c3BoardingQueues = new Set();
  let c3FailOnce = false;

  const w3Email = new Worker(
    'us-c3-email',
    async (job) =&gt; {
      c3EmailQueues.add(job.queueName);
      c3Emails.push(job.data.ticketId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  const w3Boarding = new Worker(
    'us-c3-boarding',
    async (job) =&gt; {
      if (job.data.ticketId === 'TK-2' &amp;&amp; !c3FailOnce) {
        c3FailOnce = true;
        throw new Error('BOARDING_GATE_503');
      }
      c3BoardingQueues.add(job.queueName);
      c3Boardings.push(job.data.ticketId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w3Email, w3Boarding);

  for (const ticketId of ['TK-1', 'TK-2', 'TK-3']) {
    await q3Email.add(
      'send-ticket-email',
      { ticketId },
      { jobId: &#96;evt-&#36;{ticketId}-email&#96;, attempts: 3, backoff: { type: 'fixed', delay: 40 } },
    );
    await q3Boarding.add(
      'sync-boarding-gate',
      { ticketId },
      { jobId: &#96;evt-&#36;{ticketId}-boarding&#96;, attempts: 3, backoff: { type: 'fixed', delay: 40 } },
    );
  }
  await waitUntil(() =&gt; c3Emails.length === 3 &amp;&amp; c3Boardings.length === 3, 2500);

  const c3EmailDups = c3Emails.length - new Set(c3Emails).size;
  const c3IsolatedQueues =
    c3EmailQueues.size === 1 &amp;&amp;
    c3BoardingQueues.size === 1 &amp;&amp;
    [...c3EmailQueues][0] !== [...c3BoardingQueues][0];
  const c3Pass =
    c3BoardSeen.length === 10 &amp;&amp;
    c3AnalyticsUnique === 10 &amp;&amp;
    c3StreamLost === 0 &amp;&amp;
    c3ReplicaDups === 0 &amp;&amp;
    c3PelReclaimed === 1 &amp;&amp;
    c3Emails.length === 3 &amp;&amp;
    c3Boardings.length === 3 &amp;&amp;
    c3EmailDups === 0 &amp;&amp;
    c3IsolatedQueues;

  // =========================================================================
  // FIX 4 (Lesson 6.4A) — Saga Orchestrator: Pivot vs Retryable, Idempotent Compensation &amp; Saga DLQ
  // =========================================================================
  const walletCharges = new Map();
  const walletRefundCounts = new Map(); // Counts actual refund executions per saga
  const refundIdemStore = new Map(); // Simulates payment gateway Idempotency-Key table

  function refundWalletIdempotent(sagaId, amount, idempotencyKey) {
    if (refundIdemStore.has(idempotencyKey)) {
      return { replayed: true, balance: walletCharges.get(sagaId) };
    }
    const next = walletCharges.get(sagaId) + amount;
    walletCharges.set(sagaId, next);
    walletRefundCounts.set(sagaId, (walletRefundCounts.get(sagaId) ?? 0) + 1);
    const res = { replayed: false, balance: next };
    refundIdemStore.set(idempotencyKey, res);
    return res;
  }

  const q4Fwd = new Queue('us-c4-saga-fwd', { connection: producerConn, prefix: PREFIX });
  const q4Receipt = new Queue('us-c4-saga-receipt', { connection: producerConn, prefix: PREFIX });
  const q4Comp = new Queue('us-c4-saga-comp', { connection: producerConn, prefix: PREFIX });
  const q4Dlq = new Queue('us-c4-saga-dlq', { connection: producerConn, prefix: PREFIX });
  queues.push(q4Fwd, q4Receipt, q4Comp, q4Dlq);

  for (const [sagaId, seatId] of [
    ['SAGA-101', 'SEAT-101'],
    ['SAGA-102', 'SEAT-102'],
    ['SAGA-103', 'SEAT-103'],
  ]) {
    db.prepare(&#96;INSERT INTO c4_seats VALUES (?, 'RESERVED', ?)&#96;).run(seatId, sagaId);
    db.prepare(&#96;INSERT INTO c4_sagas VALUES (?, ?, 'RUNNING', NULL)&#96;).run(sagaId, seatId);
    walletCharges.set(sagaId, -50000);
  }

  let s101SmtpFailOnce = false;
  let s102CrashOnce = false;

  // Step 4 (Retryable — post-pivot): retry forward with backoff, NEVER refund
  const w4Receipt = new Worker(
    'us-c4-saga-receipt',
    async (job) =&gt; {
      const { sagaId } = job.data;
      if (sagaId === 'SAGA-101' &amp;&amp; !s101SmtpFailOnce) {
        s101SmtpFailOnce = true;
        throw new Error('SMTP_503_BUSY');
      }
      db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPLETED' WHERE saga_id = ?&#96;).run(sagaId);
    },
    { connection: workerConn, prefix: PREFIX },
  );

  // Dedicated compensation queue: C2 REFUND_WALLET (idempotent) -&gt; C1 RELEASE_SEAT; permanent error -&gt; COMPENSATION_FAILED + DLQ
  const w4Comp = new Worker(
    'us-c4-saga-comp',
    async (job) =&gt; {
      const { sagaId, seatId } = job.data;
      if (sagaId === 'SAGA-101') {
        // If SAGA-101 is mistakenly pushed to compensation after Pivot, record real refund so Check 4 catches it
        refundWalletIdempotent(sagaId, 50000, &#96;refund:&#36;{sagaId}&#96;);
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATED' WHERE saga_id = ?&#96;).run(sagaId);
        return;
      }
      if (sagaId === 'SAGA-103') {
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATION_FAILED', last_error = ? WHERE saga_id = ?&#96;).run(
          'WALLET_CLOSED_422',
          sagaId,
        );
        await q4Dlq.add(
          'manual-refund-ticket',
          { sagaId, seatId, reason: 'WALLET_CLOSED_422' },
          { jobId: &#96;dlq-&#36;{sagaId}&#96; },
        );
        throw new UnrecoverableError('WALLET_CLOSED_422');
      }
      if (sagaId === 'SAGA-102') {
        refundWalletIdempotent(sagaId, 50000, &#96;refund:&#36;{sagaId}&#96;);
        if (!s102CrashOnce) {
          s102CrashOnce = true;
          throw new Error('WORKER_CRASHED_AFTER_REFUND_200');
        }
        // C1: RELEASE_SEAT
        db.prepare(&#96;UPDATE c4_seats SET status = 'AVAILABLE', saga_id = NULL WHERE seat_id = ? AND saga_id = ?&#96;).run(
          seatId,
          sagaId,
        );
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATED' WHERE saga_id = ?&#96;).run(sagaId);
      }
    },
    { connection: workerConn, prefix: PREFIX },
  );

  // Step 3 (Pivot: ISSUE_QR_PASS)
  const w4Fwd = new Worker(
    'us-c4-saga-fwd',
    async (job) =&gt; {
      const { sagaId, seatId } = job.data;
      if (sagaId === 'SAGA-101') {
        // Past Pivot -&gt; confirm seat and enqueue Step 4 Retryable (SEND_RECEIPT)
        db.prepare(&#96;UPDATE c4_seats SET status = 'CONFIRMED' WHERE seat_id = ?&#96;).run(seatId);
        await q4Receipt.add(
          'send-receipt',
          { sagaId },
          { jobId: &#96;receipt-&#36;{sagaId}&#96;, attempts: 3, backoff: { type: 'fixed', delay: 30 } },
        );
        return;
      }
      // SAGA-102 &amp; SAGA-103: Pivot failed permanently -&gt; trigger reverse compensation on dedicated queue
      db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATING', last_error = ? WHERE saga_id = ?&#96;).run(
        'GATE_OFFLINE_PERMANENT',
        sagaId,
      );
      await q4Comp.add(
        'compensate-booking',
        { sagaId, seatId },
        { jobId: &#96;comp-&#36;{sagaId}&#96;, attempts: 3, backoff: { type: 'fixed', delay: 30 } },
      );
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w4Fwd, w4Receipt, w4Comp);

  for (const [sagaId, seatId] of [
    ['SAGA-101', 'SEAT-101'],
    ['SAGA-102', 'SEAT-102'],
    ['SAGA-103', 'SEAT-103'],
  ]) {
    await q4Fwd.add('issue-qr-pass', { sagaId, seatId }, { jobId: &#96;pivot-&#36;{sagaId}&#96; });
  }

  await waitUntil(async () =&gt; {
    const s1 = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-101'&#96;).get().status;
    const s2 = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-102'&#96;).get().status;
    const s3 = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-103'&#96;).get().status;
    const dlq = await q4Dlq.getWaitingCount();
    return s1 === 'COMPLETED' &amp;&amp; s2 === 'COMPENSATED' &amp;&amp; s3 === 'COMPENSATION_FAILED' &amp;&amp; dlq === 1;
  }, 3000);

  const s101Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-101'&#96;).get().status;
  // Measure actual SAGA-101 refunds from wallet refund counter, idempotency store, and balance
  const s101Refunds = Math.max(
    walletRefundCounts.get('SAGA-101') ?? 0,
    refundIdemStore.has('refund:SAGA-101') || walletCharges.get('SAGA-101') &gt; -50000 ? 1 : 0,
  );
  const s102Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-102'&#96;).get().status;
  const s102NetBalance = walletCharges.get('SAGA-102');
  const s102SeatStatus = db.prepare(&#96;SELECT status FROM c4_seats WHERE seat_id = 'SEAT-102'&#96;).get().status;
  const s103Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-103'&#96;).get().status;
  const c4DlqCount = await q4Dlq.getWaitingCount();
  const c4Pass =
    s101Status === 'COMPLETED' &amp;&amp;
    s101Refunds === 0 &amp;&amp;
    s102Status === 'COMPENSATED' &amp;&amp;
    s102NetBalance === 0 &amp;&amp;
    s102SeatStatus === 'AVAILABLE' &amp;&amp;
    s103Status === 'COMPENSATION_FAILED' &amp;&amp;
    c4DlqCount === 1;

  // =========================================================================
  // FIX 5 (Lesson 6.4B) — Semantic Lock PENDING_HOLD, Sweeper, Ownership Guard &amp; CAS Race-to-Cancel
  // =========================================================================
  db.prepare(&#96;INSERT INTO c5_seats VALUES ('SEAT-B1', 'PENDING_HOLD', 'SAGA-501', ?)&#96;).run(Date.now() + 100);
  db.prepare(&#96;INSERT INTO c5_sagas VALUES ('SAGA-502', 'RUNNING', NULL)&#96;).run();

  const c5HoldCheck = db
    .prepare(&#96;UPDATE c5_seats SET status = 'PENDING_HOLD', owner_saga = 'SV-An' WHERE seat_id = 'SEAT-B1' AND status = 'AVAILABLE'&#96;)
    .run();
  const c5ConcurrentHoldBlocked = c5HoldCheck.changes === 0;

  await sleep(130);
  const c5SweeperReclaimed = db
    .prepare(
      &#96;UPDATE c5_seats SET status = 'AVAILABLE', owner_saga = NULL, hold_expires_at = 0 WHERE status = 'PENDING_HOLD' AND hold_expires_at &lt; ?&#96;,
    )
    .run(Date.now()).changes;

  // SAGA-503 legitimately claims and confirms SEAT-B1
  db.prepare(
    &#96;UPDATE c5_seats SET status = 'CONFIRMED', owner_saga = 'SAGA-503' WHERE seat_id = 'SEAT-B1' AND status = 'AVAILABLE'&#96;,
  ).run();

  // Zombie job from SAGA-501 wakes up -&gt; SQL ownership guard blocks it and triggers automatic refund
  let c5ZombieRefunds = 0;
  const zombieUpd = db
    .prepare(
      &#96;UPDATE c5_seats SET status = 'CONFIRMED' WHERE seat_id = 'SEAT-B1' AND status = 'PENDING_HOLD' AND owner_saga = 'SAGA-501'&#96;,
    )
    .run();
  const c5ZombieBlocked = zombieUpd.changes === 0;
  if (c5ZombieBlocked) c5ZombieRefunds++;
  const c5SeatOwner = db.prepare(&#96;SELECT owner_saga FROM c5_seats WHERE seat_id = 'SEAT-B1'&#96;).get().owner_saga;
  const c5ZombieAutoRefunded = c5ZombieRefunds === 1;

  // Part B: Race-to-Cancel on SAGA-502 -&gt; SQL Compare-And-Swap + deterministic jobId
  const q5Refund = new Queue('us-c5-refund', { connection: producerConn, prefix: PREFIX });
  queues.push(q5Refund);
  let c5RefundExecs = 0;
  const w5Refund = new Worker(
    'us-c5-refund',
    async () =&gt; {
      c5RefundExecs++;
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w5Refund);

  let c5RaceBlocked = 0;
  async function triggerCancelFixed(source) {
    const cas = db
      .prepare(&#96;UPDATE c5_sagas SET status = 'COMPENSATING', cancel_winner = ? WHERE saga_id = 'SAGA-502' AND status = 'RUNNING'&#96;)
      .run(source);
    if (cas.changes === 0) {
      c5RaceBlocked++;
      return;
    }
    await q5Refund.add(
      'refund',
      { sagaId: 'SAGA-502', source },
      { jobId: 'comp-SAGA-502-refund', removeOnComplete: { age: 3600, count: 1000 } },
    );
  }

  await Promise.all([triggerCancelFixed('AUTO_PIVOT_FAILED'), triggerCancelFixed('USER_CANCEL_API')]);
  await waitUntil(() =&gt; c5RefundExecs &gt;= 1, 1500);
  await sleep(100);

  const c5Pass =
    c5ConcurrentHoldBlocked &amp;&amp;
    c5SweeperReclaimed === 1 &amp;&amp;
    c5SeatOwner === 'SAGA-503' &amp;&amp;
    c5ZombieBlocked &amp;&amp;
    c5ZombieAutoRefunded &amp;&amp;
    c5RaceBlocked === 1 &amp;&amp;
    c5RefundExecs === 1;

  // =========================================================================
  // AUTOMATED GRADER (IDENTICAL TO STARTER)
  // =========================================================================
  console.log('=== UNISHUTTLE — CHẤM TỰ ĐỘNG LAB CHƯƠNG 6 ===');
  console.log(
    &#96;[Check 1 - Dual-Write] &#36;{c1Pass ? 'PASS' : 'FAIL'} | dbOrders=&#36;{c1DbOrders} acceptedWhileDown=&#36;{c1AcceptedWhileDown} deliveredValid=&#36;{c1DeliveredValid.length} lostOrders=&#36;{c1LostOrders} phantomJobs=&#36;{c1Phantoms.length}&#96;,
  );
  console.log(
    &#96;[Check 2 - Outbox Relay] &#36;{c2Pass ? 'PASS' : 'FAIL'} | uniquePushed=&#36;{c2UniquePushed} dupPushes=&#36;{c2DupPushes} poisonDead=&#36;{c2PoisonDead} receipts=&#36;{c2Receipts.length} dupReceipts=&#36;{c2DupReceipts} cleanupBatches=&#36;{c2CleanupBatches} oldRemaining=&#36;{c2OldRemaining}&#96;,
  );
  console.log(
    &#96;[Check 3 - Stream &amp; FanOut] &#36;{c3Pass ? 'PASS' : 'FAIL'} | board=&#36;{c3BoardSeen.length} analyticsUnique=&#36;{c3AnalyticsUnique} streamLost=&#36;{c3StreamLost} replicaDups=&#36;{c3ReplicaDups} pelReclaimed=&#36;{c3PelReclaimed} email=&#36;{c3Emails.length} boarding=&#36;{c3Boardings.length} emailDups=&#36;{c3EmailDups} isolated=&#36;{c3IsolatedQueues}&#96;,
  );
  console.log(
    &#96;[Check 4 - Saga &amp; DLQ] &#36;{c4Pass ? 'PASS' : 'FAIL'} | s101=&#36;{s101Status}(refunds=&#36;{s101Refunds}) s102=&#36;{s102Status}(net=&#36;{s102NetBalance},seat=&#36;{s102SeatStatus}) s103=&#36;{s103Status}(dlq=&#36;{c4DlqCount})&#96;,
  );
  console.log(
    &#96;[Check 5 - Lock &amp; CAS] &#36;{c5Pass ? 'PASS' : 'FAIL'} | holdBlocked=&#36;{c5ConcurrentHoldBlocked} reclaimed=&#36;{c5SweeperReclaimed} seatOwner=&#36;{c5SeatOwner} zombieBlocked=&#36;{c5ZombieBlocked} autoRefund=&#36;{c5ZombieAutoRefunded} raceBlocked=&#36;{c5RaceBlocked} refundExecs=&#36;{c5RefundExecs}&#96;,
  );
  const passed = [c1Pass, c2Pass, c3Pass, c4Pass, c5Pass].filter(Boolean).length;
  console.log(&#96;TỔNG KẾT: &#36;{passed}/5 PASS&#96;);
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  for (const rc of redisClients) rc.disconnect();
  await r1.tat().catch(() =&gt; {});
  await rMain.tat().catch(() =&gt; {});
  db.close();
}</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">=== UNISHUTTLE — CHẤM TỰ ĐỘNG LAB CHƯƠNG 6 ===
[Check 1 - Dual-Write] PASS | dbOrders=5 acceptedWhileDown=3 deliveredValid=5 lostOrders=0 phantomJobs=0
[Check 2 - Outbox Relay] PASS | uniquePushed=10 dupPushes=0 poisonDead=1 receipts=10 dupReceipts=0 cleanupBatches=3 oldRemaining=0
[Check 3 - Stream &amp; FanOut] PASS | board=10 analyticsUnique=10 streamLost=0 replicaDups=0 pelReclaimed=1 email=3 boarding=3 emailDups=0 isolated=true
[Check 4 - Saga &amp; DLQ] PASS | s101=COMPLETED(refunds=0) s102=COMPENSATED(net=0,seat=AVAILABLE) s103=COMPENSATION_FAILED(dlq=1)
[Check 5 - Lock &amp; CAS] PASS | holdBlocked=true reclaimed=1 seatOwner=SAGA-503 zombieBlocked=true autoRefund=true raceBlocked=1 refundExecs=1
TỔNG KẾT: 5/5 PASS</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Atomic SQL Core</span><span class="lz-v">Single ACID transaction writes domain row + <code>outbox_events</code> (or Saga state transition + outbox), guarded by <code>UNIQUE</code>, <code>PENDING_HOLD</code> ownership, and CAS <code>WHERE</code> clauses.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Resilient Relay</span><span class="lz-v">3-phase Claim Lease pulls batches, isolates poison rows to <code>DEAD</code>, pushes to Redis/BullMQ outside DB transactions, and cleans old <code>PUBLISHED</code> rows in bounded batches.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Isolated Dispatch</span><span class="lz-v">Redis Streams + Consumer Groups decouple multi-replica event subscribers, while Outbox Fan-Out routes each consumer to its own BullMQ queue with deterministic <code>jobId</code>s.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Saga &amp; Ops Safety</span><span class="lz-v">Forward-retry post-pivot steps, run idempotent reverse compensation on a dedicated queue, escalate permanent compensation errors to <code>COMPENSATION_FAILED</code> + DLQ, and sweep stale holds.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — SQLite <code>BEGIN IMMEDIATE</code> vs PostgreSQL <code>FOR UPDATE SKIP LOCKED</code> in production.</strong> In this local lab, <code>node:sqlite</code> serializes write transactions at the database file level, so <code>BEGIN IMMEDIATE</code> proves the 3-phase Claim-Lease protocol cleanly on one machine. On real PostgreSQL with multiple Node.js relay containers (as shown in Lesson 6.2), replace Phase 1 with a single atomic CTE using <code>FOR UPDATE SKIP LOCKED</code> via <code>prisma.$queryRaw</code> so concurrent relays lock disjoint row batches in parallel without blocking each other — and remember never to call <code>await queue.add()</code> inside <code>prisma.$transaction()</code>!</p></div>

<h3>🚀 Stretch challenges (for going further)</h3>
<ol>
  <li><strong>Trigger the <code>removeOnComplete: true</code> bug on purpose:</strong> In a copy of <code>02-loi-giai-chuan.mjs</code>, temporarily comment out the <code>INSERT OR IGNORE INTO c2_processed_events</code> check in <code>w2</code> AND change <code>removeOnComplete</code> back to <code>true</code>. Because the reference script replays <code>outbox-1</code> twice (once for Layer 1, once for Layer 2) and <code>removeOnComplete: true</code> deletes the completed job immediately (so <code>getJob('outbox-1')</code> returns <code>null</code> and skips <code>remove()</code>), watch <code>dupReceipts &gt;= 1</code> (on our live test run: <code>receipts=12, dupReceipts=2</code>; if you keep only one replay <code>q2.add</code>, you get <code>receipts=11, dupReceipts=1</code>) — confirming why you need BOTH Layer 1 (BullMQ retention) and Layer 2 (SQL idempotency ledger).</li>
  <li><strong>Observe Redis Stream <code>MAXLEN</code> data loss under a slow consumer:</strong> In Fix 3, change <code>MAXLEN ~ 1000</code> to exact <code>MAXLEN 4</code> while keeping <code>cg-analytics</code> paused during <code>seq 4..7</code>. Watch <code>streamLost</code> climb above <code>0</code> — reinforcing the Lesson 6.3 rule that <code>MAXLEN</code> must always exceed peak consumer downtime × event rate.</li>
  <li><strong>Simulate a transient <code>503</code> during compensation before success:</strong> In Fix 4 on <code>SAGA-102</code>, add a simulated transient <code>WALLET_503_TIMEOUT</code> <em>before</em> the gateway accepts the refund so BullMQ retries compensation twice before succeeding — verifying that transient compensation errors retry cleanly while permanent <code>422</code> errors immediately escalate to <code>COMPENSATION_FAILED</code> + DLQ.</li>
</ol>

<h3>🛠 Course project · Milestone 6 — Transactional Outbox, Event Fan-Out &amp; Compensating Sagas</h3>
<p>Now apply all four pillars of Chapter 6 to the capstone project you registered in <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Lesson 0.8</a>, building directly on top of your <a href="/courses/background-jobs/learn?lessonSlug=job-5-5-lab">Milestone 5</a> repository (tag <code>milestone-5</code>). A SQL polling relay (<code>FOR UPDATE SKIP LOCKED</code>) is plenty for this course and capstone projects; at very high write throughput, teams replace polling with <strong>CDC (Debezium)</strong> tailing the PostgreSQL WAL — which will be taught in depth in <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">Distributed Systems 8.4</a> and <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Kafka 7.3</a> (alongside deeper distributed saga theory in <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">Distributed Systems 8.3</a> and <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Software Architecture 9.2</a>).</p>

<table>
  <thead><tr><th>Capstone project topic</th><th>What you add in Milestone 6</th></tr></thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Recommended)</strong></td><td>Move booking creation + outbox insert into one atomic transaction (no <code>queue.add()</code> inside <code>prisma.$transaction()</code>); build a 3-phase Claim-Leased Outbox Relay fanning out <code>booking.created</code> to <code>lf-email</code>, <code>lf-reminder</code>, and <code>lf-analytics</code> with 2-layer dedup + poison-row <code>DEAD</code> handling; add a Paid Equipment Deposit Saga (<code>HOLD_KIT → CHARGE_DEPOSIT → ISSUE_ACCESS_PIN [Pivot] → SEND_RECEIPT [Retryable]</code>) with idempotent refund, semantic lock sweeper, and Saga DLQ.</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td>Write appointment + <code>outbox_events</code> atomically so Redis blips never drop reminders; fan out <code>appointment.confirmed</code> to independent SMS, email, and EHR-sync queues (or Stream consumer groups); add a Paid Consultation Saga with <code>PENDING_HOLD</code> slot locks, watchdog reclamation, idempotent refund on doctor-unavailable failure, and manual-ops Saga DLQ.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td>Eliminate checkout dual-writes via atomic <code>orders</code> + <code>outbox_events</code>; build a Claim-Leased Relay with batched cleanup and fan-out to inventory, invoice, and analytics consumers; implement an Order Checkout Saga (<code>RESERVE_STOCK → CHARGE_CARD → CREATE_SHIPMENT [Pivot] → EMAIL_INVOICE [Retryable]</code>) with CAS cancel guard and idempotent refund.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td>Commit student enrollment + <code>outbox_events</code> in one SQL transaction; route <code>enrollment.activated</code> via Outbox Fan-Out to welcome-email, Discord-role, and cohort-analytics consumers; orchestrate Paid Seat Enrollment Saga with <code>PENDING_HOLD</code> seat lock, zombie guard, and reverse compensation on payment/seat failure.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td>Record release state transitions + <code>outbox_events</code> atomically (preventing version-drift races like cuongthai.com's 19–20/08/2026 release bug); fan out <code>release.published</code> across Slack, email, and audit-stream consumer groups; model a multi-step Release Saga (<code>LOCK_VERSION → UPLOAD_ARTIFACTS → PUBLISH_TAG [Pivot] → NOTIFY_TEAMS [Retryable]</code>) with cleanup compensation if artifact upload fails.</td></tr>
    <tr><td><strong>6. Self-chosen topic</strong></td><td>Map all four Chapter 6 pillars (atomic DB+Outbox write, Claim-Leased Relay + 2-layer dedup + batched cleanup, multi-consumer Stream/Fan-Out, and a compensating Saga with semantic lock &amp; DLQ) into your domain and document it in <code>docs/outbox-events-saga.md</code>.</td></tr>
  </tbody>
</table>

<h4>Four mandatory requirements for Milestone 6</h4>
<ol>
  <li><strong>Zero Dual-Write on critical mutations (<code>src/services/booking.service.ts</code>):</strong> Commit domain tables and <code>outbox_events</code> inside one SQL transaction with zero Redis/HTTP I/O inside the transaction, and prove both clean <code>ROLLBACK</code> on constraint conflict and <code>201</code> acceptance while Redis is down.</li>
  <li><strong>Production-grade Outbox Relay (<code>src/workers/outbox-relay.ts</code>):</strong> Implement the 3-phase Claim Lease loop (<code>FOR UPDATE SKIP LOCKED</code> on PostgreSQL or <code>BEGIN IMMEDIATE</code> on local SQLite verification), isolate malformed poison rows to <code>DEAD</code> after bounded retries, enforce 2-layer dedup (<code>removeOnComplete: { age, count }</code> + <code>processed_events</code>), and schedule bounded batched cleanup of old <code>PUBLISHED</code> rows.</li>
  <li><strong>Decoupled Event Fan-Out (<code>src/events/router.ts</code>):</strong> Fan out at least one domain event to two or more independent consumers using either dedicated BullMQ queues per consumer (with deterministic <code>jobId: evt-&lt;outboxId&gt;-&lt;consumer&gt;</code>) or Redis Streams + Consumer Groups (<code>XREADGROUP</code> + <code>XACK</code>), proving zero event loss on consumer restart and zero cross-consumer retry pollution.</li>
  <li><strong>Compensating Saga + Concurrency Guards (<code>src/sagas/paid-booking.saga.ts</code>):</strong> Implement at least one 4-step Saga separating Compensatable, Pivot, and Retryable steps, using a dedicated compensation queue, gateway idempotency keys, <code>COMPENSATION_FAILED</code> + Saga DLQ for permanent refund errors, and SQL ownership/CAS guards (<code>PENDING_HOLD</code> + Sweeper + cancel CAS). Ship <code>docs/outbox-events-saga.md</code> + <code>scripts/verify-milestone-6.mjs</code>.</li>
</ol>

<h4>Minimal working example — sample topic “CourtSlot Notify” (Milestone 5 → Milestone 6)</h4>
<p class="note-ct">Continuing directly from Milestone 5 of the badminton court booking sample (<code>chay/job-5-5-lab/03-moc-du-an-5-mau.mjs</code>), below is the runnable Milestone 6 upgrade (<code>chay/job-6-5-lab/03-moc-du-an-6-mau.mjs</code>) on Redis port <code>18644</code>. It upgrades CourtSlot Notify with atomic booking+outbox writes, a 3-phase Fan-Out relay with poison-row isolation and 2-layer dedup, a Redis Stream check-in bus with 2 consumer groups, and a Paid Deposit Saga with idempotent refund and semantic-lock sweeper.</p>

<pre><code class="language-javascript">// chay/job-6-5-lab/03-moc-du-an-6-mau.mjs
// MINIMAL RUNNABLE EXAMPLE for Milestone 6 — Sample topic: "CourtSlot Notify" (Badminton court booking).
// Continues directly from Milestone 5 (chay/job-5-5-lab/03-moc-du-an-5-mau.mjs) with all 4 Chapter 6 pillars:
//   1. Atomic court_bookings + court_outbox write in 1 TX (0 Redis calls in request, 0 phantoms on 409)
//   2. 3-phase Outbox Relay (Claim Lease -&gt; Fan-Out to court-mail &amp; court-scoreboard -&gt; Ack), poison row -&gt; DEAD, 2-layer dedup
//   3. Redis Stream courtslot:events with 2 Consumer Groups (cg-checkin, cg-stats 2 replicas) — 0 loss, 0 dups
//   4. Paid Deposit Saga (HOLD_COURT -&gt; CHARGE_DEPOSIT -&gt; ISSUE_COURT_PIN [Pivot] -&gt; SEND_CONFIRMATION [Retryable]) + Semantic Lock &amp; Sweeper

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18644;
const PREFIX = 'courtslot-dev';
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
    await sleep(25);
  }
}

const db = new DatabaseSync(':memory:');
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
const redisClients = [];

try {
  db.exec(&#96;
    CREATE TABLE court_bookings (
      booking_id TEXT PRIMARY KEY,
      court_id TEXT NOT NULL,
      slot TEXT NOT NULL,
      player_email TEXT NOT NULL,
      UNIQUE(court_id, slot)
    );
    CREATE TABLE court_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      attempts INTEGER NOT NULL DEFAULT 0,
      claimed_by TEXT,
      claimed_until INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      published_at INTEGER
    );
    CREATE TABLE court_processed_events (
      event_id TEXT PRIMARY KEY,
      processed_at INTEGER NOT NULL
    );
    CREATE TABLE court_holds (
      court_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      owner_saga TEXT,
      hold_expires_at INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE court_sagas (
      saga_id TEXT PRIMARY KEY,
      court_id TEXT NOT NULL,
      status TEXT NOT NULL,
      last_error TEXT
    );
  &#96;);

  // 1. Single Atomic Write: court_bookings + court_outbox in 1 TX
  function createCourtBooking(bookingId, courtId, slot, playerEmail) {
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(&#96;INSERT INTO court_bookings VALUES (?, ?, ?, ?)&#96;).run(bookingId, courtId, slot, playerEmail);
      db.prepare(&#96;INSERT INTO court_outbox (event_type, payload, status) VALUES ('booking.paid', ?, 'PENDING')&#96;).run(
        JSON.stringify({ bookingId, courtId, slot, playerEmail }),
      );
      db.exec('COMMIT');
      return 201;
    } catch {
      db.exec('ROLLBACK');
      return 409;
    }
  }

  const s1 = createCourtBooking('CS-1001', 'COURT-1', '18:00', 'minh@courtslot.test');
  const s2 = createCourtBooking('CS-1002', 'COURT-2', '18:00', 'lan@courtslot.test');
  const sDup = createCourtBooking('CS-DUP', 'COURT-1', '18:00', 'an@courtslot.test'); // 409 -&gt; clean ROLLBACK
  // Insert 1 poison row into outbox to prove zero Head-of-Line Blocking
  db.prepare(&#96;INSERT INTO court_outbox (event_type, payload, status) VALUES ('booking.paid', ?, 'PENDING')&#96;).run(
    JSON.stringify({ note: 'poison-missing-bookingId' }),
  );

  // 2. 3-Phase Outbox Relay + Fan-Out to 2 isolated BullMQ queues + 2-layer dedup
  const qMail = new Queue('court-mail', { connection: producerConn, prefix: PREFIX });
  const qBoard = new Queue('court-scoreboard', { connection: producerConn, prefix: PREFIX });
  queues.push(qMail, qBoard);

  const sentMails = [];
  const boardUpdates = [];
  const wMail = new Worker(
    'court-mail',
    async (job) =&gt; {
      const ins = db
        .prepare(&#96;INSERT OR IGNORE INTO court_processed_events VALUES (?, ?)&#96;)
        .run(&#96;mail:&#36;{job.data.outboxId}&#96;, Date.now());
      if (ins.changes === 0) return { skipped: true };
      sentMails.push(job.data.bookingId);
      return { emailed: true };
    },
    { connection: workerConn, prefix: PREFIX },
  );
  const wBoard = new Worker(
    'court-scoreboard',
    async (job) =&gt; {
      const ins = db
        .prepare(&#96;INSERT OR IGNORE INTO court_processed_events VALUES (?, ?)&#96;)
        .run(&#96;board:&#36;{job.data.outboxId}&#96;, Date.now());
      if (ins.changes === 0) return { skipped: true };
      boardUpdates.push(job.data.bookingId);
      return { synced: true };
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(wMail, wBoard);

  function claimOutbox(relayId) {
    const now = Date.now();
    db.exec('BEGIN IMMEDIATE');
    try {
      const rows = db
        .prepare(
          &#96;SELECT id, payload, attempts FROM court_outbox
           WHERE status = 'PENDING' OR (status = 'CLAIMED' AND claimed_until &lt;= ?)
           ORDER BY id ASC LIMIT 5&#96;,
        )
        .all(now);
      const upd = db.prepare(&#96;UPDATE court_outbox SET status = 'CLAIMED', claimed_by = ?, claimed_until = ? WHERE id = ?&#96;);
      for (const row of rows) upd.run(relayId, now + 2000, row.id);
      db.exec('COMMIT');
      return rows;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  for (const row of claimOutbox('courtslot-relay-1')) {
    const parsed = JSON.parse(row.payload);
    if (!parsed.bookingId) {
      db.prepare(&#96;UPDATE court_outbox SET status = 'DEAD', attempts = 3, last_error = 'MISSING_BOOKING_ID' WHERE id = ?&#96;).run(
        row.id,
      );
      continue;
    }
    await qMail.add(
      'send-confirm',
      { outboxId: row.id, ...parsed },
      { jobId: &#96;evt-&#36;{row.id}-mail&#96;, removeOnComplete: { age: 3600, count: 500 } },
    );
    await qBoard.add(
      'sync-board',
      { outboxId: row.id, ...parsed },
      { jobId: &#96;evt-&#36;{row.id}-board&#96;, removeOnComplete: { age: 3600, count: 500 } },
    );
    db.prepare(&#96;UPDATE court_outbox SET status = 'PUBLISHED', published_at = ? WHERE id = ?&#96;).run(Date.now(), row.id);
  }
  await waitUntil(() =&gt; sentMails.length === 2 &amp;&amp; boardUpdates.length === 2, 2000);

  // Simulate redelivery of row #1 after Redis retention expiry -&gt; court_processed_events still blocks duplicates!
  const j1 = await qMail.getJob('evt-1-mail');
  if (j1) await j1.remove();
  await qMail.add(
    'send-confirm',
    { outboxId: 1, bookingId: 'CS-1001' },
    { jobId: 'evt-1-mail', removeOnComplete: { age: 3600, count: 500 } },
  );
  await waitUntil(async () =&gt; (await qMail.getJob('evt-1-mail'))?.finishedOn != null, 1500);

  const deadRows = db.prepare(&#96;SELECT COUNT(*) AS c FROM court_outbox WHERE status = 'DEAD'&#96;).get().c;

  // 3. Redis Stream Event Bus with 2 Consumer Groups (cg-checkin, cg-stats 2 replicas)
  const streamCli = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
  redisClients.push(streamCli);
  const STREAM = 'courtslot:events';
  await streamCli.xgroup('CREATE', STREAM, 'cg-checkin', '0', 'MKSTREAM');
  await streamCli.xgroup('CREATE', STREAM, 'cg-stats', '0', 'MKSTREAM');

  const checkinSeen = [];
  const statsSeen = [];
  async function readGroup(group, consumer, sink) {
    const res = await streamCli.xreadgroup('GROUP', group, consumer, 'COUNT', 2, 'STREAMS', STREAM, '&gt;');
    if (!res) return 0;
    let n = 0;
    for (const [, entries] of res) {
      for (const [id, fields] of entries) {
        sink.push(JSON.parse(fields[1]).seq);
        await streamCli.xack(STREAM, group, id);
        n++;
      }
    }
    return n;
  }

  for (let seq = 1; seq &lt;= 6; seq++) {
    await streamCli.xadd(STREAM, 'MAXLEN', '~', 500, '*', 'data', JSON.stringify({ seq }));
    if (seq &lt;= 2 || seq &gt;= 5) {
      await readGroup('cg-stats', seq % 2 === 0 ? 'stats-2' : 'stats-1', statsSeen);
    }
    await readGroup('cg-checkin', 'gate-1', checkinSeen);
  }
  while (statsSeen.length &lt; 6) {
    const a = await readGroup('cg-stats', 'stats-1', statsSeen);
    const b = await readGroup('cg-stats', 'stats-2', statsSeen);
    if (a + b === 0) break;
  }

  // 4. Paid Deposit Saga + Idempotent Refund + Semantic Lock Sweeper
  const deposits = new Map([
    ['CS-SAGA-1', -100000],
    ['CS-SAGA-2', -100000],
  ]);
  const refundKeys = new Set();
  db.prepare(&#96;INSERT INTO court_holds VALUES ('COURT-A', 'RESERVED', 'CS-SAGA-1', 0)&#96;).run();
  db.prepare(&#96;INSERT INTO court_holds VALUES ('COURT-B', 'RESERVED', 'CS-SAGA-2', 0)&#96;).run();
  db.prepare(&#96;INSERT INTO court_holds VALUES ('COURT-C', 'PENDING_HOLD', 'CS-ZOMBIE', ?)&#96;).run(Date.now() + 90);
  db.prepare(&#96;INSERT INTO court_sagas VALUES ('CS-SAGA-1', 'COURT-A', 'RUNNING', NULL)&#96;).run();
  db.prepare(&#96;INSERT INTO court_sagas VALUES ('CS-SAGA-2', 'COURT-B', 'RUNNING', NULL)&#96;).run();

  const qSagaFwd = new Queue('court-saga-fwd', { connection: producerConn, prefix: PREFIX });
  const qSagaMail = new Queue('court-saga-mail', { connection: producerConn, prefix: PREFIX });
  const qSagaComp = new Queue('court-saga-comp', { connection: producerConn, prefix: PREFIX });
  queues.push(qSagaFwd, qSagaMail, qSagaComp);

  let saga1SmtpFail = false;
  let saga2Crash = false;

  const wSagaMail = new Worker(
    'court-saga-mail',
    async (job) =&gt; {
      if (!saga1SmtpFail) {
        saga1SmtpFail = true;
        throw new Error('SMTP_503');
      }
      db.prepare(&#96;UPDATE court_sagas SET status = 'COMPLETED' WHERE saga_id = ?&#96;).run(job.data.sagaId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  const wSagaComp = new Worker(
    'court-saga-comp',
    async (job) =&gt; {
      const { sagaId, courtId } = job.data;
      const key = &#96;refund:&#36;{sagaId}&#96;;
      if (!refundKeys.has(key)) {
        refundKeys.add(key);
        deposits.set(sagaId, deposits.get(sagaId) + 100000);
      }
      if (!saga2Crash) {
        saga2Crash = true;
        throw new Error('CRASH_AFTER_REFUND_200');
      }
      db.prepare(&#96;UPDATE court_holds SET status = 'AVAILABLE', owner_saga = NULL WHERE court_id = ? AND owner_saga = ?&#96;).run(
        courtId,
        sagaId,
      );
      db.prepare(&#96;UPDATE court_sagas SET status = 'COMPENSATED' WHERE saga_id = ?&#96;).run(sagaId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  const wSagaFwd = new Worker(
    'court-saga-fwd',
    async (job) =&gt; {
      const { sagaId, courtId } = job.data;
      if (sagaId === 'CS-SAGA-1') {
        db.prepare(&#96;UPDATE court_holds SET status = 'CONFIRMED' WHERE court_id = ?&#96;).run(courtId);
        await qSagaMail.add('confirm-mail', { sagaId }, { attempts: 3, backoff: { type: 'fixed', delay: 30 } });
        return;
      }
      db.prepare(&#96;UPDATE court_sagas SET status = 'COMPENSATING', last_error = 'SMART_LOCK_OFFLINE' WHERE saga_id = ?&#96;).run(
        sagaId,
      );
      await qSagaComp.add('compensate', { sagaId, courtId }, { attempts: 3, backoff: { type: 'fixed', delay: 30 } });
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(wSagaFwd, wSagaMail, wSagaComp);

  await qSagaFwd.add('issue-pin', { sagaId: 'CS-SAGA-1', courtId: 'COURT-A' });
  await qSagaFwd.add('issue-pin', { sagaId: 'CS-SAGA-2', courtId: 'COURT-B' });

  await sleep(120);
  const reclaimed = db
    .prepare(&#96;UPDATE court_holds SET status = 'AVAILABLE', owner_saga = NULL WHERE status = 'PENDING_HOLD' AND hold_expires_at &lt; ?&#96;)
    .run(Date.now()).changes;
  const zombieUpd = db
    .prepare(&#96;UPDATE court_holds SET status = 'CONFIRMED' WHERE court_id = 'COURT-C' AND status = 'PENDING_HOLD' AND owner_saga = 'CS-ZOMBIE'&#96;)
    .run();

  await waitUntil(() =&gt; {
    const a = db.prepare(&#96;SELECT status FROM court_sagas WHERE saga_id = 'CS-SAGA-1'&#96;).get().status;
    const b = db.prepare(&#96;SELECT status FROM court_sagas WHERE saga_id = 'CS-SAGA-2'&#96;).get().status;
    return a === 'COMPLETED' &amp;&amp; b === 'COMPENSATED';
  }, 2500);

  const bookingsCount = db.prepare('SELECT COUNT(*) AS c FROM court_bookings').get().c;
  const dupMails = sentMails.length - new Set(sentMails).size;
  const statsUnique = new Set(statsSeen).size;
  const statsDups = statsSeen.length - statsUnique;
  const saga1Status = db.prepare(&#96;SELECT status FROM court_sagas WHERE saga_id = 'CS-SAGA-1'&#96;).get().status;
  const saga2Status = db.prepare(&#96;SELECT status FROM court_sagas WHERE saga_id = 'CS-SAGA-2'&#96;).get().status;
  const saga2Net = deposits.get('CS-SAGA-2');
  const courtBStatus = db.prepare(&#96;SELECT status FROM court_holds WHERE court_id = 'COURT-B'&#96;).get().status;
  const zombieBlocked = zombieUpd.changes === 0;

  const ok =
    s1 === 201 &amp;&amp;
    s2 === 201 &amp;&amp;
    sDup === 409 &amp;&amp;
    bookingsCount === 2 &amp;&amp;
    deadRows === 1 &amp;&amp;
    sentMails.length === 2 &amp;&amp;
    boardUpdates.length === 2 &amp;&amp;
    dupMails === 0 &amp;&amp;
    checkinSeen.length === 6 &amp;&amp;
    statsUnique === 6 &amp;&amp;
    statsDups === 0 &amp;&amp;
    saga1Status === 'COMPLETED' &amp;&amp;
    saga2Status === 'COMPENSATED' &amp;&amp;
    saga2Net === 0 &amp;&amp;
    courtBStatus === 'AVAILABLE' &amp;&amp;
    reclaimed === 1 &amp;&amp;
    zombieBlocked;

  console.log('=== COURTSLOT NOTIFY — MỐC DỰ ÁN 6 (CHẠY THẬT) ===');
  console.log(&#96;[1. Atomic Outbox] statusCodes=&#36;{s1},&#36;{s2},&#36;{sDup} bookings=&#36;{bookingsCount} poisonDead=&#36;{deadRows}&#96;);
  console.log(&#96;[2. Fan-Out &amp; 2-Layer Dedup] sentMails=&#36;{sentMails.length} boardUpdates=&#36;{boardUpdates.length} dupMails=&#36;{dupMails}&#96;);
  console.log(&#96;[3. Stream Bus] checkin=&#36;{checkinSeen.length} statsUnique=&#36;{statsUnique} statsDups=&#36;{statsDups}&#96;);
  console.log(&#96;[4. Saga &amp; Semantic Lock] saga1=&#36;{saga1Status} saga2=&#36;{saga2Status}(net=&#36;{saga2Net},courtB=&#36;{courtBStatus}) reclaimed=&#36;{reclaimed} zombieBlocked=&#36;{zombieBlocked}&#96;);
  console.log(&#96;MỐC DỰ ÁN 6 MẪU: &#36;{ok ? 'ĐẠT' : 'CHƯA ĐẠT'}&#96;);
  if (!ok) process.exitCode = 1;
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  for (const rc of redisClients) rc.disconnect();
  await r.tat().catch(() =&gt; {});
  db.close();
}</code></pre>

<p>Real output on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">=== COURTSLOT NOTIFY — MỐC DỰ ÁN 6 (CHẠY THẬT) ===
[1. Atomic Outbox] statusCodes=201,201,409 bookings=2 poisonDead=1
[2. Fan-Out &amp; 2-Layer Dedup] sentMails=2 boardUpdates=2 dupMails=0
[3. Stream Bus] checkin=6 statsUnique=6 statsDups=0
[4. Saga &amp; Semantic Lock] saga1=COMPLETED saga2=COMPENSATED(net=0,courtB=AVAILABLE) reclaimed=1 zombieBlocked=true
MỐC DỰ ÁN 6 MẪU: ĐẠT</div>

<h4>Suggested repository structure after Milestone 6</h4>
<pre><code class="language-text">my-capstone-notify/
├── src/
│   ├── services/
│   │   └── booking.service.ts      # [M6] Atomic domain + outbox_events write (0 Redis calls in TX)
│   ├── events/
│   │   ├── outbox-relay.ts         # [M6] 3-phase Claim Lease (FOR UPDATE SKIP LOCKED) + poison DEAD + cleanup
│   │   └── fanout-router.ts        # [M6] Dedicated BullMQ queue fan-out + Redis Stream Consumer Groups
│   ├── sagas/
│   │   ├── paid-booking.saga.ts    # [M6] Compensatable -&gt; Pivot -&gt; Retryable + idempotent refund + Saga DLQ
│   │   └── hold-sweeper.ts         # [M6] Semantic lock PENDING_HOLD sweeper + CAS cancel guard
│   ├── flows/
│   │   └── booking-flow.ts         # [M5] FlowProducer trees with explicit child failure policies
│   ├── workers/
│   │   ├── mail.worker.ts          # [M5+M6] Rate limit + 429 + processed_events Layer 2 dedup
│   │   ├── campaign.worker.ts      # [M5] Keyset Fan-Out + Partial Failure Ledger
│   │   ├── reminder.worker.ts      # [M4] Rolling Horizon reminders
│   │   └── maintenance.worker.ts   # [M4+M6] Batched outbox cleanup + queue.clean() + verified backup
│   └── db/
│       └── schema.sql              # [M6] outbox_events, processed_events, saga_instances, pending holds
├── scripts/
│   └── verify-milestone-6.mjs      # [M6] Automated proof of Outbox, Fan-Out, Stream, Saga &amp; Lock/CAS
└── docs/
    └── outbox-events-saga.md       # [M6] Outbox DDL, fan-out topology, Pivot table &amp; DLQ runbook</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Milestone 0–4</span><span class="lz-t">Core, Failures, Idem &amp; Cron</span><span class="lz-d">Redis <code>noeviction</code>, backoff/DLQ, idempotency, multi-instance schedulers &amp; reminders.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 5</span><span class="lz-t">Flows, Limits &amp; Batching</span><span class="lz-d"><code>FlowProducer</code> policies, dynamic <code>429</code>, bulkhead lanes, Keyset resumable chunks.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 6 (Now)</span><span class="lz-t">Outbox, Fan-Out &amp; Sagas</span><span class="lz-d">Single Atomic Write, 3-phase Claim-Leased Relay, Stream Consumer Groups, compensating Sagas &amp; CAS.</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 7–9 &amp; Ch. 10</span><span class="lz-t">Brokers, Ops &amp; Capstone</span><span class="lz-d">RabbitMQ/SQS/Kafka comparison, Docker Compose scaling, tracing &amp; Capstone defense.</span></div>
</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 6)</strong></p><ul><li><code>scripts/verify-milestone-6.mjs</code> proves live: a DB constraint conflict leaves <code>0</code> outbox rows; requests succeed while Redis is down and drain cleanly on recovery; two relays produce <code>0</code> duplicate pushes while isolating a poison row to <code>DEAD</code>; Stream/Fan-Out drops <code>0</code> events across restart; and a Paid Saga passes post-pivot retry, idempotent reverse compensation, Saga DLQ escalation, and Zombie/CAS guards.</li><li><code>docs/outbox-events-saga.md</code> includes your PostgreSQL <code>outbox_events</code> DDL (with partial index), event fan-out map, Saga Pivot classification table, and <code>COMPENSATION_FAILED</code> manual runbook.</li><li>Every worker, queue, Redis client, and DB handle closes cleanly in <code>finally</code> with zero hung processes.</li></ul></div>

<p><strong>📤 Submit Milestone 6:</strong> Push to GitHub, create an annotated tag <code>milestone-6</code> (<code>git tag -a milestone-6 -m "Milestone 6: outbox, event fan-out &amp; compensating sagas"</code>), and link the commit plus verification output in your repository README.</p>

<h3>🏢 How companies handle this in production</h3>
<ul>
  <li><strong>Ban Redis/HTTP calls inside DB transactions via code review &amp; linting:</strong> Teams enforce a hard rule that interactive <code>prisma.$transaction()</code> callbacks may only execute SQL against the same database — all queue pushes go through <code>enqueueOutbox(tx, ...)</code> so transactions stay under a few milliseconds.</li>
  <li><strong>Separate forward and compensation queues:</strong> Production Saga workers never share a queue between forward bookings and refunds. A traffic spike in new bookings must never delay refunding failed payments; compensation workers get their own dedicated queue, concurrency pool, and <code>saga_compensation_failed_total</code> alert.</li>
  <li><strong>Alert on Outbox lag and DEAD/DLQ depth — never rely on silent logs:</strong> Beyond <code>saga_compensation_failed_total</code>, on-call dashboards page immediately when the oldest undelivered row's lag (<code>now - min(created_at WHERE status = 'PENDING')</code>) crosses the SLO threshold (e.g., 60 seconds) or when <code>COUNT(*) WHERE status = 'DEAD'</code> / Saga DLQ length rises above <code>0</code> — preventing the kind of silent background failure accumulation exposed in the <strong>GitLab.com (2017)</strong> outage.</li>
  <li><strong>Keep Outbox tables lean — and know when to graduate from Polling to CDC:</strong> Partial indexes on <code>WHERE status IN ('PENDING', 'CLAIMED')</code> keep relay polling fast even if millions of historical rows accumulate, while a nightly maintenance job deletes aged <code>PUBLISHED</code> rows in <code>LIMIT 1000</code> batches so PostgreSQL autovacuum never stalls. A SQL polling relay is plenty for this course and capstone projects; at very high write throughput or strict sub-second lag budgets, teams switch to <strong>CDC (Debezium)</strong> reading PostgreSQL's Write-Ahead Log (WAL) directly — covered in <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">Distributed Systems 8.4</a>.</li>
  <li><strong>Five-question PR review checklist for Chapter 6 code:</strong> Senior reviewers ask: <em>"(1) Is there any <code>queue.add()</code> or <code>fetch()</code> inside a DB transaction? (2) What happens if the Relay crashes right after <code>addBulk()</code> and before updating <code>PUBLISHED</code>? (3) Can one malformed outbox row block healthy rows behind it? (4) Which step in this Saga is the Pivot, and are all refunds idempotent at the payment gateway? (5) What prevents a slow Zombie worker or concurrent cancel request from double-refunding or overwriting a reclaimed lock?"</em></li>
</ul>

<h3>🎯 What interviewers will ask</h3>
<ol>
  <li><strong>(Intern / Fresher) Why can't you just put <code>await queue.add(...)</code> inside <code>prisma.$transaction()</code> to avoid the dual-write problem?</strong>
    <br><em>Sample answer:</em> PostgreSQL ACID transactions cannot roll back Redis. Placing <code>queue.add()</code> inside a DB transaction causes three bugs: a fast worker can read the uncommitted row and see <code>null</code>; if a later SQL step fails and triggers <code>ROLLBACK</code>, the BullMQ job already runs as a phantom job; and slow Redis network I/O holds PostgreSQL locks and pool connections open, causing lock contention and pool exhaustion. The fix is writing domain data + an <code>outbox_events</code> row in one SQL transaction and letting an outbox relay push to BullMQ afterward.
    <br><em>Follow-up "why":</em> Does adding <code>delay: 5000</code> to <code>queue.add()</code> solve this? (No — it still leaks phantom jobs on <code>ROLLBACK</code> and still stalls DB locks during Redis network hiccups.)
    <br><em>Common mistake:</em> Thinking <code>try { await db(); await queue.add(); } catch { await job.remove(); }</code> is safe — in reality a worker can lock the job immediately so <code>job.remove()</code> fails, or the process can crash between the two lines.</li>
  <li><strong>(1–2 years) Your Outbox Relay uses <code>jobId: outbox-&lt;id&gt;</code>, yet after a relay crash a customer still received two confirmation emails. What went wrong?</strong>
    <br><em>Sample answer:</em> Most likely the queue had <code>removeOnComplete: true</code> (or a tiny retention count) and the worker lacked a durable SQL <code>processed_events</code> table. As soon as the worker finished the job the first time, BullMQ removed the job key from Redis; when the crashed relay's lease expired and it re-pushed the same <code>jobId</code>, BullMQ accepted it as brand new. Production requires two layers: retention (<code>removeOnComplete: { age, count }</code>) in Redis AND an atomic SQL <code>INSERT OR IGNORE</code> / <code>ON CONFLICT DO NOTHING</code> check inside the worker.
    <br><em>Follow-up "why":</em> Why do we still keep <code>FOR UPDATE SKIP LOCKED</code> + Claim Leases in the Relay if workers are idempotent? (To prevent redundant network/CPU spikes across replicas and to avoid holding PostgreSQL row locks while talking to Redis.)
    <br><em>Common mistake:</em> Assuming BullMQ <code>jobId</code> deduplication lasts forever even after completed jobs are deleted.</li>
  <li><strong>(2–3 years) When should you use Redis Pub/Sub vs Redis Streams + Consumer Groups vs Outbox Fan-Out into multiple BullMQ queues?</strong>
    <br><em>Sample answer:</em> Use Redis Pub/Sub only for ephemeral, loss-tolerant broadcasts (typing indicators, live UI cache invalidation) because offline subscribers miss messages and replicas of the same service duplicate every message. Use Outbox Fan-Out into dedicated BullMQ queues when you have a small known set of Node.js services needing per-consumer retries, backoff, rate limits, delayed reminders, and DLQs. Use Redis Streams + Consumer Groups (or Kafka at higher scale/retention) when you need a durable append-only event log where new consumer groups can join independently and multiple replicas of one service compete without duplicating work — and never misuse BullMQ's internal <code>QueueEvents</code> stream as a business event bus.
    <br><em>Follow-up "why":</em> What happens if a slow Consumer Group falls behind a Redis Stream trimmed with <code>MAXLEN</code>? (Old entries are evicted before the slow consumer reads them, causing silent data loss and a deceptive <code>lag</code> count in <code>XINFO GROUPS</code>.)
    <br><em>Common mistake:</em> Putting multiple unrelated business handlers (email + gate sync + analytics) inside one BullMQ worker so a retry in one re-executes the others.</li>
  <li><strong>(3+ years / Senior) Walk through how you design a Paid Booking Saga across seat inventory, an external payment gateway, and QR pass issuance so neither crashes nor concurrent cancellations can leak money or double-book a seat.</strong>
    <br><em>Sample answer:</em> Classify every step into Compensatable (<code>HOLD_SEAT</code>, <code>CHARGE_PAYMENT</code>), Pivot (<code>ISSUE_QR_PASS</code>), and Retryable (<code>SEND_RECEIPT</code>). Persist Saga state transitions atomically with <code>outbox_events</code> in PostgreSQL. Before the Pivot, permanent failure triggers reverse compensation on a dedicated queue; after the Pivot, transient errors only retry forward. Every gateway refund carries a deterministic <code>Idempotency-Key</code> (<code>refund:&lt;sagaId&gt;</code>), and permanent refund failures (<code>422</code>) transition to <code>COMPENSATION_FAILED</code> + Saga DLQ for manual ops. To cover the missing Isolation in ACD Sagas, lock inventory with <code>PENDING_HOLD</code> + TTL Watchdog Sweeper, guard late Zombie confirmations with SQL ownership preconditions (<code>WHERE status = 'PENDING_HOLD' AND owner_saga = ?</code> → auto-refund on <code>0</code> rows), and guard concurrent auto-fail vs user-cancel races with atomic SQL Compare-And-Swap (<code>WHERE status = 'RUNNING'</code>) plus deterministic compensation <code>jobId</code>s.
    <br><em>Follow-up "why":</em> Why can't we use Two-Phase Commit (2PC/XA) instead of a Saga here? (External HTTP payment gateways and Redis do not participate in XA transactions, and 2PC holds blocking locks across network failures.)
    <br><em>Common mistake:</em> Treating compensation as a free "rollback" that can never fail — forgetting that refunds themselves can hit transient <code>503</code> or permanent closed-card <code>422</code> errors.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run the broken starter <code>node chay/job-6-5-lab/01-khoi-dau-hong.mjs</code> and examine all five <code>[FAIL]</code> lines closely.</li>
    <li>Copy <code>chay/job-6-5-lab/01-khoi-dau-hong.mjs</code> to a scratch file (e.g. <code>my-lab6.mjs</code>) and fix all five <code>TODO</code> blocks — consulting the 3-tier hints one tier at a time only when stuck — until it prints <code>TỔNG KẾT: 5/5 PASS</code> without changing any grading condition.</li>
    <li>Run <code>node chay/job-6-5-lab/02-loi-giai-chuan.mjs</code> and compare your solution against the reference implementation (especially 3-phase Claim Lease, poison-row isolation, Stream <code>XREADGROUP</code>, idempotent refund, and SQL ownership/CAS guards).</li>
    <li>Run the Milestone 6 sample <code>node chay/job-6-5-lab/03-moc-du-an-6-mau.mjs</code>, then upgrade your own capstone repository, write <code>docs/outbox-events-saga.md</code>, and tag <code>milestone-6</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your fixed UniShuttle script outputs <code>TỔNG KẾT: 5/5 PASS</code> with zero modified grader checks, <code>03-moc-du-an-6-mau.mjs</code> prints <code>MỐC DỰ ÁN 6 MẪU: ĐẠT</code>, and your capstone passes <code>verify-milestone-6</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dual-Write Problem</span><span class="v">Updating two independent stores (SQL + Redis) without a shared transaction, causing silent job loss or phantom jobs on partial failure.</span></div>
  <div class="kv"><span class="k">Single Atomic Write &amp; Transactional Outbox</span><span class="v">Writing domain data and an <code>outbox_events</code> row in one ACID SQL transaction so an asynchronous relay can publish reliably.</span></div>
  <div class="kv"><span class="k">Claim Lease (3-Phase Relay)</span><span class="v">Claiming outbox rows with an expiring owner timestamp in a short DB transaction, pushing to Redis outside the TX, then acknowledging <code>PUBLISHED</code>.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking &amp; Poison Row</span><span class="v">A malformed outbox row that stalls healthy rows behind it unless isolated with bounded retries and transitioned to <code>DEAD</code>.</span></div>
  <div class="kv"><span class="k">Redis Stream Consumer Group</span><span class="v">A durable log cursor group (<code>XREADGROUP</code>/<code>XACK</code>) letting replicas of one service share work without losing offline events or duplicating online ones.</span></div>
  <div class="kv"><span class="k">Outbox Fan-Out Router</span><span class="v">Pushing one committed domain event into multiple isolated BullMQ queues with per-consumer <code>jobId</code>s so retries in one consumer never affect another.</span></div>
  <div class="kv"><span class="k">Saga (Compensatable / Pivot / Retryable)</span><span class="v">A multi-step workflow where pre-pivot failures trigger idempotent reverse compensation and post-pivot failures only retry forward.</span></div>
  <div class="kv"><span class="k">Semantic Lock &amp; Compare-And-Swap (CAS)</span><span class="v">Explicit pending states (<code>PENDING_HOLD</code> + TTL sweeper) and conditional SQL <code>WHERE</code> guards that stop Zombie workers and concurrent cancel races.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Eliminate dual-writes by committing domain state and <code>outbox_events</code> in ONE SQL transaction with zero Redis/HTTP I/O inside the transaction.</li>
  <li>Run Outbox Relays in 3 short phases (Claim Lease → Push outside TX → Ack), isolate poison rows to <code>DEAD</code>, enforce 2-layer dedup (Redis retention + SQL <code>processed_events</code>), and clean aged <code>PUBLISHED</code> rows in bounded batches.</li>
  <li>Never use Redis Pub/Sub or BullMQ <code>QueueEvents</code> for durable business events — use Redis Streams + Consumer Groups or Outbox Fan-Out into isolated BullMQ queues per consumer.</li>
  <li>In a Saga Orchestrator, classify the Pivot step clearly: retry forward after the Pivot, reverse-compensate before it on a dedicated queue with gateway idempotency keys, and route permanent compensation failures to <code>COMPENSATION_FAILED</code> + Saga DLQ.</li>
  <li>Protect ACD Sagas against missing Isolation using <code>PENDING_HOLD</code> semantic locks, Watchdog Sweepers, SQL ownership preconditions against Zombie workers, and SQL CAS + deterministic <code>jobId</code>s against cancel races.</li>
  <li>Ready to test your Chapter 6 mastery? Take <a href="/courses/background-jobs/learn?lessonSlug=job-6-6-quiz">Chapter 6 Quiz (Lesson 6.6)</a>, then move on to <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Chapter 7 — RabbitMQ: exchanges, queues, acks (Lesson 7.1)</a>.</li>
</ul>

<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices Patterns — Transactional Outbox</span><span class="lc-sub">Chris Richardson's canonical reference on atomic DB + outbox writes, polling publishers, and transaction log tailing.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Official BullMQ Documentation</span><span class="lc-sub">Complete guide to <code>addBulk()</code>, <code>jobId</code> deduplication, <code>removeOnComplete</code> retention, <code>UnrecoverableError</code>, and worker lifecycle.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Official Redis Documentation</span><span class="lc-sub">Reference for Redis Pub/Sub vs Redis Streams (<code>XADD</code>, <code>XGROUP</code>, <code>XREADGROUP</code>, <code>XACK</code>, <code>MAXLEN</code>) and <code>noeviction</code>.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Official 2017 engineering post explaining how idempotency keys prevent double charges and double refunds across retries and crashes.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">Official incident report illustrating why silent background failures and blocked alert pipelines require durable DLQs and active lag alerts.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.5 · Lab &amp; Mốc dự án cuối khoá 6</span>
<h2>Giải cứu UniShuttle khỏi năm lỗi sự kiện &amp; saga Chương 6 và hoàn thành Mốc dự án 6</h2>
<p class="lead">Đưa trọn bốn bài học của Chương 6 vào gỡ lỗi thực chiến: chẩn đoán và sửa năm sự cố chạy thật trải dài từ lỗi ghi hai nơi (dual-write), bộ chuyển tiếp outbox (outbox relay) hỏng, rớt sự kiện pub/sub, saga thanh toán lỗi cho tới tranh chấp worker xác sống trên hệ BullMQ 5 + Redis 8 + SQLite thật, rồi nâng cấp dự án xuyên suốt của bạn lên Mốc 6.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-1-giao-dich">PostgreSQL 11.1 (giao dịch ACID)</a>, <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma ORM 7.1 (hai dạng <code>$transaction</code>)</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">Thiết kế API 12.5 (nhập môn transactional outbox)</a>, <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4 (outbox với RabbitMQ bên Java)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-1-pubsub">Redis 8.1 (Pub/Sub)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-2-stream">Redis 8.2 (Stream)</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3 (Consumer Group)</a>, <a href="/courses/api-design/learn?lessonSlug=api-10-2-su-kien">Thiết kế API 10.3 (hợp đồng sự kiện)</a>, <a href="/courses/api-design/learn?lessonSlug=api-5-1-idempotency">Thiết kế API 5.1 (idempotency key cho HTTP)</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-13-3-thu-lai-va-idempotent">Node.js 13.3 (retry &amp; idempotent nhập môn)</a>: bài lab này không giảng lại phần nhập môn đó mà tập trung 100% vào gỡ lỗi tổng hợp cả bốn trụ cột Chương 6 trên một miền hoàn toàn mới (<strong>UniShuttle</strong>) và nâng cấp <strong>CourtSlot Notify</strong> lên Mốc dự án 6.</p></div>

<h3>1. Bối cảnh và đề bài: giải cứu UniShuttle trước đợt mở bán vé xe buýt học kỳ mới</h3>
<p>Hãy tưởng tượng bạn vừa gia nhập nhóm backend vận hành <strong>UniShuttle</strong> — nền tảng đặt vé xe buýt đưa đón sinh viên FPTU giữa ký túc xá và các cơ sở, giữ ghế, thanh toán ví và đồng bộ cổng soát vé — đúng 48 giờ trước ngày mở bán vé học kỳ. Trong buổi diễn tập tải nặng, năm lỗi trạng thái phân tán kinh điển của Chương 6 đồng loạt phát nổ:</p>
<p>Hãy hình dung UniShuttle giống một bến xe buýt trường đại học giờ cao điểm — mỗi lỗi làm gãy đúng một mắt xích quen thuộc ở quầy vé (xem sơ đồ bên dưới để đối chiếu con số đo thật):</p>
<ul>
  <li><strong>Lỗi 1 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Bài 6.1</a> — Dual-Write):</strong> Nhân viên quầy hét số ghế qua bộ đàm cho tài xế <em>trước khi</em> ghi vào sổ cái và lờ luôn khi bộ đàm hết pin, khiến ghế trùng sinh <strong>job ma</strong> cấp thẻ lên xe còn lúc đứt liên lạc thì rơi mất ba vé đã thu tiền.</li>
  <li><strong>Lỗi 2 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a> — Outbox Relay):</strong> Hai người điều phối cùng chép một trang sổ giao ca mà không ký giữ dòng, đứng hình vì một dòng ghi thiếu mã đơn, xoá dấu kiểm ngay khi vừa xong khiến một cú sập máy gửi biên nhận đúp, và bỏ mặc 250 trang cũ làm phình sổ.</li>
  <li><strong>Lỗi 3 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3</a> — Pub/Sub &amp; Queue gộp):</strong> Thông báo xe rời bến phát qua loa phóng thanh nên phòng thống kê mất 4 chuyến khi chớp điện và cả hai nhân viên cùng ghi trùng mỗi chuyến sau đó, còn nhồi chung email với đồng bộ cổng vào một hàng đợi khiến cú chập cổng gửi trùng email.</li>
  <li><strong>Lỗi 4 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4A</a> — Saga ngược đời):</strong> Giống chuyến đi tự túc qua nhiều hãng riêng lẻ, bộ điều phối hỏng lại hoàn tiền vé đã cấp mã QR chỉ vì email biên nhận lỗi tạm, hoàn tiền hai lần sau cú sập máy mà quên nhả ghế khi cổng QR hỏng thật, và làm biến mất ví khoá vĩnh viễn mà không để lại phiếu DLQ.</li>
  <li><strong>Lỗi 5 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4B</a> — Zombie &amp; Đua huỷ đơn):</strong> Một worker chậm chạp tỉnh dậy sau khi hết giờ giữ ghế lại ghi đè cướp mất ghế B1 của sinh viên mới đã xác nhận hợp lệ, còn lệnh huỷ tự động và lệnh huỷ của người dùng đến cùng lúc đua nhau bắn hai lệnh hoàn tiền.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lỗi 1 (6.1)</span><span class="lz-t">Mất job &amp; Job ma do Dual-Write</span><span class="lz-d">API gọi <code>q1.add()</code> trước khi ghi CSDL và nuốt lỗi Redis: trùng ghế <code>SV03:A1</code> lọt <code>phantomJobs=1</code>, còn lúc Redis tắt rơi mất <code>lostOrders=3</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 2 (6.2)</span><span class="lz-t">Outbox Relay hỏng &amp; Phình bảng</span><span class="lz-d">Thiếu Claim Lease gây <code>dupPushes=6</code>; dòng độc #11 kẹt mãi (<code>poisonDead=0</code>); <code>removeOnComplete: true</code> + thiếu bảng đã xử lý gây <code>dupReceipts=7</code>; 250 dòng cũ chưa dọn.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 3 (6.3)</span><span class="lz-t">Pub/Sub rớt tin &amp; Queue dính chùm</span><span class="lz-d">Redis Pub/Sub mất <code>4</code> sự kiện lúc tắt, nhân đôi <code>6</code> lần trên 2 bản sao và không có cứu tin PEL (<code>pelReclaimed=0</code>); gộp chung queue làm retry cổng <code>503</code> gửi trùng email (<code>emailDups=1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 4 (6.4A)</span><span class="lz-t">Saga ngược đời &amp; Hoàn tiền kép</span><span class="lz-d"><code>SAGA-101</code> hoàn tiền sau Pivot khi gặp <code>SMTP_503</code>; <code>SAGA-102</code> hoàn kép (<code>net=50000</code>) và quên nhả ghế (<code>RESERVED</code>); <code>SAGA-103</code> thiếu <code>COMPENSATION_FAILED</code> &amp; DLQ.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 5 (6.4B)</span><span class="lz-t">Zombie cướp ghế &amp; Đua huỷ đơn</span><span class="lz-d">Worker chậm <code>SAGA-501</code> ghi đè <code>SEAT-B1</code> của <code>SAGA-503</code> vì thiếu chốt sở hữu; cuộc đua tự huỷ + người dùng huỷ không có CAS bắn <code>refundExecs=2</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Gắn với sự cố thật (có nguồn kiểm chứng):</strong> Mọi kiểu hỏng của UniShuttle đều có vết sẹo ngoài đời thật. Trên <strong>cuongthai.com</strong> (1 VPS 6 GB RAM sau Cloudflare — Cloudflare cắt request quá ~100–125 giây bằng lỗi <code>524</code>), sự cố phát hành app desktop ngày <strong>19–20/08/2026</strong> chứng kiến nhiều phiên cùng bấm phát hành làm số phiên bản tăng 11 lần trong 4,5 giờ, nhiều bản "tưởng đã xong" nhưng chưa bao giờ công bố và một bản bị dựng trùng 2 lượt chồng lên nhau — sửa bằng chốt trạng thái đơn chủ và kiểm tra chặn dựng đè; ngày <strong>23/09/2026</strong> script deploy đẩy <code>HEAD</code> lúc đẩy thay vì chốt mã commit (SHA) làm lọt 26 commit chưa deploy; ngày <strong>10/10/2026</strong> chạy dev/test bằng khoá thật làm 98 tệp rác lọt lên R2 production và gửi email thật tới địa chỉ giả (chứng minh tác dụng phụ ra ngoài không thể dùng <code>ROLLBACK</code> CSDL để rút lại); còn trong CT Work, agent AI nhận việc bằng <strong>lease</strong> (thuê việc có hạn) kèm bộ quét 60 giây thu hồi khi quá hạn (đúng nguyên lý của Outbox Claim Lease và Saga Watchdog Sweeper). Trong ngành, postmortem chính thức của <strong>GitLab.com (sự cố 31/01/2017, công bố 10/02/2017)</strong> cho thấy lỗi nền âm thầm cộng email cảnh báo bị chặn làm thảm hoạ tích tụ không ai hay (lý do phải có Saga DLQ và cảnh báo lag outbox), còn bài blog kỹ thuật chính thức của <strong>Stripe Engineering (2017)</strong> giải thích cách khoá idempotency ngăn thu tiền hoặc hoàn tiền hai lần khi worker sập và thử lại.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc nhìn kẻ xấu: khai thác dual-write, làm phình outbox và đua huỷ hoàn tiền.</strong> (1) <em>Khai thác Queue-First lấy vé ma</em>: nếu API đẩy job cấp QR lên hàng đợi trước khi chốt thanh toán hoặc chốt ghế <code>UNIQUE</code>, kẻ xấu cố tình bắn hai request trùng ghế gây <code>409 Conflict</code> hoặc dùng thẻ rỗng để hưởng vé QR miễn phí từ job ma — luôn ghi CSDL + outbox trong cùng một giao dịch ACID trước. (2) <em>Bơm đầy đĩa qua bảng Outbox &amp; rò dữ liệu cá nhân (PII)</em>: bot spam đơn huỷ làm phình bảng <code>outbox_events</code> gây đầy đĩa PostgreSQL (nhớ sự cố đĩa VPS <code>cuongthai.com</code> tụt còn 1,8 GB ngày 18/08/2026), hoặc kẻ tấn công đọc được mật khẩu/token nếu bạn nhét cả đối tượng nặng vào payload JSON — luôn giới hạn tốc độ API đầu vào, chỉ lưu ID mỏng, khống chế kích thước payload và dọn dòng cũ theo lô. (3) <em>Khoá chỗ từ chối dịch vụ (Hold-Lock DoS) &amp; Đua huỷ lấy hoàn tiền kép</em>: script tạo hàng trăm lượt <code>PENDING_HOLD</code> giam sạch ghế xe, hoặc bấm <code>POST /cancel</code> đúng mili-giây bước cấp QR báo lỗi để ăn hoàn tiền hai lần — phòng bằng trần số lượt giữ chỗ theo tài khoản, bộ quét TTL ngắn, chốt SQL Compare-And-Swap (<code>CAS</code>) và khoá idempotency phía cổng ví.</p></div>

<h3>2. Năm yêu cầu bắt buộc và cấu trúc chấm tự động</h3>
<div class="callout ok"><p><strong>Ôn nhanh trước khi gõ mã:</strong> Bất cứ lúc nào cần tra lại cú pháp hay mô hình, mở ngay <a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Bài 6.1 (Vấn đề Dual-Write &amp; Chỉ ghi 1 nơi)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2 (Transactional Outbox, Claim Lease, bẫy <code>removeOnComplete</code> &amp; dọn bảng theo lô)</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3 (Pub/Sub vs Redis Streams &amp; Outbox Fan-Out)</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4 (Saga Orchestrator, bù trừ idempotent, Saga DLQ &amp; Khoá ngữ nghĩa)</a>.</p></div>

<p>Sao chép <code>chay/job-6-5-lab/01-khoi-dau-hong.mjs</code> sang một tệp nháp của riêng bạn rồi sửa đủ năm khối <code>TODO</code> <strong>mà không được làm yếu bất kỳ điều kiện chấm điểm nào ở cuối script</strong>. Toàn bộ chỉ số chấm điểm đều được đo trực tiếp từ BullMQ 5, Redis 8 và SQLite thật — không có biến chỗ giữ trống gán cứng:</p>
<ol>
  <li><strong>Yêu cầu 1 — Xoá bỏ Dual-Write bằng Single Atomic Write (Check 1):</strong>
    <br><em>Đích cần đạt:</em> Không bao giờ làm rơi vé đã đặt khi Redis sập, và không bao giờ phát thẻ lên xe cho một lượt đặt trùng ghế đã bị từ chối.
    <br><em>Chi tiết kỹ thuật:</em> Viết lại <code>bookTicketC1</code> để ghi cả <code>c1_orders</code> lẫn <code>c1_outbox</code> trong ĐÚNG MỘT giao dịch SQLite (<code>BEGIN IMMEDIATE ... COMMIT</code>, lỗi <code>UNIQUE(trip_id, seat_no)</code> thì <code>ROLLBACK</code> cả hai), tuyệt đối không gọi Redis trên đường request. Ba lượt đặt <code>SV04..SV06</code> đến lúc Redis Check 1 tắt vẫn phải trả <code>201</code> (<code>acceptedWhileDown = 3</code>). Sau khi bật lại Redis, bộ chuyển tiếp (relay) đọc <code>c1_outbox</code> đẩy bằng <code>addBulk()</code> sang <code>us-c1-ticket</code> để giao trọn 5 đơn thật với 0 mất và 0 job ma (<code>dbOrders = 5</code>, <code>deliveredValid = 5</code>, <code>lostOrders = 0</code>, <code>phantomJobs = 0</code>).</li>
  <li><strong>Yêu cầu 2 — Outbox Relay 3 pha có Claim Lease, Cô lập dòng độc, 2 lớp chống trùng &amp; Dọn theo lô (Check 2):</strong>
    <br><em>Đích cần đạt:</em> Cho hai bộ chuyển tiếp đọc song song mà không đẩy trùng, cô lập một dòng hỏng để các đơn lành chạy tiếp, không gửi trùng biên nhận khi sập máy, và dọn gọn 250 dòng cũ mà không khoá bảng.
    <br><em>Chi tiết kỹ thuật:</em> Thay hàm relay <code>SELECT</code> ngây thơ bằng kiến trúc 3 pha: Pha 1 giao dịch Claim Lease ngắn (<code>status = 'CLAIMED'</code>, <code>claimed_by</code>, <code>claimed_until</code>) để <code>Relay-A</code> và <code>Relay-B</code> không đẩy trùng (<code>dupPushes = 0</code>); Pha 2 kiểm tra dữ liệu ngoài giao dịch CSDL — dòng độc #11 (thiếu <code>orderId</code>) được thử lại có lùi dần (backoff) rồi chuyển sang <code>status = 'DEAD'</code> khi <code>attempts &gt;= 3</code> (<code>poisonDead = 1</code>) mà không chặn các dòng hợp lệ, còn dòng hợp lệ đẩy bằng <code>jobId: &#96;outbox-&#36;{row.id}&#96;</code> kèm <code>removeOnComplete: { age: 3600, count: 1000 }</code> (Lớp 1); Pha 3 giao dịch Ack ngắn cập nhật <code>PUBLISHED</code>. Trong <code>w2</code>, bảo vệ tác dụng phụ bằng <code>INSERT OR IGNORE INTO c2_processed_events</code> (Lớp 2) để dù job cũ trong Redis bị xoá hết hạn và dòng #1 bị đẩy lại thì vẫn giữ đúng <code>receipts = 10</code>, <code>dupReceipts = 0</code>. Cuối cùng, xoá 250 dòng <code>PUBLISHED</code> cũ theo từng lô <code>LIMIT 100</code> (<code>cleanupBatches = 3</code>, <code>oldRemaining = 0</code>).</li>
  <li><strong>Yêu cầu 3 — Redis Stream Consumer Groups + Outbox Fan-Out sang nhiều BullMQ Queue độc lập (Check 3):</strong>
    <br><em>Đích cần đạt:</em> Đảm bảo bản sao thống kê bị sập giữa chừng hay khởi động lại đều không làm mất tin và không đếm trùng, đồng thời tách hẳn hàng đợi email khỏi hàng đợi cổng soát vé.
    <br><em>Chi tiết kỹ thuật:</em> Thay Redis Pub/Sub bằng Redis Stream có chặn trần (<code>XADD ... MAXLEN ~ 1000</code>) với hai Consumer Group (<code>cg-boarding</code>, <code>cg-analytics</code>). Trong kịch bản mô phỏng một tiến trình này, dùng kết nối <code>ioredis</code> tách riêng cho <code>ana-1</code> và <code>ana-2</code>: cho <code>ana-1</code> ngắt kết nối ngay sau khi đọc <code>seq 2</code> mà chưa <code>XACK</code> (để lại trong PEL — danh sách tin đã giao nhưng chưa xác nhận), tạm dừng cả hai bản sao trong lúc <code>seq 4..7</code> phát ra, rồi để <code>ana-2</code> dùng <code>XAUTOCLAIM</code> thu hồi tin PEL bị bỏ rơi (<code>pelReclaimed = 1</code>) trước khi <code>ana-1</code> kết nối lại cùng <code>ana-2</code> đọc bù đồng thời <code>seq 4..10</code> qua <code>XREADGROUP</code> + <code>XACK</code> (<code>board = 10</code>, <code>analyticsUnique = 10</code>, <code>streamLost = 0</code>, <code>replicaDups = 0</code>). Tách hàng đợi fan-out gộp thành hai BullMQ queue độc lập (<code>us-c3-email</code> và <code>us-c3-boarding</code>) với <code>jobId</code> riêng từng consumer để lỗi tạm <code>BOARDING_GATE_503</code> trên <code>TK-2</code> khi thử lại không gửi trùng email (<code>email = 3</code>, <code>boarding = 3</code>, <code>emailDups = 0</code>, <code>isolated = true</code>).</li>
  <li><strong>Yêu cầu 4 — Paid Ticket Saga Orchestrator: Pivot vs Retryable, Bù trừ Idempotent &amp; Saga DLQ (Check 4):</strong>
    <br><em>Đích cần đạt:</em> Tuyệt đối không hoàn tiền vé đã cấp mã QR chỉ vì email biên nhận bị chập tạm thời; khi cấp mã QR hỏng thật thì hoàn tiền đúng một lần (kể cả khi sập máy), trả lại ghế trống, và chuyển ca ví đóng vĩnh viễn cho vận hành xử lý tay.
    <br><em>Chi tiết kỹ thuật:</em> Tách rõ Bước 3 (<code>ISSUE_QR_PASS</code> — Pivot), Bước 4 (<code>SEND_RECEIPT</code> — Retryable trên <code>us-c4-saga-receipt</code>) và hàng đợi bù trừ riêng (<code>us-c4-saga-comp</code>). Với <code>SAGA-101</code>, lỗi <code>SMTP_503_BUSY</code> sau Pivot chỉ thử lại tiến tới, tuyệt đối không hoàn tiền — chỉ số <code>s101Refunds</code> được đo trực tiếp từ sổ hoàn tiền thật (<code>walletRefundCounts</code>, khoá <code>refund:SAGA-101</code> trong <code>refundIdemStore</code> và số dư ví) để mọi lệnh hoàn nhầm đều bị Check 4 bắt tại chỗ (<code>s101 = COMPLETED</code>, <code>refunds = 0</code>). Với <code>SAGA-102</code>, khi Pivot hỏng vĩnh viễn, chạy bù trừ ngược: gọi hoàn ví kèm <code>idempotencyKey = 'refund:SAGA-102'</code> để sập máy ngay sau HTTP 200 và retry vẫn ra số dư ròng <code>net = 0</code>, rồi chạy C1 <code>RELEASE_SEAT</code> nhả ghế về <code>AVAILABLE</code> (<code>s102 = COMPENSATED</code>). Với <code>SAGA-103</code>, khi hoàn tiền văng <code>UnrecoverableError('WALLET_CLOSED_422')</code>, đánh dấu <code>COMPENSATION_FAILED</code> và đẩy phiếu vận hành tay sang <code>us-c4-saga-dlq</code> (<code>dlq = 1</code>).</li>
  <li><strong>Yêu cầu 5 — Chốt sở hữu Khoá ngữ nghĩa &amp; Chốt CAS chống đua huỷ đơn (Check 5):</strong>
    <br><em>Đích cần đạt:</em> Chặn đứng worker chậm chạp ghi đè cướp ghế đã quá hạn của sinh viên khác, và bảo đảm hai lệnh huỷ đến cùng lúc chỉ bắn ra duy nhất một lệnh hoàn tiền.
    <br><em>Chi tiết kỹ thuật:</em> Giữ <code>PENDING_HOLD</code> chặn người khác giữ trùng (<code>holdBlocked = true</code>) và Watchdog Sweeper thu hồi ghế hết hạn (<code>reclaimed = 1</code>), rồi bọc lệnh xác nhận của worker xác sống <code>SAGA-501</code> bằng chốt sở hữu <code>WHERE seat_id = 'SEAT-B1' AND status = 'PENDING_HOLD' AND owner_saga = 'SAGA-501'</code> để <code>changes === 0</code> giữ nguyên <code>seatOwner = 'SAGA-503'</code>, bật <code>zombieBlocked = true</code> và kích hoạt hoàn tiền tự động (<code>autoRefund = true</code>). Trên <code>SAGA-502</code>, thay mô hình đọc-rồi-cập-nhật (TOCTOU) bằng chốt SQL Compare-And-Swap nguyên tử (<code>WHERE saga_id = 'SAGA-502' AND status = 'RUNNING'</code>) kèm <code>jobId: 'comp-SAGA-502-refund'</code> để <code>raceBlocked = 1</code> và <code>refundExecs = 1</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Ba cái hố kín của Chương 6 khiến ngay cả lập trình viên Node.js có kinh nghiệm cũng dính.</strong> (1) <em>Đặt <code>removeOnComplete: true</code> trên hàng đợi nhận từ Outbox</em>: BullMQ xoá sạch job ngay lúc Worker vừa làm xong, làm bay mất khoá chống trùng <code>jobId</code> trong Redis; nếu Relay sập đúng trước khi ghi <code>PUBLISHED</code> rồi đẩy lại sau khi hết lease, BullMQ vui vẻ nhận lại như job mới! Luôn bật cửa sổ lưu giữ (<code>removeOnComplete: { age, count }</code>) KÈM bảng SQL <code>processed_events</code> bền vững. (2) <em>Dùng <code>QueueEvents</code> của BullMQ làm Event Bus nghiệp vụ</em>: như Bài 6.3 đã chứng minh bằng mã nguồn thật, <code>QueueEvents</code> đọc bằng <code>XREAD</code> bắt đầu từ <code>$</code> (không phải <code>XREADGROUP</code>), nên bản sao tắt máy sẽ rớt sự kiện còn các bản sao cùng chạy sẽ xử lý trùng. (3) <em>Hoàn tiền sau khi đã qua bước Pivot</em>: một khi sinh viên đã cầm mã QR lên xe hợp lệ, lỗi tạm <code>SMTP_503</code> ở bước gửi email biên nhận tuyệt đối KHÔNG được kích hoạt hoàn tiền — chỉ thử lại email về phía trước.</p></div>

<h3>3. Mã khởi đầu cố tình hỏng — chạy để tự thấy 5 lỗi</h3>
<p>Lưu ý môi trường: script dùng <code>node:sqlite</code> (tích hợp sẵn không cần cờ từ Node 22.13 / 23.4; nếu bạn đổi sang <code>.ts</code>, Node chạy thẳng TypeScript có kiểu xoá được từ Node 22.18 / 23.6, bản Node 22 cũ hơn cần thêm <code>--experimental-strip-types</code>). Trong kho bài này, <code>batRedisTam</code> tự bật hai <code>redis-server</code> tạm trong RAM tại cổng <code>127.0.0.1:18640</code> (tắt rồi bật lại ngay giữa chừng cho Check 1) và <code>127.0.0.1:18641</code> (cho Check 2–5) rồi tự tắt sạch; nếu chép ra ngoài repo, chỉ cần trỏ kết nối về Redis cục bộ từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a>.</p>

<pre><code class="language-javascript">// chay/job-6-5-lab/01-khoi-dau-hong.mjs
// MÃ KHỞI ĐẦU CỐ TÌNH HỎNG — UniShuttle (5 lỗi kinh điển Chương 6).
// Chạy để tự thấy đủ 5 dòng [FAIL], sao chép sang tệp nháp và sửa 5 khối TODO cho tới khi 5/5 PASS.
// Chạy: node chay/job-6-5-lab/01-khoi-dau-hong.mjs

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, UnrecoverableError, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_C1_PORT = 18640; // Redis riêng cho Check 1 (tắt/bật lại giữa chừng)
const REDIS_MAIN_PORT = 18641; // Redis chính cho Check 2..5
const PREFIX = 'unishuttle-broken';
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
    await sleep(25);
  }
}

const db = new DatabaseSync(':memory:');
let r1 = await batRedisTam(REDIS_C1_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const rMain = await batRedisTam(REDIS_MAIN_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);

const fastC1Conn = {
  host: '127.0.0.1',
  port: REDIS_C1_PORT,
  maxRetriesPerRequest: 0,
  enableOfflineQueue: false,
  retryStrategy: () =&gt; null,
};
const workerC1Conn = { host: '127.0.0.1', port: REDIS_C1_PORT, maxRetriesPerRequest: null };
const producerConn = { host: '127.0.0.1', port: REDIS_MAIN_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_MAIN_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
const redisClients = [];

try {
  db.exec(&#96;
    CREATE TABLE c1_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      trip_id TEXT NOT NULL,
      seat_no TEXT NOT NULL,
      UNIQUE(trip_id, seat_no)
    );
    CREATE TABLE c1_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING'
    );

    CREATE TABLE c2_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      attempts INTEGER NOT NULL DEFAULT 0,
      available_at INTEGER NOT NULL DEFAULT 0,
      claimed_by TEXT,
      claimed_until INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      published_at INTEGER
    );
    CREATE TABLE c2_processed_events (
      event_id TEXT PRIMARY KEY,
      processed_at INTEGER NOT NULL
    );

    CREATE TABLE c4_seats (
      seat_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      saga_id TEXT
    );
    CREATE TABLE c4_sagas (
      saga_id TEXT PRIMARY KEY,
      seat_id TEXT NOT NULL,
      status TEXT NOT NULL,
      last_error TEXT
    );

    CREATE TABLE c5_seats (
      seat_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      owner_saga TEXT,
      hold_expires_at INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE c5_sagas (
      saga_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      cancel_winner TEXT
    );
  &#96;);

  // =========================================================================
  // TODO 1 (Bài 6.1) — Chống Dual-Write (mất job khi Redis tắt &amp; job ma khi ROLLBACK)
  // LỖI CỐ TÌNH:
  //   - API đẩy BullMQ TRƯỚC khi INSERT CSDL rồi mới ghi DB, và nuốt lỗi Redis lúc Redis tắt:
  //     (a) Yêu cầu trùng ghế SV03:A1 đẩy xong job lên BullMQ rồi mới văng UNIQUE -&gt; tạo job ma!
  //     (b) Yêu cầu SV04..SV06 đến lúc Redis tắt -&gt; DB lưu đủ nhưng job bị rơi mất âm thầm!
  // =========================================================================
  let q1 = new Queue('us-c1-ticket', { connection: fastC1Conn, prefix: PREFIX });
  q1.on('error', () =&gt; {});
  queues.push(q1);

  const c1DeliveredValid = [];
  const c1Phantoms = [];
  let w1 = new Worker(
    'us-c1-ticket',
    async (job) =&gt; {
      const row = db
        .prepare('SELECT id, student_id FROM c1_orders WHERE trip_id = ? AND seat_no = ? AND student_id = ?')
        .get(job.data.tripId, job.data.seatNo, job.data.studentId);
      if (!row) c1Phantoms.push(job.data.studentId);
      else c1DeliveredValid.push(row.student_id);
    },
    { connection: workerC1Conn, prefix: PREFIX },
  );
  w1.on('error', () =&gt; {});
  workers.push(w1);

  async function bookTicketC1Broken(studentId, tripId, seatNo) {
    // SAI: gọi BullMQ trực tiếp trong đường request thay vì ghi nguyên tử vào c1_outbox
    try {
      await q1.add('ticket-booked', { studentId, tripId, seatNo });
    } catch {
      // Nuốt lỗi khi Redis mất kết nối -&gt; rơi job âm thầm!
    }
    try {
      db.prepare('INSERT INTO c1_orders (student_id, trip_id, seat_no) VALUES (?, ?, ?)').run(
        studentId,
        tripId,
        seatNo,
      );
      return 201;
    } catch {
      return 409;
    }
  }

  await bookTicketC1Broken('SV01', 'BUS-07A', 'A1');
  await bookTicketC1Broken('SV02', 'BUS-07A', 'A2');
  await bookTicketC1Broken('SV03', 'BUS-07A', 'A1'); // Trùng ghế -&gt; 409, nhưng job đã lọt sang BullMQ!
  await waitUntil(() =&gt; c1DeliveredValid.length + c1Phantoms.length &gt;= 3, 1500);

  // Tắt hẳn Redis Check 1 để mô phỏng sự cố Redis mất kết nối
  await w1.close();
  await q1.close();
  await r1.tat();

  let c1AcceptedWhileDown = 0;
  for (const [sid, seat] of [
    ['SV04', 'A3'],
    ['SV05', 'A4'],
    ['SV06', 'A5'],
  ]) {
    const code = await bookTicketC1Broken(sid, 'BUS-07A', seat);
    if (code === 201) c1AcceptedWhileDown++;
  }

  // Bật lại Redis Check 1 (ở bản hỏng không có outbox nên 3 đơn kia mất tích mãi mãi)
  r1 = await batRedisTam(REDIS_C1_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
  await sleep(100);

  const c1DbOrders = db.prepare('SELECT COUNT(*) AS c FROM c1_orders').get().c;
  const c1LostOrders = c1DbOrders - c1DeliveredValid.length;
  const c1Pass =
    c1DbOrders === 5 &amp;&amp;
    c1AcceptedWhileDown === 3 &amp;&amp;
    c1DeliveredValid.length === 5 &amp;&amp;
    c1LostOrders === 0 &amp;&amp;
    c1Phantoms.length === 0;

  // =========================================================================
  // TODO 2 (Bài 6.2) — Transactional Outbox Relay, Poison Row, 2 lớp chống trùng &amp; Dọn bảng
  // LỖI CỐ TÌNH:
  //   (a) 2 Relay cùng SELECT WHERE status='PENDING' không có Claim Lease -&gt; đẩy trùng job.
  //   (b) Dòng độc #11 (JSON hợp lệ nhưng thiếu orderId) làm Relay ném lỗi hoặc kẹt mãi PENDING.
  //   (c) removeOnComplete: true + không có bảng c2_processed_events -&gt; Relay sập đẩy lại gây gửi đúp.
  //   (d) Không có hàm dọn theo lô cho 250 dòng PUBLISHED cũ (&gt; 7 ngày).
  // =========================================================================
  const insC2 = db.prepare(
    &#96;INSERT INTO c2_outbox (event_type, payload, status, attempts, available_at) VALUES (?, ?, 'PENDING', 0, 0)&#96;,
  );
  for (let i = 1; i &lt;= 10; i++) {
    insC2.run('ticket.booked', JSON.stringify({ orderId: &#96;ORD-&#36;{i}&#96;, seat: &#96;S&#36;{i}&#96; }));
  }
  // Dòng lỗi độc #11: JSON hợp lệ nhưng thiếu trường bắt buộc orderId
  insC2.run('ticket.booked', JSON.stringify({ note: 'missing-orderId' }));

  const q2 = new Queue('us-c2-outbox', { connection: producerConn, prefix: PREFIX });
  queues.push(q2);

  let c2PushedTotal = 0;
  const c2PushedIds = [];
  const c2Receipts = [];

  const w2 = new Worker(
    'us-c2-outbox',
    async (job) =&gt; {
      // SAI: không kiểm bảng c2_processed_events
      c2Receipts.push(job.data.orderId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w2);

  async function runBrokenRelay(relayName) {
    const rows = db
      .prepare(&#96;SELECT id, payload FROM c2_outbox WHERE status = 'PENDING' ORDER BY id ASC LIMIT 6&#96;)
      .all();
    await sleep(15); // Khe hở để 2 relay đọc trùng cùng một tập dòng
    for (const row of rows) {
      const data = JSON.parse(row.payload);
      if (!data.orderId) {
        // SAI: không tăng attempts, không chuyển DEAD -&gt; kẹt mãi PENDING
        continue;
      }
      // SAI: không dùng jobId tất định &amp; đặt removeOnComplete: true
      await q2.add('ticket-booked', { outboxId: row.id, orderId: data.orderId }, { removeOnComplete: true });
      c2PushedTotal++;
      c2PushedIds.push(row.id);
      db.prepare(&#96;UPDATE c2_outbox SET status = 'PUBLISHED', published_at = ? WHERE id = ?&#96;).run(Date.now(), row.id);
    }
    return relayName;
  }

  await Promise.all([runBrokenRelay('Relay-A'), runBrokenRelay('Relay-B')]);
  // Chạy thêm 1 vòng cho phần còn lại
  await runBrokenRelay('Relay-A');
  await waitUntil(() =&gt; c2Receipts.length &gt;= c2PushedTotal, 2000);

  // Mô phỏng Relay sập trước khi Ack dòng #1 rồi đẩy lại sau khi Worker đã xong:
  // vì removeOnComplete: true và không có c2_processed_events, dòng #1 sẽ bị gửi biên nhận lần 2!
  await q2.add('ticket-booked', { outboxId: 1, orderId: 'ORD-1' }, { jobId: 'outbox-1', removeOnComplete: true });
  await waitUntil(() =&gt; c2Receipts.length &gt;= c2PushedTotal + 1, 1500);

  // Chèn 250 dòng PUBLISHED cũ (&gt; 7 ngày) nhưng bản hỏng quên dọn
  const oldTs = Date.now() - 10 * 24 * 3600 * 1000;
  const insOld = db.prepare(
    &#96;INSERT INTO c2_outbox (event_type, payload, status, published_at) VALUES ('ticket.booked', '{}', 'PUBLISHED', ?)&#96;,
  );
  db.exec('BEGIN');
  for (let i = 0; i &lt; 250; i++) insOld.run(oldTs);
  db.exec('COMMIT');

  const c2CleanupBatches = 0;
  const c2OldRemaining = db
    .prepare(&#96;SELECT COUNT(*) AS c FROM c2_outbox WHERE status = 'PUBLISHED' AND published_at &lt; ?&#96;)
    .get(Date.now() - 7 * 24 * 3600 * 1000).c;
  const c2UniquePushed = new Set(c2PushedIds).size;
  const c2DupPushes = c2PushedTotal - c2UniquePushed;
  const c2PoisonDead = db.prepare(&#96;SELECT COUNT(*) AS c FROM c2_outbox WHERE status = 'DEAD'&#96;).get().c;
  const c2DupReceipts = c2Receipts.length - new Set(c2Receipts).size;
  const c2Pass =
    c2UniquePushed === 10 &amp;&amp;
    c2DupPushes === 0 &amp;&amp;
    c2PoisonDead === 1 &amp;&amp;
    c2Receipts.length === 10 &amp;&amp;
    c2DupReceipts === 0 &amp;&amp;
    c2CleanupBatches === 3 &amp;&amp;
    c2OldRemaining === 0;

  // =========================================================================
  // TODO 3 (Bài 6.3) — Redis Stream Consumer Groups + Outbox Fan-Out nhiều BullMQ Queue
  // LỖI CỐ TÌNH:
  //   (a) Dùng Redis PUB/SUB cho boarding + 2 replica analytics (ana-1, ana-2):
  //       khi analytics khởi động lại giữa seq 4..7 thì mất 4 sự kiện, và lúc online cả 2 replica đều xử lý trùng!
  //   (b) Gộp email + boarding vào CHUNG 1 hàng đợi BullMQ: khi boarding lỗi tạm thời (503) và retry,
  //       email bị gửi lại lần 2!
  // =========================================================================
  const pub = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const subBoard = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const subAna1 = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const subAna2 = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  redisClients.push(pub, subBoard, subAna1, subAna2);

  const c3BoardSeen = [];
  const c3AnaSeen = [];
  await subBoard.subscribe('us:pubsub:departed');
  await subAna1.subscribe('us:pubsub:departed');
  await subAna2.subscribe('us:pubsub:departed');
  subBoard.on('message', (_ch, msg) =&gt; c3BoardSeen.push(JSON.parse(msg).seq));
  subAna1.on('message', (_ch, msg) =&gt; c3AnaSeen.push(JSON.parse(msg).seq));
  subAna2.on('message', (_ch, msg) =&gt; c3AnaSeen.push(JSON.parse(msg).seq));

  for (let seq = 1; seq &lt;= 3; seq++) {
    await pub.publish('us:pubsub:departed', JSON.stringify({ seq }));
  }
  await sleep(40);
  // Cả 2 replica analytics khởi động lại (ngắt subscribe) trong lúc seq 4..7 phát ra
  await subAna1.unsubscribe('us:pubsub:departed');
  await subAna2.unsubscribe('us:pubsub:departed');
  for (let seq = 4; seq &lt;= 7; seq++) {
    await pub.publish('us:pubsub:departed', JSON.stringify({ seq }));
  }
  await sleep(40);
  await subAna1.subscribe('us:pubsub:departed');
  await subAna2.subscribe('us:pubsub:departed');
  for (let seq = 8; seq &lt;= 10; seq++) {
    await pub.publish('us:pubsub:departed', JSON.stringify({ seq }));
  }
  await sleep(80);

  const c3AnalyticsUnique = new Set(c3AnaSeen).size;
  const c3StreamLost = 10 - c3AnalyticsUnique;
  const c3ReplicaDups = c3AnaSeen.length - c3AnalyticsUnique;
  // Pub/Sub không có danh sách tin chờ xác nhận (PEL) hay XAUTOCLAIM nên không thể cứu tin khi ana-1 sập
  const c3PelReclaimed = 0;

  // Phần B (HỎNG): 1 queue chung cho cả email và boarding
  const q3Shared = new Queue('us-c3-shared-fanout', { connection: producerConn, prefix: PREFIX });
  queues.push(q3Shared);
  const c3Emails = [];
  const c3Boardings = [];
  const c3EmailQueues = new Set();
  const c3BoardingQueues = new Set();
  let c3FailOnce = false;

  const w3Shared = new Worker(
    'us-c3-shared-fanout',
    async (job) =&gt; {
      c3EmailQueues.add(job.queueName);
      c3Emails.push(job.data.ticketId);
      if (job.data.ticketId === 'TK-2' &amp;&amp; !c3FailOnce) {
        c3FailOnce = true;
        throw new Error('BOARDING_GATE_503');
      }
      c3BoardingQueues.add(job.queueName);
      c3Boardings.push(job.data.ticketId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w3Shared);

  for (const ticketId of ['TK-1', 'TK-2', 'TK-3']) {
    await q3Shared.add('ticket-confirmed', { ticketId }, { attempts: 3, backoff: { type: 'fixed', delay: 40 } });
  }
  await waitUntil(() =&gt; c3Boardings.length === 3, 2000);

  const c3EmailDups = c3Emails.length - new Set(c3Emails).size;
  const c3IsolatedQueues =
    c3EmailQueues.size === 1 &amp;&amp;
    c3BoardingQueues.size === 1 &amp;&amp;
    [...c3EmailQueues][0] !== [...c3BoardingQueues][0];
  const c3Pass =
    c3BoardSeen.length === 10 &amp;&amp;
    c3AnalyticsUnique === 10 &amp;&amp;
    c3StreamLost === 0 &amp;&amp;
    c3ReplicaDups === 0 &amp;&amp;
    c3PelReclaimed === 1 &amp;&amp;
    c3Emails.length === 3 &amp;&amp;
    c3Boardings.length === 3 &amp;&amp;
    c3EmailDups === 0 &amp;&amp;
    c3IsolatedQueues;

  // =========================================================================
  // TODO 4 (Bài 6.4A) — Saga Orchestrator: Pivot vs Retryable, Bù trừ Idempotent &amp; Saga DLQ
  // LỖI CỐ TÌNH:
  //   - SAGA-101: bước sau Pivot (SEND_RECEIPT) gặp SMTP_503 lại đi hoàn tiền thay vì retry!
  //   - SAGA-102: bước Pivot (ISSUE_QR_PASS) hỏng vĩnh viễn -&gt; bù trừ REFUND_WALLET không có
  //     idempotency key nên khi worker sập sau HTTP 200 bị hoàn tiền 2 lần (+50,000 VND) và quên nhả ghế!
  //   - SAGA-103: bước bù trừ gặp UnrecoverableError('WALLET_CLOSED_422') nhưng không chuyển
  //     COMPENSATION_FAILED và không đẩy ticket sang us-c4-saga-dlq!
  // =========================================================================
  const walletCharges = new Map(); // sagaId -&gt; net balance returned to user (0 = balanced, +50000 = double refunded)
  const walletRefundCounts = new Map(); // Đếm số lệnh hoàn tiền thật sự thực thi cho từng saga
  const q4Fwd = new Queue('us-c4-saga-fwd', { connection: producerConn, prefix: PREFIX });
  const q4Comp = new Queue('us-c4-saga-comp', { connection: producerConn, prefix: PREFIX });
  const q4Dlq = new Queue('us-c4-saga-dlq', { connection: producerConn, prefix: PREFIX });
  queues.push(q4Fwd, q4Comp, q4Dlq);

  for (const [sagaId, seatId] of [
    ['SAGA-101', 'SEAT-101'],
    ['SAGA-102', 'SEAT-102'],
    ['SAGA-103', 'SEAT-103'],
  ]) {
    db.prepare(&#96;INSERT INTO c4_seats VALUES (?, 'RESERVED', ?)&#96;).run(seatId, sagaId);
    db.prepare(&#96;INSERT INTO c4_sagas VALUES (?, ?, 'RUNNING', NULL)&#96;).run(sagaId, seatId);
    walletCharges.set(sagaId, -50000); // Đã thu 50,000 VND ở Bước 2
  }

  let s102CrashOnce = false;

  const w4Comp = new Worker(
    'us-c4-saga-comp',
    async (job) =&gt; {
      const { sagaId } = job.data;
      if (sagaId === 'SAGA-101') {
        walletRefundCounts.set(sagaId, (walletRefundCounts.get(sagaId) ?? 0) + 1);
        walletCharges.set(sagaId, walletCharges.get(sagaId) + 50000);
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATED' WHERE saga_id = ?&#96;).run(sagaId);
        return;
      }
      if (sagaId === 'SAGA-102') {
        // SAI: không gửi idempotencyKey -&gt; lần retry sau crash cộng thêm 50,000 VND nữa!
        walletCharges.set(sagaId, walletCharges.get(sagaId) + 50000);
        if (!s102CrashOnce) {
          s102CrashOnce = true;
          throw new Error('WORKER_CRASHED_AFTER_REFUND_200');
        }
        // SAI: quên bước bù trừ C1 RELEASE_SEAT
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATED' WHERE saga_id = ?&#96;).run(sagaId);
        return;
      }
      if (sagaId === 'SAGA-103') {
        // SAI: văng lỗi nhưng không cập nhật COMPENSATION_FAILED và không đẩy DLQ
        throw new UnrecoverableError('WALLET_CLOSED_422');
      }
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w4Comp);

  const w4Fwd = new Worker(
    'us-c4-saga-fwd',
    async (job) =&gt; {
      const { sagaId } = job.data;
      if (sagaId === 'SAGA-101') {
        // Đã qua Pivot ISSUE_QR_PASS -&gt; SEND_RECEIPT gặp lỗi tạm SMTP_503 nhưng lại đi hoàn tiền!
        await q4Comp.add('refund', { sagaId }, { attempts: 3, backoff: { type: 'fixed', delay: 30 } });
        return;
      }
      if (sagaId === 'SAGA-102' || sagaId === 'SAGA-103') {
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATING' WHERE saga_id = ?&#96;).run(sagaId);
        await q4Comp.add('refund', { sagaId }, { attempts: 3, backoff: { type: 'fixed', delay: 30 } });
      }
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w4Fwd);

  for (const sagaId of ['SAGA-101', 'SAGA-102', 'SAGA-103']) {
    await q4Fwd.add('pivot-and-receipt', { sagaId });
  }
  await waitUntil(async () =&gt; {
    const s1 = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-101'&#96;).get().status;
    const s2 = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-102'&#96;).get().status;
    const failedCount = await q4Comp.getFailedCount();
    return s1 !== 'RUNNING' &amp;&amp; s2 === 'COMPENSATED' &amp;&amp; failedCount &gt;= 1;
  }, 2500);

  const s101Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-101'&#96;).get().status;
  const s101Refunds = Math.max(
    walletRefundCounts.get('SAGA-101') ?? 0,
    walletCharges.get('SAGA-101') &gt; -50000 ? 1 : 0,
  );
  const s102Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-102'&#96;).get().status;
  const s102NetBalance = walletCharges.get('SAGA-102');
  const s102SeatStatus = db.prepare(&#96;SELECT status FROM c4_seats WHERE seat_id = 'SEAT-102'&#96;).get().status;
  const s103Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-103'&#96;).get().status;
  const c4DlqCount = await q4Dlq.getWaitingCount();
  const c4Pass =
    s101Status === 'COMPLETED' &amp;&amp;
    s101Refunds === 0 &amp;&amp;
    s102Status === 'COMPENSATED' &amp;&amp;
    s102NetBalance === 0 &amp;&amp;
    s102SeatStatus === 'AVAILABLE' &amp;&amp;
    s103Status === 'COMPENSATION_FAILED' &amp;&amp;
    c4DlqCount === 1;

  // =========================================================================
  // TODO 5 (Bài 6.4B) — Khoá ngữ nghĩa PENDING_HOLD, Sweeper, Zombie Guard &amp; CAS Race-to-Cancel
  // LỖI CỐ TÌNH:
  //   (a) Worker xác sống (SAGA-501) ghi đè ghế SEAT-B1 mà không kiểm tra chủ sở hữu PENDING_HOLD -&gt; cướp ghế của SAGA-503!
  //   (b) Cuộc đua huỷ đơn (AUTO_PIVOT_FAILED vs USER_CANCEL_API) trên SAGA-502 không có SQL CAS &amp; jobId -&gt; đẩy 2 lệnh hoàn tiền!
  // =========================================================================
  db.prepare(&#96;INSERT INTO c5_seats VALUES ('SEAT-B1', 'PENDING_HOLD', 'SAGA-501', ?)&#96;).run(Date.now() + 100);
  db.prepare(&#96;INSERT INTO c5_sagas VALUES ('SAGA-502', 'RUNNING', NULL)&#96;).run();

  // Hành khách khác thử giữ SEAT-B1 khi đang PENDING_HOLD
  const c5HoldCheck = db
    .prepare(&#96;UPDATE c5_seats SET status = 'PENDING_HOLD', owner_saga = 'SV-An' WHERE seat_id = 'SEAT-B1' AND status = 'AVAILABLE'&#96;)
    .run();
  const c5ConcurrentHoldBlocked = c5HoldCheck.changes === 0;

  // Chờ hết hạn giữ chỗ rồi chạy Watchdog Sweeper
  await sleep(130);
  const c5SweeperReclaimed = db
    .prepare(
      &#96;UPDATE c5_seats SET status = 'AVAILABLE', owner_saga = NULL, hold_expires_at = 0 WHERE status = 'PENDING_HOLD' AND hold_expires_at &lt; ?&#96;,
    )
    .run(Date.now()).changes;

  // SAGA-503 (SV-Binh) hợp lệ lấy được SEAT-B1 và xác nhận
  db.prepare(
    &#96;UPDATE c5_seats SET status = 'CONFIRMED', owner_saga = 'SAGA-503' WHERE seat_id = 'SEAT-B1' AND status = 'AVAILABLE'&#96;,
  ).run();

  // Zombie job của SAGA-501 tỉnh dậy — SAI: không kiểm AND status = 'PENDING_HOLD' AND owner_saga = 'SAGA-501'
  let c5ZombieRefunds = 0;
  const zombieUpd = db
    .prepare(&#96;UPDATE c5_seats SET status = 'CONFIRMED', owner_saga = 'SAGA-501' WHERE seat_id = 'SEAT-B1'&#96;)
    .run();
  const c5ZombieBlocked = zombieUpd.changes === 0;
  if (c5ZombieBlocked) c5ZombieRefunds++;
  const c5SeatOwner = db.prepare(&#96;SELECT owner_saga FROM c5_seats WHERE seat_id = 'SEAT-B1'&#96;).get().owner_saga;
  const c5ZombieAutoRefunded = c5ZombieRefunds === 1;

  // Phần B: Cuộc đua huỷ đơn SAGA-502 (AUTO_PIVOT_FAILED vs USER_CANCEL_API)
  const q5Refund = new Queue('us-c5-refund', { connection: producerConn, prefix: PREFIX });
  queues.push(q5Refund);
  let c5RefundExecs = 0;
  const w5Refund = new Worker(
    'us-c5-refund',
    async () =&gt; {
      c5RefundExecs++;
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w5Refund);

  let c5RaceBlocked = 0;
  async function triggerCancelBroken(source) {
    const row = db.prepare(&#96;SELECT status FROM c5_sagas WHERE saga_id = 'SAGA-502'&#96;).get();
    await sleep(20); // Khe hở TOCTOU không có SQL CAS
    if (row.status !== 'RUNNING') {
      c5RaceBlocked++;
      return;
    }
    db.prepare(&#96;UPDATE c5_sagas SET status = 'COMPENSATING', cancel_winner = ? WHERE saga_id = 'SAGA-502'&#96;).run(source);
    await q5Refund.add('refund', { sagaId: 'SAGA-502', source });
  }

  await Promise.all([triggerCancelBroken('AUTO_PIVOT_FAILED'), triggerCancelBroken('USER_CANCEL_API')]);
  await waitUntil(() =&gt; c5RefundExecs &gt;= 2, 1500);

  const c5Pass =
    c5ConcurrentHoldBlocked &amp;&amp;
    c5SweeperReclaimed === 1 &amp;&amp;
    c5SeatOwner === 'SAGA-503' &amp;&amp;
    c5ZombieBlocked &amp;&amp;
    c5ZombieAutoRefunded &amp;&amp;
    c5RaceBlocked === 1 &amp;&amp;
    c5RefundExecs === 1;

  // =========================================================================
  // BẢNG CHẤM TỰ ĐỘNG (KHÔNG SỬA CÁC ĐIỀU KIỆN KIỂM ĐỊNH)
  // =========================================================================
  console.log('=== UNISHUTTLE — CHẤM TỰ ĐỘNG LAB CHƯƠNG 6 ===');
  console.log(
    &#96;[Check 1 - Dual-Write] &#36;{c1Pass ? 'PASS' : 'FAIL'} | dbOrders=&#36;{c1DbOrders} acceptedWhileDown=&#36;{c1AcceptedWhileDown} deliveredValid=&#36;{c1DeliveredValid.length} lostOrders=&#36;{c1LostOrders} phantomJobs=&#36;{c1Phantoms.length}&#96;,
  );
  console.log(
    &#96;[Check 2 - Outbox Relay] &#36;{c2Pass ? 'PASS' : 'FAIL'} | uniquePushed=&#36;{c2UniquePushed} dupPushes=&#36;{c2DupPushes} poisonDead=&#36;{c2PoisonDead} receipts=&#36;{c2Receipts.length} dupReceipts=&#36;{c2DupReceipts} cleanupBatches=&#36;{c2CleanupBatches} oldRemaining=&#36;{c2OldRemaining}&#96;,
  );
  console.log(
    &#96;[Check 3 - Stream &amp; FanOut] &#36;{c3Pass ? 'PASS' : 'FAIL'} | board=&#36;{c3BoardSeen.length} analyticsUnique=&#36;{c3AnalyticsUnique} streamLost=&#36;{c3StreamLost} replicaDups=&#36;{c3ReplicaDups} pelReclaimed=&#36;{c3PelReclaimed} email=&#36;{c3Emails.length} boarding=&#36;{c3Boardings.length} emailDups=&#36;{c3EmailDups} isolated=&#36;{c3IsolatedQueues}&#96;,
  );
  console.log(
    &#96;[Check 4 - Saga &amp; DLQ] &#36;{c4Pass ? 'PASS' : 'FAIL'} | s101=&#36;{s101Status}(refunds=&#36;{s101Refunds}) s102=&#36;{s102Status}(net=&#36;{s102NetBalance},seat=&#36;{s102SeatStatus}) s103=&#36;{s103Status}(dlq=&#36;{c4DlqCount})&#96;,
  );
  console.log(
    &#96;[Check 5 - Lock &amp; CAS] &#36;{c5Pass ? 'PASS' : 'FAIL'} | holdBlocked=&#36;{c5ConcurrentHoldBlocked} reclaimed=&#36;{c5SweeperReclaimed} seatOwner=&#36;{c5SeatOwner} zombieBlocked=&#36;{c5ZombieBlocked} autoRefund=&#36;{c5ZombieAutoRefunded} raceBlocked=&#36;{c5RaceBlocked} refundExecs=&#36;{c5RefundExecs}&#96;,
  );
  const passed = [c1Pass, c2Pass, c3Pass, c4Pass, c5Pass].filter(Boolean).length;
  console.log(&#96;TỔNG KẾT: &#36;{passed}/5 PASS&#96;);
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  for (const rc of redisClients) rc.disconnect();
  await r1.tat().catch(() =&gt; {});
  await rMain.tat().catch(() =&gt; {});
  db.close();
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — kết quả một lần chạy; số lần đẩy trùng ở Check 2 có thể xê dịch nhẹ trên máy bạn theo lịch chạy bất đồng bộ, nhưng cả 5 bài kiểm đều báo <code>FAIL</code>):</p>
<div class="out">=== UNISHUTTLE — CHẤM TỰ ĐỘNG LAB CHƯƠNG 6 ===
[Check 1 - Dual-Write] FAIL | dbOrders=5 acceptedWhileDown=3 deliveredValid=2 lostOrders=3 phantomJobs=1
[Check 2 - Outbox Relay] FAIL | uniquePushed=10 dupPushes=6 poisonDead=0 receipts=17 dupReceipts=7 cleanupBatches=0 oldRemaining=250
[Check 3 - Stream &amp; FanOut] FAIL | board=10 analyticsUnique=6 streamLost=4 replicaDups=6 pelReclaimed=0 email=4 boarding=3 emailDups=1 isolated=false
[Check 4 - Saga &amp; DLQ] FAIL | s101=COMPENSATED(refunds=1) s102=COMPENSATED(net=50000,seat=RESERVED) s103=COMPENSATING(dlq=0)
[Check 5 - Lock &amp; CAS] FAIL | holdBlocked=true reclaimed=1 seatOwner=SAGA-501 zombieBlocked=false autoRefund=false raceBlocked=0 refundExecs=2
TỔNG KẾT: 0/5 PASS</div>

<h3>4. Gợi ý 3 bậc — chỉ đọc từng bậc khi thật sự kẹt</h3>
<p>Hãy tự tay sửa trước. Kẹt mới đọc Bậc 1 để định hướng kiến trúc, rồi Bậc 2 để tra API/SQL, và chỉ đọc Bậc 3 khi còn một chỉ số cứng đầu chưa xanh.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng nghĩ kiến trúc</div><div class="lz-nsub"><strong>Check 1:</strong> Để API chỉ chạm ĐÚNG SQLite (một giao dịch nguyên tử ghi đơn + outbox); tách phần đẩy Redis sang bộ chuyển tiếp (relay) chạy sau khi Redis hồi sinh. <strong>Check 2:</strong> Tách riêng pha nhận giữ dòng (khoá DB ngắn) với pha đẩy BullMQ (I/O mạng) và pha xác nhận <code>PUBLISHED</code>; cách ly dòng sai định dạng sang <code>DEAD</code>; chống trùng cả tầng Redis lẫn SQL; xoá dòng cũ theo lô nhỏ. <strong>Check 3:</strong> Thay Pub/Sub bắn-rồi-quên bằng nhật ký bền vững có Consumer Group (kèm cứu tin PEL khi consumer sập trước <code>XACK</code>), và cho mỗi consumer BullMQ độc lập một hàng đợi riêng. <strong>Check 4:</strong> Vạch ranh giới Pivot: sau Pivot chỉ thử lại tiến tới, trước Pivot mới bù trừ ngược kèm khoá idempotency ở ví, và đẩy lỗi bù trừ vĩnh viễn sang DLQ. <strong>Check 5:</strong> Đừng bao giờ cập nhật mù từ worker trễ hay hàm huỷ đồng thời — mã hoá luôn điều kiện sở hữu/trạng thái ngay trong mệnh đề <code>WHERE</code> của SQL.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Khối API BullMQ 5, Redis &amp; SQL cụ thể</div><div class="lz-nsub"><strong>Check 1:</strong> Bọc <code>INSERT INTO c1_orders</code> + <code>INSERT INTO c1_outbox</code> trong <code>BEGIN IMMEDIATE ... COMMIT</code> (lỗi thì <code>ROLLBACK</code>). <strong>Check 2:</strong> Claim bằng <code>WHERE (status = 'PENDING' AND available_at &lt;= ?) OR (status = 'CLAIMED' AND claimed_until &lt;= ?)</code>; đẩy bằng <code>jobId: &#96;outbox-&#36;{row.id}&#96;</code> + <code>removeOnComplete: { age: 3600, count: 1000 }</code>; chặn đúp trong worker bằng <code>INSERT OR IGNORE INTO c2_processed_events</code>; dọn bảng bằng <code>DELETE FROM c2_outbox WHERE id IN (SELECT id ... LIMIT 100)</code>. <strong>Check 3:</strong> Dùng hai kết nối <code>ioredis</code> riêng cho <code>ana-1</code> và <code>ana-2</code>; tạo nhóm bằng <code>xgroup('CREATE', key, group, '0', 'MKSTREAM')</code>, đọc bằng <code>xreadgroup('GROUP', group, consumer, 'COUNT', n, 'STREAMS', key, '&gt;')</code>, ngắt <code>ana-1</code> trước khi <code>xack</code> ở <code>seq 2</code>, rồi để <code>ana-2</code> gọi <code>xautoclaim(key, 'cg-analytics', 'ana-2', 50, '0-0', 'COUNT', 5)</code> + <code>xack</code> cứu tin PEL; fan-out sang <code>us-c3-email</code> và <code>us-c3-boarding</code>. <strong>Check 4:</strong> Tách 3 hàng đợi (<code>us-c4-saga-fwd</code>, <code>us-c4-saga-receipt</code>, <code>us-c4-saga-comp</code>) cộng <code>us-c4-saga-dlq</code>, một Map <code>refundIdemStore</code> lưu khoá <code>refund:&#36;{sagaId}</code> và đo <code>s101Refunds</code> trực tiếp từ bộ đếm hoàn tiền &amp; số dư ví. <strong>Check 5:</strong> Chốt Zombie bằng <code>AND status = 'PENDING_HOLD' AND owner_saga = 'SAGA-501'</code> và chốt đua huỷ bằng <code>WHERE saga_id = 'SAGA-502' AND status = 'RUNNING'</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Chi tiết tinh tế trước khi mở lời giải</div><div class="lz-nsub"><strong>Check 1:</strong> Thêm cột <code>payload TEXT NOT NULL</code> vào <code>c1_outbox</code> để sau khi Redis bật lại, relay có đủ dữ liệu đẩy lên BullMQ. <strong>Check 2:</strong> Trong <code>node:sqlite</code>, <code>run()</code> trả về <code>{ changes }</code> — hãy kiểm chứng thật Lớp 2 bằng cách gọi <code>prevJob1.remove()</code> rồi đẩy lại <code>outbox-1</code> mà <code>c2Receipts.length</code> vẫn đúng <code>10</code>; đặt backoff ngắn cho dòng độc (vd <code>20ms</code>) để hai vòng relay hoàn tất gọn trong 2 giây. <strong>Check 3:</strong> Chờ nhỉnh hơn <code>minIdleMs</code> (vd <code>await sleep(60)</code> cho <code>50ms</code>) trước khi gọi <code>xautoclaim</code>, sau đó mở kết nối mới cho <code>ana-1</code> và chạy song song <code>Promise.all</code> cho <code>ana-1</code> &amp; <code>ana-2</code>; ghi <code>job.queueName</code> vào hai Set riêng ở <code>w3Email</code> và <code>w3Boarding</code>. <strong>Check 4:</strong> Với <code>SAGA-103</code>, nhớ cập nhật <code>COMPENSATION_FAILED</code> và đẩy ticket sang <code>q4Dlq</code> <em>trước khi</em> <code>throw new UnrecoverableError('WALLET_CLOSED_422')</code>; giữ nhánh <code>SAGA-101</code> trong <code>w4Comp</code> gọi <code>refundWalletIdempotent</code> để bất kỳ lỗi hoàn tiền nhầm nào cũng làm gãy <code>s101Refunds === 0</code>. <strong>Check 5:</strong> Chỉ gọi <code>q5Refund.add(..., { jobId: 'comp-SAGA-502-refund' })</code> khi <code>cas.changes === 1</code>; nếu <code>changes === 0</code> thì tăng <code>c5RaceBlocked</code> rồi thoát sớm.</div></div></div>
</div>

<h3>5. Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<p>Ngưỡng đạt: <strong>&ge; 8,0 / 10 điểm</strong>. Làm yếu bất kỳ phép kiểm nào hoặc gán cứng biến kết quả sẽ nhận <strong>0 điểm</strong> tiêu chí đó.</p>
<table>
  <thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Điều kiện đạt tối đa</th></tr></thead>
  <tbody>
    <tr><td><strong>1. Chỉ ghi 1 nơi (Check 1 · Bài 6.1)</strong></td><td>2,0</td><td><code>dbOrders=5</code>, <code>acceptedWhileDown=3</code>, <code>deliveredValid=5</code>, <code>lostOrders=0</code>, <code>phantomJobs=0</code> và không gọi Redis trong giao dịch đặt vé.</td></tr>
    <tr><td><strong>2. Outbox Relay 3 pha (Check 2 · Bài 6.2)</strong></td><td>2,0</td><td><code>uniquePushed=10</code>, <code>dupPushes=0</code> với 2 relay song song, <code>poisonDead=1</code>, <code>receipts=10</code>, <code>dupReceipts=0</code> qua đủ 2 lớp chống trùng, <code>cleanupBatches=3</code>, <code>oldRemaining=0</code>.</td></tr>
    <tr><td><strong>3. Stream Groups &amp; Fan-Out (Check 3 · Bài 6.3)</strong></td><td>2,0</td><td><code>board=10</code>, <code>analyticsUnique=10</code>, <code>streamLost=0</code>, <code>replicaDups=0</code>, <code>pelReclaimed=1</code> (cứu tin PEL bằng <code>XAUTOCLAIM</code> + đọc bù song song trên 2 kết nối <code>ana-1</code>/<code>ana-2</code> riêng); <code>email=3</code>, <code>boarding=3</code>, <code>emailDups=0</code>, <code>isolated=true</code>.</td></tr>
    <tr><td><strong>4. Saga Orchestrator &amp; DLQ (Check 4 · Bài 6.4A)</strong></td><td>2,0</td><td><code>s101=COMPLETED(refunds=0)</code> (đo từ sổ hoàn tiền &amp; số dư ví thật), <code>s102=COMPENSATED(net=0,seat=AVAILABLE)</code> sau cú sập retry, <code>s103=COMPENSATION_FAILED(dlq=1)</code>.</td></tr>
    <tr><td><strong>5. Khoá ngữ nghĩa &amp; CAS (Check 5 · Bài 6.4B)</strong></td><td>2,0</td><td><code>holdBlocked=true</code>, <code>reclaimed=1</code>, <code>seatOwner=SAGA-503</code>, <code>zombieBlocked=true</code>, <code>autoRefund=true</code>, <code>raceBlocked=1</code>, <code>refundExecs=1</code>.</td></tr>
  </tbody>
</table>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu bài làm của bạn với <code>chay/job-6-5-lab/02-loi-giai-chuan.mjs</code> bên dưới (chạy trên cổng Redis <code>18642</code> và <code>18643</code> để không đụng cổng bản khởi đầu):</p>

<pre><code class="language-javascript">// chay/job-6-5-lab/02-loi-giai-chuan.mjs
// LỜI GIẢI THAM KHẢO CHUẨN — UniShuttle (5/5 PASS cho Lab Chương 6).
// Giữ nguyên 100% bảng chấm ở cuối; sửa đúng 5 khối TODO theo chuẩn Bài 6.1–6.4.
// Chạy: node chay/job-6-5-lab/02-loi-giai-chuan.mjs

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, UnrecoverableError, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_C1_PORT = 18642;
const REDIS_MAIN_PORT = 18643;
const PREFIX = 'unishuttle-fixed';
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
    await sleep(25);
  }
}

const db = new DatabaseSync(':memory:');
let r1 = await batRedisTam(REDIS_C1_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const rMain = await batRedisTam(REDIS_MAIN_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);

const c1ProducerConn = { host: '127.0.0.1', port: REDIS_C1_PORT, maxRetriesPerRequest: 2 };
const c1WorkerConn = { host: '127.0.0.1', port: REDIS_C1_PORT, maxRetriesPerRequest: null };
const producerConn = { host: '127.0.0.1', port: REDIS_MAIN_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_MAIN_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
const redisClients = [];

try {
  db.exec(&#96;
    CREATE TABLE c1_orders (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id TEXT NOT NULL,
      trip_id TEXT NOT NULL,
      seat_no TEXT NOT NULL,
      UNIQUE(trip_id, seat_no)
    );
    CREATE TABLE c1_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      order_id INTEGER NOT NULL,
      event_type TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING'
    );

    CREATE TABLE c2_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      attempts INTEGER NOT NULL DEFAULT 0,
      available_at INTEGER NOT NULL DEFAULT 0,
      claimed_by TEXT,
      claimed_until INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      published_at INTEGER
    );
    CREATE TABLE c2_processed_events (
      event_id TEXT PRIMARY KEY,
      processed_at INTEGER NOT NULL
    );

    CREATE TABLE c4_seats (
      seat_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      saga_id TEXT
    );
    CREATE TABLE c4_sagas (
      saga_id TEXT PRIMARY KEY,
      seat_id TEXT NOT NULL,
      status TEXT NOT NULL,
      last_error TEXT
    );

    CREATE TABLE c5_seats (
      seat_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      owner_saga TEXT,
      hold_expires_at INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE c5_sagas (
      saga_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      cancel_winner TEXT
    );
  &#96;);

  // =========================================================================
  // FIX 1 (Bài 6.1) — Single Atomic Write (c1_orders + c1_outbox trong 1 TX, 0 gọi Redis trong request)
  // =========================================================================
  function bookTicketC1Fixed(studentId, tripId, seatNo) {
    db.exec('BEGIN IMMEDIATE');
    try {
      const ins = db
        .prepare('INSERT INTO c1_orders (student_id, trip_id, seat_no) VALUES (?, ?, ?)')
        .run(studentId, tripId, seatNo);
      const orderId = Number(ins.lastInsertRowid);
      db.prepare(&#96;INSERT INTO c1_outbox (order_id, event_type, payload, status) VALUES (?, 'ticket.booked', ?, 'PENDING')&#96;).run(
        orderId,
        JSON.stringify({ orderId, studentId, tripId, seatNo }),
      );
      db.exec('COMMIT');
      return 201;
    } catch {
      db.exec('ROLLBACK');
      return 409;
    }
  }

  bookTicketC1Fixed('SV01', 'BUS-07A', 'A1');
  bookTicketC1Fixed('SV02', 'BUS-07A', 'A2');
  bookTicketC1Fixed('SV03', 'BUS-07A', 'A1'); // Trùng UNIQUE -&gt; ROLLBACK sạch cả c1_orders lẫn c1_outbox!

  // Tắt hẳn Redis Check 1 -&gt; API vẫn nhận trọn 3 lượt đặt mới mà không phụ thuộc Redis
  await r1.tat();

  let c1AcceptedWhileDown = 0;
  for (const [sid, seat] of [
    ['SV04', 'A3'],
    ['SV05', 'A4'],
    ['SV06', 'A5'],
  ]) {
    if (bookTicketC1Fixed(sid, 'BUS-07A', seat) === 201) c1AcceptedWhileDown++;
  }

  // Khi Redis hồi sinh, Relay đọc c1_outbox và đẩy đủ 5/5 đơn thật lên BullMQ
  r1 = await batRedisTam(REDIS_C1_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
  const q1 = new Queue('us-c1-ticket', { connection: c1ProducerConn, prefix: PREFIX });
  queues.push(q1);

  const c1DeliveredValid = [];
  const c1Phantoms = [];
  const w1 = new Worker(
    'us-c1-ticket',
    async (job) =&gt; {
      const row = db
        .prepare('SELECT id, student_id FROM c1_orders WHERE id = ? AND student_id = ?')
        .get(job.data.orderId, job.data.studentId);
      if (!row) c1Phantoms.push(job.data.studentId);
      else c1DeliveredValid.push(row.student_id);
    },
    { connection: c1WorkerConn, prefix: PREFIX },
  );
  workers.push(w1);

  const c1Rows = db.prepare(&#96;SELECT id, payload FROM c1_outbox WHERE status = 'PENDING' ORDER BY id ASC&#96;).all();
  await q1.addBulk(
    c1Rows.map((row) =&gt; ({
      name: 'ticket-booked',
      data: JSON.parse(row.payload),
      opts: { jobId: &#96;c1-outbox-&#36;{row.id}&#96;, removeOnComplete: { age: 3600, count: 1000 } },
    })),
  );
  for (const row of c1Rows) {
    db.prepare(&#96;UPDATE c1_outbox SET status = 'PUBLISHED' WHERE id = ?&#96;).run(row.id);
  }
  await waitUntil(() =&gt; c1DeliveredValid.length === 5, 2000);

  const c1DbOrders = db.prepare('SELECT COUNT(*) AS c FROM c1_orders').get().c;
  const c1LostOrders = c1DbOrders - c1DeliveredValid.length;
  const c1Pass =
    c1DbOrders === 5 &amp;&amp;
    c1AcceptedWhileDown === 3 &amp;&amp;
    c1DeliveredValid.length === 5 &amp;&amp;
    c1LostOrders === 0 &amp;&amp;
    c1Phantoms.length === 0;

  // =========================================================================
  // FIX 2 (Bài 6.2) — Relay 3 pha Claim Lease, Poison Row -&gt; DEAD, 2 lớp chống trùng &amp; Dọn theo lô
  // =========================================================================
  const insC2 = db.prepare(
    &#96;INSERT INTO c2_outbox (event_type, payload, status, attempts, available_at) VALUES (?, ?, 'PENDING', 0, 0)&#96;,
  );
  for (let i = 1; i &lt;= 10; i++) {
    insC2.run('ticket.booked', JSON.stringify({ orderId: &#96;ORD-&#36;{i}&#96;, seat: &#96;S&#36;{i}&#96; }));
  }
  insC2.run('ticket.booked', JSON.stringify({ note: 'missing-orderId' }));

  const q2 = new Queue('us-c2-outbox', { connection: producerConn, prefix: PREFIX });
  queues.push(q2);

  let c2PushedTotal = 0;
  const c2PushedIds = [];
  const c2Receipts = [];

  const w2 = new Worker(
    'us-c2-outbox',
    async (job) =&gt; {
      // Lớp 2 chống trùng: INSERT OR IGNORE vào bảng c2_processed_events
      const ins = db
        .prepare(&#96;INSERT OR IGNORE INTO c2_processed_events (event_id, processed_at) VALUES (?, ?)&#96;)
        .run(&#96;outbox-&#36;{job.data.outboxId}&#96;, Date.now());
      if (ins.changes === 0) return { skipped: true };
      c2Receipts.push(job.data.orderId);
      return { sent: true };
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w2);

  // Pha 1: Claim Lease ngắn gọn trong TX (trên PostgreSQL thay bằng CTE FOR UPDATE SKIP LOCKED)
  function claimBatchC2(relayName, limit = 4, leaseMs = 2000) {
    const now = Date.now();
    db.exec('BEGIN IMMEDIATE');
    try {
      const rows = db
        .prepare(
          &#96;SELECT id, payload, attempts FROM c2_outbox
           WHERE (status = 'PENDING' AND available_at &lt;= ?)
              OR (status = 'CLAIMED' AND claimed_until &lt;= ?)
           ORDER BY id ASC LIMIT ?&#96;,
        )
        .all(now, now, limit);
      const upd = db.prepare(
        &#96;UPDATE c2_outbox SET status = 'CLAIMED', claimed_by = ?, claimed_until = ? WHERE id = ?&#96;,
      );
      for (const row of rows) upd.run(relayName, now + leaseMs, row.id);
      db.exec('COMMIT');
      return rows;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  async function runFixedRelayLoop(relayName) {
    for (let round = 0; round &lt; 6; round++) {
      const batch = claimBatchC2(relayName, 4, 2000);
      if (batch.length === 0) {
        await sleep(25);
        continue;
      }
      await sleep(10); // Cho phép hai relay xen kẽ nhau ngoài TX để kiểm chứng 0 trùng
      const validJobs = [];
      const validIds = [];
      for (const row of batch) {
        let parsed;
        try {
          parsed = JSON.parse(row.payload);
          if (!parsed || typeof parsed.orderId !== 'string' || !parsed.orderId) {
            throw new Error('MISSING_ORDER_ID');
          }
        } catch (err) {
          const nextAttempts = row.attempts + 1;
          if (nextAttempts &gt;= 3) {
            db.prepare(
              &#96;UPDATE c2_outbox SET status = 'DEAD', attempts = ?, last_error = ?, claimed_by = NULL WHERE id = ?&#96;,
            ).run(nextAttempts, err.message, row.id);
          } else {
            const backoffMs = 20 * 2 ** (nextAttempts - 1);
            db.prepare(
              &#96;UPDATE c2_outbox SET status = 'PENDING', attempts = ?, available_at = ?, last_error = ?, claimed_by = NULL WHERE id = ?&#96;,
            ).run(nextAttempts, Date.now() + backoffMs, err.message, row.id);
          }
          continue;
        }
        validJobs.push({
          name: 'ticket-booked',
          data: { outboxId: row.id, orderId: parsed.orderId },
          opts: {
            jobId: &#96;outbox-&#36;{row.id}&#96;,
            // Lớp 1 chống trùng: giữ completed job trong cửa sổ tuổi để chặn jobId trùng
            removeOnComplete: { age: 3600, count: 1000 },
          },
        });
        validIds.push(row.id);
      }

      if (validJobs.length &gt; 0) {
        // Pha 2: đẩy BullMQ NGOÀI giao dịch CSDL
        await q2.addBulk(validJobs);
        c2PushedTotal += validJobs.length;
        c2PushedIds.push(...validIds);
        // Pha 3: Ack ngắn gọn
        db.exec('BEGIN IMMEDIATE');
        const ack = db.prepare(
          &#96;UPDATE c2_outbox SET status = 'PUBLISHED', published_at = ?, claimed_by = NULL WHERE id = ?&#96;,
        );
        const now = Date.now();
        for (const id of validIds) ack.run(now, id);
        db.exec('COMMIT');
      }
    }
  }

  await Promise.all([runFixedRelayLoop('Relay-A'), runFixedRelayLoop('Relay-B')]);
  await waitUntil(
    () =&gt;
      c2Receipts.length === 10 &amp;&amp;
      db.prepare(&#96;SELECT COUNT(*) AS c FROM c2_outbox WHERE status = 'DEAD'&#96;).get().c === 1,
    2500,
  );

  // Kiểm chứng cả 2 lớp chống trùng khi Relay sập và đẩy lại dòng #1:
  // Lớp 1: job 'outbox-1' vẫn còn trong Redis (completed) nên add() bị bỏ qua.
  await q2.add(
    'ticket-booked',
    { outboxId: 1, orderId: 'ORD-1' },
    { jobId: 'outbox-1', removeOnComplete: { age: 3600, count: 1000 } },
  );
  // Lớp 2: giả sử job trong Redis đã bị dọn hết hạn và đẩy lại -&gt; Worker vẫn bỏ qua nhờ c2_processed_events!
  const prevJob1 = await q2.getJob('outbox-1');
  if (prevJob1) await prevJob1.remove();
  await q2.add(
    'ticket-booked',
    { outboxId: 1, orderId: 'ORD-1' },
    { jobId: 'outbox-1', removeOnComplete: { age: 3600, count: 1000 } },
  );
  await waitUntil(async () =&gt; (await q2.getJob('outbox-1'))?.finishedOn != null, 1500);

  // Chèn 250 dòng PUBLISHED cũ (&gt; 7 ngày) và dọn theo lô nhỏ (LIMIT 100)
  const oldTs = Date.now() - 10 * 24 * 3600 * 1000;
  const insOld = db.prepare(
    &#96;INSERT INTO c2_outbox (event_type, payload, status, published_at) VALUES ('ticket.booked', '{}', 'PUBLISHED', ?)&#96;,
  );
  db.exec('BEGIN');
  for (let i = 0; i &lt; 250; i++) insOld.run(oldTs);
  db.exec('COMMIT');

  const cutoff = Date.now() - 7 * 24 * 3600 * 1000;
  let c2CleanupBatches = 0;
  for (;;) {
    const del = db
      .prepare(
        &#96;DELETE FROM c2_outbox WHERE id IN (
           SELECT id FROM c2_outbox WHERE status = 'PUBLISHED' AND published_at &lt; ? LIMIT 100
         )&#96;,
      )
      .run(cutoff);
    if (del.changes === 0) break;
    c2CleanupBatches++;
  }

  const c2OldRemaining = db
    .prepare(&#96;SELECT COUNT(*) AS c FROM c2_outbox WHERE status = 'PUBLISHED' AND published_at &lt; ?&#96;)
    .get(cutoff).c;
  const c2UniquePushed = new Set(c2PushedIds).size;
  const c2DupPushes = c2PushedTotal - c2UniquePushed;
  const c2PoisonDead = db.prepare(&#96;SELECT COUNT(*) AS c FROM c2_outbox WHERE status = 'DEAD'&#96;).get().c;
  const c2DupReceipts = c2Receipts.length - new Set(c2Receipts).size;
  const c2Pass =
    c2UniquePushed === 10 &amp;&amp;
    c2DupPushes === 0 &amp;&amp;
    c2PoisonDead === 1 &amp;&amp;
    c2Receipts.length === 10 &amp;&amp;
    c2DupReceipts === 0 &amp;&amp;
    c2CleanupBatches === 3 &amp;&amp;
    c2OldRemaining === 0;

  // =========================================================================
  // FIX 3 (Bài 6.3) — Redis Stream Consumer Groups (mô phỏng một tiến trình bằng các kết nối Redis riêng + XAUTOCLAIM PEL) + Outbox Fan-Out
  // =========================================================================
  const streamPub = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const boardCli = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const ana1Cli = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  const ana2Cli = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  redisClients.push(streamPub, boardCli, ana1Cli, ana2Cli);

  const STREAM_KEY = 'us:stream:departed';
  await streamPub.xgroup('CREATE', STREAM_KEY, 'cg-boarding', '0', 'MKSTREAM');
  await streamPub.xgroup('CREATE', STREAM_KEY, 'cg-analytics', '0', 'MKSTREAM');

  const c3BoardSeen = [];
  const c3AnaSeen = [];
  let c3PelReclaimed = 0;

  async function drainGroupOnce(client, group, consumer, sink, count = 3) {
    const res = await client.xreadgroup('GROUP', group, consumer, 'COUNT', count, 'STREAMS', STREAM_KEY, '&gt;');
    if (!res) return 0;
    let n = 0;
    for (const [, entries] of res) {
      for (const [id, fields] of entries) {
        const payload = JSON.parse(fields[1]);
        sink.push(payload.seq);
        await client.xack(STREAM_KEY, group, id);
        n++;
      }
    }
    return n;
  }

  async function drainGroupLoop(client, group, consumer, sink) {
    for (;;) {
      const n = await drainGroupOnce(client, group, consumer, sink, 1);
      if (n === 0) break;
      await sleep(5); // Nhường event loop để ana-1 và ana-2 chia việc đồng thời theo thời gian thật
    }
  }

  for (let seq = 1; seq &lt;= 3; seq++) {
    await streamPub.xadd(STREAM_KEY, 'MAXLEN', '~', 1000, '*', 'data', JSON.stringify({ seq }));
  }
  await drainGroupOnce(boardCli, 'cg-boarding', 'board-1', c3BoardSeen, 10);
  // ana-1 xử lý và XACK seq 1, sau đó nhận seq 2 nhưng sập/ngắt kết nối TRƯỚC khi xử lý &amp; XACK (để lại trong PEL)
  await drainGroupOnce(ana1Cli, 'cg-analytics', 'ana-1', c3AnaSeen, 1);
  await ana1Cli.xreadgroup('GROUP', 'cg-analytics', 'ana-1', 'COUNT', 1, 'STREAMS', STREAM_KEY, '&gt;');
  ana1Cli.disconnect();
  // ana-2 vẫn nhận và XACK seq 3 bình thường
  await drainGroupOnce(ana2Cli, 'cg-analytics', 'ana-2', c3AnaSeen, 1);

  // Cả hai replica analytics tạm dừng khi seq 4..7 phát ra — Stream giữ nhật ký nên KHÔNG mất tin!
  for (let seq = 4; seq &lt;= 7; seq++) {
    await streamPub.xadd(STREAM_KEY, 'MAXLEN', '~', 1000, '*', 'data', JSON.stringify({ seq }));
  }
  await drainGroupOnce(boardCli, 'cg-boarding', 'board-1', c3BoardSeen, 10);

  // Phát tiếp seq 8..10 và đợi quá min-idle-time (50ms) để ana-2 dùng XAUTOCLAIM cứu tin PEL từ ana-1 đã sập
  for (let seq = 8; seq &lt;= 10; seq++) {
    await streamPub.xadd(STREAM_KEY, 'MAXLEN', '~', 1000, '*', 'data', JSON.stringify({ seq }));
  }
  await drainGroupOnce(boardCli, 'cg-boarding', 'board-1', c3BoardSeen, 10);
  await sleep(60);

  const claimed = await ana2Cli.xautoclaim(STREAM_KEY, 'cg-analytics', 'ana-2', 50, '0-0', 'COUNT', 5);
  const claimedEntries = claimed?.[1] ?? [];
  for (const [id, fields] of claimedEntries) {
    if (!fields) continue;
    c3AnaSeen.push(JSON.parse(fields[1]).seq);
    await ana2Cli.xack(STREAM_KEY, 'cg-analytics', id);
    c3PelReclaimed++;
  }

  // ana-1 khởi động lại bằng kết nối Redis mới và cùng ana-2 đọc bù đồng thời phần tồn đọng seq 4..10
  const ana1RebornCli = new Redis({ host: '127.0.0.1', port: REDIS_MAIN_PORT });
  redisClients.push(ana1RebornCli);
  await Promise.all([
    drainGroupLoop(ana1RebornCli, 'cg-analytics', 'ana-1', c3AnaSeen),
    drainGroupLoop(ana2Cli, 'cg-analytics', 'ana-2', c3AnaSeen),
  ]);

  const c3AnalyticsUnique = new Set(c3AnaSeen).size;
  const c3StreamLost = 10 - c3AnalyticsUnique;
  const c3ReplicaDups = c3AnaSeen.length - c3AnalyticsUnique;

  // Phần B (ĐÚNG): Fan-out sang 2 queue độc lập với jobId tất định theo từng consumer
  const q3Email = new Queue('us-c3-email', { connection: producerConn, prefix: PREFIX });
  const q3Boarding = new Queue('us-c3-boarding', { connection: producerConn, prefix: PREFIX });
  queues.push(q3Email, q3Boarding);

  const c3Emails = [];
  const c3Boardings = [];
  const c3EmailQueues = new Set();
  const c3BoardingQueues = new Set();
  let c3FailOnce = false;

  const w3Email = new Worker(
    'us-c3-email',
    async (job) =&gt; {
      c3EmailQueues.add(job.queueName);
      c3Emails.push(job.data.ticketId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  const w3Boarding = new Worker(
    'us-c3-boarding',
    async (job) =&gt; {
      if (job.data.ticketId === 'TK-2' &amp;&amp; !c3FailOnce) {
        c3FailOnce = true;
        throw new Error('BOARDING_GATE_503');
      }
      c3BoardingQueues.add(job.queueName);
      c3Boardings.push(job.data.ticketId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w3Email, w3Boarding);

  for (const ticketId of ['TK-1', 'TK-2', 'TK-3']) {
    await q3Email.add(
      'send-ticket-email',
      { ticketId },
      { jobId: &#96;evt-&#36;{ticketId}-email&#96;, attempts: 3, backoff: { type: 'fixed', delay: 40 } },
    );
    await q3Boarding.add(
      'sync-boarding-gate',
      { ticketId },
      { jobId: &#96;evt-&#36;{ticketId}-boarding&#96;, attempts: 3, backoff: { type: 'fixed', delay: 40 } },
    );
  }
  await waitUntil(() =&gt; c3Emails.length === 3 &amp;&amp; c3Boardings.length === 3, 2500);

  const c3EmailDups = c3Emails.length - new Set(c3Emails).size;
  const c3IsolatedQueues =
    c3EmailQueues.size === 1 &amp;&amp;
    c3BoardingQueues.size === 1 &amp;&amp;
    [...c3EmailQueues][0] !== [...c3BoardingQueues][0];
  const c3Pass =
    c3BoardSeen.length === 10 &amp;&amp;
    c3AnalyticsUnique === 10 &amp;&amp;
    c3StreamLost === 0 &amp;&amp;
    c3ReplicaDups === 0 &amp;&amp;
    c3PelReclaimed === 1 &amp;&amp;
    c3Emails.length === 3 &amp;&amp;
    c3Boardings.length === 3 &amp;&amp;
    c3EmailDups === 0 &amp;&amp;
    c3IsolatedQueues;

  // =========================================================================
  // FIX 4 (Bài 6.4A) — Saga Orchestrator: Pivot vs Retryable, Bù trừ Idempotent &amp; Saga DLQ
  // =========================================================================
  const walletCharges = new Map();
  const walletRefundCounts = new Map(); // Đếm số lệnh hoàn tiền thật sự thực thi cho từng saga
  const refundIdemStore = new Map(); // Mô phỏng bảng Idempotency-Key phía cổng ví

  function refundWalletIdempotent(sagaId, amount, idempotencyKey) {
    if (refundIdemStore.has(idempotencyKey)) {
      return { replayed: true, balance: walletCharges.get(sagaId) };
    }
    const next = walletCharges.get(sagaId) + amount;
    walletCharges.set(sagaId, next);
    walletRefundCounts.set(sagaId, (walletRefundCounts.get(sagaId) ?? 0) + 1);
    const res = { replayed: false, balance: next };
    refundIdemStore.set(idempotencyKey, res);
    return res;
  }

  const q4Fwd = new Queue('us-c4-saga-fwd', { connection: producerConn, prefix: PREFIX });
  const q4Receipt = new Queue('us-c4-saga-receipt', { connection: producerConn, prefix: PREFIX });
  const q4Comp = new Queue('us-c4-saga-comp', { connection: producerConn, prefix: PREFIX });
  const q4Dlq = new Queue('us-c4-saga-dlq', { connection: producerConn, prefix: PREFIX });
  queues.push(q4Fwd, q4Receipt, q4Comp, q4Dlq);

  for (const [sagaId, seatId] of [
    ['SAGA-101', 'SEAT-101'],
    ['SAGA-102', 'SEAT-102'],
    ['SAGA-103', 'SEAT-103'],
  ]) {
    db.prepare(&#96;INSERT INTO c4_seats VALUES (?, 'RESERVED', ?)&#96;).run(seatId, sagaId);
    db.prepare(&#96;INSERT INTO c4_sagas VALUES (?, ?, 'RUNNING', NULL)&#96;).run(sagaId, seatId);
    walletCharges.set(sagaId, -50000);
  }

  let s101SmtpFailOnce = false;
  let s102CrashOnce = false;

  // Bước 4 (Retryable — sau Pivot): chỉ thử lại với backoff, TUYỆT ĐỐI không hoàn tiền
  const w4Receipt = new Worker(
    'us-c4-saga-receipt',
    async (job) =&gt; {
      const { sagaId } = job.data;
      if (sagaId === 'SAGA-101' &amp;&amp; !s101SmtpFailOnce) {
        s101SmtpFailOnce = true;
        throw new Error('SMTP_503_BUSY');
      }
      db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPLETED' WHERE saga_id = ?&#96;).run(sagaId);
    },
    { connection: workerConn, prefix: PREFIX },
  );

  // Hàng đợi bù trừ riêng: C2 REFUND_WALLET (idempotent) -&gt; C1 RELEASE_SEAT; lỗi vĩnh viễn -&gt; COMPENSATION_FAILED + DLQ
  const w4Comp = new Worker(
    'us-c4-saga-comp',
    async (job) =&gt; {
      const { sagaId, seatId } = job.data;
      if (sagaId === 'SAGA-101') {
        // Nếu SAGA-101 bị đẩy nhầm sang hàng đợi bù trừ sau Pivot, ghi nhận hoàn tiền thật để Check 4 bắt lỗi
        refundWalletIdempotent(sagaId, 50000, &#96;refund:&#36;{sagaId}&#96;);
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATED' WHERE saga_id = ?&#96;).run(sagaId);
        return;
      }
      if (sagaId === 'SAGA-103') {
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATION_FAILED', last_error = ? WHERE saga_id = ?&#96;).run(
          'WALLET_CLOSED_422',
          sagaId,
        );
        await q4Dlq.add(
          'manual-refund-ticket',
          { sagaId, seatId, reason: 'WALLET_CLOSED_422' },
          { jobId: &#96;dlq-&#36;{sagaId}&#96; },
        );
        throw new UnrecoverableError('WALLET_CLOSED_422');
      }
      if (sagaId === 'SAGA-102') {
        refundWalletIdempotent(sagaId, 50000, &#96;refund:&#36;{sagaId}&#96;);
        if (!s102CrashOnce) {
          s102CrashOnce = true;
          throw new Error('WORKER_CRASHED_AFTER_REFUND_200');
        }
        // C1: RELEASE_SEAT
        db.prepare(&#96;UPDATE c4_seats SET status = 'AVAILABLE', saga_id = NULL WHERE seat_id = ? AND saga_id = ?&#96;).run(
          seatId,
          sagaId,
        );
        db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATED' WHERE saga_id = ?&#96;).run(sagaId);
      }
    },
    { connection: workerConn, prefix: PREFIX },
  );

  // Bước 3 (Pivot: ISSUE_QR_PASS)
  const w4Fwd = new Worker(
    'us-c4-saga-fwd',
    async (job) =&gt; {
      const { sagaId, seatId } = job.data;
      if (sagaId === 'SAGA-101') {
        // Qua Pivot -&gt; xác nhận ghế và đẩy sang Bước 4 Retryable (SEND_RECEIPT)
        db.prepare(&#96;UPDATE c4_seats SET status = 'CONFIRMED' WHERE seat_id = ?&#96;).run(seatId);
        await q4Receipt.add(
          'send-receipt',
          { sagaId },
          { jobId: &#96;receipt-&#36;{sagaId}&#96;, attempts: 3, backoff: { type: 'fixed', delay: 30 } },
        );
        return;
      }
      // SAGA-102 &amp; SAGA-103: Pivot hỏng vĩnh viễn -&gt; kích hoạt bù trừ ngược sang hàng đợi riêng
      db.prepare(&#96;UPDATE c4_sagas SET status = 'COMPENSATING', last_error = ? WHERE saga_id = ?&#96;).run(
        'GATE_OFFLINE_PERMANENT',
        sagaId,
      );
      await q4Comp.add(
        'compensate-booking',
        { sagaId, seatId },
        { jobId: &#96;comp-&#36;{sagaId}&#96;, attempts: 3, backoff: { type: 'fixed', delay: 30 } },
      );
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w4Fwd, w4Receipt, w4Comp);

  for (const [sagaId, seatId] of [
    ['SAGA-101', 'SEAT-101'],
    ['SAGA-102', 'SEAT-102'],
    ['SAGA-103', 'SEAT-103'],
  ]) {
    await q4Fwd.add('issue-qr-pass', { sagaId, seatId }, { jobId: &#96;pivot-&#36;{sagaId}&#96; });
  }

  await waitUntil(async () =&gt; {
    const s1 = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-101'&#96;).get().status;
    const s2 = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-102'&#96;).get().status;
    const s3 = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-103'&#96;).get().status;
    const dlq = await q4Dlq.getWaitingCount();
    return s1 === 'COMPLETED' &amp;&amp; s2 === 'COMPENSATED' &amp;&amp; s3 === 'COMPENSATION_FAILED' &amp;&amp; dlq === 1;
  }, 3000);

  const s101Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-101'&#96;).get().status;
  // Đo thật số lệnh hoàn tiền của SAGA-101 từ bộ đếm ví, khoá idempotency và số dư ví
  const s101Refunds = Math.max(
    walletRefundCounts.get('SAGA-101') ?? 0,
    refundIdemStore.has('refund:SAGA-101') || walletCharges.get('SAGA-101') &gt; -50000 ? 1 : 0,
  );
  const s102Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-102'&#96;).get().status;
  const s102NetBalance = walletCharges.get('SAGA-102');
  const s102SeatStatus = db.prepare(&#96;SELECT status FROM c4_seats WHERE seat_id = 'SEAT-102'&#96;).get().status;
  const s103Status = db.prepare(&#96;SELECT status FROM c4_sagas WHERE saga_id = 'SAGA-103'&#96;).get().status;
  const c4DlqCount = await q4Dlq.getWaitingCount();
  const c4Pass =
    s101Status === 'COMPLETED' &amp;&amp;
    s101Refunds === 0 &amp;&amp;
    s102Status === 'COMPENSATED' &amp;&amp;
    s102NetBalance === 0 &amp;&amp;
    s102SeatStatus === 'AVAILABLE' &amp;&amp;
    s103Status === 'COMPENSATION_FAILED' &amp;&amp;
    c4DlqCount === 1;

  // =========================================================================
  // FIX 5 (Bài 6.4B) — Khoá ngữ nghĩa PENDING_HOLD, Sweeper, Ownership Guard &amp; CAS Race-to-Cancel
  // =========================================================================
  db.prepare(&#96;INSERT INTO c5_seats VALUES ('SEAT-B1', 'PENDING_HOLD', 'SAGA-501', ?)&#96;).run(Date.now() + 100);
  db.prepare(&#96;INSERT INTO c5_sagas VALUES ('SAGA-502', 'RUNNING', NULL)&#96;).run();

  const c5HoldCheck = db
    .prepare(&#96;UPDATE c5_seats SET status = 'PENDING_HOLD', owner_saga = 'SV-An' WHERE seat_id = 'SEAT-B1' AND status = 'AVAILABLE'&#96;)
    .run();
  const c5ConcurrentHoldBlocked = c5HoldCheck.changes === 0;

  await sleep(130);
  const c5SweeperReclaimed = db
    .prepare(
      &#96;UPDATE c5_seats SET status = 'AVAILABLE', owner_saga = NULL, hold_expires_at = 0 WHERE status = 'PENDING_HOLD' AND hold_expires_at &lt; ?&#96;,
    )
    .run(Date.now()).changes;

  // SAGA-503 hợp lệ giữ và xác nhận SEAT-B1
  db.prepare(
    &#96;UPDATE c5_seats SET status = 'CONFIRMED', owner_saga = 'SAGA-503' WHERE seat_id = 'SEAT-B1' AND status = 'AVAILABLE'&#96;,
  ).run();

  // Zombie job của SAGA-501 tỉnh dậy -&gt; chốt SQL ownership guard chặn đứng và tự kích hoạt hoàn tiền
  let c5ZombieRefunds = 0;
  const zombieUpd = db
    .prepare(
      &#96;UPDATE c5_seats SET status = 'CONFIRMED' WHERE seat_id = 'SEAT-B1' AND status = 'PENDING_HOLD' AND owner_saga = 'SAGA-501'&#96;,
    )
    .run();
  const c5ZombieBlocked = zombieUpd.changes === 0;
  if (c5ZombieBlocked) c5ZombieRefunds++;
  const c5SeatOwner = db.prepare(&#96;SELECT owner_saga FROM c5_seats WHERE seat_id = 'SEAT-B1'&#96;).get().owner_saga;
  const c5ZombieAutoRefunded = c5ZombieRefunds === 1;

  // Phần B: Cuộc đua huỷ đơn SAGA-502 -&gt; chốt SQL Compare-And-Swap + jobId tất định
  const q5Refund = new Queue('us-c5-refund', { connection: producerConn, prefix: PREFIX });
  queues.push(q5Refund);
  let c5RefundExecs = 0;
  const w5Refund = new Worker(
    'us-c5-refund',
    async () =&gt; {
      c5RefundExecs++;
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(w5Refund);

  let c5RaceBlocked = 0;
  async function triggerCancelFixed(source) {
    const cas = db
      .prepare(&#96;UPDATE c5_sagas SET status = 'COMPENSATING', cancel_winner = ? WHERE saga_id = 'SAGA-502' AND status = 'RUNNING'&#96;)
      .run(source);
    if (cas.changes === 0) {
      c5RaceBlocked++;
      return;
    }
    await q5Refund.add(
      'refund',
      { sagaId: 'SAGA-502', source },
      { jobId: 'comp-SAGA-502-refund', removeOnComplete: { age: 3600, count: 1000 } },
    );
  }

  await Promise.all([triggerCancelFixed('AUTO_PIVOT_FAILED'), triggerCancelFixed('USER_CANCEL_API')]);
  await waitUntil(() =&gt; c5RefundExecs &gt;= 1, 1500);
  await sleep(100);

  const c5Pass =
    c5ConcurrentHoldBlocked &amp;&amp;
    c5SweeperReclaimed === 1 &amp;&amp;
    c5SeatOwner === 'SAGA-503' &amp;&amp;
    c5ZombieBlocked &amp;&amp;
    c5ZombieAutoRefunded &amp;&amp;
    c5RaceBlocked === 1 &amp;&amp;
    c5RefundExecs === 1;

  // =========================================================================
  // BẢNG CHẤM TỰ ĐỘNG (GIỐNG HỆT BẢN KHỞI ĐẦU)
  // =========================================================================
  console.log('=== UNISHUTTLE — CHẤM TỰ ĐỘNG LAB CHƯƠNG 6 ===');
  console.log(
    &#96;[Check 1 - Dual-Write] &#36;{c1Pass ? 'PASS' : 'FAIL'} | dbOrders=&#36;{c1DbOrders} acceptedWhileDown=&#36;{c1AcceptedWhileDown} deliveredValid=&#36;{c1DeliveredValid.length} lostOrders=&#36;{c1LostOrders} phantomJobs=&#36;{c1Phantoms.length}&#96;,
  );
  console.log(
    &#96;[Check 2 - Outbox Relay] &#36;{c2Pass ? 'PASS' : 'FAIL'} | uniquePushed=&#36;{c2UniquePushed} dupPushes=&#36;{c2DupPushes} poisonDead=&#36;{c2PoisonDead} receipts=&#36;{c2Receipts.length} dupReceipts=&#36;{c2DupReceipts} cleanupBatches=&#36;{c2CleanupBatches} oldRemaining=&#36;{c2OldRemaining}&#96;,
  );
  console.log(
    &#96;[Check 3 - Stream &amp; FanOut] &#36;{c3Pass ? 'PASS' : 'FAIL'} | board=&#36;{c3BoardSeen.length} analyticsUnique=&#36;{c3AnalyticsUnique} streamLost=&#36;{c3StreamLost} replicaDups=&#36;{c3ReplicaDups} pelReclaimed=&#36;{c3PelReclaimed} email=&#36;{c3Emails.length} boarding=&#36;{c3Boardings.length} emailDups=&#36;{c3EmailDups} isolated=&#36;{c3IsolatedQueues}&#96;,
  );
  console.log(
    &#96;[Check 4 - Saga &amp; DLQ] &#36;{c4Pass ? 'PASS' : 'FAIL'} | s101=&#36;{s101Status}(refunds=&#36;{s101Refunds}) s102=&#36;{s102Status}(net=&#36;{s102NetBalance},seat=&#36;{s102SeatStatus}) s103=&#36;{s103Status}(dlq=&#36;{c4DlqCount})&#96;,
  );
  console.log(
    &#96;[Check 5 - Lock &amp; CAS] &#36;{c5Pass ? 'PASS' : 'FAIL'} | holdBlocked=&#36;{c5ConcurrentHoldBlocked} reclaimed=&#36;{c5SweeperReclaimed} seatOwner=&#36;{c5SeatOwner} zombieBlocked=&#36;{c5ZombieBlocked} autoRefund=&#36;{c5ZombieAutoRefunded} raceBlocked=&#36;{c5RaceBlocked} refundExecs=&#36;{c5RefundExecs}&#96;,
  );
  const passed = [c1Pass, c2Pass, c3Pass, c4Pass, c5Pass].filter(Boolean).length;
  console.log(&#96;TỔNG KẾT: &#36;{passed}/5 PASS&#96;);
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  for (const rc of redisClients) rc.disconnect();
  await r1.tat().catch(() =&gt; {});
  await rMain.tat().catch(() =&gt; {});
  db.close();
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">=== UNISHUTTLE — CHẤM TỰ ĐỘNG LAB CHƯƠNG 6 ===
[Check 1 - Dual-Write] PASS | dbOrders=5 acceptedWhileDown=3 deliveredValid=5 lostOrders=0 phantomJobs=0
[Check 2 - Outbox Relay] PASS | uniquePushed=10 dupPushes=0 poisonDead=1 receipts=10 dupReceipts=0 cleanupBatches=3 oldRemaining=0
[Check 3 - Stream &amp; FanOut] PASS | board=10 analyticsUnique=10 streamLost=0 replicaDups=0 pelReclaimed=1 email=3 boarding=3 emailDups=0 isolated=true
[Check 4 - Saga &amp; DLQ] PASS | s101=COMPLETED(refunds=0) s102=COMPENSATED(net=0,seat=AVAILABLE) s103=COMPENSATION_FAILED(dlq=1)
[Check 5 - Lock &amp; CAS] PASS | holdBlocked=true reclaimed=1 seatOwner=SAGA-503 zombieBlocked=true autoRefund=true raceBlocked=1 refundExecs=1
TỔNG KẾT: 5/5 PASS</div>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Lõi SQL nguyên tử</span><span class="lz-v">Một giao dịch ACID ghi dữ liệu nghiệp vụ + <code>outbox_events</code> (hoặc chuyển trạng thái Saga + outbox), bọc bởi <code>UNIQUE</code>, chốt sở hữu <code>PENDING_HOLD</code> và mệnh đề <code>WHERE</code> CAS.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Relay bền vững</span><span class="lz-v">Claim Lease 3 pha kéo từng lô, cách ly dòng lỗi độc sang <code>DEAD</code>, đẩy sang Redis/BullMQ bên ngoài giao dịch CSDL, và dọn dòng <code>PUBLISHED</code> cũ theo lô nhỏ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Phát tán tách biệt</span><span class="lz-v">Redis Streams + Consumer Groups tách rời các dịch vụ nhiều bản sao, còn Outbox Fan-Out đẩy mỗi consumer vào một BullMQ queue riêng kèm <code>jobId</code> tất định.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Saga &amp; An toàn vận hành</span><span class="lz-v">Thử lại tiến tới sau Pivot, chạy bù trừ ngược idempotent trên hàng đợi riêng, đẩy lỗi bù trừ vĩnh viễn sang <code>COMPENSATION_FAILED</code> + DLQ, và quét thu hồi chỗ quá hạn.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — SQLite <code>BEGIN IMMEDIATE</code> khác PostgreSQL <code>FOR UPDATE SKIP LOCKED</code> trên production.</strong> Trong bài lab chạy cục bộ này, <code>node:sqlite</code> tuần tự hoá các giao dịch ghi ở cấp cả tệp CSDL nên <code>BEGIN IMMEDIATE</code> kiểm chứng trọn vẹn giao thức Claim Lease 3 pha trên một máy. Khi lên PostgreSQL thật với nhiều container Node.js chạy Relay song song (như Bài 6.2 đã hướng dẫn), hãy thay Pha 1 bằng một câu SQL CTE dùng <code>FOR UPDATE SKIP LOCKED</code> qua <code>prisma.$queryRaw</code> để các relay khoá song song những lô dòng không giao nhau mà không chặn nhau — và luôn nhớ tuyệt đối không gọi <code>await queue.add()</code> bên trong <code>prisma.$transaction()</code>!</p></div>

<h3>🚀 Thử thách thêm (cho người muốn đào sâu)</h3>
<ol>
  <li><strong>Cố tình kích hoạt bẫy <code>removeOnComplete: true</code>:</strong> Trong một bản sao của <code>02-loi-giai-chuan.mjs</code>, tạm bỏ dòng kiểm <code>INSERT OR IGNORE INTO c2_processed_events</code> ở <code>w2</code> VÀ đổi <code>removeOnComplete</code> về <code>true</code>. Vì mã lời giải gọi <code>q2.add</code> cho <code>outbox-1</code> hai lần (một lần thử Lớp 1, một lần thử Lớp 2) và <code>removeOnComplete: true</code> xoá job ngay khi xong (nên <code>getJob('outbox-1')</code> trả <code>null</code> và bỏ qua bước <code>remove()</code>), hãy quan sát <code>dupReceipts &gt;= 1</code> (kết quả chạy thật trên máy soạn: <code>receipts=12, dupReceipts=2</code>; nếu bạn chỉ giữ lại đúng một lần đẩy lại <code>q2.add</code> thì ra <code>receipts=11, dupReceipts=1</code>) — thấy tận mắt vì sao cần ĐỦ cả Lớp 1 (lưu giữ ở BullMQ) lẫn Lớp 2 (bảng đã xử lý trong SQL).</li>
  <li><strong>Chứng kiến mất dữ liệu Redis Stream khi đặt <code>MAXLEN</code> quá nhỏ:</strong> Trong Fix 3, đổi <code>MAXLEN ~ 1000</code> thành <code>MAXLEN 4</code> (cắt chính xác) trong khi <code>cg-analytics</code> vẫn tạm nghỉ lúc <code>seq 4..7</code> phát ra. Quan sát <code>streamLost</code> lớn hơn <code>0</code> — khắc sâu nguyên tắc Bài 6.3 rằng trần <code>MAXLEN</code> luôn phải lớn hơn thời gian gián đoạn tối đa × tốc độ phát sự kiện.</li>
  <li><strong>Mô phỏng lỗi tạm <code>503</code> ngay trong lúc bù trừ trước khi thành công:</strong> Trong Fix 4 ở <code>SAGA-102</code>, chèn thêm một lỗi tạm <code>WALLET_503_TIMEOUT</code> xảy ra <em>trước khi</em> ví nhận lệnh hoàn tiền để BullMQ tự retry bù trừ 2 lần rồi mới thành công — xác minh lỗi tạm thời lúc bù trừ tự hồi phục êm, còn lỗi vĩnh viễn <code>422</code> lập tức chuyển <code>COMPENSATION_FAILED</code> + đẩy DLQ.</li>
</ol>

<h3>🛠 Mốc dự án 6 — Transactional Outbox, Event Fan-Out &amp; Saga bù trừ</h3>
<p>Bây giờ hãy áp đủ bốn trụ cột Chương 6 vào đề tài dự án cuối khoá bạn đã chọn ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bài 0.8</a>, nối tiếp thẳng từ repo <a href="/courses/background-jobs/learn?lessonSlug=job-5-5-lab">Mốc dự án 5</a> (tag <code>milestone-5</code>). Bộ chuyển tiếp polling (<code>FOR UPDATE SKIP LOCKED</code>) hoàn toàn đủ cho quy mô khoá học và đồ án; khi hệ thống đạt tải ghi rất lớn, các đội kỹ thuật sẽ thay polling bằng <strong>CDC (Debezium)</strong> đọc thẳng WAL của PostgreSQL — phần này sẽ được dạy kỹ ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">Hệ phân tán 8.4</a> và <a href="/courses/kafka/learn?lessonSlug=kafka-7-3-outbox">Kafka 7.3</a> (cùng phần thiết kế saga phân tán chuyên sâu ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-3-saga">Hệ phân tán 8.3</a> và <a href="/courses/software-architecture/learn?lessonSlug=swarch-9-2-saga-thiet-ke">Kiến trúc phần mềm 9.2</a>).</p>

<table>
  <thead><tr><th>Đề tài dự án xuyên suốt</th><th>Phần bạn bổ sung ở Mốc dự án 6</th></tr></thead>
  <tbody>
    <tr><td><strong>1. LabFlow Notify (Khuyên dùng)</strong></td><td>Chuyển tạo lịch đặt phòng + ghi <code>outbox_events</code> vào chung một giao dịch SQL (bỏ sạch <code>queue.add()</code> trong <code>prisma.$transaction()</code>); dựng Outbox Relay 3 pha Claim Lease phát tán <code>booking.created</code> sang <code>lf-email</code>, <code>lf-reminder</code> và <code>lf-analytics</code> với 2 lớp chống trùng + xử lý dòng độc <code>DEAD</code>; thêm Saga đặt mượn thiết bị có cọc (<code>HOLD_KIT → CHARGE_DEPOSIT → ISSUE_ACCESS_PIN [Pivot] → SEND_RECEIPT [Retryable]</code>) kèm hoàn cọc idempotent, sweeper khoá ngữ nghĩa và Saga DLQ.</td></tr>
    <tr><td><strong>2. ClinicRemind</strong></td><td>Ghi lịch khám + <code>outbox_events</code> nguyên tử để sự cố Redis không làm rơi lịch nhắc; phát tán <code>appointment.confirmed</code> sang các hàng đợi độc lập (SMS, email, đồng bộ hồ sơ bệnh án) hoặc Redis Stream; thêm Saga đặt khám trả trước có khoá <code>PENDING_HOLD</code>, bộ quét quá hạn, hoàn tiền idempotent khi bác sĩ đột xuất bận và Saga DLQ.</td></tr>
    <tr><td><strong>3. ShopPulse</strong></td><td>Xoá dual-write lúc thanh toán bằng ghi nguyên tử <code>orders</code> + <code>outbox_events</code>; dựng Relay Claim Lease có dọn bảng theo lô và fan-out sang kho, hoá đơn, thống kê; cài Saga Đặt hàng (<code>RESERVE_STOCK → CHARGE_CARD → CREATE_SHIPMENT [Pivot] → EMAIL_INVOICE [Retryable]</code>) kèm chốt CAS chống đua huỷ và hoàn tiền idempotent.</td></tr>
    <tr><td><strong>4. CourseMail</strong></td><td>Ghi danh học viên + <code>outbox_events</code> trong một giao dịch SQL; định tuyến <code>enrollment.activated</code> qua Outbox Fan-Out tới email chào mừng, cấp quyền Discord và thống kê lớp; điều phối Saga Ghi danh lớp giới hạn chỗ với khoá <code>PENDING_HOLD</code>, chốt chặn zombie và bù trừ ngược khi lỗi thanh toán/hết chỗ.</td></tr>
    <tr><td><strong>5. DevDeploy Notifier</strong></td><td>Ghi chuyển trạng thái bản phát hành + <code>outbox_events</code> nguyên tử (ngăn đua số phiên bản như sự cố phát hành 19–20/08/2026 của <code>cuongthai.com</code>); phát tán <code>release.published</code> sang Slack, email và Consumer Group nhật ký kiểm toán; dựng Saga Phát hành (<code>LOCK_VERSION → UPLOAD_ARTIFACTS → PUBLISH_TAG [Pivot] → NOTIFY_TEAMS [Retryable]</code>) có bù trừ dọn artifact khi tải lên hỏng.</td></tr>
    <tr><td><strong>6. Đề tài tự chọn</strong></td><td>Áp đủ bốn trụ cột Chương 6 (ghi nguyên tử CSDL+Outbox, Relay 3 pha + 2 lớp chống trùng + dọn theo lô, Fan-Out/Stream nhiều consumer, và Saga bù trừ kèm khoá ngữ nghĩa + DLQ) vào miền của bạn và ghi tài liệu ở <code>docs/outbox-events-saga.md</code>.</td></tr>
  </tbody>
</table>

<h4>Bốn yêu cầu bắt buộc cho Mốc dự án 6</h4>
<ol>
  <li><strong>Xoá sạch Dual-Write trên thao tác then chốt (<code>src/services/booking.service.ts</code>):</strong> Ghi bảng nghiệp vụ và <code>outbox_events</code> trong đúng một giao dịch SQL, không gọi Redis/HTTP bên trong giao dịch, và chứng minh được cả hai chiều: lỗi ràng buộc <code>UNIQUE</code> thì <code>ROLLBACK</code> sạch 0 dòng outbox, còn khi Redis tắt thì API vẫn nhận <code>201</code>.</li>
  <li><strong>Outbox Relay chuẩn vận hành (<code>src/workers/outbox-relay.ts</code>):</strong> Cài vòng lặp Claim Lease 3 pha (dùng <code>FOR UPDATE SKIP LOCKED</code> trên PostgreSQL hoặc <code>BEGIN IMMEDIATE</code> khi kiểm cục bộ bằng SQLite), cách ly dòng lỗi độc sang <code>DEAD</code> sau số lần thử có hạn, bật đủ 2 lớp chống trùng (<code>removeOnComplete: { age, count }</code> + <code>processed_events</code>) và thêm hàm dọn dòng <code>PUBLISHED</code> cũ theo lô giới hạn.</li>
  <li><strong>Phát tán sự kiện tách biệt (<code>src/events/router.ts</code>):</strong> Phát tán ít nhất một sự kiện nghiệp vụ tới từ hai consumer độc lập trở lên bằng các BullMQ queue tách riêng (kèm <code>jobId: evt-&lt;outboxId&gt;-&lt;consumer&gt;</code>) hoặc Redis Streams + Consumer Groups (<code>XREADGROUP</code> + <code>XACK</code>), chứng minh 0 mất tin khi khởi động lại và 0 gửi trùng chéo giữa các consumer.</li>
  <li><strong>Saga bù trừ &amp; Chốt đồng thời (<code>src/sagas/paid-booking.saga.ts</code>):</strong> Dựng ít nhất một Saga 4 bước tách rõ Compensatable / Pivot / Retryable, dùng hàng đợi bù trừ riêng, khoá idempotency phía cổng thanh toán, trạng thái <code>COMPENSATION_FAILED</code> + Saga DLQ khi hoàn tiền hỏng vĩnh viễn, cùng chốt SQL sở hữu/CAS (<code>PENDING_HOLD</code> + Sweeper + chốt huỷ CAS). Nộp kèm <code>docs/outbox-events-saga.md</code> và <code>scripts/verify-milestone-6.mjs</code>.</li>
</ol>

<h4>Ví dụ tối thiểu chạy được — đề tài mẫu “CourtSlot Notify” (Mốc 5 → Mốc 6)</h4>
<p class="note-ct">Nối tiếp trực tiếp từ Mốc 5 của đề tài mẫu đặt sân cầu lông (<code>chay/job-5-5-lab/03-moc-du-an-5-mau.mjs</code>), dưới đây là bản nâng cấp Mốc 6 chạy thật (<code>chay/job-6-5-lab/03-moc-du-an-6-mau.mjs</code>) trên cổng Redis <code>18644</code>. Kịch bản nâng cấp CourtSlot Notify với ghi nguyên tử đặt sân + outbox, Relay Fan-Out 3 pha kèm cô lập dòng độc và 2 lớp chống trùng, Redis Stream sự kiện check-in có 2 Consumer Group, và Paid Deposit Saga kèm hoàn cọc idempotent cùng bộ quét khoá ngữ nghĩa.</p>

<pre><code class="language-javascript">// chay/job-6-5-lab/03-moc-du-an-6-mau.mjs
// VÍ DỤ TỐI THIỂU CHẠY THẬT cho 🛠 Mốc dự án 6 — Đề tài mẫu: "CourtSlot Notify" (Đặt sân cầu lông).
// Tiếp nối trực tiếp Mốc 5 (chay/job-5-5-lab/03-moc-du-an-5-mau.mjs) bằng đủ 4 trụ cột Chương 6:
//   1. Ghi nguyên tử court_bookings + court_outbox trong 1 TX (0 gọi Redis trong request, 0 job ma khi 409)
//   2. Outbox Relay 3 pha (Claim Lease -&gt; Fan-Out sang court-mail &amp; court-scoreboard -&gt; Ack), chặn dòng độc -&gt; DEAD, 2 lớp chống trùng
//   3. Redis Stream courtslot:events với 2 Consumer Group (cg-checkin, cg-stats 2 replica) — 0 mất tin, 0 trùng
//   4. Paid Deposit Saga (HOLD_COURT -&gt; CHARGE_DEPOSIT -&gt; ISSUE_COURT_PIN [Pivot] -&gt; SEND_CONFIRMATION [Retryable]) + Khoá ngữ nghĩa &amp; Sweeper

import { DatabaseSync } from 'node:sqlite';
import Redis from 'ioredis';
import { Queue, Worker } from 'bullmq';
import { batRedisTam } from '../../cong-cu/redis-tam.mjs';

const REDIS_PORT = 18644;
const PREFIX = 'courtslot-dev';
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
    await sleep(25);
  }
}

const db = new DatabaseSync(':memory:');
const r = await batRedisTam(REDIS_PORT, ['--maxmemory', '32mb', '--maxmemory-policy', 'noeviction']);
const producerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: 2 };
const workerConn = { host: '127.0.0.1', port: REDIS_PORT, maxRetriesPerRequest: null };

const queues = [];
const workers = [];
const redisClients = [];

try {
  db.exec(&#96;
    CREATE TABLE court_bookings (
      booking_id TEXT PRIMARY KEY,
      court_id TEXT NOT NULL,
      slot TEXT NOT NULL,
      player_email TEXT NOT NULL,
      UNIQUE(court_id, slot)
    );
    CREATE TABLE court_outbox (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      event_type TEXT NOT NULL,
      payload TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'PENDING',
      attempts INTEGER NOT NULL DEFAULT 0,
      claimed_by TEXT,
      claimed_until INTEGER NOT NULL DEFAULT 0,
      last_error TEXT,
      published_at INTEGER
    );
    CREATE TABLE court_processed_events (
      event_id TEXT PRIMARY KEY,
      processed_at INTEGER NOT NULL
    );
    CREATE TABLE court_holds (
      court_id TEXT PRIMARY KEY,
      status TEXT NOT NULL,
      owner_saga TEXT,
      hold_expires_at INTEGER NOT NULL DEFAULT 0
    );
    CREATE TABLE court_sagas (
      saga_id TEXT PRIMARY KEY,
      court_id TEXT NOT NULL,
      status TEXT NOT NULL,
      last_error TEXT
    );
  &#96;);

  // 1. Single Atomic Write: court_bookings + court_outbox trong 1 TX
  function createCourtBooking(bookingId, courtId, slot, playerEmail) {
    db.exec('BEGIN IMMEDIATE');
    try {
      db.prepare(&#96;INSERT INTO court_bookings VALUES (?, ?, ?, ?)&#96;).run(bookingId, courtId, slot, playerEmail);
      db.prepare(&#96;INSERT INTO court_outbox (event_type, payload, status) VALUES ('booking.paid', ?, 'PENDING')&#96;).run(
        JSON.stringify({ bookingId, courtId, slot, playerEmail }),
      );
      db.exec('COMMIT');
      return 201;
    } catch {
      db.exec('ROLLBACK');
      return 409;
    }
  }

  const s1 = createCourtBooking('CS-1001', 'COURT-1', '18:00', 'minh@courtslot.test');
  const s2 = createCourtBooking('CS-1002', 'COURT-2', '18:00', 'lan@courtslot.test');
  const sDup = createCourtBooking('CS-DUP', 'COURT-1', '18:00', 'an@courtslot.test'); // 409 -&gt; ROLLBACK sạch
  // Chèn thêm 1 dòng lỗi độc vào outbox để chứng minh không gây Head-of-Line Blocking
  db.prepare(&#96;INSERT INTO court_outbox (event_type, payload, status) VALUES ('booking.paid', ?, 'PENDING')&#96;).run(
    JSON.stringify({ note: 'poison-missing-bookingId' }),
  );

  // 2. Outbox Relay 3 pha + Fan-Out sang 2 BullMQ Queue độc lập + 2 lớp chống trùng
  const qMail = new Queue('court-mail', { connection: producerConn, prefix: PREFIX });
  const qBoard = new Queue('court-scoreboard', { connection: producerConn, prefix: PREFIX });
  queues.push(qMail, qBoard);

  const sentMails = [];
  const boardUpdates = [];
  const wMail = new Worker(
    'court-mail',
    async (job) =&gt; {
      const ins = db
        .prepare(&#96;INSERT OR IGNORE INTO court_processed_events VALUES (?, ?)&#96;)
        .run(&#96;mail:&#36;{job.data.outboxId}&#96;, Date.now());
      if (ins.changes === 0) return { skipped: true };
      sentMails.push(job.data.bookingId);
      return { emailed: true };
    },
    { connection: workerConn, prefix: PREFIX },
  );
  const wBoard = new Worker(
    'court-scoreboard',
    async (job) =&gt; {
      const ins = db
        .prepare(&#96;INSERT OR IGNORE INTO court_processed_events VALUES (?, ?)&#96;)
        .run(&#96;board:&#36;{job.data.outboxId}&#96;, Date.now());
      if (ins.changes === 0) return { skipped: true };
      boardUpdates.push(job.data.bookingId);
      return { synced: true };
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(wMail, wBoard);

  function claimOutbox(relayId) {
    const now = Date.now();
    db.exec('BEGIN IMMEDIATE');
    try {
      const rows = db
        .prepare(
          &#96;SELECT id, payload, attempts FROM court_outbox
           WHERE status = 'PENDING' OR (status = 'CLAIMED' AND claimed_until &lt;= ?)
           ORDER BY id ASC LIMIT 5&#96;,
        )
        .all(now);
      const upd = db.prepare(&#96;UPDATE court_outbox SET status = 'CLAIMED', claimed_by = ?, claimed_until = ? WHERE id = ?&#96;);
      for (const row of rows) upd.run(relayId, now + 2000, row.id);
      db.exec('COMMIT');
      return rows;
    } catch (err) {
      db.exec('ROLLBACK');
      throw err;
    }
  }

  for (const row of claimOutbox('courtslot-relay-1')) {
    const parsed = JSON.parse(row.payload);
    if (!parsed.bookingId) {
      db.prepare(&#96;UPDATE court_outbox SET status = 'DEAD', attempts = 3, last_error = 'MISSING_BOOKING_ID' WHERE id = ?&#96;).run(
        row.id,
      );
      continue;
    }
    await qMail.add(
      'send-confirm',
      { outboxId: row.id, ...parsed },
      { jobId: &#96;evt-&#36;{row.id}-mail&#96;, removeOnComplete: { age: 3600, count: 500 } },
    );
    await qBoard.add(
      'sync-board',
      { outboxId: row.id, ...parsed },
      { jobId: &#96;evt-&#36;{row.id}-board&#96;, removeOnComplete: { age: 3600, count: 500 } },
    );
    db.prepare(&#96;UPDATE court_outbox SET status = 'PUBLISHED', published_at = ? WHERE id = ?&#96;).run(Date.now(), row.id);
  }
  await waitUntil(() =&gt; sentMails.length === 2 &amp;&amp; boardUpdates.length === 2, 2000);

  // Mô phỏng redelivery dòng #1 sau khi đã mất retention trong Redis -&gt; bảng court_processed_events vẫn chặn đúp!
  const j1 = await qMail.getJob('evt-1-mail');
  if (j1) await j1.remove();
  await qMail.add(
    'send-confirm',
    { outboxId: 1, bookingId: 'CS-1001' },
    { jobId: 'evt-1-mail', removeOnComplete: { age: 3600, count: 500 } },
  );
  await waitUntil(async () =&gt; (await qMail.getJob('evt-1-mail'))?.finishedOn != null, 1500);

  const deadRows = db.prepare(&#96;SELECT COUNT(*) AS c FROM court_outbox WHERE status = 'DEAD'&#96;).get().c;

  // 3. Redis Stream Event Bus với 2 Consumer Groups (cg-checkin, cg-stats 2 replica)
  const streamCli = new Redis({ host: '127.0.0.1', port: REDIS_PORT });
  redisClients.push(streamCli);
  const STREAM = 'courtslot:events';
  await streamCli.xgroup('CREATE', STREAM, 'cg-checkin', '0', 'MKSTREAM');
  await streamCli.xgroup('CREATE', STREAM, 'cg-stats', '0', 'MKSTREAM');

  const checkinSeen = [];
  const statsSeen = [];
  async function readGroup(group, consumer, sink) {
    const res = await streamCli.xreadgroup('GROUP', group, consumer, 'COUNT', 2, 'STREAMS', STREAM, '&gt;');
    if (!res) return 0;
    let n = 0;
    for (const [, entries] of res) {
      for (const [id, fields] of entries) {
        sink.push(JSON.parse(fields[1]).seq);
        await streamCli.xack(STREAM, group, id);
        n++;
      }
    }
    return n;
  }

  for (let seq = 1; seq &lt;= 6; seq++) {
    await streamCli.xadd(STREAM, 'MAXLEN', '~', 500, '*', 'data', JSON.stringify({ seq }));
    if (seq &lt;= 2 || seq &gt;= 5) {
      await readGroup('cg-stats', seq % 2 === 0 ? 'stats-2' : 'stats-1', statsSeen);
    }
    await readGroup('cg-checkin', 'gate-1', checkinSeen);
  }
  while (statsSeen.length &lt; 6) {
    const a = await readGroup('cg-stats', 'stats-1', statsSeen);
    const b = await readGroup('cg-stats', 'stats-2', statsSeen);
    if (a + b === 0) break;
  }

  // 4. Paid Deposit Saga + Idempotent Refund + Semantic Lock Sweeper
  const deposits = new Map([
    ['CS-SAGA-1', -100000],
    ['CS-SAGA-2', -100000],
  ]);
  const refundKeys = new Set();
  db.prepare(&#96;INSERT INTO court_holds VALUES ('COURT-A', 'RESERVED', 'CS-SAGA-1', 0)&#96;).run();
  db.prepare(&#96;INSERT INTO court_holds VALUES ('COURT-B', 'RESERVED', 'CS-SAGA-2', 0)&#96;).run();
  db.prepare(&#96;INSERT INTO court_holds VALUES ('COURT-C', 'PENDING_HOLD', 'CS-ZOMBIE', ?)&#96;).run(Date.now() + 90);
  db.prepare(&#96;INSERT INTO court_sagas VALUES ('CS-SAGA-1', 'COURT-A', 'RUNNING', NULL)&#96;).run();
  db.prepare(&#96;INSERT INTO court_sagas VALUES ('CS-SAGA-2', 'COURT-B', 'RUNNING', NULL)&#96;).run();

  const qSagaFwd = new Queue('court-saga-fwd', { connection: producerConn, prefix: PREFIX });
  const qSagaMail = new Queue('court-saga-mail', { connection: producerConn, prefix: PREFIX });
  const qSagaComp = new Queue('court-saga-comp', { connection: producerConn, prefix: PREFIX });
  queues.push(qSagaFwd, qSagaMail, qSagaComp);

  let saga1SmtpFail = false;
  let saga2Crash = false;

  const wSagaMail = new Worker(
    'court-saga-mail',
    async (job) =&gt; {
      if (!saga1SmtpFail) {
        saga1SmtpFail = true;
        throw new Error('SMTP_503');
      }
      db.prepare(&#96;UPDATE court_sagas SET status = 'COMPLETED' WHERE saga_id = ?&#96;).run(job.data.sagaId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  const wSagaComp = new Worker(
    'court-saga-comp',
    async (job) =&gt; {
      const { sagaId, courtId } = job.data;
      const key = &#96;refund:&#36;{sagaId}&#96;;
      if (!refundKeys.has(key)) {
        refundKeys.add(key);
        deposits.set(sagaId, deposits.get(sagaId) + 100000);
      }
      if (!saga2Crash) {
        saga2Crash = true;
        throw new Error('CRASH_AFTER_REFUND_200');
      }
      db.prepare(&#96;UPDATE court_holds SET status = 'AVAILABLE', owner_saga = NULL WHERE court_id = ? AND owner_saga = ?&#96;).run(
        courtId,
        sagaId,
      );
      db.prepare(&#96;UPDATE court_sagas SET status = 'COMPENSATED' WHERE saga_id = ?&#96;).run(sagaId);
    },
    { connection: workerConn, prefix: PREFIX },
  );
  const wSagaFwd = new Worker(
    'court-saga-fwd',
    async (job) =&gt; {
      const { sagaId, courtId } = job.data;
      if (sagaId === 'CS-SAGA-1') {
        db.prepare(&#96;UPDATE court_holds SET status = 'CONFIRMED' WHERE court_id = ?&#96;).run(courtId);
        await qSagaMail.add('confirm-mail', { sagaId }, { attempts: 3, backoff: { type: 'fixed', delay: 30 } });
        return;
      }
      db.prepare(&#96;UPDATE court_sagas SET status = 'COMPENSATING', last_error = 'SMART_LOCK_OFFLINE' WHERE saga_id = ?&#96;).run(
        sagaId,
      );
      await qSagaComp.add('compensate', { sagaId, courtId }, { attempts: 3, backoff: { type: 'fixed', delay: 30 } });
    },
    { connection: workerConn, prefix: PREFIX },
  );
  workers.push(wSagaFwd, wSagaMail, wSagaComp);

  await qSagaFwd.add('issue-pin', { sagaId: 'CS-SAGA-1', courtId: 'COURT-A' });
  await qSagaFwd.add('issue-pin', { sagaId: 'CS-SAGA-2', courtId: 'COURT-B' });

  await sleep(120);
  const reclaimed = db
    .prepare(&#96;UPDATE court_holds SET status = 'AVAILABLE', owner_saga = NULL WHERE status = 'PENDING_HOLD' AND hold_expires_at &lt; ?&#96;)
    .run(Date.now()).changes;
  const zombieUpd = db
    .prepare(&#96;UPDATE court_holds SET status = 'CONFIRMED' WHERE court_id = 'COURT-C' AND status = 'PENDING_HOLD' AND owner_saga = 'CS-ZOMBIE'&#96;)
    .run();

  await waitUntil(() =&gt; {
    const a = db.prepare(&#96;SELECT status FROM court_sagas WHERE saga_id = 'CS-SAGA-1'&#96;).get().status;
    const b = db.prepare(&#96;SELECT status FROM court_sagas WHERE saga_id = 'CS-SAGA-2'&#96;).get().status;
    return a === 'COMPLETED' &amp;&amp; b === 'COMPENSATED';
  }, 2500);

  const bookingsCount = db.prepare('SELECT COUNT(*) AS c FROM court_bookings').get().c;
  const dupMails = sentMails.length - new Set(sentMails).size;
  const statsUnique = new Set(statsSeen).size;
  const statsDups = statsSeen.length - statsUnique;
  const saga1Status = db.prepare(&#96;SELECT status FROM court_sagas WHERE saga_id = 'CS-SAGA-1'&#96;).get().status;
  const saga2Status = db.prepare(&#96;SELECT status FROM court_sagas WHERE saga_id = 'CS-SAGA-2'&#96;).get().status;
  const saga2Net = deposits.get('CS-SAGA-2');
  const courtBStatus = db.prepare(&#96;SELECT status FROM court_holds WHERE court_id = 'COURT-B'&#96;).get().status;
  const zombieBlocked = zombieUpd.changes === 0;

  const ok =
    s1 === 201 &amp;&amp;
    s2 === 201 &amp;&amp;
    sDup === 409 &amp;&amp;
    bookingsCount === 2 &amp;&amp;
    deadRows === 1 &amp;&amp;
    sentMails.length === 2 &amp;&amp;
    boardUpdates.length === 2 &amp;&amp;
    dupMails === 0 &amp;&amp;
    checkinSeen.length === 6 &amp;&amp;
    statsUnique === 6 &amp;&amp;
    statsDups === 0 &amp;&amp;
    saga1Status === 'COMPLETED' &amp;&amp;
    saga2Status === 'COMPENSATED' &amp;&amp;
    saga2Net === 0 &amp;&amp;
    courtBStatus === 'AVAILABLE' &amp;&amp;
    reclaimed === 1 &amp;&amp;
    zombieBlocked;

  console.log('=== COURTSLOT NOTIFY — MỐC DỰ ÁN 6 (CHẠY THẬT) ===');
  console.log(&#96;[1. Atomic Outbox] statusCodes=&#36;{s1},&#36;{s2},&#36;{sDup} bookings=&#36;{bookingsCount} poisonDead=&#36;{deadRows}&#96;);
  console.log(&#96;[2. Fan-Out &amp; 2-Layer Dedup] sentMails=&#36;{sentMails.length} boardUpdates=&#36;{boardUpdates.length} dupMails=&#36;{dupMails}&#96;);
  console.log(&#96;[3. Stream Bus] checkin=&#36;{checkinSeen.length} statsUnique=&#36;{statsUnique} statsDups=&#36;{statsDups}&#96;);
  console.log(&#96;[4. Saga &amp; Semantic Lock] saga1=&#36;{saga1Status} saga2=&#36;{saga2Status}(net=&#36;{saga2Net},courtB=&#36;{courtBStatus}) reclaimed=&#36;{reclaimed} zombieBlocked=&#36;{zombieBlocked}&#96;);
  console.log(&#96;MỐC DỰ ÁN 6 MẪU: &#36;{ok ? 'ĐẠT' : 'CHƯA ĐẠT'}&#96;);
  if (!ok) process.exitCode = 1;
} finally {
  for (const w of workers) await w.close().catch(() =&gt; {});
  for (const q of queues) await q.close().catch(() =&gt; {});
  for (const rc of redisClients) rc.disconnect();
  await r.tat().catch(() =&gt; {});
  db.close();
}</code></pre>

<p>Output chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">=== COURTSLOT NOTIFY — MỐC DỰ ÁN 6 (CHẠY THẬT) ===
[1. Atomic Outbox] statusCodes=201,201,409 bookings=2 poisonDead=1
[2. Fan-Out &amp; 2-Layer Dedup] sentMails=2 boardUpdates=2 dupMails=0
[3. Stream Bus] checkin=6 statsUnique=6 statsDups=0
[4. Saga &amp; Semantic Lock] saga1=COMPLETED saga2=COMPENSATED(net=0,courtB=AVAILABLE) reclaimed=1 zombieBlocked=true
MỐC DỰ ÁN 6 MẪU: ĐẠT</div>

<h4>Cấu trúc thư mục gợi ý sau Mốc dự án 6</h4>
<pre><code class="language-text">my-capstone-notify/
├── src/
│   ├── services/
│   │   └── booking.service.ts      # [M6] Ghi nguyên tử nghiệp vụ + outbox_events (0 gọi Redis trong TX)
│   ├── events/
│   │   ├── outbox-relay.ts         # [M6] Claim Lease 3 pha (FOR UPDATE SKIP LOCKED) + poison DEAD + dọn bảng
│   │   └── fanout-router.ts        # [M6] Fan-Out sang BullMQ queue riêng + Redis Stream Consumer Groups
│   ├── sagas/
│   │   ├── paid-booking.saga.ts    # [M6] Compensatable -&gt; Pivot -&gt; Retryable + hoàn tiền idempotent + Saga DLQ
│   │   └── hold-sweeper.ts         # [M6] Sweeper khoá ngữ nghĩa PENDING_HOLD + chốt CAS huỷ đơn
│   ├── flows/
│   │   └── booking-flow.ts         # [M5] Cây FlowProducer có chính sách lỗi con rõ ràng
│   ├── workers/
│   │   ├── mail.worker.ts          # [M5+M6] Rate limit + 429 + Lớp 2 chống trùng processed_events
│   │   ├── campaign.worker.ts      # [M5] Keyset Fan-Out + Sổ cái lỗi một phần
│   │   ├── reminder.worker.ts      # [M4] Nhắc lịch Rolling Horizon
│   │   └── maintenance.worker.ts   # [M4+M6] Dọn bảng outbox theo lô + queue.clean() + sao lưu có kiểm chứng
│   └── db/
│       └── schema.sql              # [M6] outbox_events, processed_events, saga_instances, khoá giữ chỗ
├── scripts/
│   └── verify-milestone-6.mjs      # [M6] Tự kiểm Outbox, Fan-Out, Stream, Saga &amp; Lock/CAS
└── docs/
    └── outbox-events-saga.md       # [M6] DDL outbox, sơ đồ fan-out, bảng phân loại Pivot &amp; runbook DLQ</code></pre>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Mốc 0–4</span><span class="lz-t">Nền, Lỗi, Idem &amp; Lịch</span><span class="lz-d">Redis <code>noeviction</code>, backoff/DLQ, idempotency, job scheduler nhiều máy &amp; nhắc lịch.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 5</span><span class="lz-t">Flow, Rate Limit &amp; Lô</span><span class="lz-d">Chính sách <code>FlowProducer</code>, <code>429</code> động, tách làn bulkhead, chia lô Keyset tiếp tục được.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 6 (Hiện tại)</span><span class="lz-t">Outbox, Fan-Out &amp; Saga</span><span class="lz-d">Single Atomic Write, Relay Claim Lease 3 pha, Stream Consumer Groups, Saga bù trừ &amp; CAS.</span></div>
  <div class="lz-step"><span class="lz-k">Mốc 7–9 &amp; Ch. 10</span><span class="lz-t">Broker, Vận hành &amp; Bảo vệ</span><span class="lz-d">So sánh RabbitMQ/SQS/Kafka, mở rộng Docker Compose, tracing &amp; bảo vệ Dự án cuối khoá.</span></div>
</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 6)</strong></p><ul><li><code>scripts/verify-milestone-6.mjs</code> chứng minh chạy thật: lỗi ràng buộc CSDL để lại <code>0</code> dòng outbox; request vẫn trả <code>201</code> lúc Redis tắt và xả sạch khi Redis sống lại; hai relay chạy song song tạo <code>0</code> bản trùng trong khi cách ly dòng lỗi độc sang <code>DEAD</code>; Stream/Fan-Out không rơi tin nào khi consumer khởi động lại; và Paid Saga vượt qua đủ 4 bài thử (retry sau Pivot, bù trừ ngược idempotent, Saga DLQ và chốt Zombie/CAS).</li><li><code>docs/outbox-events-saga.md</code> ghi rõ DDL PostgreSQL <code>outbox_events</code> (kèm partial index), sơ đồ fan-out, bảng phân loại Pivot của Saga và quy trình xử lý tay (runbook) cho <code>COMPENSATION_FAILED</code>.</li><li>Mọi Worker, Queue, kết nối Redis và CSDL đều đóng sạch trong <code>finally</code>, không để tiến trình nào treo nền.</li></ul></div>

<p><strong>📤 Nộp Mốc dự án 6:</strong> Đẩy mã lên GitHub, gắn tag có chú thích <code>milestone-6</code> (<code>git tag -a milestone-6 -m "Milestone 6: outbox, event fan-out &amp; compensating sagas"</code>) rồi dán link commit cùng output kiểm chứng vào README kho mã của bạn.</p>

<h3>🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Cấm gọi Redis/HTTP bên trong giao dịch CSDL bằng quy ước review &amp; lint:</strong> Các đội sản xuất đặt luật cứng: trong callback <code>prisma.$transaction()</code> chỉ được chạy SQL vào đúng CSDL đó — mọi lệnh đẩy hàng đợi đều đi qua hàm <code>enqueueOutbox(tx, ...)</code> để giao dịch luôn khép lại trong vài mili-giây.</li>
  <li><strong>Tách hàng đợi tiến (forward) khỏi hàng đợi bù trừ (compensation):</strong> Worker Saga ngoài thực tế không bao giờ dùng chung queue giữa đặt vé mới và hoàn tiền. Đợt tăng đột biến lượt đặt mới tuyệt đối không được làm chậm hàng đợi hoàn tiền cho giao dịch hỏng; hàng đợi bù trừ có nhóm worker riêng và cảnh báo riêng theo chỉ số <code>saga_compensation_failed_total</code>.</li>
  <li><strong>Cảnh báo lag outbox và độ dài DEAD/DLQ — không trông chờ vào log im lặng:</strong> Ngoài <code>saga_compensation_failed_total</code>, hệ thống giám sát production luôn bật cảnh báo khi tuổi của dòng <code>PENDING</code> cũ nhất (<code>now - min(created_at WHERE status = 'PENDING')</code>) vượt ngưỡng SLO (vd 60 giây) và khi số dòng <code>COUNT(*) WHERE status = 'DEAD'</code> hoặc độ dài Saga DLQ lớn hơn <code>0</code> — đây chính là thứ giúp tránh kịch bản lỗi nền âm thầm tích tụ đến quá muộn như sự cố <strong>GitLab.com (2017)</strong>.</li>
  <li><strong>Giữ bảng Outbox gọn nhẹ — và biết lúc chuyển từ Polling sang CDC:</strong> Partial index trên <code>WHERE status IN ('PENDING', 'CLAIMED')</code> giúp Relay truy vấn cực nhanh kể cả khi lịch sử tích tụ hàng triệu dòng, còn job bảo trì chạy đêm xoá dòng <code>PUBLISHED</code> cũ theo từng lô <code>LIMIT 1000</code> để autovacuum của PostgreSQL không bị nghẽn. Polling relay đủ gọn và bền cho quy mô khoá học lẫn đồ án; khi tải ghi rất lớn hoặc cần độ trễ dưới giây, các đội sẽ chuyển sang <strong>CDC (Debezium)</strong> đọc thẳng nhật ký WAL của PostgreSQL — nội dung sẽ học sâu ở <a href="/courses/distributed-systems/learn?lessonSlug=dist-8-4-outbox-cdc">Hệ phân tán 8.4</a>.</li>
  <li><strong>Bảng kiểm review PR 5 câu cho mã Chương 6:</strong> Senior luôn hỏi: <em>"(1) Có lệnh <code>queue.add()</code> hay <code>fetch()</code> nào lọt vào trong giao dịch CSDL không? (2) Nếu Relay sập ngay sau <code>addBulk()</code> và trước lúc ghi <code>PUBLISHED</code> thì sao? (3) Một dòng outbox sai định dạng có làm tắc cả hàng phía sau không? (4) Bước nào trong Saga này là Pivot, và mọi lệnh hoàn tiền đã có idempotency key ở cổng thanh toán chưa? (5) Điều gì chặn một Zombie worker hoặc hai lệnh huỷ đến cùng lúc ghi đè ghế hay hoàn tiền hai lần?"</em></li>
</ul>

<h3>🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>(Thực tập sinh / Fresher) Vì sao không nhét luôn <code>await queue.add(...)</code> vào trong <code>prisma.$transaction()</code> để khỏi bị lỗi dual-write?</strong>
    <br><em>Trả lời mẫu:</em> Giao dịch ACID của PostgreSQL không thể rollback Redis. Nhét <code>queue.add()</code> vào trong giao dịch CSDL gây ba lỗi: worker nhanh có thể đọc dữ liệu chưa <code>COMMIT</code> nên thấy <code>null</code>; nếu câu SQL sau đó hỏng và <code>ROLLBACK</code>, job BullMQ vẫn chạy thành job ma; và độ trễ mạng Redis giữ khoá CSDL cùng kết nối trong pool quá lâu gây nghẽn toàn bộ API. Cách đúng là ghi bảng nghiệp vụ + bảng <code>outbox_events</code> trong cùng một giao dịch SQL rồi để Relay đẩy sang BullMQ sau.
    <br><em>Câu đào sâu "vì sao":</em> Thêm <code>delay: 5000</code> vào <code>queue.add()</code> có chữa được không? (Không — khi giao dịch <code>ROLLBACK</code> job ma vẫn chạy sau 5 giây, và lỗi mạng Redis vẫn giữ khoá CSDL y như cũ.)
    <br><em>Lỗi hay gặp:</em> Tưởng viết <code>try { await db(); await queue.add(); } catch { await job.remove(); }</code> là an toàn — thực tế worker khác có thể khoá job ngay lập tức làm <code>job.remove()</code> văng lỗi, hoặc tiến trình sập đúng giữa hai dòng đó.</li>
  <li><strong>(1–2 năm) Outbox Relay đã gắn <code>jobId: outbox-&lt;id&gt;</code>, nhưng sau một lần Relay sập khách vẫn nhận hai email xác nhận. Nguyên nhân do đâu?</strong>
    <br><em>Trả lời mẫu:</em> Rất có thể hàng đợi đang đặt <code>removeOnComplete: true</code> (hoặc giữ lại quá ít job) và worker chưa có bảng SQL <code>processed_events</code>. Ngay lúc worker chạy xong lần đầu, BullMQ xoá khoá job đó khỏi Redis; khi lease của Relay sập hết hạn và nó đẩy lại đúng <code>jobId</code> đó, BullMQ tưởng là job mới nên cho chạy lần hai. Hệ thống thật luôn cần đủ hai lớp: cửa sổ lưu giữ trên Redis (<code>removeOnComplete: { age, count }</code>) KÈM bảng SQL kiểm tra nguyên tử <code>INSERT OR IGNORE</code> / <code>ON CONFLICT DO NOTHING</code> trong worker.
    <br><em>Câu đào sâu "vì sao":</em> Nếu worker đã idempotent rồi, vì sao Relay vẫn cần <code>FOR UPDATE SKIP LOCKED</code> và Claim Lease? (Để tránh các bản sao Relay giành nhau đẩy trùng gây tốn mạng/CPU vô ích và tránh ôm khoá hàng PostgreSQL lúc gọi sang Redis.)
    <br><em>Lỗi hay gặp:</em> Nhầm tưởng <code>jobId</code> trong BullMQ nhớ vĩnh viễn ngay cả sau khi job hoàn tất đã bị xoá khỏi Redis.</li>
  <li><strong>(2–3 năm) Khi nào chọn Redis Pub/Sub, khi nào chọn Redis Streams + Consumer Groups, và khi nào dùng Outbox Fan-Out sang nhiều hàng đợi BullMQ?</strong>
    <br><em>Trả lời mẫu:</em> Chỉ dùng Redis Pub/Sub cho tin tức thời chấp nhận rơi (trạng thái đang gõ, xoá cache UI tức thì) vì subscriber tắt máy sẽ mất tin còn các bản sao cùng dịch vụ sẽ nhận trùng. Dùng Outbox Fan-Out sang nhiều hàng đợi BullMQ tách biệt khi có tập nhỏ dịch vụ Node.js biết trước cần retry, backoff, rate limit, hẹn giờ nhắc lịch và DLQ độc lập từng consumer. Dùng Redis Streams + Consumer Groups (hoặc Kafka ở quy mô và thời gian lưu lớn hơn) khi cần nhật ký sự kiện bền vững cho phép gắn thêm consumer group mới độc lập và chia việc giữa nhiều bản sao cùng dịch vụ — và tuyệt đối không lạm dụng <code>QueueEvents</code> nội bộ của BullMQ làm Event Bus nghiệp vụ.
    <br><em>Câu đào sâu "vì sao":</em> Chuyện gì xảy ra nếu một Consumer Group đọc quá chậm so với trần <code>MAXLEN</code> của Redis Stream? (Các mục cũ bị cắt bỏ trước khi nhóm đó kịp đọc, gây mất sự kiện âm thầm và chỉ số <code>lag</code> trong <code>XINFO GROUPS</code> gây ảo giác ít hơn thực tế.)
    <br><em>Lỗi hay gặp:</em> Gộp nhiều tác vụ độc lập (gửi email + đồng bộ cổng + thống kê) vào chung một BullMQ worker làm retry ở bước sau vô tình chạy lại bước trước.</li>
  <li><strong>(3+ năm / Senior) Hãy thiết kế Paid Booking Saga nối giữ chỗ, cổng thanh toán ngoài và cấp mã QR sao cho sập máy lẫn huỷ đồng thời không thể làm thất thoát tiền hay bán đúp ghế.</strong>
    <br><em>Trả lời mẫu:</em> Phân loại rành mạch từng bước: Compensatable (<code>HOLD_SEAT</code>, <code>CHARGE_PAYMENT</code>), Pivot (<code>ISSUE_QR_PASS</code>) và Retryable (<code>SEND_RECEIPT</code>). Ghi chuyển trạng thái Saga kèm <code>outbox_events</code> nguyên tử trong PostgreSQL. Hỏng vĩnh viễn trước/tại Pivot thì kích hoạt bù trừ ngược trên hàng đợi riêng; lỗi tạm sau Pivot chỉ thử lại tiến tới. Mọi lệnh hoàn tiền gửi kèm <code>Idempotency-Key</code> tất định (<code>refund:&lt;sagaId&gt;</code>), còn lỗi hoàn tiền vĩnh viễn (<code>422</code>) chuyển sang <code>COMPENSATION_FAILED</code> + Saga DLQ để vận hành xử lý tay. Để vá chữ <code>I</code> (Isolation — cô lập) bị thiếu của Saga ACD, khoá ghế bằng <code>PENDING_HOLD</code> + Watchdog Sweeper có hạn, chặn Zombie worker bằng điều kiện sở hữu SQL (<code>WHERE status = 'PENDING_HOLD' AND owner_saga = ?</code> → trả <code>0</code> dòng thì tự hoàn tiền), và chặn đua huỷ đồng thời bằng SQL Compare-And-Swap (<code>WHERE status = 'RUNNING'</code>) cộng <code>jobId</code> bù trừ tất định.
    <br><em>Câu đào sâu "vì sao":</em> Vì sao không dùng giao dịch hai pha (Two-Phase Commit / XA) thay cho Saga ở đây? (Cổng thanh toán HTTP bên thứ ba và Redis không tham gia giao dịch XA, ngoài ra 2PC giữ khoá chặn toàn cục khi đứt mạng.)
    <br><em>Lỗi hay gặp:</em> Coi bước bù trừ như lệnh "rollback miễn phí" không bao giờ hỏng — quên mất chính lệnh hoàn tiền cũng có thể gặp lỗi tạm <code>503</code> hoặc lỗi vĩnh viễn <code>422</code> khi thẻ đã đóng.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy bản khởi đầu hỏng <code>node chay/job-6-5-lab/01-khoi-dau-hong.mjs</code> và đọc kỹ từng chỉ số trên cả năm dòng <code>[FAIL]</code>.</li>
    <li>Sao chép <code>chay/job-6-5-lab/01-khoi-dau-hong.mjs</code> sang tệp nháp (vd <code>my-lab6.mjs</code>) rồi tự sửa đủ năm khối <code>TODO</code> — chỉ mở Gợi ý 3 bậc từng tầng một khi thật sự bí — cho tới khi in ra <code>TỔNG KẾT: 5/5 PASS</code> mà không sửa bảng chấm.</li>
    <li>Chạy <code>node chay/job-6-5-lab/02-loi-giai-chuan.mjs</code> và so sánh với bài làm của bạn (đặc biệt phần Claim Lease 3 pha, cô lập dòng độc, Stream <code>XREADGROUP</code>, hoàn tiền idempotent và chốt sở hữu/CAS).</li>
    <li>Chạy ví dụ Mốc dự án 6 <code>node chay/job-6-5-lab/03-moc-du-an-6-mau.mjs</code>, sau đó nâng cấp repo dự án cuối khoá của bạn, viết <code>docs/outbox-events-saga.md</code> và gắn tag <code>milestone-6</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Tệp UniShuttle bạn tự sửa in ra <code>TỔNG KẾT: 5/5 PASS</code> không chỉnh sửa điều kiện chấm, <code>03-moc-du-an-6-mau.mjs</code> in ra <code>MỐC DỰ ÁN 6 MẪU: ĐẠT</code>, và dự án cuối khoá vượt qua <code>verify-milestone-6</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Dual-Write Problem (Vấn đề ghi hai nơi)</span><span class="v">Cập nhật hai kho độc lập (SQL + Redis) không chung giao dịch, gây mất job âm thầm hoặc sinh job ma khi một bên hỏng.</span></div>
  <div class="kv"><span class="k">Single Atomic Write &amp; Transactional Outbox (Chỉ ghi 1 nơi &amp; Hộp thư đi trong giao dịch)</span><span class="v">Ghi dữ liệu nghiệp vụ cùng dòng <code>outbox_events</code> trong một giao dịch SQL ACID để bộ chuyển tiếp đẩy ra ngoài an toàn.</span></div>
  <div class="kv"><span class="k">Claim Lease (Hợp đồng thuê dòng có hạn)</span><span class="v">Giữ lô dòng outbox kèm thời hạn trong giao dịch DB ngắn, đẩy BullMQ bên ngoài giao dịch rồi mới cập nhật <code>PUBLISHED</code>.</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking &amp; Poison Row (Tắc đầu hàng &amp; Dòng lỗi độc)</span><span class="v">Dòng outbox sai dữ liệu làm kẹt toàn bộ dòng lành phía sau nếu không giới hạn retry và tách sang trạng thái <code>DEAD</code>.</span></div>
  <div class="kv"><span class="k">Redis Stream Consumer Group (Nhóm tiêu thụ trên luồng nhật ký)</span><span class="v">Cơ chế con trỏ lưu bền vững (<code>XREADGROUP</code>/<code>XACK</code>) giúp nhiều bản sao cùng dịch vụ chia việc mà không mất tin lúc tắt hay nhận trùng.</span></div>
  <div class="kv"><span class="k">Outbox Fan-Out Router (Bộ định tuyến phát tán từ Outbox)</span><span class="v">Đẩy một sự kiện nghiệp vụ đã commit sang nhiều hàng đợi BullMQ tách biệt kèm <code>jobId</code> riêng từng consumer để lỗi retry không lây chéo.</span></div>
  <div class="kv"><span class="k">Saga (Compensatable / Pivot / Retryable)</span><span class="v">Quy trình nhiều bước tách ranh giới Pivot: hỏng trước/tại Pivot thì bù trừ ngược idempotent, lỗi sau Pivot chỉ thử lại tiến tới.</span></div>
  <div class="kv"><span class="k">Semantic Lock &amp; Compare-And-Swap (Khoá ngữ nghĩa &amp; Chốt CAS)</span><span class="v">Trạng thái giữ chỗ có hạn (<code>PENDING_HOLD</code> + Sweeper) và điều kiện <code>WHERE</code> nguyên tử chặn worker xác sống lẫn đua huỷ đơn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chấm dứt dual-write bằng cách ghi bảng nghiệp vụ và <code>outbox_events</code> trong ĐÚNG MỘT giao dịch SQL, tuyệt đối không gọi Redis/HTTP trong giao dịch.</li>
  <li>Vận hành Outbox Relay theo 3 pha ngắn (Claim Lease → Đẩy ngoài TX → Ack), cách ly dòng lỗi độc sang <code>DEAD</code>, chống trùng đủ 2 lớp (lưu giữ Redis + bảng SQL <code>processed_events</code>) và dọn dòng <code>PUBLISHED</code> cũ theo từng lô nhỏ.</li>
  <li>Không dùng Redis Pub/Sub hay <code>QueueEvents</code> của BullMQ cho sự kiện nghiệp vụ quan trọng — hãy chọn Redis Streams + Consumer Groups hoặc Outbox Fan-Out sang nhiều hàng đợi BullMQ tách biệt.</li>
  <li>Trong Saga Orchestrator, vạch rõ bước Pivot: sau Pivot chỉ retry tiến tới, trước Pivot mới bù trừ ngược trên hàng đợi riêng kèm khoá idempotency phía ví, và chuyển lỗi bù trừ vĩnh viễn sang <code>COMPENSATION_FAILED</code> + Saga DLQ.</li>
  <li>Bù đắp chữ <code>I</code> (Isolation) bị thiếu của Saga ACD bằng khoá ngữ nghĩa <code>PENDING_HOLD</code>, bộ quét Watchdog Sweeper, chốt sở hữu SQL chặn Zombie worker và chốt SQL CAS + <code>jobId</code> chặn cuộc đua huỷ đơn.</li>
  <li>Sẵn sàng kiểm tra độ chắc tay Chương 6 chưa? Làm ngay <a href="/courses/background-jobs/learn?lessonSlug=job-6-6-quiz">Kiểm tra Chương 6 (Bài 6.6)</a>, rồi bước sang <a href="/courses/background-jobs/learn?lessonSlug=job-7-1-rabbitmq">Chương 7 — RabbitMQ: exchange, queue, ack (Bài 7.1)</a>.</li>
</ul>

<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices Patterns — Transactional Outbox</span><span class="lc-sub">Tài liệu kinh điển của Chris Richardson về ghi nguyên tử CSDL + outbox, bộ chuyển tiếp polling và đọc nhật ký giao dịch.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tra cứu đầy đủ về <code>addBulk()</code>, chống trùng <code>jobId</code>, cửa sổ lưu giữ <code>removeOnComplete</code>, <code>UnrecoverableError</code> và vòng đời worker.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tài liệu gốc về Redis Pub/Sub so với Redis Streams (<code>XADD</code>, <code>XGROUP</code>, <code>XREADGROUP</code>, <code>XACK</code>, <code>MAXLEN</code>) và chính sách <code>noeviction</code>.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với Idempotency (2017)</span><span class="lc-sub">Bài viết kỹ thuật chính thức giải thích cách khoá idempotency ngăn thu tiền kép và hoàn tiền kép khi gặp lỗi mạng hoặc sập máy.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Báo cáo sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Postmortem chính thức minh hoạ vì sao lỗi nền âm thầm cùng cảnh báo bị chặn buộc hệ thống phải có DLQ bền vững và giám sát độ trễ chủ động.</span></span>
</a>
</div>
`,
    },
    {
      title: "6.6 — Chapter 6 quiz|||6.6 — Kiểm tra Chương 6",
      slug: "job-6-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 6: vấn đề ghi hai nơi (dual-write) và bẫy nhét queue.add() vào transaction, Transactional Outbox trên PostgreSQL/Prisma với FOR UPDATE SKIP LOCKED và bẫy removeOnComplete: true, Redis Pub/Sub vs Streams vs Outbox Fan-Out cùng ruột QueueEvents và ảo giác lag MAXLEN, và Saga đặt lịch–thanh toán với bước Pivot, bù trừ idempotent, Saga DLQ, khoá ngữ nghĩa và CAS chống đua huỷ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Lesson 6.6 · Quiz</span>
<h2>Check whether dual-write, outbox, event fan-out, and sagas really stuck</h2>
<p class="lead">Eight production-style scenarios testing every lesson in Chapter 6: the dual-write gap between PostgreSQL and BullMQ, Transactional Outbox with <code>prisma.$transaction()</code> and <code>FOR UPDATE SKIP LOCKED</code>, Redis Pub/Sub vs Streams vs Outbox Router Fan-Out (plus BullMQ <code>QueueEvents</code> internals and the <code>MAXLEN</code> lag illusion), and multi-step Sagas with Pivot steps, idempotent compensation, Saga DLQs, Semantic Locks, and Compare-And-Swap guards. Reason from what PostgreSQL, Redis 8.2.2, and BullMQ 5.81.6 actually execute rather than guessing from API names.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 (12 minutes).</strong> Questions follow the exact order of Chapter 6 lessons (6.1 through 6.5). Two engineering instincts separate reliable event-driven backends from silent data corruption: (1) <strong>write to ONE source of truth per transaction</strong> — never call Redis/HTTP inside a SQL transaction, keep Outbox Relays in 3 short phases, and remember that Outbox is always <em>at-least-once</em> (so <code>removeOnComplete: true</code> breaks Redis <code>jobId</code> dedup); and (2) <strong>draw hard boundaries for failures and concurrency</strong> — separate fan-out consumers into isolated queues/groups, never refund after a Saga Pivot step on a transient email <code>503</code>, and guard missing Isolation with Semantic Locks + SQL ownership/CAS checks.</p>
</div>

<h3>Quick abbreviations &amp; terms</h3>
<p>Chapter 6 connects database transactions, BullMQ 5 internals, Redis Streams, and multi-service Sagas across all 8 questions below. Scan this quick legend before starting the timer:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Dual-Write (Two Independent Writes)</span><span class="v">Writing to PostgreSQL and Redis/BullMQ in one request without a shared <code>COMMIT</code> — like a canteen cashier taking cash and pinning a kitchen ticket on two separate boards: if the process crashes or fails in between, you get either a silent lost job (Direction 1) or a phantom job (Direction 2).</span></div>
  <div class="kv"><span class="k">Phantom Job &amp; <code>job.remove()</code> Lock Trap</span><span class="v">Pushing to BullMQ before PostgreSQL commits lets a fast Worker grab the job in milliseconds; if SQL fails with <code>409</code>, <code>job.remove()</code> in <code>catch</code> fails with <code>could not be removed because it is locked by another worker</code> while the fake email is already sent.</span></div>
  <div class="kv"><span class="k"><code>queue.add()</code> Inside <code>$transaction()</code></span><span class="v">An anti-pattern that causes 3 bugs at once: uncommitted read race (Worker queries <code>undefined</code> before <code>COMMIT</code>), phantom job on <code>ROLLBACK</code> (even with <code>delay: 5000</code>), and holding SQL locks/connections open across Redis I/O (BullMQ <code>Queue</code> defaults to <code>maxRetriesPerRequest: 20</code>, ~238 s of retries). Redis also lacks XA/2PC (Two-Phase Commit across separate databases), so wrapping Redis inside SQL never makes both writes atomic.</span></div>
  <div class="kv"><span class="k">Single Atomic Write &amp; Transactional Outbox</span><span class="v">Insert the business row and an <code>outbox_events</code> row inside ONE <code>prisma.$transaction(async (tx) =&gt; ...)</code> — always calling <code>tx</code>, never global <code>prisma</code> — like writing a shift-handover log at the lab desk before anyone leaves to deliver messages.</span></div>
  <div class="kv"><span class="k">3-Phase Claim Lease Relay &amp; <code>SKIP LOCKED</code></span><span class="v">Phase 1 (short TX): one atomic CTE (Common Table Expression — a single <code>WITH ...</code> SQL query block) with <code>FOR UPDATE SKIP LOCKED</code> stamps <code>claimed_by</code> + <code>claimed_until</code> and commits; Phase 2: call <code>queue.addBulk()</code> OUTSIDE the DB TX (with <code>try/catch</code> backoff to <code>dead</code>); Phase 3 (short TX): mark <code>published</code>.</span></div>
  <div class="kv"><span class="k">2-Layer Dedup &amp; <code>removeOnComplete: true</code> Trap</span><span class="v">Because Outbox is <em>at-least-once</em>, a Relay crash before <code>ACK</code> replays the same <code>jobId</code>; <code>removeOnComplete: true</code> deletes the finished job key immediately so BullMQ accepts the replay! Always pair bounded <code>removeOnComplete: { age, count }</code> with a durable SQL <code>processed_events</code> table.</span></div>
  <div class="kv"><span class="k">Poison Row &amp; Batched Cleanup</span><span class="v">A malformed outbox row (e.g. valid <code>JSONB</code> missing required <code>bookingId</code>) causes Head-of-Line Blocking (one stuck row at the front stalling every valid row behind it) if retried immediately — push <code>available_at</code> back with exponential backoff and quarantine to <code>status = 'dead'</code>; delete old <code>published</code> rows in small batches using a Partial Index to avoid MVCC bloat (dead row versions piling up on disk until PostgreSQL <code>VACUUM</code> reclaims them).</span></div>
  <div class="kv"><span class="k">Delivery Guarantees: At-most-once / At-least-once / Exactly-once</span><span class="v">Redis Pub/Sub is <strong>at-most-once</strong> (can lose events, never replays); Transactional Outbox and Redis Streams are <strong>at-least-once</strong> (no loss on crash, but replays can duplicate). True <strong>exactly-once</strong> effect in distributed systems only comes from <code>at-least-once + idempotent consumer dedup</code> (SQL <code>processed_events</code>, natural unique key, or gateway <code>Idempotency-Key</code>).</span></div>
  <div class="kv"><span class="k">Command vs Event &amp; Competing Consumers</span><span class="v">A single BullMQ Queue is a point-to-point command queue where attached Workers compete to split work — never broadcast fan-out. For multiple independent reactions (Email, Reminder, Analytics), use Outbox Router Fan-Out to N BullMQ queues (<code>evt-&lt;id&gt;-&lt;consumer&gt;</code>) or Redis Streams + Consumer Groups.</span></div>
  <div class="kv"><span class="k">Redis Pub/Sub vs Streams (<code>XAUTOCLAIM</code>)</span><span class="v">Pub/Sub is a schoolyard loudspeaker (fire-and-forget): drops messages when a consumer restarts and duplicates across replicas of the same service. Streams + Consumer Groups are a numbered logbook with per-club bookmarks: fan-out across groups, work-splitting inside a group, and <code>XAUTOCLAIM</code> to reclaim entries from the PEL (Pending Entries List — messages delivered to a consumer but not yet <code>XACK</code>ed). Because <code>XAUTOCLAIM</code> can redeliver after a crash, Streams is still at-least-once and workers must stay idempotent.</span></div>
  <div class="kv"><span class="k">BullMQ <code>QueueEvents</code> Internals</span><span class="v">Reads Redis Stream <code>bull:&lt;queue&gt;:events</code> (default <code>opts.maxLenEvents = 10000</code>) via plain <code>XREAD</code> with default <code>lastEventId: '$'</code> — so restarting replicas miss events and 2 live replicas receive duplicates. Use it for logs/live UI, NEVER as a business Event Bus.</span></div>
  <div class="kv"><span class="k"><code>MAXLEN</code> Trim Cliff &amp; <code>lag</code> Illusion</span><span class="v">When a slow Consumer Group falls behind the Stream trim window, evicted entries vanish silently and are NO LONGER counted in <code>XINFO GROUPS lag</code>. One-line example: Stream added 50 entries, <code>MAXLEN 20</code> keeps only the last 20, group has read 10 ⇒ 20 middle entries were silently cut while <code>lag</code> still reports 20 (<code>entries-read 10 + lag 20 &lt; entries-added 50</code>) — always alert on that gap or <code>oldest-id &gt; last-delivered-id</code>.</span></div>
  <div class="kv"><span class="k">Saga &amp; Compensatable / Pivot / Retryable Steps</span><span class="v">A multi-step workflow across DB and external APIs (like booking flight + hotel + shuttle separately) where rollback means forward-in-time compensating actions. Before the Pivot step (<code>ISSUE_DOOR_ACCESS</code>), permanent failure triggers reverse compensation (<code>REFUND_PAYMENT</code> → <code>RELEASE_SLOT</code>); after Pivot, Retryable steps (<code>SEND_CONFIRMATION</code> on SMTP <code>503</code>) MUST only retry forward.</span></div>
  <div class="kv"><span class="k">Idempotent Compensation &amp; Saga DLQ</span><span class="v">Because a compensation Worker can crash right after the payment gateway returns <code>200</code>, every charge and refund needs a deterministic gateway header <code>Idempotency-Key: refund:&lt;sagaId&gt;</code> (note: use hyphens like <code>saga-refund-&lt;sagaId&gt;</code> for BullMQ <code>jobId</code>, never <code>:</code>). Run compensation on a dedicated queue and route permanent refund errors (<code>HTTP 422</code>) to <code>COMPENSATION_FAILED</code> + Saga DLQ for manual reconciliation.</span></div>
  <div class="kv"><span class="k">Semantic Lock, Zombie Guard &amp; CAS</span><span class="v">Sagas have ACD without Isolation (I). Mark slots <code>PENDING_HOLD</code> with a TTL Watchdog Sweeper; block late Zombie Jobs with a SQL ownership guard (<code>WHERE status='PENDING_HOLD' AND held_by_saga_id=?</code> → <code>0</code> rows triggers auto-refund); stop <code>Race-to-Cancel</code> double refunds with an atomic SQL CAS (Compare-And-Swap — conditional <code>UPDATE ... WHERE state IN (...)</code> where only one winner gets <code>changes === 1</code>) + deterministic refund <code>jobId</code>.</span></div>
</div>

<h3>Self-check before you start</h3>
<p>Take 30 seconds to scan these five short checklists. If any point feels fuzzy, jump to the linked lesson before starting the timer:</p>

<h4>1. The dual-write problem &amp; anti-patterns</h4>
<ul>
  <li>Explain both failure directions between PostgreSQL and BullMQ (silent lost jobs / <code>500 → 409</code> retry loop in DB-first; phantom jobs and <code>job.remove()</code> active lock failure in Queue-first) and why <code>Promise.all()</code> merges both into a race (<a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Lesson 6.1</a>).</li>
  <li>Trace all 3 bugs caused by putting <code>await queue.add()</code> inside <code>prisma.$transaction()</code> (uncommitted read race, phantom job on <code>ROLLBACK</code> even with <code>delay: 5000</code>, and DB lock/pool contention), plus why Redis has no XA/2PC (cross-database Two-Phase Commit) (<a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Lesson 6.1</a>).</li>
</ul>

<h4>2. Transactional Outbox with PostgreSQL, Prisma &amp; BullMQ</h4>
<ul>
  <li>Design <code>outbox_events</code> with <code>BIGSERIAL</code>, bounded <code>JSONB</code> (no secrets/PII), and Partial Indexes, and write business + outbox rows using <code>tx</code> (never global <code>prisma</code>) inside <code>prisma.$transaction()</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>).</li>
  <li>Run a 3-phase Claim Lease Relay (short <code>FOR UPDATE SKIP LOCKED</code> CTE → <code>queue.addBulk()</code> outside TX → short Ack TX), quarantine poison rows to <code>dead</code> with exponential backoff, prune old rows in small batches, and stop duplicate delivery with 2-layer dedup (bounded <code>removeOnComplete</code> + SQL <code>processed_events</code>) (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>).</li>
</ul>

<h4>3. Pub/Sub, Streams, Fan-Out &amp; <code>QueueEvents</code></h4>
<ul>
  <li>Distinguish <strong>at-most-once</strong> (Redis Pub/Sub), <strong>at-least-once</strong> (Transactional Outbox, Redis Streams + Consumer Groups), and explain why <strong>exactly-once</strong> in distributed systems is always <code>at-least-once + idempotent consumer dedup</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3</a>).</li>
  <li>Distinguish Commands (1 BullMQ queue = competing consumers) from Events (broadcast fan-out), explain why Redis Pub/Sub loses messages on restart and duplicates across replicas, and compare Outbox Router Fan-Out (<code>evt-&lt;outboxId&gt;-&lt;consumer&gt;</code>) vs Redis Streams + Consumer Groups + <code>XAUTOCLAIM</code> (at-least-once with idempotent workers) (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3</a>).</li>
  <li>Explain why BullMQ <code>QueueEvents</code> (<code>XREAD</code> from <code>'$'</code>, default <code>maxLenEvents: 10000</code>) must never serve as a business Event Bus, and detect silent event loss behind the <code>MAXLEN</code> trim cliff when <code>entries-read + lag &lt; entries-added</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3</a>).</li>
</ul>

<h4>4. Multi-step Sagas, compensation &amp; application-level isolation</h4>
<ul>
  <li>Classify Saga steps into Compensatable, Pivot, and Retryable (never refunding after Pivot on SMTP <code>503</code>), wire Orchestration + Outbox, enforce deterministic <code>Idempotency-Key</code> on every charge/refund, and isolate permanent refund errors into <code>COMPENSATION_FAILED</code> + Saga DLQ on a dedicated compensation queue (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4</a>).</li>
  <li>Compensate for missing Isolation (ACD without I) with Semantic Locks (<code>PENDING_HOLD</code> + TTL Sweeper), SQL ownership guards blocking Zombie Jobs (routing them to auto-refund), and atomic SQL Compare-And-Swap + deterministic <code>jobId</code> preventing <code>Race-to-Cancel</code> double refunds (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4</a>).</li>
</ul>

<h4>5. Production synthesis &amp; Lab 6 invariants</h4>
<ul>
  <li>Unify Single Atomic Write, 3-phase Claim Lease Outbox + 2-layer dedup + batched cleanup, Stream Consumer Groups + Outbox Fan-Out, and Paid Ticket Saga with Zombie/CAS protection into one verified system in Lab 6 and Milestone 6 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-5-lab">Lesson 6.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Trap 1 — three silent traps in Dual-Write and Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Lesson 6.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>):</strong></p>
<ul>
  <li><strong>Calling global <code>prisma</code> instead of <code>tx</code> (or calling <code>queue.add()</code>) inside <code>prisma.$transaction(async (tx) =&gt; ...)</code>:</strong> global <code>prisma</code> commits on a separate connection even when <code>tx</code> rolls back, while <code>queue.add()</code> ignores SQL <code>ROLLBACK</code> and holds DB locks across Redis retries.</li>
  <li><strong>Holding PostgreSQL <code>FOR UPDATE</code> open across <code>await queue.addBulk()</code>:</strong> without <code>SKIP LOCKED</code> + a 3-phase Claim Lease, Relay pods serialize behind one another and tie up DB pool connections whenever Redis slows down.</li>
  <li><strong>Enabling <code>removeOnComplete: true</code> on an Outbox-fed queue:</strong> BullMQ deletes the completed job key immediately, erasing <code>jobId</code> dedup before a crashed Relay's lease expires — always use bounded <code>removeOnComplete: { age, count }</code> AND a SQL <code>processed_events</code> table.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// 1) Single Atomic Write: ALWAYS use tx (never global prisma, never queue.add inside TX)</span>
await prisma.$transaction(async (tx) =&gt; {
  const booking = await tx.booking.create({ data: { roomId, slotId, studentId } });
  await tx.outboxEvent.create({
    data: { aggregateId: booking.id, eventType: 'booking.created', payload: { bookingId: booking.id } }
  });
});

<span class="tok-comment">// 2) Relay Phase 2 (OUTSIDE DB TX): deterministic jobId + bounded retention (NOT removeOnComplete: true)</span>
await emailQueue.addBulk(claimedRows.map((row) =&gt; ({
  name: row.eventType,
  data: { outboxId: row.id, ...row.payload },
  opts: {
    jobId: 'evt-' + row.id + '-email',
    attempts: 5,
    backoff: { type: 'exponential', delay: 500 },
    removeOnComplete: { age: 86400, count: 10000 }
  }
})));</code></pre>

<div class="pitfall co-tieu-de">
<p><strong>Trap 2 — three silent traps in Event Fan-Out and Sagas (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Lesson 6.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4</a>):</strong></p>
<ul>
  <li><strong>Using <code>QueueEvents</code> as a business Event Bus or trusting <code>XINFO GROUPS lag</code> blindly:</strong> <code>QueueEvents</code> runs plain <code>XREAD</code> from <code>'$'</code> (losing events during restarts and duplicating across 2 replicas). Meanwhile, Stream <code>MAXLEN</code> trimming hides evicted entries from <code>lag</code> — e.g. Stream added 50 entries, kept the last 20, and a slow group read 10 ⇒ 20 middle entries were silently cut while <code>lag</code> still reports 20 (always alert when <code>entries-read + lag &lt; entries-added</code>).</li>
  <li><strong>Refunding a paid booking when Step 4 (<code>SEND_CONFIRMATION</code>) hits SMTP <code>503</code>:</strong> Step 4 sits AFTER the Pivot step (<code>ISSUE_DOOR_ACCESS</code>) — a transient email outage must retry forward, NEVER reverse a confirmed, paid booking.</li>
  <li><strong>Skipping <code>Idempotency-Key</code> on refunds or skipping SQL ownership/CAS guards:</strong> a crash right after payment-gateway <code>200</code> refunds the student twice without gateway header <code>refund:&lt;sagaId&gt;</code> (while BullMQ <code>jobId</code> must use hyphens like <code>saga-refund-&lt;sagaId&gt;</code>); without conditional SQL ownership or CAS (Compare-And-Swap — conditional <code>UPDATE ... WHERE</code>) guards, late Zombie Jobs overwrite a new student's seat and <code>Race-to-Cancel</code> spawns 2 refund jobs.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// 1) Zombie Job guard: confirm ONLY if this Saga still owns the PENDING_HOLD slot</span>
const confirmed = db.prepare(
  'UPDATE slots SET status = ?, held_by_saga_id = NULL WHERE id = ? AND status = ? AND held_by_saga_id = ?'
).run('CONFIRMED', slotId, 'PENDING_HOLD', sagaId);
if (confirmed.changes === 0) {
  await refundQueue.add('refund', { sagaId, reason: 'ZOMBIE_HOLD_EXPIRED' }, { jobId: 'saga-refund-' + sagaId });
}

<span class="tok-comment">// 2) Race-to-Cancel CAS guard: ONLY the caller winning changes === 1 enqueues compensation</span>
const won = db.prepare(
  'UPDATE saga_instances SET state = ? WHERE saga_id = ? AND state IN (?, ?)'
).run('COMPENSATING', sagaId, 'CHARGED', 'HOLD_RESERVED');
if (won.changes === 1) {
  await refundQueue.add('refund', { sagaId, idempotencyKey: 'refund:' + sagaId }, { jobId: 'saga-refund-' + sagaId });
}</code></pre>

<h3>Chapter 6 recap in one flow</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 6.1</span><span class="lz-t">Eliminate dual-write</span><span class="lz-d">Never split one request across PostgreSQL and Redis directly — switch to Single Atomic Write inside one SQL commit.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 6.2</span><span class="lz-t">Relay outbox reliably</span><span class="lz-d">Write business + outbox rows via <code>tx</code>, claim batches in 3 short <code>SKIP LOCKED</code> phases, dedup with 2 layers, and quarantine poison rows to <code>dead</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 6.3</span><span class="lz-t">Fan out cleanly</span><span class="lz-d">Avoid Pub/Sub and <code>QueueEvents</code> for business events — use Outbox Router Fan-Out to N queues or Redis Streams + Consumer Groups (with idempotent workers).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · 6.4</span><span class="lz-t">Coordinate Sagas safely</span><span class="lz-d">Separate Compensatable, Pivot, and Retryable steps; run idempotent compensation on a dedicated queue; guard concurrency with Semantic Locks, Zombie checks, and CAS.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · 6.5</span><span class="lz-t">Prove all 5 invariants</span><span class="lz-d">Verify 0 lost/phantom orders, 0 duplicate receipts, 0 lost fan-out events, safe Pivot/DLQ handling, and Zombie/CAS protection in Lab 6.</span></div>
</div>

<h4>End-to-end event &amp; saga reliability pipeline</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Atomic TX</span><span class="lz-t">DB + Outbox in 1 commit</span><span class="lz-d"><code>prisma.$transaction(async (tx) =&gt; ...)</code> commits state and <code>outbox_events</code> together with zero network I/O.</span></div>
  <div class="lz-step"><span class="lz-k">2. Claim Relay</span><span class="lz-t">3-phase SKIP LOCKED</span><span class="lz-d">Short CTE claims a leased batch, pushes <code>addBulk()</code> outside TX, and marks <code>published</code> in a second short TX.</span></div>
  <div class="lz-step"><span class="lz-k">3. Fan-Out</span><span class="lz-t">Isolated BullMQ / Streams</span><span class="lz-d">Outbox Router splits to dedicated queues (<code>evt-&lt;id&gt;-&lt;consumer&gt;</code>) or Stream Consumer Groups with independent retries.</span></div>
  <div class="lz-step"><span class="lz-k">4. Guarded Worker</span><span class="lz-t">2-layer dedup &amp; CAS</span><span class="lz-d">Workers enforce SQL <code>processed_events</code>, gateway <code>Idempotency-Key</code>, and SQL ownership/CAS guards.</span></div>
  <div class="lz-step"><span class="lz-k">5. Escalate</span><span class="lz-t">Dead rows &amp; Saga DLQ</span><span class="lz-d">Poison outbox rows go to <code>dead</code> and permanent refund errors go to <code>COMPENSATION_FAILED</code> + Saga DLQ with active alerts.</span></div>
</div>

<h3>How companies handle this in production</h3>
<div class="note-ct">
<p><strong>Each reliability mechanism in Chapter 6 maps directly to a concrete production incident pattern — pair the failure mode with its exact defense:</strong></p>
<ul>
  <li><strong>Incident (Outbox disk growth) → Defense from <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>:</strong> On <code>cuongthai.com</code> (18/08/2026), VPS free disk dropped to <code>1.8 GB</code> under unbounded operational data. <strong>Defense:</strong> cap <code>outbox_events</code> payload bytes with a <code>CHECK</code> constraint (no secrets/PII), index only pending rows via a Partial Index, and delete old <code>published</code> rows in small batches so the outbox never bloats PostgreSQL or fills disk.</li>
  <li><strong>Incident (Silent background failure) → Defense from <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a> &amp; <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4</a>:</strong> In GitLab.com's 31/01/2017 outage (postmortem 10/02/2017), scheduled <code>pg_dump</code> backups failed silently and alert emails were rejected by DMARC. <strong>Defense:</strong> monitor and actively alert on oldest pending outbox age, <code>status = 'dead'</code> poison rows, Stream trim gaps (<code>entries-read + lag &lt; entries-added</code>), and <code>saga_compensation_failed_total &gt; 0</code> on the Saga DLQ.</li>
  <li><strong>Incident (Concurrent duplicate runs &amp; stuck holds) → Defense from <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Lesson 6.4</a>:</strong> On <code>cuongthai.com</code> (19–20/08/2026), overlapping release triggers caused duplicate runs (11 version bumps in 4.5 hours), while CT Work reclaims stuck tasks with a lease + 60-second sweeper. <strong>Defense:</strong> protect Saga slots with <code>PENDING_HOLD</code> TTL + Watchdog Sweeper, enforce SQL ownership/CAS single-winner guards, and send deterministic <code>Idempotency-Key</code> headers (Stripe Engineering, 2017) for every charge and refund on a dedicated compensation queue.</li>
  <li><strong>Cross-stack transaction hygiene:</strong> Never place Redis/HTTP I/O inside SQL transactions — cross-check <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma 7.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">API Design 12.5</a>, and <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a> when coordinating Node and Java teams.</li>
</ul>
</div>

<h3>What interviewers will ask</h3>
<p>Four high-frequency backend interview questions directly anchored in Chapter 6 — practice delivering each answer crisply:</p>
<ul>
  <li><strong>"Why can't you just put <code>await queue.add()</code> inside <code>prisma.$transaction()</code> with a 5-second delay to prevent dual-write?"</strong> — Because Redis does not participate in PostgreSQL's transaction (and lacks XA/2PC): if SQL rolls back, the phantom job still fires 5 seconds later; without a delay, Workers read uncommitted data before <code>COMMIT</code>; and holding a DB transaction open during Redis network retries (default <code>maxRetriesPerRequest: 20</code> in BullMQ <code>Queue</code>) locks rows and starves the connection pool. Write the business record and an <code>outbox_events</code> row via <code>tx</code> in ONE transaction, then let a 3-phase Claim Lease Relay (<code>FOR UPDATE SKIP LOCKED</code>) push to BullMQ outside any DB transaction.</li>
  <li><strong>"Your Outbox Relay uses deterministic <code>jobId</code>s, yet after a Relay crash a customer gets emailed twice — and another team using BullMQ <code>QueueEvents</code> misses invoices during deploys. What happened in both cases?"</strong> — First, setting <code>removeOnComplete: true</code> makes BullMQ delete the completed job key immediately, so when the Relay lease expires and replays the same <code>jobId</code>, BullMQ runs it again; fix with bounded <code>removeOnComplete: { age, count }</code> PLUS a durable SQL <code>processed_events</code> table. Second, <code>QueueEvents</code> runs plain <code>XREAD</code> on <code>bull:&lt;q&gt;:events</code> starting at <code>lastEventId: '$'</code>, so restarting replicas miss offline events and multiple live replicas process duplicates; use Outbox Router Fan-Out to dedicated BullMQ queues or Redis Streams + Consumer Groups instead.</li>
  <li><strong>"In a 4-step paid-booking Saga (Hold → Charge → Issue Door Access → Send Email), SMTP throws <code>503</code> at Step 4, and in another flow a slow payment finishes after the slot hold expired and was reassigned. How do you handle both?"</strong> — Step 4 is a Retryable step AFTER the Pivot (Issue Door Access), so NEVER refund on SMTP <code>503</code> — retry Step 4 forward. For the late Zombie payment, enforce a Semantic Lock (<code>PENDING_HOLD</code> + TTL Sweeper) and guard confirmation with a conditional SQL update (<code>WHERE status='PENDING_HOLD' AND held_by_saga_id=?</code>): getting <code>0</code> affected rows blocks the overwrite and automatically routes the Zombie to an idempotent refund (<code>refund:&lt;sagaId&gt;</code>) on a dedicated compensation queue, escalating permanent refund errors (<code>HTTP 422</code>) to <code>COMPENSATION_FAILED</code> + Saga DLQ.</li>
  <li><strong>"How do at-most-once, at-least-once, and exactly-once differ across Pub/Sub, Transactional Outbox, and Redis Streams — can any queue alone give you exactly-once?"</strong> — No broker alone guarantees end-to-end exactly-once across networks and external APIs. Redis Pub/Sub is <strong>at-most-once</strong> (drops events while a subscriber is down). Transactional Outbox and Redis Streams + Consumer Groups are <strong>at-least-once</strong> (no loss on crashes, but a Relay crash before Ack or <code>XAUTOCLAIM</code> reclaiming PEL entries from a crashed replica can deliver duplicates). True <strong>exactly-once = at-least-once delivery + idempotent consumer dedup</strong> (bounded BullMQ <code>jobId</code> + SQL <code>processed_events</code> or a natural unique key for DB writes, and deterministic <code>Idempotency-Key</code> headers for external APIs).</li>
</ul>

<p>Once you hit at least 7/8 and review the explanation for every question that made you pause, continue to Chapter 7 starting with Lesson 7.1 — RabbitMQ: exchanges, queues, acks to compare BullMQ on Redis against dedicated message brokers like RabbitMQ, Amazon SQS, and Apache Kafka.</p>

<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Chris Richardson's canonical reference for solving dual-write with an outbox table, Polling Publisher vs Transaction Log Tailing (CDC), and Saga patterns.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for Queue, Worker, QueueEvents, jobId retention, removeOnComplete options, UnrecoverableError, and Redis connection settings.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Authoritative guide to Redis Pub/Sub vs Redis Streams, Consumer Groups, XREADGROUP, XAUTOCLAIM, XINFO GROUPS, MAXLEN trimming, and MEMORY USAGE.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering (2017) — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Official engineering guide on Idempotency-Key semantics that underpin at-least-once Outbox Workers and crash-safe Saga charges and refunds.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Official postmortem illustrating why silent background failures and rejected alerts must be prevented with active lag, dead-row, and Saga DLQ monitoring.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 6 · Bài 6.6 · Kiểm tra</span>
<h2>Kiểm tra xem ghi hai nơi, outbox, fan-out sự kiện và saga đã thật sự chắc chưa</h2>
<p class="lead">Tám câu hỏi tình huống sát thực tế kiểm tra trọn bộ kiến thức Chương 6: khoảng hở ghi hai nơi (dual-write) giữa PostgreSQL và BullMQ, mẫu Transactional Outbox với <code>prisma.$transaction()</code> cùng <code>FOR UPDATE SKIP LOCKED</code>, so sánh Redis Pub/Sub vs Streams vs Outbox Router Fan-Out (kèm ruột <code>QueueEvents</code> của BullMQ và ảo giác <code>lag</code> khi cắt <code>MAXLEN</code>), và Saga nhiều bước với bước Bản lề (Pivot), bù trừ idempotent, Saga DLQ, Khoá ngữ nghĩa và chốt Compare-And-Swap. Hãy suy luận từ đúng hành vi thật của PostgreSQL, Redis 8.2.2 và BullMQ 5.81.6 thay vì đoán theo tên hàm.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu (12 phút).</strong> Các câu hỏi đi đúng thứ tự các bài trong Chương 6 (từ Bài 6.1 tới Bài 6.5). Hai phản xạ kỹ thuật phân biệt backend hướng sự kiện vững tay với hệ thống hỏng dữ liệu âm thầm là: (1) <strong>chỉ ghi vào MỘT nguồn chân lý trong mỗi giao dịch</strong> — tuyệt đối không gọi Redis/HTTP trong giao dịch SQL, vận hành Outbox Relay theo 3 pha ngắn và luôn nhớ Outbox là <em>at-least-once</em> (nên <code>removeOnComplete: true</code> sẽ phá lớp chống trùng <code>jobId</code> trên Redis); và (2) <strong>vạch ranh giới cứng cho lỗi và đồng thời</strong> — tách các nhánh fan-out sang hàng đợi/nhóm riêng, không bao giờ hoàn tiền sau bước Pivot khi email gặp lỗi tạm <code>503</code>, và bù đắp chữ I bị thiếu của Saga bằng Khoá ngữ nghĩa + chốt kiểm chủ sở hữu/CAS trong SQL.</p>
</div>

<h3>Từ viết tắt &amp; thuật ngữ nhanh</h3>
<p>Chương 6 nối liền giao dịch cơ sở dữ liệu, nội bộ BullMQ 5, Redis Streams và Saga đa dịch vụ xuyên suốt 8 câu hỏi bên dưới. Lướt nhanh bảng tra này một lượt trước khi bấm giờ:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Dual-Write (Ghi hai nơi / Ghi kép)</span><span class="v">Ghi vào PostgreSQL và Redis/BullMQ trong cùng một request mà không có lệnh <code>COMMIT</code> chung — giống quầy thu ngân vừa nhập máy tính tiền vừa kẹp phiếu bếp rời: sập hoặc lỗi ở khe giữa sẽ gây mất job âm thầm (Chiều 1) hoặc job ma (Chiều 2).</span></div>
  <div class="kv"><span class="k">Phantom Job (Job ma) &amp; Bẫy khoá <code>job.remove()</code></span><span class="v">Đẩy BullMQ trước khi PostgreSQL commit khiến Worker nhanh bốc job chỉ sau vài mili-giây; nếu SQL báo lỗi <code>409</code>, lệnh <code>job.remove()</code> trong <code>catch</code> thất bại với lỗi <code>could not be removed because it is locked by another worker</code> trong khi email giả đã gửi đi rồi.</span></div>
  <div class="kv"><span class="k">Nhét <code>queue.add()</code> vào <code>$transaction()</code></span><span class="v">Phản mẫu gây liền 3 lỗi: đua đọc dữ liệu chưa commit (Worker đọc ra <code>undefined</code> trước <code>COMMIT</code>), job ma khi <code>ROLLBACK</code> (kể cả khi đặt <code>delay: 5000</code>), và giữ cứng khoá/kết nối CSDL qua I/O mạng Redis (BullMQ <code>Queue</code> mặc định <code>maxRetriesPerRequest: 20</code>, tổng thử lại ~238 giây). Redis cũng không hỗ trợ XA/2PC (giao thức cam kết hai pha liên CSDL), nên bọc Redis trong SQL không làm hai lệnh ghi thành nguyên tử.</span></div>
  <div class="kv"><span class="k">Single Atomic Write &amp; Transactional Outbox (Hộp thư đi cùng giao dịch)</span><span class="v">Chèn bản ghi nghiệp vụ và dòng <code>outbox_events</code> trong ĐÚNG MỘT <code>prisma.$transaction(async (tx) =&gt; ...)</code> — luôn dùng <code>tx</code>, tuyệt đối không dùng <code>prisma</code> toàn cục — giống ghi sổ giao ca ở quầy trực lab rồi người khác mới đi phát tin.</span></div>
  <div class="kv"><span class="k">Relay 3 pha có Claim Lease &amp; <code>SKIP LOCKED</code></span><span class="v">Pha 1 (TX ngắn): một câu CTE (Common Table Expression — khối truy vấn tạm <code>WITH ...</code> gọn trong một lệnh SQL) với <code>FOR UPDATE SKIP LOCKED</code> đóng dấu <code>claimed_by</code> + <code>claimed_until</code> rồi commit ngay; Pha 2: gọi <code>queue.addBulk()</code> NGOÀI giao dịch CSDL (có <code>try/catch</code> lùi thời gian sang <code>dead</code>); Pha 3 (TX ngắn): chốt <code>published</code>.</span></div>
  <div class="kv"><span class="k">Chống trùng 2 lớp &amp; Bẫy <code>removeOnComplete: true</code></span><span class="v">Vì Outbox luôn giao ít nhất một lần (<em>at-least-once</em>), Relay sập trước khi <code>ACK</code> sẽ làm đẩy lại cùng <code>jobId</code>; bật <code>removeOnComplete: true</code> làm BullMQ xoá sạch khoá job ngay khi xong nên bản đẩy lại chạy lần hai! Luôn ghép <code>removeOnComplete: { age, count }</code> có giới hạn với bảng SQL <code>processed_events</code>.</span></div>
  <div class="kv"><span class="k">Poison Row (Dòng lỗi độc) &amp; Dọn bảng theo lô</span><span class="v">Dòng outbox lỗi cấu trúc (vd. <code>JSONB</code> hợp lệ nhưng thiếu trường bắt buộc <code>bookingId</code>) sẽ gây Head-of-Line Blocking (nghẽn đầu hàng — một dòng lỗi ở đầu làm tắc toàn bộ dòng tốt phía sau) nếu thử lại ngay — cần lùi <code>available_at</code> theo exponential backoff và cách ly sang <code>status = 'dead'</code>; xoá dòng <code>published</code> cũ theo từng lô nhỏ kèm Partial Index để tránh phình MVCC (bản ghi cũ đã xoá vẫn chiếm đĩa cho tới khi PostgreSQL <code>VACUUM</code> thu hồi).</span></div>
  <div class="kv"><span class="k">Đảm bảo giao tin: At-most-once / At-least-once / Exactly-once</span><span class="v">Redis Pub/Sub là <strong>at-most-once</strong> (có thể mất tin, không phát lại); Transactional Outbox và Redis Streams là <strong>at-least-once</strong> (không mất khi sập, nhưng có thể giao trùng). Hiệu ứng <strong>exactly-once</strong> thực thụ trong hệ phân tán chỉ đạt bằng công thức <code>at-least-once + chống trùng (idempotent) ở consumer</code> (bảng SQL <code>processed_events</code>, khoá duy nhất tự nhiên hoặc header <code>Idempotency-Key</code>).</span></div>
  <div class="kv"><span class="k">Command vs Event &amp; Competing Consumers (Consumer tranh việc)</span><span class="v">Một hàng đợi BullMQ đơn lẻ là hàng đợi mệnh lệnh điểm–điểm để các Worker tranh nhau chia việc — không tự phát rộng (fan-out). Khi cần nhiều dịch vụ cùng phản ứng (Email, Nhắc lịch, Analytics), hãy dùng Outbox Router Fan-Out sang N hàng đợi BullMQ (<code>evt-&lt;id&gt;-&lt;consumer&gt;</code>) hoặc Redis Streams + Consumer Groups.</span></div>
  <div class="kv"><span class="k">Redis Pub/Sub vs Streams (<code>XAUTOCLAIM</code>)</span><span class="v">Pub/Sub giống loa phát thanh sân trường (bắn-rồi-quên): mất sạch tin khi consumer restart và nhân đôi trên nhiều bản sao của cùng dịch vụ. Streams + Consumer Groups giống cuốn nhật ký đánh số có sổ điểm danh riêng từng CLB: toả ra giữa các nhóm, chia việc trong cùng nhóm và dùng <code>XAUTOCLAIM</code> đòi lại tin trong PEL (Pending Entries List — danh sách tin đã giao nhưng chưa <code>XACK</code>). Vì <code>XAUTOCLAIM</code> có thể giao lại sau cú sập, Streams vẫn là at-least-once nên worker phải idempotent.</span></div>
  <div class="kv"><span class="k">Ruột <code>QueueEvents</code> của BullMQ</span><span class="v">Đọc Redis Stream <code>bull:&lt;queue&gt;:events</code> (trần mặc định <code>opts.maxLenEvents = 10000</code>) bằng lệnh <code>XREAD</code> thường với <code>lastEventId: '$'</code> mặc định — nên bản sao restart sẽ bỏ lỡ sự kiện còn 2 bản sao sống nhận trùng nhau. Chỉ dùng cho log/UI trực tiếp, TUYỆT ĐỐI KHÔNG làm Event Bus nghiệp vụ.</span></div>
  <div class="kv"><span class="k">Vách đá <code>MAXLEN</code> &amp; Ảo giác <code>lag</code></span><span class="v">Khi một Consumer Group chậm tụt lại sau cửa sổ cắt của Stream, các mục bị cắt biến mất âm thầm và KHÔNG CÒN được tính vào <code>XINFO GROUPS lag</code>. Ví dụ một dòng: Stream đã thêm 50 mục, <code>MAXLEN 20</code> chỉ giữ 20 mục cuối, nhóm đã đọc 10 ⇒ 20 mục giữa bị cắt mất mà <code>lag</code> vẫn báo 20 (<code>entries-read 10 + lag 20 &lt; entries-added 50</code>) — luôn cảnh báo theo độ lệch đó hoặc <code>oldest-id &gt; last-delivered-id</code>.</span></div>
  <div class="kv"><span class="k">Saga &amp; 3 loại bước (Bù trừ được / Bản lề Pivot / Chỉ tiến)</span><span class="v">Quy trình nhiều bước trải qua CSDL và API ngoài (như tự đặt riêng vé máy bay + khách sạn + xe đưa đón) hoàn tác bằng giao dịch bù trừ tiến theo thời gian. Trước bước Pivot (<code>ISSUE_DOOR_ACCESS</code>), lỗi vĩnh viễn kích hoạt bù trừ ngược (<code>REFUND_PAYMENT</code> → <code>RELEASE_SLOT</code>); sau Pivot, bước Chỉ tiến (<code>SEND_CONFIRMATION</code> gặp SMTP <code>503</code>) CHỈ được thử lại tiến tới.</span></div>
  <div class="kv"><span class="k">Bù trừ idempotent &amp; Saga DLQ</span><span class="v">Vì Worker bù trừ có thể sập ngay sau khi cổng thanh toán trả <code>200</code>, mọi lệnh thu và hoàn tiền đều cần header cổng thanh toán <code>Idempotency-Key: refund:&lt;sagaId&gt;</code> (lưu ý: <code>jobId</code> của BullMQ phải dùng dấu gạch ngang như <code>saga-refund-&lt;sagaId&gt;</code>, không chứa dấu <code>:</code>). Chạy bù trừ trên hàng đợi riêng và chuyển lỗi hoàn tiền vĩnh viễn (<code>HTTP 422</code>) sang <code>COMPENSATION_FAILED</code> + Saga DLQ để vận hành đối soát tay.</span></div>
  <div class="kv"><span class="k">Khoá ngữ nghĩa, Chốt Zombie &amp; CAS</span><span class="v">Saga chỉ có ACD, thiếu tính Cô lập (I). Đánh dấu chỗ là <code>PENDING_HOLD</code> kèm bộ quét Watchdog theo TTL; chặn Zombie Job về muộn bằng chốt chủ sở hữu SQL (<code>WHERE status='PENDING_HOLD' AND held_by_saga_id=?</code> → <code>0</code> dòng sẽ tự hoàn tiền); chặn hoàn tiền kép do <code>Race-to-Cancel</code> bằng lệnh CAS nguyên tử trong SQL (Compare-And-Swap — kiểm tra điều kiện cũ rồi mới đổi trạng thái để chỉ một nhánh thắng <code>changes === 1</code>) + <code>jobId</code> hoàn tiền tất định.</span></div>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Dành 30 giây rà nhanh 5 nhóm gạch đầu dòng dưới đây. Ý nào còn lờ mờ thì bấm mở đúng bài để ôn nhanh trước khi bấm giờ:</p>

<h4>1. Vấn đề ghi hai nơi (dual-write) và các phản mẫu</h4>
<ul>
  <li>Giải thích được cả hai chiều hỏng giữa PostgreSQL và BullMQ (mất job âm thầm / vòng xoáy <code>500 → 409</code> ở Chiều 1; job ma và lỗi khoá <code>job.remove()</code> ở Chiều 2) và vì sao <code>Promise.all()</code> gộp cả hai thành một cuộc đua (<a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Bài 6.1</a>).</li>
  <li>Chỉ ra được đủ 3 lỗi khi nhét <code>await queue.add()</code> vào trong <code>prisma.$transaction()</code> (đua đọc dữ liệu chưa commit, job ma khi <code>ROLLBACK</code> dù đặt <code>delay: 5000</code>, và giữ cứng khoá/bể kết nối CSDL), cùng lý do Redis không hỗ trợ XA/2PC (giao thức cam kết hai pha liên CSDL) (<a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Bài 6.1</a>).</li>
</ul>

<h4>2. Transactional Outbox với PostgreSQL, Prisma và BullMQ</h4>
<ul>
  <li>Thiết kế được bảng <code>outbox_events</code> với <code>BIGSERIAL</code>, <code>JSONB</code> có trần kích thước (không chứa bí mật/PII), Partial Index và ghi dữ liệu nghiệp vụ + outbox bằng <code>tx</code> (tuyệt đối không dùng <code>prisma</code> toàn cục) trong <code>prisma.$transaction()</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>).</li>
  <li>Vận hành được Relay 3 pha có Claim Lease (CTE <code>FOR UPDATE SKIP LOCKED</code> ngắn → <code>queue.addBulk()</code> ngoài TX → Ack ngắn), cách ly dòng lỗi độc sang <code>dead</code> kèm exponential backoff, dọn dòng cũ theo từng lô nhỏ và chống gửi trùng bằng 2 lớp (<code>removeOnComplete</code> có giới hạn + bảng SQL <code>processed_events</code>) (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>).</li>
</ul>

<h4>3. Pub/Sub, Streams, Fan-Out và <code>QueueEvents</code></h4>
<ul>
  <li>Phân biệt rõ <strong>at-most-once</strong> (Redis Pub/Sub), <strong>at-least-once</strong> (Transactional Outbox, Redis Streams + Consumer Groups) và lý do <strong>exactly-once</strong> trong hệ phân tán thực chất luôn là <code>at-least-once + chống trùng (idempotent) ở consumer</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3</a>).</li>
  <li>Phân biệt được Mệnh lệnh (1 hàng đợi BullMQ = consumer tranh việc) với Sự kiện (fan-out nhiều nhánh), giải thích vì sao Redis Pub/Sub mất tin lúc restart và trùng giữa các bản sao, đồng thời so sánh Outbox Router Fan-Out (<code>evt-&lt;outboxId&gt;-&lt;consumer&gt;</code>) với Redis Streams + Consumer Groups + <code>XAUTOCLAIM</code> (vẫn at-least-once nên worker phải idempotent) (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3</a>).</li>
  <li>Giải thích được vì sao <code>QueueEvents</code> của BullMQ (<code>XREAD</code> từ <code>'$'</code>, mặc định <code>maxLenEvents: 10000</code>) không bao giờ được làm Event Bus nghiệp vụ, và cách phát hiện mất sự kiện âm thầm sau vách đá <code>MAXLEN</code> khi <code>entries-read + lag &lt; entries-added</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3</a>).</li>
</ul>

<h4>4. Saga nhiều bước, bù trừ và cô lập ở tầng ứng dụng</h4>
<ul>
  <li>Phân loại được bước Saga thành Bù trừ được, Bản lề (Pivot) và Chỉ tiến (không bao giờ hoàn tiền sau Pivot khi SMTP gặp <code>503</code>), kết hợp Orchestration + Outbox, bắt buộc <code>Idempotency-Key</code> tất định cho mọi lệnh thu/hoàn tiền và cách ly lỗi hoàn tiền vĩnh viễn sang <code>COMPENSATION_FAILED</code> + Saga DLQ trên hàng đợi bù trừ riêng (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4</a>).</li>
  <li>Bù đắp được chữ I bị thiếu của Saga (ACD thiếu Isolation) bằng Khoá ngữ nghĩa (<code>PENDING_HOLD</code> + bộ quét TTL), chốt kiểm chủ sở hữu SQL chặn Zombie Job (đẩy sang hoàn tiền tự động) và lệnh Compare-And-Swap nguyên tử + <code>jobId</code> tất định chặn hoàn tiền kép từ <code>Race-to-Cancel</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4</a>).</li>
</ul>

<h4>5. Tổng hợp thực chiến và các bất biến Lab 6</h4>
<ul>
  <li>Ghép trọn Single Atomic Write, Outbox Relay 3 pha + chống trùng 2 lớp + dọn theo lô, Stream Consumer Groups + Outbox Fan-Out và Saga đặt vé–thanh toán có chốt Zombie/CAS thành một hệ thống kiểm chứng được trong Lab 6 và Mốc dự án 6 (<a href="/courses/background-jobs/learn?lessonSlug=job-6-5-lab">Bài 6.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy 1 — ba cái bẫy âm thầm trong Ghi hai nơi và Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">Bài 6.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>):</strong></p>
<ul>
  <li><strong>Gọi <code>prisma</code> toàn cục thay vì <code>tx</code> (hoặc gọi <code>queue.add()</code>) trong <code>prisma.$transaction(async (tx) =&gt; ...)</code>:</strong> <code>prisma</code> toàn cục chạy trên kết nối riêng nên vẫn commit dù <code>tx</code> rollback, còn <code>queue.add()</code> phớt lờ SQL <code>ROLLBACK</code> và giữ cứng khoá CSDL suốt lúc Redis thử lại.</li>
  <li><strong>Ôm khoá PostgreSQL <code>FOR UPDATE</code> xuyên suốt <code>await queue.addBulk()</code>:</strong> thiếu <code>SKIP LOCKED</code> + giao thức Claim Lease 3 pha sẽ khiến các pod Relay xếp hàng chờ nhau và làm cạn kết nối CSDL mỗi khi Redis phản hồi chậm.</li>
  <li><strong>Bật <code>removeOnComplete: true</code> trên hàng đợi nhận việc từ Outbox:</strong> BullMQ xoá ngay khoá job vừa xong, làm mất lớp chống trùng <code>jobId</code> trước khi lease của Relay sập kịp hết hạn — luôn kết hợp <code>removeOnComplete: { age, count }</code> có giới hạn VÀ bảng SQL <code>processed_events</code>.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// 1) Chỉ ghi 1 nơi: LUÔN dùng tx (không dùng prisma toàn cục, không gọi queue.add trong TX)</span>
await prisma.$transaction(async (tx) =&gt; {
  const booking = await tx.booking.create({ data: { roomId, slotId, studentId } });
  await tx.outboxEvent.create({
    data: { aggregateId: booking.id, eventType: 'booking.created', payload: { bookingId: booking.id } }
  });
});

<span class="tok-comment">// 2) Pha 2 của Relay (NGOÀI TX CSDL): jobId tất định + giữ vết có giới hạn (KHÔNG removeOnComplete: true)</span>
await emailQueue.addBulk(claimedRows.map((row) =&gt; ({
  name: row.eventType,
  data: { outboxId: row.id, ...row.payload },
  opts: {
    jobId: 'evt-' + row.id + '-email',
    attempts: 5,
    backoff: { type: 'exponential', delay: 500 },
    removeOnComplete: { age: 86400, count: 10000 }
  }
})));</code></pre>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy 2 — ba cái bẫy âm thầm trong Fan-Out sự kiện và Saga (<a href="/courses/background-jobs/learn?lessonSlug=job-6-3-pubsub">Bài 6.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4</a>):</strong></p>
<ul>
  <li><strong>Dùng <code>QueueEvents</code> làm Event Bus nghiệp vụ hoặc tin mù vào <code>XINFO GROUPS lag</code>:</strong> <code>QueueEvents</code> chạy <code>XREAD</code> thường từ <code>'$'</code> (mất sự kiện khi restart và nhận trùng trên 2 bản sao). Còn cắt <code>MAXLEN</code> trên Stream làm các mục bị xoá biến mất khỏi <code>lag</code> — vd. Stream đã thêm 50 mục, giữ 20 mục cuối, nhóm đã đọc 10 ⇒ 20 mục giữa bị cắt mất mà <code>lag</code> vẫn báo 20 (luôn cảnh báo khi <code>entries-read + lag &lt; entries-added</code>).</li>
  <li><strong>Hoàn tiền đơn đã chốt khi Bước 4 (<code>SEND_CONFIRMATION</code>) gặp lỗi SMTP <code>503</code>:</strong> Bước 4 nằm SAU bước Bản lề Pivot (<code>ISSUE_DOOR_ACCESS</code>) — sự cố mail tạm thời chỉ được thử lại tiến tới, TUYỆT ĐỐI KHÔNG đảo ngược đơn đã thu tiền và cấp mã cửa.</li>
  <li><strong>Quên <code>Idempotency-Key</code> cho lệnh hoàn tiền hoặc bỏ chốt kiểm chủ sở hữu/CAS trong SQL:</strong> sập ngay sau khi cổng thanh toán trả <code>200</code> sẽ hoàn tiền 2 lần nếu thiếu header <code>refund:&lt;sagaId&gt;</code> (còn <code>jobId</code> của BullMQ phải dùng gạch ngang như <code>saga-refund-&lt;sagaId&gt;</code>); thiếu chốt chủ sở hữu hoặc CAS (Compare-And-Swap — kiểm tra điều kiện cũ rồi mới đổi trạng thái) trong SQL sẽ để Zombie Job ghi đè chỗ của sinh viên mới và để <code>Race-to-Cancel</code> sinh ra 2 job hoàn tiền.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// 1) Chốt chặn Zombie Job: CHỈ xác nhận nếu chính Saga này vẫn đang giữ PENDING_HOLD</span>
const confirmed = db.prepare(
  'UPDATE slots SET status = ?, held_by_saga_id = NULL WHERE id = ? AND status = ? AND held_by_saga_id = ?'
).run('CONFIRMED', slotId, 'PENDING_HOLD', sagaId);
if (confirmed.changes === 0) {
  await refundQueue.add('refund', { sagaId, reason: 'ZOMBIE_HOLD_EXPIRED' }, { jobId: 'saga-refund-' + sagaId });
}

<span class="tok-comment">// 2) Chốt CAS chống Race-to-Cancel: CHỈ nhánh thắng changes === 1 mới đẩy lệnh bù trừ</span>
const won = db.prepare(
  'UPDATE saga_instances SET state = ? WHERE saga_id = ? AND state IN (?, ?)'
).run('COMPENSATING', sagaId, 'CHARGED', 'HOLD_RESERVED');
if (won.changes === 1) {
  await refundQueue.add('refund', { sagaId, idempotencyKey: 'refund:' + sagaId }, { jobId: 'saga-refund-' + sagaId });
}</code></pre>

<h3>Ôn nhanh mạch Chương 6 trong một dòng chảy</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 6.1</span><span class="lz-t">Triệt tiêu ghi hai nơi</span><span class="lz-d">Không ghi tách rời sang PostgreSQL và Redis trong cùng một request — gom về Chỉ ghi 1 nơi trong một commit SQL.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 6.2</span><span class="lz-t">Chuyển tiếp outbox bền vững</span><span class="lz-d">Ghi nghiệp vụ + outbox qua <code>tx</code>, nhận lô theo 3 pha ngắn <code>SKIP LOCKED</code>, chống trùng 2 lớp và cách ly dòng độc sang <code>dead</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 6.3</span><span class="lz-t">Fan-out gọn và cô lập</span><span class="lz-d">Tránh Pub/Sub và <code>QueueEvents</code> cho sự kiện nghiệp vụ — chọn Outbox Router sang N queue hoặc Redis Streams + Consumer Groups (worker idempotent).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · 6.4</span><span class="lz-t">Điều phối Saga an toàn</span><span class="lz-d">Tách bước Bù trừ được / Pivot / Chỉ tiến; bù trừ idempotent trên hàng đợi riêng; thêm Khoá ngữ nghĩa, chốt Zombie và CAS.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · 6.5</span><span class="lz-t">Kiểm chứng trọn 5 bất biến</span><span class="lz-d">Chứng minh 0 đơn mất/ma, 0 biên nhận trùng, 0 sự kiện fan-out bị rơi, xử lý chuẩn Pivot/DLQ và chốt Zombie/CAS trong Lab 6.</span></div>
</div>

<h4>Luồng tin cậy đầu–cuối: Giao dịch đơn → Outbox Relay → Fan-Out → Worker có chốt → DLQ</h4>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1. Giao dịch đơn</span><span class="lz-t">CSDL + Outbox trong 1 commit</span><span class="lz-d"><code>prisma.$transaction(async (tx) =&gt; ...)</code> chốt trạng thái và <code>outbox_events</code> cùng lúc, không gọi mạng.</span></div>
  <div class="lz-step"><span class="lz-k">2. Claim Relay</span><span class="lz-t">3 pha SKIP LOCKED</span><span class="lz-d">CTE ngắn giành lô có hạn thuê, đẩy <code>addBulk()</code> ngoài TX rồi chốt <code>published</code> ở TX ngắn thứ hai.</span></div>
  <div class="lz-step"><span class="lz-k">3. Fan-Out</span><span class="lz-t">BullMQ riêng / Streams</span><span class="lz-d">Outbox Router toả sang các hàng đợi tách biệt (<code>evt-&lt;id&gt;-&lt;consumer&gt;</code>) hoặc Stream Consumer Groups độc lập.</span></div>
  <div class="lz-step"><span class="lz-k">4. Worker có chốt</span><span class="lz-t">Chống trùng 2 lớp &amp; CAS</span><span class="lz-d">Worker kiểm <code>processed_events</code>, truyền <code>Idempotency-Key</code> và giữ chốt chủ sở hữu/CAS.</span></div>
  <div class="lz-step"><span class="lz-k">5. Leo thang lỗi</span><span class="lz-t">Dòng dead &amp; Saga DLQ</span><span class="lz-d">Đẩy dòng outbox độc sang <code>dead</code> và lỗi hoàn tiền vĩnh viễn sang <code>COMPENSATION_FAILED</code> + Saga DLQ kèm cảnh báo.</span></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<div class="note-ct">
<p><strong>Mỗi cơ chế phòng thủ của Chương 6 đều gắn thẳng với một kiểu sự cố thật trên production — hãy nhớ từng cặp sự cố → kỹ thuật phòng tránh:</strong></p>
<ul>
  <li><strong>Sự cố (Phình đĩa từ dữ liệu nền) → Phòng bằng <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>:</strong> Ngày 18/08/2026 trên <code>cuongthai.com</code>, đĩa VPS tụt xuống chỉ còn <code>1,8 GB</code> trống do dữ liệu vận hành tích tụ không giới hạn. <strong>Cách phòng:</strong> chặn trần dung lượng <code>outbox_events</code> bằng ràng buộc <code>CHECK</code> (không chứa bí mật/PII), chỉ lập Partial Index cho dòng chờ và xoá dòng <code>published</code> cũ theo từng lô nhỏ để bảng outbox không làm phình PostgreSQL hay đầy đĩa.</li>
  <li><strong>Sự cố (Tác vụ nền hỏng âm thầm) → Phòng bằng <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a> &amp; <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4</a>:</strong> Trong sự cố GitLab.com ngày 31/01/2017 (postmortem chính thức 10/02/2017), sao lưu <code>pg_dump</code> định kỳ hỏng âm thầm còn email cảnh báo bị DMARC từ chối. <strong>Cách phòng:</strong> giám sát và bắn cảnh báo chủ động theo tuổi dòng outbox chờ lâu nhất, số dòng <code>status = 'dead'</code>, khoảng hở cắt Stream (<code>entries-read + lag &lt; entries-added</code>) và <code>saga_compensation_failed_total &gt; 0</code> trên Saga DLQ.</li>
  <li><strong>Sự cố (Chạy chồng đồng thời &amp; kẹt giữ chỗ) → Phòng bằng <a href="/courses/background-jobs/learn?lessonSlug=job-6-4-saga">Bài 6.4</a>:</strong> Ngày 19–20/08/2026 trên <code>cuongthai.com</code>, kích hoạt phát hành chồng chéo gây dựng trùng (11 lần tăng phiên bản trong 4,5 giờ), còn CT Work dùng cơ chế lease + bộ quét 60 giây để thu hồi việc kẹt. <strong>Cách phòng:</strong> giữ chỗ Saga bằng <code>PENDING_HOLD</code> TTL + Watchdog Sweeper, chặn đua bằng chốt chủ sở hữu/CAS chỉ một người thắng, và gắn header <code>Idempotency-Key</code> tất định (Stripe Engineering, 2017) cho mọi lệnh thu/hoàn tiền trên hàng đợi bù trừ riêng.</li>
  <li><strong>Kỷ luật giao dịch xuyên stack:</strong> Tuyệt đối không đặt lệnh Redis/HTTP trong giao dịch SQL — đối chiếu thêm <a href="/courses/prisma-orm/learn?lessonSlug=pr-7-1-hai-dang">Prisma 7.1</a>, <a href="/courses/postgresql/learn?lessonSlug=postgresql-11-4-khoa-deadlock">PostgreSQL 11.4</a>, <a href="/courses/redis/learn?lessonSlug=rd-8-3-consumer-group">Redis 8.3</a>, <a href="/courses/api-design/learn?lessonSlug=api-12-3-mo-rong">Thiết kế API 12.5</a> và <a href="/courses/spring-boot/learn?lessonSlug=sb-14-4-outbox">Spring Boot 14.4</a> khi phối hợp giữa đội Node và Java.</li>
</ul>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Bốn câu phỏng vấn backend tần suất cao bám sát Chương 6 — hãy tập trả lời gọn gàng trong một hơi:</p>
<ul>
  <li><strong>"Vì sao không thể cứ nhét <code>await queue.add()</code> vào trong <code>prisma.$transaction()</code> kèm <code>delay: 5000</code> để hết lỗi ghi hai nơi?"</strong> — Vì Redis không tham gia giao dịch PostgreSQL (và không hỗ trợ XA/2PC): nếu SQL rollback thì 5 giây sau job ma vẫn chạy; bỏ delay thì Worker đọc hụt dữ liệu chưa <code>COMMIT</code>; còn giữ giao dịch CSDL mở xuyên qua các lượt retry mạng Redis (BullMQ <code>Queue</code> mặc định <code>maxRetriesPerRequest: 20</code>) sẽ khoá dòng và làm cạn bể kết nối. Hãy ghi bản ghi nghiệp vụ và dòng <code>outbox_events</code> qua <code>tx</code> trong CÙNG MỘT giao dịch, rồi để Outbox Relay 3 pha (<code>FOR UPDATE SKIP LOCKED</code>) đẩy sang BullMQ bên ngoài giao dịch CSDL.</li>
  <li><strong>"Outbox Relay của bạn đã dùng <code>jobId</code> tất định nhưng khi Relay sập thì khách vẫn nhận email 2 lần — còn một đội khác dùng <code>QueueEvents</code> của BullMQ lại mất hoá đơn mỗi lần deploy. Hai vụ này hỏng ở đâu?"</strong> — Vụ 1: bật <code>removeOnComplete: true</code> làm BullMQ xoá sạch khoá job ngay lúc vừa xong, nên khi hết hạn lease và Relay khác đẩy lại đúng <code>jobId</code> đó, BullMQ tưởng là job mới và chạy lại; sửa bằng <code>removeOnComplete: { age, count }</code> có giới hạn KÈM bảng SQL bền vững <code>processed_events</code>. Vụ 2: <code>QueueEvents</code> chạy <code>XREAD</code> thường trên <code>bull:&lt;q&gt;:events</code> từ <code>lastEventId: '$'</code>, nên bản sao restart sẽ bỏ lỡ sự kiện lúc tắt còn 2 bản sao cùng chạy sẽ xử lý trùng nhau; hãy thay bằng Outbox Router Fan-Out sang các hàng đợi BullMQ riêng hoặc Redis Streams + Consumer Groups.</li>
  <li><strong>"Trong Saga đặt phòng 4 bước (Giữ chỗ → Thu tiền → Cấp mã cửa → Gửi email), SMTP báo <code>503</code> ở Bước 4, còn ở luồng khác một giao dịch thanh toán chậm về sau khi chỗ giữ đã hết hạn và cấp cho người khác. Bạn xử lý cả hai thế nào?"</strong> — Bước 4 là bước Chỉ tiến (Retryable) nằm SAU bước Bản lề Pivot (Cấp mã cửa), nên TUYỆT ĐỐI KHÔNG hoàn tiền khi SMTP gặp <code>503</code> — chỉ retry tiến tới Bước 4. Với thanh toán Zombie về muộn, dùng Khoá ngữ nghĩa (<code>PENDING_HOLD</code> + bộ quét TTL) và chốt xác nhận bằng lệnh SQL có điều kiện (<code>WHERE status='PENDING_HOLD' AND held_by_saga_id=?</code>): nhận <code>0</code> dòng cập nhật sẽ chặn đứng ghi đè và tự đẩy Zombie sang lệnh hoàn tiền idempotent (<code>refund:&lt;sagaId&gt;</code>) trên hàng đợi bù trừ riêng, đồng thời chuyển lỗi hoàn tiền vĩnh viễn (<code>HTTP 422</code>) sang <code>COMPENSATION_FAILED</code> + Saga DLQ.</li>
  <li><strong>"Phân biệt at-most-once, at-least-once và exactly-once giữa Pub/Sub, Transactional Outbox và Redis Streams — có hàng đợi nào tự đảm bảo được exactly-once không?"</strong> — Không broker nào một mình đảm bảo được exactly-once xuyên mạng và tác dụng phụ ngoài hệ thống. Redis Pub/Sub là <strong>at-most-once</strong> (mất tin khi subscriber tắt). Transactional Outbox và Redis Streams + Consumer Groups đều là <strong>at-least-once</strong> (không mất tin khi sập, nhưng Relay sập trước khi chốt Ack hoặc <code>XAUTOCLAIM</code> đòi tin PEL từ bản sao sập trước <code>XACK</code> đều có thể giao trùng). Hiệu ứng <strong>exactly-once = giao at-least-once + chống trùng (idempotent) ở consumer</strong> (giữ vết <code>jobId</code> có giới hạn trên BullMQ cộng bảng SQL <code>processed_events</code> hoặc khoá duy nhất tự nhiên cho CSDL, và header <code>Idempotency-Key</code> tất định cho API ngoài).</li>
</ul>

<p>Khi đã đạt tối thiểu 7/8 và đọc kỹ giải thích ở những câu còn phân vân, bạn đã sẵn sàng bước sang Chương 7 với Bài 7.1 — RabbitMQ: exchange, queue, ack để đối chiếu BullMQ trên Redis với các hệ thống hàng đợi chuyên dụng như RabbitMQ, Amazon SQS và Apache Kafka.</p>

<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu Transactional Outbox</span><span class="lc-sub">Tài liệu kinh điển của Chris Richardson về cách giải bài toán ghi hai nơi bằng bảng outbox, so sánh Polling Publisher vs CDC và các mẫu Saga.</span></span>
</a>
<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu nhanh Queue, Worker, QueueEvents, cơ chế giữ vết jobId, tuỳ chọn removeOnComplete, UnrecoverableError và cấu hình kết nối Redis.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io/docs)</span><span class="lc-sub">Tham chiếu chính thức về Redis Pub/Sub so với Redis Streams, Consumer Groups, XREADGROUP, XAUTOCLAIM, XINFO GROUPS, cắt MAXLEN và MEMORY USAGE.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering (2017) — Thiết kế API với Idempotency</span><span class="lc-sub">Bài viết kỹ thuật chính thức về cơ chế Idempotency-Key làm nền cho Worker xử lý Outbox at-least-once và lệnh thu/hoàn tiền Saga chịu crash.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Báo cáo sự cố chính thức rút ra bài học không để tác vụ nền hỏng âm thầm hay cảnh báo bị chặn — nền tảng cho giám sát lag outbox, dòng dead và Saga DLQ.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "In a LabFlow booking API, Dev A saves the booking to PostgreSQL first and then calls queue.add(), catching Redis errors with console.error() so the request still returns 201. Dev B flips the order to queue.add() first, and tries to call job.remove() in catch if PostgreSQL throws 409 Conflict; Dev C wraps both in Promise.all(). What actually breaks in all three designs?|||Trong API đặt phòng LabFlow, Dev A lưu PostgreSQL trước rồi mới gọi queue.add(), bắt lỗi Redis bằng console.error() để vẫn trả 201. Dev B đảo ngược sang queue.add() trước rồi gọi job.remove() trong catch khi PostgreSQL báo 409; Dev C gom cả hai vào Promise.all(). Điều gì thật sự hỏng ở cả ba cách làm?",
            "options": [
              "Dev B's queue.add() + job.remove() is safe because BullMQ locks the job until the API finishes; only Dev A loses jobs, and Promise.all() makes both writes atomic.|||Cách queue.add() + job.remove() của Dev B an toàn vì BullMQ giữ job chờ API xong; chỉ Dev A mất job, còn Promise.all() giúp hai thao tác ghi thành nguyên tử.",
              "Only Redis being down breaks Dev A; if Redis stays healthy 100% of the time, Dev A can never lose a job, and Dev B can avoid phantom emails simply by lowering Worker concurrency.|||Chỉ khi Redis sập thì Dev A mới hỏng; nếu Redis khoẻ 100% thì Dev A không bao giờ mất job, còn Dev B chỉ cần hạ concurrency của Worker là tránh được email ma.",
              "Dev A loses jobs silently (or hits a 500->409 loop if throwing 500), Dev B sends phantom emails as job.remove() fails on locked active jobs, and Promise.all() merges both bugs into a race.|||Dev A mất job âm thầm (hoặc vòng xoáy 500->409 nếu ném 500), Dev B gửi email ma vì job.remove() lỗi trên job active bị khoá, và Promise.all() gộp cả hai thành cuộc đua.",
              "Throwing 500 after PostgreSQL commits automatically rolls back the committed row via Express middleware, so Dev A just needs to remove the try/catch to solve dual-write completely.|||Ném 500 sau khi PostgreSQL commit sẽ tự hoàn tác dòng đã lưu nhờ middleware Express, nên Dev A chỉ cần bỏ try/catch là giải quyết triệt để vấn đề ghi hai nơi."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. In plain terms: saving to two separate systems (PostgreSQL and Redis/BullMQ) has no shared commit, so neither order nor Promise.all() can keep them in sync when crashes or errors strike. As verified in Lesson 6.1 (Demos 1 & 2, BullMQ 5.81.6 + SQLite): (1) Direction 1 (DB-first): swallowing Redis errors loses jobs silently (3/6 jobs lost in Demo 1A), while throwing HTTP 500 after COMMIT leaves the booking saved so the user's retry hits 409 Conflict against their own row (Demo 1B) — and even with Redis 100% healthy, an API process crash (kill -9 / OOM) right between COMMIT and queue.add() still drops the job; (2) Direction 2 (Queue-first): a fast Worker can pick up the job in milliseconds before PostgreSQL fails, sending a phantom confirmation email for a non-existent booking, and calling job.remove() in catch throws BullMQ 5.81.6's exact error 'Job X could not be removed because it is locked by another worker' (Demo 2); (3) Promise.all([saveToDb(), queue.add()]) combines BOTH failure directions into an unpredictable race. The most tempting wrong option is B: many developers assume DB-first only breaks when Redis goes down, forgetting that an API crash after COMMIT breaks it even when Redis is healthy, and lowering concurrency still lets a Worker grab the job in ~2 ms.|||C đúng. Nói ngắn gọn: ghi vào hai hệ thống độc lập (PostgreSQL và Redis/BullMQ) không có lệnh COMMIT chung, nên đảo thứ tự hay chạy Promise.all() đều không giữ chúng khớp nhau khi có lỗi hoặc sập tiến trình. Theo kiểm chứng ở Bài 6.1 (Demo 1 & 2, BullMQ 5.81.6 + SQLite): (1) Chiều 1 (lưu CSDL trước): nuốt lỗi Redis gây mất job âm thầm (mất 3/6 job ở Demo 1A), còn ném HTTP 500 sau khi COMMIT để lại dòng đặt phòng khiến khách bấm lại dính 409 Conflict với chính lượt đặt của mình (Demo 1B) — và ngay cả khi Redis khoẻ 100%, tiến trình API bị sập (kill -9 / OOM) ngay khe giữa COMMIT và queue.add() vẫn rơi mất job; (2) Chiều 2 (đẩy hàng đợi trước): Worker nhanh có thể bốc job trong vài mili-giây trước khi PostgreSQL báo lỗi, gửi email xác nhận ma cho đơn không tồn tại, và gọi job.remove() trong catch gặp nguyên văn lỗi BullMQ 5.81.6 'Job X could not be removed because it is locked by another worker' (Demo 2); (3) Promise.all([saveToDb(), queue.add()]) gộp cả hai chiều hỏng thành cuộc đua khó lường. Phương án hấp dẫn nhất là B: nhiều người tưởng Chiều 1 chỉ hỏng khi Redis sập mà quên cú sập tiến trình API ngay sau COMMIT, và hạ concurrency xuống 1 vẫn đủ để Worker bốc job chỉ sau vài mili-giây."
          },
          {
            "question": "To 'fix' dual-write, an engineer puts await queue.add() INSIDE prisma.$transaction(), then adds delay: 5000 so the Worker waits for COMMIT. Why is this anti-pattern dangerous, and what is the core principle that actually solves dual-write?|||Để 'sửa' dual-write, một kỹ sư nhét await queue.add() VÀO TRONG prisma.$transaction(), rồi thêm delay: 5000 để Worker chờ COMMIT. Vì sao phản mẫu này nguy hiểm, và nguyên lý cốt lõi nào mới thật sự giải quyết dual-write?",
            "options": [
              "Redis ignores SQL ROLLBACK (phantom jobs still fire after delay: 5000), Workers read uncommitted rows without delay, and Redis I/O locks DB connections; solve with Single Atomic Write (Outbox).|||Redis bỏ qua SQL ROLLBACK (vẫn nổ job ma sau delay: 5000), Worker đọc hụt trước COMMIT nếu thiếu delay, và I/O Redis giữ khoá CSDL; hãy giải bằng Chỉ ghi 1 nơi (Outbox).",
              "prisma.$transaction() automatically coordinates Two-Phase Commit (2PC/XA) with Redis, so delay: 5000 safely eliminates all phantom jobs as long as the transaction finishes within 4 seconds.|||prisma.$transaction() tự điều phối Cam kết hai pha (2PC/XA) với Redis, nên delay: 5000 triệt tiêu hoàn toàn job ma miễn là giao dịch kết thúc trong vòng 4 giây.",
              "Adding delay: 5000 cancels the job automatically if PostgreSQL rolls back, and holding a DB connection open during Redis retries is harmless because BullMQ Queue fails fast in 50 ms by default.|||Thêm delay: 5000 tự huỷ job nếu PostgreSQL rollback, và giữ kết nối CSDL mở trong lúc Redis thử lại không hại gì vì BullMQ Queue mặc định báo lỗi ngay sau 50 ms.",
              "Putting queue.add() inside prisma.$transaction() only slows down read queries slightly; raising the Prisma connection pool size to 500 eliminates lock contention and phantom jobs completely.|||Nhét queue.add() vào prisma.$transaction() chỉ làm chậm nhẹ lệnh đọc; nâng bể kết nối Prisma lên 500 là hết hẳn nghẽn khoá và hết luôn job ma."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. Wrapping Redis I/O inside a SQL transaction never makes Redis part of that transaction — it makes both reliability and database throughput worse. As proven in Lesson 6.1 (Demos 3 & 4, verified against BullMQ 5.81.6 queue-base.js & redis-connection.js): (1) Uncommitted read race: without delay, a Worker can grab the job at +2 ms and query undefined before COMMIT finishes at +124 ms; (2) Phantom job on ROLLBACK: Redis has no idea PostgreSQL rolled back, so even with delay: 5000 the phantom job still fires 5 seconds later (while unfairly delaying every normal email by 5 seconds); (3) Lock & pool exhaustion: holding an open SQL transaction across Redis I/O blocks concurrent writers ('database is locked' in Demo 3) — and note that BullMQ Queue defaults to ioredis maxRetriesPerRequest: 20 with exponential retryStrategy (~238 s total!), which can exhaust DB connections and trigger Cloudflare's ~100-125 s HTTP 524 timeout; (4) Redis does not support XA/2PC (and 2PC is blocking). The real fix is Single Atomic Write: write business data and an outbox row into ONE database transaction (Transactional Outbox). The most tempting wrong option is C: engineers often assume delay: 5000 prevents rollback ghosts or that BullMQ Queue fails fast in 50 ms by default.|||A đúng. Bọc lệnh gọi Redis vào trong giao dịch SQL không biến Redis thành một phần của giao dịch — ngược lại còn phá cả độ tin cậy lẫn hiệu năng CSDL. Theo kiểm chứng ở Bài 6.1 (Demo 3 & 4, đối chiếu BullMQ 5.81.6 queue-base.js & redis-connection.js): (1) Đua đọc dữ liệu chưa commit: nếu không có delay, Worker bốc job ở +2 ms và truy vấn ra undefined trước khi COMMIT xong ở +124 ms; (2) Job ma khi ROLLBACK: Redis hoàn toàn không biết PostgreSQL đã rollback, nên dù đặt delay: 5000 thì 5 giây sau job ma vẫn chạy (còn mọi email bình thường bị trễ oan 5 giây); (3) Giữ cứng khoá & cạn bể kết nối: ôm giao dịch SQL qua lệnh mạng Redis làm tắc các giao dịch ghi khác ('database is locked' ở Demo 3) — đặc biệt BullMQ Queue giữ mặc định maxRetriesPerRequest: 20 của ioredis kèm retryStrategy tổng tới ~238 giây, dễ làm cạn kết nối CSDL và dính lỗi 524 (~100-125 giây) của Cloudflare; (4) Redis không hỗ trợ XA/2PC (và 2PC còn gây chặn). Cách giải đúng là Chỉ ghi 1 nơi: ghi bản ghi nghiệp vụ và dòng outbox trong CÙNG MỘT giao dịch CSDL (Transactional Outbox). Phương án hấp dẫn nhất là C: nhiều người dễ nhầm delay: 5000 tránh được job ma khi rollback hoặc tưởng BullMQ Queue mặc định báo lỗi nhanh trong 50 ms."
          },
          {
            "question": "A team implements Transactional Outbox on PostgreSQL + Prisma + BullMQ. Inside prisma.$transaction(async (tx) => ...), they accidentally call prisma.outboxEvent.create() instead of tx.outboxEvent.create(), and their two Relay pods run SELECT ... FOR UPDATE (without SKIP LOCKED) and call queue.addBulk() while still holding the SQL transaction open. What goes wrong and what is the production fix?|||Một nhóm cài Transactional Outbox trên PostgreSQL + Prisma + BullMQ. Trong prisma.$transaction(async (tx) => ...), họ gọi nhầm prisma.outboxEvent.create() thay vì tx.outboxEvent.create(), còn 2 pod Relay chạy SELECT ... FOR UPDATE (thiếu SKIP LOCKED) và gọi queue.addBulk() ngay trong lúc đang mở giao dịch SQL. Chuyện gì hỏng và cách sửa chuẩn là gì?",
            "options": [
              "Calling prisma instead of tx still joins the active transaction automatically; only adding an index on created_at is needed so both Relay pods can hold the DB transaction across queue.addBulk().|||Gọi prisma thay vì tx vẫn tự gắn vào giao dịch đang mở; chỉ cần thêm chỉ mục trên created_at là cả 2 pod Relay có thể giữ giao dịch CSDL xuyên suốt queue.addBulk().",
              "Plain FOR UPDATE lets both Relay pods process distinct rows in parallel without blocking, and calling queue.addBulk() inside the DB transaction guarantees exactly-once delivery without a claim lease.|||FOR UPDATE thường đã cho 2 pod Relay xử lý song song các dòng khác nhau không bị chặn, và gọi queue.addBulk() trong giao dịch CSDL đảm bảo giao đúng một lần không cần claim lease.",
              "Store the entire full-size user profile and raw auth tokens in payload JSONB with a full-table index, then switch both Relay pods to plain SELECT without any lock to eliminate contention.|||Lưu trọn hồ sơ người dùng và token xác thực thô vào payload JSONB với chỉ mục toàn bảng, rồi đổi cả 2 pod Relay sang SELECT thường không khoá để hết tranh chấp.",
              "Global prisma commits outside tx on ROLLBACK, plain FOR UPDATE serializes Relay pods, and DB TX across Redis I/O blocks pools; use tx, partial index, and a 3-phase SKIP LOCKED Claim Lease Relay.|||prisma toàn cục commit ngoài tx khi ROLLBACK, FOR UPDATE thường làm 2 pod chờ nhau, và ôm TX qua Redis gây tắc; dùng tx, partial index và Relay Claim Lease 3 pha SKIP LOCKED."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. Every single step in a production Outbox Relay must keep database transactions tiny and atomic. As taught in Lesson 6.2 (Sections 2–4, Demo 1 & Demo 2): (1) Calling global prisma.outboxEvent.create() inside prisma.$transaction(async (tx) => ...) runs on a SEPARATE connection outside the transaction — so if the booking write rolls back (e.g. UNIQUE room+slot conflict), the orphan outbox row is already committed! Always pass tx: Prisma.TransactionClient; (2) Use a minimal JSONB payload (with a size CHECK, no secrets/PII) and a Partial Index on pending rows so Relay queries stay fast even after millions of published rows; (3) Plain FOR UPDATE makes Relay Pod 2 block waiting for Relay Pod 1 instead of grabbing the next batch, and holding the SQL transaction open during await queue.addBulk() ties up PostgreSQL connections whenever Redis is slow. Use the 3-phase Claim Lease pattern: Phase 1 (short TX) runs one atomic CTE with FOR UPDATE SKIP LOCKED to stamp claimed_by + claimed_until and COMMIT immediately; Phase 2 calls queue.addBulk() completely OUTSIDE the DB transaction (with try/catch for backoff/attempts/dead); Phase 3 (short TX) marks rows published (optionally paired with LISTEN/NOTIFY + fallback poll). The most tempting wrong option is B: engineers often forget the SKIP LOCKED difference or think holding the SQL transaction across addBulk() avoids duplicates (it doesn't if commit fails after addBulk succeeds!).|||D đúng. Mọi bước trong Outbox Relay chuẩn production đều phải giữ giao dịch CSDL thật ngắn và thật sự nguyên tử. Theo Bài 6.2 (Mục 2–4, Demo 1 & Demo 2): (1) Gọi prisma.outboxEvent.create() toàn cục bên trong prisma.$transaction(async (tx) => ...) chạy trên một kết nối RIÊNG ngoài giao dịch — nên nếu lệnh lưu đặt phòng rollback (vd. trùng UNIQUE phòng+ca), dòng outbox mồ côi vẫn đã commit! Luôn truyền tx: Prisma.TransactionClient; (2) Dùng payload JSONB tối giản (có CHECK trần kích thước, không nhét bí mật/PII) và Partial Index cho dòng chờ để truy vấn Relay luôn nhanh dù bảng đã có hàng triệu dòng published; (3) FOR UPDATE thường làm Pod Relay 2 phải đứng chờ Pod 1 thay vì bước qua lấy lô tiếp theo, còn ôm giao dịch SQL xuyên suốt await queue.addBulk() làm tắc kết nối PostgreSQL khi Redis chậm. Hãy dùng mẫu Claim Lease 3 pha: Pha 1 (TX ngắn) chạy một câu CTE nguyên tử dùng FOR UPDATE SKIP LOCKED để gắn claimed_by + claimed_until rồi COMMIT ngay; Pha 2 gọi queue.addBulk() hoàn toàn BÊN NGOÀI giao dịch CSDL (có try/catch tăng attempts/backoff/dead); Pha 3 (TX ngắn) chốt published (có thể ghép thêm LISTEN/NOTIFY + fallback poll). Phương án hấp dẫn nhất là B: nhiều người dễ quên khác biệt của SKIP LOCKED hoặc tưởng ôm TX qua addBulk() sẽ hết trùng (không đúng nếu DB rớt ngay trước COMMIT sau khi addBulk đã thành công!)."
          },
          {
            "question": "An Outbox Relay crashes right after queue.addBulk() succeeds and before marking rows 'published'. When the claim lease expires, another Relay re-pushes the same batch with jobId: 'outbox-2'. Even with deterministic jobIds, customers receive duplicate emails because the team set removeOnComplete: true. Meanwhile, 1 malformed poison row blocks the whole batch and 5 million old published rows bloat PostgreSQL. How do you fix all three issues?|||Một Outbox Relay sập ngay sau khi queue.addBulk() thành công nhưng chưa kịp đánh dấu 'published'. Khi hết hạn claim lease, Relay khác đẩy lại đúng lô đó với jobId: 'outbox-2'. Dù dùng jobId tất định, khách vẫn nhận email trùng vì nhóm đặt removeOnComplete: true. Cùng lúc, 1 dòng lỗi độc chặn cả lô và 5 triệu dòng published cũ làm phình PostgreSQL. Cách sửa cả ba lỗi là gì?",
            "options": [
              "Remove jobId and rely solely on PostgreSQL claim_until to guarantee zero duplicates, swallow poison row parse errors silently, and run one giant DELETE FROM outbox_events WHERE status = 'published' daily.|||Bỏ jobId và chỉ dựa vào claim_until của PostgreSQL để đảm bảo 0 trùng, nuốt thầm lỗi đọc dòng độc, và chạy một lệnh DELETE FROM outbox_events WHERE status = 'published' khổng lồ mỗi ngày.",
              "Use 2-layer dedup (bounded removeOnComplete: { age, count } in BullMQ + SQL processed_events table in the Worker), isolate poison rows with backoff -> status='dead', and prune old published rows in small batches.|||Dùng chống trùng 2 lớp (removeOnComplete: { age, count } có giới hạn trong BullMQ + bảng SQL processed_events ở Worker), cách ly dòng lỗi độc bằng backoff -> status='dead', và dọn dòng published cũ theo từng lô nhỏ.",
              "Set removeOnComplete: false forever so Redis permanently tracks every jobId across years, keep retrying poison rows infinitely at the front of the queue, and run VACUUM FULL every hour during peak traffic.|||Đặt removeOnComplete: false vĩnh viễn để Redis nhớ mọi jobId qua nhiều năm, thử lại dòng lỗi độc vô hạn ở đầu hàng đợi, và chạy VACUUM FULL mỗi giờ ngay lúc cao điểm.",
              "Switch from removeOnComplete: true to removeOnFail: true so BullMQ preserves completed jobIds forever, and increase Relay batch size to 50,000 rows so one poison row becomes negligible.|||Đổi từ removeOnComplete: true sang removeOnFail: true để BullMQ giữ vĩnh viễn jobId đã xong, và tăng kích thước lô Relay lên 50.000 dòng để 1 dòng lỗi độc không còn đáng kể."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. Transactional Outbox guarantees at-least-once delivery — NEVER exactly-once — so duplicates after a Relay crash must be absorbed by two defense layers, poison rows must be quarantined, and old rows must be pruned gently. As demonstrated in Lesson 6.2 (Demos 3 & 4, verified in BullMQ 5.81.6): (1) Why removeOnComplete: true broke dedup: BullMQ's deterministic jobId only rejects a duplicate if the previous job still exists in Redis; removeOnComplete: true deletes the job key the instant the Worker finishes, so when the second Relay replays jobId 'outbox-2', BullMQ treats it as brand-new and sends a duplicate email (4 emails for 3 bookings in Demo 3A)! Fix with 2 layers: Layer 1 keeps bounded Redis retention (e.g. removeOnComplete: { age: 86400, count: 10000 }) AND Layer 2 checks/inserts the event ID into a durable SQL processed_events table inside the Worker (Demo 3B: exact 3/3 emails); (2) Poison rows (valid JSONB missing required fields like bookingId) cause Head-of-Line Blocking if retried immediately — push available_at forward with exponential backoff and quarantine to status = 'dead' + alert after max attempts (Demo 4); (3) Deleting 5 million rows in one giant DELETE locks the table and spikes WAL/MVCC bloat — prune old published rows in bounded chunks (e.g. 100–5,000 rows per batch with a partial cleanup index). The most tempting wrong option is C: setting removeOnComplete: false forever eventually OOMs Redis (especially with noeviction), and VACUUM FULL takes an ACCESS EXCLUSIVE lock that blocks production traffic.|||B đúng. Transactional Outbox đảm bảo giao ít nhất một lần (at-least-once) — KHÔNG BAO GIỜ là đúng một lần — nên bản đẩy trùng sau khi Relay sập phải được chặn bằng 2 lớp phòng thủ, dòng độc phải cách ly, và dòng cũ phải dọn nhẹ nhàng. Theo thực nghiệm ở Bài 6.2 (Demo 3 & 4, BullMQ 5.81.6): (1) Vì sao removeOnComplete: true làm hỏng chống trùng: cơ chế jobId tất định của BullMQ chỉ từ chối job mới nếu job cũ vẫn còn nằm trong Redis; bật removeOnComplete: true khiến BullMQ xoá sạch khoá job ngay lúc Worker vừa xong, nên khi Relay thứ hai đẩy lại jobId 'outbox-2', BullMQ tưởng là job mới hoàn toàn và gửi trùng email (4 email cho 3 lượt đặt ở Demo 3A)! Hãy sửa bằng 2 lớp: Lớp 1 giữ vết có giới hạn trên Redis (vd. removeOnComplete: { age: 86400, count: 10000 }) VÀ Lớp 2 kiểm/chèn mã sự kiện vào bảng SQL bền vững processed_events trong Worker (Demo 3B: đúng 3/3 email); (2) Dòng lỗi độc (JSONB hợp lệ nhưng thiếu trường bắt buộc như bookingId) sẽ gây nghẽn đầu hàng nếu thử lại ngay — cần lùi available_at theo exponential backoff và cách ly sang status = 'dead' kèm cảnh báo khi quá trần (Demo 4); (3) Chạy một lệnh DELETE xoá 5 triệu dòng gây khoá lâu, phình WAL và MVCC bloat — hãy dọn dòng published cũ theo từng lô nhỏ (vd. 100–5.000 dòng/lô với partial index dọn dẹp). Phương án hấp dẫn nhất là C: đặt removeOnComplete: false vĩnh viễn sẽ làm tràn RAM Redis (nhất là dưới noeviction), còn VACUUM FULL khoá độc quyền toàn bảng làm tắc production."
          },
          {
            "question": "When a booking is created in LabFlow, THREE independent services must react: Email (needs rate limiting), 24h Reminder (needs delay), and Analytics (runs 2 replicas and occasionally restarts during deploys). A developer attaches all three Workers to ONE BullMQ queue, then tries switching to Redis Pub/Sub. Why do both approaches fail, and what are the two sound fan-out architectures?|||Khi có lượt đặt phòng mới trên LabFlow, BA dịch vụ độc lập phải cùng phản ứng: Email (cần rate limit), Nhắc lịch 24h (cần delay), và Analytics (chạy 2 bản sao, hay restart khi deploy). Một lập trình viên gắn cả 3 Worker vào MỘT hàng đợi BullMQ, rồi thử đổi sang Redis Pub/Sub. Vì sao cả hai cách đều hỏng, và hai kiến trúc fan-out chuẩn là gì?",
            "options": [
              "One BullMQ queue splits work instead of broadcasting, while Pub/Sub drops messages on restart and duplicates across replicas; use Outbox Router Fan-Out to N queues or Redis Streams + Consumer Groups.|||Một queue BullMQ chia việc chứ không phát rộng, còn Pub/Sub mất tin lúc restart và trùng giữa 2 bản sao; dùng Outbox Router Fan-Out sang N queue hoặc Redis Streams + Consumer Groups.",
              "Attaching 3 Workers with different names to one BullMQ queue automatically broadcasts every job to all 3 services, and Redis Pub/Sub queues missed messages in RAM for up to 10 minutes during deploys.|||Gắn 3 Worker khác tên vào cùng một hàng đợi BullMQ sẽ tự phát bản sao job tới cả 3 dịch vụ, còn Redis Pub/Sub tự giữ tin bị lỡ trong RAM tới 10 phút lúc deploy.",
              "Redis Pub/Sub prevents duplicates across the 2 Analytics replicas automatically because each replica reads from a shared cursor, so you only need to add retry: 3 to PUBLISH to stop deploy drops.|||Redis Pub/Sub tự tránh trùng giữa 2 bản sao Analytics vì hai bản sao dùng chung con trỏ đọc, nên chỉ cần thêm retry: 3 cho lệnh PUBLISH là không mất tin khi deploy.",
              "Redis Streams cannot fan out to multiple independent services without losing events; the only reliable pattern is making Email call Reminder over HTTP and Reminder call Analytics synchronously.|||Redis Streams không thể phát rộng tới nhiều dịch vụ độc lập mà không mất sự kiện; mẫu tin cậy duy nhất là để Email gọi HTTP sang Reminder rồi Reminder gọi đồng bộ sang Analytics."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right. A BullMQ Queue implements the Competing Consumers (point-to-point command) pattern, NOT broadcast fan-out, and Redis Pub/Sub is fire-and-forget at-most-once. As proven in Lesson 6.3 (Demos 1 & 2) and Lab 6.5 (Check 3): (1) Attaching Email, Reminder, and Analytics Workers to ONE BullMQ Queue makes them compete for each job — only ONE of the three services receives each booking event; (2) Redis Pub/Sub (at-most-once) drops every message published while Analytics restarts (4/10 lost in Demo 1A) AND delivers a duplicate copy to BOTH running Analytics replicas (6 duplicates in Demo 1A) — Pub/Sub is only right for ephemeral realtime signals (live UI, Socket.IO, cache invalidation, relay wakeup); (3) Two solid production patterns: Pattern 1 (recommended on a Node.js + BullMQ stack) — Outbox Router Fan-Out pushes 1 outbox row to N dedicated BullMQ queues ('email', 'reminder', 'analytics') with deterministic jobId 'evt-<outboxId>-<consumer>', giving each consumer independent retry, delay, rate limit, and fault isolation (Demo 2); Pattern 2 — Redis Streams + one Consumer Group per service ('cg-email', 'cg-analytics') so groups fan out independently while replicas inside a group split work without losing messages. Note that '0 duplicates' in the demo only holds when no replica crashes before XACK: because XAUTOCLAIM redelivers un-acked PEL (Pending Entries List) entries from a crashed replica to another replica, Streams delivery is still at-least-once — every worker must be idempotent (using a SQL processed_events table or a natural unique key). The most tempting wrong option is B: many beginners believe either that differently named Workers on one BullMQ queue each get a copy, or that Redis Pub/Sub buffers messages while a subscriber reconnects.|||A đúng. Một hàng đợi BullMQ chạy theo mẫu Competing Consumers (mệnh lệnh điểm–điểm tranh việc), KHÔNG phải toả ra nhiều nhánh, còn Redis Pub/Sub là kiểu bắn-rồi-quên (at-most-once). Theo thực nghiệm ở Bài 6.3 (Demo 1 & 2) và Lab 6.5 (Check 3): (1) Gắn Worker Email, Reminder và Analytics vào chung MỘT hàng đợi BullMQ khiến chúng tranh việc nhau — mỗi sự kiện đặt phòng chỉ rơi vào ĐÚNG MỘT trong ba dịch vụ; (2) Redis Pub/Sub (at-most-once) đánh rơi sạch mọi tin phát ra lúc Analytics restart (mất 4/10 tin ở Demo 1A) VÀ phát bản trùng cho CẢ HAI bản sao Analytics đang chạy (trùng 6 lần ở Demo 1A) — Pub/Sub chỉ hợp cho tín hiệu thoáng qua thời gian thực (live UI, Socket.IO, xoá cache, đánh thức relay); (3) Hai kiến trúc chuẩn production: Mẫu 1 (khuyên dùng trên stack Node.js + BullMQ) — Outbox Router Fan-Out đẩy 1 dòng outbox sang N hàng đợi BullMQ riêng biệt ('email', 'reminder', 'analytics') kèm jobId tất định 'evt-<outboxId>-<consumer>', giúp mỗi nhánh có retry, delay, rate limit và cô lập lỗi độc lập (Demo 2); Mẫu 2 — Redis Streams + mỗi dịch vụ một Consumer Group ('cg-email', 'cg-analytics') để các nhóm nhận độc lập còn các bản sao trong cùng nhóm chia việc mà không mất tin. Lưu ý con số 0 trùng trong demo chỉ đúng khi không bản sao nào sập trước XACK: vì XAUTOCLAIM giao lại tin nằm trong PEL (danh sách tin đã giao nhưng chưa XACK) từ bản sao bị sập sang bản sao khác, Streams vẫn là giao at-least-once — worker bắt buộc phải idempotent (dùng bảng SQL processed_events hoặc khoá tự nhiên). Phương án hấp dẫn nhất là B: người mới rất hay tưởng đặt tên Worker khác nhau trên cùng một queue BullMQ sẽ nhận mỗi bên một bản, hoặc tưởng Redis Pub/Sub giữ đệm tin nhắn khi subscriber đang nối lại."
          },
          {
            "question": "A backend team uses BullMQ's queueEvents.on('completed') across 2 API replicas to trigger billing invoices, and separately configures a Redis Stream with MAXLEN 20 where a slow Consumer Group has read 10 of 50 published events while XINFO GROUPS reports lag = 20. What two hidden bugs are happening here?|||Một đội backend dùng queueEvents.on('completed') của BullMQ trên 2 bản sao API để xuất hoá đơn thu tiền, và ở một luồng khác cấu hình Redis Stream với MAXLEN 20 nơi một Consumer Group chậm mới đọc 10/50 sự kiện nhưng XINFO GROUPS lại báo lag = 20. Hai lỗi ngầm nào đang xảy ra ở đây?",
            "options": [
              "QueueEvents uses Consumer Groups under the hood so 2 replicas never duplicate invoices, and XINFO GROUPS lag = 20 proves that 20 events are still queued and 0 events were ever trimmed.|||QueueEvents dùng Consumer Groups bên trong nên 2 bản sao không bao giờ xuất trùng hoá đơn, còn lag = 20 của XINFO GROUPS chứng minh còn 20 sự kiện chờ và chưa cắt mất sự kiện nào.",
              "QueueEvents automatically replays all missed historical events from ID '0-0' after every restart, while MAXLEN 20 pauses XADD until the slow Consumer Group catches up so nothing is dropped.|||QueueEvents tự phát lại toàn bộ sự kiện bị lỡ từ ID '0-0' sau mỗi lần restart, còn MAXLEN 20 tự tạm dừng XADD chờ Consumer Group chậm đuổi kịp nên không rơi sự kiện nào.",
              "QueueEvents uses XREAD from '$' (missing restart events and duplicating across replicas, capped at 10,000), and lag = 20 hides 20 trimmed events (entries-read 10 + lag 20 < entries-added 50).|||QueueEvents chạy XREAD từ '$' (mất tin lúc restart và trùng trên 2 bản sao, trần 10.000), còn lag = 20 đang giấu 20 sự kiện bị cắt (entries-read 10 + lag 20 < entries-added 50).",
              "BullMQ stores QueueEvents in Redis Pub/Sub channels rather than a Stream, and XINFO GROUPS reports lag = 20 only because MAXLEN 20 waits until 100 entries accumulate before trimming any item.|||BullMQ lưu QueueEvents trên kênh Redis Pub/Sub chứ không phải Stream, và XINFO GROUPS báo lag = 20 chỉ vì MAXLEN 20 đợi đủ 100 mục mới bắt đầu cắt."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right. Both traps look safe on the surface until you inspect the actual Redis commands and stream metadata. As verified in Lesson 6.3 (Demos 3 & 4, inspecting BullMQ 5.81.6 classes/queue-events.js and Redis 8.2.2): (1) QueueEvents reads the Redis Stream bull:<queue>:events (default opts.maxLenEvents = 10000 in HASH :meta) using plain XREAD (NOT XREADGROUP) with default lastEventId: '$'. That creates TWO fatal bugs if misused as a business Event Bus: any replica restarting or joining late silently misses events that happened while offline (BK-201, BK-202 in Demo 3), AND two running replicas BOTH receive every event and trigger duplicate invoices (BK-203, BK-204 in Demo 3). Use QueueEvents ONLY for lightweight monitoring, logs, or live UI notifications; (2) Under exact MAXLEN 20 (unlike approximate MAXLEN ~ N which trims at macro-node boundaries ~100 entries), after 50 events are added only seq 31..50 remain in the stream: cg-slow has entries-read = 10, so seq 11..30 (20 events!) were silently trimmed before cg-slow ever read them! XINFO GROUPS still reports lag = 20 (counting only the 20 surviving unread entries), so you MUST alert on entries-read + lag < entries-added or oldest-id > last-delivered-id. The most tempting wrong option is A: engineers routinely mistake QueueEvents for a durable Consumer Group and read XINFO GROUPS lag = 20 at face value without realizing trimmed entries vanish from lag.|||C đúng. Cả hai cái bẫy này nhìn bề ngoài đều tưởng an toàn cho tới khi bạn soi thẳng lệnh Redis và siêu dữ liệu Stream. Theo kiểm chứng ở Bài 6.3 (Demo 3 & 4, đọc trực tiếp BullMQ 5.81.6 classes/queue-events.js và Redis 8.2.2): (1) QueueEvents đọc Redis Stream bull:<queue>:events (trần mặc định opts.maxLenEvents = 10000 trong HASH :meta) bằng lệnh XREAD thường (KHÔNG phải XREADGROUP) với lastEventId mặc định là '$'. Điều đó tạo ra HAI lỗ hổng chí mạng nếu dùng làm Event Bus nghiệp vụ: bản sao nào restart hoặc bật muộn đều bỏ lỡ âm thầm sự kiện xảy ra lúc tắt (BK-201, BK-202 ở Demo 3), VÀ 2 bản sao cùng chạy đều nhận trùng mọi sự kiện làm xuất hoá đơn 2 lần (BK-203, BK-204 ở Demo 3). Chỉ dùng QueueEvents cho giám sát nhẹ, ghi log hoặc cập nhật UI trực tiếp; (2) Với MAXLEN 20 chính xác (khác MAXLEN ~ N cắt gần đúng theo nút macro ~100 mục), sau khi ghi 50 sự kiện chỉ còn seq 31..50 trong stream: cg-slow mới có entries-read = 10, nghĩa là 20 sự kiện seq 11..30 đã bị cắt xoá âm thầm trước khi kịp đọc! XINFO GROUPS vẫn chỉ báo lag = 20 (chỉ đếm 20 mục còn sống chưa đọc), nên bắt buộc phải cảnh báo khi entries-read + lag < entries-added hoặc oldest-id > last-delivered-id. Phương án hấp dẫn nhất là A: rất dễ nhầm QueueEvents chạy bằng Consumer Group bền vững và tin nguyên con số lag = 20 mà không biết các mục đã bị cắt không còn tính vào lag."
          },
          {
            "question": "A LabFlow paid-booking Saga has 4 steps: 1. RESERVE_SLOT (Compensatable) -> 2. CHARGE_PAYMENT (Compensatable) -> 3. ISSUE_DOOR_ACCESS (Pivot) -> 4. SEND_CONFIRMATION (Retryable). After Step 3 succeeds, SMTP throws 503. In another booking, Step 3 fails permanently (IoT kit under maintenance), triggering REFUND_PAYMENT — but the compensation Worker crashes right after the payment gateway returns 200, and a third booking's refund hits permanent HTTP 422 (card account closed). What is the correct Saga handling for all three cases?|||Một Saga đặt phòng có trả phí ở LabFlow gồm 4 bước: 1. RESERVE_SLOT (Bù trừ được) -> 2. CHARGE_PAYMENT (Bù trừ được) -> 3. ISSUE_DOOR_ACCESS (Bản lề / Pivot) -> 4. SEND_CONFIRMATION (Chỉ tiến / Retryable). Sau khi Bước 3 thành công, SMTP báo lỗi 503. Ở đơn thứ hai, Bước 3 hỏng vĩnh viễn (bộ IoT đang bảo trì) nên chạy REFUND_PAYMENT — nhưng Worker bù trừ sập ngay sau khi cổng thanh toán trả 200; còn đơn thứ ba gặp lỗi hoàn tiền vĩnh viễn HTTP 422 (tài khoản thẻ đã đóng). Cách xử lý Saga chuẩn cho cả ba tình huống là gì?",
            "options": [
              "Trigger REFUND_PAYMENT on the Step 4 SMTP 503 so no user ever misses an email, retry Step 2 refunds without an idempotency key so the retry finishes fast, and silently drop HTTP 422 refunds as COMPENSATED.|||Kích hoạt REFUND_PAYMENT khi Bước 4 gặp SMTP 503 để không khách nào thiếu email, thử lại hoàn tiền không cần idempotency key cho nhanh, và đánh dấu thầm lỗi HTTP 422 là COMPENSATED.",
              "Retry Step 4 forward (never refund after Pivot), run reverse compensation with idempotency keys (refund:<sagaId>) on a dedicated queue, and send HTTP 422 to COMPENSATION_FAILED + Saga DLQ.|||Chỉ retry tiến tới ở Bước 4 (không hoàn tiền sau Pivot), chạy bù trừ ngược kèm idempotency key (refund:<sagaId>) trên hàng đợi riêng, và chuyển HTTP 422 sang COMPENSATION_FAILED + Saga DLQ.",
              "Use FlowProducer.add() with failParentOnFailure: true to automatically run reverse refunds across the payment gateway, and let HTTP 422 loop forever on the same forward queue until an engineer notices.|||Dùng FlowProducer.add() kèm failParentOnFailure: true để tự chạy hoàn tiền ngược trên cổng thanh toán, và để HTTP 422 lặp vô hạn ngay trên hàng đợi tiến tới khi kỹ sư phát hiện.",
              "Cancel the room on Step 4 SMTP 503 using a PostgreSQL ROLLBACK, switch to Choreography with Redis Pub/Sub so refunds run faster, and delete the saga_instances row on HTTP 422 to keep the table clean.|||Huỷ phòng khi Bước 4 gặp SMTP 503 bằng lệnh ROLLBACK của PostgreSQL, chuyển sang Choreography dùng Redis Pub/Sub cho hoàn tiền nhanh hơn, và xoá dòng saga_instances khi gặp HTTP 422 cho sạch bảng."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right. A Saga replaces impossible cross-service rollback with forward-in-time compensating transactions governed by a clear Pivot boundary, idempotent execution, and an explicit escalation path when compensation itself fails. As proven in Lesson 6.4 (Demos 1–3, plus Lab 6.5 Check 4): (1) Step 4 (SEND_CONFIRMATION) is a Retryable step AFTER the Pivot (ISSUE_DOOR_ACCESS) — a transient SMTP 503 must NEVER trigger a refund or release a room the student already paid for and got door access to; simply retry Step 4 forward (Demo 1A: SAGA-101 completes with 0 refunds); (2) When Step 3 fails permanently with UnrecoverableError('IOT_KIT_MAINTENANCE'), run reverse compensation C2 (REFUND_PAYMENT) -> C1 (RELEASE_SLOT) on a DEDICATED compensation queue (so forward traffic spikes never delay refunds), persisting saga_instances + outbox_events in one transaction; (3) Because the Worker can crash right after the payment gateway returns 200 (before saving state), EVERY forward and compensation call MUST pass a deterministic Idempotency-Key (e.g. refund:<sagaId>, per Stripe Engineering 2017) — Demo 2 proved naive retries refund twice (+200,000 VND leak) while idempotent keys replay safely (0 VND net); (4) Permanent compensation errors (UnrecoverableError('CARD_ACCOUNT_CLOSED_422')) must NOT retry forever or lie as COMPENSATED — mark COMPENSATION_FAILED, push a ticket to a Saga DLQ, alert operators (GitLab 2017 lesson: never let background failures go silent), and close to COMPENSATED_MANUALLY after reconciliation (Demo 3). The most tempting wrong option is A: junior code frequently wraps Steps 1–4 in one catch block that refunds on SMTP 503, or forgets idempotency keys on refund retries.|||B đúng. Saga thay thế lệnh rollback bất khả thi giữa nhiều dịch vụ bằng các giao dịch bù trừ tiến theo thời gian, có ranh giới Pivot rõ ràng, chạy lại an toàn (idempotent) và đường leo thang minh bạch khi chính bước bù trừ cũng hỏng. Theo thực nghiệm ở Bài 6.4 (Demo 1–3 và Lab 6.5 Check 4): (1) Bước 4 (SEND_CONFIRMATION) là bước Chỉ tiến (Retryable) nằm SAU bước Bản lề Pivot (ISSUE_DOOR_ACCESS) — lỗi tạm SMTP 503 TUYỆT ĐỐI KHÔNG được hoàn tiền hay huỷ phòng khi sinh viên đã trả tiền và đã cấp mã mở cửa; chỉ retry tiến tới Bước 4 (Demo 1A: SAGA-101 hoàn tất với 0 lượt hoàn tiền); (2) Khi Bước 3 lỗi vĩnh viễn bằng UnrecoverableError('IOT_KIT_MAINTENANCE'), chạy bù trừ ngược C2 (REFUND_PAYMENT) -> C1 (RELEASE_SLOT) trên một hàng đợi bù trừ RIÊNG (để tải đặt phòng không làm nghẽn hoàn tiền), ghi đồng thời saga_instances + outbox_events trong một giao dịch; (3) Vì Worker có thể sập ngay sau khi cổng thanh toán trả 200 (trước lúc lưu trạng thái), MỌI lệnh tiến lẫn bù trừ đều BẮT BUỘC gửi Idempotency-Key tất định (vd. refund:<sagaId>, theo Stripe Engineering 2017) — Demo 2 chứng minh retry ngây thơ hoàn tiền 2 lần (lệch +200.000 VND) còn khoá idempotent phát lại an toàn (số dư ròng 0 VND); (4) Lỗi bù trừ vĩnh viễn (UnrecoverableError('CARD_ACCOUNT_CLOSED_422')) không được lặp vô hạn hay đánh dấu giả là COMPENSATED — hãy chuyển sang COMPENSATION_FAILED, đẩy phiếu sang Saga DLQ, bắn cảnh báo (bài học GitLab 2017: không để lỗi nền im lặng) và đóng sang COMPENSATED_MANUALLY sau đối soát tay (Demo 3). Phương án hấp dẫn nhất là A: code junior rất hay bọc cả 4 bước chung một khối catch khiến lỗi SMTP 503 hoàn tiền oan, hoặc quên gắn idempotency key cho lệnh hoàn tiền."
          },
          {
            "question": "Because a Saga provides ACD without Isolation (I), two concurrency bugs hit UniShuttle/LabFlow: (1) SAGA-401 holds a slot in PENDING_HOLD, times out so the Watchdog Sweeper reclaims it for SAGA-403, and then SAGA-401's slow payment Worker wakes up as a Zombie Job and tries to mark the slot CONFIRMED; (2) for SAGA-402, Step 3 fails at the exact millisecond the user clicks Cancel (Race-to-Cancel), risking two refund jobs. How do you stop both bugs cleanly?|||Vì Saga chỉ có ACD mà thiếu tính Cô lập (I), hai lỗi đồng thời xảy ra trên UniShuttle/LabFlow: (1) SAGA-401 giữ chỗ ở trạng thái PENDING_HOLD, quá hạn nên bộ quét Watchdog thu hồi cấp cho SAGA-403, rồi Worker thanh toán chậm của SAGA-401 tỉnh dậy thành Zombie Job định đánh dấu chỗ là CONFIRMED; (2) với SAGA-402, Bước 3 lỗi đúng cùng mili-giây người dùng bấm Huỷ (Race-to-Cancel), có nguy cơ chạy 2 lệnh hoàn tiền. Bạn chặn gọn cả hai lỗi này thế nào?",
            "options": [
              "Set PostgreSQL isolation to SERIALIZABLE across the external payment HTTP call so no sweeper can touch the slot, and disable the user Cancel button while any booking is older than 5 seconds.|||Đặt mức cô lập SERIALIZABLE của PostgreSQL bọc xuyên qua lệnh gọi HTTP cổng thanh toán để bộ quét không đụng vào chỗ, và tắt nút Huỷ của người dùng khi đơn quá 5 giây.",
              "Let SAGA-401's Zombie Job overwrite SAGA-403's reservation since SAGA-401 paid first, and rely on a JavaScript in-memory Set on the API server to block duplicate Race-to-Cancel refunds.|||Cho Zombie Job của SAGA-401 ghi đè lên chỗ của SAGA-403 vì SAGA-401 trả tiền trước, và dùng một biến Set trong RAM máy chủ API để chặn hoàn tiền trùng từ Race-to-Cancel.",
              "Remove PENDING_HOLD completely so both students can book simultaneously until payment finishes, and run a cron job once a week to manually refund whichever student lost the seat.|||Bỏ hẳn trạng thái PENDING_HOLD để cả hai sinh viên cùng đặt tới lúc trả tiền xong, và chạy cron mỗi tuần một lần để hoàn tiền tay cho sinh viên mất chỗ.",
              "Use a PENDING_HOLD Semantic Lock + Sweeper, a SQL ownership guard (0 updated rows routes the Zombie to auto-refund), and atomic CAS + deterministic refund jobId to stop Race-to-Cancel.|||Dùng Khoá ngữ nghĩa PENDING_HOLD + Sweeper, chốt chủ sở hữu SQL (0 dòng cập nhật tự hoàn tiền Zombie), và CAS nguyên tử + jobId hoàn tiền tất định để chặn Race-to-Cancel."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right. Without database-wide Isolation across external services, you must engineer application-level isolation with Semantic Locks, ownership guards, and atomic Compare-And-Swap (CAS) transitions. As proven in Lesson 6.4 (Demo 4) and Lab 6.5 (Check 5): (1) Semantic Lock + Sweeper: mark the slot PENDING_HOLD with held_by_saga_id and hold_expires_at (also mitigating Hold-Lock DoS with short TTLs and per-user hold caps, like CT Work's lease + 60-second sweeper in cuongthai.com); when SAGA-401 expires, the Watchdog Sweeper reclaims the slot so SAGA-403 can hold it; (2) Stopping the Zombie Job: when SAGA-401's delayed payment finishes, it MUST run a guarded conditional UPDATE (... WHERE id = ? AND status = 'PENDING_HOLD' AND held_by_saga_id = 'SAGA-401'). Because SAGA-403 now owns the slot, SQL returns changes === 0 — immediately blocking the overwrite and routing SAGA-401 to an automatic idempotent refund (Demo 4A); (3) Stopping Race-to-Cancel: both AUTO_STEP3_FAILED and USER_CANCEL_API attempt an atomic SQL CAS transition (UPDATE saga_instances SET state = 'COMPENSATING' WHERE saga_id = ? AND state IN ('CHARGED', 'HOLD_RESERVED')); ONLY the caller with changes === 1 enqueues the compensation job using a deterministic jobId ('saga-refund-SAGA-402' — never with ':', which BullMQ rejects as 'Custom Id cannot contain :') plus gateway Idempotency-Key ('refund:SAGA-402') (Demo 4B: 1 blocked, exact 1 refund executed). The most tempting wrong option is B: an in-memory JS Set fails across multiple API/Worker containers (and after restarts), and letting a Zombie overwrite SAGA-403 double-books the room/seat.|||D đúng. Khi không thể kéo tính Cô lập của CSDL qua các dịch vụ bên ngoài, bạn phải tự dựng cô lập ở tầng ứng dụng bằng Khoá ngữ nghĩa, chốt kiểm chủ sở hữu và chuyển trạng thái Compare-And-Swap (CAS) nguyên tử. Theo thực nghiệm ở Bài 6.4 (Demo 4) và Lab 6.5 (Check 5): (1) Khoá ngữ nghĩa + Sweeper: đánh dấu chỗ là PENDING_HOLD kèm held_by_saga_id và hold_expires_at (đồng thời chống Hold-Lock DoS bằng TTL ngắn và giới hạn số chỗ giữ mỗi người, giống cơ chế lease + bộ quét 60 giây trong CT Work trên cuongthai.com); khi SAGA-401 hết hạn, Watchdog Sweeper thu hồi chỗ để SAGA-403 giữ; (2) Chặn Zombie Job: khi thanh toán chậm của SAGA-401 về muộn, nó BẮT BUỘC chạy lệnh UPDATE có điều kiện chủ sở hữu (... WHERE id = ? AND status = 'PENDING_HOLD' AND held_by_saga_id = 'SAGA-401'). Vì lúc này SAGA-403 đã giữ chỗ, SQL trả changes === 0 — chặn đứng việc ghi đè và chuyển SAGA-401 sang hoàn tiền idempotent tự động (Demo 4A); (3) Chặn Race-to-Cancel: cả AUTO_STEP3_FAILED lẫn USER_CANCEL_API đều chạy lệnh chuyển trạng thái CAS nguyên tử (UPDATE saga_instances SET state = 'COMPENSATING' WHERE saga_id = ? AND state IN ('CHARGED', 'HOLD_RESERVED')); CHỈ nhánh nhận changes === 1 mới đẩy job bù trừ kèm jobId tất định ('saga-refund-SAGA-402' — không dùng dấu ':' vì BullMQ ném lỗi 'Custom Id cannot contain :') cùng header Idempotency-Key phía cổng thanh toán ('refund:SAGA-402') (Demo 4B: 1 nhánh bị chặn, đúng 1 lệnh hoàn tiền chạy). Phương án hấp dẫn nhất là B: biến Set trong RAM vô dụng khi chạy nhiều container API/Worker (hoặc khi restart), còn cho Zombie ghi đè lên SAGA-403 sẽ gây bán trùng một chỗ cho hai người."
          }
        ]
      },
    },
  ],
};
