/**
 * background-jobs — Chapter 9 — Testing and debugging async systems / Chương 9 — Test và gỡ lỗi hệ bất đồng bộ
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-background-jobs/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T02:23. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 9 — Testing and debugging async systems|||Chương 9 — Test và gỡ lỗi hệ bất đồng bộ",
  description: "Test job và tìm lỗi khi mọi thứ xảy ra \"sau\".",
  lessons: [
    {
      title: "9.1 — Testing jobs and workers|||9.1 — Test job và worker",
      slug: "job-9-1-test",
      type: "LESSON",
      isFreePreview: true,
      description: "Tách lõi nghiệp vụ khỏi BullMQ để unit test trong vài mili-giây, chạy integration test với Redis thật để bắt lỗi retry/serialization/dedup, cô lập bằng prefix riêng và dựng hộp cát chặn gửi email/upload thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · Testing and Debugging Async Systems</span>
<h2>Testing jobs and workers: fast pure logic tests plus real-Redis integration tests</h2>
<p class="lead">Testing an HTTP endpoint is straightforward: you send a request and assert the JSON response that comes back immediately. Testing a background queue is trickier because the work happens <em>later</em>, inside a separate worker process, mediated by Redis Lua scripts, retries, locks, and delayed timers. In this lesson, you will split business logic cleanly out of BullMQ so unit tests run in milliseconds without Redis, build deterministic integration tests against a real Redis instance using <code>node:test</code> (mapping 1-to-1 to Vitest), isolate parallel test suites with unique prefixes and <code>obliterate()</code>, guard your test environment with a mandatory sandbox, and navigate the companion Testing course for general testing depth.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke">Testing 3.4 (Designing testable code: DI, functional core, ports and adapters)</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-1-vi-sao">Testing 4.1 (Why a real database beats a fake one)</a>, <a href="/courses/testing/learn?lessonSlug=tst-2-1-async">Testing 2.1 (Testing async code)</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-2-unit-test">Node.js 14.2 (Unit tests and test doubles)</a>: the general rules of Dependency Injection, stubs/fakes/mocks, and avoiding brittle over-mocked tests. We will not re-teach those fundamentals here — instead, this lesson focuses exclusively on <strong>how to test BullMQ 5 queues and workers reliably</strong>: Humble Worker architecture, real-Redis contract tests, eliminating async flakiness (including a real <code>isFinished-3.lua</code> trap), parallel Redis isolation, and mandatory test sandboxes.</p></div>
<p>This lesson builds directly on earlier mechanics in this course — retries and <code>UnrecoverableError</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a>), poison messages (<a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Lesson 2.2</a>), idempotency (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>), <code>jobId</code> deduplication (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>), delayed reminders (<a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Lesson 4.3</a>), and graceful worker shutdown (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>) — and prepares you for tracing (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>) and incident diagnosis (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a>).</p>

<h3>1. Separating job logic from BullMQ: the Humble Worker pattern</h3>
<p>Picture an <strong>automotive workshop testing a new engine</strong>. Mechanics do not bolt an untested engine straight onto a truck chassis and drive onto the highway just to check whether the fuel injector works. First, they mount the engine on a <em>test bench</em> inside the shop where they can inspect every sensor in seconds. Only after the engine passes bench tests do they install it in the truck and take it onto a <em>real test track</em> to verify the gearbox, brakes, and suspension working together.</p>
<p>Your BullMQ worker needs the exact same two-step split. The most common mistake beginners make in Node.js projects (including student capstone projects like SWP391) is cramming every database query, validation rule, idempotency check, and SMTP call directly inside the callback passed to <code>new Worker('notify', async (job) =&gt; { ... })</code>. Once your business rules are glued to <code>Worker</code>, you face two bad choices:</p>
<ul>
  <li><strong>Bad choice A — spin up Redis, Postgres, and SMTP for every tiny branch:</strong> testing whether an invalid email address gets rejected or whether a cancelled booking is skipped takes seconds instead of milliseconds, so developers stop writing tests altogether.</li>
  <li><strong>Bad choice B — mock out <code>bullmq</code> and <code>ioredis</code> everywhere:</strong> your tests pass in 5 ms, yet they never execute a single BullMQ Lua script, never serialize <code>job.data</code> through JSON, and never catch a misconfigured <code>backoff</code> or missing <code>maxRetriesPerRequest: null</code>.</li>
</ul>
<p>The clean architecture is the <strong>Humble Worker</strong> (a direct application of Ports and Adapters to queues): the <code>Worker</code> callback is a 3-line thin shell that simply unpacks <code>job.data</code> and calls a pure, framework-free handler function <code>processBookingNotification(payload, deps)</code>. That handler accepts explicit dependencies (<code>repo</code>, <code>mailer</code>, <code>clock</code>) and never imports <code>Queue</code> or <code>Worker</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Unit tests (No Redis)</span><span class="lz-v">Test <code>processBookingNotification(payload, deps)</code> and pure helpers (e.g. <code>computeReminderDelayMs</code>) with in-memory fakes and an injected clock. Runs in milliseconds; covers every <code>if/else</code> branch, idempotency logic, cancellation rules, and security validation.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Integration tests (Real Redis)</span><span class="lz-v">Wire the exact same handler into a real BullMQ <code>Worker</code> connected to a disposable local/CI Redis plus a real database (SQLite/Postgres). Verifies JSON serialization, <code>attempts</code>/<code>backoff</code>, <code>UnrecoverableError</code>, <code>jobId</code> dedup, <code>delay</code>/<code>promote()</code>, and clean teardown.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Smoke &amp; E2E tests</span><span class="lz-v">Verify container startup, Redis connectivity, and critical end-to-end flows in a sandboxed staging or post-deploy check — never touching production buckets or sending real customer emails.</span></div>
</div>

<h4>Step-by-step live run — Demo 1: Unit testing decoupled job logic in milliseconds</h4>
<p>To run every demo on your own machine, create a fresh folder and install BullMQ plus ioredis: <code>mkdir labflow-test &amp;&amp; cd labflow-test &amp;&amp; npm init -y &amp;&amp; npm i bullmq ioredis</code> (Node 22+ on macOS/Windows/Linux; if you convert to <code>.ts</code>, Node strips types natively from Node 22.18+ / 23.6+, while older Node 22 builds need <code>--experimental-strip-types</code>). In <strong>LabFlow Notify</strong> (our course-long lab booking notification system), save the decoupled handler into <code>lib-booking-processor.mjs</code>. Notice it imports only <code>UnrecoverableError</code> from <code>bullmq</code> to signal permanent failures — zero Redis sockets, zero <code>Queue</code>, zero <code>Worker</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// lib-booking-processor.mjs — complete file, save inside your labflow-test/ folder</span>
import { UnrecoverableError } from 'bullmq';

export class TransientDeliveryError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TransientDeliveryError';
  }
}

export function computeReminderDelayMs(slotStartIso, nowMs, leadHours = 24) {
  const slotMs = Date.parse(slotStartIso);
  if (Number.isNaN(slotMs)) throw new UnrecoverableError(&#96;Invalid slotStartIso: &#36;{slotStartIso}&#96;);
  return Math.max(0, slotMs - leadHours * 60 * 60 * 1000 - nowMs);
}

export function sanitizeEmailSubject(rawSubject) {
  const text = String(rawSubject ?? '').trim();
  if (/[&#92;r&#92;n]/.test(text)) throw new UnrecoverableError('Unsafe CRLF characters detected in email subject');
  if (!text || text.length &gt; 160) throw new UnrecoverableError('Email subject must be 1..160 characters');
  return text;
}

export async function processBookingNotification(payload, deps) {
  const { repo, mailer, clock = () =&gt; new Date() } = deps;
  if (!payload || typeof payload.bookingId !== 'string' || !payload.bookingId.trim()) {
    throw new UnrecoverableError('Missing bookingId in job payload');
  }
  if (typeof payload.studentEmail !== 'string' || !payload.studentEmail.includes('@')) {
    throw new UnrecoverableError(&#96;Invalid studentEmail: &#36;{String(payload.studentEmail)}&#96;);
  }
  const subject = sanitizeEmailSubject(payload.subject ?? &#96;[LabFlow] Xac nhan phong &#36;{payload.roomCode ?? 'N/A'}&#96;);
  const booking = await repo.findBooking(payload.bookingId);
  if (!booking) throw new UnrecoverableError(&#96;Booking &#36;{payload.bookingId} not found&#96;);
  if (booking.status === 'CANCELLED') return { status: 'skipped', reason: 'booking-cancelled', bookingId: booking.id };

  <span class="tok-comment">// Best-effort deduplication under at-least-once: check -&gt; send -&gt; record is NOT atomic</span>
  const idempotencyKey = &#96;&#36;{payload.bookingId}:&#36;{payload.eventType ?? 'CONFIRMED'}&#96;;
  if (await repo.hasNotificationBeenSent(idempotencyKey)) {
    return { status: 'duplicate-ignored', idempotencyKey };
  }
  const receipt = await mailer.send({
    to: payload.studentEmail,
    subject,
    body: &#96;Phong &#36;{booking.roomCode} luc &#36;{booking.slotStartIso}&#96;,
    sentAtIso: clock().toISOString(),
  });
  await repo.recordNotificationSent({
    idempotencyKey, bookingId: booking.id, recipient: payload.studentEmail,
    messageId: receipt.messageId, sentAtIso: clock().toISOString(),
  });
  return { status: 'sent', idempotencyKey, messageId: receipt.messageId };
}</code></pre>

<div class="callout warn"><p><strong>Important limit of <code>hasNotificationBeenSent</code> → <code>mailer.send</code> → <code>recordNotificationSent</code>:</strong> This sequence is only <em>best-effort</em> deduplication under <em>at-least-once</em> delivery — NOT an absolute "exactly one email" guarantee. Because checking and recording are two separate non-atomic steps, two real gaps remain: (1) if two jobs with the same key run <strong>concurrently</strong> (<code>concurrency &gt; 1</code>), both pass the check before either records and both call <code>mailer.send</code> (we deliberately expose this race in Demo 2 Test 8); (2) if the worker crashes or stalls after SMTP accepts the message but before <code>recordNotificationSent</code> commits, a retry will send again. To close the concurrent race, switch to <strong>claim-first using an atomic <code>INSERT</code> with a <code>PRIMARY KEY</code>/<code>UNIQUE</code> constraint</strong> before sending, and pass a provider-side <code>Idempotency-Key</code> whenever supported — see the full design in <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2 (Writing idempotent jobs)</a>.</p></div>

<p>Now save the complete <code>01-unit-test-tach-hang-doi.mjs</code> below (including <code>createInMemoryDeps</code> and all 5 test cases) into the same <code>labflow-test/</code> folder and run <code>node 01-unit-test-tach-hang-doi.mjs</code> using Node's built-in <code>node:test</code> runner (in a Vitest project, swap <code>node:test</code> for <code>vitest</code> and <code>assert.equal</code> for <code>expect(...).toBe(...)</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-unit-test-tach-hang-doi.mjs — complete standalone test file, zero Redis needed</span>
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { UnrecoverableError } from 'bullmq';
import { computeReminderDelayMs, processBookingNotification, TransientDeliveryError } from './lib-booking-processor.mjs';

function createInMemoryDeps(initialBookings = [], opts = {}) {
  const bookings = new Map(initialBookings.map((b) =&gt; [b.id, b]));
  const sentLog = new Map();
  const sentEmails = [];
  let failTimesLeft = opts.failMailerTimes ?? 0;
  return {
    sentEmails,
    sentLog,
    repo: {
      async findBooking(id) { return bookings.get(id) ?? null; },
      async hasNotificationBeenSent(key) { return sentLog.has(key); },
      async recordNotificationSent(entry) { sentLog.set(entry.idempotencyKey, entry); },
    },
    mailer: {
      async send(msg) {
        if (failTimesLeft &gt; 0) { failTimesLeft--; throw new TransientDeliveryError('SMTP 421 temporary throttle'); }
        const messageId = &#96;msg-&#36;{sentEmails.length + 1}&#96;;
        sentEmails.push({ ...msg, messageId });
        return { messageId };
      },
    },
    clock: () =&gt; new Date('2026-12-07T08:00:00.000Z'),
  };
}

describe('LabFlow Notify — Pure core unit tests (no Redis)', () =&gt; {
  it('1) Sends email and records idempotency ledger for a valid booking', async () =&gt; {
    const deps = createInMemoryDeps([
      { id: 'BK-901', roomCode: 'LAB-IOT-02', slotStartIso: '2026-12-08T09:00:00.000Z', status: 'CONFIRMED' },
    ]);
    const res = await processBookingNotification(
      { bookingId: 'BK-901', studentEmail: 'cuong@fpt.edu.vn', eventType: 'CONFIRMED' }, deps
    );
    assert.equal(res.status, 'sent');
    assert.equal(res.idempotencyKey, 'BK-901:CONFIRMED');
    assert.equal(deps.sentEmails.length, 1);
    assert.equal(deps.sentEmails[0].sentAtIso, '2026-12-07T08:00:00.000Z');
  });

  it('2) Sequential rerun with same payload -&gt; skipped via idempotency ledger (best-effort dedup)', async () =&gt; {
    const deps = createInMemoryDeps([
      { id: 'BK-902', roomCode: 'LAB-AI-01', slotStartIso: '2026-12-08T10:00:00.000Z', status: 'CONFIRMED' },
    ]);
    const payload = { bookingId: 'BK-902', studentEmail: 'an@fpt.edu.vn', eventType: 'CONFIRMED' };
    const first = await processBookingNotification(payload, deps);
    const second = await processBookingNotification(payload, deps);
    assert.equal(first.status, 'sent');
    assert.equal(second.status, 'duplicate-ignored');
    assert.equal(deps.sentEmails.length, 1);
  });

  it('3) Cancelled booking in DB -&gt; skipped safely without emailing', async () =&gt; {
    const deps = createInMemoryDeps([
      { id: 'BK-903', roomCode: 'LAB-NET-03', slotStartIso: '2026-12-08T14:00:00.000Z', status: 'CANCELLED' },
    ]);
    const res = await processBookingNotification(
      { bookingId: 'BK-903', studentEmail: 'minh@fpt.edu.vn', eventType: 'CONFIRMED' }, deps
    );
    assert.equal(res.status, 'skipped');
    assert.equal(res.reason, 'booking-cancelled');
    assert.equal(deps.sentEmails.length, 0);
  });

  it('4) Permanent failure (bad email / CRLF injection) throws UnrecoverableError; transient SMTP throws normal Error', async () =&gt; {
    const deps = createInMemoryDeps(
      [{ id: 'BK-904', roomCode: 'LAB-SE-01', slotStartIso: '2026-12-08T15:00:00.000Z', status: 'CONFIRMED' }],
      { failMailerTimes: 1 }
    );
    await assert.rejects(
      () =&gt; processBookingNotification({ bookingId: 'BK-904', studentEmail: 'not-an-email' }, deps),
      (err) =&gt; err instanceof UnrecoverableError &amp;&amp; /Invalid studentEmail/.test(err.message)
    );
    await assert.rejects(
      () =&gt; processBookingNotification({ bookingId: 'BK-904', studentEmail: 'linh@fpt.edu.vn', subject: 'Hello&#92;r&#92;nBcc: attacker@evil.test' }, deps),
      (err) =&gt; err instanceof UnrecoverableError &amp;&amp; /CRLF/.test(err.message)
    );
    await assert.rejects(
      () =&gt; processBookingNotification({ bookingId: 'BK-904', studentEmail: 'linh@fpt.edu.vn' }, deps),
      (err) =&gt; err instanceof TransientDeliveryError &amp;&amp; !(err instanceof UnrecoverableError)
    );
  });

  it('5) Compute 24h reminder delay using injected clock — no 24-hour sleep', () =&gt; {
    const nowMs = Date.parse('2026-12-07T09:00:00.000Z');
    assert.equal(computeReminderDelayMs('2026-12-09T09:00:00.000Z', nowMs, 24), 24 * 60 * 60 * 1000);
    assert.equal(computeReminderDelayMs('2026-12-07T12:00:00.000Z', nowMs, 24), 0);
  });
});</code></pre>
<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1 — timings reflect one run and will vary slightly on your machine):</p>
<div class="out">▶ LabFlow Notify — Unit test lõi thuần (không cần Redis)
  ✔ 1) Gửi email thành công và ghi sổ idempotency cho booking hợp lệ (1.194625ms)
  ✔ 2) Chạy lại tuần tự cùng payload lần hai -&gt; bỏ qua nhờ sổ idempotency (chống trùng tốt nhất có thể) (0.160291ms)
  ✔ 3) Booking đã bị huỷ trong CSDL -&gt; bỏ qua an toàn, không gửi email (0.080958ms)
  ✔ 4) Lỗi vĩnh viễn (email hỏng / CRLF injection) ném UnrecoverableError; lỗi SMTP tạm thời ném lỗi thường (0.386667ms)
  ✔ 5) Tính delay nhắc lịch 24h bằng đồng hồ tiêm vào — không cần ngủ thật 24 giờ (0.077333ms)
✔ LabFlow Notify — Unit test lõi thuần (không cần Redis) (2.629958ms)
ℹ tests 5
ℹ suites 1
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 8.189584</div>
<p>Five tests finished in <strong>8.19 ms</strong> total — fast enough to run on every file save. Notice also test #5: instead of sleeping 24 hours or twisting global timers, we injected <code>nowMs</code> as a plain number argument and verified both future reminders and past-cutoff reminders immediately.</p>

<h3>2. Why unit tests alone are not enough: integration testing against real Redis</h3>
<p>If unit tests are so fast, why bother running Redis in tests at all? Because BullMQ 5 is not a thin JavaScript array — its core guarantees live inside <strong>atomic Redis Lua scripts</strong>. A pure unit test (or a mock like <code>vi.mock('bullmq')</code> / <code>ioredis-mock</code>) completely skips those Lua scripts and therefore misses six classes of real production bugs:</p>

<table>
  <thead>
    <tr>
      <th>Failure mode / BullMQ contract</th>
      <th>Caught by Unit Test (no Redis)?</th>
      <th>Caught by Integration Test (real Redis)?</th>
      <th>Why</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Business rules, branching, CRLF validation, idempotency logic</td>
      <td><strong>Yes (fastest)</strong></td>
      <td>Yes (slower)</td>
      <td>Pure JS logic — cover exhaustively at Layer 1.</td>
    </tr>
    <tr>
      <td>JSON serialization quirks (<code>Date</code> becomes <code>string</code>, <code>BigInt</code> throws, <code>undefined</code> disappears)</td>
      <td>No</td>
      <td><strong>Yes</strong></td>
      <td>In JS memory you pass a <code>Date</code> object; Redis stores JSON text.</td>
    </tr>
    <tr>
      <td><code>attempts</code>, <code>backoff</code>, and <code>UnrecoverableError</code> stopping retries at attempt 1</td>
      <td>Only that an error was thrown</td>
      <td><strong>Yes</strong></td>
      <td>BullMQ's Lua script decides whether to re-queue into <code>:delayed</code> or move to <code>:failed</code>.</td>
    </tr>
    <tr>
      <td><code>jobId</code> deduplication, <code>deduplication</code> TTL, and <code>removeOnComplete: true</code> breaking dedup</td>
      <td>No</td>
      <td><strong>Yes</strong></td>
      <td>Enforced atomically inside Redis keys and Lua scripts. Once <code>removeOnComplete: true</code> deletes the finished job key, Redis no longer remembers that <code>jobId</code>, so a second push with the same <code>jobId</code> is accepted and runs again (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>).</td>
    </tr>
    <tr>
      <td><code>delay</code>, <code>priority</code>, <code>job.promote()</code>, and <code>limiter</code></td>
      <td>No</td>
      <td><strong>Yes</strong></td>
      <td>Backed by Redis sorted sets and rate-limit keys.</td>
    </tr>
    <tr>
      <td>Open socket leaks, missing <code>maxRetriesPerRequest: null</code>, or broken shutdown order</td>
      <td>No</td>
      <td><strong>Yes</strong></td>
      <td>Only real <code>ioredis</code> connections reveal hanging handles or misconfigured clients.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — using <code>setTimeout(500)</code> to wait for jobs, OR enabling <code>removeOnComplete: true</code> when awaiting <code>job.waitUntilFinished()</code>.</strong> First, never write <code>await sleep(500)</code> in a test and hope the worker finished: on a busy CI runner it takes 600 ms and fails randomly (flaky test); on a fast laptop it wastes 490 ms per test. Instead, keep <strong>two separate rules</strong> straight when using <code>QueueEvents</code> and <code>job.waitUntilFinished(queueEvents, timeoutMs)</code>: (1) <strong>To avoid missing Redis stream events:</strong> call <code>await queueEvents.waitUntilReady()</code> <em>before</em> <code>queue.add()</code> so <code>QueueEvents</code> is already listening when events fire; (2) <strong>To avoid <code>"Missing key for job ... isFinished"</code>:</strong> look at BullMQ 5.81.6's Lua script <code>isFinished-3.lua</code> — if <code>waitUntilFinished()</code> runs after a job has completed and been deleted by <code>removeOnComplete: true</code> (<code>EXISTS == 0</code>), <code>isFinished</code> cannot find the job hash and rejects (calling <code>waitUntilReady()</code> beforehand does NOT prevent a deleted key!). In addition, <code>removeOnComplete: true</code> also breaks <code>jobId</code> deduplication because Redis forgets the completed ID and accepts a duplicate push (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>). Fix: disable <code>removeOnComplete: true</code> in test fixtures (cleaning up via <code>queue.obliterate({ force: true })</code> in <code>afterEach</code>), or call <code>waitUntilFinished()</code> immediately after <code>queue.add()</code>.</p></div>

<h4>Step-by-step live run — Demo 2: Real-Redis + SQLite integration tests</h4>
<p>On your own machine, start the local Docker Redis from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a> (<code>docker run -d --name labflow-redis -p 127.0.0.1:6379:6379 redis:7-alpine</code>), save <code>02-integration-redis-that.mjs</code> into the same <code>labflow-test/</code> folder alongside <code>lib-booking-processor.mjs</code>, and run <code>node 02-integration-redis-that.mjs</code>. We wire the <em>exact same</em> <code>processBookingNotification</code> handler into a real BullMQ <code>Worker</code> connected directly to <code>127.0.0.1:6379</code> plus an in-memory <code>node:sqlite</code> database (<code>DatabaseSync</code>, built into Node 22.13+ with no flag; in a Postgres/Prisma app swap in a test schema or Testcontainers). Because Mailpit is not installed in the authoring environment, SMTP is simulated with an in-memory function:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-integration-redis-that.mjs — connects directly to Docker Redis (127.0.0.1:6379) from Lesson 0.2</span>
import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker, QueueEvents, Job } from 'bullmq';
import { processBookingNotification, TransientDeliveryError } from './lib-booking-processor.mjs';

const connection = { host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null };
const activeCleanups = [];

function createSqliteRepo(initialBookings = []) {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE bookings (id TEXT PRIMARY KEY, room_code TEXT NOT NULL, slot_start_iso TEXT NOT NULL, status TEXT NOT NULL);
    CREATE TABLE sent_notifications (idempotency_key TEXT PRIMARY KEY, booking_id TEXT NOT NULL, recipient TEXT NOT NULL, message_id TEXT NOT NULL, sent_at_iso TEXT NOT NULL);
  &#96;);
  const ins = db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)');
  for (const b of initialBookings) ins.run(b.id, b.roomCode, b.slotStartIso, b.status);
  return {
    async findBooking(id) {
      const r = db.prepare('SELECT id, room_code, slot_start_iso, status FROM bookings WHERE id = ?').get(id);
      return r ? { id: r.id, roomCode: r.room_code, slotStartIso: r.slot_start_iso, status: r.status } : null;
    },
    async hasNotificationBeenSent(k) { return Boolean(db.prepare('SELECT 1 FROM sent_notifications WHERE idempotency_key = ?').get(k)); },
    async recordNotificationSent(e) {
      db.prepare('INSERT OR IGNORE INTO sent_notifications VALUES (?, ?, ?, ?, ?)').run(e.idempotencyKey, e.bookingId, e.recipient, e.messageId, e.sentAtIso);
    },
    countSent() { return db.prepare('SELECT COUNT(*) AS c FROM sent_notifications').get().c; },
  };
}

async function createIsolatedHarness(processorFn, opts = {}) {
  const queueName = &#96;labflow-int-&#36;{randomUUID().slice(0, 8)}&#96;;
  const queue = new Queue(queueName, { connection });
  const queueEvents = new QueueEvents(queueName, { connection });
  const worker = new Worker(queueName, processorFn, { connection, concurrency: opts.concurrency ?? 1 });
  <span class="tok-comment">// Wait until QueueEvents and Worker are listening BEFORE queue.add() to avoid missing events</span>
  await Promise.all([queue.waitUntilReady(), queueEvents.waitUntilReady(), worker.waitUntilReady()]);
  activeCleanups.push(async () =&gt; {
    await worker.close();
    await queueEvents.close();
    await queue.obliterate({ force: true });
    await queue.close();
  });
  return { queueName, queue, queueEvents, worker };
}

describe('BullMQ 5 Integration Tests on real Redis', () =&gt; {
  afterEach(async () =&gt; { while (activeCleanups.length) await activeCleanups.pop()(); });

  <span class="tok-comment">// Tests 1..3: (1) Date becomes string via Redis JSON; (2) SMTP 421 retries 3x then succeeds; (3) UnrecoverableError stops at attemptsMade=1</span>
  <span class="tok-comment">// Test 4: 60s delayed reminder + jobId dedup -&gt; promote() runs immediately (tens of ms); assert &lt; 3000ms to avoid CI flakes</span>
  it('4) 60s delayed reminder + jobId dedup -&gt; job.promote() runs immediately (tens of ms) instead of sleeping 60s', async () =&gt; {
    const repo = createSqliteRepo([{ id: 'BK-404', roomCode: 'LAB-C3', slotStartIso: '2026-12-09T09:00:00.000Z', status: 'CONFIRMED' }]);
    const { queue, queueEvents } = await createIsolatedHarness((job) =&gt;
      processBookingNotification(job.data, { repo, mailer: { async send() { return { messageId: 'm1' }; } } })
    );
    const t0 = Date.now();
    const payload = { bookingId: 'BK-404', studentEmail: 'nam@fpt.edu.vn', eventType: 'REMINDER_24H' };
    const j1 = await queue.add('remind', payload, { jobId: 'remind-BK-404', delay: 60_000 });
    await queue.add('remind', payload, { jobId: 'remind-BK-404', delay: 60_000 });
    assert.equal(await j1.getState(), 'delayed');
    await j1.promote();
    const res = await j1.waitUntilFinished(queueEvents, 5000);
    assert.equal(res.status, 'sent');
    assert.ok(Date.now() - t0 &lt; 3000);
  });

  <span class="tok-comment">// Test 5: removeOnComplete: true + waitUntilFinished called after job deletion -&gt; Missing key for job ... isFinished</span>
  <span class="tok-comment">// Test 6: Transient errors exceed attempts -&gt; job lands in failed set with attemptsMade === attempts</span>
  it('6) Transient errors exceed attempts -&gt; job lands in failed set with attemptsMade === attempts', async () =&gt; {
    const repo = createSqliteRepo([{ id: 'BK-206', roomCode: 'LAB-D4', slotStartIso: '2026-12-08T16:00:00.000Z', status: 'CONFIRMED' }]);
    let smtpCalls = 0;
    const { queue, queueEvents } = await createIsolatedHarness((job) =&gt;
      processBookingNotification(job.data, { repo, mailer: { async send() { smtpCalls++; throw new TransientDeliveryError(&#96;SMTP 421 down lan &#36;{smtpCalls}&#96;); } } })
    );
    const job = await queue.add('notify', { bookingId: 'BK-206', studentEmail: 'tu@fpt.edu.vn' }, { attempts: 3, backoff: { type: 'fixed', delay: 30 } });
    await assert.rejects(() =&gt; job.waitUntilFinished(queueEvents, 5000), /SMTP 421 down/);
    const failedJob = await Job.fromId(queue, job.id);
    assert.equal(smtpCalls, 3);
    assert.equal(failedJob.attemptsMade, 3);
    assert.equal(await failedJob.getState(), 'failed');
    assert.equal(repo.countSent(), 0);
  });

  <span class="tok-comment">// Test 7: Worker1 crashes/stalls (close(true)) right after recording -&gt; Worker2 reruns, idempotency prevents 2nd send</span>
  <span class="tok-comment">// Test 8: Two identical-payload jobs run concurrently (concurrency=2) -&gt; exposes check-then-send race sending 2 emails</span>
  it('8) Two identical-payload jobs run concurrently (concurrency=2) -&gt; exposes check-then-send race sending 2 emails', async () =&gt; {
    const repo = createSqliteRepo([{ id: 'BK-208', roomCode: 'LAB-F6', slotStartIso: '2026-12-08T18:00:00.000Z', status: 'CONFIRMED' }]);
    let smtpCalls = 0;
    const { queue, queueEvents } = await createIsolatedHarness((job) =&gt;
      processBookingNotification(job.data, {
        repo,
        mailer: { async send() { await new Promise((r) =&gt; setTimeout(r, 25)); smtpCalls++; return { messageId: &#96;mock-race-&#36;{smtpCalls}&#96; }; } },
      }),
      { concurrency: 2 }
    );
    const payload = { bookingId: 'BK-208', studentEmail: 'duy@fpt.edu.vn', eventType: 'CONFIRMED' };
    const [j1, j2] = await Promise.all([queue.add('notify', payload), queue.add('notify', payload)]);
    const [r1, r2] = await Promise.all([j1.waitUntilFinished(queueEvents, 5000), j2.waitUntilFinished(queueEvents, 5000)]);
    assert.equal(r1.status, 'sent');
    assert.equal(r2.status, 'sent');
    assert.equal(smtpCalls, 2); <span class="tok-comment">// Race exposed: fixing it requires claim-first INSERT PRIMARY KEY (Lesson 3.2)</span>
    assert.equal(repo.countSent(), 1);
  });
});</code></pre>

<p>Real output of all 8 tests measured on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — the authoring harness spins up a temporary <code>redis-server</code> on port <code>18630</code> instead of Docker <code>6379</code>; BullMQ behavior is identical):</p>
<div class="out">▶ BullMQ 5 Integration Tests trên Redis thật (cổng 18630)
  ✔ 1) Qua Redis, Date trong job.data bị JSON hoá thành string — unit test thuần không thấy được (18.304042ms)
  ✔ 2) Lỗi tạm thời (SMTP 421) retry đủ 3 lần với backoff ngắn rồi thành công, ghi đúng 1 dòng SQLite (243.932833ms)
  ✔ 3) Payload độc ném UnrecoverableError -&gt; dừng ngay ở attemptsMade=1 dù cấu hình attempts=4 (7.585416ms)
  ✔ 4) Job nhắc lịch trễ 60s + chống trùng jobId -&gt; dùng job.promote() chạy ngay (vài chục ms) thay vì ngủ 60s (9.231666ms)
  ✔ 5) Tái hiện bẫy thật từ isFinished-3.lua: removeOnComplete: true + gọi waitUntilFinished sau khi job đã xong (7.390708ms)
  ✔ 6) Lỗi tạm thời vượt quá số attempts -&gt; job rơi vào tập failed với attemptsMade === attempts (178.957208ms)
  ✔ 7) Worker sập/stalled ngay sau khi ghi sổ -&gt; worker khác nhận chạy lại, sổ idempotency chặn gửi lần hai (214.085875ms)
  ✔ 8) Hai job cùng payload chạy song song (concurrency=2) -&gt; lộ race check-then-send gửi 2 email (33.103041ms)
✔ BullMQ 5 Integration Tests trên Redis thật (cổng 18630) (824.451084ms)
ℹ tests 8
ℹ suites 1
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 827.145792</div>
<p>Look closely at the three new cases (Tests 6, 7, and 8) — they exercise the exact failure modes that break queues in production: <strong>Test 6</strong> proves that when transient errors exceed <code>attempts</code>, the job lands cleanly in the <code>failed</code> set with <code>attemptsMade === attempts</code>; <strong>Test 7</strong> simulates <code>worker1</code> crashing abruptly (<code>close(true)</code>) right after writing to SQLite but before acknowledging completion to Redis — <code>worker2</code> detects the <em>stalled</em> job after <code>lockDuration</code>, re-runs it, and the idempotency ledger blocks a second send (<code>smtpCalls === 1</code>), while reminding us that a crash <em>before</em> recording still requires claim-first or a provider <code>Idempotency-Key</code>; and <strong>Test 8</strong> pushes two identical-payload jobs concurrently (<code>concurrency: 2</code>) to expose the check-then-send race firsthand (<code>smtpCalls === 2</code> even though SQLite retains 1 row). All eight real-Redis tests finished in <strong>827 ms</strong> and the Node process exited cleanly with zero hanging sockets.</p>

<h3>3. Parallel isolation in Redis, clean teardown, and the mandatory test sandbox</h3>
<p>Modern test runners (Vitest, Jest, <code>node --test</code>) run multiple test files <strong>in parallel</strong> by default. If Test File A and Test File B both connect to the same Redis container and both create a queue named <code>'notifications'</code> with the default prefix <code>'bull'</code>, Worker A will silently steal jobs pushed by Test B — and vice versa. Worse, if Test A calls <code>FLUSHDB</code> in <code>afterEach</code>, it wipes out Test B's in-flight jobs mid-assertion.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Isolate namespace</span><span class="lz-d">Generate a unique <code>prefix</code> (or unique queue name with <code>randomUUID()</code>) per test case, plus an isolated DB schema/SQLite instance.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Await readiness</span><span class="lz-d">Create <code>Queue</code>, <code>QueueEvents</code>, and <code>Worker</code> (with short test backoff), then <code>await Promise.all([...waitUntilReady()])</code> before adding jobs.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Drive by events</span><span class="lz-d">Enqueue jobs, use <code>job.promote()</code> for delayed work, and await <code>job.waitUntilFinished(queueEvents, ttl)</code> instead of <code>setTimeout</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Assert state &amp; sandbox</span><span class="lz-d">Check BullMQ return value/state (<code>Job.fromId</code>), real DB rows, and captured emails inside the in-memory sandbox inbox.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Teardown in order</span><span class="lz-d">Always run in <code>afterEach</code>/<code>finally</code>: <code>worker.close()</code> → <code>queueEvents.close()</code> → <code>queue.obliterate({ force: true })</code> → <code>queue.close()</code>.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Redis cleanup / isolation strategy</th>
      <th>Safe for parallel test files?</th>
      <th>Removes <code>completed</code>, <code>failed</code>, <code>delayed</code>, schedulers?</th>
      <th>Verdict</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>redis.flushdb()</code></td>
      <td><strong>No</strong> (wipes every concurrent suite)</td>
      <td>Yes (wipes entire DB)</td>
      <td>Only acceptable if runner is strictly serial (<code>fileParallelism: false</code>) on a dedicated Redis DB.</td>
    </tr>
    <tr>
      <td><code>await queue.drain(true)</code></td>
      <td>Only if queue name is unique</td>
      <td><strong>No</strong> (leaves <code>completed</code>, <code>failed</code>, and <code>active</code> keys behind)</td>
      <td>Insufficient for clean teardown; stale <code>completed</code> <code>jobId</code>s can still block dedup tests.</td>
    </tr>
    <tr>
      <td><code>await queue.obliterate({ force: true })</code></td>
      <td>Only if queue name/prefix is unique</td>
      <td><strong>Yes</strong> (deletes every key belonging to that queue)</td>
      <td>Great for teardown <em>after</em> <code>worker.close()</code>; never call on a shared production queue!</td>
    </tr>
    <tr>
      <td><strong>Unique <code>prefix</code> / queue name per test + <code>obliterate({ force: true })</code></strong></td>
      <td><strong>Yes (fully separated keyspaces)</strong></td>
      <td><strong>Yes (0 leftover keys)</strong></td>
      <td><strong>Recommended standard</strong> for fast parallel CI suites sharing one Redis container.</td>
    </tr>
  </tbody>
</table>

<p>Just as important as isolating Redis is isolating <strong>external side effects</strong> (email providers, Cloudflare R2 / S3 buckets, webhooks, payment gateways). A background worker often reads credentials from environment variables automatically at boot. Guarding only <code>NODE_ENV === 'test'</code> leaves a serious blind spot: when a developer runs <code>npm run dev</code> or an ad-hoc script locally (where <code>NODE_ENV</code> is <code>'development'</code> or unset) with real keys in <code>.env</code>, the guard never fires — which is exactly how the <code>10/10/2026</code> incident in Section 4 happened! The safer default is <strong>"anything other than production uses the sandbox" (<code>NODE_ENV !== 'production'</code>)</strong>: <code>test</code>, <code>development</code>, and unset <code>NODE_ENV</code> all automatically enforce the <strong>Sandbox Guard</strong>, refusing to boot if <code>SMTP_HOST</code> points outside localhost/sandbox or if <code>R2_BUCKET</code> is not prefixed/suffixed as a sandbox bucket.</p>

<h4>Step-by-step live run — Demo 3: Parallel queue collision vs prefix isolation + Sandbox Guard</h4>
<p>Save <code>03-co-lap-prefix-va-hop-cat-test.mjs</code> into your <code>labflow-test/</code> folder and run <code>node 03-co-lap-prefix-va-hop-cat-test.mjs</code> against Docker Redis on port <code>6379</code>. Part A1 runs two suites concurrently against the same <code>notify-shared</code> queue and watches them steal each other's jobs; Part A2 gives each suite its own BullMQ <code>prefix</code> (<code>test-iso-a</code> vs <code>test-iso-b</code>) and verifies zero cross-contamination and zero leftover keys after <code>obliterate({ force: true })</code>; Part B exercises the default non-production Sandbox Guard for both <code>NODE_ENV=test</code> (blocking external SMTP) and <code>NODE_ENV=development</code> (blocking a production R2 bucket):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-co-lap-prefix-va-hop-cat-test.mjs — connects to Docker Redis (127.0.0.1:6379)</span>
import assert from 'node:assert/strict';
import IORedis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';

const connection = { host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null };
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function createNotificationRuntime(env) {
  if (env.NODE_ENV !== 'production') {
    const modeLabel = env.NODE_ENV ?? 'unset';
    const smtpHost = env.SMTP_HOST ?? '';
    const r2Bucket = env.R2_BUCKET ?? '';
    const isLocalSmtp = smtpHost === '' || smtpHost === 'sandbox' || smtpHost === '127.0.0.1' || smtpHost === 'localhost';
    const isSafeBucket = r2Bucket === '' || r2Bucket.startsWith('sandbox-') || r2Bucket.endsWith('-test');
    if (!isLocalSmtp) throw new Error(&#96;SANDBOX_BLOCKED: NODE_ENV=&#36;{modeLabel} cam ket noi SMTP ngoai (&#36;{smtpHost})&#96;);
    if (!isSafeBucket) throw new Error(&#96;SANDBOX_BLOCKED: NODE_ENV=&#36;{modeLabel} cam ghi vao R2 bucket that (&#36;{r2Bucket})&#96;);
    const inbox = [];
    return { mode: 'sandbox', inbox, mailer: { async send(m) { inbox.push(m); return { messageId: &#96;sandbox-&#36;{inbox.length}&#96; }; } } };
  }
  return { mode: 'production', inbox: null, mailer: { async send() { return { messageId: 'prod' }; } } };
}

async function runSuite(conn, { suiteId, queueName, prefix, expectedTag }) {
  const queue = new Queue(queueName, { connection: conn, prefix });
  const events = new QueueEvents(queueName, { connection: conn, prefix });
  const receivedTags = [];
  const worker = new Worker(queueName, async (job) =&gt; {
    await sleep(15);
    receivedTags.push(job.data.tag);
    return { handledBy: suiteId, tag: job.data.tag };
  }, { connection: conn, prefix, concurrency: 2 });
  await Promise.all([queue.waitUntilReady(), events.waitUntilReady(), worker.waitUntilReady()]);
  const jobs = await Promise.all([1, 2, 3].map((i) =&gt; queue.add('task', { tag: expectedTag, seq: i })));
  await Promise.all(jobs.map((j) =&gt; j.waitUntilFinished(events, 5000)));
  await worker.close(); await events.close(); await queue.obliterate({ force: true }); await queue.close();
  return { suiteId, receivedCount: receivedTags.length, foreignCount: receivedTags.filter((t) =&gt; t !== expectedTag).length, receivedTags };
}

<span class="tok-comment">// Part A1: two concurrent runSuite calls sharing queueName='notify-shared', prefix='bull' -&gt; steal each other's jobs</span>
<span class="tok-comment">// Part A2: two concurrent runSuite calls using isolated prefix='test-iso-a' vs 'test-iso-b' + obliterate({ force: true })</span>
const inspector = new IORedis({ host: '127.0.0.1', port: 6379 });
const [goodA, goodB] = await Promise.all([
  runSuite(connection, { suiteId: 'Suite-A', queueName: 'notify', prefix: 'test-iso-a', expectedTag: 'A' }),
  runSuite(connection, { suiteId: 'Suite-B', queueName: 'notify', prefix: 'test-iso-b', expectedTag: 'B' }),
]);
assert.equal(goodA.foreignCount + goodB.foreignCount, 0);
const leftoverKeys = await inspector.keys('test-iso-*'); <span class="tok-comment">// 0</span>
inspector.disconnect();</code></pre>

<p>Real output measured on the authoring machine (macOS arm64, Node v26.8.1, temporary Redis 8.2.2 on port <code>18631</code>, BullMQ 5.81.6 — in Part A1 the exact split between Suite-A and Suite-B varies across concurrent runs, while Part A2 is always 3/3 with 0 foreign jobs and 0 leftover keys):</p>
<div class="out">=== PHAN A1: HAI SUITE CHAY SONG SONG DUNG CHUNG TEN QUEUE (KHONG CO LAP) ===
Suite-A nhan 4 job, an nham cua khac=3 [A,B,B,B]
Suite-B nhan 2 job, an nham cua khac=2 [A,A]
Ket luan A1: tong job an nham = 5 (hoac lech so luong: A=4, B=2)

=== PHAN A2: HAI SUITE CHAY SONG SONG TACH PREFIX RIENG + OBLITERATE ===
Suite-A nhan 3 job, an nham=0 [A,A,A]
Suite-B nhan 3 job, an nham=0 [B,B,B]
Khoa Redis con sot lai sau obliterate(force=true): 0

=== PHAN B: CAU CHI HOP CAT (MAC DINH NON-PRODUCTION -&gt; SANDBOX) ===
Chan SMTP that (test) -&gt; SANDBOX_BLOCKED: NODE_ENV=test cam ket noi SMTP ngoai (smtp.resend.com)
Chan R2 prod (dev)    -&gt; SANDBOX_BLOCKED: NODE_ENV=development cam ghi vao R2 bucket that (cuongthai-prod-media)
Hop cat an toan       -&gt; mode=sandbox messageId=sandbox-1 inboxCount=1</div>

<h3>4. "What if…?" scenarios, real incidents, security tests, and the Testing course map</h3>
<p>Before wiring tests into CI, walk through three real-world "What if…?" scenarios that trip up almost every Node.js developer testing BullMQ for the first time:</p>
<ul>
  <li><strong>What if you turn on <code>vi.useFakeTimers()</code> (or Jest fake timers) during a real-Redis integration test?</strong> Your test will freeze until it times out. Fake timers hijack <code>setTimeout</code> / <code>setInterval</code> inside the Node.js process, which stalls <code>ioredis</code> connection timers, BullMQ's lock renewal, and <code>waitUntilFinished</code>'s TTL clock — meanwhile <code>redis-server</code> is a completely separate OS process whose clock keeps ticking in real time. <em>Rule:</em> use fake timers or injected clocks <strong>only in Layer 1 unit tests</strong>; in Layer 2 Redis integration tests, use short real delays (<code>50–100 ms</code>) or <code>job.promote()</code>.</li>
  <li><strong>What if a test fails halfway through and throws an assertion error before reaching <code>worker.close()</code>?</strong> If cleanup lives at the bottom of the <code>it(...)</code> body instead of inside <code>afterEach()</code> / <code>finally</code>, a failing assertion skips <code>worker.close()</code>, leaving open Redis sockets/handles that keep the Node.js process alive so the test runner never exits and CI hangs for 10+ minutes until killed. Always register teardown handles in <code>afterEach</code> (as Demo 2 did with <code>activeCleanups</code>).</li>
  <li><strong>What if your test suite passes 19 times and fails randomly on the 20th run in GitHub Actions?</strong> Check three BullMQ suspects first: (1) hardcoded <code>setTimeout</code> waits instead of <code>waitUntilFinished</code>; (2) missing <code>await queueEvents.waitUntilReady()</code> before <code>queue.add()</code>; (3) shared queue name or <code>FLUSHDB</code> across parallel test files.</li>
</ul>

<div class="note-ct"><p><strong>Real incident on cuongthai.com (10/10/2026 &amp; 18/08/2026):</strong> On <strong>10/10/2026</strong>, running tests/dev locally with real Cloudflare R2 keys left junk test files inside the production bucket (requiring manual cleanup of <strong>98 files</strong>), while an automated run sent <strong>real report emails</strong> externally and triggered dozens of bounces to fake addresses. Notice that because this also happens during local <code>dev</code> or ad-hoc scripts, guarding only <code>NODE_ENV === 'test'</code> is not enough — default to <em>sandbox whenever not in production</em> as in Demo 3 Part B. Earlier, on <strong>18/08/2026</strong>, building the backend Docker image with the wrong Dockerfile (Alpine/musl with a glibc Prisma engine) produced a green build and green push, yet caused an infinite restart loop and roughly <strong>seven minutes of 502 API downtime</strong> — a runtime/packaging mismatch that neither Layer 1 unit tests nor Layer 2 local Redis integration tests can catch, underscoring why you also need a <strong>Layer 3 post-build/deploy smoke test</strong> that boots the real container and checks health/worker startup. You will also see the need to test non-happy paths in the famous <strong>GitLab.com database outage of 31/01/2017</strong> (official postmortem, 10/02/2017): periodic <code>pg_dump</code> backup jobs had been failing silently due to a version mismatch while alert emails were rejected by DMARC — proving you must test <em>failure paths and alert delivery</em>, not only the happy path.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Attacker's angle: testing only happy-path payloads leaves your worker wide open.</strong> Attackers do not only poke HTTP routes; they also exploit the asynchronous path behind them. A user submits a booking title containing <code>&#92;r&#92;nBcc: victim@example.com</code> (Email Header Injection), or floods an endpoint with malformed payloads that trigger 5 retries each and clog your worker pool, or passes an oversized JSON blob that spikes Redis memory. <em>Defense:</em> treat security edge cases as permanent unit + integration tests (just like Test #4 in Demo 1 and Test #3 in Demo 2): assert that CRLF injection and malformed payloads throw <code>UnrecoverableError</code> on attempt 1, assert payload size limits at the producer boundary (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>), and verify the Sandbox Guard rejects any live external credentials whenever <code>NODE_ENV !== 'production'</code>.</p></div>

<h4>Pointer to the Testing course (<code>/courses/testing</code>)</h4>
<p>This lesson covers the <strong>BullMQ- and Redis-specific</strong> side of testing. For deep mastery of testing methodology, test doubles, Testcontainers, flaky-test debugging, and CI pipelines in Node.js + Vitest, pair this lesson with these published lessons in the <a href="/courses/testing">Testing course</a>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke">Testing 3.4 — Designing testable code</a> &amp; <a href="/courses/testing/learn?lessonSlug=tst-3-1-phan-loai">Testing 3.1 — Stub, mock, spy, fake</a></div><div class="lz-nsub">Deep dive into Ports &amp; Adapters, Dependency Injection, and choosing the right test double without over-mocking.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/testing/learn?lessonSlug=tst-2-1-async">Testing 2.1 — Async code</a> &amp; <a href="/courses/testing/learn?lessonSlug=tst-2-2-thoi-gian">Testing 2.2 — Controlling time</a></div><div class="lz-nsub">Mastering <code>resolves/rejects</code>, race conditions, fake timers, and UTC+7 timezone traps in pure unit tests.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3 — Testcontainers for Node</a> &amp; <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">Testing 4.4 — Isolation</a></div><div class="lz-nsub">Spinning up disposable Docker containers (Postgres, Redis) automatically inside your test run and isolating state cleanly.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">Testing 8.3 — Flaky tests</a> &amp; <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-5-do-phu-flaky-ci">Node.js 14.5 — Coverage, flaky tests and CI</a></div><div class="lz-nsub">Systematic techniques to hunt down non-deterministic async tests and keep your CI pipeline trustworthy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/testing/learn?lessonSlug=tst-9-1-github-actions">Testing 9.1 — Running tests in GitHub Actions</a></div><div class="lz-nsub">Running unit and integration suites automatically on every pull request with service containers and required status checks.</div></div></div>
</div>
<p>You will also see how cuongthai.com enforces storage and email sandboxes across its real codebase in <a href="/courses/inside-cuongthai/learn?lessonSlug=inside-cuongthai-4-3-sandbox">Inside cuongthai.com 4.3 (Keeping tests away from real data stores)</a> (upcoming lesson).</p>

<h4>Illustrative CI configuration: running BullMQ tests in GitHub Actions</h4>
<p><em>(This YAML workflow is illustrative and is not executed inside this lesson because the authoring machine has no Docker Engine or GitHub Actions runner; the identical real-Redis BullMQ integration behavior was executed live in Demos 2 and 3 above.)</em></p>
<pre><code class="language-yaml"><span class="tok-comment"># .github/workflows/test-workers.yml (illustrative — requires GitHub Actions + Docker services)</span>
name: Test LabFlow Workers
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      redis:
        image: redis:7-alpine
        ports:
          - 6379:6379
        options: &gt;-
          --health-cmd "redis-cli ping"
          --health-interval 5s
          --health-timeout 3s
          --health-retries 5
    env:
      NODE_ENV: test
      REDIS_HOST: 127.0.0.1
      REDIS_PORT: 6379
      SMTP_HOST: sandbox
      R2_BUCKET: sandbox-labflow-ci
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run test:unit         <span class="tok-comment"># Layer 1: pure job logic (&lt; 2s, no Redis)</span>
      - run: npm run test:integration  <span class="tok-comment"># Layer 2: BullMQ + real Redis (unique prefix per test)</span></code></pre>

<h3>5. How teams do this at work</h3>
<ul>
  <li><strong>Keep unit tests and Redis integration tests in separate scripts (<code>test:unit</code> vs <code>test:integration</code>):</strong> developers run <code>test:unit</code> continuously in watch mode on their laptops without needing Docker running; CI runs both on every PR against a fresh ephemeral Redis container.</li>
  <li><strong>Standardize a shared <code>createTestQueue()</code> helper:</strong> never let individual developers hand-wire <code>Queue</code>/<code>Worker</code>/<code>QueueEvents</code> teardown in every test file. One shared helper automatically generates a unique <code>prefix</code>, waits for <code>waitUntilReady()</code>, registers cleanup in <code>afterEach</code> (<code>worker.close()</code> → <code>queueEvents.close()</code> → <code>obliterate({ force: true })</code> → <code>queue.close()</code>), and sets short retry delays so tests run fast.</li>
  <li><strong>PR Review checklist for every new background job:</strong> before approving any PR that adds or edits a BullMQ job, reviewers check five items: (1) Is business logic decoupled from <code>Worker</code> and unit-tested? (2) Are sequential reruns plus concurrent/stalled reruns tested, and for side effects that cannot tolerate duplicates (like charging a card) does the handler use claim-first <code>INSERT</code> <code>PRIMARY KEY</code> or a provider <code>Idempotency-Key</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>, echoing <a href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">Stripe's idempotency discipline</a>) rather than relying only on best-effort check-then-send? (3) Is there a test for permanent failure throwing <code>UnrecoverableError</code>? (4) Is there an integration test verifying retry + backoff on transient errors and confirming exhausted jobs land in <code>failed</code>? (5) Does the Sandbox Guard default to blocking external emails/uploads whenever <code>NODE_ENV !== 'production'</code>?</li>
  <li><strong>Test failure paths, not just happy paths:</strong> following the lesson of GitLab.com's 2017 incident, teams verify that exhausted jobs actually land in the <code>failed</code> set (BullMQ has no built-in dead-letter queue like SQS or RabbitMQ — teams build a separate DLQ themselves if needed, as in <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Lesson 2.2</a>) and trigger monitoring hooks rather than failing silently.</li>
</ul>

<h3>6. What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / OJT] "How do you unit test a BullMQ worker without spinning up Redis?"</strong>
    <p><em>Sample answer:</em> I apply the Humble Worker pattern — keep the <code>new Worker(...)</code> callback to a few lines that extract <code>job.data</code> and delegate to a plain async function <code>processBookingNotification(payload, deps)</code>. I inject dependencies like the repository, mailer, and clock, so unit tests pass in-memory fakes and test every branch (success, idempotency duplicate, cancelled booking, permanent vs transient errors) in milliseconds without touching Redis.</p>
    <p><em>Follow-up "why?":</em> "If unit tests cover all branches, what bugs can still slip to production if you mock BullMQ?"</p>
    <p><em>Common mistake:</em> Saying "just mock <code>bullmq</code> with <code>vi.mock('bullmq')</code>" — that tests your mock, not BullMQ's JSON serialization, Lua retry scripts, or <code>jobId</code> deduplication.</p>
  </li>
  <li><strong>[Junior · 1–2 years] "Our BullMQ integration tests are flaky on CI and sometimes hang until the CI timeout kills them. Where do you look first?"</strong>
    <p><em>Sample answer:</em> First, replace hardcoded <code>setTimeout</code> waits with <code>await queueEvents.waitUntilReady()</code> before <code>queue.add()</code> so events are not missed, await <code>job.waitUntilFinished(queueEvents, ttl)</code>, and keep <code>removeOnComplete: false</code> in test fixtures so the job key is not deleted before <code>isFinished-3.lua</code> checks it. Second, give every test case a unique <code>prefix</code> or queue name so parallel files never steal each other's jobs. Third, fix hanging runs by moving <code>worker.close()</code>, <code>queueEvents.close()</code>, <code>queue.obliterate({ force: true })</code>, and <code>queue.close()</code> into <code>afterEach</code>/<code>finally</code> so a failed assertion never leaves open Redis sockets/handles keeping the Node process alive.</p>
    <p><em>Follow-up "why?":</em> "Why does enabling <code>vi.useFakeTimers()</code> break a BullMQ integration test that talks to real Redis?"</p>
    <p><em>Common mistake:</em> Increasing <code>setTimeout</code> from 500 ms to 5000 ms — that only slows down the suite while keeping it flaky under CI CPU spikes.</p>
  </li>
  <li><strong>[Mid · 2–3 years] "How would you test a 24-hour appointment reminder job without waiting 24 hours, and how do you guarantee tests never email real customers?"</strong>
    <p><em>Sample answer:</em> Split it across two layers. In Layer 1 unit tests, extract the pure delay calculation function (<code>computeReminderDelayMs(slotStart, nowMs)</code>) and inject <code>nowMs</code> to test exact 24-hour boundaries and timezone edge cases instantly. In Layer 2 integration tests against real Redis, enqueue the job with a real <code>delay</code> (e.g. 60 seconds), assert its state is <code>'delayed'</code> and deduplicated by <code>jobId</code>, then call <code>await job.promote()</code> to execute it immediately in tens of milliseconds. For email safety even during local <code>dev</code> or ad-hoc scripts, enforce a default-safe Sandbox Guard whenever <code>NODE_ENV !== 'production'</code> that blocks any non-local SMTP host or production storage bucket and routes emails to an in-memory inbox or local Mailpit.</p>
    <p><em>Follow-up "why?":</em> "Why is checking only <code>NODE_ENV === 'test'</code> still not enough to stop accidental emails from a developer laptop?"</p>
    <p><em>Common mistake:</em> Relying on developers to "remember not to put production keys in <code>.env</code>", or only enabling the guard for <code>NODE_ENV=test</code> and forgetting <code>development</code> / unset <code>NODE_ENV</code>.</p>
  </li>
  <li><strong>[Senior · 3+ years] "Your team debates using <code>ioredis-mock</code> vs running real Redis in Docker/Testcontainers for CI. What is your architectural call?"</strong>
    <p><em>Sample answer:</em> Never use <code>ioredis-mock</code> for BullMQ integration tests. BullMQ 5 relies heavily on custom atomic Lua scripts (<code>EVALSHA</code>) and Redis Streams/Sorted Sets semantics that in-memory JS mocks either do not support or subtly diverge from — producing false-green tests. Spinning up one ephemeral real Redis container in CI (via GitHub Actions <code>services</code> or Testcontainers) starts quickly with a small memory footprint, and sharing that single Redis across parallel suites using unique <code>prefix</code> namespaces keeps the integration suite fast while faithfully testing real BullMQ behavior.</p>
    <p><em>Follow-up "why?":</em> "How do you decide which tests belong in Layer 1 vs Layer 2 so the integration suite doesn't bloat to 15 minutes?"</p>
    <p><em>Common mistake:</em> Putting every validation branch and edge case into slow integration tests instead of keeping combinatorics in Layer 1 and reserving Layer 2 for queue/DB/serialization contracts.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Set up a standalone folder and run all three demos:</strong> create <code>labflow-test/</code> (<code>npm init -y &amp;&amp; npm i bullmq ioredis</code>), start Docker Redis from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a> on port <code>6379</code>, save <code>lib-booking-processor.mjs</code> and the three demo files from the code blocks above, then run <code>node 01-unit-test-tach-hang-doi.mjs</code>, <code>node 02-integration-redis-that.mjs</code>, and <code>node 03-co-lap-prefix-va-hop-cat-test.mjs</code>. Compare Layer 1 speed (unit tests, typically a few tens of ms or less) versus Layer 2 (real Redis with retries and stalled recovery, noticeably slower depending on your machine).</li>
    <li><strong>Add a security unit test:</strong> open <code>01-unit-test-tach-hang-doi.mjs</code> and add test #6 verifying that a <code>subject</code> longer than 160 characters passed to <code>processBookingNotification</code> throws <code>UnrecoverableError</code> and records <code>0</code> sent emails in <code>deps.sentEmails</code>.</li>
    <li><strong>Verify the <code>UnrecoverableError</code> contract on real Redis:</strong> open <code>02-integration-redis-that.mjs</code>, add an integration test that enqueues a job with <code>bookingId: 'BK-MISSING'</code> (not present in SQLite) with <code>attempts: 5</code>, and assert that <code>failedJob.attemptsMade === 1</code> and <code>await failedJob.getState() === 'failed'</code>.</li>
    <li><strong>Extend the Sandbox Guard:</strong> open <code>03-co-lap-prefix-va-hop-cat-test.mjs</code>, extend <code>createNotificationRuntime</code> to also reject any <code>WEBHOOK_URL</code> that does not start with <code>http://127.0.0.1</code> or <code>http://localhost</code> whenever <code>NODE_ENV !== 'production'</code>, and verify it throws <code>SANDBOX_BLOCKED</code> even when <code>NODE_ENV</code> is <code>'development'</code> or unset.</li>
  </ol>
  <p><strong>Done when:</strong> after adding test #6 in step 2, Demo 1 reports <code>6/6 pass</code> (5 original tests + test #6, <code>fail 0</code>), typically completing in a few tens of milliseconds or less; Demo 2 passes all tests (<code>fail 0</code>, with <code>attemptsMade === 1</code> and state <code>failed</code> for <code>BK-MISSING</code>) on Docker Redis and exits cleanly without hanging; and Demo 3 logs <code>SANDBOX_BLOCKED</code> for an external webhook URL in non-production mode while keeping <code>Khoa Redis con sot lai sau obliterate(force=true): 0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Humble Worker</span><span class="v">A thin BullMQ <code>Worker</code> shell that only reads <code>job.data</code> and delegates all business logic to a pure, testable handler function.</span></div>
  <div class="kv"><span class="k">Dependency Injection</span><span class="v">Passing external dependencies (repository, mailer, clock) into a handler as parameters so unit tests can swap in fast in-memory fakes.</span></div>
  <div class="kv"><span class="k">Integration Test</span><span class="v">A test that runs your real handler inside a real BullMQ <code>Worker</code> against a real disposable Redis instance and database.</span></div>
  <div class="kv"><span class="k">QueueEvents &amp; waitUntilFinished</span><span class="v">BullMQ's event-driven mechanism to await exact job completion or final failure in tests instead of fragile <code>setTimeout</code> sleeps.</span></div>
  <div class="kv"><span class="k">job.promote()</span><span class="v">BullMQ method that moves a <code>delayed</code> job immediately into <code>wait</code>, letting tests verify 24-hour reminders in tens of milliseconds.</span></div>
  <div class="kv"><span class="k">Queue Prefix Isolation</span><span class="v">Assigning a unique BullMQ <code>prefix</code> (or queue name) per test case so parallel test suites never steal each other's jobs on a shared Redis.</span></div>
  <div class="kv"><span class="k">queue.obliterate({ force: true })</span><span class="v">Completely deletes all Redis keys belonging to a test queue during teardown (never run against production queues).</span></div>
  <div class="kv"><span class="k">Test Sandbox Guard</span><span class="v">A fail-fast startup check enabled by default whenever <code>NODE_ENV !== 'production'</code>, blocking live SMTP servers, production R2/S3 buckets, or external webhooks in both test and dev.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Decouple business logic from <code>Queue</code> and <code>Worker</code> (Humble Worker + Dependency Injection) so Layer 1 unit tests cover business rules and error branches in milliseconds without Redis — while remembering the limits of best-effort check-then-send under concurrent or crash-before-record races.</li>
  <li>Always pair unit tests with Layer 2 integration tests on <strong>real Redis</strong> (never <code>ioredis-mock</code>) to verify JSON serialization, retry/backoff, exhausted jobs landing in the <code>failed</code> set, <code>UnrecoverableError</code>, stalled recovery, <code>jobId</code> deduplication, and <code>job.promote()</code>.</li>
  <li>Eliminate flakiness with two distinct rules: call <code>await queueEvents.waitUntilReady()</code> before <code>queue.add()</code> to avoid missing events, and keep <code>removeOnComplete: false</code> in test fixtures so the job key is not deleted before <code>isFinished</code> checks it (and never enable fake timers against live Redis connections).</li>
  <li>Isolate parallel suites with a unique <code>prefix</code> or queue name per test and always tear down in <code>afterEach</code> in strict order — <code>worker.close()</code> → <code>queueEvents.close()</code> → <code>queue.obliterate({ force: true })</code> → <code>queue.close()</code> — so no open sockets/handles keep the Node process alive.</li>
  <li>Enforce a default-safe Sandbox Guard whenever <code>NODE_ENV !== 'production'</code> so neither automated tests nor local <code>dev</code> scripts can leak junk files into production storage or email real users.</li>
  <li>Next up: once your jobs are well tested, how do you follow one user request across Express, Redis, and background workers in production logs? Continue to <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2 — Tracing a request through the queue</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for Queue, Worker, QueueEvents, waitUntilFinished, promote, obliterate, and prefix options.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">BullMQ Source Code on GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Inspect BullMQ's own integration test patterns and Lua scripts such as isFinished-3.lua directly.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:test &amp; node:sqlite)</span><span class="lc-sub">Built-in test runner, assertions, and synchronous SQLite database used in this lesson's runnable demos.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Understand Redis keys, namespaces, Lua scripts, and ephemeral test server configuration.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage (31/01/2017)</span><span class="lc-sub">Official postmortem showing why silent backup job failures and unverified alert emails turn a mistake into an outage.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Test và gỡ lỗi hệ bất đồng bộ</span>
<h2>Test job và worker: lõi thuần chạy trong vài mili-giây cộng thêm test tích hợp trên Redis thật</h2>
<p class="lead">Test một HTTP API khá thẳng: bạn gửi request vào và kiểm ngay JSON trả về ở cùng thời điểm đó. Test hàng đợi việc chạy nền lại khó hơn hẳn vì công việc diễn ra <em>sau đó</em>, ở một tiến trình worker riêng, đi qua các script Lua của Redis, cơ chế thử lại (retry), khoá (lock), và bộ đếm hẹn giờ (delayed timer). Trong bài này, bạn sẽ tách sạch logic nghiệp vụ ra khỏi BullMQ để chạy unit test trong vài mili-giây không cần Redis, viết integration test ổn định trên Redis thật bằng <code>node:test</code> (ánh xạ 1-1 sang Vitest), cô lập các bộ test chạy song song bằng <code>prefix</code> riêng và <code>obliterate()</code>, dựng cầu chì hộp cát chặn gửi email/upload thật, và có bản đồ trỏ thẳng sang các bài chuyên sâu của khoá Testing.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke">Testing 3.4 (Thiết kế code dễ test: tiêm phụ thuộc, lõi thuần, ports and adapters)</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-1-vi-sao">Testing 4.1 (Vì sao cơ sở dữ liệu thật hơn cơ sở dữ liệu giả)</a>, <a href="/courses/testing/learn?lessonSlug=tst-2-1-async">Testing 2.1 (Test code bất đồng bộ)</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-2-unit-test">Node.js 14.2 (Test đơn vị, hàng giả, và những bài test không kiểm gì cả)</a>: nguyên lý tiêm phụ thuộc (Dependency Injection), phân loại stub/fake/mock và tránh bẫy mock quá đà. Bài này không giảng lại phần nền đó — thay vào đó đi sâu hoàn toàn vào <strong>đặc thù kiểm thử hàng đợi và worker BullMQ 5 trên Redis</strong>: kiến trúc Humble Worker, test hợp đồng trên Redis thật, diệt test chập chờn (kể cả bẫy thật từ <code>isFinished-3.lua</code>), cô lập song song trên Redis và hộp cát test bắt buộc.</p></div>
<p>Bài học nối tiếp trực tiếp các cơ chế đã học trong khoá này — thử lại và <code>UnrecoverableError</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>), thông điệp độc (<a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Bài 2.2</a>), idempotency (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>), chống trùng bằng <code>jobId</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>), nhắc lịch trễ (<a href="/courses/background-jobs/learn?lessonSlug=job-4-3-nhac-lich">Bài 4.3</a>), và tắt worker êm (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>) — đồng thời mở đường cho bài lần dấu request (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>) và chẩn đoán sự cố (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a>).</p>

<h3>1. Tách logic nghiệp vụ khỏi BullMQ: mẫu Humble Worker (Worker vỏ mỏng)</h3>
<p>Hãy tưởng tượng một <strong>xưởng ô tô kiểm tra động cơ mới</strong>. Thợ máy không lắp ngay một động cơ chưa từng thử lên khung xe tải rồi lái ra cao tốc chỉ để xem kim phun xăng có hoạt động không. Trước hết, họ gá động cơ lên <em>giá thử (test bench)</em> trong xưởng để kiểm từng cảm biến chỉ trong vài giây. Chỉ khi động cơ vượt qua giá thử, họ mới lắp lên khung xe và cho chạy ở <em>bãi thử thật</em> để kiểm hộp số, phanh và hệ thống treo phối hợp với nhau.</p>
<p>Worker BullMQ của bạn cần đúng sự tách đôi đó. Sai lầm phổ biến nhất khi mới làm dự án Node.js (đặc biệt ở đồ án nhóm SWP391) là nhồi toàn bộ câu truy vấn Prisma, luật kiểm tra hợp lệ, kiểm tra idempotency và lệnh gọi SMTP trực tiếp vào bên trong callback của <code>new Worker('notify', async (job) =&gt; { ... })</code>. Một khi nghiệp vụ dính cứng vào <code>Worker</code>, bạn rơi vào hai lựa chọn đều tệ:</p>
<ul>
  <li><strong>Lựa chọn tệ A — bật cả Redis, PostgreSQL và SMTP chỉ để test một nhánh <code>if</code>:</strong> muốn kiểm tra trường hợp email thiếu dấu <code>@</code> hoặc lượt đặt phòng đã bị huỷ mà mất cả vài giây dựng hạ tầng, nên cả nhóm nản và bỏ luôn viết test.</li>
  <li><strong>Lựa chọn tệ B — mock sạch <code>bullmq</code> và <code>ioredis</code> ở khắp nơi:</strong> bộ test xanh rì trong 5 ms, nhưng chẳng có một script Lua nào của BullMQ được chạy, chẳng có bước JSON hoá <code>job.data</code> nào xảy ra, và đến lúc lên production mới nổ lỗi cấu hình <code>backoff</code> hoặc thiếu <code>maxRetriesPerRequest: null</code>.</li>
</ul>
<p>Kiến trúc gọn gàng là <strong>Humble Worker (worker vỏ mỏng)</strong> — áp dụng trực tiếp mô hình Ports and Adapters (Cổng và Bộ chuyển đổi) cho hàng đợi: callback của <code>Worker</code> chỉ dài khoảng 3 dòng làm nhiệm vụ lấy <code>job.data</code> rồi chuyển cho một hàm xử lý thuần không dính gì tới framework là <code>processBookingNotification(payload, deps)</code>. Hàm này nhận rõ các phụ thuộc qua tham số (<code>repo</code>, <code>mailer</code>, <code>clock</code>) và tuyệt đối không import <code>Queue</code> hay <code>Worker</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Unit test (Không cần Redis)</span><span class="lz-v">Test hàm <code>processBookingNotification(payload, deps)</code> và các hàm thuần (như <code>computeReminderDelayMs</code>) với đồ đóng thế trong bộ nhớ (in-memory fake) và đồng hồ tiêm vào. Chạy tính bằng mili-giây; phủ sạch mọi nhánh <code>if/else</code>, luật idempotency, trạng thái huỷ phòng và lọc dữ liệu độc.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Integration test (Redis thật)</span><span class="lz-v">Cắm đúng hàm xử lý đó vào <code>Worker</code> BullMQ thật chạy với một Redis tạm cục bộ/CI và CSDL thật (SQLite/PostgreSQL). Kiểm chứng JSON serialization, <code>attempts</code>/<code>backoff</code>, <code>UnrecoverableError</code>, chống trùng <code>jobId</code>, <code>delay</code>/<code>promote()</code> và đóng kết nối sạch.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Smoke &amp; E2E test</span><span class="lz-v">Kiểm khởi động container, kết nối Redis và luồng đầu-cuối cốt lõi trong môi trường staging/sau deploy — luôn có hộp cát để không đụng bucket production hay gửi email thật cho khách.</span></div>
</div>

<h4>Chạy thử từng bước — Demo 1: Unit test lõi nghiệp vụ tách khỏi hàng đợi trong vài mili-giây</h4>
<p>Để chạy thử ngay trên máy cá nhân, tạo một thư mục mới rồi cài BullMQ và ioredis: <code>mkdir labflow-test &amp;&amp; cd labflow-test &amp;&amp; npm init -y &amp;&amp; npm i bullmq ioredis</code> (Node 22+ trên macOS/Windows/Linux; nếu bạn viết sang <code>.ts</code> thì Node chạy thẳng từ bản 22.18+ / 23.6+, còn Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>). Trong dự án xuyên suốt <strong>LabFlow Notify</strong> (hệ thống thông báo đặt lịch phòng lab), ta lưu lõi xử lý vào tệp <code>lib-booking-processor.mjs</code>. Chú ý tệp này chỉ import duy nhất <code>UnrecoverableError</code> từ <code>bullmq</code> để báo lỗi vĩnh viễn — không có socket Redis, không có <code>Queue</code>, không có <code>Worker</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// lib-booking-processor.mjs — mã đầy đủ, lưu vào thư mục labflow-test/ của bạn</span>
import { UnrecoverableError } from 'bullmq';

export class TransientDeliveryError extends Error {
  constructor(message) {
    super(message);
    this.name = 'TransientDeliveryError';
  }
}

export function computeReminderDelayMs(slotStartIso, nowMs, leadHours = 24) {
  const slotMs = Date.parse(slotStartIso);
  if (Number.isNaN(slotMs)) throw new UnrecoverableError(&#96;Invalid slotStartIso: &#36;{slotStartIso}&#96;);
  return Math.max(0, slotMs - leadHours * 60 * 60 * 1000 - nowMs);
}

export function sanitizeEmailSubject(rawSubject) {
  const text = String(rawSubject ?? '').trim();
  if (/[&#92;r&#92;n]/.test(text)) throw new UnrecoverableError('Unsafe CRLF characters detected in email subject');
  if (!text || text.length &gt; 160) throw new UnrecoverableError('Email subject must be 1..160 characters');
  return text;
}

export async function processBookingNotification(payload, deps) {
  const { repo, mailer, clock = () =&gt; new Date() } = deps;
  if (!payload || typeof payload.bookingId !== 'string' || !payload.bookingId.trim()) {
    throw new UnrecoverableError('Missing bookingId in job payload');
  }
  if (typeof payload.studentEmail !== 'string' || !payload.studentEmail.includes('@')) {
    throw new UnrecoverableError(&#96;Invalid studentEmail: &#36;{String(payload.studentEmail)}&#96;);
  }
  const subject = sanitizeEmailSubject(payload.subject ?? &#96;[LabFlow] Xac nhan phong &#36;{payload.roomCode ?? 'N/A'}&#96;);
  const booking = await repo.findBooking(payload.bookingId);
  if (!booking) throw new UnrecoverableError(&#96;Booking &#36;{payload.bookingId} not found&#96;);
  if (booking.status === 'CANCELLED') return { status: 'skipped', reason: 'booking-cancelled', bookingId: booking.id };

  <span class="tok-comment">// Chống trùng tốt nhất có thể (best-effort dưới at-least-once): check -&gt; send -&gt; record KHÔNG nguyên tử</span>
  const idempotencyKey = &#96;&#36;{payload.bookingId}:&#36;{payload.eventType ?? 'CONFIRMED'}&#96;;
  if (await repo.hasNotificationBeenSent(idempotencyKey)) {
    return { status: 'duplicate-ignored', idempotencyKey };
  }
  const receipt = await mailer.send({
    to: payload.studentEmail,
    subject,
    body: &#96;Phong &#36;{booking.roomCode} luc &#36;{booking.slotStartIso}&#96;,
    sentAtIso: clock().toISOString(),
  });
  await repo.recordNotificationSent({
    idempotencyKey, bookingId: booking.id, recipient: payload.studentEmail,
    messageId: receipt.messageId, sentAtIso: clock().toISOString(),
  });
  return { status: 'sent', idempotencyKey, messageId: receipt.messageId };
}</code></pre>

<div class="callout warn"><p><strong>Lưu ý giới hạn của chuỗi <code>hasNotificationBeenSent</code> → <code>mailer.send</code> → <code>recordNotificationSent</code>:</strong> Đây chỉ là lớp chống trùng <em>tốt nhất có thể (best-effort)</em> theo mô hình <em>at-least-once</em>, KHÔNG phải bảo đảm "đúng 1 email tuyệt đối". Vì kiểm tra và ghi sổ tách thành hai bước không nguyên tử, còn hai kẽ hở thật: (1) nếu hai job cùng khoá chạy <strong>song song</strong> (<code>concurrency &gt; 1</code>), cả hai đều vượt qua bước check và cùng gọi <code>mailer.send</code> (ta sẽ cố tình làm lộ race này ở Ca 8 của Demo 2); (2) nếu worker sập hoặc <em>stalled</em> ngay giữa lúc SMTP nhận thư và lúc ghi <code>recordNotificationSent</code>, lượt retry sau vẫn sẽ gửi lại. Để chặn race song song, bạn phải chuyển sang <strong>chiếm chỗ trước bằng lệnh <code>INSERT</code> có <code>PRIMARY KEY</code>/<code>UNIQUE</code></strong> (claim rồi mới gửi), và truyền thêm <code>Idempotency-Key</code> cho nhà cung cấp dịch vụ ngoài nếu họ hỗ trợ — xem kỹ thiết kế ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2 (Viết job idempotent)</a>.</p></div>

<p>Bây giờ lưu tệp <code>01-unit-test-tach-hang-doi.mjs</code> đầy đủ bên dưới (gồm cả hàm dựng đồ đóng thế <code>createInMemoryDeps</code> và đủ 5 ca test) vào cùng thư mục <code>labflow-test/</code> rồi chạy <code>node 01-unit-test-tach-hang-doi.mjs</code> bằng bộ <code>node:test</code> tích hợp sẵn (khi sang dự án Vitest của khoá Testing, chỉ cần đổi <code>node:test</code> sang <code>vitest</code> và <code>assert.equal</code> sang <code>expect(...).toBe(...)</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-unit-test-tach-hang-doi.mjs — tệp đầy đủ tự chạy được, không cần Redis</span>
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { UnrecoverableError } from 'bullmq';
import { computeReminderDelayMs, processBookingNotification, TransientDeliveryError } from './lib-booking-processor.mjs';

function createInMemoryDeps(initialBookings = [], opts = {}) {
  const bookings = new Map(initialBookings.map((b) =&gt; [b.id, b]));
  const sentLog = new Map();
  const sentEmails = [];
  let failTimesLeft = opts.failMailerTimes ?? 0;
  return {
    sentEmails,
    sentLog,
    repo: {
      async findBooking(id) { return bookings.get(id) ?? null; },
      async hasNotificationBeenSent(key) { return sentLog.has(key); },
      async recordNotificationSent(entry) { sentLog.set(entry.idempotencyKey, entry); },
    },
    mailer: {
      async send(msg) {
        if (failTimesLeft &gt; 0) { failTimesLeft--; throw new TransientDeliveryError('SMTP 421 temporary throttle'); }
        const messageId = &#96;msg-&#36;{sentEmails.length + 1}&#96;;
        sentEmails.push({ ...msg, messageId });
        return { messageId };
      },
    },
    clock: () =&gt; new Date('2026-12-07T08:00:00.000Z'),
  };
}

describe('LabFlow Notify — Unit test lõi thuần (không cần Redis)', () =&gt; {
  it('1) Gửi email thành công và ghi sổ idempotency cho booking hợp lệ', async () =&gt; {
    const deps = createInMemoryDeps([
      { id: 'BK-901', roomCode: 'LAB-IOT-02', slotStartIso: '2026-12-08T09:00:00.000Z', status: 'CONFIRMED' },
    ]);
    const res = await processBookingNotification(
      { bookingId: 'BK-901', studentEmail: 'cuong@fpt.edu.vn', eventType: 'CONFIRMED' }, deps
    );
    assert.equal(res.status, 'sent');
    assert.equal(res.idempotencyKey, 'BK-901:CONFIRMED');
    assert.equal(deps.sentEmails.length, 1);
    assert.equal(deps.sentEmails[0].sentAtIso, '2026-12-07T08:00:00.000Z');
  });

  it('2) Chạy lại tuần tự cùng payload lần hai -&gt; bỏ qua nhờ sổ idempotency (chống trùng tốt nhất có thể)', async () =&gt; {
    const deps = createInMemoryDeps([
      { id: 'BK-902', roomCode: 'LAB-AI-01', slotStartIso: '2026-12-08T10:00:00.000Z', status: 'CONFIRMED' },
    ]);
    const payload = { bookingId: 'BK-902', studentEmail: 'an@fpt.edu.vn', eventType: 'CONFIRMED' };
    const first = await processBookingNotification(payload, deps);
    const second = await processBookingNotification(payload, deps);
    assert.equal(first.status, 'sent');
    assert.equal(second.status, 'duplicate-ignored');
    assert.equal(deps.sentEmails.length, 1);
  });

  it('3) Booking đã bị huỷ trong CSDL -&gt; bỏ qua an toàn, không gửi email', async () =&gt; {
    const deps = createInMemoryDeps([
      { id: 'BK-903', roomCode: 'LAB-NET-03', slotStartIso: '2026-12-08T14:00:00.000Z', status: 'CANCELLED' },
    ]);
    const res = await processBookingNotification(
      { bookingId: 'BK-903', studentEmail: 'minh@fpt.edu.vn', eventType: 'CONFIRMED' }, deps
    );
    assert.equal(res.status, 'skipped');
    assert.equal(res.reason, 'booking-cancelled');
    assert.equal(deps.sentEmails.length, 0);
  });

  it('4) Lỗi vĩnh viễn (email hỏng / CRLF injection) ném UnrecoverableError; lỗi SMTP tạm thời ném lỗi thường', async () =&gt; {
    const deps = createInMemoryDeps(
      [{ id: 'BK-904', roomCode: 'LAB-SE-01', slotStartIso: '2026-12-08T15:00:00.000Z', status: 'CONFIRMED' }],
      { failMailerTimes: 1 }
    );
    await assert.rejects(
      () =&gt; processBookingNotification({ bookingId: 'BK-904', studentEmail: 'not-an-email' }, deps),
      (err) =&gt; err instanceof UnrecoverableError &amp;&amp; /Invalid studentEmail/.test(err.message)
    );
    await assert.rejects(
      () =&gt; processBookingNotification({ bookingId: 'BK-904', studentEmail: 'linh@fpt.edu.vn', subject: 'Hello&#92;r&#92;nBcc: attacker@evil.test' }, deps),
      (err) =&gt; err instanceof UnrecoverableError &amp;&amp; /CRLF/.test(err.message)
    );
    await assert.rejects(
      () =&gt; processBookingNotification({ bookingId: 'BK-904', studentEmail: 'linh@fpt.edu.vn' }, deps),
      (err) =&gt; err instanceof TransientDeliveryError &amp;&amp; !(err instanceof UnrecoverableError)
    );
  });

  it('5) Tính delay nhắc lịch 24h bằng đồng hồ tiêm vào — không cần ngủ thật 24 giờ', () =&gt; {
    const nowMs = Date.parse('2026-12-07T09:00:00.000Z');
    assert.equal(computeReminderDelayMs('2026-12-09T09:00:00.000Z', nowMs, 24), 24 * 60 * 60 * 1000);
    assert.equal(computeReminderDelayMs('2026-12-07T12:00:00.000Z', nowMs, 24), 0);
  });
});</code></pre>
<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1 — số mili-giây là của một lần chạy và sẽ hơi khác trên máy bạn):</p>
<div class="out">▶ LabFlow Notify — Unit test lõi thuần (không cần Redis)
  ✔ 1) Gửi email thành công và ghi sổ idempotency cho booking hợp lệ (1.194625ms)
  ✔ 2) Chạy lại tuần tự cùng payload lần hai -&gt; bỏ qua nhờ sổ idempotency (chống trùng tốt nhất có thể) (0.160291ms)
  ✔ 3) Booking đã bị huỷ trong CSDL -&gt; bỏ qua an toàn, không gửi email (0.080958ms)
  ✔ 4) Lỗi vĩnh viễn (email hỏng / CRLF injection) ném UnrecoverableError; lỗi SMTP tạm thời ném lỗi thường (0.386667ms)
  ✔ 5) Tính delay nhắc lịch 24h bằng đồng hồ tiêm vào — không cần ngủ thật 24 giờ (0.077333ms)
✔ LabFlow Notify — Unit test lõi thuần (không cần Redis) (2.629958ms)
ℹ tests 5
ℹ suites 1
ℹ pass 5
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 8.189584</div>
<p>Cả 5 bài test chạy xong trong đúng <strong>8,19 ms</strong> — đủ nhanh để chạy tự động mỗi lần bạn bấm Ctrl+S. Để ý ca test số 5: thay vì ngủ thật 24 tiếng hay bẻ cong đồng hồ hệ thống, ta tiêm thẳng <code>nowMs</code> như một con số bình thường và kiểm ngay được cả lịch hẹn còn xa lẫn lịch đã sát giờ.</p>

<h3>2. Vì sao chỉ unit test là chưa đủ: test tích hợp với Redis thật</h3>
<p>Nếu unit test nhanh như vậy, tại sao ta vẫn phải bật Redis thật để viết integration test (test tích hợp)? Vì BullMQ 5 không phải một mảng JavaScript đơn giản — toàn bộ cam kết quan trọng nhất của nó nằm trong các <strong>script Lua nguyên tử (atomic Lua scripts) chạy bên trong Redis</strong>. Một bộ unit test thuần (hoặc giả lập kiểu <code>vi.mock('bullmq')</code> / <code>ioredis-mock</code>) bỏ qua toàn bộ lớp Lua đó nên sẽ để lọt 6 nhóm lỗi thật hay nổ trên production:</p>

<table>
  <thead>
    <tr>
      <th>Hành vi / Hợp đồng của BullMQ</th>
      <th>Unit test (không Redis) bắt được không?</th>
      <th>Integration test (Redis thật) bắt được không?</th>
      <th>Lý do</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Luật nghiệp vụ, rẽ nhánh, lọc CRLF, logic idempotency</td>
      <td><strong>Có (nhanh nhất)</strong></td>
      <td>Có (chậm hơn)</td>
      <td>Logic JS thuần — nên phủ kỹ nhất ở Tầng 1.</td>
    </tr>
    <tr>
      <td>Tuần tự hoá JSON (<code>Date</code> biến thành <code>string</code>, <code>BigInt</code> nổ lỗi, trường <code>undefined</code> biến mất)</td>
      <td>Không</td>
      <td><strong>Có</strong></td>
      <td>Trong RAM JS bạn truyền object <code>Date</code>; đi qua Redis chỉ còn chuỗi JSON.</td>
    </tr>
    <tr>
      <td><code>attempts</code>, <code>backoff</code> và <code>UnrecoverableError</code> dừng ngay ở lần thử 1</td>
      <td>Chỉ biết hàm có ném lỗi</td>
      <td><strong>Có</strong></td>
      <td>Script Lua của BullMQ mới là nơi quyết định đẩy sang <code>:delayed</code> hay <code>:failed</code>.</td>
    </tr>
    <tr>
      <td>Chống trùng <code>jobId</code>, <code>deduplication</code> TTL, và bẫy <code>removeOnComplete: true</code> làm mất dedup</td>
      <td>Không</td>
      <td><strong>Có</strong></td>
      <td>Được thi hành nguyên tử trực tiếp bằng khoá và script Lua trong Redis. Khi <code>removeOnComplete: true</code> xoá ngay khoá job sau lúc xong, Redis không còn nhớ <code>jobId</code> đó nên lần đẩy trùng kế tiếp vẫn được nhận và chạy lại (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>).</td>
    </tr>
    <tr>
      <td><code>delay</code>, <code>priority</code>, <code>job.promote()</code> và <code>limiter</code></td>
      <td>Không</td>
      <td><strong>Có</strong></td>
      <td>Dựa trên cấu trúc Sorted Set và khoá giới hạn tốc độ thật của Redis.</td>
    </tr>
    <tr>
      <td>Rò rỉ socket, quên <code>maxRetriesPerRequest: null</code>, sai thứ tự đóng kết nối</td>
      <td>Không</td>
      <td><strong>Có</strong></td>
      <td>Chỉ kết nối <code>ioredis</code> thật mới làm lộ lỗi treo tiến trình test runner.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng <code>setTimeout(500)</code> để chờ job xong, HOẶC bật <code>removeOnComplete: true</code> khi gọi <code>job.waitUntilFinished()</code>.</strong> Thứ nhất, đừng bao giờ viết <code>await sleep(500)</code> trong test rồi cầu nguyện worker đã xử lý xong: lúc CI bận máy, job mất 600 ms là test đỏ ngẫu nhiên (flaky test — test chập chờn); lúc máy rảnh thì mỗi test lại tốn oan 490 ms chờ vô ích. Thay vào đó, hãy tách rõ <strong>hai quy tắc khác nhau</strong> khi dùng <code>QueueEvents</code> và <code>job.waitUntilFinished(queueEvents, timeoutMs)</code>: (1) <strong>Để không lọt sự kiện trên Redis Stream:</strong> luôn gọi <code>await queueEvents.waitUntilReady()</code> <em>trước</em> <code>queue.add()</code> để <code>QueueEvents</code> đã kịp đăng ký lắng nghe trước khi sự kiện phát ra; (2) <strong>Để không dính lỗi <code>"Missing key for job ... isFinished"</code>:</strong> xem mã Lua <code>isFinished-3.lua</code> của <code>bullmq@5.81.6</code> — khi <code>waitUntilFinished()</code> chạy sau lúc job đã hoàn tất và bị <code>removeOnComplete: true</code> xoá sạch khỏi Redis (<code>EXISTS == 0</code>), script <code>isFinished</code> không tìm thấy khoá job và ném lỗi (dù bạn đã gọi <code>waitUntilReady()</code> từ trước!). Đồng thời, chính <code>removeOnComplete: true</code> cũng làm mất chống trùng <code>jobId</code> vì Redis không còn lưu khoá cũ để chặn lần đẩy thứ hai (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>). Cách tránh: không bật <code>removeOnComplete: true</code> trong fixture test (dọn sạch bằng <code>queue.obliterate({ force: true })</code> ở <code>afterEach</code>), hoặc gọi <code>waitUntilFinished()</code> ngay lập tức sau <code>queue.add()</code>.</p></div>

<h4>Chạy thử từng bước — Demo 2: Test tích hợp trên Redis thật + SQLite thật</h4>
<p>Trên máy của bạn, bật Redis Docker cục bộ đã cài ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a> (<code>docker run -d --name labflow-redis -p 127.0.0.1:6379:6379 redis:7-alpine</code>), rồi lưu tệp <code>02-integration-redis-that.mjs</code> vào cùng thư mục <code>labflow-test/</code> chứa <code>lib-booking-processor.mjs</code> và chạy <code>node 02-integration-redis-that.mjs</code>. Ta cắm <em>đúng nguyên xi</em> hàm <code>processBookingNotification</code> vào một <code>Worker</code> BullMQ thật nối trực tiếp tới <code>127.0.0.1:6379</code> và một CSDL <code>node:sqlite</code> trong bộ nhớ (<code>DatabaseSync</code> có sẵn không cần cờ từ Node 22.13+; trong dự án Postgres/Prisma thật bạn thay bằng schema test hoặc Testcontainers). Do môi trường soạn không cài Mailpit, máy gửi email được mô phỏng bằng hàm trong bộ nhớ:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-integration-redis-that.mjs — kết nối trực tiếp Redis Docker (127.0.0.1:6379) từ Bài 0.2</span>
import { describe, it, afterEach } from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { DatabaseSync } from 'node:sqlite';
import { Queue, Worker, QueueEvents, Job } from 'bullmq';
import { processBookingNotification, TransientDeliveryError } from './lib-booking-processor.mjs';

const connection = { host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null };
const activeCleanups = [];

function createSqliteRepo(initialBookings = []) {
  const db = new DatabaseSync(':memory:');
  db.exec(&#96;
    CREATE TABLE bookings (id TEXT PRIMARY KEY, room_code TEXT NOT NULL, slot_start_iso TEXT NOT NULL, status TEXT NOT NULL);
    CREATE TABLE sent_notifications (idempotency_key TEXT PRIMARY KEY, booking_id TEXT NOT NULL, recipient TEXT NOT NULL, message_id TEXT NOT NULL, sent_at_iso TEXT NOT NULL);
  &#96;);
  const ins = db.prepare('INSERT INTO bookings VALUES (?, ?, ?, ?)');
  for (const b of initialBookings) ins.run(b.id, b.roomCode, b.slotStartIso, b.status);
  return {
    async findBooking(id) {
      const r = db.prepare('SELECT id, room_code, slot_start_iso, status FROM bookings WHERE id = ?').get(id);
      return r ? { id: r.id, roomCode: r.room_code, slotStartIso: r.slot_start_iso, status: r.status } : null;
    },
    async hasNotificationBeenSent(k) { return Boolean(db.prepare('SELECT 1 FROM sent_notifications WHERE idempotency_key = ?').get(k)); },
    async recordNotificationSent(e) {
      db.prepare('INSERT OR IGNORE INTO sent_notifications VALUES (?, ?, ?, ?, ?)').run(e.idempotencyKey, e.bookingId, e.recipient, e.messageId, e.sentAtIso);
    },
    countSent() { return db.prepare('SELECT COUNT(*) AS c FROM sent_notifications').get().c; },
  };
}

async function createIsolatedHarness(processorFn, opts = {}) {
  const queueName = &#96;labflow-int-&#36;{randomUUID().slice(0, 8)}&#96;;
  const queue = new Queue(queueName, { connection });
  const queueEvents = new QueueEvents(queueName, { connection });
  const worker = new Worker(queueName, processorFn, { connection, concurrency: opts.concurrency ?? 1 });
  <span class="tok-comment">// Chờ QueueEvents và Worker sẵn sàng TRƯỚC khi queue.add() để không lọt sự kiện</span>
  await Promise.all([queue.waitUntilReady(), queueEvents.waitUntilReady(), worker.waitUntilReady()]);
  activeCleanups.push(async () =&gt; {
    await worker.close();
    await queueEvents.close();
    await queue.obliterate({ force: true });
    await queue.close();
  });
  return { queueName, queue, queueEvents, worker };
}

describe('BullMQ 5 Integration Tests trên Redis thật', () =&gt; {
  afterEach(async () =&gt; { while (activeCleanups.length) await activeCleanups.pop()(); });

  <span class="tok-comment">// Ca 1..3: (1) Date qua Redis thành string; (2) SMTP 421 retry 3 lần thành công; (3) UnrecoverableError dừng ở attemptsMade=1</span>
  <span class="tok-comment">// Ca 4: Nhắc lịch trễ 60s + chống trùng jobId -&gt; promote() chạy ngay (vài chục ms); assert &lt; 3000ms để không flaky trên CI</span>
  it('4) Job nhắc lịch trễ 60s + chống trùng jobId -&gt; dùng job.promote() chạy ngay (vài chục ms) thay vì ngủ 60s', async () =&gt; {
    const repo = createSqliteRepo([{ id: 'BK-404', roomCode: 'LAB-C3', slotStartIso: '2026-12-09T09:00:00.000Z', status: 'CONFIRMED' }]);
    const { queue, queueEvents } = await createIsolatedHarness((job) =&gt;
      processBookingNotification(job.data, { repo, mailer: { async send() { return { messageId: 'm1' }; } } })
    );
    const t0 = Date.now();
    const payload = { bookingId: 'BK-404', studentEmail: 'nam@fpt.edu.vn', eventType: 'REMINDER_24H' };
    const j1 = await queue.add('remind', payload, { jobId: 'remind-BK-404', delay: 60_000 });
    await queue.add('remind', payload, { jobId: 'remind-BK-404', delay: 60_000 });
    assert.equal(await j1.getState(), 'delayed');
    await j1.promote();
    const res = await j1.waitUntilFinished(queueEvents, 5000);
    assert.equal(res.status, 'sent');
    assert.ok(Date.now() - t0 &lt; 3000);
  });

  <span class="tok-comment">// Ca 5: removeOnComplete: true + gọi waitUntilFinished sau khi job đã bị xoá -&gt; Missing key for job ... isFinished</span>
  <span class="tok-comment">// Ca 6: Lỗi tạm thời vượt quá attempts -&gt; job rơi vào tập failed với attemptsMade === attempts</span>
  it('6) Lỗi tạm thời vượt quá số attempts -&gt; job rơi vào tập failed với attemptsMade === attempts', async () =&gt; {
    const repo = createSqliteRepo([{ id: 'BK-206', roomCode: 'LAB-D4', slotStartIso: '2026-12-08T16:00:00.000Z', status: 'CONFIRMED' }]);
    let smtpCalls = 0;
    const { queue, queueEvents } = await createIsolatedHarness((job) =&gt;
      processBookingNotification(job.data, { repo, mailer: { async send() { smtpCalls++; throw new TransientDeliveryError(&#96;SMTP 421 down lan &#36;{smtpCalls}&#96;); } } })
    );
    const job = await queue.add('notify', { bookingId: 'BK-206', studentEmail: 'tu@fpt.edu.vn' }, { attempts: 3, backoff: { type: 'fixed', delay: 30 } });
    await assert.rejects(() =&gt; job.waitUntilFinished(queueEvents, 5000), /SMTP 421 down/);
    const failedJob = await Job.fromId(queue, job.id);
    assert.equal(smtpCalls, 3);
    assert.equal(failedJob.attemptsMade, 3);
    assert.equal(await failedJob.getState(), 'failed');
    assert.equal(repo.countSent(), 0);
  });

  <span class="tok-comment">// Ca 7: Worker1 sập/stalled (close(true)) ngay sau khi ghi sổ -&gt; Worker2 nhận chạy lại, idempotency chặn gửi lần hai</span>
  <span class="tok-comment">// Ca 8: Hai job cùng payload chạy song song (concurrency=2) -&gt; lộ race check-then-send gửi 2 email</span>
  it('8) Hai job cùng payload chạy song song (concurrency=2) -&gt; lộ race check-then-send gửi 2 email', async () =&gt; {
    const repo = createSqliteRepo([{ id: 'BK-208', roomCode: 'LAB-F6', slotStartIso: '2026-12-08T18:00:00.000Z', status: 'CONFIRMED' }]);
    let smtpCalls = 0;
    const { queue, queueEvents } = await createIsolatedHarness((job) =&gt;
      processBookingNotification(job.data, {
        repo,
        mailer: { async send() { await new Promise((r) =&gt; setTimeout(r, 25)); smtpCalls++; return { messageId: &#96;mock-race-&#36;{smtpCalls}&#96; }; } },
      }),
      { concurrency: 2 }
    );
    const payload = { bookingId: 'BK-208', studentEmail: 'duy@fpt.edu.vn', eventType: 'CONFIRMED' };
    const [j1, j2] = await Promise.all([queue.add('notify', payload), queue.add('notify', payload)]);
    const [r1, r2] = await Promise.all([j1.waitUntilFinished(queueEvents, 5000), j2.waitUntilFinished(queueEvents, 5000)]);
    assert.equal(r1.status, 'sent');
    assert.equal(r2.status, 'sent');
    assert.equal(smtpCalls, 2); <span class="tok-comment">// Lộ race: muốn xuống còn 1 phải claim-first bằng INSERT PRIMARY KEY (Bài 3.2)</span>
    assert.equal(repo.countSent(), 1);
  });
});</code></pre>

<p>Output chạy thật đầy đủ cả 8 ca đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — môi trường soạn bật một <code>redis-server</code> tạm cổng <code>18630</code> thay cho Docker <code>6379</code>; hành vi BullMQ giống hệt):</p>
<div class="out">▶ BullMQ 5 Integration Tests trên Redis thật (cổng 18630)
  ✔ 1) Qua Redis, Date trong job.data bị JSON hoá thành string — unit test thuần không thấy được (18.304042ms)
  ✔ 2) Lỗi tạm thời (SMTP 421) retry đủ 3 lần với backoff ngắn rồi thành công, ghi đúng 1 dòng SQLite (243.932833ms)
  ✔ 3) Payload độc ném UnrecoverableError -&gt; dừng ngay ở attemptsMade=1 dù cấu hình attempts=4 (7.585416ms)
  ✔ 4) Job nhắc lịch trễ 60s + chống trùng jobId -&gt; dùng job.promote() chạy ngay (vài chục ms) thay vì ngủ 60s (9.231666ms)
  ✔ 5) Tái hiện bẫy thật từ isFinished-3.lua: removeOnComplete: true + gọi waitUntilFinished sau khi job đã xong (7.390708ms)
  ✔ 6) Lỗi tạm thời vượt quá số attempts -&gt; job rơi vào tập failed với attemptsMade === attempts (178.957208ms)
  ✔ 7) Worker sập/stalled ngay sau khi ghi sổ -&gt; worker khác nhận chạy lại, sổ idempotency chặn gửi lần hai (214.085875ms)
  ✔ 8) Hai job cùng payload chạy song song (concurrency=2) -&gt; lộ race check-then-send gửi 2 email (33.103041ms)
✔ BullMQ 5 Integration Tests trên Redis thật (cổng 18630) (824.451084ms)
ℹ tests 8
ℹ suites 1
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 827.145792</div>
<p>Nhìn 3 ca mới (Ca 6, 7, 8) — đây chính là những tình huống hay làm sập hệ thống nhất mà unit test thuần khó chạm tới: <strong>Ca 6</strong> kiểm chứng khi lỗi tạm thời kéo dài vượt quá <code>attempts</code>, job rơi đúng vào tập <code>failed</code> với <code>attemptsMade === attempts</code>; <strong>Ca 7</strong> mô phỏng <code>worker1</code> sập đột ngột (<code>close(true)</code>) ngay sau khi ghi sổ SQLite nhưng chưa kịp báo xong cho Redis — <code>worker2</code> phát hiện job bị <em>stalled</em> (hết <code>lockDuration</code>), bốc chạy lại và lớp idempotency chặn gửi trùng (<code>smtpCalls === 1</code>), còn nếu sập <em>trước</em> khi ghi sổ thì vẫn phải nhờ claim-first hoặc <code>Idempotency-Key</code> phía nhà cung cấp; và <strong>Ca 8</strong> cố tình đẩy 2 job trùng payload chạy song song (<code>concurrency: 2</code>) để phơi bày tận mắt lỗi race của mô hình check-then-send (<code>smtpCalls === 2</code> dù SQLite chỉ còn 1 dòng). Trọn bộ 8 ca trên Redis thật chạy xong trong <strong>827 ms</strong> và tiến trình Node thoát êm không treo socket nào.</p>

<h3>3. Cô lập khi chạy song song trên Redis, dọn dẹp sạch và cầu chì hộp cát test</h3>
<p>Các bộ chạy test hiện đại (Vitest, Jest, <code>node --test</code>) mặc định chạy nhiều tệp test <strong>song song</strong> cùng lúc. Nếu Tệp Test A và Tệp Test B cùng nối tới một container Redis và cùng tạo hàng đợi tên <code>'notifications'</code> với tiền tố (<code>prefix</code>) mặc định <code>'bull'</code>, Worker A sẽ lẳng lặng bốc nhầm job mà Test B vừa đẩy vào — và ngược lại. Tệ hơn nữa, nếu Test A gọi <code>FLUSHDB</code> trong <code>afterEach</code>, nó xoá trắng luôn các job đang chạy dở của Test B.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Cô lập không gian tên</span><span class="lz-d">Sinh <code>prefix</code> riêng (hoặc tên queue gắn <code>randomUUID()</code>) cho từng bài test, kèm schema DB/SQLite riêng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chờ sẵn sàng</span><span class="lz-d">Tạo <code>Queue</code>, <code>QueueEvents</code>, <code>Worker</code> (backoff ngắn cho test), rồi gọi <code>await Promise.all([...waitUntilReady()])</code> trước khi đẩy job.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chờ theo sự kiện</span><span class="lz-d">Đẩy job, dùng <code>job.promote()</code> cho job trễ, và chờ bằng <code>job.waitUntilFinished(queueEvents, ttl)</code> thay vì <code>setTimeout</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Khẳng định đa lớp</span><span class="lz-d">Kiểm kết quả/trạng thái BullMQ (<code>Job.fromId</code>), dòng dữ liệu thật trong DB, và email nằm trong hộp thư hộp cát.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Dọn đúng thứ tự</span><span class="lz-d">Luôn đặt trong <code>afterEach</code>/<code>finally</code>: <code>worker.close()</code> → <code>queueEvents.close()</code> → <code>queue.obliterate({ force: true })</code> → <code>queue.close()</code>.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Chiến lược dọn / cô lập Redis</th>
      <th>An toàn khi chạy song song nhiều tệp?</th>
      <th>Xoá hết <code>completed</code>, <code>failed</code>, <code>delayed</code>, scheduler?</th>
      <th>Kết luận</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>redis.flushdb()</code></td>
      <td><strong>Không</strong> (xoá luôn dữ liệu bộ test khác)</td>
      <td>Có (xoá cả DB Redis)</td>
      <td>Chỉ dùng được khi ép runner chạy tuần tự tuyệt đối trên Redis riêng.</td>
    </tr>
    <tr>
      <td><code>await queue.drain(true)</code></td>
      <td>Chỉ khi tên queue riêng</td>
      <td><strong>Không</strong> (chừa lại <code>completed</code>, <code>failed</code>, <code>active</code>)</td>
      <td>Không đủ sạch; các <code>jobId</code> còn sót ở <code>completed</code> vẫn làm lệch bài test dedup sau đó.</td>
    </tr>
    <tr>
      <td><code>await queue.obliterate({ force: true })</code></td>
      <td>Chỉ khi tên queue/prefix riêng</td>
      <td><strong>Có</strong> (xoá sạch mọi khoá của hàng đợi đó)</td>
      <td>Rất tốt để dọn sau khi gọi <code>worker.close()</code>; tuyệt đối không gọi lên queue production!</td>
    </tr>
    <tr>
      <td><strong><code>prefix</code> / tên queue duy nhất theo từng test + <code>obliterate({ force: true })</code></strong></td>
      <td><strong>Có (tách biệt hoàn toàn không gian khoá)</strong></td>
      <td><strong>Có (0 khoá còn sót)</strong></td>
      <td><strong>Chuẩn khuyến nghị</strong> cho bộ test CI chạy song song trên một container Redis dùng chung.</td>
    </tr>
  </tbody>
</table>

<p>Quan trọng không kém việc cô lập Redis là cô lập <strong>hiệu ứng phụ ra bên ngoài (external side-effects)</strong>: máy chủ gửi email (SMTP/Resend), kho lưu trữ ảnh (Cloudflare R2/S3), webhook hay cổng thanh toán. Worker chạy nền thường tự động đọc biến môi trường ngay lúc khởi động. Nếu chỉ bật cầu chì khi <code>NODE_ENV === 'test'</code>, bạn vẫn để hở một lỗ hổng lớn: khi lập trình viên chạy <code>npm run dev</code> hoặc chạy một script thử nghiệm trên máy cá nhân (lúc đó <code>NODE_ENV</code> là <code>'development'</code> hoặc chưa đặt) với tệp <code>.env</code> còn khoá thật, cầu chì sẽ không kích hoạt — và đúng kẽ hở đó đã gây ra sự cố <code>10/10/2026</code> ở Mục 4! Nguyên tắc an toàn hơn là <strong>mặc định "không phải production thì dùng hộp cát" (<code>NODE_ENV !== 'production'</code>)</strong>: mọi môi trường <code>test</code>, <code>development</code> hay quên đặt <code>NODE_ENV</code> đều tự động bật <strong>Cầu chì Hộp cát (Sandbox Guard)</strong> và từ chối khởi động ngay nếu <code>SMTP_HOST</code> trỏ ra ngoài máy cục bộ/hộp cát hoặc <code>R2_BUCKET</code> không mang tiền tố/hậu tố hộp cát.</p>

<h4>Chạy thử từng bước — Demo 3: Đụng hàng đợi song song vs tách <code>prefix</code> riêng + Cầu chì hộp cát</h4>
<p>Lưu tệp <code>03-co-lap-prefix-va-hop-cat-test.mjs</code> vào thư mục <code>labflow-test/</code> rồi chạy <code>node 03-co-lap-prefix-va-hop-cat-test.mjs</code> với Redis Docker trên cổng <code>6379</code>. Phần A1 cho hai bộ test chạy song song vào chung hàng đợi <code>notify-shared</code> để tận mắt thấy chúng ăn nhầm job của nhau; Phần A2 tách mỗi bộ test sang một <code>prefix</code> BullMQ riêng (<code>test-iso-a</code> và <code>test-iso-b</code>) rồi kiểm chứng 0 job ăn nhầm và 0 khoá sót sau <code>obliterate({ force: true })</code>; Phần B thử kích hoạt Cầu chì Hộp cát mặc định non-production cho cả <code>NODE_ENV=test</code> (chặn SMTP thật) lẫn <code>NODE_ENV=development</code> (chặn R2 bucket production):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-co-lap-prefix-va-hop-cat-test.mjs — kết nối Redis Docker (127.0.0.1:6379)</span>
import assert from 'node:assert/strict';
import IORedis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';

const connection = { host: '127.0.0.1', port: 6379, maxRetriesPerRequest: null };
const sleep = (ms) =&gt; new Promise((r) =&gt; setTimeout(r, ms));

function createNotificationRuntime(env) {
  if (env.NODE_ENV !== 'production') {
    const modeLabel = env.NODE_ENV ?? 'unset';
    const smtpHost = env.SMTP_HOST ?? '';
    const r2Bucket = env.R2_BUCKET ?? '';
    const isLocalSmtp = smtpHost === '' || smtpHost === 'sandbox' || smtpHost === '127.0.0.1' || smtpHost === 'localhost';
    const isSafeBucket = r2Bucket === '' || r2Bucket.startsWith('sandbox-') || r2Bucket.endsWith('-test');
    if (!isLocalSmtp) throw new Error(&#96;SANDBOX_BLOCKED: NODE_ENV=&#36;{modeLabel} cam ket noi SMTP ngoai (&#36;{smtpHost})&#96;);
    if (!isSafeBucket) throw new Error(&#96;SANDBOX_BLOCKED: NODE_ENV=&#36;{modeLabel} cam ghi vao R2 bucket that (&#36;{r2Bucket})&#96;);
    const inbox = [];
    return { mode: 'sandbox', inbox, mailer: { async send(m) { inbox.push(m); return { messageId: &#96;sandbox-&#36;{inbox.length}&#96; }; } } };
  }
  return { mode: 'production', inbox: null, mailer: { async send() { return { messageId: 'prod' }; } } };
}

async function runSuite(conn, { suiteId, queueName, prefix, expectedTag }) {
  const queue = new Queue(queueName, { connection: conn, prefix });
  const events = new QueueEvents(queueName, { connection: conn, prefix });
  const receivedTags = [];
  const worker = new Worker(queueName, async (job) =&gt; {
    await sleep(15);
    receivedTags.push(job.data.tag);
    return { handledBy: suiteId, tag: job.data.tag };
  }, { connection: conn, prefix, concurrency: 2 });
  await Promise.all([queue.waitUntilReady(), events.waitUntilReady(), worker.waitUntilReady()]);
  const jobs = await Promise.all([1, 2, 3].map((i) =&gt; queue.add('task', { tag: expectedTag, seq: i })));
  await Promise.all(jobs.map((j) =&gt; j.waitUntilFinished(events, 5000)));
  await worker.close(); await events.close(); await queue.obliterate({ force: true }); await queue.close();
  return { suiteId, receivedCount: receivedTags.length, foreignCount: receivedTags.filter((t) =&gt; t !== expectedTag).length, receivedTags };
}

<span class="tok-comment">// Phần A1: chạy 2 runSuite song song chung queueName='notify-shared', prefix='bull' -&gt; ăn nhầm job của nhau</span>
<span class="tok-comment">// Phần A2: chạy 2 runSuite song song tách prefix='test-iso-a' vs 'test-iso-b' + obliterate({ force: true })</span>
const inspector = new IORedis({ host: '127.0.0.1', port: 6379 });
const [goodA, goodB] = await Promise.all([
  runSuite(connection, { suiteId: 'Suite-A', queueName: 'notify', prefix: 'test-iso-a', expectedTag: 'A' }),
  runSuite(connection, { suiteId: 'Suite-B', queueName: 'notify', prefix: 'test-iso-b', expectedTag: 'B' }),
]);
assert.equal(goodA.foreignCount + goodB.foreignCount, 0);
const leftoverKeys = await inspector.keys('test-iso-*'); <span class="tok-comment">// 0</span>
inspector.disconnect();</code></pre>

<p>Output chạy thật đo trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2 tạm cổng <code>18631</code>, BullMQ 5.81.6 — ở Phần A1 tỉ lệ ăn nhầm giữa Suite-A và Suite-B thay đổi theo từng lần chạy song song, còn Phần A2 luôn luôn đúng 3/3, 0 job ăn nhầm và 0 khoá sót):</p>
<div class="out">=== PHAN A1: HAI SUITE CHAY SONG SONG DUNG CHUNG TEN QUEUE (KHONG CO LAP) ===
Suite-A nhan 4 job, an nham cua khac=3 [A,B,B,B]
Suite-B nhan 2 job, an nham cua khac=2 [A,A]
Ket luan A1: tong job an nham = 5 (hoac lech so luong: A=4, B=2)

=== PHAN A2: HAI SUITE CHAY SONG SONG TACH PREFIX RIENG + OBLITERATE ===
Suite-A nhan 3 job, an nham=0 [A,A,A]
Suite-B nhan 3 job, an nham=0 [B,B,B]
Khoa Redis con sot lai sau obliterate(force=true): 0

=== PHAN B: CAU CHI HOP CAT (MAC DINH NON-PRODUCTION -&gt; SANDBOX) ===
Chan SMTP that (test) -&gt; SANDBOX_BLOCKED: NODE_ENV=test cam ket noi SMTP ngoai (smtp.resend.com)
Chan R2 prod (dev)    -&gt; SANDBOX_BLOCKED: NODE_ENV=development cam ghi vao R2 bucket that (cuongthai-prod-media)
Hop cat an toan       -&gt; mode=sandbox messageId=sandbox-1 inboxCount=1</div>

<h3>4. Tình huống "Nếu… thì sao?", sự cố thật, góc kẻ xấu và bản đồ trỏ khoá Testing</h3>
<p>Trước khi đưa bộ test lên CI, hãy trả lời nhanh 3 câu hỏi "Nếu… thì sao?" mà hầu như lập trình viên Node.js nào mới test BullMQ cũng từng vấp phải:</p>
<ul>
  <li><strong>Nếu bạn bật <code>vi.useFakeTimers()</code> (đồng hồ giả của Vitest/Jest) khi chạy test tích hợp với Redis thật thì sao?</strong> Bài test sẽ treo cứng cho tới lúc timeout. Đồng hồ giả đánh chặn <code>setTimeout</code>/<code>setInterval</code> bên trong tiến trình Node.js, làm tê liệt nhịp giữ kết nối của <code>ioredis</code>, vòng gia hạn lock của BullMQ và cả đồng hồ TTL của <code>waitUntilFinished</code> — trong khi <code>redis-server</code> là một tiến trình hệ điều hành khác, đồng hồ của nó vẫn chạy thật. <em>Quy tắc:</em> chỉ dùng fake timers hoặc đồng hồ tiêm vào ở <strong>Tầng 1 (unit test)</strong>; sang Tầng 2 (Redis thật) hãy dùng delay ngắn thật (<code>50–100 ms</code>) hoặc <code>job.promote()</code>.</li>
  <li><strong>Nếu bài test thất bại giữa chừng và ném lỗi assert trước khi chạy tới dòng <code>worker.close()</code> thì sao?</strong> Nếu lệnh dọn dẹp nằm ở cuối hàm <code>it(...)</code> thay vì đặt trong <code>afterEach()</code> / <code>finally</code>, một lỗi assert sẽ bỏ qua <code>worker.close()</code>, để hở các socket/handle Redis còn mở giữ tiến trình Node không thoát được, nên CI treo 10+ phút tới khi bị giết. Luôn đăng ký dọn tài nguyên vào <code>afterEach</code> (như mảng <code>activeCleanups</code> ở Demo 2).</li>
  <li><strong>Nếu bộ test trên GitHub Actions chạy 19 lần xanh nhưng lần thứ 20 bỗng đỏ timeout (flaky)?</strong> Kiểm tra ngay 3 nghi phạm quen mặt của BullMQ: (1) dùng <code>setTimeout</code> cứng thay cho <code>waitUntilFinished</code>; (2) quên <code>await queueEvents.waitUntilReady()</code> trước khi <code>queue.add()</code>; (3) dùng chung tên queue hoặc gọi <code>FLUSHDB</code> khi runner đang chạy song song nhiều tệp test.</li>
</ul>

<div class="note-ct"><p><strong>Sự cố thật trên chính cuongthai.com (10/10/2026 &amp; 18/08/2026):</strong> Ngày <strong>10/10/2026</strong>, chạy test/dev ở máy cá nhân với khoá Cloudflare R2 thật đã để lại rác test trên chính bucket production (phải dọn tay <strong>98 tệp</strong>); đồng thời một lượt chạy tự động gửi <strong>email báo cáo thật</strong> ra ngoài và gây hàng chục thư bị trả về tới địa chỉ giả. Lưu ý vì sự cố còn xảy ra lúc chạy <code>dev</code> hoặc script máy cá nhân, cầu chì chỉ kiểm <code>NODE_ENV === 'test'</code> là chưa đủ — phải mặc định <em>không phải production thì bật hộp cát</em> như Demo 3 Phần B. Trước đó, ngày <strong>18/08/2026</strong>, dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc) cho ra build xanh, đẩy xanh nhưng container khởi động lại vô tận làm <strong>API chết 502 khoảng bảy phút</strong> — lỗi này nằm ở môi trường runtime/đóng gói, nên cả unit test (Tầng 1) lẫn integration test Redis trên máy dev (Tầng 2) đều không bắt được; bạn cần thêm <strong>smoke test sau khi build/deploy (Tầng 3)</strong> để khởi động container thật và kiểm health/worker boot. Cùng tinh thần kiểm đủ các đường chạy nằm trong sự cố <strong>GitLab.com ngày 31/01/2017</strong> (postmortem chính thức ngày 10/02/2017): tác vụ sao lưu <code>pg_dump</code> định kỳ đã hỏng âm thầm vì lệch phiên bản còn email cảnh báo bị DMARC chặn — chứng minh bạn phải test cả <em>đường thất bại và luồng báo lỗi</em>, không chỉ test mỗi kịch bản đẹp (happy path).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc kẻ xấu: chỉ viết test cho dữ liệu đẹp để hở nguyên cánh cửa sau của worker.</strong> Kẻ xấu không chỉ chọc vào route HTTP mà còn lợi dụng đường chạy nền phía sau. Kẻ tấn công gửi tiêu đề đặt phòng chứa <code>&#92;r&#92;nBcc: victim@example.com</code> (tấn công chèn tiêu đề email — Email Header Injection), hoặc bơm liên tục payload sai cấu trúc để mỗi job đốt 5 lượt retry làm nghẽn toàn bộ worker, hoặc nhét JSON khổng lồ làm phình RAM Redis. <em>Cách phòng:</em> biến các ca tấn công thành test bảo mật tự động ngay ở Tầng 1 và Tầng 2 (như Ca 4 của Demo 1 và Ca 3 của Demo 2): kiểm chứng CRLF injection và payload hỏng bị chặn bằng <code>UnrecoverableError</code> ngay lần thử 1, kiểm trần kích thước payload ngay phía producer (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>), và kiểm Cầu chì Hộp cát chặn mọi khoá dịch vụ ngoài khi <code>NODE_ENV !== 'production'</code>.</p></div>

<h4>Trỏ sang khoá Testing (<code>/courses/testing</code>)</h4>
<p>Bài này tập trung vào phần kiểm thử <strong>đặc thù cho BullMQ và Redis</strong>. Để nắm chắc toàn bộ phương pháp kiểm thử phần mềm, đồ đóng thế (test doubles), Testcontainers, săn test chập chờn và dựng CI bằng Vitest, hãy học kết hợp các bài đã xuất bản trong <a href="/courses/testing">khoá Testing</a>:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke">Testing 3.4 — Thiết kế code dễ test</a> &amp; <a href="/courses/testing/learn?lessonSlug=tst-3-1-phan-loai">Testing 3.1 — Stub, mock, spy, fake</a></div><div class="lz-nsub">Đào sâu Ports &amp; Adapters, tiêm phụ thuộc (Dependency Injection) và cách chọn đúng loại đồ đóng thế để tránh mock quá đà.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/testing/learn?lessonSlug=tst-2-1-async">Testing 2.1 — Test code bất đồng bộ</a> &amp; <a href="/courses/testing/learn?lessonSlug=tst-2-2-thoi-gian">Testing 2.2 — Kiểm soát thời gian</a></div><div class="lz-nsub">Làm chủ <code>resolves/rejects</code>, lỗi tranh chấp (race condition), fake timers và bẫy múi giờ UTC+7 trong unit test thuần.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/testing/learn?lessonSlug=tst-4-3-testcontainers">Testing 4.3 — Testcontainers cho Node</a> &amp; <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">Testing 4.4 — Cô lập dữ liệu test</a></div><div class="lz-nsub">Tự động bật container Docker tạm (PostgreSQL, Redis) ngay trong lượt chạy test và giữ các ca test không dẫm dữ liệu nhau.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">Testing 8.3 — Test chập chờn (Flaky)</a> &amp; <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-5-do-phu-flaky-ci">Node.js 14.5 — Độ phủ, test chập chờn và CI</a></div><div class="lz-nsub">Phương pháp tìm nguyên nhân bất định trong test bất đồng bộ để bộ CI luôn đáng tin cậy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle"><a href="/courses/testing/learn?lessonSlug=tst-9-1-github-actions">Testing 9.1 — Chạy test trong GitHub Actions</a></div><div class="lz-nsub">Tự động chạy cả bộ unit và integration test trên mọi pull request với service container và check bắt buộc.</div></div></div>
</div>
<p>Ngoài ra, bạn sẽ học kỹ cách triển khai hộp cát dữ liệu và email trên hệ thống thật của cuongthai.com ở bài <a href="/courses/inside-cuongthai/learn?lessonSlug=inside-cuongthai-4-3-sandbox">Inside cuongthai.com 4.3 (Giữ test tránh xa kho dữ liệu thật)</a> (bài đang soạn).</p>

<h4>Cấu hình CI minh hoạ: chạy test BullMQ trên GitHub Actions</h4>
<p><em>(Đoạn cấu hình YAML dưới đây chỉ để minh hoạ và không chạy trực tiếp trong bài — cần Docker Engine và GitHub Actions runner; hành vi chạy test tích hợp BullMQ trên Redis thật tương đương đã chạy kiểm chứng ở Demo 2 và Demo 3 phía trên.)</em></p>
<pre><code class="language-yaml"><span class="tok-comment"># .github/workflows/test-workers.yml (minh hoạ — cần GitHub Actions + Docker services)</span>
name: Test LabFlow Workers
on: [push, pull_request]
jobs:
  test:
    runs-on: ubuntu-latest
    services:
      redis:
        image: redis:7-alpine
        ports:
          - 6379:6379
        options: &gt;-
          --health-cmd "redis-cli ping"
          --health-interval 5s
          --health-timeout 3s
          --health-retries 5
    env:
      NODE_ENV: test
      REDIS_HOST: 127.0.0.1
      REDIS_PORT: 6379
      SMTP_HOST: sandbox
      R2_BUCKET: sandbox-labflow-ci
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with:
          node-version: 22
      - run: npm ci
      - run: npm run test:unit         <span class="tok-comment"># Tầng 1: lõi nghiệp vụ thuần (&lt; 2s, không cần Redis)</span>
      - run: npm run test:integration  <span class="tok-comment"># Tầng 2: BullMQ + Redis thật (prefix riêng mỗi test)</span></code></pre>

<h3>5. Ở công ty làm thế nào?</h3>
<ul>
  <li><strong>Tách hai lệnh chạy rõ ràng (<code>test:unit</code> và <code>test:integration</code>):</strong> lập trình viên chạy <code>test:unit</code> liên tục ở chế độ watch trên máy cá nhân mà không cần bật Docker; còn CI chạy đủ cả hai tầng trên mọi PR với một container Redis tạm sạch tinh.</li>
  <li><strong>Chuẩn hoá một hàm dựng chung <code>createTestQueue()</code>:</strong> không để từng người tự viết tay đoạn đóng <code>Queue</code>/<code>Worker</code>/<code>QueueEvents</code> ở từng tệp test. Một helper dùng chung sẽ tự sinh <code>prefix</code> duy nhất, chờ <code>waitUntilReady()</code>, đăng ký teardown vào <code>afterEach</code> (<code>worker.close()</code> → <code>queueEvents.close()</code> → <code>obliterate({ force: true })</code> → <code>queue.close()</code>), và gán backoff ngắn cho môi trường test.</li>
  <li><strong>Checklist review PR cho mọi job chạy nền mới:</strong> trước khi duyệt bất kỳ PR nào thêm hoặc sửa job BullMQ, người review luôn soát 5 câu: (1) Logic nghiệp vụ đã tách khỏi <code>Worker</code> và có unit test chưa? (2) Có test kiểm tra chạy lại tuần tự lẫn chạy song song/stalled chưa, và nếu side-effect không chấp nhận gửi trùng (như trừ tiền) thì đã dùng <code>INSERT</code> <code>PRIMARY KEY</code> chiếm chỗ trước hoặc <code>Idempotency-Key</code> phía nhà cung cấp (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>, kỷ luật <a href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">idempotency của Stripe</a>) thay vì chỉ check-then-send tốt nhất có thể chưa? (3) Có test lỗi vĩnh viễn ném <code>UnrecoverableError</code> chưa? (4) Có integration test kiểm chứng retry + backoff khi gặp lỗi tạm thời và kiểm job rơi vào <code>failed</code> khi hết lượt chưa? (5) Cầu chì hộp cát có mặc định chặn email/upload ra ngoài khi <code>NODE_ENV !== 'production'</code> không?</li>
  <li><strong>Test cả đường thất bại chứ không chỉ đường đẹp:</strong> rút bài học từ sự cố GitLab.com 2017, các đội ngũ backend luôn viết test xác nhận job hết lượt retry thực sự rơi vào tập <code>failed</code> (BullMQ không có dead-letter queue dựng sẵn như SQS hay RabbitMQ — nếu cần DLQ riêng phải tự lập như <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Bài 2.2</a>) và kích hoạt móc cảnh báo chứ không im lặng chìm xuồng.</li>
</ul>

<h3>6. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Thực tập / OJT] "Làm sao bạn viết unit test cho một BullMQ worker mà không phải bật Redis?"</strong>
    <p><em>Trả lời mẫu:</em> Em áp dụng mẫu Humble Worker — giữ phần callback của <code>new Worker(...)</code> thật mỏng, chỉ lấy <code>job.data</code> rồi gọi hàm xử lý bất đồng bộ thuần <code>processBookingNotification(payload, deps)</code>. Các phụ thuộc như repository, mailer và clock đều được tiêm qua tham số, nên unit test chỉ cần truyền đồ đóng thế trong bộ nhớ để kiểm sạch mọi nhánh (thành công, trùng idempotency, booking đã huỷ, lỗi vĩnh viễn vs lỗi tạm thời) trong vài mili-giây mà không đụng tới Redis.</p>
    <p><em>Câu hỏi đào sâu ("vì sao?"):</em> "Nếu unit test đã phủ hết các nhánh <code>if/else</code>, vậy bạn sẽ bỏ sót những bug gì nếu mock luôn BullMQ?"</p>
    <p><em>Lỗi hay gặp:</em> Trả lời "chỉ cần dùng <code>vi.mock('bullmq')</code> là xong" — làm vậy bạn chỉ đang test bản mock tự viết chứ không kiểm được JSON serialization, script Lua retry hay chống trùng <code>jobId</code> của BullMQ.</p>
  </li>
  <li><strong>[Junior · 1–2 năm] "Bộ integration test BullMQ trên CI của team thỉnh thoảng bị đỏ chập chờn (flaky) và đôi lúc treo mãi tới khi hết giờ CI. Bạn sẽ tìm và sửa từ đâu?"</strong>
    <p><em>Trả lời mẫu:</em> Thứ nhất, bỏ sạch mọi lệnh ngủ cứng <code>setTimeout</code>, gọi <code>await queueEvents.waitUntilReady()</code> trước <code>queue.add()</code> để không lọt sự kiện, chờ bằng <code>await job.waitUntilFinished(queueEvents, ttl)</code>, và không bật <code>removeOnComplete: true</code> trong fixture test để khoá job không bị xoá trước khi <code>isFinished-3.lua</code> kiểm tra. Thứ hai, cấp <code>prefix</code> hoặc tên queue duy nhất cho từng ca test để các tệp test chạy song song không ăn nhầm job của nhau. Thứ ba, sửa lỗi treo tiến trình bằng cách đưa chuỗi đóng <code>worker.close()</code> → <code>queueEvents.close()</code> → <code>queue.obliterate({ force: true })</code> → <code>queue.close()</code> vào <code>afterEach</code>/<code>finally</code> để dù test fail giữa chừng vẫn đóng hết socket/handle Redis đang giữ tiến trình Node sống.</p>
    <p><em>Câu hỏi đào sâu ("vì sao?"):</em> "Vì sao bật <code>vi.useFakeTimers()</code> lại làm treo bộ test tích hợp đang nối vào Redis thật?"</p>
    <p><em>Lỗi hay gặp:</em> Chỉ tăng <code>setTimeout</code> từ 500 ms lên 5000 ms — cách đó chỉ làm bộ test chậm rì mà vẫn tiếp tục chập chờn mỗi khi CPU của CI bận.</p>
  </li>
  <li><strong>[Mid · 2–3 năm] "Làm sao test một job nhắc lịch hẹn trễ 24 giờ mà không phải chờ thật 24 giờ, và đảm bảo chạy test không bao giờ bắn email thật cho khách?"</strong>
    <p><em>Trả lời mẫu:</em> Chia hai tầng. Ở Tầng 1 (unit test), tách riêng hàm thuần tính độ trễ (<code>computeReminderDelayMs(slotStart, nowMs)</code>) và tiêm <code>nowMs</code> để kiểm mọi mốc biên 24 giờ và múi giờ ngay lập tức. Ở Tầng 2 (integration test với Redis thật), đẩy job với <code>delay</code> thật (ví dụ 60 giây), khẳng định trạng thái là <code>'delayed'</code> và chống trùng theo <code>jobId</code>, rồi gọi <code>await job.promote()</code> để kéo job sang chạy ngay trong vài chục mili-giây. Để chống bắn email thật kể cả lúc chạy <code>dev</code> hoặc script cá nhân, cài cầu chì hộp cát mặc định "không phải production thì dùng sandbox" (<code>NODE_ENV !== 'production'</code>): nếu SMTP trỏ ra ngoài máy cục bộ hoặc bucket R2 không có tiền tố sandbox thì ném lỗi chặn chạy ngay.</p>
    <p><em>Câu hỏi đào sâu ("vì sao?"):</em> "Vì sao chỉ kiểm <code>NODE_ENV === 'test'</code> vẫn có thể để lọt email thật từ máy dev?"</p>
    <p><em>Lỗi hay gặp:</em> Trông chờ vào kỷ luật "nhắc anh em đừng bỏ key thật vào <code>.env</code>" hoặc chỉ chặn ở <code>NODE_ENV=test</code> mà quên mất môi trường <code>development</code> / script chưa đặt <code>NODE_ENV</code>.</p>
  </li>
  <li><strong>[Senior · 3+ năm] "Team đang tranh cãi nên dùng <code>ioredis-mock</code> cho nhanh hay bật Redis thật bằng Docker/Testcontainers trên CI. Bạn chốt thế nào?"</strong>
    <p><em>Trả lời mẫu:</em> Tuyệt đối không dùng <code>ioredis-mock</code> để test tích hợp BullMQ. BullMQ 5 vận hành dựa vào các script Lua nguyên tử (<code>EVALSHA</code>) và ngữ nghĩa Stream/Sorted Set của Redis mà các thư viện mock trong JS không mô phỏng trọn vẹn — dễ sinh ảo giác test xanh giả. Trong khi đó, bật một container Redis thật trong CI (qua GitHub Actions <code>services</code> hoặc Testcontainers) khởi động rất nhanh và nhẹ tài nguyên; chia sẻ chung một Redis đó bằng cách tách <code>prefix</code> riêng cho mỗi ca test giúp bộ test tích hợp chạy song song gọn gàng mà vẫn kiểm chứng sát hành vi BullMQ thật.</p>
    <p><em>Câu hỏi đào sâu ("vì sao?"):</em> "Bạn vạch ranh giới thế nào giữa Tầng 1 và Tầng 2 để bộ integration test không phình ra thành 15 phút?"</p>
    <p><em>Lỗi hay gặp:</em> Đưa mọi nhánh validate nhỏ lẻ vào integration test thay vì phủ tổ hợp logic ở Tầng 1 và chỉ dành Tầng 2 cho hợp đồng hàng đợi, CSDL và tuần tự hoá.</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Dựng thư mục tự chạy và chạy đủ 3 demo:</strong> tạo thư mục <code>labflow-test/</code> (<code>npm init -y &amp;&amp; npm i bullmq ioredis</code>), bật Redis Docker từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a> trên cổng <code>6379</code>, lưu <code>lib-booking-processor.mjs</code> cùng 3 tệp demo từ các khối mã ở trên rồi chạy lần lượt <code>node 01-unit-test-tach-hang-doi.mjs</code>, <code>node 02-integration-redis-that.mjs</code> và <code>node 03-co-lap-prefix-va-hop-cat-test.mjs</code>. So sánh tốc độ Tầng 1 (unit test, thường vài chục ms trở xuống) với Tầng 2 (Redis thật có retry/stalled, chậm hơn rõ rệt tuỳ máy).</li>
    <li><strong>Thêm ca unit test bảo mật:</strong> mở tệp <code>01-unit-test-tach-hang-doi.mjs</code> và thêm ca test số 6 kiểm chứng khi truyền <code>subject</code> dài quá 160 ký tự vào <code>processBookingNotification</code> thì hàm ném <code>UnrecoverableError</code> và <code>deps.sentEmails.length === 0</code>.</li>
    <li><strong>Kiểm chứng <code>UnrecoverableError</code> trên Redis thật:</strong> mở tệp <code>02-integration-redis-that.mjs</code>, thêm một ca test đẩy job với <code>bookingId: 'BK-MISSING'</code> (không có trong SQLite) và <code>attempts: 5</code>, sau đó khẳng định <code>failedJob.attemptsMade === 1</code> và <code>await failedJob.getState() === 'failed'</code>.</li>
    <li><strong>Mở rộng Cầu chì Hộp cát:</strong> mở tệp <code>03-co-lap-prefix-va-hop-cat-test.mjs</code>, bổ sung kiểm tra trong <code>createNotificationRuntime</code> để chặn thêm mọi <code>WEBHOOK_URL</code> không bắt đầu bằng <code>http://127.0.0.1</code> hoặc <code>http://localhost</code> khi <code>NODE_ENV !== 'production'</code>, và xác nhận hàm ném lỗi chứa <code>SANDBOX_BLOCKED</code> ngay cả khi <code>NODE_ENV</code> là <code>'development'</code> hoặc chưa đặt.</li>
  </ol>
  <p><strong>Đạt khi:</strong> sau khi thêm ca số 6 ở bước 2, Demo 1 báo <code>6/6 pass</code> (5 ca gốc + ca số 6, <code>fail 0</code>), thời gian chạy thường vài chục ms trở xuống; Demo 2 báo toàn bộ ca test pass (<code>fail 0</code>, trong đó <code>BK-MISSING</code> có <code>attemptsMade === 1</code> và trạng thái <code>failed</code>) trên Redis Docker và tiến trình Node tự thoát êm không treo; Demo 3 in dòng chặn <code>SANDBOX_BLOCKED</code> cho webhook ngoài ở môi trường non-production và vẫn giữ <code>Khoa Redis con sot lai sau obliterate(force=true): 0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Humble Worker (worker vỏ mỏng)</span><span class="v">Lớp callback <code>Worker</code> của BullMQ thật mỏng, chỉ đọc <code>job.data</code> rồi giao toàn bộ nghiệp vụ cho một hàm thuần dễ test.</span></div>
  <div class="kv"><span class="k">Dependency Injection (tiêm phụ thuộc)</span><span class="v">Truyền các phụ thuộc ngoài (repo, mailer, clock) vào hàm xử lý qua tham số để unit test thay bằng đồ đóng thế chạy trong bộ nhớ.</span></div>
  <div class="kv"><span class="k">Integration Test (test tích hợp)</span><span class="v">Bài test chạy đúng hàm xử lý trong một <code>Worker</code> BullMQ thật nối với Redis tạm thật và CSDL thật.</span></div>
  <div class="kv"><span class="k">QueueEvents &amp; waitUntilFinished (chờ theo sự kiện)</span><span class="v">Cơ chế chờ chính xác thời điểm job hoàn tất hoặc thất bại cuối cùng của BullMQ thay cho lệnh ngủ <code>setTimeout</code> chập chờn.</span></div>
  <div class="kv"><span class="k">job.promote() (đẩy job trễ chạy ngay)</span><span class="v">Phương thức BullMQ kéo ngay một job đang ở trạng thái <code>delayed</code> sang <code>wait</code> để test lịch nhắc 24 giờ chỉ trong vài chục mili-giây.</span></div>
  <div class="kv"><span class="k">Queue Prefix Isolation (cô lập bằng tiền tố)</span><span class="v">Gán <code>prefix</code> (hoặc tên hàng đợi) duy nhất cho từng ca test để các bộ test chạy song song không ăn nhầm job của nhau trên cùng một Redis.</span></div>
  <div class="kv"><span class="k">queue.obliterate({ force: true }) (xoá sạch hàng đợi)</span><span class="v">Xoá toàn bộ khoá Redis thuộc về một hàng đợi test trong bước dọn dẹp cuối test (tuyệt đối không chạy trên production).</span></div>
  <div class="kv"><span class="k">Test Sandbox Guard (cầu chì hộp cát)</span><span class="v">Chốt kiểm fail-fast mặc định bật khi <code>NODE_ENV !== 'production'</code>, chặn mọi SMTP ngoài, bucket R2/S3 production hay webhook thật trong cả test lẫn dev.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Tách sạch logic nghiệp vụ khỏi <code>Queue</code> và <code>Worker</code> (Humble Worker + tiêm phụ thuộc) để Tầng 1 unit test phủ mọi luật nghiệp vụ và nhánh lỗi trong vài mili-giây không cần Redis; đồng thời luôn nhận rõ giới hạn của check-then-send tốt nhất có thể trước race song song và lỗi sập giữa chừng.</li>
  <li>Luôn ghép thêm Tầng 2 integration test trên <strong>Redis thật</strong> (không dùng <code>ioredis-mock</code>) để bắt các lỗi chỉ lộ ở biên hàng đợi: JSON serialization, retry/backoff, hết lượt rơi vào tập <code>failed</code>, <code>UnrecoverableError</code>, phục hồi job <em>stalled</em>, chống trùng <code>jobId</code> và <code>job.promote()</code>.</li>
  <li>Diệt test chập chờn (flaky) bằng hai quy tắc tách biệt: gọi <code>await queueEvents.waitUntilReady()</code> trước <code>queue.add()</code> để không lọt sự kiện, và tắt <code>removeOnComplete: true</code> trong fixture test để khoá job không bị xoá trước khi <code>isFinished</code> kiểm tra (đồng thời không bao giờ bật fake timers lên kết nối Redis thật).</li>
  <li>Cô lập các bộ test chạy song song bằng <code>prefix</code> hoặc tên hàng đợi riêng cho từng ca test, và luôn dọn trong <code>afterEach</code> đúng thứ tự: <code>worker.close()</code> → <code>queueEvents.close()</code> → <code>queue.obliterate({ force: true })</code> → <code>queue.close()</code> để đóng hết socket/handle giữ tiến trình sống.</li>
  <li>Cài cầu chì hộp cát mặc định bật khi <code>NODE_ENV !== 'production'</code> để cả test tự động lẫn script <code>dev</code> cục bộ đều không bao giờ xả tệp rác lên bucket thật hay bắn email thật cho người dùng.</li>
  <li>Bước tiếp theo: khi job đã có bộ test vững vàng, làm sao lần theo dấu vết một request đi từ Express qua Redis tới worker trong log production? Học tiếp ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2 — Lần theo một request qua hàng đợi</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu chi tiết Queue, Worker, QueueEvents, waitUntilFinished, promote, obliterate và tuỳ chọn prefix.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn BullMQ trên GitHub (taskforcesh/bullmq)</span><span class="lc-sub">Xem trực tiếp cách đội ngũ BullMQ viết integration test và các script Lua như isFinished-3.lua.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API (node:test &amp; node:sqlite)</span><span class="lc-sub">Bộ chạy test tích hợp sẵn, thư viện assert và SQLite đồng bộ dùng trực tiếp trong 3 demo của bài.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io/docs)</span><span class="lc-sub">Hiểu rõ không gian khoá, script Lua và cấu hình máy chủ Redis tạm cho môi trường kiểm thử.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Postmortem sự cố cơ sở dữ liệu GitLab.com (31/01/2017)</span><span class="lc-sub">Báo cáo chính thức cho thấy vì sao tác vụ sao lưu hỏng âm thầm và email cảnh báo chưa từng được kiểm thử lại dẫn tới sự cố lớn.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.2 — Tracing a request through the queue|||9.2 — Lần theo một request qua hàng đợi",
      slug: "job-9-2-trace",
      type: "LESSON",
      isFreePreview: true,
      description: "Truyền Correlation ID và Causation ID xuyên qua BullMQ 5 bằng cả phong bì dữ liệu lẫn cổng telemetry gốc, thiết kế log NDJSON có che bí mật, giới hạn job.log() bằng keepLogs và lần dấu qua Outbox, FlowProducer lẫn replay thủ công.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Testing and Debugging Async Systems</span>
<h2>Tracing a request through the queue: correlation IDs, BullMQ 5 telemetry, and structured worker logs</h2>
<p class="lead">When a student submits a lab booking on <strong>LabFlow</strong>, your Express API returns <code>202 Accepted</code> in 12 milliseconds and finishes. Five seconds later — or twenty-four hours later — a separate BullMQ worker process sends the confirmation email, resizes an evidence photo, or triggers a reminder. Without a shared thread tying those separate processes together, debugging a complaint like <em>"I booked LAB-IOT-02 at 9 AM but never got an email"</em> turns into blind guesswork across thousands of interleaved worker lines. In this lesson, you will propagate <strong>Correlation IDs</strong> and <strong>Causation IDs</strong> across BullMQ 5 using both an explicit job envelope and BullMQ's native <code>telemetry</code> hook (<code>opts.telemetry.metadata</code> stored as <code>"tm"</code> in Redis), design machine-readable NDJSON worker logs with automatic PII redaction, understand the Redis RAM difference between stdout logs and <code>job.log()</code> + <code>keepLogs</code>, and keep traces intact across <code>FlowProducer</code> trees, Transactional Outbox relays, and manual dead-letter replays.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 (Crossing boundaries: proxy, database, queue, worker)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Observability 1.1 (From console.log to machine-readable JSON)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Observability 3.2 (AsyncLocalStorage)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Observability 3.4 (W3C Trace Context)</a>, and <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-1-log-co-cau-truc">Node.js 15.1 (Structured logging)</a>: how an HTTP reverse proxy mints <code>X-Request-ID</code>, how SQL comments attach context to slow Postgres queries, why <code>AsyncLocalStorage</code> stops at process boundaries, and the general format of W3C <code>traceparent</code>. We will not repeat those foundations here — instead, this entire lesson focuses on <strong>end-to-end tracing and structured logging specifically inside BullMQ 5 on Redis</strong>: distinguishing five queue identifiers, inspecting BullMQ's built-in <code>"tm"</code>/<code>"omc"</code> Redis telemetry fields, separating stdout NDJSON from Redis <code>job.log()</code>, and preserving lineage through retries, flows, outbox tables, and manual replays.</p></div>
<p>This lesson connects directly to job lifecycle (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a>), retries and dead-letter handling (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Lesson 2.2</a>), parent–child flows (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>), the Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>), production monitoring (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>), and testing (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Lesson 9.1</a>) — and prepares you for diagnosing classic queue incidents in <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a>.</p>

<h3>1. Why async logs lose the thread — and the five IDs every BullMQ trace needs</h3>
<p>Picture a <strong>busy e-commerce parcel sorting hub</strong>. A single customer checkout receives one <strong>Order ID</strong> (<code>correlationId</code>). At the warehouse, that single order splits into two separate cardboard boxes, each with its own <strong>Parcel Barcode</strong> (<code>jobId</code>) — one box for a keyboard, one box for a monitor. When a courier attempts to deliver the keyboard box on Monday and nobody answers the door, the courier scans a new <strong>Delivery Trip ID</strong> (<code>executionId</code>, attempt #1 failed) and brings the box back. On Tuesday, a different courier picks up the same box with a fresh Delivery Trip ID (<code>executionId</code>, attempt #2 succeeded). That delivery automatically triggers a warranty activation slip stamped with "triggered by keyboard parcel" (<code>causationId</code>).</p>
<p>Notice why the warehouse never prints the Order ID as the only barcode on the box: one order can spawn multiple parcels, one parcel can take multiple delivery trips, and a return/warranty slip needs to point back to both the specific parcel that triggered it and the original order. Exact same rule in BullMQ 5:</p>

<table>
  <thead>
    <tr>
      <th>Identifier</th>
      <th>Scope &amp; Lifetime</th>
      <th>What it answers during an incident</th>
      <th>Common mistake</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>correlationId</code> (or W3C <code>traceId</code>)</td>
      <td>Entire business journey: HTTP request → Outbox → Queue → Worker attempts → downstream child jobs.</td>
      <td><em>"Show me EVERYTHING that happened because of this user's booking click."</em></td>
      <td>Reusing <code>jobId</code> as <code>correlationId</code>, or generating a brand-new ID inside the worker so the API and worker logs can never be joined.</td>
    </tr>
    <tr>
      <td><code>causationId</code></td>
      <td>Immediate direct parent that triggered this step (e.g., <code>http-req-11</code>, <code>outbox:1</code>, or parent <code>jobId</code>).</td>
      <td><em>"Which exact upstream request, outbox row, or job enqueued THIS job?"</em></td>
      <td>Omitting it in multi-hop pipelines: you see 5 jobs sharing a <code>correlationId</code>, but cannot tell which job spawned which.</td>
    </tr>
    <tr>
      <td><code>jobId</code></td>
      <td>One logical BullMQ job in Redis (<code>bull:&lt;queue&gt;:&lt;jobId&gt;</code>), stable across all retries of that job.</td>
      <td><em>"Which exact Redis Hash and Bull Board row should I inspect?"</em></td>
      <td>Assuming <code>jobId</code> is unique across queues — auto-increment IDs (<code>"1"</code>, <code>"2"</code>) repeat in every separate queue! Always log <code>queue</code> alongside <code>jobId</code>.</td>
    </tr>
    <tr>
      <td><code>executionId</code> + <code>attempt</code></td>
      <td>One single run of the processor function (fresh random ID per retry or stalled re-run).</td>
      <td><em>"Did these two interleaved SMTP error lines come from Attempt 1 or Attempt 2 (or a stalled duplicate worker)?"</em></td>
      <td>Logging only <code>jobId</code>: when a job stalls and two workers briefly overlap, their logs blur together without an <code>executionId</code>.</td>
    </tr>
    <tr>
      <td><code>workerId</code> / <code>hostname</code></td>
      <td>One running Node.js worker container/process (<code>os.hostname()</code> or Docker container ID).</td>
      <td><em>"Are all failures happening on just one unhealthy worker container?"</em></td>
      <td>Running 4 worker containers behind Docker Compose (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Lesson 8.2</a>) without tagging which replica ran the job.</td>
    </tr>
  </tbody>
</table>

<p>Follow one LabFlow booking click from the HTTP edge across Redis and two worker attempts into a follow-up reminder job:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · HTTP Edge</span><span class="lz-t">Validate or mint <code>correlationId</code></span><span class="lz-d">Express middleware reads <code>X-Correlation-ID</code> (sanitized by strict regex) or generates one, stores <code>{ correlationId, causationId: requestId }</code> in <code>AsyncLocalStorage</code>, and echoes it on the HTTP response.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Producer</span><span class="lz-t">Freeze context into Redis</span><span class="lz-d"><code>queue.add()</code> persists <code>meta</code> inside <code>job.data</code> AND (when BullMQ <code>telemetry</code> is enabled) serializes propagation metadata into Redis Hash field <code>opts.tm</code> before the HTTP request ends.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Attempt 1</span><span class="lz-t">Restore context, fail transiently</span><span class="lz-d">Worker opens a fresh <code>AsyncLocalStorage</code> scope + <code>executionId</code> #1. SMTP returns 421 → logged at <code>warn</code> with <code>attempt: 1</code> and the original <code>correlationId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Attempt 2</span><span class="lz-t">New <code>executionId</code>, same <code>correlationId</code></span><span class="lz-d">After backoff, Attempt 2 runs with <code>executionId</code> #2. Email succeeds → worker enqueues follow-up <code>schedule-reminder</code> keeping <code>correlationId</code> intact and setting <code>causationId = job.id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">5 · Query</span><span class="lz-t">One filter reconstructs the truth</span><span class="lz-d">Searching <code>correlationId="req-bk-2026-001"</code> in Loki/ELK/jq returns every API, retry, and follow-up line in chronological order — across multiple processes and containers.</span></div>
</div>

<h3>2. Two ways to pass context through BullMQ 5: explicit <code>meta</code> envelope vs native <code>opts.telemetry</code></h3>
<p>In BullMQ 5 (verified directly in <code>node_modules/bullmq/dist/esm/</code> on version <code>5.81.6</code>), you have <strong>two complementary mechanisms</strong> to carry tracing context across Redis:</p>
<ul>
  <li><strong>Mechanism A — Explicit Payload Envelope (<code>data.meta</code>):</strong> You wrap job payloads as <code>{ v: 1, payload: { ... }, meta: { correlationId, causationId, enqueuedAt, source } }</code> via a single helper <code>enqueueWithTrace()</code>. Because <code>meta</code> lives right inside <code>job.data</code>, it requires zero extra dependencies, shows up immediately in Bull Board (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>), survives database outbox tables (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>), and is trivially preserved during manual dead-letter replays.</li>
  <li><strong>Mechanism B — BullMQ 5 Native <code>telemetry</code> Hook:</strong> BullMQ 5's <code>Queue</code>, <code>Worker</code>, and <code>FlowProducer</code> constructors accept a <code>telemetry</code> option conforming to the <code>Telemetry</code> interface (<code>{ tracer, contextManager, meter? }</code> in <code>interfaces/telemetry.d.ts</code>). When you call <code>queue.add()</code>, BullMQ automatically asks <code>contextManager.getMetadata(messageContext)</code> for serialized trace context and saves it inside the job's Redis Hash <code>opts</code> JSON under the compressed key <strong><code>"tm"</code></strong> (<code>telemetry.metadata</code>, see <code>Job.optsAsJSON()</code>). When a <code>Worker</code> pulls that job later, <code>Worker.processJob()</code> reads <code>job.opts.telemetry.metadata</code>, calls <code>contextManager.fromMetadata(...)</code>, starts a <code>CONSUMER</code> span, and executes your processor inside <code>contextManager.with(...)</code> — automatically restoring <code>AsyncLocalStorage</code>!</li>
  <li><strong>Breaking the chain intentionally with <code>omitContext: true</code>:</strong> When a scheduled cron job or high-volume fan-out should <em>not</em> attach to the caller's trace, pass <code>{ telemetry: { omitContext: true } }</code> in job options. BullMQ compresses that flag to <strong><code>"omc": true</code></strong> in Redis and skips copying <code>"tm"</code> so the worker starts a clean trace root.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Criterion</th>
      <th>Explicit <code>job.data.meta</code> Envelope</th>
      <th>BullMQ 5 Native <code>opts.telemetry</code> (<code>"tm"</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Where it lives in Redis Hash <code>bull:&lt;q&gt;:&lt;id&gt;</code></td>
      <td>Field <code>data</code> (plain JSON visible everywhere)</td>
      <td>Field <code>opts</code> under compressed key <code>"tm"</code> (and <code>"omc"</code> for <code>omitContext</code>)</td>
    </tr>
    <tr>
      <td>Automatic <code>AsyncLocalStorage</code> restore in Worker</td>
      <td>No — your thin worker wrapper calls <code>als.run(...)</code> manually</td>
      <td>Yes — <code>Worker.processJob()</code> wraps execution inside <code>contextManager.with()</code></td>
    </tr>
    <tr>
      <td>Works with OpenTelemetry / Jaeger / Tempo</td>
      <td>Only if you manually inject/extract W3C <code>traceparent</code></td>
      <td>First-class (plug in <code>bullmq-otel</code> or a lightweight custom adapter)</td>
    </tr>
    <tr>
      <td>Survives Outbox DB tables &amp; manual DLQ replays</td>
      <td>Yes — explicit columns/fields travel cleanly across DB and ops scripts</td>
      <td>Needs explicit care when crossing non-BullMQ hops (like SQL outbox rows)</td>
    </tr>
    <tr>
      <td>Production recommendation</td>
      <td colspan="2"><strong>Use BOTH together:</strong> keep <code>meta.correlationId</code> &amp; <code>meta.causationId</code> in <code>job.data</code> for guaranteed structured log search, Bull Board visibility, and Outbox/DLQ durability; plug in <code>telemetry</code> whenever you want automatic OpenTelemetry spans and zero-boilerplate <code>AsyncLocalStorage</code> restoration.</td>
    </tr>
  </tbody>
</table>

<h4>Decoding Mechanism B before reading the adapter code</h4>
<p>Before jumping into the ~60-line adapter in Demo 1, here is a plain one-sentence definition of the four tracing terms BullMQ 5 uses internally:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>contextManager</code></span><span class="v">The bridge object telling BullMQ how to read the current <code>AsyncLocalStorage</code> scope (<code>active()</code>) and run callbacks inside a restored scope (<code>with()</code>).</span></div>
  <div class="kv"><span class="k"><code>getMetadata()</code> / <code>fromMetadata()</code></span><span class="v">The pack/unpack pair: <code>getMetadata()</code> serializes in-memory context into a short string during <code>queue.add()</code>, and <code>fromMetadata()</code> parses that string back when a worker picks up the job.</span></div>
  <div class="kv"><span class="k"><code>PRODUCER</code> / <code>CONSUMER</code> span</span><span class="v">A <strong>span</strong> is a timed record of one step (start time, end time, attributes, and error if any); BullMQ opens a <code>PRODUCER</code> span on <code>queue.add()</code> and a <code>CONSUMER</code> span while executing the worker processor.</span></div>
  <div class="kv"><span class="k"><code>traceparent</code></span><span class="v">The W3C standard header string (<code>00-&lt;traceId&gt;-&lt;spanId&gt;-01</code>) that lets tracing backends (OpenTelemetry, Jaeger, Grafana Tempo) link the worker's <code>CONSUMER</code> span directly under the API's <code>PRODUCER</code> span.</span></div>
</div>
<p>Follow the three-step handoff of Mechanism B — <strong>Producer packs → Redis <code>"tm"</code> → Worker unpacks</strong>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Producer (<code>queue.add</code>)</span><span class="lz-t">Open <code>PRODUCER</code> span &amp; pack</span><span class="lz-d">BullMQ opens a <code>PRODUCER</code> span and calls <code>contextManager.getMetadata()</code> to serialize <code>correlationId</code> + <code>traceparent</code> into one short string.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Redis Hash (<code>opts.tm</code>)</span><span class="lz-t">Persist compressed inside <code>opts</code></span><span class="lz-d"><code>Job.optsAsJSON()</code> stores that string under compressed key <code>"tm"</code> inside Redis Hash field <code>opts</code> (if <code>omitContext: true</code> is set, it writes <code>"omc": true</code> and skips <code>"tm"</code>).</span></div>
  <div class="lz-step"><span class="lz-k">3 · Worker (<code>processJob</code>)</span><span class="lz-t">Unpack &amp; open <code>CONSUMER</code> span</span><span class="lz-d">When pulling the job, BullMQ calls <code>contextManager.fromMetadata()</code> to decode <code>"tm"</code>, opens a <code>CONSUMER</code> span linked to the parent, and runs your processor inside <code>contextManager.with()</code> so <code>AsyncLocalStorage</code> is restored automatically.</span></div>
</div>

<h4>Step-by-step live run — Demo 1: HTTP → Redis <code>"tm"</code> → Retry → Follow-up Job → <code>omitContext</code></h4>
<p>To run every demo on your own machine (macOS/Windows/Linux, Node 22+; native <code>.ts</code> stripping works by default from Node 22.18+ / 23.6+, older Node 22 builds need <code>--experimental-strip-types</code>), start Redis from <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Lesson 0.2</a> (<code>127.0.0.1:6379</code>) or use our disposable local Redis helper. Demo 1 (<code>chay/job-9-2-trace/01-correlation-va-telemetry-bullmq.mjs</code>) spins up a real local HTTP server, implements a zero-dependency BullMQ 5 <code>Telemetry</code> adapter backed by Node's built-in <code>AsyncLocalStorage</code>, inspects Redis directly to reveal <code>"tm"</code> and <code>"omc"</code>, tests header sanitization against a malicious <code>X-Correlation-ID</code>, fails Attempt 1 with SMTP 421, succeeds on Attempt 2, spawns a follow-up <code>schedule-reminder</code> job, and reconstructs the entire timeline from one filter:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-2-trace/01-correlation-va-telemetry-bullmq.mjs (key parts — full runnable file in chay/job-9-2-trace/)</span>
import http from 'node:http';
import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import { Queue, Worker, QueueEvents } from 'bullmq';
import Redis from 'ioredis';

const als = new AsyncLocalStorage();
const VALID_CORR_RE = /^[A-Za-z0-9._-]{8,64}$/;

function sanitizeCorrelationId(raw) {
  if (typeof raw === 'string' &amp;&amp; VALID_CORR_RE.test(raw.trim())) {
    return { correlationId: raw.trim(), replaced: false };
  }
  return { correlationId: &#96;corr-&#36;{crypto.randomBytes(6).toString('hex')}&#96;, replaced: Boolean(raw) };
}

<span class="tok-comment">// Zero-dependency BullMQ 5 Telemetry adapter (matches interfaces/telemetry.d.ts)</span>
function createAlsTelemetry() {
  const spans = [];
  const contextManager = {
    active() { return als.getStore() ?? {}; },
    with(context, fn) { return als.run(context, fn); },
    getMetadata(context) {
      if (!context || !context.correlationId) return '';
      return JSON.stringify({
        correlationId: context.correlationId,
        parentSpanId: context.spanId ?? null,
        traceparent: &#96;00-&#36;{context.traceId ?? '0'.repeat(32)}-&#36;{context.spanId ?? '0'.repeat(16)}-01&#96;,
      });
    },
    fromMetadata(activeContext, metadata) {
      try {
        const parsed = JSON.parse(metadata);
        return {
          ...activeContext,
          correlationId: parsed.correlationId,
          parentSpanId: parsed.parentSpanId,
          traceId: parsed.traceparent?.split('-')[1] ?? activeContext.traceId,
        };
      } catch { return activeContext; }
    },
  };
  const tracer = {
    startSpan(name, options, parentContext) {
      const base = parentContext ?? contextManager.active();
      const spanId = crypto.randomBytes(8).toString('hex');
      const traceId = base.traceId ?? crypto.randomBytes(16).toString('hex');
      const spanRec = { name, kind: options?.kind, traceId, spanId, parentSpanId: base.parentSpanId ?? base.spanId ?? null, correlationId: base.correlationId ?? null, attrs: {}, error: null, startMs: Date.now(), endMs: null };
      spans.push(spanRec);
      return {
        setSpanOnContext(ctx) { return { ...ctx, traceId, spanId, parentSpanId: spanRec.parentSpanId, correlationId: ctx.correlationId ?? spanRec.correlationId }; },
        setAttribute(k, v) { spanRec.attrs[k] = v; },
        setAttributes(obj) { Object.assign(spanRec.attrs, obj); },
        addEvent() {},
        recordException(err) { spanRec.error = err instanceof Error ? err.message : String(err); },
        end() { spanRec.endMs = Date.now(); },
      };
    },
  };
  return { telemetry: { tracer, contextManager }, spans };
}

<span class="tok-comment">// Queue + Worker share the Telemetry adapter; enqueueWithTrace() also writes explicit data.meta</span>
const queue = new Queue(queueName, { connection, telemetry });
const worker = new Worker(queueName, async (job) =&gt; {
  const meta = job.data.meta ?? {};
  const alsCtx = als.getStore() ?? {}; <span class="tok-comment">// Already populated from Redis opts.tm!</span>
  const attempt = job.attemptsMade + 1;
  const executionId = &#96;exec-&#36;{crypto.randomBytes(4).toString('hex')}&#96;;
  return als.run(
    { ...alsCtx, service: 'worker-notify', correlationId: alsCtx.correlationId ?? meta.correlationId, causationId: job.id },
    async () =&gt; {
      <span class="tok-comment">// Attempt 1 fails with SMTP 421; Attempt 2 succeeds &amp; enqueues schedule-reminder with causationId = job.id</span>
    }
  );
}, { connection, telemetry, concurrency: 2 });</code></pre>
<p>Real output from running <code>node chay/job-9-2-trace/01-correlation-va-telemetry-bullmq.mjs</code> on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timestamps, random IDs, and millisecond timings will differ on your machine, and this represents one live run):</p>
<div class="out">[REDIS INSPECT] key=bull:labflow-trace-1:1 field=opts -&gt; {"tm":"{&#92;"correlationId&#92;":&#92;"req-bk-2026-001&#92;",&#92;"parentSpanId&#92;":&#92;"ddea432a68591e24&#92;",&#92;"traceparent&#92;":&#92;"00-0440ec55eaf587981be4dd0612786424-ddea432a68591e24-01&#92;"}","backoff":{"delay":120,"type":"fixed"},"attempts":2}
[HTTP 1] status=202 x-correlation-id=req-bk-2026-001 jobId=1
[HTTP 2] status=202 sanitized-correlation-id=corr-0b09d1d2b4d9 jobId=2
[REDIS INSPECT omitContext] key=bull:labflow-trace-1:3 field=opts -&gt; {"omc":true,"attempts":0}

--- RECONSTRUCTED TIMELINE FOR correlationId="req-bk-2026-001" ---
{"ts":"2026-12-06T22:48:29.704Z","level":"info","service":"api","event":"http_request_received","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":null,"requestId":"http-b376bed2","method":"POST","path":"/api/bookings","bookingId":"BK-2026-001"}
{"ts":"2026-12-06T22:48:29.706Z","level":"info","service":"api","event":"job_enqueued","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":null,"queue":"labflow-trace-1","jobName":"send-confirm","jobId":"1"}
{"ts":"2026-12-06T22:48:29.707Z","level":"info","service":"worker-notify","event":"job_started","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":"c95751a9942abd9e","queue":"labflow-trace-1","jobName":"send-confirm","jobId":"1","attempt":1,"executionId":"exec-7ffa62a1","queueWaitMs":1,"alsRestoredFromTm":true}
{"ts":"2026-12-06T22:48:29.707Z","level":"warn","service":"worker-notify","event":"job_attempt_failed","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":"c95751a9942abd9e","queue":"labflow-trace-1","jobName":"send-confirm","jobId":"1","attempt":1,"executionId":"exec-7ffa62a1","errCode":"SMTP_421","retryable":true}
{"ts":"2026-12-06T22:48:29.844Z","level":"info","service":"worker-notify","event":"job_started","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":"486d836482903820","queue":"labflow-trace-1","jobName":"send-confirm","jobId":"1","attempt":2,"executionId":"exec-6d7da857","queueWaitMs":138,"alsRestoredFromTm":true}
{"ts":"2026-12-06T22:48:29.844Z","level":"info","service":"worker-notify","event":"job_enqueued","correlationId":"req-bk-2026-001","causationId":"1","spanId":"486d836482903820","queue":"labflow-trace-1","jobName":"schedule-reminder","jobId":"5"}
{"ts":"2026-12-06T22:48:29.844Z","level":"info","service":"worker-notify","event":"job_completed","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":"486d836482903820","queue":"labflow-trace-1","jobName":"send-confirm","jobId":"1","attempt":2,"executionId":"exec-6d7da857"}
{"ts":"2026-12-06T22:48:29.927Z","level":"info","service":"worker-notify","event":"job_started","correlationId":"req-bk-2026-001","causationId":"1","spanId":"886cef912c4b00d6","queue":"labflow-trace-1","jobName":"schedule-reminder","jobId":"5","attempt":1,"executionId":"exec-02a04ac0","queueWaitMs":82,"alsRestoredFromTm":true}
{"ts":"2026-12-06T22:48:29.927Z","level":"info","service":"worker-notify","event":"job_completed","correlationId":"req-bk-2026-001","causationId":"1","spanId":"886cef912c4b00d6","queue":"labflow-trace-1","jobName":"schedule-reminder","jobId":"5","attempt":1,"executionId":"exec-02a04ac0"}

[OMIT CONTEXT CHECK] cronJobId=3 alsRestoredFromTm=false correlationId=cron-nightly-01
[TELEMETRY SPANS] total=19 producer=5 consumer=6 followupJobId=5</div>
<p>Read four concrete proofs straight out of that real output:</p>
<ol>
  <li><strong><code>[REDIS INSPECT]</code>:</strong> Redis literally stored <code>"tm"</code> containing the serialized <code>correlationId</code> and W3C <code>traceparent</code> inside <code>bull:labflow-trace-1:1</code>'s <code>opts</code> field — without us touching Redis manually.</li>
  <li><strong><code>[HTTP 2]</code>:</strong> Request 2 sent <code>bad id!!&lt;script&gt;alert(1)&lt;/script&gt;</code>; the edge rejected it and minted a clean <code>corr-0b09d1d2b4d9</code> instead.</li>
  <li><strong><code>--- RECONSTRUCTED TIMELINE ---</code> (<code>job_started</code> <code>attempt: 1</code> / <code>attempt: 2</code> and <code>schedule-reminder</code>):</strong> Job <code>1</code> failed on Attempt 1 (<code>executionId: "exec-7ffa62a1"</code>, <code>level: "warn"</code>), retried ~137 ms later on Attempt 2 (<code>executionId: "exec-6d7da857"</code>, new <code>spanId</code>, same <code>correlationId</code>, <code>alsRestoredFromTm: true</code>), and spawned Job <code>5</code> (<code>schedule-reminder</code>) whose <code>causationId</code> cleanly shifted from <code>"http-b376bed2"</code> to <code>"1"</code>!</li>
  <li><strong><code>[REDIS INSPECT omitContext]</code> &amp; <code>[OMIT CONTEXT CHECK]</code>:</strong> Passing <code>telemetry: { omitContext: true }</code> wrote <code>{"omc":true,"attempts":0}</code> into Redis so the nightly cron job (<code>cronJobId=3</code>) logged <code>alsRestoredFromTm=false</code> and never polluted booking <code>req-bk-2026-001</code>'s trace.</li>
</ol>
<p>The closing line <code>[TELEMETRY SPANS] total=19 producer=5 consumer=6 followupJobId=5</code> summarizes every span BullMQ emitted automatically through our adapter during the run: <code>5</code> <code>PRODUCER</code> spans (<code>add</code> for the 5 enqueued jobs), <code>6</code> <code>CONSUMER</code> spans (<code>process</code> — the 5 jobs plus Job 1's retry), and <code>8</code> internal BullMQ lifecycle spans (such as <code>getNextJob</code> and stalled-check/close hooks).</p>

<h3>3. Structured NDJSON worker logs vs BullMQ's <code>job.log()</code> in Redis</h3>
<p>With <code>concurrency: 10</code>, a single worker process executes ten jobs at the same time. If your code writes plain text like <code>console.log('Sending email for', job.data.bookingId)</code> followed by <code>console.log('SMTP failed:', err.message)</code>, lines from ten different bookings interleave randomly on <code>stdout</code>. You cannot tell which booking triggered which error, how long the job waited in Redis, whether it was attempt 1 or attempt 3, or filter out retries from permanent failures.</p>
<p>The production fix is <strong>NDJSON (Newline-Delimited JSON)</strong> structured logging using a per-job <em>child logger</em> (e.g., <code>pino</code>'s <code>rootLogger.child({ correlationId, queue, jobId, attempt, executionId })</code>) combined with three clear log-level rules:</p>
<ul>
  <li><strong><code>info</code>:</strong> lifecycle milestones only — <code>job_started</code> (with <code>queueWaitMs</code>) and <code>job_completed</code> (with <code>durationMs</code>). Never log inside tight loops over 1,000 items.</li>
  <li><strong><code>warn</code>:</strong> transient failures that BullMQ <em>will retry</em> (<code>!isUnrecoverable &amp;&amp; attempt &lt; maxAttempts</code>). Watch a real BullMQ 5 subtlety we verified in Demo 2: when you omit <code>attempts</code> in <code>queue.add()</code>, BullMQ stores <code>job.opts.attempts = 0</code> (meaning 1 total run), so compute <code>maxAttempts = Math.max(1, job.opts.attempts || 1)</code> rather than <code>job.opts.attempts ?? 1</code>!</li>
  <li><strong><code>error</code>:</strong> terminal failures only — either <code>UnrecoverableError</code> or the final attempt exhausting <code>attempts</code>. That way, an alert rule on <code>level="error"</code> only wakes an engineer when a job truly died, not on transient SMTP hiccups that self-healed two seconds later.</li>
</ul>

<p>Now separate a critical BullMQ-specific trap that trips up almost every Node.js developer: <strong>stdout structured logs</strong> vs <strong><code>job.log()</code></strong>. When you call <code>await job.log('step 1 done')</code>, BullMQ executes Lua script <code>addLog-2.lua</code> inside Redis: <code>RPUSH bull:&lt;queue&gt;:&lt;jobId&gt;:logs &lt;row&gt;</code>, and <em>only if</em> <code>keepLogs</code> is configured does it run <code>LTRIM ... -keepLogs -1</code>! That means <code>job.log()</code> stores strings in <strong>Redis RAM</strong> — great for 5–20 short human-readable checkpoints visible inside Bull Board, terrible as your main application log sink.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · stdout NDJSON (Pino)</span><span class="lz-v"><strong>Primary log stream.</strong> One JSON line per event, auto-redacted, bound with <code>correlationId</code>, <code>jobId</code>, <code>attempt</code>, <code>executionId</code>, <code>queueWaitMs</code>, <code>durationMs</code>. Collected by Docker → Loki/ELK/Datadog for fast full-text and field search. Zero Redis RAM cost.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · <code>job.log()</code> + <code>keepLogs</code></span><span class="lz-v"><strong>Short Bull Board breadcrumbs in Redis RAM.</strong> Backed by Redis List <code>bull:&lt;queue&gt;:&lt;jobId&gt;:logs</code> via <code>addLog-2.lua</code>. Always cap with <code>keepLogs: 20</code> (and set <code>removeOnComplete</code>) so retries never inflate Redis memory under <code>noeviction</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · <code>opts.telemetry</code> Spans</span><span class="lz-v"><strong>Distributed timing waterfall.</strong> Propagates W3C <code>traceparent</code> via Redis <code>opts.tm</code> into OpenTelemetry / Jaeger / Grafana Tempo so you see queue wait gaps and downstream HTTP latency visually.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Unlimited <code>job.log()</code> bloats Redis RAM, and unredacted job payloads leak secrets into two places at once.</strong> First, calling <code>await job.log(...)</code> inside a retry loop without <code>keepLogs</code> appends forever to <code>bull:&lt;queue&gt;:&lt;jobId&gt;:logs</code>; combined with <code>maxmemory-policy noeviction</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>), verbose logs can push Redis into <code>OOM</code> write failures. Second, dumping the entire <code>job.data</code> object into your logger (<code>logger.info({ data: job.data })</code>) leaks student emails, phone numbers, JWTs, or SMTP credentials into both centralized logs and Bull Board (see <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Reading Logs 16.3 — Never log secrets or PII</a>). Fix both: cap <code>keepLogs</code> in <code>defaultJobOptions</code>, keep only IDs in <code>job.data</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>), and enforce an automatic redaction list inside your logger.</p></div>

<h4>Step-by-step live run — Demo 2: Concurrent NDJSON logs, automatic PII/secret redaction, and <code>keepLogs</code> in Redis</h4>
<p>Run <code>WORKER_ID=worker-labflow-1 node chay/job-9-2-trace/02-structured-log-va-job-log-redis.mjs</code> (if you omit <code>WORKER_ID</code>, the script defaults automatically to <code>os.hostname()</code> — your machine name or Docker container ID). It runs 4 concurrent jobs across 2 bookings (<code>concurrency: 4</code>), binds all five Section 1 identifiers including <code>workerId</code> onto each job's child logger, exercises 1 retry and 1 <code>UnrecoverableError</code>, masks emails and redacts <code>smtpPass</code>, and inspects Redis <code>LLEN</code> + <code>queue.getJobLogs()</code> to compare <code>keepLogs: 3</code> against an uncapped job:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-2-trace/02-structured-log-va-job-log-redis.mjs (excerpt — full runnable file in chay/job-9-2-trace/)</span>
import os from 'node:os';

const SENSITIVE_KEYS = new Set(['password', 'smtppass', 'apikey', 'token', 'authorization', 'secret']);
const workerId = process.env.WORKER_ID || os.hostname();

function maskEmail(val) {
  if (typeof val !== 'string' || !val.includes('@')) return val;
  const [local, domain] = val.split('@');
  return &#96;&#36;{local.slice(0, 1)}***@&#36;{domain}&#96;;
}

function redactObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    if (SENSITIVE_KEYS.has(k.toLowerCase())) out[k] = '[REDACTED]';
    else if (k.toLowerCase().includes('email') &amp;&amp; typeof v === 'string') out[k] = maskEmail(v);
    else if (v &amp;&amp; typeof v === 'object' &amp;&amp; !Array.isArray(v)) out[k] = redactObject(v);
    else out[k] = v;
  }
  return out;
}

<span class="tok-comment">// Inside Worker processor: per-job child logger with all 5 IDs + normalized maxAttempts + level split</span>
const attempt = job.attemptsMade + 1;
const maxAttempts = Math.max(1, job.opts.attempts || 1); <span class="tok-comment">// BullMQ stores attempts: 0 when omitted!</span>
const log = rootLogger.child({
  workerId,
  correlationId: job.data.meta.correlationId,
  causationId: job.data.meta.causationId,
  queue: queueName, jobName: job.name, jobId: job.id,
  attempt, maxAttempts, executionId,
});
<span class="tok-comment">// Transient retry -&gt; log.warn(...); UnrecoverableError or final attempt -&gt; log.error(...)</span></code></pre>
<p>Real output from running <code>WORKER_ID=worker-labflow-1 node chay/job-9-2-trace/02-structured-log-va-job-log-redis.mjs</code> on the authoring machine (one live run):</p>
<div class="out">--- 1) INTERLEAVED RAW NDJSON STREAM (first 6 lines, concurrency=4) ---
{"ts":"2026-12-06T22:58:49.157Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-A101-mail","attempt":1,"maxAttempts":2,"executionId":"exec-384eca","event":"job_started","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","smtpPass":"[REDACTED]","queueWaitMs":1}
{"ts":"2026-12-06T22:58:49.160Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"audit-snapshot","jobId":"BK-A101-audit","attempt":1,"maxAttempts":1,"executionId":"exec-c4ffe1","event":"job_started","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","queueWaitMs":3}
{"ts":"2026-12-06T22:58:49.160Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-B202","causationId":"http-req-22","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-B202-mail","attempt":1,"maxAttempts":3,"executionId":"exec-5dd558","event":"job_started","bookingId":"BK-B202","studentEmail":"b***@localhost","queueWaitMs":3}
{"ts":"2026-12-06T22:58:49.160Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-B202","causationId":"http-req-22","queue":"labflow-logs-2","jobName":"audit-snapshot","jobId":"BK-B202-audit","attempt":1,"maxAttempts":1,"executionId":"exec-930b62","event":"job_started","bookingId":"BK-B202","studentEmail":"l***@fpt.edu.vn","queueWaitMs":0}
{"ts":"2026-12-06T22:58:49.172Z","level":"error","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-B202","causationId":"http-req-22","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-B202-mail","attempt":1,"maxAttempts":3,"executionId":"exec-5dd558","event":"job_failed_terminal","bookingId":"BK-B202","durationMs":12,"willRetry":false,"err":{"name":"UnrecoverableError","message":"Invalid recipient domain: missing TLD"}}
{"ts":"2026-12-06T22:58:49.173Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-B202","causationId":"http-req-22","queue":"labflow-logs-2","jobName":"audit-snapshot","jobId":"BK-B202-audit","attempt":1,"maxAttempts":1,"executionId":"exec-930b62","event":"job_completed","bookingId":"BK-B202","studentEmail":"l***@fpt.edu.vn","durationMs":13}
... (total NDJSON lines emitted: 10)

--- 2) FILTERED BY correlationId="corr-lab-A101" ---
{"ts":"2026-12-06T22:58:49.157Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-A101-mail","attempt":1,"maxAttempts":2,"executionId":"exec-384eca","event":"job_started","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","smtpPass":"[REDACTED]","queueWaitMs":1}
{"ts":"2026-12-06T22:58:49.160Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"audit-snapshot","jobId":"BK-A101-audit","attempt":1,"maxAttempts":1,"executionId":"exec-c4ffe1","event":"job_started","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","queueWaitMs":3}
{"ts":"2026-12-06T22:58:49.176Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"audit-snapshot","jobId":"BK-A101-audit","attempt":1,"maxAttempts":1,"executionId":"exec-c4ffe1","event":"job_completed","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","durationMs":16}
{"ts":"2026-12-06T22:58:49.187Z","level":"warn","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-A101-mail","attempt":1,"maxAttempts":2,"executionId":"exec-384eca","event":"job_attempt_failed_will_retry","bookingId":"BK-A101","durationMs":30,"willRetry":true,"err":{"name":"Error","message":"SMTP 421 rate limit exceeded"}}
{"ts":"2026-12-06T22:58:49.289Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-A101-mail","attempt":2,"maxAttempts":2,"executionId":"exec-58f40e","event":"job_started","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","smtpPass":"[REDACTED]","queueWaitMs":133}
{"ts":"2026-12-06T22:58:49.320Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-A101-mail","attempt":2,"maxAttempts":2,"executionId":"exec-58f40e","event":"job_completed","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","durationMs":31}

--- 3) FILTERED BY level="error" (terminal failures only) ---
{"ts":"2026-12-06T22:58:49.172Z","level":"error","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-B202","causationId":"http-req-22","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-B202-mail","attempt":1,"maxAttempts":3,"executionId":"exec-5dd558","event":"job_failed_terminal","bookingId":"BK-B202","durationMs":12,"willRetry":false,"err":{"name":"UnrecoverableError","message":"Invalid recipient domain: missing TLD"}}

--- 4) REDIS job.log() COMPARISON (keepLogs: 3 vs unlimited) ---
jobId=BK-A101-mail (keepLogs: 3, wrote 6x2=12 rows across 2 attempts) -&gt; Redis LLEN=3, count=3, kept=["[corr-lab-A101] step-4: processing BK-A101","[corr-lab-A101] step-5: processing BK-A101","[corr-lab-A101] step-6: processing BK-A101"]
jobId=BK-A101-audit (NO keepLogs, wrote 6 rows) -&gt; Redis LLEN=6, count=6
poisonJobId=BK-B202-mail finalState=failed</div>
<p>Notice that every NDJSON line now carries all five identifiers from Section 1 (<code>correlationId</code>, <code>causationId</code>, <code>queue</code> + <code>jobId</code>, <code>executionId</code> + <code>attempt</code>, and <code>workerId</code>). Look at Section 4: <code>BK-A101-mail</code> wrote 12 breadcrumb rows across 2 attempts, yet Redis <code>LLEN</code> stayed strictly capped at <code>3</code> (only the newest 3 rows kept via <code>LTRIM -3 -1</code>). Meanwhile <code>BK-A101-audit</code> omitted <code>keepLogs</code> and kept all <code>6</code> rows in Redis RAM. And in Section 3, filtering <code>level="error"</code> surfaced ONLY the truly dead poison job (<code>BK-B202-mail</code>) while the self-healing retry (<code>BK-A101-mail</code>) stayed quiet at <code>warn</code>.</p>

<h4>Logging lifecycle events outside the processor: <code>worker.on('failed')</code>, <code>worker.on('stalled')</code>, and <code>QueueEvents</code></h4>
<p>Inside the worker's processor function, you have both <code>job</code> and <code>AsyncLocalStorage</code> right in hand. Outside the processor — inside <code>worker.on('failed')</code>, <code>worker.on('stalled')</code>, or <code>QueueEvents</code> listeners — <code>AsyncLocalStorage</code> is <strong>empty</strong>. Worse, <code>worker.on('stalled', (jobId, prev) =&gt; ...)</code> and <code>QueueEvents</code> (<code>'stalled'</code>, <code>'failed'</code>) only receive a <code>jobId</code> string (no <code>job</code> object and no <code>correlationId</code>), and <code>worker.on('failed', (job, err) =&gt; ...)</code> can receive <code>job === undefined</code> when a stalled job exceeds its stall limit and is deleted by <code>removeOnFail</code>. If you log only <code>{ jobId }</code>, your stalled events become <strong>orphan log lines</strong> that disappear when you search by <code>correlationId</code> — right in the stalled-job incidents you will diagnose in <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a>. Fix: look up the job via <code>await queue.getJob(jobId)</code> inside a <code>try/catch</code> to recover <code>job.data.meta.correlationId</code> (illustrative snippet matching BullMQ 5.81.6 listener signatures):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Illustrative lifecycle listeners (not executed separately — matches BullMQ 5.81.6 WorkerListener &amp; QueueEventsListener)</span>
async function resolveMetaByJobId(queue, jobId) {
  try {
    const job = await queue.getJob(jobId);
    return job?.data?.meta ?? {};
  } catch { return {}; }
}

worker.on('stalled', async (jobId, prev) =&gt; {
  <span class="tok-comment">// stalled only passes (jobId, prev) — NO AsyncLocalStorage! Reload meta from Redis to avoid orphan logs</span>
  const meta = await resolveMetaByJobId(queue, jobId);
  rootLogger.warn('job_stalled', {
    workerId, queue: queueName, jobId, prev,
    correlationId: meta.correlationId ?? 'unknown',
    causationId: meta.causationId ?? 'unknown',
  });
});

worker.on('failed', (job, err, prev) =&gt; {
  <span class="tok-comment">// job can be undefined if a stalled job hit maxStalledCount and was purged by removeOnFail</span>
  const meta = job?.data?.meta ?? {};
  rootLogger.error('worker_event_failed', {
    workerId, queue: queueName, jobId: job?.id ?? 'purged', prev,
    correlationId: meta.correlationId ?? 'unknown',
    err: { name: err.name, message: err.message },
  });
});

queueEvents.on('stalled', async ({ jobId }) =&gt; {
  <span class="tok-comment">// QueueEvents runs on a separate Redis Stream listener (often in a monitoring process) — same queue.getJob() lookup</span>
  const meta = await resolveMetaByJobId(queue, jobId);
  rootLogger.warn('queue_event_stalled', { queue: queueName, jobId, correlationId: meta.correlationId ?? 'unknown' });
});</code></pre>

<h3>4. Hard tracing paths in BullMQ: Transactional Outbox, <code>FlowProducer</code> trees, and manual DLQ replays</h3>
<p>Simple <code>API → Queue.add → Worker</code> is the easy case. In real production backends, three harder architectures silently snap your trace in half unless you design for them up front:</p>
<ol>
  <li><strong>Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>):</strong> The API writes a booking row and an <code>outbox_events</code> row inside one DB transaction, then closes the HTTP response. Seconds later, an independent Relay process reads the table and pushes jobs to BullMQ. Because the API process and Relay process share zero memory, you <strong>must add <code>correlation_id</code> and <code>causation_id</code> columns</strong> (or fields inside <code>payload_json</code>) to <code>outbox_events</code>.</li>
  <li><strong><code>FlowProducer</code> parent–child trees (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>):</strong> One booking confirmation can fan out into parallel children (<code>send-confirm-email</code> + <code>resize-evidence-photo</code>) gated by a parent job (<code>finalize-booking</code>). Every child and the parent must carry the same <code>correlationId</code> so one search reveals whether the parent is stuck waiting on a slow child.</li>
  <li><strong>Manual Dead-Letter / Operator Replay (<a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Lesson 2.2</a>):</strong> Two hours after a template bug killed <code>BK-909</code>, an engineer fixes the bug and replays the job under incident ticket <code>INC-402</code>. If you simply overwrite <code>correlationId</code>, you lose the link to the original user request; if you reuse the old <code>correlationId</code> with no marker, you cannot tell which replay run succeeded. Best practice: set <code>correlationId: 'replay-INC-402'</code>, preserve <code>originalCorrelationId: 'corr-orig-909'</code>, and set <code>causationId: 'dlq-job:&lt;failedJobId&gt;'</code>.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">HTTP Edge → AsyncLocalStorage</div><div class="lz-nsub">Sanitize incoming <code>X-Correlation-ID</code> by strict regex or mint a fresh ID; echo it back in response headers so frontend/support tickets can quote it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">API TX → Outbox DB Table</div><div class="lz-nsub">Persist <code>correlation_id</code> and <code>causation_id</code> in <code>outbox_events</code> inside the same transaction so the trace survives after the HTTP process returns.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Relay → BullMQ Queue / FlowProducer</div><div class="lz-nsub">Copy <code>correlation_id</code> into every parent &amp; child job's <code>data.meta</code> (and <code>opts.telemetry</code>); set <code>causationId = "outbox:&lt;id&gt;"</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Worker Retries &amp; Follow-up Jobs</div><div class="lz-nsub">Keep <code>correlationId</code> constant, generate a new <code>executionId</code> per attempt, log retries at <code>warn</code> and terminal failures at <code>error</code>, and advance <code>causationId = job.id</code> for follow-up jobs.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">DLQ Manual Replay &amp; External APIs</div><div class="lz-nsub">Forward <code>X-Correlation-ID</code> to outbound HTTP/SMTP APIs; on operator replay, preserve <code>originalCorrelationId</code> alongside <code>replayTicket</code> and <code>causationId = "dlq-job:&lt;id&gt;"</code>.</div></div></div>
</div>

<h4>Step-by-step live run — Demo 3: Tracing through SQLite Outbox → Relay → <code>FlowProducer</code> &amp; Manual Replay</h4>
<p>Demo 3 (<code>chay/job-9-2-trace/03-trace-qua-flow-va-outbox.mjs</code>) uses Node's built-in <code>node:sqlite</code> (<code>DatabaseSync</code>, no flag needed from Node 22.13 / 23.4) to simulate the Postgres outbox table, simulates the Relay as an independent step reading <code>correlation_id</code> strictly from the DB (without touching any in-memory API variables — in production this runs as a separate process), enqueues a real BullMQ <code>FlowProducer</code> tree across two queues (<code>labflow-flow-child</code> and <code>labflow-flow-parent</code>), and executes an operator DLQ replay:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-2-trace/03-trace-qua-flow-va-outbox.mjs (core flow — full file in chay/job-9-2-trace/)</span>
<span class="tok-comment">// Part A: API commits booking + outbox row with correlation_id, then HTTP request ends</span>
db.exec('BEGIN IMMEDIATE');
db.prepare('INSERT INTO bookings (id, room_code, status) VALUES (?, ?, ?)').run('BK-771', 'LAB-NET-03', 'CONFIRMED');
db.prepare(
  'INSERT INTO outbox_events (aggregate_id, event_type, correlation_id, causation_id, payload_json) VALUES (?, ?, ?, ?, ?)'
).run('BK-771', 'BOOKING_CONFIRMED', apiCorrelationId, apiRequestId, JSON.stringify({ bookingId: 'BK-771', room: 'LAB-NET-03' }));
db.exec('COMMIT');

<span class="tok-comment">// Simulate Relay as an independent step reading correlation_id strictly from DB (no in-memory API variables)</span>
await flowProducer.add({
  name: 'finalize-booking',
  queueName: parentQueueName,
  data: { payload, meta: { correlationId: row.correlation_id, causationId: &#96;outbox:&#36;{row.id}&#96; } },
  children: [
    { name: 'send-confirm-email', queueName: childQueueName, data: { payload, meta: { correlationId: row.correlation_id, causationId: &#96;outbox:&#36;{row.id}&#96; } } },
    { name: 'resize-evidence-photo', queueName: childQueueName, data: { payload, meta: { correlationId: row.correlation_id, causationId: &#96;outbox:&#36;{row.id}&#96; } } },
  ],
});

<span class="tok-comment">// Part B: Operator replays failed job BK-909 preserving both originalCorrelationId and replayTicket</span>
await replayQueue.add('send-confirm', {
  payload: { ...origJob.data.payload, forceFail: false },
  meta: {
    correlationId: 'replay-INC-402',
    originalCorrelationId: origJob.data.meta.correlationId,
    causationId: &#96;dlq-job:&#36;{origJob.id}&#96;,
    replayTicket: 'INC-402',
  },
});</code></pre>
<p>Real output from running <code>node chay/job-9-2-trace/03-trace-qua-flow-va-outbox.mjs</code> (one live run on the authoring machine):</p>
<div class="out">--- PART A: END-TO-END TRACE FOR correlationId="corr-bk-771" (API -&gt; Outbox -&gt; Relay -&gt; FlowProducer) ---
{"ts":"2026-12-06T22:48:00.758Z","stage":"api_tx_commit","correlationId":"corr-bk-771","causationId":"http-post-771","bookingId":"BK-771"}
{"ts":"2026-12-06T22:48:00.759Z","stage":"relay_enqueue_flow","correlationId":"corr-bk-771","causationId":"outbox:1","outboxId":1,"originalCausation":"http-post-771"}
{"ts":"2026-12-06T22:48:00.784Z","stage":"flow_child_done","correlationId":"corr-bk-771","causationId":"outbox:1","queue":"labflow-flow-child","jobName":"send-confirm-email","jobId":"ae6b1fa4-ee52-4943-8fce-1bc04b0192ae","queueWaitMs":2,"bookingId":"BK-771"}
{"ts":"2026-12-06T22:48:00.784Z","stage":"flow_child_done","correlationId":"corr-bk-771","causationId":"outbox:1","queue":"labflow-flow-child","jobName":"resize-evidence-photo","jobId":"d9491bfd-711a-4bd9-a608-6dd2a983c4d6","queueWaitMs":2,"bookingId":"BK-771"}
{"ts":"2026-12-06T22:48:00.786Z","stage":"flow_parent_done","correlationId":"corr-bk-771","causationId":"outbox:1","queue":"labflow-flow-parent","jobName":"finalize-booking","jobId":"afad1dcd-7a02-4c7c-92c3-89b291a704b6","bookingId":"BK-771","childrenCompleted":2}

--- PART B: ORIGINAL FAILURE + OPERATOR REPLAY (querying original OR replay correlationId) ---
{"ts":"2026-12-06T22:48:00.795Z","stage":"dlq_original_failed","correlationId":"corr-orig-909","causationId":"http-post-909","jobId":"1","bookingId":"BK-909","reason":"TEMPLATE_MISSING"}
{"ts":"2026-12-06T22:48:00.825Z","stage":"dlq_replay_succeeded","correlationId":"replay-INC-402","causationId":"dlq-job:1","jobId":"2","originalCorrelationId":"corr-orig-909","replayTicket":"INC-402","bookingId":"BK-909"}</div>

<p>In a real Express + TypeScript project using <code>pino</code> and OpenTelemetry (for example with <code>bullmq-otel</code> or a custom <code>Telemetry</code> wrapper), the production wiring has the exact same shape as Demos 1–2 (this snippet is illustrative only and is not executed in this lesson because <code>express</code>, <code>pino</code>, and <code>@opentelemetry/api</code> are not installed in the sandbox; the equivalent tracing and redaction behavior already ran live in Demos 1 and 2 above):</p>
<pre><code class="language-typescript"><span class="tok-comment">// Illustrative production wiring (not executed here — requires express + pino + bullmq-otel)</span>
import pino from 'pino';
import { AsyncLocalStorage } from 'node:async_hooks';
import { Queue, Worker } from 'bullmq';

export const traceStore = new AsyncLocalStorage&lt;{ correlationId: string; causationId: string }&gt;();

export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  base: { service: process.env.SERVICE_NAME ?? 'labflow-worker', env: process.env.NODE_ENV },
  redact: {
    paths: ['req.headers.authorization', '*.password', '*.smtpPass', '*.token', '*.apiKey'],
    censor: '[REDACTED]',
  },
  <span class="tok-comment">// Pino mixin injects correlationId from AsyncLocalStorage into EVERY log line automatically</span>
  mixin() {
    const ctx = traceStore.getStore();
    return ctx ? { correlationId: ctx.correlationId, causationId: ctx.causationId } : {};
  },
});</code></pre>

<h3>5. "What if…?", Attacker perspective, and real-world incidents</h3>
<p>Before shipping tracing to production, test your mental model against three realistic <strong>"What if…?"</strong> failure scenarios:</p>
<ul>
  <li><strong>What if a single nightly cron job fans out 10,000 child jobs and all 10,000 inherit the same <code>traceId</code> / <code>correlationId</code>?</strong> Your distributed tracing backend (Jaeger/Tempo) tries to render one monster trace with 10,000 spans and times out or drops spans, and a LogQL query on that ID returns tens of thousands of lines. Fix: pass <code>{ telemetry: { omitContext: true } }</code> (verified in Demo 1 as <code>"omc": true</code>) when fanning out bulk batches, give each item its own fresh <code>correlationId</code>, and attach a lightweight <code>batchId</code> field for aggregate grouping.</li>
  <li><strong>What if your worker uses a sandboxed processor file (separate child process/thread, <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Lesson 1.2</a>)?</strong> Node's <code>AsyncLocalStorage</code> propagates automatically across <code>async/await</code>, Promises, and timers <em>inside the same Node process</em>, but it CANNOT cross an OS process boundary into a forked sandboxed processor file. Inside a sandboxed processor, you must read <code>job.data.meta</code> (or <code>job.opts.telemetry?.metadata</code>) at entry and re-enter <code>als.run(...)</code> explicitly.</li>
  <li><strong>What if an upstream mobile app or partner webhook does NOT send <code>X-Correlation-ID</code>, or sends garbage?</strong> Never trust client headers blindly and never leave <code>correlationId</code> as <code>undefined</code>. Always validate against a strict allowlist regex (like <code>/^[A-Za-z0-9._-]{8,64}$/</code> in Demo 1); if missing or invalid, mint a server-side ID at the API edge and echo it in the response header.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Attacker perspective: Log Forging (CRLF Injection), PII scraping, and Log-Disk Flooding.</strong> If your API accepts an unvalidated <code>X-Correlation-ID</code> and writes plain-text logs, an attacker can inject newline characters (<code>&#92;r&#92;n</code>) to forge fake log entries (for example fabricating an <code>event=payment_verified</code> line) or poison log parsers. Worse, if a malicious user repeatedly triggers a failing job whose error handler logs the entire request body or stack trace on every retry, they can flood your VPS disk and crash PostgreSQL on the same volume. Defense in depth: (1) validate <code>X-Correlation-ID</code> strictly by length and character set, (2) emit NDJSON via <code>JSON.stringify</code>/Pino so newlines are escaped as <code>&#92;n</code> and can never forge a new line, (3) redact secrets and mask emails centrally, and (4) configure Docker log rotation (<code>max-size</code>, <code>max-file</code>) plus short <code>keepLogs</code> on Redis.</p></div>

<div class="note-ct">
  <p><strong>Real incidents from <code>cuongthai.com</code> and industry postmortems — why trace lineage saves hours:</strong></p>
  <ul>
    <li><strong><code>cuongthai.com</code> — Overlapping benchmark blamed on the LLM model:</strong> An error <code>Upstream stream ended without a terminal response event</code> was almost logged as a broken AI model — until deeper inspection revealed it was caused by load from <em>another measurement running concurrently</em>; re-running when quiet passed cleanly. With structured worker/API logs carrying <code>correlationId</code>, <code>executionId</code>, and concurrent active job counts, you immediately spot overlapping work at the exact same millisecond instead of blaming the wrong component.</li>
    <li><strong><code>cuongthai.com</code> — 19–20/08/2026 desktop release race &amp; 10/10/2026 dev-to-prod leak:</strong> During the desktop release incident (11 version bumps in 4.5 hours, duplicate overlapping builds, versions thought published that never were), the real fix was consolidating into a single release script that checks no build is active and the version is unpublished, verifies the artifact list after building, and adds a workflow guard blocking overwrites — and <em>if</em> a release pipeline also carried an immutable correlation ID from trigger → build → artifact check, separating "triggered" from "actually shipped" during triage would be far faster. Likewise, in the 10/10/2026 incident (a dev machine using real R2 and email credentials left 98 stray files on the production bucket and sent real emails that bounced), the real fix was enforcing a <strong>storage and email sandbox</strong> whenever the environment is not production (mandatory and auto-enabled in tests); on top of that sandbox guard, <em>if</em> every log line and <code>job.data.meta</code> also stamps <code>env</code> and <code>source</code>, operators can immediately pinpoint which machine or environment emitted a stray job whenever a misconfiguration occurs.</li>
    <li><strong>GitLab.com database outage (31/01/2017, official postmortem 10/02/2017):</strong> Scheduled <code>pg_dump</code> background backups failed silently due to a version mismatch while error notification emails were rejected by DMARC — meaning alerts never reached on-call engineers. Structured logs with <code>correlationId</code> alone would <em>not</em> have stopped that; the real lessons from the postmortem are that alert channels must be verified end-to-end, critical periodic jobs need a <strong>dead-man's switch</strong> (alerting automatically when an expected successful run does <em>not</em> report in on time), and teams must run periodic restore drills. Structured logs and correlation IDs then pay off <em>once</em> that trusted alert fires, letting you inspect why the job failed in seconds.</li>
  </ul>
</div>

<h3>6. How teams do this at work</h3>
<p>In a real Node.js engineering team (whether during your OJT internship or on a production backend squad), tracing across queues works only when it is <strong>automatic by default</strong> — never relying on developers remembering to pass <code>correlationId</code> manually at every call site:</p>
<ol>
  <li><strong>One mandatory <code>enqueueWithTrace()</code> wrapper:</strong> ESLint or code review forbids raw <code>queue.add()</code> calls in feature code. Every feature calls <code>enqueueWithTrace(queue, name, payload, opts)</code>, which automatically pulls <code>correlationId</code> and <code>causationId</code> from <code>AsyncLocalStorage</code> and wraps the job in a versioned envelope (<code>{ v, payload, meta }</code>).</li>
  <li><strong>One shared <code>createTracedWorker()</code> factory:</strong> Every worker uses a single factory that opens <code>AsyncLocalStorage</code> from <code>job.data.meta</code> / <code>opts.telemetry</code>, binds <code>workerId</code> (<code>process.env.WORKER_ID || os.hostname()</code>) and a fresh <code>executionId</code>, creates a Pino child logger, logs <code>job_started</code>/<code>job_completed</code>/<code>job_attempt_failed</code>/<code>job_failed_terminal</code>, attaches <code>worker.on('failed')</code> and <code>worker.on('stalled')</code> listeners (reloading <code>job.data.meta</code> via <code>queue.getJob(jobId)</code> so stalled events never become orphan log lines), and enforces <code>keepLogs: 20</code> on queues.</li>
  <li><strong>Strict redaction &amp; log-volume discipline:</strong> PII fields (emails, phone numbers, tokens, passwords) are masked/redacted inside the shared logger config — never left to individual handlers. No <code>info</code> logs inside loops; use summary counts (<code>processedCount: 250</code>) instead.</li>
  <li><strong>The 3-minute production triage runbook:</strong> When a user reports <em>"I clicked Book Lab 02 at 09:00 but got no confirmation email"</em>, the on-call engineer runs two commands instead of reading raw container logs line by line (illustrative CLI/LogQL examples — not executed here because Loki/Docker are not running in this sandbox):</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 1) Local / VPS Docker NDJSON triage with jq (find correlationId by bookingId, then pull full trace)</span>
docker compose logs worker api --since 30m --no-log-prefix | jq -c 'select(.bookingId == "BK-2026-001")'
docker compose logs worker api --since 30m --no-log-prefix | jq -c 'select(.correlationId == "req-bk-2026-001")'

<span class="tok-comment"># 2) Grafana Loki LogQL equivalent (see Observability 2.4 &amp; Debugging 6.4)</span>
{compose_project="labflow"} | json | correlationId="req-bk-2026-001"

<span class="tok-comment"># 3) Quick Redis inspection for a stuck job's telemetry metadata and job.log() breadcrumbs</span>
redis-cli HGET bull:labflow-trace-1:1 opts
redis-cli LRANGE bull:labflow-trace-1:1:logs 0 -1</code></pre>
<p>In under 60 seconds, those three queries show whether the API never received the request, the Outbox Relay stalled, the job sat in Redis with high <code>queueWaitMs</code>, Attempt 1 failed transiently, or the job died terminally with <code>UnrecoverableError</code>. For full root-cause playbooks once you locate the broken hop, continue to <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3 (Classic incidents and how to diagnose them)</a>, and read <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">Debugging 6.4 (Tracing across services with correlation IDs)</a> and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-5-mot-su-co-ke-hai-lan">Observability 3.5</a> for broader multi-service investigations.</p>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher — "Why can't we just use <code>AsyncLocalStorage</code> to trace a request from Express into a BullMQ worker?"</strong>
    <ul>
      <li><em>Model answer:</em> <code>AsyncLocalStorage</code> only tracks asynchronous continuations inside a single Node.js process's event loop. A BullMQ job crosses a process and time boundary through Redis — the HTTP request finishes before the worker even picks up the job, and the worker usually runs in a separate container. So you must serialize the <code>correlationId</code> into the job payload (<code>job.data.meta</code>) or BullMQ's <code>opts.telemetry.metadata</code> when enqueueing, and start a new <code>AsyncLocalStorage</code> context inside the worker.</li>
      <li><em>Follow-up "Why?" probe:</em> "Why shouldn't we just reuse BullMQ's <code>job.id</code> as our <code>correlationId</code>?" → Because one HTTP request can enqueue multiple jobs (fan-out or parent–child flows), each queue has its own auto-incrementing <code>job.id</code>, and you need one stable ID linking the API, DB outbox, and every downstream job.</li>
      <li><em>Common bad answer:</em> Saying "Just pass the Express <code>req</code> object into <code>queue.add()</code>" — HTTP request objects are not JSON-serializable, are huge, and leak sensitive headers like cookies and authorization tokens into Redis.</li>
    </ul>
  </li>
  <li><strong>Junior (1–2 years) — "How do you structure worker logs when <code>concurrency: 10</code> makes console output unreadable, and what log level do you use on retries?"</strong>
    <ul>
      <li><em>Model answer:</em> Emit single-line NDJSON (e.g., via Pino) with a per-job child logger binding <code>correlationId</code>, <code>causationId</code>, <code>queue</code>, <code>jobId</code>, <code>attempt</code>, <code>maxAttempts</code>, and a fresh <code>executionId</code> per attempt. Log lifecycle events (<code>job_started</code> with <code>queueWaitMs</code>, <code>job_completed</code> with <code>durationMs</code>) at <code>info</code>, transient errors that will retry at <code>warn</code>, and ONLY terminal failures (<code>UnrecoverableError</code> or final attempt exhausted) at <code>error</code>.</li>
      <li><em>Follow-up "Why?" probe:</em> "Why separate <code>job.log()</code> in BullMQ from stdout JSON logs?" → <code>job.log()</code> runs <code>RPUSH</code> into a Redis list (<code>addLog-2.lua</code>), consuming Redis RAM; it should only hold a few short breadcrumbs capped by <code>keepLogs</code> for Bull Board, while full structured logs go to stdout for Loki/ELK.</li>
      <li><em>Common bad answer:</em> Logging every retry attempt at <code>error</code> level (causes alert fatigue on self-healing hiccups) or dumping raw <code>job.data</code> without redaction (leaks PII/secrets).</li>
    </ul>
  </li>
  <li><strong>Mid-level (2–3 years) — "What happens to your trace when you introduce a Transactional Outbox or a manual Dead-Letter Queue replay?"</strong>
    <ul>
      <li><em>Model answer:</em> With an Outbox, the API commits and exits before BullMQ is ever touched, so <code>correlation_id</code> and <code>causation_id</code> must be stored as explicit columns/fields in <code>outbox_events</code>; the Relay reads them and forwards them into BullMQ jobs (setting <code>causationId = "outbox:&lt;id&gt;"</code>). On a manual DLQ replay hours later, preserve <code>originalCorrelationId</code> while assigning a new replay <code>correlationId</code> (or incident ticket) and <code>causationId = "dlq-job:&lt;failedId&gt;"</code> so operators can query either the original customer journey or the replay batch cleanly.</li>
      <li><em>Follow-up "Why?" probe:</em> "How does BullMQ 5 itself carry OpenTelemetry context without polluting <code>job.data</code>?" → Via the <code>telemetry</code> option on <code>Queue</code>/<code>Worker</code>/<code>FlowProducer</code>, which serializes context into <code>opts.telemetry.metadata</code> (stored as <code>"tm"</code> inside the Redis Hash <code>opts</code> JSON) and supports <code>telemetry: { omitContext: true }</code> (<code>"omc": true</code>) to break fan-out chains.</li>
      <li><em>Common bad answer:</em> Generating a brand-new correlation ID in the Outbox Relay — this silently breaks every trace between the HTTP API and the background workers.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years) — "A batch cron job spawns 20,000 BullMQ jobs every midnight and your tracing system starts dropping spans and slowing down. What went wrong and how do you fix it?"</strong>
    <ul>
      <li><em>Model answer:</em> Propagating the cron job's active trace context to all 20,000 child jobs creates a single 20,000-span trace (massive trace fan-out) that exceeds trace backend limits and makes LogQL/trace UI queries unusable. Fix it by setting <code>telemetry: { omitContext: true }</code> (or creating OpenTelemetry <em>Span Links</em> instead of direct parent-child spans), minting a fresh per-item <code>correlationId</code> for each child job, and attaching a low-cardinality/searchable <code>batchId</code> attribute so you can still correlate a failed item back to midnight's batch run without gluing 20,000 traces into one giant tree.</li>
      <li><em>Follow-up "Why?" probe:</em> "How do you also prevent untrusted clients from abusing <code>X-Correlation-ID</code>?" → Enforce strict regex validation and length limits at the API gateway/middleware, use JSON log serialization to neutralize CRLF log forging, and avoid putting unbounded <code>correlationId</code> values into Prometheus metric labels (high-cardinality explosion — <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>).</li>
      <li><em>Common bad answer:</em> Turning off tracing/logging completely for batch jobs instead of breaking the parent span link and logging per-item IDs + <code>batchId</code>.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three real demos and inspect Redis <code>"tm"</code> yourself:</strong> From the course workspace, run <code>node chay/job-9-2-trace/01-correlation-va-telemetry-bullmq.mjs</code>, <code>node chay/job-9-2-trace/02-structured-log-va-job-log-redis.mjs</code>, and <code>node chay/job-9-2-trace/03-trace-qua-flow-va-outbox.mjs</code>. Verify that Demo 1 prints both <code>"tm"</code> (on Job 1) and <code>"omc":true</code> (on the cron job), and that <code>alsRestoredFromTm=true</code> appears on Attempt 1, Attempt 2, and follow-up Job 5.</li>
    <li><strong>Harden header sanitization in Demo 1:</strong> Copy <code>01-correlation-va-telemetry-bullmq.mjs</code> into your own working copy (do not overwrite the reference script) and add a third HTTP request sending a 100-character header <code>'a'.repeat(100)</code>. Confirm <code>sanitizeCorrelationId</code> replaces it with a server-minted <code>corr-...</code> ID and logs <code>invalid_correlation_header_replaced</code>.</li>
    <li><strong>Verify redaction and <code>keepLogs</code> in Demo 2:</strong> In a working copy of <code>02-structured-log-va-job-log-redis.mjs</code>, add an <code>authorization: 'Bearer secret-jwt-xyz'</code> field to <code>BK-A101-mail</code>'s log call and change <code>keepLogs</code> from <code>3</code> to <code>2</code>. Re-run and verify that <code>authorization</code> outputs <code>"[REDACTED]"</code> and <code>Redis LLEN=2</code>.</li>
    <li><strong>Extend the Outbox → FlowProducer trace in Demo 3:</strong> In a working copy of <code>03-trace-qua-flow-va-outbox.mjs</code>, add a third child job <code>sync-calendar-slot</code> inside <code>flowProducer.add({ ..., children: [...] })</code> carrying <code>meta.correlationId = row.correlation_id</code>. Re-run and verify that the Part A timeline shows <code>childrenCompleted: 3</code> under the same <code>correlationId="corr-bk-771"</code>.</li>
  </ol>
  <p><strong>Done when:</strong> All three demos execute cleanly without errors, your modified Demo 1 rejects the 100-char header, your modified Demo 2 shows <code>authorization: "[REDACTED]"</code> with <code>Redis LLEN=2</code>, and your modified Demo 3 prints 3 <code>flow_child_done</code> events followed by <code>flow_parent_done</code> with <code>childrenCompleted: 3</code> sharing <code>corr-bk-771</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Correlation ID</span><span class="v">A single identifier generated at the entry point and passed across HTTP, Outbox, BullMQ jobs, retries, and child flows to tie an entire business journey together.</span></div>
  <div class="kv"><span class="k">Causation ID</span><span class="v">The identifier of the immediate parent event, HTTP request, outbox row, or job that directly triggered the current job.</span></div>
  <div class="kv"><span class="k">Execution ID</span><span class="v">A fresh random ID generated for each individual attempt of a worker processor so retries and stalled overlaps never blur together in logs.</span></div>
  <div class="kv"><span class="k">NDJSON (Structured Logs)</span><span class="v">Newline-Delimited JSON where each log event is one self-contained JSON object on stdout, ready for jq, Loki, or ELK queries.</span></div>
  <div class="kv"><span class="k">BullMQ Telemetry (<code>opts.tm</code> / <code>opts.omc</code>)</span><span class="v">BullMQ 5's built-in hook that stores serialized trace context as <code>"tm"</code> in the Redis job hash and restores it in the worker, with <code>omitContext</code> (<code>"omc"</code>) to break fan-out chains.</span></div>
  <div class="kv"><span class="k"><code>job.log()</code> &amp; <code>keepLogs</code></span><span class="v">BullMQ API that appends short breadcrumb strings to a Redis List (<code>RPUSH</code> + <code>LTRIM</code>); always cap with <code>keepLogs</code> to protect Redis RAM.</span></div>
  <div class="kv"><span class="k">Log Redaction</span><span class="v">Automatically masking PII (emails, phone numbers) and stripping secrets (passwords, tokens, API keys) before logs hit stdout or Redis.</span></div>
  <div class="kv"><span class="k">Log Forging (CRLF Injection)</span><span class="v">An attack that injects newline characters via untrusted headers like <code>X-Correlation-ID</code> to fabricate fake log lines; defeated by strict validation + JSON encoding.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><code>AsyncLocalStorage</code> stops at the Redis boundary — every BullMQ job must carry lineage explicitly via <code>job.data.meta</code> and/or BullMQ 5's native <code>opts.telemetry.metadata</code> (stored in Redis as <code>"tm"</code>).</li>
  <li>Keep five IDs distinct: <code>correlationId</code> (whole journey), <code>causationId</code> (immediate trigger), <code>jobId</code> + <code>queue</code> (Redis job), <code>executionId</code> + <code>attempt</code> (one run), and <code>workerId</code> (container replica).</li>
  <li>Emit NDJSON structured logs on <code>stdout</code> with a per-job child logger, automatic PII/secret redaction, <code>warn</code> for transient retries, and <code>error</code> strictly for terminal failures (<code>UnrecoverableError</code> or exhausted attempts; remember BullMQ stores <code>attempts: 0</code> when omitted).</li>
  <li>Treat <code>job.log()</code> as short Bull Board breadcrumbs inside Redis RAM — always cap it with <code>keepLogs</code> and never dump full request bodies or verbose loops into it.</li>
  <li>Preserve traces across hard boundaries: store <code>correlation_id</code> in Transactional Outbox tables, propagate into all <code>FlowProducer</code> parent/child nodes, use <code>omitContext: true</code> (<code>"omc": true</code>) for huge cron fan-outs, and keep <code>originalCorrelationId</code> alongside a replay ticket on manual DLQ replays.</li>
  <li>Next up: put your correlation timeline to work in <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3 (Classic incidents and how to diagnose them)</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for Telemetry integration, job.log(), keepLogs, FlowProducer, and worker lifecycle options in BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Code (GitHub)</span><span class="lc-sub">Read interfaces/telemetry.d.ts, Job.optsAsJSON ("tm"/"omc"), and commands/addLog-2.lua straight from the source.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">AsyncLocalStorage (node:async_hooks) propagation rules, edge cases, and built-in node:sqlite documentation.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Understand Hash (HGET) and List (RPUSH/LTRIM/LLEN) commands behind BullMQ job options and job.log() storage.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Database Outage Postmortem (Jan 31, 2017)</span><span class="lc-sub">Official postmortem on silent pg_dump backup failures, DMARC-rejected alert emails, and why verified alert channels, dead-man's switches, and restore drills are essential.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · Test và gỡ lỗi hệ bất đồng bộ</span>
<h2>Lần theo một request qua hàng đợi: Correlation ID, cổng telemetry của BullMQ 5 và log có cấu trúc</h2>
<p class="lead">Khi một sinh viên bấm đặt phòng lab trên <strong>LabFlow</strong>, API Express trả về <code>202 Accepted</code> chỉ sau 12 mili-giây rồi kết thúc. Năm giây sau — hoặc hai mươi bốn tiếng sau — một tiến trình worker BullMQ khác hẳn mới gửi email xác nhận, nén ảnh minh chứng hoặc bắn nhắc lịch. Nếu không có sợi dây nối hai tiến trình rời rạc đó lại với nhau, câu báo lỗi kiểu <em>"Em đặt phòng LAB-IOT-02 lúc 9 giờ sáng mà chẳng thấy email đâu"</em> sẽ biến thành mò kim đáy bể giữa hàng nghìn dòng log chạy đan xen. Trong bài này, bạn sẽ học cách truyền <strong>Correlation ID (mã tương quan)</strong> và <strong>Causation ID (mã nguyên nhân trực tiếp)</strong> xuyên qua BullMQ 5 bằng cả phong bì dữ liệu lẫn cổng <code>telemetry</code> (đo đạc từ xa) gốc của BullMQ 5 (lưu thành khoá <code>"tm"</code> trong Redis), thiết kế log <strong>NDJSON</strong> (JSON phân tách bằng dấu xuống dòng) có che bí mật/dữ liệu cá nhân, phân biệt rạch ròi log ra <code>stdout</code> với <code>job.log()</code> + <code>keepLogs</code> trong RAM Redis, và giữ liền mạch dấu vết qua cây <code>FlowProducer</code>, bảng Transactional Outbox lẫn thao tác replay (chạy lại) thủ công từ hàng đợi lỗi.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 (Đi qua ranh giới: proxy, cơ sở dữ liệu, hàng đợi, worker)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Observability 1.1 (Từ console.log tới một dòng máy đọc được)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Observability 3.2 (AsyncLocalStorage)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Observability 3.4 (W3C Trace Context)</a> và <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-1-log-co-cau-truc">Node.js 15.1 (Log có cấu trúc)</a>: cách reverse proxy như nginx sinh <code>X-Request-ID</code>, cách nhét comment SQL vào truy vấn Postgres chậm, vì sao <code>AsyncLocalStorage</code> dừng lại ở rìa tiến trình và cấu trúc chung của chuẩn W3C <code>traceparent</code>. Bài này KHÔNG nhắc lại những nền tảng đó — mà đi sâu trọn vẹn vào <strong>lần dấu và ghi log có cấu trúc đặc thù của BullMQ 5 trên Redis</strong>: tách rạch ròi 5 loại mã định danh trong hàng đợi, soi tận mắt trường <code>"tm"</code>/<code>"omc"</code> trong Redis Hash của BullMQ, phân biệt log <code>stdout</code> với <code>job.log()</code> tốn RAM Redis, và giữ nguyên dòng thời gian qua retry, luồng cha–con, bảng outbox và replay thủ công.</p></div>
<p>Bài này nối trực tiếp với vòng đời job (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>), thử lại và hàng đợi chết (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Bài 2.2</a>), luồng cha–con (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>), Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>), giám sát production (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>) và kiểm thử (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Bài 9.1</a>) — đồng thời chuẩn bị công cụ điều tra để bước sang chẩn đoán các sự cố kinh điển ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a>.</p>

<h3>1. Vì sao log bất đồng bộ bị "đứt dây" — và năm loại mã cần phân biệt trong BullMQ</h3>
<p>Hãy tưởng tượng một <strong>trung tâm phân loại đơn hàng thương mại điện tử</strong>. Khách hàng bấm thanh toán một lần và nhận duy nhất một <strong>mã đơn hàng (Order ID — tương đương <code>correlationId</code>)</strong>. Vào kho, đơn hàng đó tách thành hai thùng carton riêng, mỗi thùng dán một <strong>mã vận đơn kiện hàng (Parcel Barcode — tương đương <code>jobId</code>)</strong>: một thùng chứa bàn phím, một thùng chứa màn hình. Thứ Hai shipper đi giao thùng bàn phím nhưng khách không nghe máy — hệ thống ghi nhận <strong>mã chuyến giao (Delivery Trip ID — tương đương <code>executionId</code>)</strong> lần 1 thất bại và đem hàng về kho. Thứ Ba một shipper khác giao lại đúng thùng đó với mã chuyến giao mới (<code>executionId</code> lần 2 thành công). Sau khi giao xong, hệ thống tự động tạo một phiếu kích hoạt bảo hành có đóng dấu <em>"sinh ra bởi kiện bàn phím"</em> — đó chính là <strong><code>causationId</code> (mã nguyên nhân trực tiếp)</strong>.</p>
<p>Nhìn vào ví dụ kho vận đó bạn sẽ hiểu ngay vì sao người ta không bao giờ dùng chung một mã cho mọi thứ: một đơn hàng có thể đẻ ra nhiều kiện, một kiện có thể đi nhiều chuyến giao lại, và phiếu bảo hành phía sau cần chỉ rõ cả kiện trực tiếp tạo ra nó lẫn đơn hàng gốc ban đầu. Trong BullMQ 5 cũng đúng y hệt năm lớp mã như vậy:</p>

<table>
  <thead>
    <tr>
      <th>Mã định danh</th>
      <th>Phạm vi &amp; vòng đời</th>
      <th>Trả lời câu hỏi gì khi có sự cố</th>
      <th>Lỗi hay mắc nhất</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>correlationId</code> (mã tương quan, hoặc <code>traceId</code> theo chuẩn W3C)</td>
      <td>Toàn bộ hành trình nghiệp vụ: HTTP request → Outbox → Queue → các lần thử của Worker → job con phía sau.</td>
      <td><em>"Cho tôi xem TẤT CẢ mọi thứ đã xảy ra từ cú bấm đặt phòng của sinh viên này."</em></td>
      <td>Lấy <code>jobId</code> làm <code>correlationId</code>, hoặc để worker tự đẻ mã mới khiến log API và log worker mãi mãi không khớp được.</td>
    </tr>
    <tr>
      <td><code>causationId</code> (mã nguyên nhân trực tiếp)</td>
      <td>Cha trực tiếp vừa kích hoạt bước này (vd: <code>http-req-11</code>, <code>outbox:1</code>, hoặc <code>jobId</code> của job trước đó).</td>
      <td><em>"Đích xác request, dòng outbox hay job nào vừa đẩy cái job này vào hàng đợi?"</em></td>
      <td>Bỏ quên trong chuỗi nhiều bước: thấy 5 job cùng <code>correlationId</code> nhưng không biết job nào đẻ ra job nào.</td>
    </tr>
    <tr>
      <td><code>jobId</code> (mã job BullMQ)</td>
      <td>Một job logic trong Redis (<code>bull:&lt;queue&gt;:&lt;jobId&gt;</code>), giữ nguyên xuyên suốt các lượt retry của job đó.</td>
      <td><em>"Tôi cần mở đúng khoá Redis Hash và đúng dòng nào trên Bull Board?"</em></td>
      <td>Tưởng <code>jobId</code> là duy nhất toàn hệ thống — số tự tăng (<code>"1"</code>, <code>"2"</code>) lặp lại ở MỖI hàng đợi khác nhau! Luôn log kèm tên <code>queue</code>.</td>
    </tr>
    <tr>
      <td><code>executionId</code> (mã lượt chạy) + <code>attempt</code> (số lượt thử)</td>
      <td>Một lượt chạy cụ thể của hàm xử lý (mã ngẫu nhiên mới ở mỗi lần retry hoặc khi job <code>stalled</code> bị chạy lại).</td>
      <td><em>"Hai dòng lỗi SMTP xen nhau này thuộc Lượt 1 hay Lượt 2 (hay hai worker đang chạy chồng do mất khoá)?"</em></td>
      <td>Chỉ log <code>jobId</code>: khi job bị treo và hai worker chạy chồng ngắn hạn, log của hai lượt trộn lẫn không tách ra nổi.</td>
    </tr>
    <tr>
      <td><code>workerId</code> / <code>hostname</code> (tên máy/container)</td>
      <td>Một tiến trình hoặc container worker cụ thể (<code>os.hostname()</code> hoặc mã container Docker).</td>
      <td><em>"Lỗi có đang tập trung ở duy nhất một container worker bị trục trặc không?"</em></td>
      <td>Chạy 4 container worker bằng Docker Compose (<a href="/courses/background-jobs/learn?lessonSlug=job-8-2-docker">Bài 8.2</a>) mà không gắn nhãn bản sao nào xử lý job.</td>
    </tr>
  </tbody>
</table>

<p>Hãy nhìn đường đi trọn vẹn của một cú bấm đặt phòng LabFlow từ cửa ngõ HTTP, xuyên qua Redis và hai lượt chạy của worker, sang tận job nhắc lịch kế tiếp:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Cửa ngõ HTTP</span><span class="lz-t">Lọc hoặc cấp <code>correlationId</code></span><span class="lz-d">Middleware Express đọc <code>X-Correlation-ID</code> (kiểm bằng regex nghiêm ngặt) hoặc tự sinh mã mới, cất <code>{ correlationId, causationId: requestId }</code> vào <code>AsyncLocalStorage</code> và trả lại header đó cho client.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Producer</span><span class="lz-t">Đóng băng ngữ cảnh xuống Redis</span><span class="lz-d"><code>queue.add()</code> lưu <code>meta</code> vào <code>job.data</code> ĐỒNG THỜI (khi bật <code>telemetry</code> của BullMQ) tuần tự hoá ngữ cảnh vào trường <code>opts.tm</code> trong Redis Hash trước khi HTTP request kết thúc.</span></div>
  <div class="lz-step"><span class="lz-k">3 · Lượt thử 1</span><span class="lz-t">Khôi phục ngữ cảnh, lỗi tạm thời</span><span class="lz-d">Worker mở ngữ cảnh <code>AsyncLocalStorage</code> mới + <code>executionId</code> #1. SMTP báo 421 → ghi log mức <code>warn</code> kèm <code>attempt: 1</code> và giữ nguyên <code>correlationId</code> gốc.</span></div>
  <div class="lz-step"><span class="lz-k">4 · Lượt thử 2</span><span class="lz-t"><code>executionId</code> mới, cùng <code>correlationId</code></span><span class="lz-d">Sau backoff, Lượt 2 chạy với <code>executionId</code> #2. Gửi email xong → worker đẩy job kế tiếp <code>schedule-reminder</code> giữ nguyên <code>correlationId</code> và đổi <code>causationId = job.id</code>.</span></div>
  <div class="lz-step"><span class="lz-k">5 · Truy vấn log</span><span class="lz-t">Một bộ lọc dựng lại toàn bộ sự thật</span><span class="lz-d">Chỉ cần lọc <code>correlationId="req-bk-2026-001"</code> trên Loki/ELK/jq là mọi dòng từ API, retry tới job kế tiếp hiện ra đúng thứ tự thời gian dù nằm ở nhiều container khác nhau.</span></div>
</div>

<h3>2. Hai cách truyền ngữ cảnh qua BullMQ 5: phong bì <code>meta</code> trong <code>job.data</code> vs cổng <code>telemetry</code> gốc (<code>opts.tm</code>)</h3>
<p>Trong BullMQ 5 (đã kiểm trực tiếp mã nguồn trong <code>node_modules/bullmq/dist/esm/</code> bản <code>5.81.6</code>), bạn có <strong>hai cơ chế bổ trợ cho nhau</strong> để đưa ngữ cảnh xuyên qua Redis:</p>
<ul>
  <li><strong>Cách A — Phong bì dữ liệu tường minh (Explicit Envelope <code>data.meta</code>):</strong> Bạn bọc mọi dữ liệu job theo khuôn <code>{ v: 1, payload: { ... }, meta: { correlationId, causationId, enqueuedAt, source } }</code> thông qua một hàm gom duy nhất <code>enqueueWithTrace()</code>. Vì <code>meta</code> nằm thẳng trong <code>job.data</code>, nó không cần thêm thư viện ngoài, hiện rõ ngay trên Bull Board (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>), sống sót nguyên vẹn khi đi qua bảng outbox PostgreSQL (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>) và dễ dàng giữ lại khi kỹ sư replay thủ công job chết.</li>
  <li><strong>Cách B — Cổng <code>telemetry</code> tích hợp sẵn của BullMQ 5:</strong> Hàm khởi tạo <code>Queue</code>, <code>Worker</code> và <code>FlowProducer</code> trong BullMQ 5 đều nhận tuỳ chọn <code>telemetry</code> tuân theo giao diện <code>Telemetry</code> (<code>{ tracer, contextManager, meter? }</code> trong tệp <code>interfaces/telemetry.d.ts</code>). Khi bạn gọi <code>queue.add()</code>, BullMQ tự động hỏi <code>contextManager.getMetadata(messageContext)</code> để lấy chuỗi ngữ cảnh và cất thẳng vào trường JSON <code>opts</code> của job trong Redis dưới tên khoá nén là <strong><code>"tm"</code></strong> (viết tắt của <code>telemetry.metadata</code>, xem hàm <code>Job.optsAsJSON()</code>). Lúc sau khi <code>Worker</code> gắp job ra, <code>Worker.processJob()</code> tự đọc <code>job.opts.telemetry.metadata</code>, gọi <code>contextManager.fromMetadata(...)</code>, mở một span <code>CONSUMER</code> rồi chạy hàm xử lý của bạn bên trong <code>contextManager.with(...)</code> — tự động khôi phục <code>AsyncLocalStorage</code> mà không cần viết tay ở từng worker!</li>
  <li><strong>Chủ động ngắt dây trace bằng <code>omitContext: true</code>:</strong> Khi một job định kỳ (cron) hoặc đợt rải hàng loạt (fan-out) <em>không nên</em> dính vào trace của người gọi, bạn truyền <code>{ telemetry: { omitContext: true } }</code> vào tuỳ chọn job. BullMQ nén cờ này thành <strong><code>"omc": true</code></strong> trong Redis và bỏ qua việc sao chép <code>"tm"</code> để worker bắt đầu một gốc trace sạch mới.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Tiêu chí so sánh</th>
      <th>Phong bì tường minh <code>job.data.meta</code></th>
      <th>Cổng <code>telemetry</code> gốc của BullMQ 5 (<code>"tm"</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Vị trí lưu trong Redis Hash <code>bull:&lt;q&gt;:&lt;id&gt;</code></td>
      <td>Trường <code>data</code> (JSON thường, đọc ở đâu cũng thấy)</td>
      <td>Trường <code>opts</code> dưới khoá nén <code>"tm"</code> (và <code>"omc"</code> cho <code>omitContext</code>)</td>
    </tr>
    <tr>
      <td>Tự khôi phục <code>AsyncLocalStorage</code> trong Worker</td>
      <td>Không — hàm vỏ worker của bạn gọi <code>als.run(...)</code> một chỗ</td>
      <td>Có — <code>Worker.processJob()</code> tự bọc trong <code>contextManager.with()</code></td>
    </tr>
    <tr>
      <td>Hỗ trợ OpenTelemetry / Jaeger / Tempo</td>
      <td>Chỉ khi bạn tự tiêm/rút chuỗi W3C <code>traceparent</code></td>
      <td>Hỗ trợ trực tiếp (cắm <code>bullmq-otel</code> hoặc adapter tự viết gọn nhẹ)</td>
    </tr>
    <tr>
      <td>Đi qua bảng Outbox DB &amp; replay thủ công DLQ</td>
      <td>Rất tự nhiên — cột DB và script ops giữ nguyên trường <code>meta</code></td>
      <td>Phải cẩn thận khôi phục thủ công ở các chặng ngoài BullMQ (như dòng SQL outbox)</td>
    </tr>
    <tr>
      <td>Khuyến nghị khi chạy thật</td>
      <td colspan="2"><strong>Dùng CẢ HAI kết hợp:</strong> luôn giữ <code>meta.correlationId</code> &amp; <code>meta.causationId</code> trong <code>job.data</code> để bảo đảm tra cứu log, xem trên Bull Board và sống sót qua Outbox/DLQ; cắm thêm <code>telemetry</code> khi muốn có biểu đồ span OpenTelemetry và tự động khôi phục <code>AsyncLocalStorage</code>.</td>
    </tr>
  </tbody>
</table>

<h4>Giải nghĩa nhanh Cách B trước khi đọc mã adapter</h4>
<p>Trước khi đọc đoạn mã adapter ~60 dòng ở Demo 1, hãy nắm gọn bốn thuật ngữ mà cổng <code>telemetry</code> của BullMQ 5 sử dụng:</p>
<div class="kv-grid">
  <div class="kv"><span class="k"><code>contextManager</code> (trình quản lý ngữ cảnh)</span><span class="v">Đối tượng cầu nối chỉ cho BullMQ cách đọc ngữ cảnh <code>AsyncLocalStorage</code> đang chạy (<code>active()</code>) và bọc hàm xử lý trong một ngữ cảnh mới (<code>with()</code>).</span></div>
  <div class="kv"><span class="k"><code>getMetadata()</code> / <code>fromMetadata()</code> (đóng gói / mở gói)</span><span class="v">Cặp hàm tuần tự hoá: <code>getMetadata()</code> nén ngữ cảnh trong bộ nhớ thành một chuỗi ngắn khi <code>queue.add()</code> ghi xuống Redis, còn <code>fromMetadata()</code> giải chuỗi đó trở lại ngữ cảnh lúc worker gắp job ra.</span></div>
  <div class="kv"><span class="k">Span <code>PRODUCER</code> / <code>CONSUMER</code> (nhịp đo đẩy / xử lý)</span><span class="v">Một <strong>span</strong> là bản ghi đo thời gian của một thao tác (lúc bắt đầu, kết thúc, thuộc tính và lỗi nếu có); BullMQ mở span <code>PRODUCER</code> khi đẩy job vào hàng đợi và span <code>CONSUMER</code> khi worker chạy job đó.</span></div>
  <div class="kv"><span class="k"><code>traceparent</code> (chuỗi cha–con chuẩn W3C)</span><span class="v">Chuỗi định dạng chuẩn <code>00-&lt;traceId&gt;-&lt;spanId&gt;-01</code> giúp các hệ thống như OpenTelemetry, Jaeger hay Grafana Tempo nối span <code>CONSUMER</code> của worker vào ngay dưới span <code>PRODUCER</code> của API thành một biểu đồ thác thời gian.</span></div>
</div>
<p>Hình dung luồng ba bước của Cách B — <strong>Producer đóng gói → Redis <code>"tm"</code> → Worker mở gói</strong>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1 · Producer (<code>queue.add</code>)</span><span class="lz-t">Mở span <code>PRODUCER</code> &amp; đóng gói</span><span class="lz-d">BullMQ mở một span <code>PRODUCER</code> rồi gọi <code>contextManager.getMetadata()</code> để gói <code>correlationId</code> + <code>traceparent</code> thành một chuỗi JSON ngắn.</span></div>
  <div class="lz-step"><span class="lz-k">2 · Redis Hash (<code>opts.tm</code>)</span><span class="lz-t">Cất nén vào trường <code>opts</code></span><span class="lz-d"><code>Job.optsAsJSON()</code> ghi chuỗi đó dưới khoá nén <code>"tm"</code> trong trường <code>opts</code> của job trên Redis (nếu đặt <code>omitContext: true</code> thì ghi <code>"omc": true</code> và bỏ qua <code>"tm"</code>).</span></div>
  <div class="lz-step"><span class="lz-k">3 · Worker (<code>processJob</code>)</span><span class="lz-t">Mở gói &amp; tạo span <code>CONSUMER</code></span><span class="lz-d">Khi nhận job, BullMQ gọi <code>contextManager.fromMetadata()</code> để giải <code>"tm"</code>, mở span <code>CONSUMER</code> nối với span cha rồi chạy hàm xử lý của bạn bên trong <code>contextManager.with()</code> để tự khôi phục <code>AsyncLocalStorage</code>.</span></div>
</div>

<h4>Chạy thử từng bước — Demo 1: HTTP → Redis <code>"tm"</code> → Retry → Job kế tiếp → <code>omitContext</code></h4>
<p>Để chạy lại toàn bộ demo trên máy bạn (macOS/Windows/Linux, Node 22+; nếu đổi sang tệp <code>.ts</code> thì Node tự xoá kiểu từ bản 22.18+ / 23.6+, bản 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>), bạn có thể nối Redis Docker từ <a href="/courses/background-jobs/learn?lessonSlug=job-0-2-cai-dat">Bài 0.2</a> (<code>127.0.0.1:6379</code>) hoặc chạy thẳng script có sẵn trong kho bài học. Demo 1 (<code>chay/job-9-2-trace/01-correlation-va-telemetry-bullmq.mjs</code>) bật một máy chủ HTTP cục bộ thật, tự cài một adapter <code>Telemetry</code> không cần gói ngoài dựa trên <code>AsyncLocalStorage</code> có sẵn của Node, soi trực tiếp Redis để thấy <code>"tm"</code> và <code>"omc"</code>, thử gửi header <code>X-Correlation-ID</code> độc hại để kiểm chứng bộ lọc, cố tình làm Lượt 1 lỗi SMTP 421, cho Lượt 2 thành công và đẻ tiếp job <code>schedule-reminder</code>, rồi lọc toàn bộ dòng thời gian chỉ bằng một <code>correlationId</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-2-trace/01-correlation-va-telemetry-bullmq.mjs (phần cốt lõi — bản đầy đủ nằm trong chay/job-9-2-trace/)</span>
import http from 'node:http';
import crypto from 'node:crypto';
import { AsyncLocalStorage } from 'node:async_hooks';
import { Queue, Worker, QueueEvents } from 'bullmq';
import Redis from 'ioredis';

const als = new AsyncLocalStorage();
const VALID_CORR_RE = /^[A-Za-z0-9._-]{8,64}$/;

function sanitizeCorrelationId(raw) {
  if (typeof raw === 'string' &amp;&amp; VALID_CORR_RE.test(raw.trim())) {
    return { correlationId: raw.trim(), replaced: false };
  }
  return { correlationId: &#96;corr-&#36;{crypto.randomBytes(6).toString('hex')}&#96;, replaced: Boolean(raw) };
}

<span class="tok-comment">// Adapter Telemetry gọn nhẹ đúng chuẩn giao diện Telemetry của BullMQ 5 (interfaces/telemetry.d.ts)</span>
function createAlsTelemetry() {
  const spans = [];
  const contextManager = {
    active() { return als.getStore() ?? {}; },
    with(context, fn) { return als.run(context, fn); },
    getMetadata(context) {
      if (!context || !context.correlationId) return '';
      return JSON.stringify({
        correlationId: context.correlationId,
        parentSpanId: context.spanId ?? null,
        traceparent: &#96;00-&#36;{context.traceId ?? '0'.repeat(32)}-&#36;{context.spanId ?? '0'.repeat(16)}-01&#96;,
      });
    },
    fromMetadata(activeContext, metadata) {
      try {
        const parsed = JSON.parse(metadata);
        return {
          ...activeContext,
          correlationId: parsed.correlationId,
          parentSpanId: parsed.parentSpanId,
          traceId: parsed.traceparent?.split('-')[1] ?? activeContext.traceId,
        };
      } catch { return activeContext; }
    },
  };
  const tracer = {
    startSpan(name, options, parentContext) {
      const base = parentContext ?? contextManager.active();
      const spanId = crypto.randomBytes(8).toString('hex');
      const traceId = base.traceId ?? crypto.randomBytes(16).toString('hex');
      const spanRec = { name, kind: options?.kind, traceId, spanId, parentSpanId: base.parentSpanId ?? base.spanId ?? null, correlationId: base.correlationId ?? null, attrs: {}, error: null, startMs: Date.now(), endMs: null };
      spans.push(spanRec);
      return {
        setSpanOnContext(ctx) { return { ...ctx, traceId, spanId, parentSpanId: spanRec.parentSpanId, correlationId: ctx.correlationId ?? spanRec.correlationId }; },
        setAttribute(k, v) { spanRec.attrs[k] = v; },
        setAttributes(obj) { Object.assign(spanRec.attrs, obj); },
        addEvent() {},
        recordException(err) { spanRec.error = err instanceof Error ? err.message : String(err); },
        end() { spanRec.endMs = Date.now(); },
      };
    },
  };
  return { telemetry: { tracer, contextManager }, spans };
}

<span class="tok-comment">// Queue + Worker dùng chung adapter telemetry; enqueueWithTrace() đồng thời gắn phong bì data.meta</span>
const queue = new Queue(queueName, { connection, telemetry });
const worker = new Worker(queueName, async (job) =&gt; {
  const meta = job.data.meta ?? {};
  const alsCtx = als.getStore() ?? {}; <span class="tok-comment">// Đã được BullMQ tự khôi phục từ trường opts.tm trong Redis!</span>
  const attempt = job.attemptsMade + 1;
  const executionId = &#96;exec-&#36;{crypto.randomBytes(4).toString('hex')}&#96;;
  return als.run(
    { ...alsCtx, service: 'worker-notify', correlationId: alsCtx.correlationId ?? meta.correlationId, causationId: job.id },
    async () =&gt; {
      <span class="tok-comment">// Lượt 1 báo lỗi tạm SMTP 421; Lượt 2 thành công và đẩy tiếp schedule-reminder với causationId = job.id</span>
    }
  );
}, { connection, telemetry, concurrency: 2 });</code></pre>
<p>Output chạy thật khi chạy <code>node chay/job-9-2-trace/01-correlation-va-telemetry-bullmq.mjs</code> (đo trên máy soạn: macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — đây là kết quả một lần chạy; trên máy bạn mốc giờ, mã ngẫu nhiên và số mili-giây sẽ khác):</p>
<div class="out">[REDIS INSPECT] key=bull:labflow-trace-1:1 field=opts -&gt; {"tm":"{&#92;"correlationId&#92;":&#92;"req-bk-2026-001&#92;",&#92;"parentSpanId&#92;":&#92;"ddea432a68591e24&#92;",&#92;"traceparent&#92;":&#92;"00-0440ec55eaf587981be4dd0612786424-ddea432a68591e24-01&#92;"}","backoff":{"delay":120,"type":"fixed"},"attempts":2}
[HTTP 1] status=202 x-correlation-id=req-bk-2026-001 jobId=1
[HTTP 2] status=202 sanitized-correlation-id=corr-0b09d1d2b4d9 jobId=2
[REDIS INSPECT omitContext] key=bull:labflow-trace-1:3 field=opts -&gt; {"omc":true,"attempts":0}

--- RECONSTRUCTED TIMELINE FOR correlationId="req-bk-2026-001" ---
{"ts":"2026-12-06T22:48:29.704Z","level":"info","service":"api","event":"http_request_received","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":null,"requestId":"http-b376bed2","method":"POST","path":"/api/bookings","bookingId":"BK-2026-001"}
{"ts":"2026-12-06T22:48:29.706Z","level":"info","service":"api","event":"job_enqueued","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":null,"queue":"labflow-trace-1","jobName":"send-confirm","jobId":"1"}
{"ts":"2026-12-06T22:48:29.707Z","level":"info","service":"worker-notify","event":"job_started","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":"c95751a9942abd9e","queue":"labflow-trace-1","jobName":"send-confirm","jobId":"1","attempt":1,"executionId":"exec-7ffa62a1","queueWaitMs":1,"alsRestoredFromTm":true}
{"ts":"2026-12-06T22:48:29.707Z","level":"warn","service":"worker-notify","event":"job_attempt_failed","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":"c95751a9942abd9e","queue":"labflow-trace-1","jobName":"send-confirm","jobId":"1","attempt":1,"executionId":"exec-7ffa62a1","errCode":"SMTP_421","retryable":true}
{"ts":"2026-12-06T22:48:29.844Z","level":"info","service":"worker-notify","event":"job_started","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":"486d836482903820","queue":"labflow-trace-1","jobName":"send-confirm","jobId":"1","attempt":2,"executionId":"exec-6d7da857","queueWaitMs":138,"alsRestoredFromTm":true}
{"ts":"2026-12-06T22:48:29.844Z","level":"info","service":"worker-notify","event":"job_enqueued","correlationId":"req-bk-2026-001","causationId":"1","spanId":"486d836482903820","queue":"labflow-trace-1","jobName":"schedule-reminder","jobId":"5"}
{"ts":"2026-12-06T22:48:29.844Z","level":"info","service":"worker-notify","event":"job_completed","correlationId":"req-bk-2026-001","causationId":"http-b376bed2","spanId":"486d836482903820","queue":"labflow-trace-1","jobName":"send-confirm","jobId":"1","attempt":2,"executionId":"exec-6d7da857"}
{"ts":"2026-12-06T22:48:29.927Z","level":"info","service":"worker-notify","event":"job_started","correlationId":"req-bk-2026-001","causationId":"1","spanId":"886cef912c4b00d6","queue":"labflow-trace-1","jobName":"schedule-reminder","jobId":"5","attempt":1,"executionId":"exec-02a04ac0","queueWaitMs":82,"alsRestoredFromTm":true}
{"ts":"2026-12-06T22:48:29.927Z","level":"info","service":"worker-notify","event":"job_completed","correlationId":"req-bk-2026-001","causationId":"1","spanId":"886cef912c4b00d6","queue":"labflow-trace-1","jobName":"schedule-reminder","jobId":"5","attempt":1,"executionId":"exec-02a04ac0"}

[OMIT CONTEXT CHECK] cronJobId=3 alsRestoredFromTm=false correlationId=cron-nightly-01
[TELEMETRY SPANS] total=19 producer=5 consumer=6 followupJobId=5</div>
<p>Hãy đọc kỹ bốn bằng chứng thật ngay trong đoạn output trên:</p>
<ol>
  <li><strong><code>[REDIS INSPECT]</code>:</strong> BullMQ đã thực sự ghi trường <code>"tm"</code> chứa <code>correlationId</code> và <code>traceparent</code> vào ngay mục <code>opts</code> của khoá Redis <code>bull:labflow-trace-1:1</code> mà ta không cần tự gọi lệnh Redis nào.</li>
  <li><strong><code>[HTTP 2]</code>:</strong> Request 2 cố tình gửi <code>bad id!!&lt;script&gt;alert(1)&lt;/script&gt;</code>; lớp cửa ngõ lập tức chặn và thay bằng mã sạch <code>corr-0b09d1d2b4d9</code>.</li>
  <li><strong>Khối <code>--- RECONSTRUCTED TIMELINE ---</code> (các dòng <code>job_started</code> <code>attempt: 1</code> / <code>attempt: 2</code> và <code>schedule-reminder</code>):</strong> Job <code>1</code> thất bại ở Lượt 1 (<code>executionId: "exec-7ffa62a1"</code>, mức <code>warn</code>), thử lại sau ~137 ms ở Lượt 2 (<code>executionId: "exec-6d7da857"</code>, <code>spanId</code> mới, cùng <code>correlationId</code>, <code>alsRestoredFromTm: true</code>), rồi đẻ tiếp Job <code>5</code> (<code>schedule-reminder</code>) với <code>causationId</code> chuyển mạch gọn gàng từ <code>"http-b376bed2"</code> sang <code>"1"</code>!</li>
  <li><strong><code>[REDIS INSPECT omitContext]</code> &amp; <code>[OMIT CONTEXT CHECK]</code>:</strong> Truyền <code>telemetry: { omitContext: true }</code> đã ghi <code>{"omc":true,"attempts":0}</code> xuống Redis nên job cron chạy đêm (<code>cronJobId=3</code>) có <code>alsRestoredFromTm=false</code>, hoàn toàn không làm bẩn trace của lượt đặt phòng <code>req-bk-2026-001</code>.</li>
</ol>
<p>Dòng tổng kết cuối <code>[TELEMETRY SPANS] total=19 producer=5 consumer=6 followupJobId=5</code> đếm toàn bộ span mà BullMQ tự phát qua adapter của ta trong lần chạy đó: <code>5</code> span <code>PRODUCER</code> (<code>add</code> cho 5 job được đẩy vào hàng đợi), <code>6</code> span <code>CONSUMER</code> (<code>process</code> — 5 job cộng thêm 1 lượt retry của Job 1), và <code>8</code> span nội bộ vòng đời của BullMQ (như <code>getNextJob</code> và các mốc kiểm tra stalled/đóng kết nối).</p>

<h3>3. Thiết kế log có cấu trúc NDJSON cho Worker và phân biệt với <code>job.log()</code> trong Redis</h3>
<p>Khi đặt <code>concurrency: 10</code>, một tiến trình worker đang xử lý song song mười job cùng lúc. Nếu bạn dùng <code>console.log('Dang gui email cho', job.data.bookingId)</code> rồi <code>console.log('Loi SMTP:', err.message)</code>, các dòng chữ từ mười đơn đặt phòng khác nhau sẽ trộn lẫn lộn trên màn hình <code>stdout</code>. Bạn không biết dòng lỗi nào thuộc đơn nào, job đã chờ trong Redis bao lâu, đang ở lượt thử thứ mấy, và càng không thể tách lỗi tạm thời khỏi lỗi chết hẳn.</p>
<p>Cách làm chuẩn khi đi làm là xuất log <strong>NDJSON (Newline-Delimited JSON — mỗi dòng là một đối tượng JSON hoàn chỉnh)</strong> bằng một <em>child logger (bộ ghi log con)</em> gắn riêng cho từng lượt chạy (giống <code>rootLogger.child({ correlationId, queue, jobId, attempt, executionId })</code> của thư viện <code>pino</code>), kết hợp ba quy tắc mức log rõ ràng:</p>
<ul>
  <li><strong><code>info</code>:</strong> chỉ ghi các mốc vòng đời chính — <code>job_started</code> (kèm <code>queueWaitMs</code> — thời gian chờ trong hàng đợi) và <code>job_completed</code> (kèm <code>durationMs</code> — thời gian xử lý). Tuyệt đối không ghi <code>info</code> bên trong vòng lặp 1.000 phần tử.</li>
  <li><strong><code>warn</code>:</strong> lỗi tạm thời mà BullMQ <em>sẽ tự thử lại</em> (<code>!isUnrecoverable &amp;&amp; attempt &lt; maxAttempts</code>). Lưu ý một chi tiết thật của BullMQ 5 mà ta đã kiểm chứng trực tiếp ở Demo 2: khi bạn không truyền <code>attempts</code> lúc gọi <code>queue.add()</code>, BullMQ lưu <code>job.opts.attempts = 0</code> (nghĩa là chạy đúng 1 lần), nên hãy tính <code>maxAttempts = Math.max(1, job.opts.attempts || 1)</code> thay vì viết <code>job.opts.attempts ?? 1</code>!</li>
  <li><strong><code>error</code>:</strong> CHỈ ghi khi job chết hẳn (terminal failure) — tức là gặp <code>UnrecoverableError</code> hoặc vừa hết sạch số lần <code>attempts</code>. Nhờ tách rõ như vậy, luật cảnh báo theo <code>level="error"</code> chỉ đánh thức người trực khi có job thật sự hỏng, không báo động giả lúc mạng SMTP nghẽn nhẹ hai giây rồi tự khỏi.</li>
</ul>

<p>Tiếp theo là một điểm đặc thù của BullMQ mà gần như lập trình viên Node.js mới nào cũng từng nhầm: phân biệt <strong>log cấu trúc ra <code>stdout</code></strong> với <strong>hàm <code>job.log()</code> của BullMQ</strong>. Khi bạn gọi <code>await job.log('buoc 1 xong')</code>, BullMQ chạy script Lua <code>addLog-2.lua</code> ngay trong Redis: <code>RPUSH bull:&lt;queue&gt;:&lt;jobId&gt;:logs &lt;row&gt;</code>, và <em>CHỈ KHI</em> bạn có đặt tuỳ chọn <code>keepLogs</code> nó mới chạy thêm <code>LTRIM ... -keepLogs -1</code> để cắt bớt dòng cũ! Nói cách khác, <code>job.log()</code> ăn thẳng vào <strong>RAM của Redis</strong> — rất tiện để gắn 5–20 dòng mốc ngắn xem nhanh trên Bull Board, nhưng là thảm hoạ nếu dùng thay hệ thống log chính.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · stdout NDJSON (Pino)</span><span class="lz-v"><strong>Kênh log chính.</strong> Mỗi sự kiện một dòng JSON, tự che bí mật, gắn sẵn <code>correlationId</code>, <code>jobId</code>, <code>attempt</code>, <code>executionId</code>, <code>queueWaitMs</code>, <code>durationMs</code>. Docker gom đẩy sang Loki/ELK/Datadog để lọc cực nhanh. Không tốn một byte RAM Redis nào.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · <code>job.log()</code> + <code>keepLogs</code></span><span class="lz-v"><strong>Dấu mốc ngắn trên Bull Board (nằm trong RAM Redis).</strong> Lưu bằng Redis List <code>bull:&lt;queue&gt;:&lt;jobId&gt;:logs</code> qua <code>addLog-2.lua</code>. Luôn khoá trần bằng <code>keepLogs: 20</code> (và <code>removeOnComplete</code>) để không làm phình RAM Redis dưới chính sách <code>noeviction</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Span <code>opts.telemetry</code></span><span class="lz-v"><strong>Biểu đồ thác thời gian phân tán.</strong> Truyền W3C <code>traceparent</code> qua <code>opts.tm</code> sang OpenTelemetry / Jaeger / Grafana Tempo để nhìn tận mắt độ trễ xếp hàng và lời gọi HTTP ra ngoài.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quên <code>keepLogs</code> làm phình RAM Redis, còn log nguyên khối <code>job.data</code> làm lộ bí mật ở cả hai nơi cùng lúc.</strong> Thứ nhất, gọi <code>await job.log(...)</code> trong vòng lặp hoặc job thử lại nhiều lần mà không đặt <code>keepLogs</code> sẽ đẩy dòng mới mãi mãi vào khoá <code>bull:&lt;queue&gt;:&lt;jobId&gt;:logs</code>; đi cùng <code>maxmemory-policy noeviction</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>), log thừa có thể đẩy Redis chạm trần <code>OOM</code> không ghi thêm job được nữa. Thứ hai, in nguyên cả <code>job.data</code> ra log (<code>logger.info({ data: job.data })</code>) sẽ để lộ email sinh viên, số điện thoại, JWT hoặc mật khẩu SMTP lên cả hệ gom log lẫn Bull Board (xem thêm <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Đọc log A–Z 16.3 — Không bao giờ ghi bí mật hay dữ liệu cá nhân</a>). Cách tránh: khoá <code>keepLogs</code> ngay trong <code>defaultJobOptions</code>, chỉ cất ID trong <code>job.data</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>), và cài lớp tự động che (redaction) ngay trong logger dùng chung.</p></div>

<h4>Chạy thử từng bước — Demo 2: Log NDJSON chạy song song, tự che PII/bí mật và kiểm chứng <code>keepLogs</code> trong Redis</h4>
<p>Chạy <code>WORKER_ID=worker-labflow-1 node chay/job-9-2-trace/02-structured-log-va-job-log-redis.mjs</code> (nếu bỏ trống <code>WORKER_ID</code>, script mặc định lấy <code>os.hostname()</code> — tên máy hoặc mã container Docker). Script đẩy 4 job thuộc 2 lượt đặt phòng chạy đồng thời (<code>concurrency: 4</code>), gắn đủ cả 5 mã định danh của Mục 1 bao gồm <code>workerId</code> vào child logger của từng job, chạy qua 1 ca retry tạm thời và 1 ca <code>UnrecoverableError</code>, tự động che email và thay <code>smtpPass</code> thành <code>"[REDACTED]"</code>, sau đó gọi thẳng lệnh Redis <code>LLEN</code> và <code>queue.getJobLogs()</code> để đối chiếu job có <code>keepLogs: 3</code> với job không đặt trần:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-2-trace/02-structured-log-va-job-log-redis.mjs (trích đoạn — bản đầy đủ trong chay/job-9-2-trace/)</span>
import os from 'node:os';

const SENSITIVE_KEYS = new Set(['password', 'smtppass', 'apikey', 'token', 'authorization', 'secret']);
const workerId = process.env.WORKER_ID || os.hostname();

function maskEmail(val) {
  if (typeof val !== 'string' || !val.includes('@')) return val;
  const [local, domain] = val.split('@');
  return &#96;&#36;{local.slice(0, 1)}***@&#36;{domain}&#96;;
}

function redactObject(obj) {
  if (!obj || typeof obj !== 'object') return obj;
  const out = {};
  for (const [k, v] of Object.entries(obj)) {
    if (v === undefined) continue;
    if (SENSITIVE_KEYS.has(k.toLowerCase())) out[k] = '[REDACTED]';
    else if (k.toLowerCase().includes('email') &amp;&amp; typeof v === 'string') out[k] = maskEmail(v);
    else if (v &amp;&amp; typeof v === 'object' &amp;&amp; !Array.isArray(v)) out[k] = redactObject(v);
    else out[k] = v;
  }
  return out;
}

<span class="tok-comment">// Trong Worker: child logger gắn đủ cả 5 mã định danh + chuẩn hoá maxAttempts + tách mức log</span>
const attempt = job.attemptsMade + 1;
const maxAttempts = Math.max(1, job.opts.attempts || 1); <span class="tok-comment">// BullMQ lưu attempts: 0 nếu bạn bỏ trống!</span>
const log = rootLogger.child({
  workerId,
  correlationId: job.data.meta.correlationId,
  causationId: job.data.meta.causationId,
  queue: queueName, jobName: job.name, jobId: job.id,
  attempt, maxAttempts, executionId,
});
<span class="tok-comment">// Lỗi tạm còn retry -&gt; log.warn(...); UnrecoverableError hoặc hết lượt -&gt; log.error(...)</span></code></pre>
<p>Output chạy thật khi chạy <code>WORKER_ID=worker-labflow-1 node chay/job-9-2-trace/02-structured-log-va-job-log-redis.mjs</code> trên máy soạn (một lần chạy thật):</p>
<div class="out">--- 1) INTERLEAVED RAW NDJSON STREAM (first 6 lines, concurrency=4) ---
{"ts":"2026-12-06T22:58:49.157Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-A101-mail","attempt":1,"maxAttempts":2,"executionId":"exec-384eca","event":"job_started","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","smtpPass":"[REDACTED]","queueWaitMs":1}
{"ts":"2026-12-06T22:58:49.160Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"audit-snapshot","jobId":"BK-A101-audit","attempt":1,"maxAttempts":1,"executionId":"exec-c4ffe1","event":"job_started","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","queueWaitMs":3}
{"ts":"2026-12-06T22:58:49.160Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-B202","causationId":"http-req-22","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-B202-mail","attempt":1,"maxAttempts":3,"executionId":"exec-5dd558","event":"job_started","bookingId":"BK-B202","studentEmail":"b***@localhost","queueWaitMs":3}
{"ts":"2026-12-06T22:58:49.160Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-B202","causationId":"http-req-22","queue":"labflow-logs-2","jobName":"audit-snapshot","jobId":"BK-B202-audit","attempt":1,"maxAttempts":1,"executionId":"exec-930b62","event":"job_started","bookingId":"BK-B202","studentEmail":"l***@fpt.edu.vn","queueWaitMs":0}
{"ts":"2026-12-06T22:58:49.172Z","level":"error","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-B202","causationId":"http-req-22","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-B202-mail","attempt":1,"maxAttempts":3,"executionId":"exec-5dd558","event":"job_failed_terminal","bookingId":"BK-B202","durationMs":12,"willRetry":false,"err":{"name":"UnrecoverableError","message":"Invalid recipient domain: missing TLD"}}
{"ts":"2026-12-06T22:58:49.173Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-B202","causationId":"http-req-22","queue":"labflow-logs-2","jobName":"audit-snapshot","jobId":"BK-B202-audit","attempt":1,"maxAttempts":1,"executionId":"exec-930b62","event":"job_completed","bookingId":"BK-B202","studentEmail":"l***@fpt.edu.vn","durationMs":13}
... (total NDJSON lines emitted: 10)

--- 2) FILTERED BY correlationId="corr-lab-A101" ---
{"ts":"2026-12-06T22:58:49.157Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-A101-mail","attempt":1,"maxAttempts":2,"executionId":"exec-384eca","event":"job_started","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","smtpPass":"[REDACTED]","queueWaitMs":1}
{"ts":"2026-12-06T22:58:49.160Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"audit-snapshot","jobId":"BK-A101-audit","attempt":1,"maxAttempts":1,"executionId":"exec-c4ffe1","event":"job_started","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","queueWaitMs":3}
{"ts":"2026-12-06T22:58:49.176Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"audit-snapshot","jobId":"BK-A101-audit","attempt":1,"maxAttempts":1,"executionId":"exec-c4ffe1","event":"job_completed","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","durationMs":16}
{"ts":"2026-12-06T22:58:49.187Z","level":"warn","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-A101-mail","attempt":1,"maxAttempts":2,"executionId":"exec-384eca","event":"job_attempt_failed_will_retry","bookingId":"BK-A101","durationMs":30,"willRetry":true,"err":{"name":"Error","message":"SMTP 421 rate limit exceeded"}}
{"ts":"2026-12-06T22:58:49.289Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-A101-mail","attempt":2,"maxAttempts":2,"executionId":"exec-58f40e","event":"job_started","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","smtpPass":"[REDACTED]","queueWaitMs":133}
{"ts":"2026-12-06T22:58:49.320Z","level":"info","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-A101","causationId":"http-req-11","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-A101-mail","attempt":2,"maxAttempts":2,"executionId":"exec-58f40e","event":"job_completed","bookingId":"BK-A101","studentEmail":"c***@fpt.edu.vn","durationMs":31}

--- 3) FILTERED BY level="error" (terminal failures only) ---
{"ts":"2026-12-06T22:58:49.172Z","level":"error","service":"labflow-worker","env":"dev","workerId":"worker-labflow-1","correlationId":"corr-lab-B202","causationId":"http-req-22","queue":"labflow-logs-2","jobName":"send-email","jobId":"BK-B202-mail","attempt":1,"maxAttempts":3,"executionId":"exec-5dd558","event":"job_failed_terminal","bookingId":"BK-B202","durationMs":12,"willRetry":false,"err":{"name":"UnrecoverableError","message":"Invalid recipient domain: missing TLD"}}

--- 4) REDIS job.log() COMPARISON (keepLogs: 3 vs unlimited) ---
jobId=BK-A101-mail (keepLogs: 3, wrote 6x2=12 rows across 2 attempts) -&gt; Redis LLEN=3, count=3, kept=["[corr-lab-A101] step-4: processing BK-A101","[corr-lab-A101] step-5: processing BK-A101","[corr-lab-A101] step-6: processing BK-A101"]
jobId=BK-A101-audit (NO keepLogs, wrote 6 rows) -&gt; Redis LLEN=6, count=6
poisonJobId=BK-B202-mail finalState=failed</div>
<p>Quan sát thấy mọi dòng NDJSON lúc này đều mang trọn đủ 5 mã định danh từ Mục 1 (<code>correlationId</code>, <code>causationId</code>, <code>queue</code> + <code>jobId</code>, <code>executionId</code> + <code>attempt</code> và <code>workerId</code>). Nhìn vào Mục 4 của output: <code>BK-A101-mail</code> ghi tổng cộng 12 dòng qua 2 lần thử nhưng độ dài danh sách Redis <code>LLEN</code> luôn bị chặn cứng ở đúng <code>3</code> (giữ 3 dòng mới nhất nhờ <code>LTRIM -3 -1</code>). Ngược lại <code>BK-A101-audit</code> quên đặt <code>keepLogs</code> nên giữ nguyên cả <code>6</code> dòng trong RAM Redis. Còn ở Mục 3, khi lọc <code>level="error"</code>, hệ thống chỉ hiện duy nhất ca chết thật (<code>BK-B202-mail</code>) trong khi ca lỗi tạm rồi tự phục hồi (<code>BK-A101-mail</code>) nằm gọn ở mức <code>warn</code>.</p>

<h4>Ghi log ở các sự kiện vòng đời ngoài hàm xử lý: <code>worker.on('failed')</code>, <code>worker.on('stalled')</code> và <code>QueueEvents</code></h4>
<p>Bên trong hàm xử lý job (processor), bạn có sẵn cả <code>job</code> lẫn <code>AsyncLocalStorage</code> nên tạo child logger rất dễ. Nhưng ở các sự kiện vòng đời nằm <strong>ngoài hàm xử lý</strong> — như <code>worker.on('failed')</code>, <code>worker.on('stalled')</code> hay <code>QueueEvents</code> — ngữ cảnh <code>AsyncLocalStorage</code> hoàn toàn <strong>trống</strong>. Nguy hiểm hơn, <code>worker.on('stalled', (jobId, prev) =&gt; ...)</code> và các sự kiện trên <code>QueueEvents</code> (<code>'stalled'</code>, <code>'failed'</code>) chỉ truyền mỗi chuỗi <code>jobId</code> (không có đối tượng <code>job</code> và không có <code>correlationId</code>), còn <code>worker.on('failed', (job, err) =&gt; ...)</code> thậm chí có thể nhận <code>job === undefined</code> nếu job treo quá giới hạn và bị xoá bởi <code>removeOnFail</code>. Nếu bạn chỉ ghi mỗi <code>{ jobId }</code>, log <code>stalled</code> sẽ trở thành <strong>"dòng mồ côi"</strong> biến mất khi lọc theo <code>correlationId</code> — đúng ngay tình huống job treo cần chẩn đoán ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a>. Cách xử lý: gọi <code>await queue.getJob(jobId)</code> (bọc trong <code>try/catch</code>) để đọc lại <code>job.data.meta.correlationId</code> trước khi ghi log (đoạn minh hoạ đúng chữ ký listener của BullMQ 5.81.6):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Minh hoạ listener vòng đời (không chạy riêng — khớp chữ ký WorkerListener &amp; QueueEventsListener BullMQ 5.81.6)</span>
async function resolveMetaByJobId(queue, jobId) {
  try {
    const job = await queue.getJob(jobId);
    return job?.data?.meta ?? {};
  } catch { return {}; }
}

worker.on('stalled', async (jobId, prev) =&gt; {
  <span class="tok-comment">// Sự kiện stalled chỉ có (jobId, prev) — KHÔNG có AsyncLocalStorage! Đọc lại meta từ Redis để tránh dòng mồ côi</span>
  const meta = await resolveMetaByJobId(queue, jobId);
  rootLogger.warn('job_stalled', {
    workerId, queue: queueName, jobId, prev,
    correlationId: meta.correlationId ?? 'unknown',
    causationId: meta.causationId ?? 'unknown',
  });
});

worker.on('failed', (job, err, prev) =&gt; {
  <span class="tok-comment">// job có thể là undefined nếu job stalled vượt maxStalledCount và đã bị removeOnFail xoá</span>
  const meta = job?.data?.meta ?? {};
  rootLogger.error('worker_event_failed', {
    workerId, queue: queueName, jobId: job?.id ?? 'purged', prev,
    correlationId: meta.correlationId ?? 'unknown',
    err: { name: err.name, message: err.message },
  });
});

queueEvents.on('stalled', async ({ jobId }) =&gt; {
  <span class="tok-comment">// QueueEvents lắng nghe Redis Stream riêng (thường chạy ở dịch vụ giám sát) — cũng dùng queue.getJob() để nối mã</span>
  const meta = await resolveMetaByJobId(queue, jobId);
  rootLogger.warn('queue_event_stalled', { queue: queueName, jobId, correlationId: meta.correlationId ?? 'unknown' });
});</code></pre>

<h3>4. Các đường truyền "khó" trong BullMQ: Transactional Outbox, cây <code>FlowProducer</code> và replay thủ công</h3>
<p>Đường thẳng <code>API → Queue.add → Worker</code> chỉ là bài khởi động. Trên hệ thống thật, có ba kiến trúc khiến dấu vết bị đứt đôi âm thầm nếu bạn không thiết kế ngay từ đầu:</p>
<ol>
  <li><strong>Transactional Outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>):</strong> API ghi đơn đặt phòng và một dòng vào bảng <code>outbox_events</code> trong cùng giao dịch CSDL rồi trả HTTP và kết thúc luôn. Vài giây sau, một tiến trình Relay (bộ chuyển tiếp) hoàn toàn tách biệt mới quét bảng đó và đẩy job sang BullMQ. Hai tiến trình không hề dùng chung bộ nhớ, nên bạn <strong>bắt buộc phải thêm cột <code>correlation_id</code> và <code>causation_id</code></strong> (hoặc cất trong <code>payload_json</code>) ngay tại bảng <code>outbox_events</code>.</li>
  <li><strong>Cây cha–con <code>FlowProducer</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>):</strong> Một lượt đặt phòng có thể rẽ thành hai job con chạy song song (<code>send-confirm-email</code> + <code>resize-evidence-photo</code>) và một job cha (<code>finalize-booking</code>) chờ cả hai con xong. Cả cha lẫn con đều phải mang cùng <code>correlationId</code> để chỉ một lần tra cứu bạn thấy ngay job cha đang bị kẹt chờ job con nào.</li>
  <li><strong>Chạy lại thủ công từ hàng đợi lỗi / DLQ Replay (<a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Bài 2.2</a>):</strong> Hai tiếng sau khi lỗi thiếu template email làm chết job <code>BK-909</code>, kỹ sư sửa mã xong và bấm chạy lại job theo phiếu sự cố <code>INC-402</code>. Nếu bạn ghi đè <code>correlationId</code> mới thì mất liên kết với request gốc của khách; còn nếu dùng nguyên <code>correlationId</code> cũ không gắn dấu thì không phân biệt được lượt chạy lỗi ban đầu với lượt chạy lại sau sửa. Cách chuẩn: đặt <code>correlationId: 'replay-INC-402'</code>, giữ kèm <code>originalCorrelationId: 'corr-orig-909'</code> và gắn <code>causationId: 'dlq-job:&lt;failedJobId&gt;'</code>.</li>
</ol>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cửa ngõ HTTP → AsyncLocalStorage</div><div class="lz-nsub">Kiểm tra <code>X-Correlation-ID</code> bằng regex chặt hoặc tự cấp mã mới; trả ngược lại trong response header để frontend/CSKH đính kèm khi báo lỗi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Giao dịch API → Bảng Outbox</div><div class="lz-nsub">Lưu cứng <code>correlation_id</code> và <code>causation_id</code> vào bảng <code>outbox_events</code> trong cùng transaction để dấu vết sống sót sau khi request HTTP kết thúc.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Relay → BullMQ Queue / FlowProducer</div><div class="lz-nsub">Chép <code>correlation_id</code> vào <code>data.meta</code> (và <code>opts.telemetry</code>) của cả job cha lẫn mọi job con; đặt <code>causationId = "outbox:&lt;id&gt;"</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Worker thử lại &amp; sinh job kế tiếp</div><div class="lz-nsub">Giữ nguyên <code>correlationId</code>, cấp <code>executionId</code> mới mỗi lần thử, log retry mức <code>warn</code> / chết hẳn mức <code>error</code>, và đẩy <code>causationId = job.id</code> cho job kế tiếp.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Replay thủ công DLQ &amp; gọi API ngoài</div><div class="lz-nsub">Gửi kèm <code>X-Correlation-ID</code> khi gọi API bên thứ ba; khi kỹ sư replay job chết, giữ cả <code>originalCorrelationId</code> lẫn <code>replayTicket</code> và <code>causationId = "dlq-job:&lt;id&gt;"</code>.</div></div></div>
</div>

<h4>Chạy thử từng bước — Demo 3: Lần dấu xuyên qua SQLite Outbox → Relay → <code>FlowProducer</code> &amp; Replay thủ công</h4>
<p>Demo 3 (<code>chay/job-9-2-trace/03-trace-qua-flow-va-outbox.mjs</code>) dùng <code>node:sqlite</code> (<code>DatabaseSync</code>, có sẵn không cần cờ từ Node 22.13 / 23.4) để mô phỏng bảng outbox Postgres, mô phỏng Relay bằng một bước độc lập đọc <code>correlation_id</code> chỉ từ bảng SQLite (không dùng biến trong bộ nhớ của bước API — ở production bước này chạy ở tiến trình riêng) rồi đẩy sang cây <code>FlowProducer</code> thật gồm hai hàng đợi (<code>labflow-flow-child</code> và <code>labflow-flow-parent</code>), và chạy Phần B mô phỏng kỹ sư replay job lỗi:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-2-trace/03-trace-qua-flow-va-outbox.mjs (luồng chính — bản đầy đủ trong chay/job-9-2-trace/)</span>
<span class="tok-comment">// Phần A: API ghi nguyên tử đơn đặt phòng + dòng outbox mang correlation_id, rồi request HTTP kết thúc</span>
db.exec('BEGIN IMMEDIATE');
db.prepare('INSERT INTO bookings (id, room_code, status) VALUES (?, ?, ?)').run('BK-771', 'LAB-NET-03', 'CONFIRMED');
db.prepare(
  'INSERT INTO outbox_events (aggregate_id, event_type, correlation_id, causation_id, payload_json) VALUES (?, ?, ?, ?, ?)'
).run('BK-771', 'BOOKING_CONFIRMED', apiCorrelationId, apiRequestId, JSON.stringify({ bookingId: 'BK-771', room: 'LAB-NET-03' }));
db.exec('COMMIT');

<span class="tok-comment">// Mô phỏng Relay bằng một bước độc lập, đọc correlation_id chỉ từ DB (không dùng biến trong bộ nhớ)</span>
await flowProducer.add({
  name: 'finalize-booking',
  queueName: parentQueueName,
  data: { payload, meta: { correlationId: row.correlation_id, causationId: &#96;outbox:&#36;{row.id}&#96; } },
  children: [
    { name: 'send-confirm-email', queueName: childQueueName, data: { payload, meta: { correlationId: row.correlation_id, causationId: &#96;outbox:&#36;{row.id}&#96; } } },
    { name: 'resize-evidence-photo', queueName: childQueueName, data: { payload, meta: { correlationId: row.correlation_id, causationId: &#96;outbox:&#36;{row.id}&#96; } } },
  ],
});

<span class="tok-comment">// Phần B: Kỹ sư replay job lỗi BK-909, giữ cả originalCorrelationId lẫn mã phiếu sự cố replayTicket</span>
await replayQueue.add('send-confirm', {
  payload: { ...origJob.data.payload, forceFail: false },
  meta: {
    correlationId: 'replay-INC-402',
    originalCorrelationId: origJob.data.meta.correlationId,
    causationId: &#96;dlq-job:&#36;{origJob.id}&#96;,
    replayTicket: 'INC-402',
  },
});</code></pre>
<p>Output chạy thật khi chạy <code>node chay/job-9-2-trace/03-trace-qua-flow-va-outbox.mjs</code> trên máy soạn (một lần chạy thật):</p>
<div class="out">--- PART A: END-TO-END TRACE FOR correlationId="corr-bk-771" (API -&gt; Outbox -&gt; Relay -&gt; FlowProducer) ---
{"ts":"2026-12-06T22:48:00.758Z","stage":"api_tx_commit","correlationId":"corr-bk-771","causationId":"http-post-771","bookingId":"BK-771"}
{"ts":"2026-12-06T22:48:00.759Z","stage":"relay_enqueue_flow","correlationId":"corr-bk-771","causationId":"outbox:1","outboxId":1,"originalCausation":"http-post-771"}
{"ts":"2026-12-06T22:48:00.784Z","stage":"flow_child_done","correlationId":"corr-bk-771","causationId":"outbox:1","queue":"labflow-flow-child","jobName":"send-confirm-email","jobId":"ae6b1fa4-ee52-4943-8fce-1bc04b0192ae","queueWaitMs":2,"bookingId":"BK-771"}
{"ts":"2026-12-06T22:48:00.784Z","stage":"flow_child_done","correlationId":"corr-bk-771","causationId":"outbox:1","queue":"labflow-flow-child","jobName":"resize-evidence-photo","jobId":"d9491bfd-711a-4bd9-a608-6dd2a983c4d6","queueWaitMs":2,"bookingId":"BK-771"}
{"ts":"2026-12-06T22:48:00.786Z","stage":"flow_parent_done","correlationId":"corr-bk-771","causationId":"outbox:1","queue":"labflow-flow-parent","jobName":"finalize-booking","jobId":"afad1dcd-7a02-4c7c-92c3-89b291a704b6","bookingId":"BK-771","childrenCompleted":2}

--- PART B: ORIGINAL FAILURE + OPERATOR REPLAY (querying original OR replay correlationId) ---
{"ts":"2026-12-06T22:48:00.795Z","stage":"dlq_original_failed","correlationId":"corr-orig-909","causationId":"http-post-909","jobId":"1","bookingId":"BK-909","reason":"TEMPLATE_MISSING"}
{"ts":"2026-12-06T22:48:00.825Z","stage":"dlq_replay_succeeded","correlationId":"replay-INC-402","causationId":"dlq-job:1","jobId":"2","originalCorrelationId":"corr-orig-909","replayTicket":"INC-402","bookingId":"BK-909"}</div>

<p>Trong dự án Express + TypeScript thực tế dùng <code>pino</code> và OpenTelemetry (ví dụ cắm gói <code>bullmq-otel</code> hoặc adapter <code>Telemetry</code> riêng), cách nối hoàn toàn giống Demo 1–2 (đoạn này chỉ minh hoạ không chạy trong bài — cần cài <code>express</code>, <code>pino</code> và <code>@opentelemetry/api</code>; hành vi truyền ngữ cảnh và che bí mật tương đương đã chạy thật ở Demo 1 và Demo 2 phía trên):</p>
<pre><code class="language-typescript"><span class="tok-comment">// Minh hoạ đấu nối production (không chạy tại đây — cần express + pino + bullmq-otel)</span>
import pino from 'pino';
import { AsyncLocalStorage } from 'node:async_hooks';
import { Queue, Worker } from 'bullmq';

export const traceStore = new AsyncLocalStorage&lt;{ correlationId: string; causationId: string }&gt;();

export const logger = pino({
  level: process.env.LOG_LEVEL ?? 'info',
  base: { service: process.env.SERVICE_NAME ?? 'labflow-worker', env: process.env.NODE_ENV },
  redact: {
    paths: ['req.headers.authorization', '*.password', '*.smtpPass', '*.token', '*.apiKey'],
    censor: '[REDACTED]',
  },
  <span class="tok-comment">// Pino mixin tự động chèn correlationId từ AsyncLocalStorage vào MỌI dòng log</span>
  mixin() {
    const ctx = traceStore.getStore();
    return ctx ? { correlationId: ctx.correlationId, causationId: ctx.causationId } : {};
  },
});</code></pre>

<h3>5. Tình huống "Nếu… thì sao?", góc nhìn kẻ xấu và bài học từ sự cố thật</h3>
<p>Trước khi đưa hệ thống lần dấu lên production, hãy tự hỏi ba tình huống <strong>"Nếu… thì sao?"</strong> rất hay gặp khi đi làm:</p>
<ul>
  <li><strong>Nếu một job cron nửa đêm rải ra 10.000 job con và cả 10.000 job đều kế thừa chung một <code>traceId</code> / <code>correlationId</code> thì sao?</strong> Hệ thống trace phân tán (Jaeger/Tempo) sẽ cố vẽ một cây trace khổng lồ gồm 10.000 span rồi bị timeout hoặc rớt span, còn truy vấn LogQL theo mã đó trả về hàng chục nghìn dòng không đọc nổi. Cách xử lý: bật <code>{ telemetry: { omitContext: true } }</code> (đã kiểm chứng ở Demo 1 ghi ra <code>"omc": true</code>) khi rải lô lớn, cấp <code>correlationId</code> mới cho từng job con, và gắn thêm một trường <code>batchId</code> gọn nhẹ để gom nhóm khi cần.</li>
  <li><strong>Nếu worker dùng sandboxed processor (chạy hàm xử lý ở tệp riêng trong tiến trình con, <a href="/courses/background-jobs/learn?lessonSlug=job-1-2-worker">Bài 1.2</a>) thì sao?</strong> <code>AsyncLocalStorage</code> của Node tự truyền qua <code>async/await</code>, Promise và timer <em>bên trong cùng một tiến trình Node</em>, nhưng KHÔNG nhảy qua ranh giới tiến trình hệ điều hành sang sandboxed worker. Vì thế bên trong tệp sandboxed processor bạn bắt buộc phải đọc <code>job.data.meta</code> (hoặc <code>job.opts.telemetry?.metadata</code>) ở ngay đầu hàm rồi gọi <code>als.run(...)</code> tường minh.</li>
  <li><strong>Nếu app di động hoặc webhook đối tác KHÔNG gửi <code>X-Correlation-ID</code>, hoặc gửi chuỗi rác thì sao?</strong> Đừng bao giờ tin mù quáng header từ bên ngoài, cũng đừng để <code>correlationId</code> bị <code>undefined</code>. Hãy kiểm bằng danh sách cho phép (allowlist regex như <code>/^[A-Za-z0-9._-]{8,64}$/</code> ở Demo 1); thiếu hoặc sai định dạng thì tự sinh mã mới tại cửa ngõ API và trả ngược lại qua response header.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc nhìn kẻ xấu: Giả mạo log (Log Forging / CRLF Injection), rò rỉ dữ liệu cá nhân và tấn công làm đầy đĩa bằng log.</strong> Nếu API nhận bừa <code>X-Correlation-ID</code> rồi in log dạng văn bản thuần, kẻ xấu có thể chèn ký tự xuống dòng (<code>&#92;r&#92;n</code>) để ngụy tạo một dòng log giả mạo (ví dụ chèn giả <code>event=payment_verified</code>) hoặc đánh sập bộ đọc log. Tệ hơn, nếu kẻ xấu cố tình kích hoạt liên tục một job lỗi mà phần <code>catch</code> lại log nguyên cả request body hoặc stack trace dài ở mỗi lượt retry, đĩa VPS sẽ nhanh chóng đầy cứng và kéo chết cả PostgreSQL dùng chung ổ đĩa. Cách phòng nhiều lớp: (1) lọc chặt <code>X-Correlation-ID</code> về độ dài và tập ký tự cho phép, (2) ghi NDJSON bằng <code>JSON.stringify</code>/Pino để mọi ký tự xuống dòng bị thoát thành <code>&#92;n</code> không bao giờ tạo dòng giả được, (3) che bí mật và làm mờ email tập trung ngay tại logger, và (4) bật xoay vòng log Docker (<code>max-size</code>, <code>max-file</code>) kèm <code>keepLogs</code> nhỏ trên Redis.</p></div>

<div class="note-ct">
  <p><strong>Sự cố thật từ <code>cuongthai.com</code> và thế giới thực — vì sao dòng thời gian gắn mã cứu bạn hàng giờ điều tra:</strong></p>
  <ul>
    <li><strong><code>cuongthai.com</code> — Lỗi tải chạy chồng suýt đổ oan cho model AI:</strong> Lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị ghi vào sổ là "model hỏng", nhưng sự thật là do TẢI khi có một phép đo khác đang chạy chồng song song; đo lại lúc vắng thì chạy hoàn toàn đúng. Khi mọi worker và API đều ghi log có cấu trúc kèm <code>correlationId</code>, <code>executionId</code> và số việc đang chạy cùng lúc, bạn thấy ngay có việc khác đang chạy chồng ở đúng mili-giây đó thay vì sửa nhầm chỗ.</li>
    <li><strong><code>cuongthai.com</code> — Đua phát hành app desktop 19–20/08/2026 &amp; rò rỉ môi trường 10/10/2026:</strong> Trong sự cố phát hành app desktop (11 lần tăng số phiên bản trong 4,5 giờ, dựng trùng hai lượt chồng nhau, nhiều phiên bản tưởng đã phát hành nhưng thực chất chưa hề lên), cách sửa thật là gom về một script phát hành duy nhất kiểm "không có lượt dựng nào đang chạy", "số phiên bản chưa từng công bố", kiểm lại danh sách tệp sau khi dựng kèm chốt chặn dựng đè trong workflow — và <em>nếu lúc đó có thêm</em> một mã tương quan bất biến đi xuyên từ lệnh kích hoạt → lượt dựng → bước kiểm danh sách tệp, việc rà soát phiên bản nào "đã bấm chạy" mà "chưa phát hành thật" sẽ nhanh hơn rất nhiều. Tương tự, ở sự cố 10/10/2026 (máy dev dùng nhầm khoá R2 và email thật tạo 98 tệp rác trên bucket production cùng hàng chục thư bị trả về), cách sửa thật là dựng <strong>hộp cát lưu trữ và email</strong> mỗi khi không phải production (test thì bắt buộc, tự bật); đặt lên trên lớp chặn gốc đó, <em>nếu</em> mọi dòng log và <code>job.data.meta</code> đều đóng dấu <code>env</code> và <code>source</code>, người vận hành sẽ chỉ mặt ngay job rác chui ra từ máy hay môi trường nào mỗi khi có cấu hình lệch lọt qua.</li>
    <li><strong>Sự cố cơ sở dữ liệu GitLab.com (31/01/2017, postmortem chính thức 10/02/2017):</strong> Tác vụ sao lưu nền <code>pg_dump</code> định kỳ hỏng âm thầm vì lệch phiên bản còn email báo lỗi bị DMARC từ chối — tức là cảnh báo không hề tới tay người trực. Bản thân log có <code>correlationId</code> <em>không</em> chặn được chuyện đó; bài học thật từ postmortem là cảnh báo phải đi qua kênh đã được kiểm chứng, các tác vụ nền tối quan trọng cần có <strong>"dead-man's switch"</strong> (công tắc người trực: không thấy tín hiệu job chạy thành công đúng hạn thì tự báo động) kèm diễn tập khôi phục định kỳ. Log có cấu trúc và mã tương quan phát huy giá trị ngay <em>sau khi</em> hệ cảnh báo đáng tin cậy đó kêu lên, giúp tìm ra nguyên nhân lỗi trong vài giây.</li>
  </ul>
</div>

<h3>6. Ở công ty làm thế nào?</h3>
<p>Tại các đội backend Node.js đi làm thật (cả khi bạn thực tập OJT ở công ty outsourcing lẫn làm sản phẩm), hệ thống lần dấu chỉ hiệu quả khi nó chạy <strong>tự động theo mặc định</strong> — không bao giờ trông chờ lập trình viên tự nhớ truyền tay <code>correlationId</code> ở từng chỗ gọi:</p>
<ol>
  <li><strong>Một hàm bọc <code>enqueueWithTrace()</code> bắt buộc:</strong> Quy ước code review (hoặc luật ESLint) cấm gọi thẳng <code>queue.add()</code> trong code tính năng. Mọi tính năng đều gọi qua <code>enqueueWithTrace(queue, name, payload, opts)</code> — hàm này tự đọc <code>correlationId</code> và <code>causationId</code> từ <code>AsyncLocalStorage</code> rồi đóng gói phong bì có phiên bản (<code>{ v, payload, meta }</code>).</li>
  <li><strong>Một hàm dựng <code>createTracedWorker()</code> dùng chung:</strong> Mọi worker đều khởi tạo qua một nhà máy chung: tự mở <code>AsyncLocalStorage</code> từ <code>job.data.meta</code> / <code>opts.telemetry</code>, gắn sẵn <code>workerId</code> (<code>process.env.WORKER_ID || os.hostname()</code>) và <code>executionId</code> mới, tạo Pino child logger, ghi chuẩn các sự kiện <code>job_started</code>/<code>job_completed</code>/<code>job_attempt_failed</code>/<code>job_failed_terminal</code>, đăng ký luôn <code>worker.on('failed')</code> và <code>worker.on('stalled')</code> (gọi <code>queue.getJob(jobId)</code> để khôi phục <code>job.data.meta</code> tránh log mồ côi), và khoá sẵn <code>keepLogs: 20</code> trên mọi hàng đợi.</li>
  <li><strong>Kỷ luật che bí mật và dung lượng log:</strong> Dữ liệu cá nhân và bí mật (email, số điện thoại, token, mật khẩu) được cấu hình che tập trung trong logger — không giao cho từng handler tự nhớ. Không log <code>info</code> trong vòng lặp; gom lại thành một dòng tổng kết (<code>processedCount: 250</code>).</li>
  <li><strong>Runbook 3 phút lần dấu sự cố trên production:</strong> Khi người dùng báo <em>"Em đặt phòng Lab 02 lúc 9 giờ mà không có email"</em>, kỹ sư trực sự cố chạy đúng mấy lệnh gọn sau thay vì cuộn mắt đọc log thô (lệnh CLI/LogQL minh hoạ — không chạy trong bài vì môi trường soạn không bật Docker/Loki):</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># 1) Tra nhanh log NDJSON Docker trên VPS bằng jq (tìm correlationId theo bookingId, rồi kéo trọn hành trình)</span>
docker compose logs worker api --since 30m --no-log-prefix | jq -c 'select(.bookingId == "BK-2026-001")'
docker compose logs worker api --since 30m --no-log-prefix | jq -c 'select(.correlationId == "req-bk-2026-001")'

<span class="tok-comment"># 2) Truy vấn tương đương trên Grafana Loki bằng LogQL (xem thêm Observability 2.4 &amp; Debugging 6.4)</span>
{compose_project="labflow"} | json | correlationId="req-bk-2026-001"

<span class="tok-comment"># 3) Soi nhanh metadata telemetry và dấu mốc job.log() của một job đang kẹt trên Redis</span>
redis-cli HGET bull:labflow-trace-1:1 opts
redis-cli LRANGE bull:labflow-trace-1:1:logs 0 -1</code></pre>
<p>Chưa tới 60 giây, ba lệnh đó trả lời dứt khoát: API có nhận được request không, Relay outbox có bị kẹt không, job có chờ lâu trong Redis (<code>queueWaitMs</code> cao) không, Lượt 1 lỗi gì, hay job đã chết hẳn vì <code>UnrecoverableError</code>. Sau khi khoanh đúng chặng hỏng, bạn sẽ học trọn bộ cách chẩn đoán sâu từng dạng sự cố kinh điển ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3 (Sự cố kinh điển và cách chẩn đoán)</a>, đồng thời có thể đọc thêm <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">Gỡ lỗi có phương pháp 6.4</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-5-mot-su-co-ke-hai-lan">Observability 3.5</a> cho bức tranh nhiều dịch vụ.</p>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Thực tập sinh / Fresher — "Tại sao không dùng mỗi <code>AsyncLocalStorage</code> để lần theo một request từ Express sang tận BullMQ worker được?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> <code>AsyncLocalStorage</code> chỉ giữ ngữ cảnh dọc theo chuỗi bất đồng bộ bên trong <em>cùng một tiến trình Node.js</em>. Một job BullMQ đi qua Redis sang một thời điểm khác và thường là một container/tiến trình worker khác — lúc worker nhận việc thì HTTP request ban đầu đã kết thúc từ lâu. Vì vậy ta bắt buộc phải tuần tự hoá <code>correlationId</code> vào dữ liệu job (<code>job.data.meta</code>) hoặc <code>opts.telemetry.metadata</code> khi đẩy vào hàng đợi, rồi mở lại ngữ cảnh <code>AsyncLocalStorage</code> mới bên trong worker.</li>
      <li><em>Câu đào sâu "Vì sao?" tiếp theo:</em> "Sao không dùng luôn <code>job.id</code> của BullMQ làm <code>correlationId</code> cho tiện?" → Vì một HTTP request có thể đẩy nhiều job (fan-out hoặc luồng cha–con), mỗi hàng đợi lại có bộ đếm <code>job.id</code> riêng trùng nhau (<code>1, 2, 3...</code>), nên cần một mã duy nhất nối API, bảng outbox và mọi job liên quan.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Đề xuất nhét nguyên đối tượng <code>req</code> của Express vào <code>queue.add()</code> — <code>req</code> không tuần tự hoá JSON được, quá nặng và làm lộ cookie cùng token xác thực xuống Redis.</li>
    </ul>
  </li>
  <li><strong>Junior (1–2 năm) — "Khi worker chạy <code>concurrency: 10</code> làm log lộn xộn, bạn thiết kế log thế nào và đặt mức log ra sao khi job bị retry?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Dùng log có cấu trúc NDJSON (như Pino) kèm child logger riêng cho từng lượt chạy, tự gắn <code>correlationId</code>, <code>causationId</code>, <code>queue</code>, <code>jobId</code>, <code>attempt</code>, <code>maxAttempts</code> và một <code>executionId</code> mới ở mỗi lần thử. Mốc <code>job_started</code> (có <code>queueWaitMs</code>) và <code>job_completed</code> (có <code>durationMs</code>) ghi mức <code>info</code>; lỗi tạm thời còn retry ghi mức <code>warn</code>; CHỈ lỗi chết hẳn (<code>UnrecoverableError</code> hoặc hết <code>attempts</code>) mới ghi mức <code>error</code>.</li>
      <li><em>Câu đào sâu "Vì sao?" tiếp theo:</em> "Tại sao không ghi hết log ứng dụng vào <code>job.log()</code> của BullMQ?" → Vì <code>job.log()</code> chạy <code>RPUSH</code> vào một Redis List (<code>addLog-2.lua</code>), tốn trực tiếp RAM Redis; nó chỉ nên chứa vài dòng mốc ngắn có giới hạn <code>keepLogs</code> để xem trên Bull Board, còn log chính phải ra <code>stdout</code> để hệ gom log thu thập.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Ghi <code>error</code> ở mọi lần retry (làm nổ cảnh báo giả lúc mạng chập chờn rồi tự khỏi) hoặc log nguyên <code>job.data</code> chưa che PII/bí mật.</li>
    </ul>
  </li>
  <li><strong>Mid-level (2–3 năm) — "Khi hệ thống dùng thêm Transactional Outbox hoặc kỹ sư phải replay thủ công job từ hàng đợi lỗi (DLQ), dấu vết xử lý thế nào để không bị đứt?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Với Outbox, API commit xong là tắt nên phải lưu cứng <code>correlation_id</code> và <code>causation_id</code> ngay trong bảng <code>outbox_events</code>; Relay đọc từ bảng và truyền tiếp vào mọi job BullMQ (đổi <code>causationId = "outbox:&lt;id&gt;"</code>). Khi replay thủ công một job hỏng vài tiếng sau, ta giữ nguyên trường <code>originalCorrelationId</code> đồng thời gắn <code>correlationId</code> mới theo mã phiếu sự cố (<code>replay-INC-...</code>) và <code>causationId = "dlq-job:&lt;failedId&gt;"</code> để truy được cả hành trình gốc lẫn đợt chạy lại.</li>
      <li><em>Câu đào sâu "Vì sao?" tiếp theo:</em> "Bản thân BullMQ 5 hỗ trợ truyền ngữ cảnh OpenTelemetry thế nào mà không làm bẩn <code>job.data</code>?" → Qua tuỳ chọn <code>telemetry</code> trên <code>Queue</code>/<code>Worker</code>/<code>FlowProducer</code>: BullMQ nén chuỗi ngữ cảnh vào trường <code>"tm"</code> (<code>opts.telemetry.metadata</code>) trong khoá Redis Hash của job, và hỗ trợ <code>omitContext: true</code> (<code>"omc": true</code>) để chủ động ngắt chuỗi khi rải lô lớn.</li>
      <li><em>Lỗi trả lời hay gặp:</em> Để tiến trình Relay tự đẻ <code>correlationId</code> mới — làm đứt sạch liên kết giữa API đặt lịch và toàn bộ các worker chạy nền.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm) — "Một job cron nửa đêm đẩy ra 20.000 job BullMQ con khiến hệ thống tracing bị rớt span và chậm hẳn đi. Chuyện gì xảy ra và sửa ra sao?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Việc truyền nguyên ngữ cảnh trace của job cron xuống cả 20.000 job con tạo ra một cây trace duy nhất nặng tới 20.000 span (trace fan-out khổng lồ), vượt ngưỡng lưu trữ/hiển thị của backend tracing và làm truy vấn LogQL quá tải. Cách xử lý: bật <code>telemetry: { omitContext: true }</code> (hoặc dùng <em>Span Links</em> của OpenTelemetry thay cho quan hệ cha–con trực tiếp), cấp <code>correlationId</code> mới cho từng job con và gắn thêm thuộc tính <code>batchId</code> để khi có mục nào lỗi vẫn lần ngược được về lô chạy nửa đêm đó mà không dính 20.000 job thành một cây khổng lồ.</li>
      <li><em>Câu đào sâu "Vì sao?" tiếp theo:</em> "Làm sao vừa nhận <code>X-Correlation-ID</code> từ client vừa chặn kẻ xấu phá log và phá hệ thống metric?" → Kiểm bằng regex độ dài/ký tự chặt ở API edge, xuất NDJSON chống CRLF log forging, và TUYỆT ĐỐI không đưa <code>correlationId</code> vào nhãn (label) của Prometheus để tránh nổ lực lượng nhãn (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>).</li>
      <li><em>Lỗi trả lời hay gặp:</em> Tắt hẳn tracing và logging cho các job theo lô thay vì chỉ ngắt cây span cha và giữ log theo từng job + <code>batchId</code>.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy cả ba demo thật và tự soi trường <code>"tm"</code> trong Redis:</strong> Từ thư mục khoá học, chạy lần lượt <code>node chay/job-9-2-trace/01-correlation-va-telemetry-bullmq.mjs</code>, <code>node chay/job-9-2-trace/02-structured-log-va-job-log-redis.mjs</code> và <code>node chay/job-9-2-trace/03-trace-qua-flow-va-outbox.mjs</code>. Đối chiếu thấy Demo 1 in rõ cả <code>"tm"</code> (trên Job 1) lẫn <code>"omc":true</code> (trên job cron), và <code>alsRestoredFromTm=true</code> xuất hiện ở Lượt 1, Lượt 2 lẫn job kế tiếp Job 5.</li>
    <li><strong>Gia cố bộ lọc header ở Demo 1:</strong> Sao chép tệp <code>01-correlation-va-telemetry-bullmq.mjs</code> sang một bản làm việc riêng (không sửa đè bản gốc) rồi thêm một HTTP request thứ 3 gửi header dài 100 ký tự <code>'a'.repeat(100)</code>. Xác nhận <code>sanitizeCorrelationId</code> tự thay nó bằng mã <code>corr-...</code> hợp lệ và ghi sự kiện <code>invalid_correlation_header_replaced</code>.</li>
    <li><strong>Kiểm chứng che bí mật và trần <code>keepLogs</code> ở Demo 2:</strong> Trên bản sao của <code>02-structured-log-va-job-log-redis.mjs</code>, thêm trường <code>authorization: 'Bearer secret-jwt-xyz'</code> vào dòng log của <code>BK-A101-mail</code> và đổi <code>keepLogs</code> từ <code>3</code> thành <code>2</code>. Chạy lại và xác nhận <code>authorization</code> ra đúng <code>"[REDACTED]"</code> còn Redis báo <code>Redis LLEN=2</code>.</li>
    <li><strong>Mở rộng cây Outbox → FlowProducer ở Demo 3:</strong> Trên bản sao của <code>03-trace-qua-flow-va-outbox.mjs</code>, thêm một job con thứ 3 tên <code>sync-calendar-slot</code> vào mảng <code>children</code> trong <code>flowProducer.add(...)</code> mang đúng <code>meta.correlationId = row.correlation_id</code>. Chạy lại và xác nhận Phần A in đủ 3 sự kiện <code>flow_child_done</code> rồi mới tới <code>flow_parent_done</code> với <code>childrenCompleted: 3</code> cùng mã <code>corr-bk-771</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả ba demo chạy sạch không lỗi, bản chỉnh Demo 1 thay thế thành công header 100 ký tự, bản chỉnh Demo 2 che <code>authorization: "[REDACTED]"</code> với <code>Redis LLEN=2</code>, và bản chỉnh Demo 3 in đủ 3 sự kiện <code>flow_child_done</code> + <code>flow_parent_done</code> (<code>childrenCompleted: 3</code>) mang chung <code>corr-bk-771</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Correlation ID (mã tương quan)</span><span class="v">Một mã duy nhất sinh ở cửa ngõ và truyền xuyên qua HTTP, Outbox, job BullMQ, các lần retry và job con để nối trọn vẹn một hành trình nghiệp vụ.</span></div>
  <div class="kv"><span class="k">Causation ID (mã nguyên nhân trực tiếp)</span><span class="v">Mã của sự kiện, HTTP request, dòng outbox hoặc job cha ngay trước đó đã trực tiếp kích hoạt job hiện tại.</span></div>
  <div class="kv"><span class="k">Execution ID (mã lượt chạy)</span><span class="v">Mã ngẫu nhiên mới cấp riêng cho từng lần chạy hàm xử lý worker để các lần retry hoặc chạy chồng khi job treo không lẫn lộn trong log.</span></div>
  <div class="kv"><span class="k">NDJSON (log JSON phân tách dòng)</span><span class="v">Định dạng mỗi dòng <code>stdout</code> là một đối tượng JSON độc lập, giúp lọc tức thì bằng jq, Loki hoặc ELK ngay cả khi worker chạy song song.</span></div>
  <div class="kv"><span class="k">BullMQ Telemetry (<code>opts.tm</code> / <code>opts.omc</code>)</span><span class="v">Cổng đo đạc gốc của BullMQ 5 lưu ngữ cảnh trace thành khoá nén <code>"tm"</code> trong Redis Hash của job và tự khôi phục trong worker, kèm cờ <code>omitContext</code> (<code>"omc"</code>) để ngắt chuỗi fan-out.</span></div>
  <div class="kv"><span class="k"><code>job.log()</code> &amp; <code>keepLogs</code> (nhật ký mốc trên Redis)</span><span class="v">API của BullMQ đẩy dòng mốc ngắn vào Redis List (<code>RPUSH</code> + <code>LTRIM</code>) để xem trên Bull Board; luôn đặt trần <code>keepLogs</code> để bảo vệ RAM Redis.</span></div>
  <div class="kv"><span class="k">Log Redaction (che lọc bí mật trong log)</span><span class="v">Cơ chế tự động làm mờ dữ liệu cá nhân (email, số điện thoại) và xoá mật khẩu, token, khoá API trước khi log thoát ra <code>stdout</code> hay Redis.</span></div>
  <div class="kv"><span class="k">Log Forging / CRLF Injection (giả mạo dòng log)</span><span class="v">Kỹ thuật tấn công chèn ký tự xuống dòng qua header không tin cậy như <code>X-Correlation-ID</code> để tạo dòng log giả; chặn bằng regex nghiêm ngặt và mã hoá JSON.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>AsyncLocalStorage</code> dừng lại ở ranh giới Redis — mọi job BullMQ phải mang dấu vết tường minh qua <code>job.data.meta</code> và/hoặc cổng <code>opts.telemetry.metadata</code> gốc của BullMQ 5 (lưu trong Redis thành khoá <code>"tm"</code>).</li>
  <li>Tách rạch ròi năm mã định danh: <code>correlationId</code> (cả hành trình), <code>causationId</code> (nguồn kích hoạt trực tiếp), <code>jobId</code> + <code>queue</code> (job trong Redis), <code>executionId</code> + <code>attempt</code> (từng lượt chạy), và <code>workerId</code> (container xử lý).</li>
  <li>Xuất log NDJSON ra <code>stdout</code> bằng child logger theo từng lượt chạy, tự che PII/bí mật, ghi <code>warn</code> cho lỗi tạm còn retry và chỉ ghi <code>error</code> cho lỗi chết hẳn (<code>UnrecoverableError</code> hoặc hết lượt; nhớ BullMQ lưu <code>attempts: 0</code> khi bỏ trống).</li>
  <li>Xem <code>job.log()</code> là vài dòng mốc ngắn cho Bull Board nằm trong RAM Redis — luôn khoá trần bằng <code>keepLogs</code> và không bao giờ đổ log chi tiết hay payload lớn vào đó.</li>
  <li>Giữ liền mạch dấu vết ở các chặng khó: lưu <code>correlation_id</code> vào bảng Transactional Outbox, truyền đủ sang cả cha lẫn con của <code>FlowProducer</code>, bật <code>omitContext: true</code> (<code>"omc": true</code>) cho cron rải lô lớn, và giữ <code>originalCorrelationId</code> kèm mã phiếu sự cố khi replay thủ công DLQ.</li>
  <li>Tiếp theo: dùng chính dòng thời gian tương quan này để mổ xẻ các ca hỏng thật trong <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3 (Sự cố kinh điển và cách chẩn đoán)</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tra cứu cấu hình Telemetry, job.log(), keepLogs, FlowProducer và vòng đời worker trong BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">💻</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn taskforcesh/bullmq trên GitHub</span><span class="lc-sub">Đọc thẳng giao diện interfaces/telemetry.d.ts, Job.optsAsJSON ("tm"/"omc") và script Lua addLog-2.lua.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js</span><span class="lc-sub">Quy tắc lan truyền AsyncLocalStorage (node:async_hooks), giới hạn và tài liệu node:sqlite tích hợp sẵn.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Hiểu lệnh Hash (HGET) và List (RPUSH/LTRIM/LLEN) nằm bên dưới tuỳ chọn job và khoá lưu job.log() của BullMQ.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Postmortem sự cố cơ sở dữ liệu GitLab.com (31/01/2017)</span><span class="lc-sub">Postmortem chính thức về sao lưu pg_dump hỏng âm thầm, email cảnh báo bị DMARC chặn, và bài học kiểm chứng kênh cảnh báo, dead-man's switch cùng diễn tập khôi phục.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Classic incidents and how to diagnose them|||9.3 — Sự cố kinh điển và cách chẩn đoán",
      slug: "job-9-3-su-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Quy trình chẩn đoán trong 5 phút và giải cứu an toàn không mất job cho ba sự cố kinh điển của BullMQ trên Redis: hàng đợi phình, job chạy trùng và Redis đầy bộ nhớ OOM.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3 · Testing and Debugging Async Systems</span>
<h2>Classic queue incidents: a 5-minute diagnosis playbook for queue bloat, duplicate jobs, and full Redis</h2>
<p class="lead">At 2:00 AM, your phone lights up with one of three classic background-job nightmares on <strong>LabFlow Notify</strong>: confirmation emails are 30 minutes behind, a student received two identical booking receipts, or the Express API suddenly returns <code>500</code> with <code>OOM command not allowed when used memory &gt; 'maxmemory'</code>. Panicking with blind Redis restarts does not fix memory exhaustion (and risks losing recent writes since the last RDB snapshot if AOF is off), while destructive shortcuts like <code>FLUSHDB</code> or <code>queue.drain()</code> turn a recoverable hiccup into permanent data loss. In this lesson, you will build a calm, read-only <strong>5-minute triage playbook</strong> for BullMQ 5 on Redis: diagnosing five distinct root causes behind a growing backlog, tracing four culprits behind duplicate job execution (including retries after side effects and stalled runs invisible in plain attempt counters), auditing Redis RAM safely with <code>SCAN</code> + <code>MEMORY USAGE</code>, and rescuing a full Redis instance without losing live waiting jobs.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Redis 12.2 (Seven failure shapes and how to tell them apart)</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Redis 12.1 (The first five minutes of a Redis incident)</a>, and <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">Debugging Methodically 10.1 (The golden rule: read-only first, never edit production data blindly)</a>: general Redis server failure shapes (CPU stall, persistence fork lag, network drop, eviction storms) and the discipline of inspecting production read-only before mutating anything. We will not repeat server-level Redis triage here — instead, this entire lesson zooms into <strong>application-level BullMQ 5 queue forensics</strong>: separating five causes of queue bloat, catching duplicate execution via Redis job hashes + SQLite/DB evidence, and reclaiming Redis memory safely while preserving every active and waiting job.</p></div>
<p>This lesson puts your earlier foundations into emergency action: job lifecycle (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a>), stalled locks (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>), idempotency and deduplication (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>), monitoring (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>), Redis memory &amp; <code>noeviction</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a>), and correlation IDs (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>). It also prepares you directly for queue interview scenarios in <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Lesson 9.4</a> and the capstone incident drill in <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Lesson 10.3</a>.</p>

<h3>1. The queue emergency room: a 4-step triage workflow and the three classic incidents</h3>
<p>Think of an on-call queue incident like <strong>a hospital emergency room (ER triage)</strong>. A patient arrives with a high fever — that is a <em>symptom</em>, not a diagnosis. Fever could be a viral flu, a bacterial infection, or a reaction to medication. A good ER doctor never wheels the patient straight into surgery or guesses an antibiotic before checking vital signs. In BullMQ, "the queue has 15,000 waiting jobs" is just a fever. Blindly doubling workers or calling <code>queue.drain()</code> before checking vital signs is the engineering equivalent of operating without an X-ray.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 0–60s</span><span class="lz-t">Read-only vital signs</span><span class="lz-d">Run non-destructive checks first: <code>getJobCounts()</code>, <code>getWorkersCount()</code>, <code>isPaused()</code>, <code>getRateLimitTtl()</code>, and Redis <code>INFO memory</code>. Never mutate or restart yet.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 1–3m</span><span class="lz-t">Differential diagnosis</span><span class="lz-d">Sample 5–10 jobs from the swollen state (<code>waiting</code>, <code>delayed</code>, <code>failed</code>) and cross-check <code>correlationId</code> logs (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>) to pinpoint the exact mechanism.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 3–5m</span><span class="lz-t">Safe containment</span><span class="lz-d">Stop the bleeding without losing valid customer work: resume a paused queue, snapshot failed jobs before cleaning, trim bloated streams, or throttle a noisy producer.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · Post</span><span class="lz-t">Root fix &amp; guardrails</span><span class="lz-d">Ship the permanent code/config fix (idempotency key, <code>removeOnComplete</code> cap, circuit breaker, alert) and write a blameless postmortem so the 2 AM alarm cannot repeat.</span></div>
</div>

<p>Before diving into each incident with live scripts, anchor the three classic failure shapes side by side so you never confuse their fingerprints:</p>

<table>
  <thead>
    <tr>
      <th>Classic Incident</th>
      <th>What users / alerts report</th>
      <th>BullMQ &amp; Redis fingerprint</th>
      <th>Most common root causes</th>
      <th>DO NOT do impulsively</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Queue Bloat (Backlog)</strong></td>
      <td>Emails/notifications arrive 10–60 min late; <code>oldest_waiting_seconds</code> alarm fires.</td>
      <td><code>waiting</code>, <code>paused</code>, or <code>delayed</code> climbs continuously while <code>completed/min</code> drops or lags behind <code>added/min</code>.</td>
      <td>Workers dead (<code>0</code> connected), accidental <code>pause()</code>, active rate limit / slow downstream, retry storm in <code>delayed</code>, or producer flood loop.</td>
      <td>Do NOT blindly 5× worker replicas (can crush Postgres/SMTP) and do NOT run <code>queue.drain()</code> (deletes real user jobs).</td>
    </tr>
    <tr>
      <td><strong>2. Duplicate Jobs</strong></td>
      <td>User gets 2 confirmation emails, 2 SMS codes, or a double ledger entry.</td>
      <td>Two rows in DB/mailer logs for one business ID: two distinct <code>jobId</code>s, one <code>jobId</code> absent from Redis, one <code>jobId</code> with <code>attemptsMade &gt;= 2</code>, or one <code>jobId</code> with <code>stalledCounter &gt;= 1</code>.</td>
      <td>Missing <code>jobId</code>/dedup on retryable producer (or duplicate cron), <code>removeOnComplete: true</code> erasing dedup history, processor throwing after external send (retry without idempotency), or worker crash/event-loop freeze causing stalled re-run.</td>
      <td>Do NOT turn off retries globally (you will start losing real work); fix deduplication AND use provider idempotency keys or state-machine reconciliation (there is no distributed exactly-once).</td>
    </tr>
    <tr>
      <td><strong>3. Full Redis (OOM)</strong></td>
      <td>API returns <code>500</code>; producer logs <code>OOM command not allowed when used memory &gt; 'maxmemory'</code>.</td>
      <td><code>used_memory</code> &approx; <code>maxmemory</code> (with <code>noeviction</code>), or <code>evicted_keys &gt; 0</code> and corrupted queue metadata (if someone left <code>allkeys-lru</code> on!).</td>
      <td>Forgotten <code>removeOnComplete</code> / <code>removeOnFail</code>, huge <code>job.data</code> or <code>returnvalue</code> bloating Hashes and <code>:events</code> stream, or unbounded <code>job.log()</code>.</td>
      <td>Do NOT run <code>KEYS *</code> (blocks single-threaded Redis for API and workers — and if the block exceeds <code>lockDuration</code>, 30 s by default, triggers stalled jobs and duplicates) and NEVER run <code>FLUSHDB</code> / <code>FLUSHALL</code>.</td>
    </tr>
  </tbody>
</table>

<h3>2. Incident 1 — Queue Bloat: five different diseases behind the same rising graph</h3>
<p>When a junior engineer sees <code>waiting: 25,000</code> on Bull Board (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>), the reflex is almost always: <em>"Spin up more workers!"</em> Look at what that reflex actually does across the five branches below: adding more workers <strong>only helps Branch 5 when arrival rate genuinely exceeds worker capacity and downstream is healthy</strong>. It actively <strong>worsens Branch 4 (retry storm) and a slow downstream</strong> by multiplying failing requests/DB connections; it is <strong>useless for Branch 1 (paused queue) and Branch 3 (rate limit)</strong>; and for <strong>Branch 2 (<code>workersCount === 0</code>)</strong> you need to diagnose why existing workers crashed and restart them, not blindly scale replicas. Always walk this 5-branch decision map from top to bottom:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Check <code>await queue.isPaused()</code> → Is the queue paused?</div><div class="lz-nsub">Workers are alive (<code>workersCount &gt; 0</code>), <code>active === 0</code>, and jobs pile up in <code>paused</code> instead of <code>waiting</code>. Often left behind after a maintenance script or an operator click in Bull Board. Confirm downstream health, then call <code>queue.resume()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Check <code>await queue.getWorkersCount()</code> → Are workers actually connected?</div><div class="lz-nsub"><code>workersCount === 0</code> and <code>active === 0</code> while <code>waiting</code> grows. Check <code>docker compose ps</code>, OOM <code>exit 137</code> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a>), wrong Redis host/password, or a crash loop on startup, then restart the workers once fixed.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Check <code>await queue.getRateLimitTtl()</code> → Is a rate limit holding jobs back?</div><div class="lz-nsub">If TTL &gt; 0 ms (<code>-2</code> means no limit key exists), BullMQ is intentionally throttling workers via <code>limiter</code> or dynamic <code>queue.rateLimit(ms)</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>). Adding more workers changes nothing except wasting Redis connections.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sample <code>queue.getDelayed(0, 9)</code> → Is <code>delayed</code> hiding a Retry Storm?</div><div class="lz-nsub">Jobs fail quickly (e.g., SMTP 421 or DB timeout), get pushed to <code>delayed</code> with backoff, and retry endlessly. Check <code>attemptsMade &gt;= 1</code> and group by <code>failedReason</code>: if 9 out of 10 share one error string, your downstream service is down, not your worker count.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Inspect <code>active</code> age, completion speed, and arrival rate → Hung slots, slow downstream, or Producer flood?</div><div class="lz-nsub">Workers are alive, not paused, not rate-limited, and <code>active</code> is full. Separate three sub-cases: (a) <strong>Hung active jobs occupying every concurrency slot</strong> — <code>active</code> stays full while <code>completed/min === 0</code>; inspect <code>await queue.getActive(0, 9)</code> and check <code>Date.now() - job.processedOn</code>. If active jobs have been stuck for minutes, an HTTP/SMTP call has no timeout or synchronous CPU work is blocking the event loop (fix with explicit timeouts / <code>AbortController</code> and per-job time caps — <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Lesson 2.4</a>). (b) <strong>Slow downstream</strong> — jobs finish, but <code>processingMs</code> jumped 10×; fix the slow SQL/API instead of adding workers. (c) <strong>Arrival &gt; capacity (flood or real growth)</strong> — check for runaway producer loops/spam first; only scale workers when traffic is legitimate and downstream has headroom.</div></div></div>
</div>

<h4>Hands-on Demo 1: A read-only triage script catching 4 backlog incidents</h4>
<p><strong>Local prerequisites for Demos 1–3:</strong> install <code>bullmq</code> and <code>ioredis</code>, have <code>redis-server</code> on your <code>PATH</code>, and use <strong>Node.js &ge; 22.13</strong> (required by Demo 2 for built-in <code>node:sqlite</code> without flags; Node 22.x may print a harmless <code>ExperimentalWarning: SQLite is an experimental feature</code>). The scripts import a tiny repo helper <code>cong-cu/redis-tam.mjs</code> (<code>batRedisTam(port, extraArgs)</code>), which simply spawns an isolated <code>redis-server --port &lt;port&gt; --bind 127.0.0.1 --save "" --appendonly no</code> and stops it in <code>finally</code>. If you run the code outside this repo, start <code>redis-server --port 18645 --save "" --appendonly no</code> manually (for Demo 3, append <code>--maxmemory 3584kb --maxmemory-policy noeviction</code>) and point <code>connection</code> to that port.</p>
<p>Every script in this lesson runs against real BullMQ <code>5.81.6</code> and real Redis <code>8.2.2</code> (measured on macOS arm64, Node <code>v26.8.1</code>). In <code>chay/job-9-3-su-co/01-chan-doan-hang-doi-phinh.mjs</code>, we build a read-only <code>diagnoseQueueBacklog(queue)</code> function and run it against four isolated LabFlow Notify incident scenes — then safely rescue Scene A with <code>queue.resume()</code>. Note how <strong>Scene C</strong> is constructed: the script manually calls <code>await qC.rateLimit(3000)</code> (paired with a worker <code>limiter</code>) to simulate the dynamic rate-limit window a real worker triggers after receiving HTTP <code>429</code> from SMTP (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-3-su-co/01-chan-doan-hang-doi-phinh.mjs (excerpt: core triage helper)</span>
<span class="tok-comment">// Read-only inspection: never modifies or deletes jobs</span>
async function diagnoseQueueBacklog(queue) {
  const [counts, workersCount, paused, rateLimitTtl, globalConcurrency] =
    await Promise.all([
      queue.getJobCounts(
        'waiting', 'paused', 'prioritized', 'active', 'delayed', 'failed', 'completed',
      ),
      queue.getWorkersCount(),
      queue.isPaused(),
      queue.getRateLimitTtl(),
      queue.getGlobalConcurrency(),
    ]);

  const readyBacklog =
    (counts.waiting || 0) + (counts.paused || 0) + (counts.prioritized || 0);
  const [oldestWaiting, activeSample, delayedSample] = await Promise.all([
    queue.getWaiting(0, 0),
    queue.getActive(0, 9),
    queue.getDelayed(0, 9),
  ]);

  const now = Date.now();
  const oldestActiveMs = activeSample.reduce(
    (max, j) =&gt; Math.max(max, j.processedOn ? now - j.processedOn : 0),
    0,
  );
  const retryingDelayed = delayedSample.filter((j) =&gt; (j.attemptsMade || 0) &gt;= 1);
  const topReasons = {};
  for (const j of retryingDelayed) {
    const key = j.failedReason || 'unknown';
    topReasons[key] = (topReasons[key] || 0) + 1;
  }

  let diagnosis = 'HEALTHY';
  let nextStep = 'No intervention needed.';

  if (paused &amp;&amp; readyBacklog &gt; 0) {
    diagnosis = 'QUEUE_PAUSED';
    nextStep = 'Check who paused the queue; verify downstream health, then call queue.resume().';
  } else if (workersCount === 0 &amp;&amp; readyBacklog &gt; 0) {
    diagnosis = 'NO_ACTIVE_WORKERS';
    nextStep = 'Check worker containers/processes (docker compose ps, OOM exit 137) and restart workers.';
  } else if (rateLimitTtl &gt; 0 &amp;&amp; (readyBacklog &gt; 0 || (counts.delayed || 0) &gt; 0)) {
    diagnosis = 'RATE_LIMITED';
    nextStep = 'Queue is rate-limited. Do NOT blindly scale workers; inspect third-party API quota.';
  } else if (retryingDelayed.length &gt;= 3) {
    diagnosis = 'RETRY_STORM';
    nextStep = 'Jobs are looping in delayed retries. Inspect shared failedReason and downstream health.';
  } else if (readyBacklog &gt; 0 &amp;&amp; (counts.active || 0) &gt; 0) {
    diagnosis = 'THROUGHPUT_BOTTLENECK_OR_FLOOD';
    nextStep = 'Check active job age (processedOn) for hung slots without timeouts; compare add() rate vs completion rate and DB/SMTP latency before scaling.';
  }

  return { queue: queue.name, counts, workersCount, paused, rateLimitTtl, globalConcurrency, oldestActiveMs, retryingInSample: retryingDelayed.length, topReasons, diagnosis, nextStep };
}</code></pre>

<p>Run <code>node chay/job-9-3-su-co/01-chan-doan-hang-doi-phinh.mjs</code> (measured on one real run on macOS arm64, Node v26.8.1, Redis 8.2.2; <code>rateLimitTtlMs</code> varies slightly with timing on your machine):</p>
<div class="out">=== Hien truong A: Queue bi pause nham ===
[TRIAGE] queue=labflow-inc-paused workers=1 paused=true rateLimitTtlMs=-2
[COUNTS] waiting=0 paused=6 active=0 delayed=0 failed=0 completed=0
[DIAGNOSIS] QUEUE_PAUSED -&gt; Kiểm tra ai/script nào đã pause hàng đợi; xác nhận đích cuối khoẻ rồi gọi queue.resume().
[MITIGATED A] Sau queue.resume(): waiting=0 paused=0 completed=6

=== Hien truong B: Mat het worker ===
[TRIAGE] queue=labflow-inc-noworker workers=0 paused=false rateLimitTtlMs=-2
[COUNTS] waiting=8 paused=0 active=0 delayed=0 failed=0 completed=0
[DIAGNOSIS] NO_ACTIVE_WORKERS -&gt; Kiểm tra container/tiến trình worker (docker compose ps, log crash/OOM exit 137) và khởi động lại worker.

=== Hien truong C: Bi bop rate limit (gia lap SMTP 429 qua queue.rateLimit) ===
[TRIAGE] queue=labflow-inc-ratelimit workers=1 paused=false rateLimitTtlMs=2848
[COUNTS] waiting=5 paused=0 active=0 delayed=0 failed=0 completed=0
[DIAGNOSIS] RATE_LIMITED -&gt; Hàng đợi đang bị bóp tốc độ (limiter hoặc queue.rateLimit). KHÔNG tăng worker mù quáng; kiểm tra hạn mức API bên thứ ba.

=== Hien truong D: Bao retry trong delayed ===
[TRIAGE] queue=labflow-inc-retrystorm workers=1 paused=false rateLimitTtlMs=-2
[COUNTS] waiting=0 paused=0 active=0 delayed=6 failed=0 completed=0
[DELAYED_SAMPLE] retrying=6 reasons={"SMTP 421 Service temporarily unavailable":6}
[DIAGNOSIS] RETRY_STORM -&gt; Nhiều job đang kẹt vòng lặp retry trong delayed. Kiểm tra lỗi chung (failedReason) và tình trạng dịch vụ đích trước khi xả lại.</div>

<p>Look closely at Scene A and Scene D in that output. In Scene A, <code>waiting</code> is <code>0</code> while <code>paused</code> is <code>6</code> — if your alert only watched <code>waiting</code> (forgetting <code>paused</code>, a trap covered in <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Lesson 8.1</a>), your dashboard would look falsely calm while six student bookings sat frozen! And in Scene D, <code>waiting=0</code> and <code>failed=0</code> while all six jobs hide inside <code>delayed</code> because they have not exhausted <code>attempts: 5</code> yet. Sampling <code>getDelayed(0, 9)</code> and checking <code>attemptsMade &gt;= 1</code> immediately distinguishes legitimate 24-hour reminders (<code>attemptsMade === 0</code>) from a live retry storm.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Scaling workers 5× or calling <code>queue.drain()</code> as soon as backlog spikes.</strong> When the real bottleneck is a slow Postgres query or an SMTP server returning <code>421/429</code>, adding 5× more workers opens 5× more DB connections and sends 5× more failing SMTP requests — creating a <em>death spiral</em> that knocks down the API too. Even worse, calling <code>queue.drain()</code> wipes all waiting customer jobs permanently without a backup. Always run read-only triage first; only scale workers when <code>workersCount &gt; 0</code>, <code>paused === false</code>, <code>rateLimitTtl &lt; 0</code>, downstream latency is normal, and arrival rate genuinely exceeds worker capacity.</p></div>

<h3>3. Incident 2 — Duplicate Execution: tracking four culprits from Redis and database evidence</h3>
<p>In <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Chapter 3</a> you learned why queues deliver <em>at-least-once</em> and how to write idempotent jobs (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>) and BullMQ deduplication (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Lesson 3.3</a>). Now flip the perspective to <strong>post-incident forensics</strong>: a student emails support saying <em>"LabFlow sent me two identical confirmation emails for booking BK-881"</em> (or worse, a customer was charged twice). How do you prove <em>which exact mechanism</em> caused the duplicate so you fix the real hole instead of guessing?</p>

<p>Follow the trail of three pieces of evidence — the <strong>target side-effect log</strong> (sent-email table / payment ledger), the <strong>Redis job hash</strong> (<code>queue.getJob(jobId)</code>), and the <strong>Job Scheduler list</strong> (<code>queue.getJobSchedulers()</code>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Clue 1</span><span class="lz-t">Distinct <code>jobId</code>s → <code>PRODUCER_DOUBLE_ENQUEUE</code></span><span class="lz-d">Two different <code>jobId</code>s for one <code>bookingId</code>? The producer enqueued twice without a stable <code>jobId</code>/<code>deduplication</code> key (double click, webhook retry) — or two cron/schedulers fired at the exact same second (check <code>queue.getJobSchedulers()</code> &amp; <code>workerId</code>, <a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">Lesson 4.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Clue 2</span><span class="lz-t">Same <code>jobId</code>, <code>!inRedis</code> → <code>DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE</code></span><span class="lz-d">Both logs carry <code>confirm-BK-DUP-02</code>, and <code>queue.getJob(id)</code> returns <code>undefined</code> (<code>inRedis: false</code>)? <code>removeOnComplete: true</code> erased the first job hash, letting a second <code>add()</code> recreate the same <code>jobId</code>! (If the job is still in Redis, BullMQ rejects duplicate <code>add()</code> with that <code>jobId</code>.)</span></div>
  <div class="lz-step"><span class="lz-k">Clue 3</span><span class="lz-t">Same <code>jobId</code>, <code>attemptsMade &gt;= 2</code> → <code>RETRY_WITHOUT_IDEMPOTENCY</code></span><span class="lz-d">The most common real-world cause: the job is still in Redis (<code>inRedis: true</code>, <code>stalledCounter: 0</code>, <code>attemptsMade &gt;= 2</code>). Attempt 1 already sent the email, then threw on a later step (e.g., DB write timeout), so BullMQ retried attempt 2 and sent it again!</span></div>
  <div class="lz-step"><span class="lz-k">Clue 4</span><span class="lz-t">Same <code>jobId</code>, <code>stalledCounter &gt;= 1</code> → <code>STALLED_REEXECUTION</code></span><span class="lz-d">Worker 1 performed the side effect (sent email), then crashed (OOM <code>exit 137</code>) or blocked the event loop past <code>lockDuration</code>. Worker 2 reclaimed the stalled job and ran it again — even though both runs can log <code>attempt: 1</code>!</span></div>
</div>

<h4>Hands-on Demo 2: Reproducing and unmasking all 4 duplicate culprits — plus the claim-before-send trade-off</h4>
<p>In <code>chay/job-9-3-su-co/02-dieu-tra-job-trung.mjs</code> (requires <strong>Node.js &ge; 22.13</strong> for built-in <code>node:sqlite</code>), we simulate the mail provider with an in-memory <code>sent_emails</code> table and write <code>investigateDuplicate(bookingId, queue)</code> to cross-reference SQLite rows against live Redis job metadata. The script reproduces all <strong>four</strong> duplicate culprits — including <code>BK-DUP-03</code> (throwing after sending to trigger a non-idempotent retry) and <code>BK-DUP-04</code> (killing Worker 1 mid-job via <code>worker.close(true)</code> to trigger stalled re-execution) — and then runs a <code>PRIMARY KEY (booking_id, mail_type)</code> claim-before-send guard on <em>both</em> double-enqueue (<code>BK-SAFE-05</code>) and stalled re-execution (<code>BK-SAFE-06-STALL</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-3-su-co/02-dieu-tra-job-trung.mjs (excerpt: forensic classifier + demo stall config)</span>
<span class="tok-comment">// DEMO-ONLY timings so the script finishes in &lt; 2s!</span>
<span class="tok-comment">// BullMQ 5 defaults: lockDuration=30000, lockRenewTime=15000, stalledInterval=30000, maxStalledCount=1</span>
const DEMO_STALL_OPTS = {
  concurrency: 1, lockDuration: 250, lockRenewTime: 100, stalledInterval: 150, maxStalledCount: 2,
};

async function investigateDuplicate(bookingId, queue) {
  const rows = db
    .prepare('SELECT seq, job_id, worker_tag, attempt FROM sent_emails WHERE booking_id = ? ORDER BY seq')
    .all(bookingId);

  const distinctJobIds = [...new Set(rows.map((r) =&gt; r.job_id))];
  const redisDetails = [];
  for (const id of distinctJobIds) {
    const job = await queue.getJob(id);
    redisDetails.push({
      jobId: id,
      inRedis: Boolean(job),
      attemptsMade: job?.attemptsMade ?? null,
      stalledCounter: job?.stalledCounter ?? null,
    });
  }

  let culprit = 'NO_DUPLICATE';
  if (rows.length &gt; 1) {
    if (distinctJobIds.length &gt; 1) {
      culprit = 'PRODUCER_DOUBLE_ENQUEUE (multiple jobIds — producer or duplicate scheduler)';
    } else {
      const info = redisDetails[0];
      if (!info.inRedis) {
        culprit = 'DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE (same jobId, hash already removed from Redis)';
      } else if ((info.stalledCounter || 0) &gt;= 1) {
        culprit = 'STALLED_REEXECUTION (same jobId, stalledCounter &gt;= 1 after lock expiry)';
      } else if ((info.attemptsMade || 0) &gt;= 2) {
        culprit = 'RETRY_WITHOUT_IDEMPOTENCY (same jobId, attemptsMade &gt;= 2 after throw post-send)';
      } else {
        culprit = 'UNCLASSIFIED_SAME_JOB_ID (check manual Redis delete or double send in one attempt)';
      }
    }
  }
  return { rows, redisDetails, culprit };
}</code></pre>

<p>Run <code>node chay/job-9-3-su-co/02-dieu-tra-job-trung.mjs</code> and inspect the real forensic output (measured on macOS arm64, Node v26.8.1, BullMQ 5.81.6):</p>
<div class="out">[FORENSICS] booking=BK-DUP-01 emailsSent=2
  sentRows=[{"jobId":"1","worker":"worker-basic","attempt":1},{"jobId":"2","worker":"worker-basic","attempt":1}]
  redisState=[{"jobId":"1","inRedis":true,"attemptsMade":1,"stalledCounter":0},{"jobId":"2","inRedis":true,"attemptsMade":1,"stalledCounter":0}]
  culprit=PRODUCER_DOUBLE_ENQUEUE (nhieu jobId khac nhau — producer hoac scheduler trung)

[FORENSICS] booking=BK-DUP-02 emailsSent=2
  sentRows=[{"jobId":"confirm-BK-DUP-02","worker":"worker-basic","attempt":1},{"jobId":"confirm-BK-DUP-02","worker":"worker-basic","attempt":1}]
  redisState=[{"jobId":"confirm-BK-DUP-02","inRedis":false,"attemptsMade":null,"stalledCounter":null}]
  culprit=DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE (cung jobId, hash da bi xoa khoi Redis)

[FORENSICS] booking=BK-DUP-03 emailsSent=2
  sentRows=[{"jobId":"confirm-BK-DUP-03","worker":"worker-basic","attempt":1},{"jobId":"confirm-BK-DUP-03","worker":"worker-basic","attempt":2}]
  redisState=[{"jobId":"confirm-BK-DUP-03","inRedis":true,"attemptsMade":2,"stalledCounter":0}]
  culprit=RETRY_WITHOUT_IDEMPOTENCY (cung jobId, attemptsMade &gt;= 2 do throw sau khi da gui)

[FORENSICS] booking=BK-DUP-04 emailsSent=2
  sentRows=[{"jobId":"confirm-BK-DUP-04","worker":"worker-stall-1","attempt":1},{"jobId":"confirm-BK-DUP-04","worker":"worker-stall-2","attempt":1}]
  redisState=[{"jobId":"confirm-BK-DUP-04","inRedis":true,"attemptsMade":1,"stalledCounter":1}]
  culprit=STALLED_REEXECUTION (cung jobId, stalledCounter &gt;= 1 do het lock)

[FORENSICS] booking=BK-SAFE-05 emailsSent=1
  sentRows=[{"jobId":"6","worker":"worker-basic","attempt":1}]
  redisState=[{"jobId":"6","inRedis":false,"attemptsMade":null,"stalledCounter":null}]
  culprit=NO_DUPLICATE

[FORENSICS] booking=BK-SAFE-06-STALL emailsSent=1
  sentRows=[{"jobId":"confirm-BK-SAFE-06-STALL","worker":"worker-stall-1","attempt":1}]
  redisState=[{"jobId":"confirm-BK-SAFE-06-STALL","inRedis":true,"attemptsMade":1,"stalledCounter":1}]
  culprit=NO_DUPLICATE</div>

<p>Notice two critical details from <code>BK-DUP-04</code> and <code>BK-SAFE-06-STALL</code>:</p>
<ul>
  <li><strong>Why both stalled runs log <code>attempt: 1</code> — and demo vs production timings:</strong> In <code>BK-DUP-04</code>, Worker 1 died (<code>close(true)</code>) <em>before</em> completing or throwing, so BullMQ incremented <strong><code>stalledCounter</code> to <code>1</code></strong> instead of <code>attemptsMade</code> — making both <code>worker-stall-1</code> and <code>worker-stall-2</code> log <code>attempt: 1</code>! Also remember: the script uses <code>lockDuration: 250, lockRenewTime: 100, stalledInterval: 150, maxStalledCount: 2</code> <strong>strictly for demo speed</strong>. In production BullMQ 5 defaults, <code>lockDuration</code> is <strong><code>30000</code> ms (30 s)</strong> (renewed every <code>15000</code> ms), <code>stalledInterval</code> is <strong><code>30000</code> ms (30 s)</strong>, and <code>maxStalledCount</code> is <strong><code>1</code></strong> (so on a 2nd stall, BullMQ moves the job straight to <code>failed</code> instead of retrying forever).</li>
  <li><strong>The claim-before-send trade-off (no distributed exactly-once!):</strong> In <code>BK-SAFE-05</code> and <code>BK-SAFE-06-STALL</code>, running <code>INSERT OR IGNORE</code> into <code>idempotent_deliveries</code> <em>before</em> calling the mailer stops duplicate emails even during double-enqueue or a stalled re-run — <strong>but it does NOT give magic "100% exactly-once"</strong>! Claim-before-send converts <em>at-least-once</em> into <strong>at-most-once</strong>: if the worker crashes <em>between</em> inserting the claim row and finishing the external SMTP call, the next worker sees <code>changes === 0</code> and skips, so the email is <strong>silently dropped</strong>. A DB <code>PRIMARY KEY</code>/<code>UNIQUE</code> constraint is atomic only when the side effect lives in the <em>same</em> DB transaction. For external side effects (SMTP, SMS, payment gateways), there is no distributed exactly-once: pass a deterministic <strong>provider idempotency key</strong> (so the external API deduplicates safely across retries), or persist a state machine (<code>sending</code> → <code>sent</code>) plus a reconciliation job that checks provider status and resolves stuck <code>sending</code> rows.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Assuming a fixed <code>jobId</code> plus <code>removeOnComplete: true</code> gives permanent deduplication.</strong> As <code>BK-DUP-02</code> just proved in front of your eyes, BullMQ enforces <code>jobId</code> uniqueness <em>only while that job hash still exists in Redis</em>. The millisecond <code>removeOnComplete: true</code> deletes the hash, a late webhook retry with the exact same <code>jobId</code> is accepted as a brand-new job and runs a second time. Use bounded retention (e.g., <code>removeOnComplete: { age: 3600, count: 5000 }</code>) or <code>deduplication: { id, ttl }</code> to absorb short-window duplicates, AND combine that with DB <code>UNIQUE</code> constraints (for local DB writes) or provider idempotency keys / <code>sending</code>→<code>sent</code> reconciliation (for external APIs).</p></div>

<h3>4. Incident 3 — Full Redis (OOM): finding which bucket ate RAM and rescuing without losing live jobs</h3>
<p>In <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Lesson 8.3</a> and <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>, you learned why BullMQ requires <code>maxmemory-policy noeviction</code> so Redis refuses new writes loudly rather than silently deleting live queue keys. Now imagine it is 2:15 AM and <code>noeviction</code> just did its job: your API starts throwing <code>OOM command not allowed when used memory &gt; 'maxmemory'</code>. Every waiting job is still intact — <strong>how do you find what filled Redis and reclaim memory without touching a single live <code>waiting</code> or <code>delayed</code> job?</strong></p>

<div class="callout warn"><p><strong>Don't only protect <code>waiting</code> jobs — account for rejected producer writes and in-flight <code>active</code> jobs!</strong> When Redis hits <code>OOM</code> under <code>noeviction</code>, correctness takes two hits beyond a paused queue: (a) <strong>Producer side:</strong> every <code>queue.add()</code> fails with <code>OOM</code>. If your API already committed a booking to Postgres and then returns an unhandled <code>500</code>, that customer's job is <strong>dropped at the producer</strong>! Return <code>503 Service Unavailable</code> with <code>Retry-After</code> (before committing), retry, or persist to a <strong>Transactional Outbox</strong> in Postgres (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Lesson 10.2</a>) so the relay enqueues safely once Redis recovers. (b) <strong>Active worker side:</strong> workers finishing in-flight <code>active</code> jobs also need Redis writes (<code>moveToFinished</code>, lock renewal). When Redis rejects those writes, a worker that already sent an email cannot mark the job <code>completed</code> — its lock expires, and once space returns, the stalled checker re-runs it! In short, <strong>Redis OOM cascades directly into Incident 2 (duplicate jobs)</strong> unless your worker is idempotent.</p></div>

<p>Never guess what filled RAM. In real production, OOM almost always comes from <code>completed</code>/<code>failed</code> jobs without retention limits, bloated <code>:events</code> streams, unbounded <code>:logs</code>, or oversized payloads. Rank the five BullMQ memory buckets from <strong>safest to clean immediately</strong> down to <strong>must preserve</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bucket 1 · Safest</span><span class="lz-v"><strong>Accumulated <code>completed</code> hashes</strong> — the #1 real-world culprit: forgetting <code>removeOnComplete</code> or storing huge payloads/results. Safe to reclaim immediately in batches with <code>queue.clean(grace, limit, 'completed')</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bucket 2 · Safe</span><span class="lz-v"><strong>Bloated <code>:events</code> Stream</strong> — BullMQ records job lifecycle events (including serialized <code>returnvalue</code>) up to <code>streams.events.maxLen</code> (default <code>10000</code> in BullMQ <code>5.81.6</code>). Safe to shrink via <code>queue.trimEvents(100)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bucket 3 · Safe</span><span class="lz-v"><strong>Unbounded <code>:logs</code> lists (and, rarely, orphaned hashes)</strong> — <code>job.log()</code> without <code>keepLogs</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>) accumulates per-job list keys until the job is removed. <em>Rare edge case:</em> BullMQ <code>5.81.6</code> also exposes <code>queue.removeOrphanedJobs(count, limit)</code>, but its own <code>queue.d.ts</code> explicitly warns it is <strong>not needed under normal operation</strong> — it is only a one-time cleanup helper if you were hit by a specific max-age removal regression introduced in <code>v5.66.6</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bucket 4 · Backup first</span><span class="lz-v"><strong>Accumulated <code>failed</code> hashes</strong> — contain valuable error reasons and payloads. Always <em>export a JSON snapshot to a file or object storage</em> first, then batch-clean with <code>queue.clean(grace, limit, 'failed')</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Bucket 5 · Preserve!</span><span class="lz-v"><strong>Live <code>waiting</code> / <code>active</code> / <code>delayed</code> / <code>waiting-children</code> jobs</strong> — real unfinished business work. Never <code>FLUSHDB</code> or <code>drain()</code> these; reclaim Buckets 1–4 first so workers can resume finishing Bucket 5.</span></div>
</div>

<h4>Hands-on Demo 3: Auditing a full <code>noeviction</code> Redis with <code>SCAN</code> + <code>MEMORY USAGE</code> and executing a zero-loss rescue</h4>
<p>In <code>chay/job-9-3-su-co/03-giai-cuu-redis-day.mjs</code>, we launch a temporary Redis instance capped at <code>--maxmemory 3584kb --maxmemory-policy noeviction</code>, fill it with the real everyday OOM culprits — 45 bloated <code>completed</code> jobs (each returning a 6 KB result that swells both hashes and <code>:events</code>), 12 <code>failed</code> jobs, 5 small critical <code>vip-booking</code> waiting jobs, plus bulky 24 KB spam jobs until Redis throws a real <code>OOM</code> error (and we manually <code>client.hset</code> 8 synthetic orphan keys solely so you can also see how the rare <code>removeOrphanedJobs()</code> helper works if you ever encounter the <code>v5.66.6</code> bug). Then we audit RAM safely with <code>SCAN</code> + <code>MEMORY USAGE key SAMPLES 0</code>, write the <code>failed</code> snapshot to a real JSON file via <code>fs/promises</code> <code>writeFile</code>, reclaim space, and verify all 5 original VIP jobs plus 1 new post-rescue job complete cleanly:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-3-su-co/03-giai-cuu-redis-day.mjs (excerpt: safe SCAN audit + 4-step rescue)</span>
<span class="tok-comment">// 1) Read-only audit by bucket using SCAN (never KEYS *)</span>
let cursor = '0';
do {
  const [nextCursor, keys] = await client.scan(cursor, 'MATCH', prefix + '*', 'COUNT', 100);
  cursor = nextCursor;
  for (const key of keys) {
    const bytes = (await client.call('MEMORY', 'USAGE', key, 'SAMPLES', '0')) || 0;
    <span class="tok-comment">// classify into completedHash / failedHash / waitingHash / eventsStream / orphanHash / meta</span>
  }
} while (cursor !== '0');

<span class="tok-comment">// 2) Export failed snapshot to disk BEFORE cleaning</span>
const failedJobs = await queue.getFailed(0, 100);
const failedSnapshot = failedJobs.map((j) =&gt; ({
  id: j.id, bookingId: j.data.bookingId, failedReason: j.failedReason,
}));
await writeFile('/tmp/labflow-failed-snapshot.json', JSON.stringify(failedSnapshot, null, 2), 'utf8');

<span class="tok-comment">// 3) Reclaim everyday garbage buckets (removeOrphanedJobs is optional — rare v5.66.6 regression only)</span>
const cleanedCompleted = await queue.clean(0, 200, 'completed');
const trimmedEvents = await queue.trimEvents(20);
const removedOrphans = await queue.removeOrphanedJobs(200, 200);
const cleanedFailed = await queue.clean(0, 200, 'failed');</code></pre>

<p>Run <code>node chay/job-9-3-su-co/03-giai-cuu-redis-day.mjs</code> (measured on one real run on macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">[INCIDENT] Them 6 job spam 24KB (cung 5 job VIP -&gt; waiting=11) truoc khi cham OOM: "OOM command not allowed when used memory &gt; 'maxmemory'. script: 808626431266f2e834f108cac6b35ce556927132, on @user_script:507."

=== Truoc giai cuu (SCAN read-only) (used=3561.3 KB / max=3584 KB) ===
  completedHash    keys= 45  size= 1028.7 KB
  failedHash       keys= 12  size=  172.4 KB
  waitingHash      keys= 11  size=  148.2 KB
  eventsStream     keys=  1  size=  310.7 KB
  orphanHash       keys=  8  size=  113.9 KB
  metaAndIndexes   keys=  7  size=    1.3 KB

[RESCUE 1/4] Da ghi snapshot 12 job failed (1253 bytes) -&gt; /tmp/labflow-failed-snapshot.json (vd: BK-FAIL-12 -&gt; SMTP 550 Mailbox not found)
[RESCUE 2/4] clean(completed)=45 | trimEvents-&gt;removed=187 | removeOrphanedJobs(optional)=8 | clean(failed)=12

=== Sau giai cuu (used=2152.3 KB / max=3584 KB) ===
  completedHash    keys=  0  size=    0.0 KB
  failedHash       keys=  0  size=    0.0 KB
  waitingHash      keys= 11  size=  148.2 KB
  eventsStream     keys=  1  size=    9.6 KB
  orphanHash       keys=  0  size=    0.0 KB
  metaAndIndexes   keys=  5  size=    0.4 KB
[RESCUE 3/4] Trang thai 5 job VIP: ["waiting","waiting","waiting","waiting","waiting"]
[RESCUE 4/4] Da xu ly thanh cong 6/6 job VIP: BK-VIP-1, BK-VIP-2, BK-VIP-3, BK-VIP-4, BK-VIP-5, BK-VIP-6-AFTER-RESCUE</div>

<p>Read those numbers like a detective. Before rescue, <code>used_memory</code> hit <code>3561.3 KB / 3584 KB</code> (total <code>used_memory</code> is higher than the sum of key sizes because it includes Redis's fixed server overhead — client buffers, Lua script cache, and jemalloc internal structures). Notice also what is inside <strong><code>waitingHash</code> (<code>keys=11</code>, <code>148.2 KB</code>)</strong>: those <code>11</code> keys are <strong>5 tiny VIP booking jobs + 6 bulky 24 KB <code>bulk-spam</code> jobs</strong> that landed right before the 7th spam job hit OOM (so the 6 spam jobs account for almost all of that <code>148.2 KB</code>, not the 5 VIP bookings!). Meanwhile, <code>completedHash</code> (<code>1028.7 KB</code>), <code>eventsStream</code> (<code>310.7 KB</code>), and <code>failedHash</code> (<code>172.4 KB</code>) are the real everyday bloat buckets (with our 8 synthetic <code>orphanHash</code> keys contributing <code>113.9 KB</code>). After writing the failed snapshot to <code>/tmp/labflow-failed-snapshot.json</code> and cleaning, <code>used_memory</code> drops by <strong>1.4 MB</strong> down to <code>2152.3 KB</code>, <code>eventsStream</code> shrinks from <code>310.7 KB</code> to <code>9.6 KB</code>, every VIP job stays untouched in <code>waiting</code>, and the queue immediately accepts and processes <strong>6/6 VIP jobs</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running <code>KEYS *</code> or <code>FLUSHDB</code> while Redis is sitting at 99% memory.</strong> Redis executes commands on a single main thread. Running <code>KEYS bull:*</code> over hundreds of thousands of job hashes freezes Redis, blocking API requests and worker commands — and if the block exceeds <code>lockDuration</code> (default <code>30 s</code>, renewed every <code>15 s</code>), worker locks expire and trigger stalled jobs and duplicate runs on top of your OOM incident! Meanwhile, <code>FLUSHDB</code> permanently wipes your live <code>waiting</code>, <code>delayed</code> (24-hour reminders), and scheduler metadata. Always audit with cursor-based <code>SCAN ... COUNT 100–200</code> and reclaim in bounded batches via <code>queue.clean(grace, limit, type)</code>, <code>trimEvents()</code>, or <code>UNLINK</code>.</p></div>

<h3>5. "What if…?", the attacker's angle, and lessons from real-world incidents</h3>
<h4>Three "What if…?" scenarios you will actually face</h4>
<ul>
  <li><strong>What if Redis is so completely full at 100% <code>maxmemory</code> that even <code>queue.clean()</code> fails with <code>OOM</code>?</strong> BullMQ's cleanup runs Lua scripts that occasionally need a few bytes of write/temp state. When truly wedged at 100%, you have two safe escape hatches: (1) issue direct non-blocking <code>UNLINK</code> commands on confirmed garbage keys (e.g., an old <code>:logs</code> key or a handful of <code>completed</code> hashes found via <code>SCAN</code>) because <code>UNLINK</code> frees memory without allocating new keys; or (2) if the host OS still has free RAM (verify with <code>free -m</code> first so you do not trigger Linux OOM killer <code>exit 137</code> — see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a>), temporarily bump <code>CONFIG SET maxmemory</code> by 10–15%, run batched <code>queue.clean()</code> + <code>trimEvents()</code>, and immediately lower <code>maxmemory</code> back to its safe budget.</li>
  <li><strong>What if an operator runs <code>queue.retryJobs({ state: 'failed' })</code> on 50,000 accumulated failed jobs at once?</strong> Moving 50,000 failed jobs straight back into <code>waiting</code> creates a self-inflicted <em>thundering herd</em> that starves brand-new user bookings and can re-trigger the exact downstream outage you just recovered from. Always inspect and group <code>failedReason</code> first, then replay in small, throttled batches (e.g., 200 jobs every few seconds) or route historical replays into a separate low-priority replay queue.</li>
  <li><strong>What if <code>waiting === 0</code> and <code>failed === 0</code>, yet Redis <code>used_memory</code> climbs steadily every week?</strong> Check the "invisible" storage corners: (1) <code>delayed</code> jobs scheduled far in the future or abandoned by removed features; (2) <code>waiting-children</code> parent jobs from <code>FlowProducer</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Lesson 5.1</a>) stuck forever because a child failed or was deleted manually; (3) unbounded <code>:logs</code> lists (missing <code>keepLogs</code>) or large <code>completed</code> / <code>:events</code> entries; and (4) only as a rare edge case if you previously ran an affected release such as BullMQ <code>v5.66.6</code>, orphaned job hashes (where <code>removeOrphanedJobs()</code> is a one-time migration helper, not a routine cron step).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap (Attacker's perspective) — Queue Flooding, Poison-Payload Amplification, and Replay Abuse.</strong> Attackers love queues that sit behind unprotected HTTP endpoints. First, by hammering a public endpoint like "resend verification email" or "export report", an attacker floods your shared queue with thousands of valid-looking jobs — starving real users' OTPs (Denial of Service via backlog bloat) while pumping large payloads or crashing jobs with 5 retries each to exhaust Redis <code>maxmemory</code>. Second, by firing parallel identical requests or replaying webhooks, an attacker tries to exploit missing <code>jobId</code> deduplication and missing database <code>UNIQUE</code> constraints to earn double credits or coupons. <strong>Four-layer defense:</strong> (1) rate-limit producers at the HTTP/IP/user edge <em>before</em> calling <code>queue.add()</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Lesson 5.2</a>); (2) isolate critical queues (OTP, booking confirm) from bulk queues (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>); (3) pass only compact IDs into Redis, never raw user blobs (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Lesson 1.3</a>); and (4) enforce idempotency at the database or payment provider (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>).</p></div>

<div class="note-ct">
  <p><strong>Real-world incidents worth remembering (verified sources &amp; structural analogies for queues):</strong> Note that the <code>cuongthai.com</code> and <code>GitLab.com</code> incidents below were CI/CD and database outages rather than BullMQ queue outages themselves — we study them because they exhibit the <em>exact same failure mechanics</em> and point directly to the guardrails your queues need.</p>
  <ul>
    <li><strong>cuongthai.com (19–20/08/2026 desktop release race &amp; 03/07, 06/07, 18/08/2026 VPS incidents):</strong> Multiple sessions triggered desktop releases concurrently, causing 11 version bumps in 4.5 hours — some versions were bumped and never published while one version was built <em>twice</em> on top of the same release. Key discovery: GitHub Actions <code>concurrency:</code> only <em>queues</em> runs; it does NOT deduplicate them. The fix was a single release script checking "no build in flight" and "version not yet published" plus a second guard inside the workflow itself. Likewise, on <code>18/08/2026</code> free disk space on the <strong>6 GB RAM</strong> VPS dropped to <code>1.8 GB</code> causing <code>no space left on device</code> mid-deploy, and earlier local Docker builds on that 6 GB RAM VPS hit OS OOM <code>exit 137</code>. <em>Queue takeaway:</em> queuing work is never deduplication (always add idempotency/state checks), and shared resource exhaustion cascades unless you isolate services, cap retention, and automate cleanup.</li>
    <li><strong>GitLab.com (31/01/2017 database outage — official postmortem on 10/02/2017):</strong> When an operator needed backups during an emergency, periodic <code>pg_dump</code> jobs had been failing silently due to a version mismatch and the alert emails were rejected by DMARC. <em>Queue takeaway:</em> never assume scheduled/maintenance jobs or failed-job alert pipelines are healthy just because notifications are quiet — monitor job failure counts, verify alert delivery end-to-end, and inspect live artifacts directly.</li>
    <li><strong>Stripe (official engineering blog, 2017 — <em>Designing robust and predictable APIs with idempotency</em>):</strong> Stripe documented why network timeouts make retries inevitable and shared a battle-tested pattern: persisting an <code>Idempotency-Key</code> alongside transactional state transitions so retries replay the recorded outcome safely instead of charging a customer twice.</li>
  </ul>
</div>

<h3>6. How companies handle this in production</h3>
<p>Mature backend and SRE teams do not rely on heroic 2 AM improvisation. They encode five operational habits directly into their repositories and runbooks:</p>
<ol>
  <li><strong>A 60-second read-only CLI cheat-sheet &amp; triage script:</strong> Every service repo ships an <code>ops:queue-triage</code> script (just like Demo 1 and Demo 3) plus a copy-pasteable list of safe <code>redis-cli</code> commands — explicitly banning <code>KEYS *</code> and <code>FLUSHDB</code>.</li>
  <li><strong>Separating Containment (Mitigate) from Root Fix:</strong> If SendGrid/SMTP goes down, an engineer pauses <em>only</em> the marketing/digest queue (leaving OTP and booking queues running with circuit breakers), restores user peace, and debugs the root cause in daylight.</li>
  <li><strong>Snapshot-before-delete discipline:</strong> No engineer is allowed to run <code>clean(..., 'failed')</code> or delete stuck jobs without first dumping a sample and grouped counts of <code>failedReason</code> to an incident ticket.</li>
  <li><strong>Throttled batch replays, never one-shot <code>retryJobs()</code> floods:</strong> Replaying thousands of failed jobs goes through a controlled loop that checks <code>waiting</code> depth before pushing the next batch.</li>
  <li><strong>Blameless postmortem with 4 mandatory lines:</strong> After every P1/P2 queue incident, the team records: (a) <em>First signal &amp; detection delay</em>, (b) <em>Root cause</em>, (c) <em>Automated guardrail added to code/CI</em> (e.g., <code>removeOnComplete</code> default, DB unique key, memory alert at 75%), and (d) <em>Runbook update</em>.</li>
</ol>

<p>Below are two practical production snippets. <em>(Note: these two blocks are reference templates not executed inside this lesson because they target a live terminal <code>redis-cli</code> session and a throttled ops replay script; the underlying BullMQ and Redis commands were verified live in Demos 1–3 above.)</em></p>

<pre><code class="language-bash"><span class="tok-comment"># Safe 60-second read-only redis-cli triage cheat-sheet (NO KEYS *, NO FLUSHDB)</span>
redis-cli INFO memory | grep -E "used_memory_human|maxmemory_human|maxmemory_policy|mem_fragmentation_ratio"
redis-cli INFO stats  | grep -E "evicted_keys|rejected_connections|instantaneous_ops_per_sec"

<span class="tok-comment"># Inspect BullMQ queue state lengths directly (O(1) commands)</span>
redis-cli LLEN  bull:labflow-notify:wait
redis-cli LLEN  bull:labflow-notify:paused
redis-cli LLEN  bull:labflow-notify:active
redis-cli ZCARD bull:labflow-notify:prioritized
redis-cli ZCARD bull:labflow-notify:delayed
redis-cli ZCARD bull:labflow-notify:waiting-children
redis-cli ZCARD bull:labflow-notify:failed
redis-cli ZCARD bull:labflow-notify:completed
redis-cli XLEN  bull:labflow-notify:events

<span class="tok-comment"># Sample keys safely with SCAN (never KEYS *) and measure one heavy key</span>
redis-cli SCAN 0 MATCH "bull:labflow-notify:*" COUNT 100
redis-cli MEMORY USAGE bull:labflow-notify:events SAMPLES 0</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Safe throttled replay script: paginates through ALL failed jobs (skipping non-matching ones)</span>
<span class="tok-comment">// (Reference template — not executed here; queue.getFailed / job.retry / getWaitingCount verified in BullMQ 5.81.6)</span>
async function safeBatchReplay(queue, { matchReason, batchSize = 50, maxWaiting = 200, pauseMs = 1000 }) {
  let replayed = 0;
  let start = 0;
  for (;;) {
    const waiting = await queue.getWaitingCount();
    if (waiting &gt; maxWaiting) {
      await new Promise((r) =&gt; setTimeout(r, pauseMs));
      continue;
    }
    const failedBatch = await queue.getFailed(start, start + batchSize - 1);
    if (failedBatch.length === 0) break;

    const eligible = failedBatch.filter((j) =&gt; (j.failedReason || '').includes(matchReason));
    for (const job of eligible) {
      await job.retry();
      replayed++;
    }
    <span class="tok-comment">// Retried jobs leave the failed set; advance start past only the non-matching jobs that stayed</span>
    start += failedBatch.length - eligible.length;
    if (eligible.length &gt; 0) {
      await new Promise((r) =&gt; setTimeout(r, pauseMs));
    }
  }
  return replayed;
}</code></pre>

<h3>7. What interviewers will ask</h3>
<ol>
  <li><strong>Intern / Fresher (OJT):</strong> <em>"At 2 AM, an alert says the email queue jumped from 50 to 40,000 waiting jobs. What is your very first step, and should you immediately double the worker containers?"</em>
    <ul>
      <li><strong>Model answer:</strong> Run read-only triage first before touching anything: check <code>getWorkersCount()</code>, <code>isPaused()</code>, <code>getRateLimitTtl()</code>, and sample <code>delayed</code>/<code>waiting</code> jobs. Do <em>not</em> blindly double workers — if the queue is paused or rate-limited, extra workers do nothing; if Postgres or SMTP is already overloaded, doubling workers creates a death spiral.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"If <code>workersCount === 0</code>, what are the top two reasons a Node worker container disappeared on a small VPS?"</em> → Unhandled exception / crash loop on bad config, or Linux OOM killer <code>exit 137</code> (memory leak or oversized payload).</li>
      <li><strong>Common mistake:</strong> Answering "blindly restart Redis" or "run <code>queue.drain()</code> to clear the alert". Restarting a <em>worker</em> gracefully is safe (and required when workers crashed, since in-flight jobs are reclaimed), whereas restarting <em>Redis</em> does not solve a backlog or OOM and can lose recent writes since the last RDB snapshot if AOF is disabled — while <code>queue.drain()</code> and <code>FLUSHDB</code> are what actually wipe live customer jobs permanently.</li>
    </ul>
  </li>
  <li><strong>Junior (1–2 years):</strong> <em>"A user got two identical confirmation emails even though the API sets <code>jobId: 'confirm-' + bookingId</code>. Give at least three possible causes and how you would tell them apart in Redis and logs."</em>
    <ul>
      <li><strong>Model answer:</strong> (1) <strong>Retry without idempotency</strong> (most common): attempt 1 already sent the email, then threw on a later step, so BullMQ retried attempt 2 (Redis shows <code>inRedis: true</code>, <code>attemptsMade &gt;= 2</code>, <code>stalledCounter: 0</code>). (2) <strong>Dedup lost via <code>removeOnComplete: true</code></strong>: the first job hash was deleted upon completion, so a retried request recreated the exact same <code>jobId</code> (Redis returns <code>getJob() === undefined</code> / <code>inRedis: false</code>). (3) <strong>Stalled re-execution</strong>: Worker 1 sent the email, then crashed or froze past <code>lockDuration</code>, so Worker 2 reclaimed the job (same <code>jobId</code>, <code>inRedis: true</code>, <code>stalledCounter &gt;= 1</code>). (4) A separate code path or duplicate cron/scheduler enqueued under a different <code>jobId</code> (mailer logs show two distinct <code>jobId</code>s).</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Why can both runs log <code>attempt: 1</code> in a stalled re-execution?"</em> → Because Worker 1 died before finishing or throwing, so BullMQ incremented <code>stalledCounter</code> rather than <code>attemptsMade</code> before handing the job to Worker 2.</li>
      <li><strong>Common mistake:</strong> Blaming "a Redis bug", assuming <code>jobId</code> guarantees exactly-once execution, or thinking a bare claim-before-send DB row solves external side effects without the at-most-once drop trade-off.</li>
    </ul>
  </li>
  <li><strong>Mid (2–3 years):</strong> <em>"BullMQ's Redis throws <code>OOM command not allowed when used memory &gt; 'maxmemory'</code>. How do you find what filled RAM and recover without losing any waiting or delayed jobs?"</em>
    <ul>
      <li><strong>Model answer:</strong> Verify <code>maxmemory_policy</code> is <code>noeviction</code> and inspect queue counts (<code>LLEN/ZCARD/XLEN</code>, including <code>prioritized</code> and <code>waiting-children</code>). Use cursor-based <code>SCAN</code> + <code>MEMORY USAGE ... SAMPLES 0</code> (never <code>KEYS *</code>) to locate the biggest bucket — in real production, almost always forgotten <code>completed</code>/<code>failed</code> jobs, bloated <code>:events</code> stream from large <code>returnvalue</code>s, unbounded <code>:logs</code>, or oversized payloads. Snapshot <code>failed</code> jobs to disk/object storage first, then reclaim in batches with <code>queue.clean()</code> and <code>queue.trimEvents()</code> (or direct <code>UNLINK</code> on confirmed garbage if Lua writes are blocked at 100%; note <code>removeOrphanedJobs()</code> is normally unnecessary and only for rare orphans from the BullMQ <code>v5.66.6</code> regression). Verify <code>waiting</code>/<code>delayed</code> jobs remain intact, account for producer rejections (<code>503</code> / outbox) and possible stalled duplicates from active jobs, and fix the root cause (<code>removeOnComplete</code>, lean ID-only payloads).</li>
      <li><strong>Follow-up "Why?":</strong> <em>"Why not switch Redis to <code>allkeys-lru</code> during the outage so writes succeed again?"</em> → Because <code>allkeys-lru</code> will evict BullMQ's internal state keys (<code>:wait</code>, <code>:meta</code>, <code>:id</code>, active job hashes), silently corrupting queues and losing live jobs.</li>
      <li><strong>Common mistake:</strong> Suggesting <code>KEYS *</code> to list keys or <code>FLUSHDB</code> to free RAM quickly.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years):</strong> <em>"A payment partner outage left 100,000 jobs in <code>failed</code>. Design a safe recovery process that replays them without starving live checkout traffic, causing duplicate charges, or blowing up Redis RAM."</em>
    <ul>
      <li><strong>Model answer:</strong> (1) Verify the partner is healthy and group the 100,000 jobs by <code>failedReason</code> and age — skip permanent errors (e.g., invalid card <code>400</code>) and expired business intents. (2) Confirm the worker processor checks an idempotency ledger/provider key before calling the partner. (3) Export a snapshot of eligible job IDs, then replay through a dedicated low-priority replay queue (or a throttled batch script capped by <code>maxWaiting</code> and rate limits) rather than dumping all 100,000 into the live <code>waiting</code> list at once. (4) Keep <code>removeOnComplete</code> tight and monitor Redis RAM, partner error rate, and live queue latency throughout the drain.</li>
      <li><strong>Follow-up "Why?":</strong> <em>"What if some of those failed jobs actually succeeded at the partner right before timing out?"</em> → That is why the worker must pass a deterministic idempotency key to the payment provider (or reconcile status via a lookup API before charging again).</li>
      <li><strong>Common mistake:</strong> Calling <code>queue.retryJobs()</code> unconditionally across all failed jobs without filtering permanent failures, throttling rate, or verifying idempotency.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three live incident labs:</strong> Make sure <code>redis-server</code> is on your <code>PATH</code> and Node.js is <strong>&ge; 22.13</strong> (Demo 2 uses built-in <code>node:sqlite</code> and may print a harmless <code>ExperimentalWarning</code>). From your project root (where <code>cong-cu/redis-tam.mjs</code> lives; otherwise start <code>redis-server --port 18645 --save "" --appendonly no</code> manually), run <code>node chay/job-9-3-su-co/01-chan-doan-hang-doi-phinh.mjs</code>, <code>02-dieu-tra-job-trung.mjs</code>, and <code>03-giai-cuu-redis-day.mjs</code>. Verify how <code>diagnoseQueueBacklog</code>, <code>investigateDuplicate</code>, and <code>auditQueueMemory</code> separate root causes automatically.</li>
    <li><strong>Extend Demo 1 with a 5th backlog scene (Producer Flood):</strong> In <code>chay/job-9-3-su-co/01-chan-doan-hang-doi-phinh.mjs</code>, add Scene E using a worker with <code>concurrency: 1</code> where each job sleeps <code>300ms</code> while the producer adds 10 jobs immediately. Call <code>diagnoseQueueBacklog(qE)</code> after <code>80ms</code> and confirm it outputs <code>THROUGHPUT_BOTTLENECK_OR_FLOOD</code> with <code>active=1</code> and <code>waiting &gt;= 8</code>.</li>
    <li><strong>Verify duplicate scheduler detection in Demo 2:</strong> In <code>chay/job-9-3-su-co/02-dieu-tra-job-trung.mjs</code>, call <code>upsertJobScheduler('nightly-a', { every: 60000 })</code> and <code>upsertJobScheduler('nightly-b', { every: 60000 })</code> on a test queue, then print <code>(await queue.getJobSchedulers()).map(s =&gt; s.id)</code> inside a triage check to verify how you spot duplicate schedulers in Redis before cleaning up with <code>removeJobScheduler</code>.</li>
    <li><strong>Add a <code>:logs</code> bloat bucket in Demo 3:</strong> In <code>chay/job-9-3-su-co/03-giai-cuu-redis-day.mjs</code>, call <code>await job.log('L'.repeat(2000))</code> 5 times inside the temporary worker without setting <code>keepLogs</code>, add a <code>logsList</code> bucket in <code>auditQueueMemory</code> (matching <code>suffix.endsWith(':logs')</code>), and verify that <code>queue.clean(0, 200, 'completed')</code> reclaims those <code>:logs</code> keys alongside the completed job hashes.</li>
  </ol>
  <p><strong>Done when:</strong> Scene E prints <code>[DIAGNOSIS] THROUGHPUT_BOTTLENECK_OR_FLOOD</code>; your Demo 2 scheduler check lists both <code>nightly-a</code> and <code>nightly-b</code>; and Demo 3 shows <code>logsList</code> dropping to <code>keys=0</code> after rescue while <code>6/6</code> VIP jobs still succeed.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ER Triage (Read-only first)</span><span class="v">Inspecting queue vital signs without mutating data or restarting processes until the root cause is confirmed.</span></div>
  <div class="kv"><span class="k">Differential diagnosis</span><span class="v">Distinguishing multiple root causes that share the same surface symptom (e.g., 5 reasons a queue backlog grows).</span></div>
  <div class="kv"><span class="k">Retry storm</span><span class="v">A feedback wave of failing jobs looping through <code>delayed</code> and hammering an already-struggling downstream service.</span></div>
  <div class="kv"><span class="k">Stalled re-execution</span><span class="v">A job whose lock expired after a worker crash or event-loop block, causing a second worker to pick it up with <code>stalledCounter &gt;= 1</code>.</span></div>
  <div class="kv"><span class="k">Dedup window loss</span><span class="v">Duplicate execution caused when <code>removeOnComplete: true</code> deletes a finished job hash, allowing BullMQ to accept the same <code>jobId</code> again.</span></div>
  <div class="kv"><span class="k">Orphaned job hash (rare)</span><span class="v">A Redis job key left unreferenced by any state set — rare (e.g., a regression from BullMQ <code>v5.66.6</code>); <code>queue.removeOrphanedJobs()</code> is a one-time cleanup helper, not needed in normal operation.</span></div>
  <div class="kv"><span class="k">Safe containment</span><span class="v">Short-term emergency action (resume paused queue, pause bulk queue, snapshot + batch clean) that restores stability without losing live jobs.</span></div>
  <div class="kv"><span class="k">Throttled replay</span><span class="v">Moving filtered <code>failed</code> jobs back to <code>waiting</code> in small, paced batches so recovery does not starve live traffic.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Treat every queue alarm like <strong>ER triage</strong>: read vital signs first (<code>getJobCounts</code>, <code>getWorkersCount</code>, <code>isPaused</code>, <code>getRateLimitTtl</code>, <code>INFO memory</code>) before restarting anything or scaling workers.</li>
  <li>A growing backlog hides at least <strong>five distinct diseases</strong> (<code>QUEUE_PAUSED</code>, <code>NO_ACTIVE_WORKERS</code>, <code>RATE_LIMITED</code>, <code>RETRY_STORM</code>, and <code>THROUGHPUT_BOTTLENECK_OR_FLOOD</code>) — scaling workers blindly makes downstream outages worse.</li>
  <li>To unmask duplicate jobs, correlate side-effect logs with Redis job hashes: multiple <code>jobId</code>s ⇒ producer double-enqueue or duplicate scheduler; same <code>jobId</code> missing from Redis (<code>!inRedis</code>) ⇒ <code>removeOnComplete: true</code> erased dedup history; same <code>jobId</code> still in Redis with <code>attemptsMade &gt;= 2</code> ⇒ non-idempotent retry after throwing post-send; same <code>jobId</code> with <code>stalledCounter &gt;= 1</code> (even when both logs show <code>attempt: 1</code>!) ⇒ stalled re-run.</li>
  <li>A BullMQ <code>jobId</code> only deduplicates while its hash remains in Redis — and a bare claim-before-send DB row trades at-least-once for at-most-once (crash between claim and send drops the email). For external side effects, use provider idempotency keys or a <code>sending</code>→<code>sent</code> state machine with reconciliation.</li>
  <li>When a <code>noeviction</code> Redis hits <code>OOM</code>, never run <code>KEYS *</code> or <code>FLUSHDB</code>: audit with <code>SCAN</code> + <code>MEMORY USAGE</code>, snapshot <code>failed</code> jobs to disk/storage first, then reclaim everyday bloat (<code>completed</code>, <code>:events</code> via <code>trimEvents</code>, <code>:logs</code>, backed-up <code>failed</code>; <code>removeOrphanedJobs</code> only for rare <code>v5.66.6</code> regression orphans) while preserving live <code>waiting</code>/<code>delayed</code> work — and handle rejected producer writes (<code>503</code>/outbox) plus possible stalled duplicates from active jobs.</li>
  <li>Next up: turn everything you have built and diagnosed across Chapters 0–9 into sharp, structured answers in <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Lesson 9.4 (Interview questions on queues)</a>, then put your testing, tracing, and incident playbook to the test in <a href="/courses/background-jobs/learn?lessonSlug=job-9-5-lab">Lab 9.5</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for queue getters, cleaning, stalled job recovery, rate limiting, and production Redis configuration.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Code (GitHub)</span><span class="lc-sub">Inspect the exact Lua scripts and Queue/Worker methods (such as <code>clean</code>, <code>trimEvents</code>, and <code>getRateLimitTtl</code>) in BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Authoritative command guide for <code>SCAN</code>, <code>MEMORY USAGE</code>, <code>INFO memory</code>, <code>UNLINK</code>, and <code>maxmemory-policy noeviction</code>.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency</span><span class="lc-sub">Classic real-world engineering write-up on why retries cause duplicates and how persistent idempotency keys eliminate double execution.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">A transparent production postmortem showing why silent background backup failures and unverified alert channels turn incidents into disasters.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3 · Test và gỡ lỗi hệ bất đồng bộ</span>
<h2>Sự cố hàng đợi kinh điển: quy trình chẩn đoán trong 5 phút cho hàng đợi phình, job trùng và Redis đầy</h2>
<p class="lead">Hai giờ sáng, điện thoại bạn rung lên với một trong ba cơn ác mộng kinh điển nhất của hệ thống chạy nền trên <strong>LabFlow Notify</strong>: email xác nhận đặt phòng chậm tận 30 phút, một sinh viên nhận hai email xác nhận giống hệt nhau, hoặc API Express đột ngột trả <code>500</code> kèm lỗi <code>OOM command not allowed when used memory &gt; 'maxmemory'</code>. Hoảng loạn khởi động lại Redis bừa bãi không giải quyết được OOM (và có thể mất phần ghi sau lần snapshot RDB cuối nếu không bật AOF), còn gõ lệnh phá huỷ như <code>FLUSHDB</code> hay <code>queue.drain()</code> sẽ biến một sự cố cứu được thành mất sạch dữ liệu khách hàng. Trong bài này, bạn sẽ xây dựng <strong>quy trình chẩn đoán chỉ-đọc trong 5 phút (5-minute triage playbook)</strong> cho BullMQ 5 trên Redis: phân biệt 5 nguyên nhân hoàn toàn khác nhau đằng sau một biểu đồ hàng đợi phình, truy tìm 4 thủ phạm gây job chạy trùng (gồm retry sau khi đã gửi và ca stalled cải trang dưới số lần thử lại), soi bộ nhớ Redis an toàn bằng <code>SCAN</code> + <code>MEMORY USAGE</code>, và giải cứu Redis đầy mà không làm mất job đang chờ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Redis 12.2 (Bảy hình dáng hỏng hóc, và cách phân biệt chúng)</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Redis 12.1 (Năm phút đầu của một sự cố Redis)</a> và <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">Gỡ lỗi có phương pháp 10.1 (Luật vàng: chỉ đọc trước, không dừng production, không sửa tay dữ liệu)</a>: bảy dạng lỗi ở tầng máy chủ Redis nói chung (nghẹt CPU, trễ fork lưu đĩa, rớt mạng, bão đẩy khoá) và kỷ luật luôn đọc-trước-khi-sửa trên production. Bài này không lặp lại phần khám máy chủ Redis tổng quát — thay vào đó, ta đi sâu 100% vào <strong>khám nghiệm sự cố ở tầng hàng đợi BullMQ 5</strong>: tách bạch 5 nguyên nhân hàng đợi phình, bắt sống thủ phạm job trùng qua đối chiếu Redis + CSDL, và dọn rác giải phóng RAM Redis an toàn mà vẫn bảo toàn mọi job sống.</p></div>
<p>Bài học này đưa toàn bộ kiến thức các chương trước vào tình huống cấp cứu thật: vòng đời job (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>), job treo và lock (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>), tính luỹ đẳng và chống trùng (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>), giám sát chỉ số (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>), bộ nhớ Redis &amp; <code>noeviction</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a>) và mã tương quan (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>). Đồng thời bài mở đường trực tiếp cho <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Bài 9.4 (Câu hỏi phỏng vấn về hàng đợi)</a> và buổi diễn tập sự cố ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-3-van-hanh">Bài 10.3</a>.</p>

<h3>1. Phòng cấp cứu cho hàng đợi: quy trình chẩn đoán 4 bước và bảng phân biệt ba sự cố kinh điển</h3>
<p>Hãy tưởng tượng trực ca sự cố hàng đợi giống như <strong>khoa cấp cứu bệnh viện (ER triage — phân loại và chẩn đoán cấp cứu)</strong>. Một bệnh nhân vào cửa với cơn sốt cao — sốt chỉ là <em>triệu chứng bên ngoài</em>, không phải tên bệnh. Sốt có thể do cúm siêu vi, nhiễm khuẩn, hoặc dị ứng thuốc. Bác sĩ cấp cứu giỏi không bao giờ đẩy bệnh nhân lên bàn mổ hay kê kháng sinh đại trước khi đo sinh hiệu. Trong BullMQ cũng vậy: "hàng đợi có 15.000 job đang chờ" mới chỉ là cơn sốt. Vội vàng nhân đôi số worker hay chạy <code>queue.drain()</code> trước khi đo sinh hiệu chẳng khác nào mổ mà chưa chụp phim.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 0–60 giây</span><span class="lz-t">Đo sinh hiệu chỉ-đọc</span><span class="lz-d">Chạy các lệnh không làm thay đổi dữ liệu trước: <code>getJobCounts()</code>, <code>getWorkersCount()</code>, <code>isPaused()</code>, <code>getRateLimitTtl()</code> và <code>INFO memory</code> của Redis. Tuyệt đối chưa sửa hay restart.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 1–3 phút</span><span class="lz-t">Chẩn đoán phân biệt</span><span class="lz-d">Lấy mẫu 5–10 job ở trạng thái đang phình (<code>waiting</code>, <code>delayed</code>, <code>failed</code>) và đối chiếu log qua <code>correlationId</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>) để chốt đúng cơ chế gây lỗi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 3–5 phút</span><span class="lz-t">Cầm máu an toàn (Containment)</span><span class="lz-d">Chặn thiệt hại mà không làm mất đơn thật của người dùng: <code>resume()</code> hàng đợi bị pause nhầm, sao lưu snapshot job lỗi trước khi dọn, cắt stream phình, hoặc bóp producer đang gửi bão.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · Hậu sự cố</span><span class="lz-t">Vá tận gốc &amp; gắn chốt phòng</span><span class="lz-d">Đẩy bản vá vĩnh viễn vào mã/cấu hình (khoá idempotency, giới hạn <code>removeOnComplete</code>, cầu dao ngắt, cảnh báo sớm) và viết hậu kiểm (postmortem) để 2 giờ sáng hôm sau không lặp lại.</span></div>
</div>

<p>Trước khi đi sâu vào từng sự cố với kịch bản chạy thật, hãy đặt 3 dạng sự cố kinh điển cạnh nhau để không bao giờ nhầm dấu vân tay của chúng:</p>

<table>
  <thead>
    <tr>
      <th>Sự cố kinh điển</th>
      <th>Người dùng / cảnh báo báo gì</th>
      <th>Dấu vân tay trong BullMQ &amp; Redis</th>
      <th>Nguyên nhân gốc hay gặp nhất</th>
      <th>TUYỆT ĐỐI KHÔNG làm vội</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>1. Hàng đợi phình (Queue Backlog)</strong></td>
      <td>Email/thông báo tới chậm 10–60 phút; cảnh báo <code>oldest_waiting_seconds</code> kêu.</td>
      <td><code>waiting</code>, <code>paused</code> hoặc <code>delayed</code> tăng liên tục trong khi tốc độ <code>completed/phút</code> tụt hoặc nhỏ hơn tốc độ <code>add/phút</code>.</td>
      <td>Worker chết (<code>0</code> kết nối), quên sau khi <code>pause()</code>, dính giới hạn tần suất / đích cuối chậm, bão thử lại trong <code>delayed</code>, hoặc producer đẻ vòng lặp.</td>
      <td>KHÔNG tăng gấp 5 số worker ngay (có thể đánh sập Postgres/SMTP) và KHÔNG gọi <code>queue.drain()</code> (xoá mất đơn thật của khách).</td>
    </tr>
    <tr>
      <td><strong>2. Job chạy trùng (Duplicate Jobs)</strong></td>
      <td>Khách nhận 2 email xác nhận, 2 mã OTP, hoặc bị trừ tiền / ghi sổ hai lần.</td>
      <td>Có 2 dòng tác vụ cho cùng 1 mã nghiệp vụ: 2 <code>jobId</code> khác nhau, 1 <code>jobId</code> biến mất khỏi Redis, 1 <code>jobId</code> có <code>attemptsMade &gt;= 2</code>, hoặc 1 <code>jobId</code> có <code>stalledCounter &gt;= 1</code>.</td>
      <td>Thiếu <code>jobId</code>/chống trùng ở producer (hoặc cron trùng), bật <code>removeOnComplete: true</code> làm mất lịch sử chống trùng, worker ném lỗi sau khi đã gửi ngoài (retry thiếu luỹ đẳng), hoặc worker sập/treo event loop gây stalled chạy lại.</td>
      <td>KHÔNG tắt retry toàn cục (sẽ bắt đầu mất việc thật khi mạng chập chờn); phải sửa chống trùng VÀ dùng idempotency key của đối tác hoặc máy trạng thái + đối soát (không có exactly-once phân tán).</td>
    </tr>
    <tr>
      <td><strong>3. Redis đầy bộ nhớ (OOM)</strong></td>
      <td>API trả lỗi <code>500</code>; producer ghi log <code>OOM command not allowed when used memory &gt; 'maxmemory'</code>.</td>
      <td><code>used_memory</code> &approx; <code>maxmemory</code> (khi dùng <code>noeviction</code>), hoặc <code>evicted_keys &gt; 0</code> kèm trạng thái hàng đợi hỏng lung tung (nếu lỡ để <code>allkeys-lru</code>!).</td>
      <td>Quên đặt <code>removeOnComplete</code> / <code>removeOnFail</code>, nhét payload hoặc <code>returnvalue</code> quá lớn làm phình Hash lẫn stream <code>:events</code>, hoặc <code>job.log()</code> không giới hạn.</td>
      <td>KHÔNG chạy <code>KEYS *</code> (chặn luồng đơn Redis gây nghẹt API/worker — và nếu chặn vượt quá <code>lockDuration</code>, mặc định 30 giây, mới gây bão stalled chạy trùng) và TUYỆT ĐỐI KHÔNG chạy <code>FLUSHDB</code> / <code>FLUSHALL</code>.</td>
    </tr>
  </tbody>
</table>

<h3>2. Sự cố 1 — Hàng đợi phình to (Queue Backlog): năm căn bệnh khác nhau sau cùng một biểu đồ</h3>
<p>Khi thấy <code>waiting: 25.000</code> trên Bull Board (<a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>), phản xạ đầu tiên của hầu hết lập trình viên mới đi làm là: <em>"Bật thêm worker ngay!"</em> Hãy xem phản xạ đó thật sự làm gì trên từng nhánh dưới đây: thêm worker <strong>chỉ có ích ở Nhánh 5 khi tốc độ vào vượt sức xử lý và dịch vụ đích còn khoẻ</strong>. Nó <strong>làm trầm trọng thêm Nhánh 4 (bão retry) và tình huống dịch vụ đích chậm</strong> vì nhân lên lượng lỗi/kết nối CSDL; <strong>hoàn toàn vô ích ở Nhánh 1 (hàng đang pause) và Nhánh 3 (đang bị rate limit)</strong>; còn ở <strong>Nhánh 2 (<code>workersCount === 0</code>)</strong> việc cần làm là tìm nguyên nhân crash và khởi động lại worker thay vì tăng bản sao mù quáng. Hãy luôn đi theo cây quyết định 5 nhánh dưới đây từ trên xuống dưới:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm <code>await queue.isPaused()</code> → Hàng đợi có đang bị tạm dừng không?</div><div class="lz-nsub">Worker vẫn sống (<code>workersCount &gt; 0</code>), <code>active === 0</code>, còn job dồn sang ngăn <code>paused</code> thay vì <code>waiting</code>. Hay xảy ra khi có người bấm Pause trên Bull Board lúc bảo trì rồi quên bật lại. Xác nhận dịch vụ đích khoẻ rồi gọi <code>queue.resume()</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm <code>await queue.getWorkersCount()</code> → Có worker nào đang nối Redis không?</div><div class="lz-nsub"><code>workersCount === 0</code> và <code>active === 0</code> trong khi <code>waiting</code> tăng vọt. Soi ngay <code>docker compose ps</code>, mã chết OOM <code>exit 137</code> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a>), sai địa chỉ/mật khẩu Redis, hoặc worker đang vòng lặp crash khi khởi động rồi khởi động lại worker sau khi sửa.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm <code>await queue.getRateLimitTtl()</code> → Có đang bị bóp tốc độ (rate limit) không?</div><div class="lz-nsub">Nếu TTL &gt; 0 ms (giá trị <code>-2</code> nghĩa là không có khoá giới hạn), BullMQ đang chủ động hãm worker do cấu hình <code>limiter</code> hoặc lệnh <code>queue.rateLimit(ms)</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>). Thêm worker lúc này không chạy nhanh hơn một chút nào mà chỉ tốn thêm kết nối Redis.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Lấy mẫu <code>queue.getDelayed(0, 9)</code> → Ngăn <code>delayed</code> có đang giấu "Bão thử lại" (Retry Storm)?</div><div class="lz-nsub">Job lỗi rất nhanh (vd SMTP trả 421 hay DB timeout), bị đẩy vào <code>delayed</code> chờ backoff rồi quay lại lỗi tiếp. Soi xem <code>attemptsMade &gt;= 1</code> và gom nhóm theo <code>failedReason</code>: nếu 9 trên 10 job có chung một chuỗi lỗi, dịch vụ đích đang sập chứ không phải thiếu worker.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Soi tuổi job <code>active</code>, tốc độ hoàn thành và tốc độ vào → Treo slot, đích chậm hay Producer nổi bão?</div><div class="lz-nsub">Worker sống, không pause, không rate limit và <code>active</code> đầy cứng. Tách rõ 3 tình huống con: (a) <strong>Job <code>active</code> bị treo chiếm kín mọi slot concurrency</strong> — <code>active</code> đầy mà <code>completed/phút === 0</code>; hãy gọi <code>await queue.getActive(0, 9)</code> và kiểm tra <code>Date.now() - job.processedOn</code>. Nếu các job đang chạy có <code>processedOn</code> cách đây hàng phút, nguyên nhân là lời gọi HTTP/SMTP thiếu timeout hoặc tác vụ CPU chặn event loop (phòng bằng timeout rõ ràng / <code>AbortController</code> và giới hạn thời gian mỗi job — <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Bài 2.4</a>). (b) <strong>Dịch vụ đích chậm</strong> — job vẫn xong nhưng <code>processingMs</code> tăng 10 lần; đi tối ưu SQL/API thay vì tăng worker. (c) <strong>Tốc độ vào vượt sức xử lý (bão producer hoặc tăng trưởng thật)</strong> — kiểm vòng lặp lỗi/spam trước; chỉ tăng worker khi lưu lượng hợp lệ và dịch vụ đích còn chịu tải tốt.</div></div></div>
</div>

<h4>Chạy thử từng bước — Demo 1: Script khám nghiệm chỉ-đọc bắt sống 4 hiện trường hàng đợi phình</h4>
<p><strong>Yêu cầu môi trường trên máy bạn cho cả 3 demo:</strong> đã cài <code>bullmq</code> và <code>ioredis</code>, có lệnh <code>redis-server</code> trên <code>PATH</code>, và dùng <strong>Node.js &ge; 22.13</strong> (Demo 2 dùng <code>node:sqlite</code> tích hợp sẵn không cần cờ; trên Node 22.x có thể in cảnh báo <code>ExperimentalWarning: SQLite is an experimental feature</code> nhưng hoàn toàn bình thường). Các tệp demo import hàm hỗ trợ nhỏ của repo là <code>cong-cu/redis-tam.mjs</code> (<code>batRedisTam(port, extraArgs)</code>) — hàm này chỉ tự bật một tiến trình <code>redis-server --port &lt;port&gt; --bind 127.0.0.1 --save "" --appendonly no</code> độc lập rồi tắt sạch trong <code>finally</code>. Nếu bạn chép mã ra ngoài repo, chỉ cần tự chạy <code>redis-server --port 18645 --save "" --appendonly no</code> (riêng Demo 3 thêm <code>--maxmemory 3584kb --maxmemory-policy noeviction</code>) rồi trỏ <code>connection</code> tới đúng cổng đó.</p>
<p>Toàn bộ demo trong bài chạy thật trên BullMQ <code>5.81.6</code> và Redis <code>8.2.2</code> (đo trên máy soạn macOS arm64, Node <code>v26.8.1</code>). Trong tệp <code>chay/job-9-3-su-co/01-chan-doan-hang-doi-phinh.mjs</code>, ta viết hàm chỉ-đọc <code>diagnoseQueueBacklog(queue)</code> và chạy thử trên 4 hiện trường sự cố tách biệt của LabFlow Notify — sau đó cấp cứu Hiện trường A bằng <code>queue.resume()</code>. Lưu ý cách dựng <strong>Hiện trường C</strong>: script gọi thủ công <code>await qC.rateLimit(3000)</code> (kèm <code>limiter</code> trên worker) để giả lập tình huống thực tế khi worker nhận mã HTTP <code>429</code> từ SMTP rồi tự bóp tốc độ hàng đợi bằng <code>queue.rateLimit(ms)</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-3-su-co/01-chan-doan-hang-doi-phinh.mjs (trích: hàm khám nghiệm chỉ-đọc)</span>
<span class="tok-comment">// Khám nghiệm chỉ-đọc: tuyệt đối không sửa hay xoá job</span>
async function diagnoseQueueBacklog(queue) {
  const [counts, workersCount, paused, rateLimitTtl, globalConcurrency] =
    await Promise.all([
      queue.getJobCounts(
        'waiting', 'paused', 'prioritized', 'active', 'delayed', 'failed', 'completed',
      ),
      queue.getWorkersCount(),
      queue.isPaused(),
      queue.getRateLimitTtl(),
      queue.getGlobalConcurrency(),
    ]);

  const readyBacklog =
    (counts.waiting || 0) + (counts.paused || 0) + (counts.prioritized || 0);
  const [oldestWaiting, activeSample, delayedSample] = await Promise.all([
    queue.getWaiting(0, 0),
    queue.getActive(0, 9),
    queue.getDelayed(0, 9),
  ]);

  const now = Date.now();
  const oldestActiveMs = activeSample.reduce(
    (max, j) =&gt; Math.max(max, j.processedOn ? now - j.processedOn : 0),
    0,
  );
  const retryingDelayed = delayedSample.filter((j) =&gt; (j.attemptsMade || 0) &gt;= 1);
  const topReasons = {};
  for (const j of retryingDelayed) {
    const key = j.failedReason || 'unknown';
    topReasons[key] = (topReasons[key] || 0) + 1;
  }

  let diagnosis = 'HEALTHY';
  let nextStep = 'Không cần can thiệp.';

  if (paused &amp;&amp; readyBacklog &gt; 0) {
    diagnosis = 'QUEUE_PAUSED';
    nextStep = 'Kiểm tra ai/script nào đã pause hàng đợi; xác nhận đích cuối khoẻ rồi gọi queue.resume().';
  } else if (workersCount === 0 &amp;&amp; readyBacklog &gt; 0) {
    diagnosis = 'NO_ACTIVE_WORKERS';
    nextStep = 'Kiểm tra container/tiến trình worker (docker compose ps, log crash/OOM exit 137) và khởi động lại worker.';
  } else if (rateLimitTtl &gt; 0 &amp;&amp; (readyBacklog &gt; 0 || (counts.delayed || 0) &gt; 0)) {
    diagnosis = 'RATE_LIMITED';
    nextStep = 'Hàng đợi đang bị bóp tốc độ (limiter hoặc queue.rateLimit). KHÔNG tăng worker mù quáng; kiểm tra hạn mức API bên thứ ba.';
  } else if (retryingDelayed.length &gt;= 3) {
    diagnosis = 'RETRY_STORM';
    nextStep = 'Nhiều job đang kẹt vòng lặp retry trong delayed. Kiểm tra lỗi chung (failedReason) và tình trạng dịch vụ đích trước khi xả lại.';
  } else if (readyBacklog &gt; 0 &amp;&amp; (counts.active || 0) &gt; 0) {
    diagnosis = 'THROUGHPUT_BOTTLENECK_OR_FLOOD';
    nextStep = 'Kiểm tra job active cũ (processedOn) xem có treo slot thiếu timeout không; so tốc độ add() với tốc độ xử lý và độ trễ DB/SMTP trước khi tăng concurrency.';
  }

  return { queue: queue.name, counts, workersCount, paused, rateLimitTtl, globalConcurrency, oldestActiveMs, retryingInSample: retryingDelayed.length, topReasons, diagnosis, nextStep };
}</code></pre>

<p>Chạy <code>node chay/job-9-3-su-co/01-chan-doan-hang-doi-phinh.mjs</code> (kết quả một lần chạy thật trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2; con số <code>rateLimitTtlMs</code> trên máy bạn sẽ chênh vài chục mili-giây theo thời điểm chạy):</p>
<div class="out">=== Hien truong A: Queue bi pause nham ===
[TRIAGE] queue=labflow-inc-paused workers=1 paused=true rateLimitTtlMs=-2
[COUNTS] waiting=0 paused=6 active=0 delayed=0 failed=0 completed=0
[DIAGNOSIS] QUEUE_PAUSED -&gt; Kiểm tra ai/script nào đã pause hàng đợi; xác nhận đích cuối khoẻ rồi gọi queue.resume().
[MITIGATED A] Sau queue.resume(): waiting=0 paused=0 completed=6

=== Hien truong B: Mat het worker ===
[TRIAGE] queue=labflow-inc-noworker workers=0 paused=false rateLimitTtlMs=-2
[COUNTS] waiting=8 paused=0 active=0 delayed=0 failed=0 completed=0
[DIAGNOSIS] NO_ACTIVE_WORKERS -&gt; Kiểm tra container/tiến trình worker (docker compose ps, log crash/OOM exit 137) và khởi động lại worker.

=== Hien truong C: Bi bop rate limit (gia lap SMTP 429 qua queue.rateLimit) ===
[TRIAGE] queue=labflow-inc-ratelimit workers=1 paused=false rateLimitTtlMs=2848
[COUNTS] waiting=5 paused=0 active=0 delayed=0 failed=0 completed=0
[DIAGNOSIS] RATE_LIMITED -&gt; Hàng đợi đang bị bóp tốc độ (limiter hoặc queue.rateLimit). KHÔNG tăng worker mù quáng; kiểm tra hạn mức API bên thứ ba.

=== Hien truong D: Bao retry trong delayed ===
[TRIAGE] queue=labflow-inc-retrystorm workers=1 paused=false rateLimitTtlMs=-2
[COUNTS] waiting=0 paused=0 active=0 delayed=6 failed=0 completed=0
[DELAYED_SAMPLE] retrying=6 reasons={"SMTP 421 Service temporarily unavailable":6}
[DIAGNOSIS] RETRY_STORM -&gt; Nhiều job đang kẹt vòng lặp retry trong delayed. Kiểm tra lỗi chung (failedReason) và tình trạng dịch vụ đích trước khi xả lại.</div>

<p>Hãy soi kỹ Hiện trường A và Hiện trường D trong output trên. Ở Hiện trường A, <code>waiting</code> bằng <code>0</code> trong khi <code>paused</code> là <code>6</code> — nếu hệ thống cảnh báo của bạn chỉ nhìn mỗi cột <code>waiting</code> (quên cộng <code>paused</code>, cái bẫy đã nhắc ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-1-giam-sat">Bài 8.1</a>), bảng điều khiển sẽ xanh mướt trong lúc đơn đặt phòng của sinh viên bị đóng băng hoàn toàn! Còn ở Hiện trường D, cả <code>waiting=0</code> lẫn <code>failed=0</code> vì 6 job vẫn đang quay vòng retry trong <code>delayed</code> do chưa dùng hết <code>attempts: 5</code>. Chỉ cần lấy mẫu <code>getDelayed(0, 9)</code> và lọc <code>attemptsMade &gt;= 1</code>, bạn phân biệt được ngay đâu là job hẹn nhắc lịch 24 giờ hợp lệ (<code>attemptsMade === 0</code>), đâu là bão retry đang âm thầm đốt hệ thống.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Thấy hàng đợi phình liền tăng gấp 5 lần worker hoặc gõ <code>queue.drain()</code>.</strong> Khi cổ chai thật nằm ở câu SQL PostgreSQL chậm hoặc máy chủ SMTP đang trả <code>421/429</code>, việc nhân 5 lần số worker sẽ mở gấp 5 kết nối CSDL và bắn gấp 5 yêu cầu lỗi sang SMTP — tạo thành <em>vòng xoáy chết (death spiral)</em> kéo sập luôn cả API phục vụ người dùng. Tệ hơn nữa, lệnh <code>queue.drain()</code> xoá trắng toàn bộ job đang chờ trong nháy mắt mà không sao lưu. Luôn chạy khám nghiệm chỉ-đọc trước; chỉ mở rộng worker khi <code>workersCount &gt; 0</code>, <code>paused === false</code>, <code>rateLimitTtl &lt; 0</code>, dịch vụ đích vẫn nhanh bình thường và tốc độ đẩy vào thật sự vượt sức xử lý hiện tại.</p></div>

<h3>3. Sự cố 2 — Job chạy trùng (Duplicate Execution): truy tìm bốn thủ phạm từ dấu vết Redis và CSDL</h3>
<p>Ở <a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Chương 3</a>, bạn đã hiểu vì sao hàng đợi chỉ đảm bảo giao <em>ít nhất một lần (at-least-once)</em>, cách viết job luỹ đẳng (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>) và chống trùng trong BullMQ (<a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">Bài 3.3</a>). Giờ hãy đổi vai sang <strong>điều tra viên sau sự cố (post-incident forensics)</strong>: một sinh viên nhắn báo lỗi <em>"LabFlow gửi cho mình 2 email xác nhận giống hệt nhau cho đơn BK-881"</em> (hoặc nghiêm trọng hơn: khách bị trừ tiền 2 lần). Làm sao bạn chứng minh được <em>chính xác thủ phạm nào</em> đã gây trùng để vá đúng lỗ hổng thay vì đoán mò?</p>

<p>Bạn chỉ cần đối chiếu đúng ba manh mối: <strong>nhật ký tác động thật</strong> (bảng email đã gửi / sổ giao dịch thanh toán), <strong>khoá Hash job trong Redis</strong> (<code>queue.getJob(jobId)</code>), và <strong>danh sách lịch chạy</strong> (<code>queue.getJobSchedulers()</code>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Manh mối 1</span><span class="lz-t">Nhiều <code>jobId</code> khác nhau → <code>PRODUCER_DOUBLE_ENQUEUE</code></span><span class="lz-d">Có 2 <code>jobId</code> khác nhau cho cùng 1 <code>bookingId</code>? Producer đã đẩy 2 lần mà không đặt <code>jobId</code> cố định hay <code>deduplication</code> (bấm đúp, webhook gửi lại) — hoặc có 2 cron/scheduler bắn trùng đúng một giây (soi thêm <code>queue.getJobSchedulers()</code> &amp; <code>workerId</code>, <a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">Bài 4.1</a>).</span></div>
  <div class="lz-step"><span class="lz-k">Manh mối 2</span><span class="lz-t">Cùng <code>jobId</code>, <code>!inRedis</code> → <code>DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE</code></span><span class="lz-d">Cả hai dòng đều ghi <code>confirm-BK-DUP-02</code> và <code>queue.getJob(id)</code> trả <code>undefined</code> (<code>inRedis: false</code>)? Do <code>removeOnComplete: true</code> đã xoá khoá Hash job 1, khiến lần <code>add()</code> sau được tạo lại đúng <code>jobId</code> đó! (Nếu job còn trong Redis thì <code>add()</code> cùng <code>jobId</code> sẽ bị BullMQ từ chối.)</span></div>
  <div class="lz-step"><span class="lz-k">Manh mối 3</span><span class="lz-t">Cùng <code>jobId</code>, <code>attemptsMade &gt;= 2</code> → <code>RETRY_WITHOUT_IDEMPOTENCY</code></span><span class="lz-d">Nguyên nhân hay gặp nhất ngoài thực tế: job vẫn còn trong Redis (<code>inRedis: true</code>, <code>stalledCounter: 0</code>, <code>attemptsMade &gt;= 2</code>). Lượt 1 đã gửi xong email rồi mới ném lỗi ở bước sau (vd ghi CSDL timeout), nên BullMQ chạy lại lượt 2 và gửi thêm lần nữa!</span></div>
  <div class="lz-step"><span class="lz-k">Manh mối 4</span><span class="lz-t">Cùng <code>jobId</code>, <code>stalledCounter &gt;= 1</code> → <code>STALLED_REEXECUTION</code></span><span class="lz-d">Worker 1 đã thực hiện tác vụ (gửi xong email), rồi sập đột ngột (OOM <code>exit 137</code>) hoặc bị tác vụ CPU chặn event loop quá <code>lockDuration</code>. Worker 2 thu hồi job treo và chạy lại lần 2 — dù cả hai lượt đều có thể ghi <code>attempt: 1</code>!</span></div>
</div>

<h4>Chạy thử từng bước — Demo 2: Tái hiện và vạch mặt đủ 4 thủ phạm chạy trùng, và đánh đổi của chốt claim-trước-khi-gửi</h4>
<p>Trong tệp <code>chay/job-9-3-su-co/02-dieu-tra-job-trung.mjs</code> (yêu cầu <strong>Node.js &ge; 22.13</strong> cho <code>node:sqlite</code> tích hợp sẵn), ta mô phỏng máy chủ gửi mail bằng bảng <code>sent_emails</code> trong bộ nhớ và viết bộ điều tra <code>investigateDuplicate(bookingId, queue)</code> đối chiếu từng dòng SQLite với trạng thái sống của job trong Redis. Script tái hiện đủ cả <strong>4 thủ phạm</strong> — bao gồm <code>BK-DUP-03</code> (gửi mail xong rồi <code>throw</code> gây retry lặp) và <code>BK-DUP-04</code> (giết Worker 1 giữa chừng bằng <code>worker.close(true)</code> gây stalled chạy lại) — rồi chạy đối chứng chốt claim-trước-khi-gửi <code>PRIMARY KEY (booking_id, mail_type)</code> trên cả ca đẩy trùng (<code>BK-SAFE-05</code>) lẫn ca stalled (<code>BK-SAFE-06-STALL</code>):</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-3-su-co/02-dieu-tra-job-trung.mjs (trích: hàm phân loại thủ phạm + cấu hình demo)</span>
<span class="tok-comment">// CHỈ ĐỂ DEMO cho chạy xong dưới 2 giây!</span>
<span class="tok-comment">// Mặc định BullMQ 5: lockDuration=30000, lockRenewTime=15000, stalledInterval=30000, maxStalledCount=1</span>
const DEMO_STALL_OPTS = {
  concurrency: 1, lockDuration: 250, lockRenewTime: 100, stalledInterval: 150, maxStalledCount: 2,
};

async function investigateDuplicate(bookingId, queue) {
  const rows = db
    .prepare('SELECT seq, job_id, worker_tag, attempt FROM sent_emails WHERE booking_id = ? ORDER BY seq')
    .all(bookingId);

  const distinctJobIds = [...new Set(rows.map((r) =&gt; r.job_id))];
  const redisDetails = [];
  for (const id of distinctJobIds) {
    const job = await queue.getJob(id);
    redisDetails.push({
      jobId: id,
      inRedis: Boolean(job),
      attemptsMade: job?.attemptsMade ?? null,
      stalledCounter: job?.stalledCounter ?? null,
    });
  }

  let culprit = 'NO_DUPLICATE';
  if (rows.length &gt; 1) {
    if (distinctJobIds.length &gt; 1) {
      culprit = 'PRODUCER_DOUBLE_ENQUEUE (nhieu jobId khac nhau — producer hoac scheduler trung)';
    } else {
      const info = redisDetails[0];
      if (!info.inRedis) {
        culprit = 'DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE (cung jobId, hash da bi xoa khoi Redis)';
      } else if ((info.stalledCounter || 0) &gt;= 1) {
        culprit = 'STALLED_REEXECUTION (cung jobId, stalledCounter &gt;= 1 do het lock)';
      } else if ((info.attemptsMade || 0) &gt;= 2) {
        culprit = 'RETRY_WITHOUT_IDEMPOTENCY (cung jobId, attemptsMade &gt;= 2 do throw sau khi da gui)';
      } else {
        culprit = 'UNCLASSIFIED_SAME_JOB_ID (kiem tra xoa tay trong Redis hoac gui 2 lan trong 1 attempt)';
      }
    }
  }
  return { rows, redisDetails, culprit };
}</code></pre>

<p>Chạy <code>node chay/job-9-3-su-co/02-dieu-tra-job-trung.mjs</code> và đọc kết quả khám nghiệm thật (đo trên máy soạn macOS arm64, Node v26.8.1, BullMQ 5.81.6):</p>
<div class="out">[FORENSICS] booking=BK-DUP-01 emailsSent=2
  sentRows=[{"jobId":"1","worker":"worker-basic","attempt":1},{"jobId":"2","worker":"worker-basic","attempt":1}]
  redisState=[{"jobId":"1","inRedis":true,"attemptsMade":1,"stalledCounter":0},{"jobId":"2","inRedis":true,"attemptsMade":1,"stalledCounter":0}]
  culprit=PRODUCER_DOUBLE_ENQUEUE (nhieu jobId khac nhau — producer hoac scheduler trung)

[FORENSICS] booking=BK-DUP-02 emailsSent=2
  sentRows=[{"jobId":"confirm-BK-DUP-02","worker":"worker-basic","attempt":1},{"jobId":"confirm-BK-DUP-02","worker":"worker-basic","attempt":1}]
  redisState=[{"jobId":"confirm-BK-DUP-02","inRedis":false,"attemptsMade":null,"stalledCounter":null}]
  culprit=DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE (cung jobId, hash da bi xoa khoi Redis)

[FORENSICS] booking=BK-DUP-03 emailsSent=2
  sentRows=[{"jobId":"confirm-BK-DUP-03","worker":"worker-basic","attempt":1},{"jobId":"confirm-BK-DUP-03","worker":"worker-basic","attempt":2}]
  redisState=[{"jobId":"confirm-BK-DUP-03","inRedis":true,"attemptsMade":2,"stalledCounter":0}]
  culprit=RETRY_WITHOUT_IDEMPOTENCY (cung jobId, attemptsMade &gt;= 2 do throw sau khi da gui)

[FORENSICS] booking=BK-DUP-04 emailsSent=2
  sentRows=[{"jobId":"confirm-BK-DUP-04","worker":"worker-stall-1","attempt":1},{"jobId":"confirm-BK-DUP-04","worker":"worker-stall-2","attempt":1}]
  redisState=[{"jobId":"confirm-BK-DUP-04","inRedis":true,"attemptsMade":1,"stalledCounter":1}]
  culprit=STALLED_REEXECUTION (cung jobId, stalledCounter &gt;= 1 do het lock)

[FORENSICS] booking=BK-SAFE-05 emailsSent=1
  sentRows=[{"jobId":"6","worker":"worker-basic","attempt":1}]
  redisState=[{"jobId":"6","inRedis":false,"attemptsMade":null,"stalledCounter":null}]
  culprit=NO_DUPLICATE

[FORENSICS] booking=BK-SAFE-06-STALL emailsSent=1
  sentRows=[{"jobId":"confirm-BK-SAFE-06-STALL","worker":"worker-stall-1","attempt":1}]
  redisState=[{"jobId":"confirm-BK-SAFE-06-STALL","inRedis":true,"attemptsMade":1,"stalledCounter":1}]
  culprit=NO_DUPLICATE</div>

<p>Hãy để ý hai điểm cực kỳ quan trọng từ <code>BK-DUP-04</code> và <code>BK-SAFE-06-STALL</code>:</p>
<ul>
  <li><strong>Vì sao cả hai lượt stalled đều ghi <code>attempt: 1</code> — và thông số demo khác mặc định production:</strong> Ở ca <code>BK-DUP-04</code>, Worker 1 chết đột ngột (<code>close(true)</code>) <em>trước khi</em> kịp báo hoàn thành hay ném lỗi, nên BullMQ tăng <strong><code>stalledCounter</code> lên <code>1</code></strong> thay vì tăng <code>attemptsMade</code> — khiến cả <code>worker-stall-1</code> lẫn <code>worker-stall-2</code> đều ghi <code>attempt: 1</code>! Ngoài ra, hãy nhớ bộ thông số <code>lockDuration: 250, lockRenewTime: 100, stalledInterval: 150, maxStalledCount: 2</code> <strong>chỉ dùng để demo chạy nhanh</strong>. Mặc định của BullMQ 5 trên production là <code>lockDuration: 30000</code> (30 giây, gia hạn mỗi <code>15000</code> ms), <code>stalledInterval: 30000</code> (30 giây) và <code>maxStalledCount: 1</code> (tức job chỉ được thu hồi 1 lần; bị stall lần thứ 2 sẽ chuyển thẳng sang <code>failed</code>).</li>
  <li><strong>Đánh đổi của kiểu claim-trước-khi-gửi (không có exactly-once phân tán!):</strong> Ở <code>BK-SAFE-05</code> và <code>BK-SAFE-06-STALL</code>, việc chạy <code>INSERT OR IGNORE</code> vào bảng <code>idempotent_deliveries</code> <em>trước</em> khi gửi mail chặn được việc gửi hai lần ngay cả khi bị đẩy trùng hay stalled chạy lại — <strong>nhưng KHÔNG phải phép màu "chặn trùng 100% mà không đánh đổi"</strong>! Kiểu claim-trước-khi-gửi thực chất đổi <em>at-least-once</em> thành <strong>at-most-once</strong>: nếu worker sập <em>ngay giữa</em> bước ghi claim và bước gọi SMTP ra ngoài, lượt chạy sau thấy <code>changes === 0</code> sẽ bỏ qua và email đó <strong>bị mất luôn</strong>. Ràng buộc <code>PRIMARY KEY</code>/<code>UNIQUE</code> chỉ nguyên tử tuyệt đối khi tác vụ nằm trong <em>cùng một giao dịch CSDL</em>. Với tác động ra hệ thống ngoài (SMTP, SMS, cổng thanh toán), không tồn tại exactly-once tuyệt đối: bạn cần truyền <strong>idempotency key của nhà cung cấp</strong> (để chính cổng đối tác chặn trùng an toàn khi retry), hoặc lưu trạng thái <code>sending</code> → <code>sent</code> kèm job đối soát (reconciliation) tra cứu lại các dòng kẹt ở <code>sending</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng rằng đặt <code>jobId</code> cố định kèm <code>removeOnComplete: true</code> là đã chống trùng vĩnh viễn.</strong> Như ca <code>BK-DUP-02</code> vừa chứng minh tận mắt, BullMQ chỉ kiểm tra trùng <code>jobId</code> <em>chừng nào khoá Hash của job đó vẫn còn tồn tại trong Redis</em>. Ngay mili-giây <code>removeOnComplete: true</code> xoá sạch khoá đó, một lần gửi lại webhook mang đúng <code>jobId</code> cũ sẽ được BullMQ nhận như job mới hoàn toàn và chạy lần hai. Hãy giữ lịch sử hoàn thành có giới hạn (vd <code>removeOnComplete: { age: 3600, count: 5000 }</code>) hoặc dùng <code>deduplication: { id, ttl }</code> để chặn trùng ngắn hạn, VÀ kết hợp ràng buộc <code>UNIQUE</code> trong CSDL (cho ghi CSDL nội bộ) hoặc idempotency key đối tác / đối soát <code>sending</code>→<code>sent</code> (cho API bên ngoài).</p></div>

<h3>4. Sự cố 3 — Redis đầy bộ nhớ (OOM): soi xem rác nằm ở ngăn nào và giải cứu không mất job sống</h3>
<p>Ở <a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">Bài 8.3</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>, bạn đã biết vì sao BullMQ bắt buộc đặt <code>maxmemory-policy noeviction</code> để Redis từ chối lệnh ghi mới một cách rõ ràng thay vì âm thầm xoá bừa khoá hàng đợi. Bây giờ hãy đặt mình vào lúc 2 giờ 15 sáng khi <code>noeviction</code> vừa làm đúng nhiệm vụ của nó: API bắt đầu báo <code>OOM command not allowed when used memory &gt; 'maxmemory'</code>. Toàn bộ job đang chờ vẫn còn nguyên vẹn — <strong>bạn tìm thủ phạm ăn RAM bằng cách nào và giải phóng bộ nhớ thế nào mà không đụng mất dù chỉ một job <code>waiting</code> hay <code>delayed</code> đang sống?</strong></p>

<div class="callout warn"><p><strong>Đừng chỉ giữ job <code>waiting</code> — hãy tính cả job không vào được và job đang <code>active</code>!</strong> Khi Redis <code>noeviction</code> chạm trần <code>OOM</code>, tính đúng đắn bị đánh vào hai chỗ ngoài chuyện hàng đợi ngừng chạy: (a) <strong>Phía producer (rớt job mới):</strong> mọi lệnh <code>queue.add()</code> đều bị từ chối bằng lỗi <code>OOM</code>. Nếu API đã lưu đơn vào Postgres rồi mới gặp lỗi <code>500</code> khi đẩy vào Redis, job của khách sẽ <strong>rớt mất ngay ở producer</strong>! Cách xử lý đúng là trả <code>503 Service Unavailable</code> kèm <code>Retry-After</code> (nếu chưa commit CSDL), thử lại có kiểm soát, hoặc chuẩn nhất là ghi vào bảng <strong>Transactional Outbox</strong> trong Postgres (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-10-2-xay-dung">Bài 10.2</a>) để tiến trình relay đẩy lên lại khi Redis hồi phục. (b) <strong>Phía worker đang chạy (kéo theo job trùng):</strong> worker xử lý xong job <code>active</code> cũng cần ghi Redis (<code>moveToFinished</code>, gia hạn lock). Khi Redis từ chối lệnh ghi vì OOM, worker dù đã gửi email hay gọi thu tiền xong vẫn không đánh dấu <code>completed</code> được — lock hết hạn, rồi khi Redis có lại chỗ trống, bộ quét stalled sẽ cho chạy lại lần hai! Nói cách khác, <strong>Redis OOM kéo theo trực tiếp Sự cố 2 (job chạy trùng)</strong> nếu worker thiếu luỹ đẳng.</p></div>

<p>Đừng đoán mò thứ gì làm đầy RAM. Trên production thực tế, thủ phạm OOM hầu như luôn là <code>completed</code>/<code>failed</code> quên đặt giới hạn giữ, stream <code>:events</code> phình, <code>:logs</code> không giới hạn, hoặc payload quá lớn. Hãy xếp 5 ngăn tiêu thụ RAM của BullMQ theo thứ tự từ <strong>dọn an toàn nhất</strong> xuống tới <strong>tuyệt đối phải bảo toàn</strong>:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ngăn 1 · Dọn ngay</span><span class="lz-v"><strong>Job <code>completed</code> tích tụ</strong> — thủ phạm số 1 ngoài thực tế: quên đặt <code>removeOnComplete</code> hoặc lưu payload/kết quả quá to. An toàn tuyệt đối để dọn ngay theo từng lô bằng <code>queue.clean(grace, limit, 'completed')</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Ngăn 2 · An toàn</span><span class="lz-v"><strong>Stream <code>:events</code> phình to</strong> — BullMQ lưu lịch sử sự kiện vòng đời (kèm cả chuỗi JSON <code>returnvalue</code>) tới giới hạn <code>streams.events.maxLen</code> (mặc định <code>10000</code> trong BullMQ <code>5.81.6</code>). Có thể cắt gọn ngay bằng <code>queue.trimEvents(100)</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Ngăn 3 · An toàn</span><span class="lz-v"><strong>Danh sách <code>:logs</code> không giới hạn (và ca hiếm: khoá Hash mồ côi)</strong> — <code>job.log()</code> quên đặt <code>keepLogs</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>) tích tụ khoá list theo từng job cho tới khi job bị xoá. <em>Ca hiếm gặp:</em> BullMQ <code>5.81.6</code> có thêm <code>queue.removeOrphanedJobs(count, limit)</code>, nhưng chính tệp <code>queue.d.ts</code> của nó ghi rõ <strong>bình thường KHÔNG cần dùng</strong> — chỉ là công cụ dọn một lần cho hệ thống từng dính lỗi hồi quy xoá theo <code>age</code> từ bản <code>v5.66.6</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Ngăn 4 · Sao lưu trước</span><span class="lz-v"><strong>Job <code>failed</code> tích tụ lâu ngày</strong> — chứa nguyên nhân lỗi và dữ liệu cần đối soát. Luôn <em>xuất bản sao lưu JSON (snapshot) ra tệp hoặc kho lưu trữ</em> trước, rồi mới dọn theo lô bằng <code>queue.clean(grace, limit, 'failed')</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Ngăn 5 · Bảo toàn!</span><span class="lz-v"><strong>Job đang sống (<code>waiting</code> / <code>active</code> / <code>delayed</code> / <code>waiting-children</code>)</strong> — công việc thật của khách chưa hoàn tất. Tuyệt đối không <code>FLUSHDB</code> hay <code>drain()</code>; hãy dọn Ngăn 1–4 trước để worker có lại chỗ ghi và xử lý tiếp Ngăn 5.</span></div>
</div>

<h4>Chạy thử từng bước — Demo 3: Soi Redis <code>noeviction</code> bị OOM bằng <code>SCAN</code> + <code>MEMORY USAGE</code> và giải cứu bảo toàn 100% job VIP</h4>
<p>Trong tệp <code>chay/job-9-3-su-co/03-giai-cuu-redis-day.mjs</code>, ta dựng một máy chủ Redis tạm đặt trần <code>--maxmemory 3584kb --maxmemory-policy noeviction</code>, bơm vào đúng các thủ phạm OOM đời thực — 45 job <code>completed</code> quên dọn (mỗi job trả về chuỗi 6 KB làm phình cả Hash lẫn stream <code>:events</code>), 12 job <code>failed</code>, 5 job <code>vip-booking</code> nhỏ gọn đang chờ cực kỳ quan trọng, rồi đẩy thêm job spam 24 KB tới khi Redis bắn lỗi <code>OOM</code> thật (ta cũng cố tình <code>client.hset</code> 8 khoá mồ côi giả chỉ để minh hoạ thêm công cụ hiếm <code>removeOrphanedJobs()</code> nếu sau này bạn gặp lỗi bản cũ <code>v5.66.6</code>). Sau đó ta khám nghiệm chỉ-đọc bằng <code>SCAN</code> + <code>MEMORY USAGE key SAMPLES 0</code>, ghi thật snapshot 12 job lỗi ra tệp JSON bằng <code>writeFile</code> của <code>node:fs/promises</code>, giải phóng RAM và kiểm chứng cả 5 job VIP ban đầu cộng thêm 1 job mới sau giải cứu đều chạy trọn vẹn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-3-su-co/03-giai-cuu-redis-day.mjs (trích: soi RAM bằng SCAN + giải cứu 4 bước)</span>
<span class="tok-comment">// 1) Khám nghiệm chỉ-đọc theo từng ngăn bằng SCAN (không bao giờ dùng KEYS *)</span>
let cursor = '0';
do {
  const [nextCursor, keys] = await client.scan(cursor, 'MATCH', prefix + '*', 'COUNT', 100);
  cursor = nextCursor;
  for (const key of keys) {
    const bytes = (await client.call('MEMORY', 'USAGE', key, 'SAMPLES', '0')) || 0;
    <span class="tok-comment">// phân loại vào completedHash / failedHash / waitingHash / eventsStream / orphanHash / meta</span>
  }
} while (cursor !== '0');

<span class="tok-comment">// 2) Xuất snapshot job failed ra tệp JSON thật TRƯỚC khi dọn</span>
const failedJobs = await queue.getFailed(0, 100);
const failedSnapshot = failedJobs.map((j) =&gt; ({
  id: j.id, bookingId: j.data.bookingId, failedReason: j.failedReason,
}));
await writeFile('/tmp/labflow-failed-snapshot.json', JSON.stringify(failedSnapshot, null, 2), 'utf8');

<span class="tok-comment">// 3) Dọn các ngăn rác thật (removeOrphanedJobs là bước tuỳ chọn, chỉ dùng khi nghi lỗi bản v5.66.6)</span>
const cleanedCompleted = await queue.clean(0, 200, 'completed');
const trimmedEvents = await queue.trimEvents(20);
const removedOrphans = await queue.removeOrphanedJobs(200, 200);
const cleanedFailed = await queue.clean(0, 200, 'failed');</code></pre>

<p>Chạy <code>node chay/job-9-3-su-co/03-giai-cuu-redis-day.mjs</code> (kết quả một lần chạy thật trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6):</p>
<div class="out">[INCIDENT] Them 6 job spam 24KB (cung 5 job VIP -&gt; waiting=11) truoc khi cham OOM: "OOM command not allowed when used memory &gt; 'maxmemory'. script: 808626431266f2e834f108cac6b35ce556927132, on @user_script:507."

=== Truoc giai cuu (SCAN read-only) (used=3561.3 KB / max=3584 KB) ===
  completedHash    keys= 45  size= 1028.7 KB
  failedHash       keys= 12  size=  172.4 KB
  waitingHash      keys= 11  size=  148.2 KB
  eventsStream     keys=  1  size=  310.7 KB
  orphanHash       keys=  8  size=  113.9 KB
  metaAndIndexes   keys=  7  size=    1.3 KB

[RESCUE 1/4] Da ghi snapshot 12 job failed (1253 bytes) -&gt; /tmp/labflow-failed-snapshot.json (vd: BK-FAIL-12 -&gt; SMTP 550 Mailbox not found)
[RESCUE 2/4] clean(completed)=45 | trimEvents-&gt;removed=187 | removeOrphanedJobs(optional)=8 | clean(failed)=12

=== Sau giai cuu (used=2152.3 KB / max=3584 KB) ===
  completedHash    keys=  0  size=    0.0 KB
  failedHash       keys=  0  size=    0.0 KB
  waitingHash      keys= 11  size=  148.2 KB
  eventsStream     keys=  1  size=    9.6 KB
  orphanHash       keys=  0  size=    0.0 KB
  metaAndIndexes   keys=  5  size=    0.4 KB
[RESCUE 3/4] Trang thai 5 job VIP: ["waiting","waiting","waiting","waiting","waiting"]
[RESCUE 4/4] Da xu ly thanh cong 6/6 job VIP: BK-VIP-1, BK-VIP-2, BK-VIP-3, BK-VIP-4, BK-VIP-5, BK-VIP-6-AFTER-RESCUE</div>

<p>Hãy đọc bảng số đo này như một kỹ sư trực ca chuyên nghiệp. Trước khi giải cứu, <code>used_memory</code> chạm sát trần <code>3561.3 KB / 3584 KB</code> (tổng <code>used_memory</code> lớn hơn tổng dung lượng các khoá vì còn gồm phần bộ nhớ nền cố định của tiến trình Redis như bộ đệm kết nối, cache script Lua và cấu trúc bộ cấp phát jemalloc). Đặc biệt chú ý ngăn <strong><code>waitingHash</code> (<code>keys=11</code>, <code>148.2 KB</code>)</strong>: <code>11</code> khoá đó gồm <strong>5 job VIP nhỏ gọn + 6 job spam <code>bulk-spam</code> nặng 24 KB</strong> đã kịp lọt vào hàng chờ trước khi job spam thứ 7 đụng trần OOM (tức gần như toàn bộ <code>148.2 KB</code> là do 6 job spam, không phải 5 đơn VIP!). Trong khi đó, <code>completedHash</code> (<code>1028.7 KB</code>), <code>eventsStream</code> (<code>310.7 KB</code>) và <code>failedHash</code> (<code>172.4 KB</code>) là các thủ phạm phình bộ nhớ thật hay gặp hằng ngày (còn 8 khoá <code>orphanHash</code> <code>113.9 KB</code> là dữ liệu giả lập riêng để minh hoạ ca hiếm). Sau khi ghi snapshot ra tệp <code>/tmp/labflow-failed-snapshot.json</code> và dọn rác, <code>used_memory</code> tụt hẳn <strong>1,4 MB</strong> xuống <code>2152.3 KB</code>, <code>eventsStream</code> co từ <code>310.7 KB</code> về <code>9.6 KB</code>, <strong>5/5 job VIP</strong> vẫn giữ nguyên trạng thái <code>waiting</code>, và hàng đợi lập tức tiếp nhận rồi xử lý trọn vẹn <strong>6/6 job VIP</strong>!</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gõ <code>KEYS *</code> hoặc <code>FLUSHDB</code> khi Redis đang đầy 99%.</strong> Redis thực thi lệnh trên một luồng chính duy nhất. Gõ <code>KEYS bull:*</code> trên hàng trăm nghìn khoá job sẽ đóng băng Redis, làm nghẹt toàn bộ request API và worker — và nếu thời gian chặn vượt quá <code>lockDuration</code> (mặc định <code>30 giây</code>, gia hạn mỗi <code>15 giây</code>), lock của worker hết hạn sẽ gây bão job stalled chạy trùng chồng lên sự cố OOM! Còn <code>FLUSHDB</code> xoá vĩnh viễn toàn bộ <code>waiting</code>, <code>delayed</code> (nhắc lịch 24 giờ tới) và cấu hình scheduler. Luôn khám nghiệm bằng <code>SCAN ... COUNT 100–200</code> theo con trỏ và dọn theo từng lô nhỏ qua <code>queue.clean(grace, limit, type)</code>, <code>trimEvents()</code> hoặc <code>UNLINK</code>.</p></div>

<h3>5. Tình huống "Nếu… thì sao?", góc nhìn kẻ xấu và bài học từ sự cố thật</h3>
<h4>Ba tình huống "Nếu… thì sao?" cực hay gặp khi đi làm</h4>
<ul>
  <li><strong>Nếu Redis kẹt cứng ở mức 100% <code>maxmemory</code> tới mức chính lệnh <code>queue.clean()</code> cũng báo lỗi <code>OOM</code> thì sao?</strong> Script Lua dọn dẹp của BullMQ đôi khi cần vài byte bộ nhớ ghi tạm nên có thể bị chặn khi chạm trần tuyệt đối. Lúc đó bạn có hai lối thoát an toàn: (1) dùng lệnh giải phóng trực tiếp không chặn <code>UNLINK</code> lên các khoá rác đã xác nhận qua <code>SCAN</code> (như các khoá <code>:logs</code> cũ hay một nhóm Hash <code>completed</code>), vì <code>UNLINK</code> chỉ giải phóng chứ không xin thêm RAM; hoặc (2) nếu máy chủ còn RAM trống (kiểm bằng <code>free -m</code> trước để tránh nhân Linux giết Redis bằng OOM killer <code>exit 137</code> — xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1</a>), tạm nới <code>CONFIG SET maxmemory</code> thêm 10–15%, chạy <code>queue.clean()</code> + <code>trimEvents()</code> theo lô, rồi hạ ngay <code>maxmemory</code> về mức an toàn ban đầu.</li>
  <li><strong>Nếu ai đó bấm <code>queue.retryJobs({ state: 'failed' })</code> cho 50.000 job lỗi cũ cùng một lúc thì sao?</strong> Đổ 50.000 job vào lại <code>waiting</code> ngay lập tức sẽ tạo ra <em>cơn sóng thần tải (thundering herd)</em>, chèn nghẹt toàn bộ đơn đặt phòng mới của người dùng hiện tại và có thể đánh sập lại đúng dịch vụ đối tác vừa hồi phục. Cách đúng là phân nhóm <code>failedReason</code> trước, lọc bỏ lỗi vĩnh viễn, rồi xả lại theo từng lô nhỏ có giới hạn tốc độ (throttled batch replay) hoặc đẩy sang một hàng đợi replay ưu tiên thấp.</li>
  <li><strong>Nếu <code>waiting === 0</code> và <code>failed === 0</code>, nhưng <code>used_memory</code> của Redis vẫn nhích lên đều mỗi tuần thì sao?</strong> Hãy soi các góc khuất hay bị bỏ quên: (1) ngăn <code>delayed</code> chứa job hẹn lịch quá xa hoặc bỏ rơi từ tính năng cũ; (2) ngăn <code>waiting-children</code> của <code>FlowProducer</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-1-flow">Bài 5.1</a>) bị kẹt vĩnh viễn vì job con đã hỏng hoặc bị xoá tay; (3) danh sách <code>:logs</code> quên đặt <code>keepLogs</code> hoặc job <code>completed</code> / <code>:events</code> phình to; và (4) chỉ như một ca hiếm nếu bạn từng chạy bản BullMQ dính lỗi hồi quy như <code>v5.66.6</code>, khoá Hash mồ côi (khi đó <code>removeOrphanedJobs()</code> là công cụ dọn một lần chứ không phải tác vụ định kỳ hằng ngày).</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy (Góc kẻ xấu) — Bơm tràn hàng đợi (Queue Flooding), Khuếch đại thông điệp độc (Poison-Payload Amplification) và Lạm dụng gửi trùng (Replay Abuse).</strong> Kẻ xấu rất thích các hàng đợi đặt sau endpoint HTTP không được bọc kỹ. Thứ nhất, bằng cách spam liên tục một API công khai như "gửi lại email xác nhận" hay "xuất báo cáo", kẻ xấu làm phình hàng đợi dùng chung bằng hàng nghìn job trông có vẻ hợp lệ — vừa đẩy trễ OTP của người dùng thật (tấn công từ chối dịch vụ DoS qua backlog), vừa nhét payload nặng hoặc dữ liệu cố tình gây lỗi retry 5 lần để làm tràn <code>maxmemory</code> Redis. Thứ hai, bằng cách bắn song song nhiều request giống hệt nhau hoặc phát lại webhook, kẻ xấu lợi dụng lỗ hổng thiếu <code>jobId</code> và thiếu ràng buộc <code>UNIQUE</code> ở CSDL để nhận mã khuyến mãi hoặc cộng tiền hai lần. <strong>Phòng thủ 4 lớp:</strong> (1) chặn giới hạn tần suất (rate limit) ngay cửa ngõ HTTP theo IP/user <em>trước khi</em> gọi <code>queue.add()</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-5-2-rate-limit">Bài 5.2</a>); (2) tách hàng đợi tối quan trọng (OTP, xác nhận đơn) khỏi hàng đợi tải nặng (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>); (3) chỉ lưu mã ID gọn nhẹ trong Redis, không nhét dữ liệu thô lớn của người dùng (<a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">Bài 1.3</a>); và (4) chốt luỹ đẳng ở CSDL hoặc đối tác thanh toán (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>).</p></div>

<div class="note-ct">
  <p><strong>Những sự cố thật đáng nhớ (nguồn kiểm chứng &amp; bài học tương đồng cho hàng đợi):</strong> Lưu ý rằng các sự cố của <code>cuongthai.com</code> và <code>GitLab.com</code> dưới đây là sự cố CI/CD và cơ sở dữ liệu chứ không phải sự cố trực tiếp trên BullMQ — ta trích dẫn chúng như những <em>ví dụ tương tự cùng cơ chế hỏng hóc</em> để rút ra chốt phòng thủ trực tiếp cho hàng đợi chạy nền.</p>
  <ul>
    <li><strong>cuongthai.com (sự cố phát hành app desktop 19–20/08/2026 &amp; các sự cố VPS 03/07, 06/07, 18/08/2026):</strong> Nhiều phiên làm việc cùng bấm phát hành tạo ra 11 lần tăng số phiên bản trong 4,5 giờ — vài phiên bản tăng rồi không bao giờ được phát hành trong khi một phiên bản lại bị dựng <em>hai lượt chồng lên nhau</em>. Phát hiện then chốt: tuỳ chọn <code>concurrency:</code> của GitHub Actions chỉ <em>xếp hàng</em> các lượt chạy chứ KHÔNG <em>chống trùng</em>. Cách sửa thật: gom vào một script phát hành duy nhất kiểm tra "không có lượt dựng nào đang chạy" và "số phiên bản chưa từng công bố", cộng thêm một chốt kiểm thứ hai ngay trong workflow. Tương tự, ngày <code>18/08/2026</code> đĩa trống trên VPS <strong>6 GB RAM</strong> tụt còn <code>1,8 GB</code> gây lỗi <code>no space left on device</code> giữa lúc deploy, còn các lần build Docker ngay trên VPS 6 GB RAM đó trước đây từng bị OS giết bằng <code>exit 137</code>. <em>Cách phòng cho hàng đợi:</em> xếp hàng không đồng nghĩa chống trùng (luôn có khoá idempotency/kiểm trạng thái), và cạn tài nguyên dùng chung luôn gây đổ dây chuyền nếu không tách dịch vụ, đặt trần lưu giữ và tự động dọn rác.</li>
    <li><strong>GitLab.com (sự cố cơ sở dữ liệu 31/01/2017 — theo postmortem chính thức ngày 10/02/2017):</strong> Khi đội vận hành cần khôi phục dữ liệu trong lúc khẩn cấp, họ mới phát hiện job sao lưu <code>pg_dump</code> định kỳ đã hỏng âm thầm vì lệch phiên bản và email báo lỗi bị hệ thống DMARC chặn mất. <em>Cách phòng cho hàng đợi:</em> đừng bao giờ mặc định job định kỳ hay đường báo lỗi hàng đợi đang ổn chỉ vì không thấy thông báo — phải giám sát số job <code>failed</code>, kiểm tra kênh cảnh báo đầu-cuối và xác minh trực tiếp kết quả thật.</li>
    <li><strong>Stripe (bài blog kỹ thuật chính thức năm 2017 — <em>Designing robust and predictable APIs with idempotency</em>):</strong> Stripe giải thích vì sao timeout mạng khiến việc gửi lại là không thể tránh khỏi, và chia sẻ một cách làm đã kiểm chứng ngoài thực tế: lưu <code>Idempotency-Key</code> đồng bộ cùng các chuyển đổi trạng thái trong giao dịch CSDL để lần retry trả lại an toàn đúng kết quả cũ thay vì trừ tiền hai lần.</li>
  </ul>
</div>

<h3>6. Ở công ty làm thế nào?</h3>
<p>Đội ngũ backend và SRE (Site Reliability Engineering — kỹ thuật độ tin cậy hệ thống) chuyên nghiệp không trông chờ vào cảm hứng lúc 2 giờ sáng. Họ đưa sẵn 5 thói quen vận hành vào mã nguồn và sổ tay trực ca (runbook):</p>
<ol>
  <li><strong>Bảng lệnh chỉ-đọc 60 giây &amp; script khám nghiệm dựng sẵn:</strong> Mỗi dự án đều có sẵn lệnh <code>npm run ops:queue-triage</code> (giống Demo 1 và Demo 3) kèm sổ tay lệnh <code>redis-cli</code> an toàn — ghi in đậm cấm dùng <code>KEYS *</code> và <code>FLUSHDB</code>.</li>
  <li><strong>Tách bạch "Cầm máu" (Mitigate) với "Vá tận gốc" (Root Fix):</strong> Nếu đối tác gửi mail hỏng, kỹ sư chỉ tạm <code>pause()</code> riêng hàng đợi bản tin/marketing (để hàng OTP và xác nhận đơn chạy kèm cầu dao ngắt), ổn định hệ thống trước rồi ban ngày mới điều tra sâu.</li>
  <li><strong>Kỷ luật "Sao lưu trước khi xoá" (Snapshot-before-delete):</strong> Không ai được chạy <code>clean(..., 'failed')</code> hay xoá job kẹt nếu chưa xuất mẫu payload và bảng đếm gom nhóm theo <code>failedReason</code> đính kèm vào phiếu sự cố.</li>
  <li><strong>Replay theo lô có hãm tốc, không xả một phát bằng <code>retryJobs()</code>:</strong> Việc chạy lại hàng nghìn job lỗi luôn đi qua vòng lặp kiểm tra độ dài <code>waiting</code> trước khi đẩy lô tiếp theo.</li>
  <li><strong>Hậu kiểm không đổ lỗi (Blameless Postmortem) đủ 4 dòng bắt buộc:</strong> Sau mỗi sự cố nghiêm trọng, cả đội chốt đúng 4 ý: (a) <em>Tín hiệu đầu tiên &amp; mất bao lâu mới phát hiện</em>, (b) <em>Nguyên nhân gốc</em>, (c) <em>Chốt tự động thêm vào code/CI</em> (như mặc định <code>removeOnComplete</code>, khoá <code>UNIQUE</code> CSDL, cảnh báo RAM ở 75%), và (d) <em>Cập nhật Runbook</em>.</li>
</ol>

<p>Dưới đây là hai đoạn mã/lệnh mẫu hay dùng trên production. <em>(Lưu ý: hai đoạn này là mẫu tham khảo không chạy trong bài vì nhắm tới phiên terminal <code>redis-cli</code> vận hành thật và script replay theo lô; các lệnh BullMQ và Redis cốt lõi bên dưới đã được chạy kiểm chứng thật ở Demo 1–3 phía trên.)</em></p>

<pre><code class="language-bash"><span class="tok-comment"># Sổ tay lệnh redis-cli chỉ-đọc an toàn trong 60 giây (KHÔNG KEYS *, KHÔNG FLUSHDB)</span>
redis-cli INFO memory | grep -E "used_memory_human|maxmemory_human|maxmemory_policy|mem_fragmentation_ratio"
redis-cli INFO stats  | grep -E "evicted_keys|rejected_connections|instantaneous_ops_per_sec"

<span class="tok-comment"># Đếm nhanh từng ngăn trạng thái BullMQ (các lệnh O(1), chạy tức thì)</span>
redis-cli LLEN  bull:labflow-notify:wait
redis-cli LLEN  bull:labflow-notify:paused
redis-cli LLEN  bull:labflow-notify:active
redis-cli ZCARD bull:labflow-notify:prioritized
redis-cli ZCARD bull:labflow-notify:delayed
redis-cli ZCARD bull:labflow-notify:waiting-children
redis-cli ZCARD bull:labflow-notify:failed
redis-cli ZCARD bull:labflow-notify:completed
redis-cli XLEN  bull:labflow-notify:events

<span class="tok-comment"># Lấy mẫu khoá an toàn bằng SCAN (tuyệt đối không KEYS *) và đo dung lượng khoá nặng</span>
redis-cli SCAN 0 MATCH "bull:labflow-notify:*" COUNT 100
redis-cli MEMORY USAGE bull:labflow-notify:events SAMPLES 0</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// Script replay theo lô có hãm tốc: duyệt phân trang hết ngăn failed (bỏ qua job không khớp thay vì break sớm)</span>
<span class="tok-comment">// (Mẫu tham khảo — không chạy trong bài; getFailed / job.retry / getWaitingCount đã kiểm trên BullMQ 5.81.6)</span>
async function safeBatchReplay(queue, { matchReason, batchSize = 50, maxWaiting = 200, pauseMs = 1000 }) {
  let replayed = 0;
  let start = 0;
  for (;;) {
    const waiting = await queue.getWaitingCount();
    if (waiting &gt; maxWaiting) {
      await new Promise((r) =&gt; setTimeout(r, pauseMs));
      continue;
    }
    const failedBatch = await queue.getFailed(start, start + batchSize - 1);
    if (failedBatch.length === 0) break;

    const eligible = failedBatch.filter((j) =&gt; (j.failedReason || '').includes(matchReason));
    for (const job of eligible) {
      await job.retry();
      replayed++;
    }
    <span class="tok-comment">// Job đã retry rời khỏi tập failed; chỉ tăng start qua số job không khớp còn ở lại</span>
    start += failedBatch.length - eligible.length;
    if (eligible.length &gt; 0) {
      await new Promise((r) =&gt; setTimeout(r, pauseMs));
    }
  }
  return replayed;
}</code></pre>

<h3>7. Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Intern / Fresher (OJT):</strong> <em>"Lúc 2 giờ sáng báo động hàng đợi email tăng vọt từ 50 lên 40.000 job đang chờ. Bước đầu tiên bạn làm là gì, và có nên tăng gấp đôi số container worker ngay không?"</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Bước đầu tiên là khám nghiệm chỉ-đọc trước khi sửa bất cứ thứ gì: kiểm <code>getWorkersCount()</code>, <code>isPaused()</code>, <code>getRateLimitTtl()</code> và lấy mẫu <code>delayed</code>/<code>waiting</code>. <em>Không</em> nhân đôi worker mù quáng — nếu hàng đang bị pause hay rate limit thì thêm worker vô ích; còn nếu Postgres hay SMTP đang quá tải thì nhân đôi worker sẽ tạo vòng xoáy chết đánh sập luôn API.</li>
      <li><strong>Câu đào sâu "Vì sao?":</strong> <em>"Nếu <code>workersCount === 0</code>, hai nguyên nhân phổ biến nhất khiến container worker Node.js biến mất trên VPS nhỏ là gì?"</em> → Lỗi cấu hình/exception chưa bắt khiến tiến trình vòng lặp crash, hoặc nhân Linux giết bằng OOM killer <code>exit 137</code> (rò rỉ bộ nhớ hoặc payload quá lớn).</li>
      <li><strong>Lỗi hay gặp:</strong> Trả lời "khởi động lại Redis bừa bãi" hoặc "gọi <code>queue.drain()</code> cho hết báo động". Khởi động lại <em>worker</em> theo kiểu tắt êm là an toàn (thậm chí bắt buộc khi worker chết, vì job đang chạy dở sẽ được thu hồi), còn khởi động lại <em>Redis</em> không giải quyết được nghẽn hay OOM và có thể mất phần ghi sau lần snapshot RDB cuối nếu không bật AOF — trong khi <code>queue.drain()</code> và <code>FLUSHDB</code> mới thật sự làm mất vĩnh viễn đơn hàng sống.</li>
    </ul>
  </li>
  <li><strong>Junior (1–2 năm):</strong> <em>"Người dùng nhận hai email xác nhận giống hệt nhau dù API đã đặt <code>jobId: 'confirm-' + bookingId</code>. Hãy nêu ít nhất 3 khả năng xảy ra và cách phân biệt chúng trên Redis và log."</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> (1) <strong>Retry thiếu luỹ đẳng</strong> (hay gặp nhất): lượt 1 đã gửi xong email rồi mới ném lỗi ở bước sau, khiến BullMQ retry lượt 2 (Redis trả <code>inRedis: true</code>, <code>attemptsMade &gt;= 2</code>, <code>stalledCounter: 0</code>). (2) <strong>Mất cửa sổ chống trùng do <code>removeOnComplete: true</code></strong>: khoá Hash của job đầu bị xoá ngay sau khi xong, nên request gửi lại tạo được job mới cùng <code>jobId</code> cũ (Redis trả <code>getJob() === undefined</code> / <code>inRedis: false</code>). (3) <strong>Chạy lại do job treo (stalled)</strong>: Worker 1 gửi email xong rồi sập hoặc nghẹt event loop quá <code>lockDuration</code>, khiến Worker 2 thu hồi chạy lại (cùng <code>jobId</code>, <code>inRedis: true</code>, <code>stalledCounter &gt;= 1</code>). (4) Một nhánh code khác hoặc cron/scheduler bị lặp đã đẩy dưới một <code>jobId</code> khác (nhật ký gửi mail hiện 2 <code>jobId</code> khác nhau).</li>
      <li><strong>Câu đào sâu "Vì sao?":</strong> <em>"Vì sao trong ca chạy lại do stalled, cả hai lượt chạy trong log đều có thể in <code>attempt: 1</code>?"</em> → Vì Worker 1 chết trước khi kịp kết thúc hay ném lỗi nên BullMQ tăng <code>stalledCounter</code> thay vì <code>attemptsMade</code> trước khi giao lại cho Worker 2.</li>
      <li><strong>Lỗi hay gặp:</strong> Đổ lỗi "Redis bị bug", khẳng định <code>jobId</code> đảm bảo chạy đúng một lần (exactly-once), hoặc tưởng chỉ cần một dòng claim-trước-khi-gửi trong CSDL là chặn trùng tuyệt đối mà quên đánh đổi mất email (at-most-once) với tác động ngoài.</li>
    </ul>
  </li>
  <li><strong>Mid (2–3 năm):</strong> <em>"Redis chạy BullMQ báo lỗi <code>OOM command not allowed when used memory &gt; 'maxmemory'</code>. Bạn tìm thứ ăn RAM và giải cứu hệ thống thế nào mà không mất các job <code>waiting</code> hay <code>delayed</code>?"</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> Xác nhận <code>maxmemory_policy</code> đang là <code>noeviction</code> và đếm nhanh từng ngăn (<code>LLEN/ZCARD/XLEN</code>, gồm cả <code>prioritized</code> và <code>waiting-children</code>). Dùng <code>SCAN</code> theo con trỏ + <code>MEMORY USAGE ... SAMPLES 0</code> (tuyệt đối không <code>KEYS *</code>) để tìm ngăn phình lớn nhất — ngoài thực tế gần như luôn là <code>completed</code>/<code>failed</code> quên dọn, stream <code>:events</code> phình do <code>returnvalue</code> lớn, <code>:logs</code> không giới hạn, hoặc payload quá to. Sao lưu snapshot <code>failed</code> ra tệp/kho lưu trữ trước, rồi dọn theo lô bằng <code>queue.clean()</code> và <code>queue.trimEvents()</code> (hoặc <code>UNLINK</code> trực tiếp khoá rác đã xác nhận nếu Lua bị kẹt ở 100%; lưu ý <code>removeOrphanedJobs()</code> bình thường không cần và chỉ dùng khi nghi dính lỗi hồi quy bản <code>v5.66.6</code>). Kiểm chứng <code>waiting</code>/<code>delayed</code> còn nguyên, tính cả job rớt ở producer (<code>503</code>/outbox) lẫn khả năng job <code>active</code> bị stalled chạy trùng, rồi sửa tận gốc (đặt <code>removeOnComplete</code>, giữ payload chỉ chứa ID).</li>
      <li><strong>Câu đào sâu "Vì sao?":</strong> <em>"Sao không tạm đổi Redis sang <code>allkeys-lru</code> lúc đang OOM cho API ghi lại được?"</em> → Vì <code>allkeys-lru</code> sẽ đẩy xoá ngẫu nhiên các khoá cấu trúc của BullMQ (<code>:wait</code>, <code>:meta</code>, <code>:id</code>, Hash job sống), làm hỏng hàng đợi và mất job trong im lặng.</li>
      <li><strong>Lỗi hay gặp:</strong> Đề xuất gõ <code>KEYS *</code> để tìm khoá to hoặc chạy <code>FLUSHDB</code> cho nhanh.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm):</strong> <em>"Đối tác thanh toán sập 2 tiếng để lại 100.000 job trong <code>failed</code>. Hãy thiết kế quy trình chạy lại an toàn mà không làm nghẹt đơn thanh toán mới, không trừ tiền trùng và không nổ RAM Redis."</em>
    <ul>
      <li><strong>Trả lời mẫu:</strong> (1) Xác nhận đối tác đã hồi phục và phân nhóm 100.000 job theo <code>failedReason</code> và độ tuổi — bỏ qua lỗi vĩnh viễn (vd thẻ sai <code>400</code>) và giao dịch đã hết hạn nghiệp vụ. (2) Chắc chắn worker kiểm tra sổ idempotency/khoá đối tác trước khi gọi thu tiền. (3) Xuất danh sách ID đủ điều kiện rồi replay qua một hàng đợi riêng độ ưu tiên thấp (hoặc script xả từng lô nhỏ có chốt <code>maxWaiting</code> và giới hạn tần suất), tuyệt đối không đổ cả 100.000 job vào <code>waiting</code> đang phục vụ khách mới. (4) Giữ <code>removeOnComplete</code> gọn và theo dõi sát RAM Redis, tỉ lệ lỗi đối tác và độ trễ hàng sống suốt quá trình xả.</li>
      <li><strong>Câu đào sâu "Vì sao?":</strong> <em>"Nếu một số job báo timeout thực chất đã trừ tiền thành công ở phía đối tác thì sao?"</em> → Đó là lý do worker phải gửi một idempotency key xác định sang cổng thanh toán (hoặc gọi API tra cứu trạng thái giao dịch trước khi thu tiền lại).</li>
      <li><strong>Lỗi hay gặp:</strong> Gọi thẳng <code>queue.retryJobs()</code> cho toàn bộ 100.000 job mà không lọc lỗi vĩnh viễn, không hãm tốc độ và không kiểm tra idempotency.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy lại đủ 3 kịch bản sự cố sống:</strong> Đảm bảo có <code>redis-server</code> trên <code>PATH</code> và dùng Node.js <strong>&ge; 22.13</strong> (Demo 2 dùng <code>node:sqlite</code> tích hợp sẵn và có thể in <code>ExperimentalWarning</code> vô hại). Từ thư mục gốc dự án (nơi có sẵn <code>cong-cu/redis-tam.mjs</code>; nếu chạy ngoài repo hãy tự bật <code>redis-server --port 18645 --save "" --appendonly no</code>), chạy lần lượt <code>node chay/job-9-3-su-co/01-chan-doan-hang-doi-phinh.mjs</code>, <code>02-dieu-tra-job-trung.mjs</code> và <code>03-giai-cuu-redis-day.mjs</code> để kiểm chứng cách <code>diagnoseQueueBacklog</code>, <code>investigateDuplicate</code> và <code>auditQueueMemory</code> tách bạch từng nguyên nhân gốc.</li>
    <li><strong>Mở rộng Demo 1 thêm Hiện trường E (Producer nổi bão / cổ chai xử lý):</strong> Mở <code>chay/job-9-3-su-co/01-chan-doan-hang-doi-phinh.mjs</code>, thêm Hiện trường E dùng worker có <code>concurrency: 1</code> mà mỗi job <code>await sleep(300)</code> trong khi producer đẩy liền 10 job. Gọi <code>diagnoseQueueBacklog(qE)</code> sau <code>80ms</code> và kiểm chứng kết quả in <code>THROUGHPUT_BOTTLENECK_OR_FLOOD</code> với <code>active=1</code> và <code>waiting &gt;= 8</code>.</li>
    <li><strong>Thêm bước phát hiện trùng lịch Job Scheduler vào Demo 2:</strong> Mở <code>chay/job-9-3-su-co/02-dieu-tra-job-trung.mjs</code>, tạo thử 2 lịch trùng bằng <code>upsertJobScheduler('nightly-a', { every: 60000 })</code> và <code>upsertJobScheduler('nightly-b', { every: 60000 })</code> trên một hàng đợi phụ, rồi in ra <code>(await queue.getJobSchedulers()).map(s =&gt; s.id)</code> để tập cách phát hiện lịch trùng trong Redis trước khi dọn bằng <code>removeJobScheduler</code>.</li>
    <li><strong>Thêm ngăn đo <code>:logs</code> phình vào Demo 3:</strong> Mở <code>chay/job-9-3-su-co/03-giai-cuu-redis-day.mjs</code>, gọi <code>await job.log('L'.repeat(2000))</code> 5 lần trong <code>workerTemp</code> mà không đặt <code>keepLogs</code>, thêm ngăn <code>logsList</code> vào <code>auditQueueMemory</code> (khớp các khoá có <code>suffix.endsWith(':logs')</code>), rồi kiểm chứng rằng <code>queue.clean(0, 200, 'completed')</code> dọn luôn toàn bộ khoá <code>:logs</code> đi kèm các job đã hoàn thành đó.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Hiện trường E in ra đúng <code>[DIAGNOSIS] THROUGHPUT_BOTTLENECK_OR_FLOOD</code>; bước kiểm tra lịch trong Demo 2 liệt kê đủ cả <code>nightly-a</code> lẫn <code>nightly-b</code>; và Demo 3 cho thấy ngăn <code>logsList</code> giảm về <code>keys=0</code> sau giải cứu trong khi vẫn xử lý thành công <code>6/6</code> job VIP.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ER Triage (Phân loại &amp; chẩn đoán cấp cứu)</span><span class="v">Đo sinh hiệu chỉ-đọc của hàng đợi trước khi sửa dữ liệu hay khởi động lại dịch vụ để chốt đúng nguyên nhân gốc.</span></div>
  <div class="kv"><span class="k">Differential diagnosis (Chẩn đoán phân biệt)</span><span class="v">Tách bạch nhiều nguyên nhân gốc khác nhau ẩn sau cùng một triệu chứng bề mặt (như 5 nguyên nhân hàng đợi phình).</span></div>
  <div class="kv"><span class="k">Retry storm (Bão thử lại)</span><span class="v">Làn sóng job lỗi lặp liên tục qua ngăn <code>delayed</code> và dội ngược áp lực vào dịch vụ đích đang yếu.</span></div>
  <div class="kv"><span class="k">Stalled re-execution (Chạy lại do job treo)</span><span class="v">Job hết hạn lock vì worker sập hoặc nghẹt event loop, bị worker khác thu hồi chạy lại lần hai với <code>stalledCounter &gt;= 1</code>.</span></div>
  <div class="kv"><span class="k">Dedup window loss (Mất cửa sổ chống trùng)</span><span class="v">Job chạy trùng do <code>removeOnComplete: true</code> xoá mất khoá Hash job cũ, khiến BullMQ cho phép tạo lại đúng <code>jobId</code> đó.</span></div>
  <div class="kv"><span class="k">Orphaned job hash (Khoá Hash job mồ côi — hiếm)</span><span class="v">Khoá job còn nằm trong Redis nhưng không thuộc tập trạng thái nào — rất hiếm gặp (vd lỗi hồi quy bản BullMQ <code>v5.66.6</code>); <code>queue.removeOrphanedJobs()</code> là công cụ dọn một lần, bình thường không cần dùng.</span></div>
  <div class="kv"><span class="k">Safe containment (Cầm máu an toàn)</span><span class="v">Biện pháp khẩn cấp ngắn hạn (<code>resume</code>, tạm dừng hàng phụ, sao lưu rồi dọn theo lô) giúp ổn định hệ thống mà không mất job sống.</span></div>
  <div class="kv"><span class="k">Throttled replay (Chạy lại có hãm tốc)</span><span class="v">Đưa job <code>failed</code> đã lọc quay lại hàng đợi theo từng lô nhỏ có kiểm soát để không làm nghẹt lưu lượng người dùng hiện tại.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Hãy coi mọi báo động hàng đợi như <strong>phòng cấp cứu (ER triage)</strong>: đo sinh hiệu chỉ-đọc trước (<code>getJobCounts</code>, <code>getWorkersCount</code>, <code>isPaused</code>, <code>getRateLimitTtl</code>, <code>INFO memory</code>) trước khi restart hay tăng worker.</li>
  <li>Một biểu đồ hàng đợi phình ẩn chứa ít nhất <strong>5 căn bệnh khác nhau</strong> (<code>QUEUE_PAUSED</code>, <code>NO_ACTIVE_WORKERS</code>, <code>RATE_LIMITED</code>, <code>RETRY_STORM</code>, <code>THROUGHPUT_BOTTLENECK_OR_FLOOD</code>) — tăng worker bừa bãi chỉ làm dịch vụ đích chết nhanh hơn.</li>
  <li>Để bắt đúng thủ phạm job trùng, hãy đối chiếu log tác vụ với khoá job trong Redis: nhiều <code>jobId</code> ⇒ producer đẩy trùng hoặc scheduler trùng; một <code>jobId</code> biến mất khỏi Redis (<code>!inRedis</code>) ⇒ <code>removeOnComplete: true</code> xoá mất lịch sử chống trùng; một <code>jobId</code> còn trong Redis với <code>attemptsMade &gt;= 2</code> ⇒ retry thiếu luỹ đẳng sau khi ném lỗi lúc đã gửi; một <code>jobId</code> có <code>stalledCounter &gt;= 1</code> (dù log vẫn ghi <code>attempt: 1</code>!) ⇒ chạy lại do stalled.</li>
  <li><code>jobId</code> của BullMQ chỉ chống trùng chừng nào khoá Hash còn nằm trong Redis — còn kiểu claim-trước-khi-gửi trong CSDL thực chất đổi at-least-once thành at-most-once (sập giữa claim và gửi thì mất email). Với tác động ngoài, hãy dùng idempotency key của nhà cung cấp hoặc máy trạng thái <code>sending</code>→<code>sent</code> kèm đối soát.</li>
  <li>Khi Redis <code>noeviction</code> chạm trần <code>OOM</code>, tuyệt đối không gõ <code>KEYS *</code> hay <code>FLUSHDB</code>: soi bằng <code>SCAN</code> + <code>MEMORY USAGE</code>, xuất snapshot <code>failed</code> ra tệp/kho trước, rồi dọn các ngăn rác thật (<code>completed</code>, <code>:events</code> bằng <code>trimEvents</code>, <code>:logs</code>, <code>failed</code> đã sao lưu; <code>removeOrphanedJobs</code> chỉ cho ca hiếm lỗi <code>v5.66.6</code>) để bảo toàn job <code>waiting</code>/<code>delayed</code> — đồng thời tính cả job rớt ở producer (<code>503</code>/outbox) và khả năng job <code>active</code> bị stalled chạy trùng.</li>
  <li>Bước tiếp theo: biến toàn bộ kinh nghiệm thiết kế và chẩn đoán qua Chương 0–9 thành câu trả lời sắc nét ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Bài 9.4 (Câu hỏi phỏng vấn về hàng đợi)</a>, rồi thực chiến kiểm thử + lần dấu + xử lý sự cố trong <a href="/courses/background-jobs/learn?lessonSlug=job-9-5-lab">Lab 9.5</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu chi tiết các phương thức đọc trạng thái, dọn job, phục hồi job stalled, rate limit và cấu hình Redis production.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">🐙</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn chính thức taskforcesh/bullmq (GitHub)</span><span class="lc-sub">Đọc thẳng script Lua và định nghĩa Queue/Worker (như <code>clean</code>, <code>trimEvents</code>, <code>getRateLimitTtl</code>) trong BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🟥</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io/docs)</span><span class="lc-sub">Hướng dẫn chuẩn về các lệnh chẩn đoán an toàn <code>SCAN</code>, <code>MEMORY USAGE</code>, <code>INFO memory</code>, <code>UNLINK</code> và chính sách <code>maxmemory-policy noeviction</code>.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với Idempotency</span><span class="lc-sub">Bài viết kinh điển giải thích vì sao retry luôn sinh trùng lặp và cách khoá idempotency lưu trong CSDL ngăn chặn trừ tiền hai lần.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📋</span>
  <span class="lc-body"><span class="lc-title">Postmortem chính thức sự cố CSDL GitLab.com (31/01/2017)</span><span class="lc-sub">Báo cáo hậu kiểm minh bạch cho thấy tác hại của việc job sao lưu hỏng âm thầm và kênh email cảnh báo không được kiểm chứng.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.4 — Interview questions on queues|||9.4 — Câu hỏi phỏng vấn về hàng đợi",
      slug: "job-9-4-phong-van",
      type: "LESSON",
      isFreePreview: true,
      description: "Tổng hợp các câu hỏi phỏng vấn thực chiến về hàng đợi và BullMQ từ Intern/OJT đến Senior: khung trả lời 4 nhịp, chứng minh 3 bẫy kinh điển chạy thật, live-coding Outbox + Idempotency và ước lượng sức chứa trên bảng trắng.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4 · Testing and Debugging Async Systems</span>
<h2>Queue interview questions: how to answer from Intern/OJT to Senior with real trade-offs and runnable proof</h2>
<p class="lead">You can wire up a BullMQ <code>Queue</code> and <code>Worker</code> in ten minutes, yet still stumble in a backend interview when the hiring manager leans forward and asks: <em>"What happens if your worker crashes right after charging the card?"</em> or <em>"Why not just set <code>jobId</code> and claim exactly-once?"</em> Textbook slogans fall apart under the second <em>"why?"</em> follow-up. In this lesson, you will build a repeatable <strong>4-beat interview framework</strong>, dissect the 13 highest-frequency queue questions across Intern/OJT through Senior levels, run three live BullMQ 5 + SQLite proof scripts that settle classic interview traps on the spot, and practice a 5-minute whiteboard sizing &amp; design walkthrough you can use directly for your OJT and backend interviews.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">IT Interview Prep 4.1 (Node.js &amp; JavaScript interview questions)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">IT Interview Prep 7.3 (System design for juniors)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">IT Interview Prep 2.3 (Telling failure and incident stories)</a>, and <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">API Design 11.1 (API design interview framework)</a>: general Node.js event-loop interview drills, STAR storytelling, and HTTP/API whiteboard templates. We will not repeat general behavioral or REST interview scripts here — instead, this entire lesson focuses exclusively on <strong>queue &amp; background-job technical interviews</strong>: delivery semantics, BullMQ 5 internals, dual-write &amp; outbox live coding, broker trade-off defense, and capacity estimation.</p></div>
<p>This lesson ties together Chapters 0–9 into interview-ready mental models: job lifecycle (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Lesson 1.1</a>), retries &amp; poison messages (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Lesson 2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Lesson 2.2</a>), stalled jobs &amp; timeouts (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Lesson 2.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Lesson 2.4</a>), idempotency, dedup &amp; ordering (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Lesson 3.1</a>–<a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">3.4</a>), outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Lesson 6.2</a>), broker choice (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>), safe deploys (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Lesson 8.4</a>), and incident triage (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a>). Next, you will put Chapter 9 together in <a href="/courses/background-jobs/learn?lessonSlug=job-9-5-lab">Lab 9</a>, and package your full capstone project narrative in <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Lesson 10.4</a>.</p>

<h3>1. How interviewers actually grade queue answers: the driving-exam lens</h3>
<p>Think of a backend queue interview like <strong>a practical driving exam with an examiner sitting in the passenger seat</strong>. Studying API docs is like memorizing traffic signs. On the road, the examiner does not just ask <em>"what shape is a stop sign?"</em> — they watch what you do when a truck brakes suddenly on a wet road: do you check your mirrors, signal, explain your braking distance, and keep the car stable? In a queue interview, the examiner listens for the exact same maturity: do you check what fails first, explain the mechanism accurately, state the trade-off honestly, and add a safety guardrail?</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Intern / OJT</span><span class="lz-v">Knows <strong>why</strong> slow work leaves the HTTP request (timeouts, UX, traffic spikes), understands <code>waiting → active → completed/failed</code>, and explains basic retry + exponential backoff without confusing async queues with Node's event loop.</span></div>
  <div class="lz-layer"><span class="lz-k">Junior (1–2 yrs)</span><span class="lz-v">Explains <strong>at-least-once</strong> vs why <strong>idempotency</strong> is mandatory, separates transient errors from poison messages (<code>UnrecoverableError</code> / DLQ), knows <code>maxmemory-policy noeviction</code>, and avoids shipping full ORM objects in <code>job.data</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Mid (2–3 yrs)</span><span class="lz-v">Solves the <strong>dual-write problem</strong> with Transactional Outbox, distinguishes <code>lockDuration</code> from job timeout, handles <strong>rolling deploys &amp; job schema evolution</strong>, traces requests via <code>correlationId</code>, and sizes <code>concurrency</code> + <code>limiter</code> using latency &amp; downstream caps.</span></div>
  <div class="lz-layer"><span class="lz-k">Senior (3+ yrs)</span><span class="lz-v">Defends <strong>broker trade-offs</strong> (Postgres queue vs BullMQ vs RabbitMQ vs SQS vs Kafka) from operational &amp; cost constraints, diagnoses production incidents read-only first, designs backpressure/fairness across noisy tenants, and quantifies recovery targets — RTO (Recovery Time Objective: max tolerable downtime) and RPO (Recovery Point Objective: max tolerable data loss).</span></div>
</div>

<p>To avoid rambling or dropping buzzwords, train yourself to answer every technical queue question in <strong>four crisp beats</strong> (30–60 seconds total before inviting follow-up):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Beat 1 · Mirror</span><span class="lz-t">Clarify the failure mode &amp; boundary</span><span class="lz-d">Name what can go wrong first: <em>"Because network calls can fail after an external write succeeds, queues guarantee at-least-once, not exactly-once."</em></span></div>
  <div class="lz-step"><span class="lz-k">Beat 2 · Signal</span><span class="lz-t">State the concrete mechanism</span><span class="lz-d">Name the real pattern and primitives: <em>"We write the booking and an outbox row in one Postgres transaction, relay to BullMQ, and send a deterministic <code>idempotencyKey</code> to the provider."</em></span></div>
  <div class="lz-step"><span class="lz-k">Beat 3 · Trade-off</span><span class="lz-t">Name the cost you accept</span><span class="lz-d">Every design has a price: <em>"Outbox adds one relay hop and eventual consistency of a few hundred ms, and requires periodic cleanup of published rows."</em></span></div>
  <div class="lz-step"><span class="lz-k">Beat 4 · Guardrail</span><span class="lz-t">Close with how you verify &amp; monitor it</span><span class="lz-d">Prove you have run it in reality: <em>"We alert on <code>oldest_waiting_seconds</code> and <code>stalled</code> events, cap Redis with <code>noeviction</code> + <code>removeOnComplete</code>, and test duplicate runs in integration tests."</em></span></div>
</div>

<h3>2. The 6 high-frequency question clusters — and the 13 questions you will actually hear</h3>
<p>Across OJT interviews at outsourcing firms (like FPT Software) and product companies, queue questions almost always fall into <strong>six predictable clusters</strong>. Map them once so you never get surprised by a reworded question:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Why queues &amp; async API design</div><div class="lz-nsub">HTTP timeouts (e.g., Cloudflare 524), traffic buffering, returning <code>202 Accepted</code> + job status polling, and keeping <code>job.data</code> thin (IDs, not whole blobs).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Delivery guarantees, idempotency &amp; deduplication</div><div class="lz-nsub">Why distributed exactly-once is a myth, <code>jobId</code> vs <code>deduplication</code> vs DB <code>UNIQUE</code> vs provider idempotency keys, and the claim-before-send trade-off.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Retries, backoff, poison pills, locks &amp; timeouts</div><div class="lz-nsub">Exponential backoff + jitter, transient vs <code>UnrecoverableError</code>, DLQ inspection &amp; safe replay, <code>lockDuration</code> vs <code>AbortSignal</code> timeouts, and <code>maxStalledCount</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Dual-write, Transactional Outbox &amp; ordering</div><div class="lz-nsub">DB commits while Redis fails (or vice versa), Postgres Outbox + <code>FOR UPDATE SKIP LOCKED</code> relay, and per-entity ordering / optimistic locking.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Broker selection &amp; capacity sizing</div><div class="lz-nsub">Defending BullMQ vs RabbitMQ vs SQS vs Kafka vs Postgres queue without hype; calculating <code>concurrency</code>, <code>limiter</code>, drain time, and Redis RAM.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Production operations, deploys &amp; incident triage</div><div class="lz-nsub">Graceful shutdown (<code>worker.close(false)</code>), Expand–Migrate–Contract job schema changes, <code>noeviction</code>, <code>correlationId</code> tracing, and 5-minute backlog/OOM triage.</div></div></div>
</div>

<p>Use this 13-question cheat sheet to audit your weak spots before every interview:</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Question you will hear</th>
      <th>What the interviewer is REALLY testing</th>
      <th>Green-flag answer anchors</th>
      <th>Red-flag trap to avoid</th>
      <th>Review</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q1</strong></td>
      <td>Why use a queue instead of <code>setImmediate()</code> or fire-and-forget <code>sendEmail()</code> inside Express?</td>
      <td>Durability &amp; decoupling under crashes and load spikes.</td>
      <td>In-process memory vanishes on crash/deploy; no retry, no backpressure, no visibility; queue persists work externally and absorbs bursts.</td>
      <td>Saying "because Node.js is single-threaded so async functions block Express." (Async I/O does not block; durability and load leveling are the real reasons.)</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">0.1</a></td>
    </tr>
    <tr>
      <td><strong>Q2</strong></td>
      <td>Should we put the full user &amp; booking object in <code>job.data</code>?</td>
      <td>Stale-data bugs, Redis RAM discipline, and security (PII).</td>
      <td>Pass minimal IDs + metadata (<code>bookingId</code>, <code>correlationId</code>); worker fetches fresh DB state; avoids stale reads, Redis OOM, and PII leaks.</td>
      <td>"Yes, to save one SQL query." (Ignores stale updates if the user cancels before the worker runs, plus Redis memory bloat.)</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">1.3</a></td>
    </tr>
    <tr>
      <td><strong>Q3</strong></td>
      <td>How do you guarantee a payment or email job runs "exactly once"?</td>
      <td>Distributed systems maturity (at-least-once reality).</td>
      <td>Distributed exactly-once delivery does not exist across external boundaries; combine <strong>at-least-once delivery</strong> + <strong>idempotent processing</strong> (DB <code>UNIQUE</code> for local writes, provider <code>Idempotency-Key</code> or state machine + reconciliation for external APIs). Note the nuance: Kafka's transactional EOS applies only <em>inside</em> Kafka (consume → process → write topic), and SQS FIFO only deduplicates within a 5-minute window by dedup ID — external side effects (email, card charges) remain at-least-once.</td>
      <td>"Just use Kafka / SQS FIFO / BullMQ <code>jobId</code> and it runs strictly once."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">3.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2</a></td>
    </tr>
    <tr>
      <td><strong>Q4</strong></td>
      <td>Does setting a custom <code>jobId</code> in BullMQ prevent duplicate jobs forever?</td>
      <td>Real hands-on experience with BullMQ vs reading a blog post.</td>
      <td>No! <code>jobId</code> only blocks duplicates while that job hash still exists in Redis. If <code>removeOnComplete: true</code> deletes the job hash, the next <code>add()</code> with the same <code>jobId</code> creates a new job. Use <code>deduplication: { id, ttl }</code> for time-window dedup AND downstream idempotency.</td>
      <td>"Yes, BullMQ remembers every <code>jobId</code> forever."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">3.3</a></td>
    </tr>
    <tr>
      <td><strong>Q5</strong></td>
      <td>What is the difference between a transient error and a poison message, and how do you safely replay a DLQ?</td>
      <td>Avoiding retry storms, dead worker pools, and blind replay loops.</td>
      <td>Transient (SMTP 421, network timeout) → exponential backoff + jitter; permanent/poison (invalid JSON, bad email syntax, deleted entity) → fail fast with <code>UnrecoverableError</code> into failed set / DLQ. Safe replay: inspect root cause first, fix code or payload, then replay idempotently in small batches.</td>
      <td>Retrying every exception 10 times with a fixed 1-second delay, or blindly replaying the whole DLQ without fixing the bug.</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">2.2</a></td>
    </tr>
    <tr>
      <td><strong>Q6</strong></td>
      <td>How do you stop a hung job in BullMQ? Does <code>lockDuration</code> time it out?</td>
      <td>Deep BullMQ internals (one of the most common misconceptions).</td>
      <td>No! BullMQ 5 has no built-in job timeout. While the worker process is alive and event loop is free, it automatically renews the lock past <code>lockDuration</code>; you must enforce <code>AbortSignal.timeout()</code> / HTTP timeout yourself. Only crashed or CPU-frozen workers lose their lock and trigger stalled recovery (capped by <code>maxStalledCount</code>, default <code>1</code>, before moving to <code>failed</code>).</td>
      <td>"Set <code>lockDuration: 30000</code> so BullMQ kills the job after 30 seconds."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">2.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">2.4</a></td>
    </tr>
    <tr>
      <td><strong>Q7</strong></td>
      <td>Your DB transaction commits, then <code>queue.add()</code> fails because Redis blinked. What now?</td>
      <td>Dual-write problem &amp; Transactional Outbox.</td>
      <td>Never dual-write DB + broker blindly for critical events. Write business row + <code>outbox_events</code> row in one DB transaction; a separate relay publishes to BullMQ with <code>FOR UPDATE SKIP LOCKED</code> and idempotent consumers.</td>
      <td>"Put <code>queue.add()</code> inside <code>prisma.&#36;transaction()</code>." (Redis cannot participate in a Postgres ACID rollback — if Postgres rolls back later, a phantom job already fired!)</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">6.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2</a></td>
    </tr>
    <tr>
      <td><strong>Q8</strong></td>
      <td>We scaled our Node API to 3 instances and now the 8 AM cron job sends 3 emails to every user. Why?</td>
      <td>Multi-instance scheduling safety.</td>
      <td>In-process <code>node-cron</code> runs independently in every container. Replace it with a centralized scheduler like BullMQ's <code>queue.upsertJobScheduler()</code> (replaces legacy repeatable jobs) backed by Redis, plus idempotent job keys.</td>
      <td>"Run cron only if <code>INSTANCE_ID === 1</code>" without mentioning single point of failure when instance 1 is down.</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">4.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-4-2-lap-lich">4.2</a></td>
    </tr>
    <tr>
      <td><strong>Q9</strong></td>
      <td>Queue depth just jumped to 20,000 waiting jobs. What do you do in the first 5 minutes?</td>
      <td>Calm incident diagnosis vs blind panic.</td>
      <td>Read-only triage first: <code>isPaused()</code>, <code>getWorkersCount()</code>, <code>getRateLimitTtl()</code>, sample <code>delayed</code>/<code>active</code> age, check Redis <code>INFO memory</code>. Never blindly 5× workers (can crush DB/SMTP) or run <code>drain()</code>/<code>FLUSHDB</code>.</td>
      <td>"Immediately scale workers from 2 to 20" or "restart Redis to clear the backlog."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">9.3</a></td>
    </tr>
    <tr>
      <td><strong>Q10</strong></td>
      <td>What Redis <code>maxmemory-policy</code> must BullMQ use, and why?</td>
      <td>Production Redis safety.</td>
      <td><code>noeviction</code> (recommended by BullMQ docs). Policies like <code>allkeys-lru</code> can silently evict real queue keys — job hashes, state lists/sorted sets (<code>wait</code>/<code>active</code>/<code>delayed</code>), worker locks, and queue <code>meta</code> — causing jobs to disappear and corrupting the queue silently. Pair with <code>removeOnComplete</code> / <code>removeOnFail</code> caps and a dedicated Redis instance separate from cache.</td>
      <td>"Use <code>allkeys-lru</code> so Redis never throws OOM errors."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">8.3</a></td>
    </tr>
    <tr>
      <td><strong>Q11</strong></td>
      <td>How do you deploy a breaking change to <code>job.data</code> without dropping in-flight jobs?</td>
      <td>Zero-downtime deployment &amp; backward compatibility.</td>
      <td>Graceful worker shutdown (<code>worker.close(false)</code>) + 3-phase <strong>Expand–Migrate–Contract</strong>: deploy bilingual workers first (handle v1 &amp; v2), then upgrade producers &amp; schedulers to v2, wait until all queued/delayed/failed v1 jobs drain, finally remove v1 code.</td>
      <td>"Stop everything, flush Redis, and deploy v2."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">8.4</a></td>
    </tr>
    <tr>
      <td><strong>Q12</strong></td>
      <td>Why choose BullMQ over RabbitMQ, Amazon SQS, or Apache Kafka?</td>
      <td>Pragmatic architecture vs Resume-Driven Development.</td>
      <td>Match tool to constraints: BullMQ shines for Node.js/TypeScript teams needing rich job states, long delays/cancel by ID, flows, and low ops overhead (1 VPS). Move to RabbitMQ/SQS for polyglot or serverless teams; choose Kafka for multi-consumer event streaming &amp; long-term log replay.</td>
      <td>"Kafka is always better because it scales to millions of messages per second."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">7.4</a></td>
    </tr>
    <tr>
      <td><strong>Q13</strong></td>
      <td>How do you guarantee processing order per entity (e.g., booking created → updated → cancelled) in BullMQ?</td>
      <td>Concurrency &amp; retry ordering hazards.</td>
      <td>BullMQ does NOT guarantee strict ordering when <code>concurrency &gt; 1</code>, multiple workers run, or a job retries/delays. Enforce per-entity order by serializing with <code>concurrency: 1</code> on a dedicated/sharded per-entity queue, OR (often cleaner) tolerate out-of-order delivery using a monotonic <code>version</code> / optimistic lock (<code>UPDATE … WHERE version &lt; incoming_version</code>) at the database.</td>
      <td>"Queues are FIFO, so BullMQ always finishes Job 1 before starting Job 2 for the same user."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">3.4</a></td>
    </tr>
  </tbody>
</table>

<h3>3. Hands-on Proof 1: Reproducing 3 notorious interview traps live on BullMQ 5</h3>
<p>Memorizing answers is fragile; seeing the behavior with your own eyes makes your explanation effortless under pressure. Let us prove <strong>Q4, Q5, and Q6</strong> simultaneously on real BullMQ <code>5.81.6</code> + Redis <code>8.2.2</code>.</p>
<p><strong>Local prerequisites for Demos 1–3:</strong> install <code>bullmq</code> and <code>ioredis</code>, have <code>redis-server</code> on your <code>PATH</code>, and use <strong>Node.js &ge; 22.13</strong> (required by Demo 2 for built-in <code>node:sqlite</code> without flags; if you rewrite scripts as <code>.ts</code>, Node 22.18+ / 23.6+ runs TypeScript directly while older Node 22 requires <code>--experimental-strip-types</code>). Every script below is <strong>100% self-contained</strong>: it starts an isolated local Redis using <code>spawn('redis-server', ['--port', '18648', '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no'])</code> and shuts it down cleanly with <code>SIGTERM</code> in <code>finally</code> (or you can start <code>redis-server --port 18648 --save "" --appendonly no</code> in a separate terminal and point <code>connection</code> to it).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-4-phong-van/01-chung-minh-bay-phong-van.mjs (excerpt: self-contained Redis + Traps A, B, C)</span>
<span class="tok-comment">// Self-contained local Redis helper (no external helper file needed; stops cleanly via SIGTERM in finally)</span>
const redisProc = spawn('redis-server', [
  '--port', '18648', '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes',
], { stdio: ['ignore', 'pipe', 'pipe'] });
<span class="tok-comment">// ... wait until TCP 127.0.0.1:18648 accepts connections, then in finally: redisProc.kill('SIGTERM');</span>

<span class="tok-comment">// Trap A1: jobId + removeOnComplete: true -&gt; job hash is deleted after run 1, so run 2 creates a new job!</span>
const jA1 = await qA.add('charge', { orderId: 'ORD-101' }, { jobId: 'pay-ORD-101', removeOnComplete: true });
await jA1.waitUntilFinished(qeA, 3000);
const jA2 = await qA.add('charge', { orderId: 'ORD-101' }, { jobId: 'pay-ORD-101', removeOnComplete: true });
await jA2.waitUntilFinished(qeA, 3000);

<span class="tok-comment">// Trap A2: deduplication: { id, ttl: 4000 } survives removeOnComplete: true inside the TTL window</span>
const jB1 = await qA.add(
  'charge', { orderId: 'ORD-102' },
  { deduplication: { id: 'pay-ORD-102', ttl: 4000 }, removeOnComplete: true },
);
await jB1.waitUntilFinished(qeA, 3000);
const jB2 = await qA.add(
  'charge', { orderId: 'ORD-102' },
  { deduplication: { id: 'pay-ORD-102', ttl: 4000 }, removeOnComplete: true },
);

<span class="tok-comment">// Trap B: Worker options that control lock renewal &amp; stalled checks (all three are needed to reproduce!)</span>
const wB = new Worker('labflow-iv-trap-b', async (job) =&gt; {
  if (job.name === 'async-hang-no-timeout') {
    await sleep(600); <span class="tok-comment">// &gt; lockDuration (250ms), yet event loop stays free -&gt; lock renews, stalled=0!</span>
    return { mode: 'no-timeout', elapsedMs: Date.now() - t0 };
  }
  const signal = AbortSignal.timeout(200); <span class="tok-comment">// explicit timeout cancels cleanly at ~200ms</span>
  await new Promise((resolve, reject) =&gt; {
    const timer = setTimeout(resolve, 600);
    signal.addEventListener('abort', () =&gt; {
      clearTimeout(timer);
      reject(new Error('HTTP_CALL_TIMEOUT_200MS'));
    }, { once: true });
  });
}, { connection, concurrency: 1, lockDuration: 250, lockRenewTime: 100, stalledInterval: 150 });
<span class="tok-comment">// Trap B3: spawning Worker 1 in a child process and calling child.kill('SIGKILL') mid-job lets</span>
<span class="tok-comment">// Worker 2's stalledInterval (150ms) detect the expired lock and re-run the job (stalled=1).</span>

<span class="tok-comment">// Trap C: retry options (BullMQ exponential backoff = delay * 2^(attemptsMade - 1))</span>
const retryOpts = { attempts: 3, backoff: { type: 'exponential', delay: 80 } };
const jTransient = await qC.add('send-mail', { kind: 'transient-smtp' }, retryOpts);
const jPoison = await qC.add('send-mail', { kind: 'poison-invalid-email' }, retryOpts);
<span class="tok-comment">// Inside worker processor:</span>
if (job.data.kind === 'poison-invalid-email') {
  throw new UnrecoverableError('INVALID_EMAIL_SYNTAX: khong retry vo ich');
}</code></pre>

<p>Run <code>node chay/job-9-4-phong-van/01-chung-minh-bay-phong-van.mjs</code> (measured on one real run on macOS arm64, Node <code>v26.8.1</code>, Redis <code>8.2.2</code>, BullMQ <code>5.81.6</code>; millisecond offsets vary slightly on your machine):</p>
<div class="out">=== BAY A: jobId + removeOnComplete:true vs deduplication { id, ttl } ===
[TRAP_A1] jobId="pay-ORD-101" + removeOnComplete:true -&gt; id1=pay-ORD-101 id2=pay-ORD-101 totalRuns=2 (BI CHAY TRUNG!)
[TRAP_A2] deduplication.ttl=4000 + removeOnComplete:true -&gt; id1=3 id2=3 totalRuns=1 (CHAN TRUNG TRONG CUA SO TTL)

=== BAY B: lockDuration (250ms) KHONG phai job timeout ===
[TRAP_B1] lockDuration=250ms, async I/O=600ms -&gt; completed elapsedMs=601 stalled=0 (KHONG BI TIMEOUT!)
[TRAP_B2] AbortSignal.timeout(200) -&gt; state=failed attemptsMade=1 reason="ABORTED_AFTER_202MS: HTTP_CALL_TIMEOUT_200MS"
[TRAP_B3] worker1 SIGKILL mid-job -&gt; worker2 stalled=1 recoveredBy=worker-2 (LOCK HET HAN MOI STALLED!)

=== BAY C: Loi tam thoi (backoff) vs Poison pill (UnrecoverableError) ===
[TRAP_C1] transient-smtp -&gt; state=completed attemptsMade=3 deliveredOnAttempt=3
[TRAP_C2] poison-invalid-email -&gt; state=failed attemptsMade=1 reason="INVALID_EMAIL_SYNTAX: khong retry vo ich"
[TIMELINE_C] transient-smtp#1@+4ms | poison-invalid-email#1@+6ms | transient-smtp#2@+134ms | transient-smtp#3@+301ms</div>

<p>Read those three proofs like gold dust for interviews:</p>
<ul>
  <li><strong>Trap A (<code>totalRuns=2</code> vs <code>totalRuns=1</code>):</strong> With <code>jobId</code> + <code>removeOnComplete: true</code>, BullMQ ran <code>pay-ORD-101</code> <strong>twice</strong> because the completed job hash was deleted from Redis, allowing the second <code>add()</code> with the same <code>jobId</code> to create a brand-new job (this is about Redis key existence, not worker locks). With BullMQ's <code>deduplication: { id: 'pay-ORD-102', ttl: 4000 }</code> option (formerly called <code>debounce</code>), BullMQ maintains a separate deduplication key in Redis with a TTL — so the second <code>add()</code> returned the same ID (<code>id2=3</code>) and skipped execution! Still, once the 4-second TTL expires (or Redis restarts without AOF — Append-Only File persistence), duplicates can re-enter — which is why queue dedup is an <em>optimization</em>, never a replacement for downstream idempotency.</li>
  <li><strong>Trap B (<code>elapsedMs=601, stalled=0</code> vs <code>ABORTED_AFTER_202MS</code> vs <code>worker2 stalled=1</code>):</strong> Even though <code>lockDuration</code> was only <code>250 ms</code> with <code>lockRenewTime: 100</code> and <code>stalledInterval: 150</code> (demo timing; production defaults are <code>30000 ms</code> / <code>15000 ms</code> / <code>30000 ms</code>), the <code>600 ms</code> async wait <strong>did not stall or time out</strong> because the Node event loop remained free and BullMQ kept renewing the lock! Only explicit <code>AbortSignal.timeout(200)</code> canceled it cleanly at <code>202 ms</code>. Conversely, in <code>[TRAP_B3]</code>, when Worker 1 was killed with <code>SIGKILL</code> (<code>kill -9</code>) mid-job, it stopped renewing its lock — so Worker 2's stalled checker detected the expired lock, emitted <code>stalled=1</code>, and recovered the job cleanly. (Important nuance: if a <em>single</em> worker freezes its own event loop with a synchronous 600ms CPU loop, its own <code>stalledInterval</code> timer is frozen too, so you first hit <code>Missing lock for job … moveToFinished</code> rather than a clean same-process stalled event; a second worker process is what reliably catches stalled jobs.)</li>
  <li><strong>Trap C (<code>+4ms → +134ms → +301ms</code> vs <code>attemptsMade=1</code>):</strong> BullMQ's exponential backoff computes <code>delay × 2^(attemptsMade - 1)</code> — with <code>delay: 80</code>, attempt #2 waits <code>80 × 2^0 = 80 ms</code> (+ scheduling overhead) and attempt #3 waits <code>80 × 2^1 = 160 ms</code> (+ overhead), while <code>poison-invalid-email</code> stopped immediately at <code>attemptsMade=1</code> via <code>UnrecoverableError</code> without wasting retries.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — The four "instant-downgrade" sentences in queue interviews.</strong> Never say: (1) <em>"We get exactly-once delivery from Kafka / SQS FIFO / BullMQ"</em> (Kafka's transactional EOS applies only inside Kafka's read→process→write-topic boundary, and SQS FIFO only deduplicates within a 5-minute window by dedup ID — any external side effect such as sending email or charging a card is still at-least-once); (2) <em>"Set <code>jobId</code> and jobs can never run twice"</em> (breaks once <code>removeOnComplete: true</code> deletes the job hash, or on retries after side effects / stalled re-runs); (3) <em>"<code>lockDuration</code> is BullMQ's job timeout"</em> (locks detect dead/frozen workers, not slow async I/O); (4) <em>"Put <code>queue.add()</code> inside the database transaction so it rolls back automatically"</em> (Redis does not roll back when PostgreSQL rolls back). Catch yourself before uttering any of these four lines.</p></div>

<h3>4. Hands-on Proof 2: Live-coding the #1 backend question — Transactional Outbox + Idempotent Provider</h3>
<p>In Mid/Junior backend rounds (and increasingly for strong OJT candidates), interviewers hand you a whiteboard or editor and ask: <em>"A student books a lab slot in LabFlow. We must save the booking in PostgreSQL and send a confirmation receipt via an external provider. Show me how your code survives both a Redis blip during booking AND a worker/relay crash right after calling the provider."</em></p>
<p>Here is the exact working architecture in <code>chay/job-9-4-phong-van/02-live-coding-outbox-idempotent.mjs</code> using built-in <code>node:sqlite</code> (standing in for PostgreSQL) + real BullMQ 5 on Redis port <code>18649</code>. Notice that we <em>deliberately</em> inject TWO worst-case faults in a single run: (1) Relay #1 crashes after <code>queue.add()</code> before marking <code>published_at</code>, and (2) Worker Attempt #1 throws an error <em>after</em> the external provider already created the receipt!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-4-phong-van/02-live-coding-outbox-idempotent.mjs (excerpt: atomic tx + relay + idempotent provider)</span>
function createBookingWithOutbox({ bookingId, studentId, room }) {
  db.exec('BEGIN');
  try {
    db.prepare('INSERT INTO bookings (id, student_id, room, status) VALUES (?, ?, ?, ?)').run(
      bookingId, studentId, room, 'CONFIRMED',
    );
    const payload = JSON.stringify({
      bookingId, studentId, room,
      idempotencyKey: &#96;confirm-mail:&#36;{bookingId}&#96;,
    });
    db.prepare('INSERT INTO outbox_events (event_key, payload) VALUES (?, ?)').run(
      &#96;booking.confirmed:&#36;{bookingId}&#96;, payload,
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

<span class="tok-comment">// Simulated external payment/email provider honoring Idempotency-Key (PRIMARY KEY)</span>
function callExternalProvider({ idempotencyKey, bookingId, channel }) {
  providerApiCalls++;
  const existing = db
    .prepare('SELECT provider_receipt_id FROM provider_ledger WHERE idempotency_key = ?')
    .get(idempotencyKey);
  if (existing) {
    providerIdempotentHits++;
    return { status: 'IDEMPOTENT_REPLAY', receiptId: existing.provider_receipt_id };
  }
  const receiptId = &#96;rcpt-&#36;{bookingId}-&#36;{providerActualSends + 1}&#96;;
  db.prepare(
    'INSERT INTO provider_ledger (idempotency_key, booking_id, channel, provider_receipt_id) VALUES (?, ?, ?, ?)',
  ).run(idempotencyKey, bookingId, channel, receiptId);
  providerActualSends++;
  return { status: 'CREATED', receiptId };
}</code></pre>

<p>Run <code>node chay/job-9-4-phong-van/02-live-coding-outbox-idempotent.mjs</code> and trace every single line of real output (measured on macOS arm64, Node <code>v26.8.1</code>, Redis <code>8.2.2</code>, BullMQ <code>5.81.6</code>):</p>
<div class="out">[TX_COMMIT] Luu booking BK-904 + outbox trong 1 giao dich. outboxPending=1
[RELAY_1] Da enqueue jobId=outbox-1 nhung CRASH truoc khi UPDATE published_at!
[WORKER] exec#1 jobId=outbox-1 attempt=1 providerStatus=CREATED receipt=rcpt-BK-904-1
[WORKER] exec#2 jobId=outbox-1 attempt=2 providerStatus=IDEMPOTENT_REPLAY receipt=rcpt-BK-904-1
[RELAY_2] Re-enqueue jobId=outbox-1 va danh dau published_at thanh cong.
[WORKER] exec#3 jobId=outbox-1 attempt=1 providerStatus=IDEMPOTENT_REPLAY receipt=rcpt-BK-904-1
[SUMMARY] workerExecutions=3 providerApiCalls=3 actualSends=1 idempotentHits=2 outboxPending=0
[LEDGER] rows=1 data=[{"idempotency_key":"confirm-mail:BK-904","booking_id":"BK-904","channel":"email","provider_receipt_id":"rcpt-BK-904-1"}]</div>

<p>Look at <code>[SUMMARY]</code>: <strong>3 worker executions</strong> happened across a post-send retry AND a relay crash re-enqueue — yet <code>actualSends=1</code>, <code>idempotentHits=2</code>, and the ledger contains <strong>1 exact row</strong> (<code>rcpt-BK-904-1</code>). <strong>Why did <code>exec#3</code> still run even though Relay 1 and Relay 2 used the exact same <code>jobId=outbox-1</code>?</strong> Because Demo 2 intentionally sets <code>removeOnComplete: true</code> — as soon as <code>exec#2</code> completed, BullMQ deleted the <code>outbox-1</code> job hash from Redis (just like Trap A1), so <code>jobId</code> could not block Relay 2's re-enqueue, proving that <strong>only the downstream <code>idempotencyKey</code></strong> saved us from sending twice! And if the interviewer pushes harder: <em>"Wait — what if the external SMTP server does NOT support idempotency keys?"</em> Answer honestly: <em>"Then distributed exactly-once is mathematically impossible. You explicitly choose the business trade-off: at-least-once (acceptable for a confirmation email if rare duplicates are logged/minimized via state check) vs at-most-once (claim row first, never duplicate, accept rare dropped sends) — or switch to an API/gateway that supports idempotency keys plus a reconciliation job (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Lesson 3.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a>)."</em></p>

<p>On a real PostgreSQL + Prisma codebase (illustrative whiteboard snippet — does not run here because this environment has no PostgreSQL/Prisma server; the exact transactional semantics ran in Demo 2 above on <code>node:sqlite</code>), wrap <code>SELECT … FOR UPDATE SKIP LOCKED</code>, <code>queue.add()</code>, and <code>UPDATE published_at</code> inside an explicit <code>prisma.&#36;transaction()</code> so row locks stay held across the whole claim-and-publish step (running <code>&#36;queryRaw</code> outside a transaction in autocommit mode releases row locks immediately after <code>SELECT</code>, letting sibling relays grab the exact same batch!). At higher scale, to avoid holding a DB transaction open during Redis I/O, claim rows atomically via <code>UPDATE outbox_events SET claimed_at = NOW() WHERE id IN (SELECT id FROM outbox_events WHERE published_at IS NULL AND claimed_at IS NULL ORDER BY id LIMIT 50 FOR UPDATE SKIP LOCKED) RETURNING id, event_key, payload</code>. Either way, <strong>the relay remains at-least-once</strong>: if the relay crashes or Postgres rolls back after <code>queue.add()</code> and before commit, those rows are published again, so downstream idempotency is still mandatory:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Illustrative Prisma + PostgreSQL snippet (not executed here; requires Postgres/Prisma)</span>
<span class="tok-comment">// 1) Atomic booking + outbox insert in one PostgreSQL transaction</span>
await prisma.&#36;transaction(async (tx) =&gt; {
  const booking = await tx.booking.create({ data: { id: bookingId, studentId, room } });
  await tx.outboxEvent.create({
    data: {
      eventKey: &#96;booking.confirmed:&#36;{booking.id}&#96;,
      payload: { bookingId: booking.id, idempotencyKey: &#96;confirm-mail:&#36;{booking.id}&#96; },
    },
  });
});

<span class="tok-comment">// 2) Multi-relay safe claiming: MUST run inside prisma.$transaction so row locks stay held</span>
<span class="tok-comment">// until UPDATE published_at commits (still at-least-once if crash happens between add &amp; commit!)</span>
await prisma.&#36;transaction(async (tx) =&gt; {
  const batch = await tx.&#36;queryRaw&lt;Array&lt;{ id: number; payload: Record&lt;string, unknown&gt; }&gt;&gt;&#96;
    SELECT id, event_key, payload
    FROM outbox_events
    WHERE published_at IS NULL
    ORDER BY id
    LIMIT 50
    FOR UPDATE SKIP LOCKED
  &#96;;
  if (batch.length === 0) return;

  for (const row of batch) {
    await queue.add('send-booking-confirmation', row.payload, { jobId: &#96;outbox-&#36;{row.id}&#96; });
  }
  await tx.outboxEvent.updateMany({
    where: { id: { in: batch.map((r) =&gt; r.id) } },
    data: { publishedAt: new Date() },
  });
});</code></pre>

<h3>5. Whiteboard System Design &amp; Hands-on Proof 3: Sizing <code>concurrency</code>, <code>limiter</code>, and Broker Defense</h3>
<p>When an interviewer says <em>"Design a reliable notification &amp; webhook delivery system for 10,000 bookings/hour"</em>, do not jump straight into drawing Kafka boxes. Walk this <strong>5-step whiteboard flow</strong> cleanly in 5 minutes:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 45s</span><span class="lz-t">Clarify scale &amp; SLAs</span><span class="lz-d">Ask: average vs peak rate? Latency target (seconds vs minutes)? Ordering per user required? External API caps (e.g., 20 req/s SMTP)? Must survive 10-min outage?</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 60s</span><span class="lz-t">Back-of-the-envelope math</span><span class="lz-d">Convert to jobs/sec, use Little's Law (<code>minConcurrency = ceil(λ × latency)</code> for target rate <code>λ</code>), compute net drain time <code>backlog / (cap − arrival)</code> for both avg &amp; peak outages, and estimate Redis RAM stating job-size assumptions.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 90s</span><span class="lz-t">Core pipeline</span><span class="lz-d">API (202/201) → Postgres Tx (business + <code>outbox_events</code>) → Relay → BullMQ queues split by priority/SLA (<code>mail-otp</code> vs <code>mail-bulk</code>) → Workers with <code>limiter</code> + <code>AbortSignal</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · 60s</span><span class="lz-t">Failure &amp; security paths</span><span class="lz-d">Transient retries (exp backoff + jitter), <code>UnrecoverableError</code> → DLQ with runbook replay, provider idempotency keys, SSRF/payload guards, Redis <code>noeviction</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · 45s</span><span class="lz-t">Observability &amp; evolution</span><span class="lz-d">Propagate <code>correlationId</code>, alert on <code>oldest_waiting_seconds</code>/<code>stalled</code>/Redis RAM, and state the exact revisit triggers for moving to RabbitMQ, SQS, or Kafka later.</span></div>
</div>

<h4>Hands-on Proof 3: Back-of-the-envelope sizing + live BullMQ 5 <code>concurrency</code> vs <code>limiter</code> benchmark</h4>
<p>In <code>chay/job-9-4-phong-van/03-uoc-luong-va-concurrency-limiter.mjs</code>, Part A prints all whiteboard assumptions explicitly (including measuring one real lean BullMQ job hash in Redis via <code>MEMORY USAGE</code> alongside a conservative <code>1536 B/job</code> estimate), calculates minimum concurrency via Little's Law (<code>L = λ × W</code> — the <em>minimum</em> slots needed to sustain target throughput <code>λ</code>), and computes backlog drain time with the real formula <code>backlog / (cap − arrival)</code> for both normal and 5× peak outages. Part B then benchmarks real BullMQ 5 workers against a simulated <code>20 req/s</code> (<code>5 req / 250 ms</code>) provider cap with <code>80 ms</code> latency:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-4-phong-van/03-uoc-luong-va-concurrency-limiter.mjs (excerpt: Little's Law, drain math, limiter)</span>
const bookingsPerHour = 10000;
const avgRate = bookingsPerHour / 3600;         <span class="tok-comment">// ~2.78 jobs/s</span>
const peakRate = avgRate * 5;                   <span class="tok-comment">// ~13.89 jobs/s (5x peak assumption)</span>
const smtpLatencySec = 0.12;                    <span class="tok-comment">// 120ms average SMTP latency assumption</span>
const providerCapPerSec = 20;                   <span class="tok-comment">// external cap: 20 req/s</span>
const approxBytesPerJob = 1536;                 <span class="tok-comment">// conservative ~1.5 KB/job assumption (verify via MEMORY USAGE)</span>

<span class="tok-comment">// Little's Law gives the MINIMUM slots for target rate lambda:</span>
const minConcPeak = Math.ceil(peakRate * smtpLatencySec);         <span class="tok-comment">// ceil(1.67) = 2 slots for 5x peak</span>
const minConcAtCap = Math.ceil(providerCapPerSec * smtpLatencySec); <span class="tok-comment">// ceil(2.4) = 3 slots to saturate 20 req/s</span>

<span class="tok-comment">// True drain time accounts for NEW jobs still arriving: backlog / (cap - arrivalRate)</span>
const drainAvgSec = Math.ceil(avgRate * 600) / (providerCapPerSec - avgRate);   <span class="tok-comment">// 1667 / (20 - 2.78) ≈ 96.8s</span>
const drainPeakSec = Math.ceil(peakRate * 600) / (providerCapPerSec - peakRate); <span class="tok-comment">// 8334 / (20 - 13.89) ≈ 1363.7s (~22.7m)</span>

<span class="tok-comment">// Run 3 in Part B: concurrency intentionally above Little's min (ceil(20*0.08)=2) stays safe WITH limiter</span>
const worker = new Worker(queueName, processor, {
  connection,
  concurrency: 8,
  limiter: { max: 5, duration: 250 },           <span class="tok-comment">// max 5 jobs per 250ms = 20 jobs/s steady-state cap</span>
});</code></pre>

<p>Run <code>node chay/job-9-4-phong-van/03-uoc-luong-va-concurrency-limiter.mjs</code> (measured on one real run on macOS arm64, Node <code>v26.8.1</code>, Redis <code>8.2.2</code>, BullMQ <code>5.81.6</code>; your timings will vary slightly):</p>
<div class="out">=== PHAN A: Phep tinh uoc luong tren bang trang (Back-of-the-Envelope) ===
[ASSUMPTIONS] 10000 bookings/h | peak=5x | smtpLatency=120ms | providerCap=20 req/s | outage=10m | assumedJobSize=1536 B (measured 1 hash via MEMORY USAGE=766 B)
[CALC_RATE] avgRate=2.78/s peakRate=13.89/s | Little minConc: peak=2, atCap=3
[CALC_DRAIN] avgOutage(10m): backlog=1667 jobs, drain=backlog/(20-2.78)=96.8s, estRAM=2.44 MB
[CALC_DRAIN] peakOutage(10m): backlog=8334 jobs, drain=backlog/(20-13.89)=1363.7s (~22.7m), estRAM=12.21 MB

=== PHAN B: Do that BullMQ 5 voi tran nha cung cap 5 req / 250ms (20 req/s) ===
[BENCH] 1) concurrency=1 (no limit)  | jobs=15 elapsedMs=1243 throughput=12.1 jobs/s | ok200=15 rejected429=0
[BENCH] 2) concurrency=8 (no limit)  | jobs=15 elapsedMs=165 throughput=90.9 jobs/s | ok200=5 rejected429=10
[BENCH] 3) concurrency=8 + limiter   | jobs=15 elapsedMs=597 throughput=25.1 jobs/s | ok200=15 rejected429=0</div>

<p>Two critical whiteboard lessons jump straight off Part A before you even look at Part B:</p>
<ul>
  <li><strong>Never divide <code>backlog / cap</code> when estimating recovery time!</strong> New bookings keep arriving while you drain, so your net drain rate is <code>cap − arrivalRate</code>. At average load (<code>2.78/s</code>), a 10-minute outage (<code>1667</code> jobs) clears in <code>1667 / (20 − 2.78) ≈ 96.8 s</code> (~97 s). If the exact same 10-minute outage hits during a <strong>5× peak</strong> (<code>13.89/s</code>), the backlog jumps to <code>8334</code> jobs AND net drain speed drops to <code>6.11/s</code> — taking <strong><code>1363.7 s</code> (~23 minutes)</strong> to clear! (And if <code>arrivalRate &ge; cap</code>, the queue grows unbounded.) Saying this out loud immediately separates strong engineers from formula-reciters.</li>
  <li><strong>Always label RAM estimates as assumptions and cite how to measure for real:</strong> <code>estRAM=2.44 MB</code> (avg) / <code>12.21 MB</code> (peak) uses a conservative whiteboard assumption of <code>1536 B/job</code> (~1.5 KB, roughly 2× the <code>766 B</code> raw hash we just measured on Redis 8.2.2 via <code>MEMORY USAGE bull:labflow-iv-mem-sample:1</code> to leave headroom for wait lists, event streams, and larger payloads). In production, measure real jobs with <code>MEMORY USAGE bull:&lt;queue&gt;:&lt;id&gt;</code>.</li>
</ul>

<p>Now look at Part B — why did we run <code>concurrency=8</code> when Little's Law for <code>80 ms</code> latency at <code>20 req/s</code> only needs <code>ceil(20 × 0.08) = 2</code> slots? Because Little's Law gives the <em>minimum</em> slots needed to hit target rate <code>λ</code>; intentionally setting <code>concurrency=8</code> proves both sides of real-world sizing:</p>
<ul>
  <li><strong><code>concurrency=1</code> (<code>1243 ms</code>, <code>0</code> HTTP 429s):</strong> Safe, but underutilizes our <code>20 req/s</code> budget (only <code>12.1 jobs/s</code> because <code>1 / 0.08s = 12.5/s</code> max).</li>
  <li><strong><code>concurrency=8</code> without limiter (<code>165 ms</code>, <code>10/15</code> HTTP 429s!):</strong> Oversized concurrency without a limiter looks "fast" on paper, yet <strong>two-thirds of requests were rejected by the provider</strong>! In production, those 429s trigger retries and worsen the storm.</li>
  <li><strong><code>concurrency=8 + limiter</code> (<code>597 ms</code>, <code>15/15</code> HTTP 200, <code>0</code> HTTP 429s):</strong> Proves that once a BullMQ <code>limiter</code> guards the queue, extra concurrency slots stay <strong>100% safe</strong> (surplus slots simply wait for the limiter budget while absorbing latency spikes) and cut drain time by more than half vs <code>concurrency=1</code>. (Note on the short-run <code>25.1 jobs/s</code> figure: 15 jobs split into 3 batches of 5 fire at <code>t=0ms</code>, <code>t=250ms</code>, and <code>t=500ms</code> + <code>80ms</code> latency ≈ <code>580–600ms</code>; over a sustained backlog, steady-state throughput converges to <code>5 / 0.25s = 20 jobs/s</code>.)</li>
</ul>

<h4>Defending your broker choice in 30 seconds</h4>
<p>Interviewers love asking <em>"Why BullMQ and not Kafka/RabbitMQ/SQS?"</em> Keep this crisp 30-second defense matrix in your pocket (full 10-criteria deep dive in <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Lesson 7.4</a>):</p>

<table>
  <thead>
    <tr>
      <th>Tool</th>
      <th>Say "I would choose this when…"</th>
      <th>Acknowledge this honest weakness</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>PostgreSQL table (<code>SKIP LOCKED</code>)</strong></td>
      <td>Low-to-moderate volume, team already runs Postgres, zero extra infra allowed, strict transactional coupling with DB rows.</td>
      <td>Polling adds DB load; no rich built-in rate limiter, flow DAGs, or ultra-low-latency push at high volume.</td>
    </tr>
    <tr>
      <td><strong>BullMQ 5 (on Redis)</strong></td>
      <td>Node.js/TypeScript backend needing job states, long delays (e.g. 24h reminders) cancelable by <code>jobId</code>, <code>FlowProducer</code>, <code>limiter</code>, and fast setup on 1 VPS.</td>
      <td>Bound by Redis RAM (needs <code>noeviction</code> + cleanup caps); tight coupling to BullMQ's Redis/Lua model limits polyglot Java/Go consumers.</td>
    </tr>
    <tr>
      <td><strong>RabbitMQ (AMQP 0-9-1)</strong></td>
      <td>Polyglot microservices (Node.js + Spring Boot + Python) needing complex topic/header routing and protocol-level pub/sub + queues.</td>
      <td>Extra broker cluster to operate; delayed/cancelable individual jobs are less ergonomic than BullMQ.</td>
    </tr>
    <tr>
      <td><strong>Amazon SQS (Standard / FIFO)</strong></td>
      <td>Team is all-in on AWS / serverless Lambda and wants zero broker maintenance with managed DLQs.</td>
      <td>Max built-in delay is 15 minutes (<code>900s</code>); cannot cancel a single scheduled message by business ID; cloud vendor lock-in.</td>
    </tr>
    <tr>
      <td><strong>Apache Kafka</strong></td>
      <td>High-throughput event streaming where multiple independent consumer groups need ordered partitions and multi-day historical replay.</td>
      <td>Heavy operational footprint (KRaft — Kafka's built-in consensus metadata layer — and partition rebalancing); not a traditional per-job task queue with arbitrary delays or per-job cancellation.</td>
    </tr>
  </tbody>
</table>

<h3>6. "What if…?", the attacker's angle, and real stories you can cite</h3>
<p>Great candidates turn unexpected <em>"What if…?"</em> probes into their strongest moments:</p>
<ul>
  <li><strong>What if the interviewer asks a question about a broker you have never used in production (e.g., Kafka partition rebalancing or RabbitMQ quorum queues — replicated fault-tolerant queues)?</strong> Never bluff. Say cleanly: <em>"I have built and operated BullMQ on Redis in my projects; I have not operated Kafka in production yet. From my study of Kafka's log model, I know consumer-group rebalancing pauses partition consumption and requires idempotent consumers — if I had to tune it in production, I would inspect consumer lag (how many messages consumers trail behind) and cooperative sticky assignment (incremental rebalancing that avoids stopping all consumers at once) docs first."</em> Honesty + accurate mental model scores far higher than guessing (<a href="/courses/interview-prep/learn?lessonSlug=pv-8-3-ky-thuat">IT Interview Prep 8.3</a>).</li>
  <li><strong>What if the interviewer changes the constraint mid-question ("Now imagine 100× traffic and a Spring Boot billing service joins")?</strong> Do not cling defensively to BullMQ! Smile and say: <em>"That crosses our revisit trigger — once a Java/Spring Boot service must consume the same events or replay 7 days of history, we keep the Transactional Outbox intact and swap the broker behind our queue port from BullMQ to RabbitMQ or Kafka without rewriting booking domain logic."</em></li>
  <li><strong>What if you freeze for 5 seconds on a whiteboard question?</strong> Buy structured time out loud: <em>"Let me trace the failure boundary step by step: first API → DB, then DB → Queue, then Queue → Worker → External API."</em> Walking the pipeline left-to-right almost always reveals the exact bug or race condition!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Ignoring the attacker's perspective in queue design interviews (Security &amp; Abuse).</strong> Security-minded interviewers frequently ask: <em>"What could a malicious user do to your background queue?"</em> Four real attack vectors to name and block: (1) <strong>Queue Flooding / Resource Exhaustion (DoS)</strong> — an attacker spams an endpoint that enqueues heavy image-resizing or AI jobs, filling Redis RAM or starving normal users → defend with per-user API rate limits, separate queues for heavy vs critical OTP jobs, and bounded payload sizes; (2) <strong>SSRF (Server-Side Request Forgery) via Webhook Delivery Workers</strong> — a user registers webhook URL <code>http://169.254.169.254/latest/meta-data/</code> or <code>http://127.0.0.1:6379</code> and tricks your worker into probing internal networks → validate DNS resolution against private/loopback IP ranges on every redirect and enforce strict timeouts; (3) <strong>PII (Personally Identifiable Information) / Secret Exposure in Redis</strong> — storing raw passwords, JWTs, or credit card fields in <code>job.data</code> exposes them to Redis backups, Bull Board, and logs → store only IDs and fetch secrets/data at execution time; (4) <strong>Unauthenticated Bull Board / Redis</strong> — exposing Bull Board without admin auth or binding Redis to <code>0.0.0.0:6379</code> without password/ACL lets attackers inject arbitrary jobs or wipe queues → bind Redis to private Docker networks, require strong passwords, and put Bull Board behind VPN/admin RBAC.</p></div>

<div class="note-ct">
  <p><strong>Turning real production incidents into memorable interview answers:</strong> Instead of abstract textbook examples, reference real incidents accurately (without exaggerating):</p>
  <ul>
    <li><strong>From <code>cuongthai.com</code> (real operational lessons):</strong> (1) <em>Why async queues exist</em>: Cloudflare cuts HTTP requests after ~100–125 seconds with error <code>524</code>, forcing long-running AI/background tasks off the request path; (2) <em>Why "queuing" is not "deduplication"</em>: on <strong>19–20/08/2026</strong>, parallel desktop release triggers caused 11 version bumps in 4.5 hours and built one release twice overlapping — because GitHub Actions <code>concurrency:</code> queues runs rather than deduplicating them, solved only by checking active runs + already-published versions in a single guarded release script + workflow gate; (3) <em>Why test/dev sandboxes matter for workers</em>: on <strong>10/10/2026</strong>, a dev/test run pointed at production R2 and email credentials left 98 test files on prod R2 and fired real emails to fake addresses — solved by defaulting non-production environments to storage &amp; email sandboxes; (4) <em>Real lease + heartbeat design</em>: CT Work assigns tasks to AI agents using a timed <strong>lease</strong> with heartbeats and a 60-second reaper that flags expired leases as <code>Blocked</code> — the exact same conceptual family as BullMQ job locks and stalled checks!</li>
    <li><strong>From well-known public postmortems (cite with exact year &amp; source):</strong> <strong>GitLab.com (31/01/2017</strong>, official postmortem 10/02/2017) — scheduled <code>pg_dump</code> backups silently failed due to a version mismatch while alert emails were rejected by DMARC, proving why background maintenance jobs need tested restore drills and verified alerting; <strong>Stripe Engineering (2017</strong>, <code>stripe.com/blog/idempotency</code>) — the canonical production reference for deterministic idempotency keys across retries.</li>
  </ul>
</div>

<h3>7. How companies actually run queue interviews and code reviews</h3>
<p>Knowing what happens behind the hiring curtain helps you prepare the exact skills teams actually grade:</p>
<ul>
  <li><strong>The take-home / PR review test ("What if this job runs twice?"):</strong> Many Node.js teams give candidates a small repo with an Express route + BullMQ worker and ask for a code review. Reviewers check whether you immediately spot: (a) missing <code>maxRetriesPerRequest: null</code> on the worker Redis connection, (b) missing <code>removeOnComplete</code> / <code>removeOnFail</code> caps, (c) non-idempotent side effects inside a retryable worker, (d) missing <code>AbortSignal</code> / timeout on outbound <code>fetch</code>, and (e) missing <code>SIGTERM</code> → <code>worker.close()</code> graceful shutdown.</li>
  <li><strong>The 60-second structured verbal pitch (EN &amp; VI):</strong> For OJT and backend interviews at multinational or outsourcing teams (like FPT Software), interviewers often ask you to explain a technical architecture point in short, clear English. Practice this reusable 4-beat template aloud until it feels natural (text template — not executable code):</li>
</ul>

<pre><code class="language-text">[60-second Queue Answer Template — Practice Aloud]
1. Failure boundary (10s):
   "In distributed systems, network failures mean queues guarantee at-least-once
    delivery, not exactly-once — a worker can crash right after sending an email."

2. Mechanism (20s):
   "In our LabFlow booking service, we write the booking and an outbox row in
    one PostgreSQL transaction, relay it to BullMQ on Redis, and pass a
    deterministic idempotency key to the external provider."

3. Trade-off (15s):
   "The trade-off is eventual consistency of a few hundred milliseconds and an
    extra relay loop to monitor, plus Redis memory must use noeviction with
    removeOnComplete caps."

4. Guardrail / proof (15s):
   "We verify duplicate retries and stalled re-runs in integration tests against
    a real Redis instance, and alert on oldest waiting job age and stalled counts."</code></pre>

<h3>8. What interviewers will ask (4 progressive live-drill Q&amp;As)</h3>
<p>Practice answering each question aloud <em>before</em> reading the model answer, then test yourself against the interviewer's follow-up probe:</p>
<ol>
  <li><strong>Intern / OJT — "In your Node.js project, why did you add BullMQ + Redis instead of just calling <code>sendEmail()</code> without <code>await</code> in the Express route?"</strong>
    <ul>
      <li><em>Model answer:</em> Calling <code>sendEmail()</code> without <code>await</code> keeps the work in Node.js process RAM: if the container restarts during a deploy or crashes on OOM, every in-flight email vanishes silently with zero retries, no visibility, and no rate control if 500 students book at once. Moving it to BullMQ on Redis decouples HTTP response latency (preventing gateway timeouts like Cloudflare 524), persists jobs across restarts, retries transient SMTP errors with exponential backoff, and lets us throttle outbound calls cleanly.</li>
      <li><em>Follow-up "why?" probe:</em> "What if Redis itself restarts — do you lose all queued jobs?" → Answer: With default in-memory Redis or infrequent RDB (periodic memory snapshot) backups, recent jobs can be lost; for important work, enable Redis AOF (Append-Only File command log: <code>appendonly yes</code>, <code>appendfsync everysec</code>) and use Transactional Outbox in PostgreSQL as the source of truth so unsent events can always be replayed.</li>
      <li><em>Common mistake:</em> Saying "without <code>await</code> it blocks the Node.js event loop" (false — async network I/O is non-blocking; the real issue is durability, retryability, observability, and backpressure).</li>
    </ul>
  </li>
  <li><strong>Junior (1–2 years) — "Our BullMQ worker retries failed jobs 5 times, and yesterday a customer received 3 duplicate emails. How could that happen and how do you fix it?"</strong>
    <ul>
      <li><em>Model answer:</em> First, diagnose which mechanism caused the duplicates by checking the sent-mail log against Redis job metadata (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a>): (1) producer enqueued multiple <code>jobId</code>s, (2) <code>removeOnComplete: true</code> erased a custom <code>jobId</code> letting a second enqueue run, (3) Attempt 1 sent the email and threw on a later step (e.g., DB audit write), so Attempts 2–3 resent it, or (4) worker stalled past <code>lockDuration</code> after sending. Fix at two layers: deduplicate enqueues (<code>deduplication: { id, ttl }</code>) AND make the side effect idempotent — using a provider <code>Idempotency-Key</code> or a DB state machine + reconciliation, while keeping non-critical logging from failing the whole job after delivery.</li>
      <li><em>Follow-up "why?" probe:</em> "Why not just insert a row into a <code>sent_emails</code> table BEFORE calling SMTP and skip if it exists?" → Answer: Claim-before-send stops duplicates, but flips semantics from at-least-once to <strong>at-most-once</strong>: if the worker crashes between inserting the row and finishing the SMTP call, the email is silently dropped unless you have a <code>sending → sent</code> state machine and a reconciliation job.</li>
      <li><em>Common mistake:</em> Turning off retries globally (<code>attempts: 1</code>) — which trades duplicates for silent data loss whenever SMTP hiccups.</li>
    </ul>
  </li>
  <li><strong>Mid (2–3 years) — "We save an order in PostgreSQL and call <code>queue.add()</code> right after. Under heavy load, about 1 in 1,000 orders never triggers a confirmation job. Why, and how do you eliminate that gap?"</strong>
    <ul>
      <li><em>Model answer:</em> That is the classic <strong>dual-write problem</strong>: PostgreSQL committed the order, then Redis blipped, timed out, or the Node process died before <code>queue.add()</code> succeeded — leaving the DB and queue permanently out of sync (and reversing the order to call <code>queue.add()</code> before commit creates the opposite bug: phantom jobs for rolled-back transactions). Fix it with the <strong>Transactional Outbox pattern</strong>: insert the order and an <code>outbox_events</code> row inside the <em>same</em> PostgreSQL transaction, then run a separate relay (using <code>FOR UPDATE SKIP LOCKED</code> when scaled) to push pending rows into BullMQ and mark them published, backed by idempotent workers.</li>
      <li><em>Follow-up "why?" probe:</em> "If the relay crashes after <code>queue.add()</code> and before updating <code>published_at</code>, won't the relay push the event twice?" → Answer: Yes! Transactional Outbox guarantees <strong>at-least-once publishing</strong>. In Demo 2, deterministic <code>jobId</code> is only a secondary optimization (it stops blocking duplicates as soon as <code>removeOnComplete: true</code> deletes the completed job hash — which is why <code>exec#3</code> still ran!); the <strong>downstream <code>idempotencyKey</code></strong> is what actually makes duplicate relay pushes 100% safe.</li>
      <li><em>Common mistake:</em> Wrapping <code>await queue.add()</code> inside <code>prisma.&#36;transaction()</code> and assuming Redis rolls back if PostgreSQL rolls back.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ years) — "Your BullMQ worker processes 20,000 webhook deliveries/hour for 500 tenants. Suddenly one tenant's webhook server slows from 100ms to 25 seconds, and ALL 499 other tenants stop receiving webhooks. Explain what broke and how you redesign it."</strong>
    <ul>
      <li><em>Model answer:</em> Classic <strong>head-of-line blocking / noisy-neighbor starvation</strong> plus missing outbound timeouts: every worker concurrency slot filled up waiting 25 seconds on Tenant X's slow endpoint (and because BullMQ has no built-in job timeout, locks kept renewing while slots stayed frozen!). Redesign in four steps: (1) enforce strict per-request <code>AbortSignal.timeout()</code> (e.g., 5s) so no slow endpoint holds a slot for 25s; (2) track per-tenant circuit breakers (automatically pausing calls to a repeatedly failing endpoint) so a broken tenant is backed off or shifted to a dedicated slow/retry queue without blocking healthy tenants; (3) isolate critical vs bulk workloads into separate queues and consider per-tenant fair scheduling / rate caps (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Lesson 5.3</a>); (4) monitor per-queue oldest waiting age and P95 processing duration (the 95th-percentile latency threshold) to detect tenant degradation early.</li>
      <li><em>Follow-up "why?" probe:</em> "Why not simply increase worker <code>concurrency</code> from 10 to 500 to absorb Tenant X's slow responses?" → Answer: Raising concurrency to 500 only delays starvation by seconds while exploding open sockets, RAM usage, and DB connection pool exhaustion — and still lets one broken tenant consume all 500 slots. Isolation, strict timeouts, and per-tenant circuit breaking fix the root cause.</li>
      <li><em>Common mistake:</em> Suggesting "just switch to Kafka" without fixing timeouts or tenant isolation (a single slow consumer inside a Kafka partition causes even worse partition-level head-of-line blocking!).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run all three self-contained proof scripts</strong> (each automatically starts and stops its own local <code>redis-server</code> via <code>spawn</code>) and compare every line with the expected outputs: <code>node chay/job-9-4-phong-van/01-chung-minh-bay-phong-van.mjs</code>, <code>node chay/job-9-4-phong-van/02-live-coding-outbox-idempotent.mjs</code>, and <code>node chay/job-9-4-phong-van/03-uoc-luong-va-concurrency-limiter.mjs</code>.</li>
    <li><strong>Test both sides of <code>lockDuration</code> &amp; <code>maxStalledCount</code>:</strong> inspect <code>[TRAP_B3]</code> in <code>01-chung-minh-bay-phong-van.mjs</code> where Worker 1 is killed with <code>SIGKILL</code> (<code>kill -9</code>) mid-job and Worker 2 detects <code>stalled=1</code> and recovers it. Then in a scratch copy, set <code>maxStalledCount: 0</code> on <code>wB3</code>, re-run, and observe the job move directly to <code>failed</code> instead of re-running! (Bonus: try replacing <code>await sleep(600)</code> in single-worker <code>wB</code> with a 600ms synchronous CPU loop and note that because the same process's stalled timer is blocked too, you hit <code>Missing lock for job … moveToFinished</code> — proving why stalled recovery requires another live worker process.)</li>
    <li><strong>Simulate a 2-minute interview live-coding twist on Demo 2:</strong> in a scratch copy of <code>02-live-coding-outbox-idempotent.mjs</code>, remove the <code>provider_ledger</code> check inside <code>callExternalProvider</code> while keeping <code>jobId: 'outbox-1'</code> and <code>removeOnComplete: true</code>. Re-run and observe <code>actualSends</code> jump from <code>1</code> to <code>3</code> — proving visually why queue-level <code>jobId</code> alone cannot protect against post-send retries or relay crashes.</li>
    <li><strong>Record a 60-second mock answer:</strong> pick <strong>Q3</strong> (exactly-once myth) and <strong>Q7</strong> (dual-write &amp; outbox) from Section 2, set a 60-second timer, and speak your answer aloud using the <strong>4-beat framework</strong> (Mirror → Signal → Trade-off → Guardrail) once in Vietnamese and once in English using the template in Section 7.</li>
  </ol>
  <p><strong>Done when:</strong> All 3 scripts in <code>chay/job-9-4-phong-van/</code> finish cleanly with exit code <code>0</code> (no leftover Redis processes), <code>[TRAP_B3]</code> outputs <code>worker2 stalled=1 recoveredBy=worker-2</code> (and your scratch copy with <code>maxStalledCount: 0</code> fails the job on stall), your unprotected Demo 2 copy shows <code>actualSends=3</code> vs <code>1</code> when guarded, and you can deliver Q3 and Q7 under 60 seconds each without peeking at notes.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">4-Beat Framework</span><span class="v">Structured interview answer sequence: Mirror (failure boundary) → Signal (mechanism) → Trade-off (cost) → Guardrail (verification/monitoring).</span></div>
  <div class="kv"><span class="k">At-least-once delivery</span><span class="v">Guarantee that a job will not be silently lost, at the cost of occasional duplicate delivery during retries, crashes, or relay replays.</span></div>
  <div class="kv"><span class="k">Idempotency Key</span><span class="v">Deterministic client-generated token sent to a database or external provider so repeated executions produce the same single effect.</span></div>
  <div class="kv"><span class="k">Dual-Write Problem</span><span class="v">Inconsistency caused by writing to two independent systems (e.g., PostgreSQL and Redis) without a shared atomic transaction.</span></div>
  <div class="kv"><span class="k">Transactional Outbox</span><span class="v">Pattern that saves domain data and an outbox event row in one local DB transaction, then relays events asynchronously to the queue.</span></div>
  <div class="kv"><span class="k">Lock Renewal vs Job Timeout</span><span class="v">BullMQ's <code>lockDuration</code> detects crashed/frozen workers; healthy workers automatically renew locks, so slow async I/O requires explicit <code>AbortSignal</code> timeouts.</span></div>
  <div class="kv"><span class="k">Little's Law</span><span class="v">Queueing formula <code>L = λ × W</code> used on whiteboards to size worker <code>concurrency</code> from target throughput (<code>λ</code>) and average job latency (<code>W</code>).</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking</span><span class="v">Condition where slow or failing jobs from one noisy tenant occupy worker slots and stall unrelated healthy jobs behind them.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Queue interviews grade engineering judgment, not memorized APIs: answer in <strong>four beats</strong> — failure boundary, concrete mechanism, honest trade-off, and production guardrail.</li>
  <li>Never fall for the four instant-downgrade myths: there is no distributed <em>exactly-once</em>; <code>jobId</code> with <code>removeOnComplete: true</code> does not dedup forever; <code>lockDuration</code> is not a job timeout; and <code>queue.add()</code> does not roll back inside a SQL transaction.</li>
  <li>Combine <strong>Transactional Outbox</strong> (solves dual-write) with <strong>at-least-once relay + idempotent receivers</strong> (provider <code>Idempotency-Key</code> or DB <code>UNIQUE</code> constraints) to survive both DB/Redis blips and mid-flight worker crashes.</li>
  <li>Size workers transparently on the whiteboard using <strong>Little's Law</strong> (<code>minConcurrency = ceil(λ × latency)</code> for target rate <code>λ</code>), compute real backlog drain time with <code>backlog / (cap − arrival)</code> (checking peak load too!), verify Redis job size via <code>MEMORY USAGE</code>, and pair concurrency with BullMQ's <code>limiter</code> to avoid downstream <code>429</code> storms.</li>
  <li>Defend broker choices from real operational constraints (BullMQ vs Postgres vs RabbitMQ vs SQS vs Kafka) and explicitly name your <em>revisit triggers</em> if requirements scale or become polyglot.</li>
  <li>Keep building muscle memory in <a href="/courses/background-jobs/learn?lessonSlug=job-9-5-lab">Lab 9 (job-9-5-lab)</a>, test yourself in <a href="/courses/background-jobs/learn?lessonSlug=job-9-6-quiz">Chapter 9 Quiz</a>, and polish your full project narrative in <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Lesson 10.4</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for BullMQ 5 queues, workers, deduplication, rate limiters, job schedulers, and Redis production config (noeviction).</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Code</span><span class="lc-sub">Inspect real Lua scripts, lock renewal defaults, and TypeScript option definitions directly when preparing for deep technical probes.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust and Predictable APIs with Idempotency (2017)</span><span class="lc-sub">Canonical industry reference explaining idempotency keys and retry safety that interviewers expect backend candidates to understand.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📤</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Transactional Outbox Pattern</span><span class="lc-sub">Clear architectural specification for eliminating dual-write inconsistencies between relational databases and message brokers.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem of Database Outage of January 31, 2017</span><span class="lc-sub">Real-world postmortem showing how silent background backup failures and unverified alert emails compound an incident.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4 · Test và gỡ lỗi hệ bất đồng bộ</span>
<h2>Câu hỏi phỏng vấn về hàng đợi: cách trả lời từ Intern/OJT tới Senior bằng đánh đổi thật và bằng chứng chạy thật</h2>
<p class="lead">Bạn có thể dựng xong một <code>Queue</code> và <code>Worker</code> BullMQ trong mười phút, nhưng vẫn rất dễ khựng lại trong buổi phỏng vấn backend khi người phỏng vấn nghiêng người hỏi tiếp: <em>"Worker sập ngay sau khi trừ tiền thẻ thì sao?"</em> hay <em>"Sao không đặt <code>jobId</code> rồi tuyên bố hệ thống chạy đúng một lần (exactly-once)?"</em> Những câu khẩu hiệu thuộc lòng sẽ vỡ ngay ở câu hỏi đào sâu <em>"vì sao?"</em> thứ hai. Trong bài này, bạn sẽ nắm chắc <strong>khung trả lời 4 nhịp</strong> lặp lại được cho mọi câu hỏi, giải phẫu 13 câu hỏi phỏng vấn tần suất cao nhất từ bậc Intern/OJT tới Senior, tự tay chạy 3 kịch bản chứng minh thật trên BullMQ 5 + SQLite để bẻ gãy các bẫy phỏng vấn kinh điển, và luyện trọn vẹn bài thiết kế bảng trắng + ước lượng sức chứa 5 phút cho kỳ OJT và phỏng vấn backend.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">Phỏng vấn IT 4.1 (Câu hỏi Node.js &amp; JavaScript)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Phỏng vấn IT 7.3 (System design cho junior)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Phỏng vấn IT 2.3 (Kể về thất bại và sự cố)</a> và <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">Thiết kế API 11.1 (Khung trả lời phỏng vấn thiết kế API)</a>: nền tảng phỏng vấn event loop Node.js, cấu trúc kể chuyện STAR và khung thiết kế API HTTP nói chung. Bài này không lặp lại kịch bản hành vi hay REST tổng quát — toàn bộ dung lượng tập trung sâu vào <strong>phỏng vấn kỹ thuật chuyên biệt về hàng đợi và việc chạy nền</strong>: ngữ nghĩa giao nhận (delivery semantics), cơ chế lõi BullMQ 5, live-coding Outbox + Idempotency, bảo vệ lựa chọn broker và ước lượng tải trên bảng trắng.</p></div>
<p>Bài này gom kiến thức xuyên suốt Chương 0–9 thành các mô hình tư duy sẵn sàng trả lời phỏng vấn: vòng đời job (<a href="/courses/background-jobs/learn?lessonSlug=job-1-1-vong-doi">Bài 1.1</a>), thử lại và thông điệp độc (<a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">Bài 2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">Bài 2.2</a>), job treo và timeout (<a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">Bài 2.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">Bài 2.4</a>), idempotency, chống trùng và thứ tự (<a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">Bài 3.1</a>–<a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">3.4</a>), outbox (<a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">Bài 6.2</a>), chọn công cụ (<a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>), deploy an toàn (<a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">Bài 8.4</a>) và chẩn đoán sự cố (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a>). Sau bài này, bạn sẽ gom tay nghề Chương 9 ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-5-lab">Lab 9</a> và đóng gói trọn câu chuyện dự án cuối khoá ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Bài 10.4</a>.</p>

<h3>1. Phỏng vấn viên thật sự chấm điểm bằng gì? Liên tưởng bài thi sát hạch lái xe thực hành</h3>
<p>Hãy hình dung buổi phỏng vấn về hàng đợi giống như <strong>bài thi sát hạch lái xe đường trường có giám khảo ngồi ngay ghế phụ</strong>. Đọc tài liệu API giống như học thuộc biển báo giao thông. Ra đường thật, giám khảo không chỉ hỏi <em>"biển cấm dừng hình gì?"</em> — họ nhìn phản xạ của bạn khi xe tải phía trước phanh gấp trên mặt đường ướt: bạn có liếc gương chiếu hậu, bật xi-nhan, ước lượng khoảng cách phanh và giữ tay lái ổn định không? Trong phòng phỏng vấn backend, giám khảo cũng chấm đúng bốn phản xạ ấy: bạn có nhìn ra chỗ có thể hỏng trước tiên không, nêu đúng cơ chế kỹ thuật không, thừa nhận thẳng cái giá đánh đổi không, và đặt lan can giám sát an toàn chưa?</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Intern / OJT</span><span class="lz-v">Hiểu <strong>vì sao</strong> việc chậm phải tách khỏi HTTP request (timeout, trải nghiệm người dùng, đệm tải đỉnh), nắm vòng đời <code>waiting → active → completed/failed</code> và giải thích được retry + exponential backoff (lùi dần theo luỹ thừa) mà không nhầm hàng đợi với event loop của Node.js.</span></div>
  <div class="lz-layer"><span class="lz-k">Junior (1–2 năm)</span><span class="lz-v">Giải thích rõ <strong>at-least-once</strong> (giao ít nhất một lần) và vì sao <strong>idempotency</strong> (chạy lại an toàn) là bắt buộc, tách lỗi tạm thời khỏi thông điệp độc (<code>UnrecoverableError</code> / DLQ), biết <code>maxmemory-policy noeviction</code> và không nhét cả object ORM phình to vào <code>job.data</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Mid (2–3 năm)</span><span class="lz-v">Giải bài toán <strong>dual-write</strong> (ghi hai nơi) bằng Transactional Outbox, phân biệt rạch ròi <code>lockDuration</code> với job timeout, xử lý <strong>deploy cuốn chiếu &amp; đổi schema dữ liệu job</strong>, lần dấu qua <code>correlationId</code> và tính <code>concurrency</code> + <code>limiter</code> theo độ trễ và trần dịch vụ đích.</span></div>
  <div class="lz-layer"><span class="lz-k">Senior (3+ năm)</span><span class="lz-v">Bảo vệ <strong>đánh đổi giữa các broker</strong> (hàng đợi Postgres vs BullMQ vs RabbitMQ vs SQS vs Kafka) theo ràng buộc vận hành &amp; chi phí, chẩn đoán sự cố production theo kỷ luật đọc-trước-sửa-sau, thiết kế cách ly công bằng chống một khách hàng làm nghẽn toàn hàng đợi và lượng hoá mục tiêu phục hồi — RTO (thời gian ngừng tối đa chấp nhận được để khôi phục) và RPO (lượng dữ liệu mất tối đa chấp nhận được khi sự cố).</span></div>
</div>

<p>Để không nói lan man hay rải từ khoá sáo rỗng, hãy luyện phản xạ trả lời mọi câu hỏi kỹ thuật về hàng đợi theo <strong>khung 4 nhịp</strong> (gọn trong 30–60 giây đầu rồi để người phỏng vấn đào sâu):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhịp 1 · Liếc gương</span><span class="lz-t">Chốt ranh giới hỏng hóc trước</span><span class="lz-d">Nói thẳng điều gì có thể gãy: <em>"Vì mạng có thể đứt sau khi dịch vụ ngoài đã xử lý xong, hàng đợi chỉ đảm bảo at-least-once chứ không có exactly-once phân tán."</em></span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 2 · Xi-nhan</span><span class="lz-t">Nêu cơ chế và công cụ cụ thể</span><span class="lz-d">Gọi đúng tên mẫu và hàm thật: <em>"Em ghi đơn đặt phòng và một dòng outbox trong cùng transaction PostgreSQL, relay đẩy sang BullMQ và gửi <code>idempotencyKey</code> cố định sang nhà cung cấp."</em></span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 3 · Đánh đổi</span><span class="lz-t">Thừa nhận cái giá phải trả</span><span class="lz-d">Mọi kiến trúc đều có giá: <em>"Outbox thêm một bước relay nên dữ liệu nhất quán sau cùng (eventual consistency) trễ vài trăm mili-giây và cần job dọn các dòng đã gửi."</em></span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 4 · Lan can</span><span class="lz-t">Chốt bằng cách kiểm chứng &amp; giám sát</span><span class="lz-d">Chứng minh bạn đã làm thật: <em>"Em đặt cảnh báo tuổi job chờ lâu nhất (<code>oldest_waiting_seconds</code>) và số lần <code>stalled</code>, ép Redis <code>noeviction</code> + <code>removeOnComplete</code> và viết test tích hợp chạy trùng."</em></span></div>
</div>

<h3>2. Sáu cụm câu hỏi tần suất cao nhất — và 13 câu bạn gần như chắc chắn sẽ gặp</h3>
<p>Dù phỏng vấn OJT ở công ty outsourcing (như FPT Software) hay phỏng vấn backend công ty sản phẩm, câu hỏi về hàng đợi gần như luôn xoay quanh <strong>sáu cụm cố định</strong>. Nhớ bản đồ này để dù câu hỏi được diễn đạt khác đi, bạn vẫn nhận ra ngay nó thuộc cụm nào:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Vì sao cần hàng đợi &amp; thiết kế API bất đồng bộ</div><div class="lz-nsub">Timeout ở cổng HTTP (ví dụ Cloudflare 524), đệm tải đỉnh, trả <code>202 Accepted</code> + hỏi lại trạng thái, và giữ <code>job.data</code> gọn nhẹ (chỉ gửi ID).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cam kết giao nhận, idempotency &amp; chống trùng</div><div class="lz-nsub">Vì sao exactly-once phân tán là huyền thoại, phân biệt <code>jobId</code> vs <code>deduplication</code> vs ràng buộc <code>UNIQUE</code> CSDL vs idempotency key nhà cung cấp, và đánh đổi claim-trước-khi-gửi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Retry, backoff, thông điệp độc, lock &amp; timeout</div><div class="lz-nsub">Exponential backoff + jitter (nhiễu ngẫu nhiên), tách lỗi tạm thời khỏi <code>UnrecoverableError</code>, hàng đợi lỗi DLQ &amp; replay an toàn, <code>lockDuration</code> khác job timeout (<code>AbortSignal</code>) và <code>maxStalledCount</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ghi hai nơi (dual-write), Transactional Outbox &amp; thứ tự</div><div class="lz-nsub">CSDL commit xong mà Redis rớt (hoặc ngược lại), bảng Outbox PostgreSQL + relay <code>FOR UPDATE SKIP LOCKED</code>, và giữ thứ tự theo thực thể / khoá lạc quan.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Chọn broker &amp; ước lượng sức chứa</div><div class="lz-nsub">Bảo vệ lựa chọn BullMQ vs RabbitMQ vs SQS vs Kafka vs hàng đợi Postgres không chạy theo trào lưu; tính <code>concurrency</code>, <code>limiter</code>, thời gian xả tồn đọng và RAM Redis.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Vận hành production, deploy &amp; cấp cứu sự cố</div><div class="lz-nsub">Tắt êm worker (<code>worker.close(false)</code>), tiến hoá schema job Expand–Migrate–Contract, Redis <code>noeviction</code>, lần dấu <code>correlationId</code> và chẩn đoán phình hàng đợi / OOM trong 5 phút.</div></div></div>
</div>

<p>Dùng bảng 13 câu hỏi cốt lõi này để tự rà lỗ hổng trước mọi buổi phỏng vấn:</p>

<table>
  <thead>
    <tr>
      <th>#</th>
      <th>Câu hỏi hay gặp</th>
      <th>Phỏng vấn viên THẬT SỰ đang đo gì?</th>
      <th>Ý chốt ghi điểm (Green flag)</th>
      <th>Câu trả lời bẫy mất điểm (Red flag)</th>
      <th>Ôn lại</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Q1</strong></td>
      <td>Sao phải dựng hàng đợi thay vì dùng <code>setImmediate()</code> hay gọi <code>sendEmail()</code> bỏ qua <code>await</code> ngay trong Express?</td>
      <td>Hiểu độ bền (durability) và tách tải khi sập/tăng đột biến.</td>
      <td>Việc trong RAM tiến trình mất sạch khi deploy/crash; không có retry, không điều tiết tải (backpressure), không quan sát được; hàng đợi lưu bền bên ngoài và đệm tải đỉnh.</td>
      <td>"Vì Node.js đơn luồng nên hàm async chặn Express." (I/O bất đồng bộ không chặn luồng; độ bền và đệm tải mới là lý do cốt lõi.)</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-0-1-mo-hinh">0.1</a></td>
    </tr>
    <tr>
      <td><strong>Q2</strong></td>
      <td>Có nên nhét nguyên object người dùng và đơn đặt phòng vào <code>job.data</code>?</td>
      <td>Nhận thức về dữ liệu cũ (stale data), RAM Redis và bảo mật PII.</td>
      <td>Chỉ gửi ID tối giản + siêu dữ liệu (<code>bookingId</code>, <code>correlationId</code>); worker đọc trạng thái mới nhất từ CSDL để tránh xử lý đơn đã huỷ, tránh phình RAM Redis và tránh lộ thông tin cá nhân.</td>
      <td>"Có, để tiết kiệm 1 câu truy vấn SQL." (Bỏ qua lỗi dữ liệu cũ khi người dùng đổi/huỷ lịch trước lúc worker chạy và nguy cơ đầy RAM Redis.)</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-1-3-du-lieu">1.3</a></td>
    </tr>
    <tr>
      <td><strong>Q3</strong></td>
      <td>Làm sao đảm bảo job thanh toán hoặc gửi email chạy "đúng một lần" (exactly-once)?</td>
      <td>Bản lĩnh hệ phân tán (hiểu thực tế at-least-once).</td>
      <td>Không có exactly-once phân tán qua ranh giới mạng; kết hợp <strong>giao ít nhất một lần (at-least-once)</strong> + <strong>xử lý idempotent</strong> (ràng buộc <code>UNIQUE</code> cho ghi CSDL nội bộ, <code>Idempotency-Key</code> nhà cung cấp hoặc máy trạng thái + đối soát cho API ngoài). Sắc thái cần nhớ: transaction/EOS của Kafka chỉ đúng <em>trong ranh giới Kafka</em> (đọc–xử lý–ghi topic), còn SQS FIFO chỉ khử trùng trong cửa sổ 5 phút theo dedup-id — tác động ra ngoài (gửi mail, trừ tiền thẻ) vẫn là at-least-once.</td>
      <td>"Dùng Kafka / SQS FIFO / <code>jobId</code> của BullMQ là chạy đúng một lần tuyệt đối."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-3-1-at-least-once">3.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">3.2</a></td>
    </tr>
    <tr>
      <td><strong>Q4</strong></td>
      <td>Đặt <code>jobId</code> tuỳ chọn trong BullMQ có chặn chạy trùng vĩnh viễn không?</td>
      <td>Kinh nghiệm thực chiến với BullMQ vs chỉ đọc lướt lý thuyết.</td>
      <td>Không! <code>jobId</code> chỉ chặn trùng chừng nào job hash còn nằm trong Redis. Nếu bật <code>removeOnComplete: true</code> xoá job hash ngay khi xong, lần <code>add()</code> tiếp theo cùng <code>jobId</code> sẽ tạo thành job mới và chạy lại! Phải dùng <code>deduplication: { id, ttl }</code> cho cửa sổ thời gian VÀ chốt idempotency ở đích.</td>
      <td>"Có, BullMQ nhớ mọi <code>jobId</code> đã chạy mãi mãi."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-3-3-dedup">3.3</a></td>
    </tr>
    <tr>
      <td><strong>Q5</strong></td>
      <td>Lỗi tạm thời (transient error) khác thông điệp độc (poison message) thế nào, và replay DLQ sao cho an toàn?</td>
      <td>Biết cách tránh bão retry làm tắc worker và tránh vòng lặp replay mù.</td>
      <td>Lỗi tạm thời (SMTP 421, timeout mạng) → retry với exponential backoff + jitter; lỗi vĩnh viễn/độc (JSON hỏng, sai cú pháp email, bản ghi đã xoá) → dừng ngay bằng <code>UnrecoverableError</code>, đẩy vào tập failed / hàng đợi lỗi (DLQ). Replay an toàn: soi nguyên nhân gốc trước, sửa mã hoặc dữ liệu, rồi mới replay từng lô nhỏ theo kiểu idempotent.</td>
      <td>Cứ có ngoại lệ là thử lại 10 lần cách nhau cố định 1 giây, hoặc đẩy lại toàn bộ DLQ khi chưa sửa lỗi.</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-2-1-retry">2.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-2-doc">2.2</a></td>
    </tr>
    <tr>
      <td><strong>Q6</strong></td>
      <td>Làm sao chặn một job bị treo mãi trong BullMQ? <code>lockDuration</code> có tự cắt timeout không?</td>
      <td>Hiểu sâu nội bộ BullMQ (một trong những hiểu nhầm phổ biến nhất).</td>
      <td>Không! BullMQ 5 không có tuỳ chọn timeout dựng sẵn cho job. Chừng nào tiến trình worker còn sống và event loop không bị kẹt cứng, BullMQ tự động gia hạn khoá vượt qua <code>lockDuration</code>; phải tự cài <code>AbortSignal.timeout()</code> / timeout gọi mạng. Chỉ khi worker chết hoặc kẹt CPU mất khoá mới kích hoạt phục hồi stalled (giới hạn bởi <code>maxStalledCount</code>, mặc định <code>1</code>, vượt quá sẽ chuyển sang <code>failed</code>).</td>
      <td>"Đặt <code>lockDuration: 30000</code> để BullMQ tự huỷ job sau 30 giây."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-2-3-stalled">2.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-2-4-timeout">2.4</a></td>
    </tr>
    <tr>
      <td><strong>Q7</strong></td>
      <td>Transaction CSDL vừa commit xong thì <code>queue.add()</code> lỗi do Redis chớp mạng. Xử lý sao?</td>
      <td>Bài toán ghi hai nơi (dual-write) và Transactional Outbox.</td>
      <td>Không ghi hai nơi rời rạc cho sự kiện quan trọng. Ghi bảng nghiệp vụ và bảng <code>outbox_events</code> trong CÙNG 1 transaction PostgreSQL; một tiến trình relay riêng dùng <code>FOR UPDATE SKIP LOCKED</code> đẩy sang BullMQ kết hợp consumer idempotent.</td>
      <td>"Đặt <code>queue.add()</code> vào trong <code>prisma.&#36;transaction()</code>." (Redis không nằm trong ACID rollback của Postgres — Postgres rollback sau đó thì job ma đã chạy rồi!)</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-6-1-dual-write">6.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-6-2-outbox">6.2</a></td>
    </tr>
    <tr>
      <td><strong>Q8</strong></td>
      <td>Mở rộng API Node.js lên 3 container thì cron 8 giờ sáng gửi 3 email giống hệt nhau cho mỗi người dùng. Vì sao?</td>
      <td>Lên lịch định kỳ an toàn khi chạy nhiều máy (multi-instance).</td>
      <td><code>node-cron</code> chạy độc lập trong RAM từng container. Thay bằng bộ lịch tập trung như <code>queue.upsertJobScheduler()</code> của BullMQ (thay cho repeatable job kiểu cũ) lưu trên Redis, kèm khoá idempotent.</td>
      <td>"Chỉ chạy cron nếu <code>INSTANCE_ID === 1</code>" mà không thấy điểm chết đơn (SPOF) khi container 1 sập.</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">4.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-4-2-lap-lich">4.2</a></td>
    </tr>
    <tr>
      <td><strong>Q9</strong></td>
      <td>Hàng đợi bỗng phình lên 20.000 job <code>waiting</code>. Bạn làm gì trong 5 phút đầu?</td>
      <td>Bản lĩnh chẩn đoán sự cố bình tĩnh vs hoảng loạn bấm bừa.</td>
      <td>Kiểm tra chỉ-đọc trước: <code>isPaused()</code>, <code>getWorkersCount()</code>, <code>getRateLimitTtl()</code>, lấy mẫu <code>delayed</code>/tuổi <code>active</code>, xem <code>INFO memory</code> Redis. Không nhân 5 worker mù quáng (dễ đánh sập CSDL/SMTP) và không gọi <code>drain()</code>/<code>FLUSHDB</code>.</td>
      <td>"Tăng ngay từ 2 lên 20 worker" hoặc "restart Redis cho sạch hàng đợi."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">9.3</a></td>
    </tr>
    <tr>
      <td><strong>Q10</strong></td>
      <td>Redis chạy BullMQ phải đặt <code>maxmemory-policy</code> nào, và vì sao?</td>
      <td>Kỷ luật vận hành Redis cho hàng đợi.</td>
      <td><code>noeviction</code> (tài liệu BullMQ khuyến cáo). Các chính sách như <code>allkeys-lru</code> có thể âm thầm đẩy mất những key thật của hàng đợi — job hash, list/zset trạng thái (<code>wait</code>/<code>active</code>/<code>delayed</code>), lock của worker và key <code>meta</code> — khiến job biến mất và hàng đợi hỏng ngầm. Kết hợp trần <code>removeOnComplete</code>/<code>removeOnFail</code> và tách riêng Redis hàng đợi khỏi Redis cache.</td>
      <td>"Đặt <code>allkeys-lru</code> để Redis không bao giờ báo lỗi OOM."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-8-3-mo-rong">8.3</a></td>
    </tr>
    <tr>
      <td><strong>Q11</strong></td>
      <td>Làm sao deploy một thay đổi phá vỡ cấu trúc <code>job.data</code> mà không làm rớt job đang chờ?</td>
      <td>Deploy không gián đoạn và tương thích ngược (schema evolution).</td>
      <td>Tắt êm worker (<code>worker.close(false)</code>) + quy trình 3 pha <strong>Expand–Migrate–Contract</strong>: lên worker song ngữ (đọc cả v1 và v2) trước, rồi mới nâng cấp producer &amp; scheduler lên v2, đợi toàn bộ job v1 trong <code>waiting/delayed/failed</code> rút cạn mới gỡ mã v1.</td>
      <td>"Dừng hệ thống, xoá sạch Redis rồi bật bản v2."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-8-4-deploy">8.4</a></td>
    </tr>
    <tr>
      <td><strong>Q12</strong></td>
      <td>Vì sao chọn BullMQ thay vì RabbitMQ, Amazon SQS hay Apache Kafka?</td>
      <td>Tư duy kiến trúc thực dụng vs chọn công nghệ cho đẹp CV.</td>
      <td>Khớp công cụ với ràng buộc: BullMQ toả sáng cho đội Node.js/TypeScript cần trạng thái job chi tiết, hẹn giờ dài &amp; huỷ theo <code>jobId</code>, <code>FlowProducer</code>, <code>limiter</code> và gọn nhẹ trên 1 VPS. Chuyển RabbitMQ/SQS khi đa ngôn ngữ hoặc serverless; chọn Kafka khi nhiều consumer độc lập cần dòng sự kiện và phát lại nhiều ngày.</td>
      <td>"Kafka lúc nào cũng tốt hơn vì chịu được hàng triệu tin nhắn mỗi giây."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">7.4</a></td>
    </tr>
    <tr>
      <td><strong>Q13</strong></td>
      <td>Làm sao đảm bảo thứ tự xử lý job theo từng thực thể (ví dụ đơn đặt phòng: tạo → sửa → huỷ) trong BullMQ?</td>
      <td>Hiểu vì sao chạy song song và retry phá vỡ thứ tự FIFO.</td>
      <td>BullMQ KHÔNG đảm bảo thứ tự chặt khi <code>concurrency &gt; 1</code>, chạy nhiều worker hoặc có job retry/delay. Cần giữ thứ tự theo thực thể thì dùng <code>concurrency: 1</code> trên hàng đợi riêng/chia mảnh theo thực thể, HOẶC (thường sạch hơn) chịu được giao lệch thứ tự bằng số phiên bản (<code>version</code>) tăng dần + khoá lạc quan (<code>UPDATE … WHERE version &lt; incoming_version</code>) ở CSDL đích.</td>
      <td>"Hàng đợi là FIFO nên BullMQ luôn chạy xong Job 1 rồi mới chạy Job 2 của cùng người dùng."</td>
      <td><a href="/courses/background-jobs/learn?lessonSlug=job-3-4-thu-tu">3.4</a></td>
    </tr>
  </tbody>
</table>

<h3>3. Chứng minh chạy thật 1: Tái hiện 3 bẫy phỏng vấn kinh điển ngay trên BullMQ 5</h3>
<p>Học thuộc đáp án rất dễ quên khi căng thẳng; tự mắt nhìn bằng chứng chạy thật sẽ giúp bạn giải thích trôi chảy bất chấp câu hỏi vặn vẹo. Ta sẽ chứng minh đồng thời <strong>Q4, Q5 và Q6</strong> trên BullMQ <code>5.81.6</code> và Redis <code>8.2.2</code> thật.</p>
<p><strong>Điều kiện chạy trên máy bạn (cho cả 3 Demo):</strong> cài sẵn <code>bullmq</code> và <code>ioredis</code>, có <code>redis-server</code> trên <code>PATH</code> và dùng <strong>Node.js &ge; 22.13</strong> (Demo 2 dùng <code>node:sqlite</code> tích hợp sẵn không cần cờ; nếu bạn viết lại bằng <code>.ts</code>, Node 22.18+ / 23.6+ chạy trực tiếp, bản Node 22 cũ hơn cần thêm cờ <code>--experimental-strip-types</code>). Cả 3 script đều <strong>chạy độc lập 100%</strong> (không phụ thuộc tệp phụ bên ngoài): mỗi script tự bật Redis cô lập bằng <code>spawn('redis-server', ['--port', '18648', '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no'])</code> và tự tắt sạch bằng <code>SIGTERM</code> trong <code>finally</code> (hoặc bạn có thể mở terminal riêng chạy <code>redis-server --port 18648 --save "" --appendonly no</code> rồi trỏ <code>connection</code> tới cổng đó).</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-4-phong-van/01-chung-minh-bay-phong-van.mjs (trích đoạn: tự bật Redis + Bẫy A, B, C)</span>
<span class="tok-comment">// Tự bật Redis cô lập (không cần tệp phụ; tắt sạch bằng SIGTERM trong finally)</span>
const redisProc = spawn('redis-server', [
  '--port', '18648', '--bind', '127.0.0.1', '--save', '', '--appendonly', 'no', '--protected-mode', 'yes',
], { stdio: ['ignore', 'pipe', 'pipe'] });
<span class="tok-comment">// ... đợi TCP 127.0.0.1:18648 mở cổng, rồi trong finally: redisProc.kill('SIGTERM');</span>

<span class="tok-comment">// Bẫy A1: jobId + removeOnComplete: true -&gt; job hash bị xoá sau lượt 1, nên lần add() sau tạo job mới!</span>
const jA1 = await qA.add('charge', { orderId: 'ORD-101' }, { jobId: 'pay-ORD-101', removeOnComplete: true });
await jA1.waitUntilFinished(qeA, 3000);
const jA2 = await qA.add('charge', { orderId: 'ORD-101' }, { jobId: 'pay-ORD-101', removeOnComplete: true });
await jA2.waitUntilFinished(qeA, 3000);

<span class="tok-comment">// Bẫy A2: deduplication: { id, ttl: 4000 } sống sót qua removeOnComplete: true trong cửa sổ TTL</span>
const jB1 = await qA.add(
  'charge', { orderId: 'ORD-102' },
  { deduplication: { id: 'pay-ORD-102', ttl: 4000 }, removeOnComplete: true },
);
await jB1.waitUntilFinished(qeA, 3000);
const jB2 = await qA.add(
  'charge', { orderId: 'ORD-102' },
  { deduplication: { id: 'pay-ORD-102', ttl: 4000 }, removeOnComplete: true },
);

<span class="tok-comment">// Bẫy B: Đủ 3 tuỳ chọn điều khiển gia hạn khoá &amp; quét stalled (thiếu sẽ không ra đúng stalled=0!)</span>
const wB = new Worker('labflow-iv-trap-b', async (job) =&gt; {
  if (job.name === 'async-hang-no-timeout') {
    await sleep(600); <span class="tok-comment">// &gt; lockDuration (250ms), nhưng event loop rảnh -&gt; lock tự gia hạn, stalled=0!</span>
    return { mode: 'no-timeout', elapsedMs: Date.now() - t0 };
  }
  const signal = AbortSignal.timeout(200); <span class="tok-comment">// tự cài timeout cắt sạch ở ~200ms</span>
  await new Promise((resolve, reject) =&gt; {
    const timer = setTimeout(resolve, 600);
    signal.addEventListener('abort', () =&gt; {
      clearTimeout(timer);
      reject(new Error('HTTP_CALL_TIMEOUT_200MS'));
    }, { once: true });
  });
}, { connection, concurrency: 1, lockDuration: 250, lockRenewTime: 100, stalledInterval: 150 });
<span class="tok-comment">// Bẫy B3: chạy Worker 1 ở tiến trình con rồi gọi child.kill('SIGKILL') giữa chừng -&gt;</span>
<span class="tok-comment">// bộ quét stalledInterval (150ms) của Worker 2 phát hiện lock hết hạn và chạy lại (stalled=1).</span>

<span class="tok-comment">// Bẫy C: cấu hình retry (exponential backoff của BullMQ = delay * 2^(attemptsMade - 1))</span>
const retryOpts = { attempts: 3, backoff: { type: 'exponential', delay: 80 } };
const jTransient = await qC.add('send-mail', { kind: 'transient-smtp' }, retryOpts);
const jPoison = await qC.add('send-mail', { kind: 'poison-invalid-email' }, retryOpts);
<span class="tok-comment">// Trong hàm xử lý của worker:</span>
if (job.data.kind === 'poison-invalid-email') {
  throw new UnrecoverableError('INVALID_EMAIL_SYNTAX: khong retry vo ich');
}</code></pre>

<p>Chạy <code>node chay/job-9-4-phong-van/01-chung-minh-bay-phong-van.mjs</code> (đo trên một lần chạy thật ở máy soạn macOS arm64, Node <code>v26.8.1</code>, Redis <code>8.2.2</code>, BullMQ <code>5.81.6</code> — máy bạn số mili-giây sẽ xê dịch nhẹ):</p>
<div class="out">=== BAY A: jobId + removeOnComplete:true vs deduplication { id, ttl } ===
[TRAP_A1] jobId="pay-ORD-101" + removeOnComplete:true -&gt; id1=pay-ORD-101 id2=pay-ORD-101 totalRuns=2 (BI CHAY TRUNG!)
[TRAP_A2] deduplication.ttl=4000 + removeOnComplete:true -&gt; id1=3 id2=3 totalRuns=1 (CHAN TRUNG TRONG CUA SO TTL)

=== BAY B: lockDuration (250ms) KHONG phai job timeout ===
[TRAP_B1] lockDuration=250ms, async I/O=600ms -&gt; completed elapsedMs=601 stalled=0 (KHONG BI TIMEOUT!)
[TRAP_B2] AbortSignal.timeout(200) -&gt; state=failed attemptsMade=1 reason="ABORTED_AFTER_202MS: HTTP_CALL_TIMEOUT_200MS"
[TRAP_B3] worker1 SIGKILL mid-job -&gt; worker2 stalled=1 recoveredBy=worker-2 (LOCK HET HAN MOI STALLED!)

=== BAY C: Loi tam thoi (backoff) vs Poison pill (UnrecoverableError) ===
[TRAP_C1] transient-smtp -&gt; state=completed attemptsMade=3 deliveredOnAttempt=3
[TRAP_C2] poison-invalid-email -&gt; state=failed attemptsMade=1 reason="INVALID_EMAIL_SYNTAX: khong retry vo ich"
[TIMELINE_C] transient-smtp#1@+4ms | poison-invalid-email#1@+6ms | transient-smtp#2@+134ms | transient-smtp#3@+301ms</div>

<p>Ba bằng chứng này là "vũ khí" cực mạnh trong phòng phỏng vấn:</p>
<ul>
  <li><strong>Bẫy A (<code>totalRuns=2</code> so với <code>totalRuns=1</code>):</strong> Với <code>jobId</code> + <code>removeOnComplete: true</code>, BullMQ chạy <code>pay-ORD-101</code> tới <strong>hai lần</strong> vì job hash đã bị xoá khỏi Redis sau lượt 1, nên lần <code>add()</code> tiếp theo cùng <code>jobId</code> được tạo thành job mới (cơ chế chống trùng của <code>jobId</code> dựa trên việc key job hash còn tồn tại trong Redis, không liên quan lock của worker). Khi dùng <code>deduplication: { id: 'pay-ORD-102', ttl: 4000 }</code> (trước đây gọi là <code>debounce</code>), BullMQ giữ một key chống trùng riêng kèm TTL trong Redis — nên lần <code>add()</code> thứ hai trả về đúng ID cũ (<code>id2=3</code>) và không chạy lại! Dẫu vậy, khi hết cửa sổ 4 giây (hoặc Redis mất dữ liệu khi không bật AOF — Append-Only File, nhật ký ghi từng lệnh xuống đĩa), job trùng vẫn có thể vào lại — vì thế chống trùng ở hàng đợi chỉ là <em>lớp tối ưu</em>, không thay thế được idempotency ở đích.</li>
  <li><strong>Bẫy B (<code>elapsedMs=601, stalled=0</code> vs <code>ABORTED_AFTER_202MS</code> vs <code>worker2 stalled=1</code>):</strong> Dù <code>lockDuration</code> chỉ đặt <code>250 ms</code> cùng <code>lockRenewTime: 100</code> và <code>stalledInterval: 150</code> (mức rút gọn để demo; mặc định production của BullMQ là <code>30000 ms</code> / <code>15000 ms</code> / <code>30000 ms</code>), lệnh chờ I/O bất đồng bộ <code>600 ms</code> <strong>không hề bị timeout hay đánh dấu stalled</strong> vì event loop vẫn rảnh để BullMQ âm thầm gia hạn lock! Chỉ khi ta chủ động cài <code>AbortSignal.timeout(200)</code>, job mới cắt sạch ở <code>202 ms</code>. Ngược lại, ở <code>[TRAP_B3]</code>, khi Worker 1 bị giết bằng <code>SIGKILL</code> (<code>kill -9</code>) giữa chừng, lock không còn ai gia hạn nữa — nên bộ quét stalled ở Worker 2 phát hiện <code>stalled=1</code> và chạy bù thành công. (Lưu ý quan trọng: nếu chỉ có <em>một</em> worker tự đốt CPU đồng bộ 600ms thì bộ quét <code>stalledInterval</code> trong chính tiến trình đó cũng bị chặn theo, nên bạn thường gặp lỗi <code>Missing lock for job … moveToFinished</code> trước khi thấy sự kiện stalled; phải có worker/tiến trình thứ hai đang sống mới bắt stalled đáng tin cậy.)</li>
  <li><strong>Bẫy C (<code>+4ms → +134ms → +301ms</code> so với <code>attemptsMade=1</code>):</strong> Công thức exponential backoff của BullMQ là <code>delay × 2^(attemptsMade - 1)</code> — với <code>delay: 80</code>, lượt #2 chờ <code>80 × 2^0 = 80 ms</code> (+ độ trễ điều phối) và lượt #3 chờ <code>80 × 2^1 = 160 ms</code> (+ độ trễ), trong khi <code>poison-invalid-email</code> dừng ngay ở <code>attemptsMade=1</code> nhờ <code>UnrecoverableError</code>, không đốt slot worker vô ích.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn câu nói dễ bị hạ bậc ngay lập tức trong phỏng vấn hàng đợi.</strong> Đừng bao giờ nói: (1) <em>"Dùng Kafka / SQS FIFO / BullMQ là có giao đúng một lần (exactly-once)"</em> (transaction/EOS của Kafka chỉ có hiệu lực trong ranh giới Kafka — đọc–xử lý–ghi topic — còn SQS FIFO chỉ khử trùng trong cửa sổ 5 phút theo dedup-id; mọi tác động ra ngoài như gửi mail hay trừ tiền thẻ vẫn là at-least-once); (2) <em>"Đặt <code>jobId</code> là job không bao giờ chạy hai lần"</em> (gãy ngay khi <code>removeOnComplete: true</code> xoá mất job hash, hoặc khi retry sau khi đã gửi / stalled); (3) <em>"<code>lockDuration</code> là timeout của job trong BullMQ"</em> (lock phát hiện worker chết/kẹt CPU, không cắt I/O async chậm); (4) <em>"Đặt <code>queue.add()</code> vào trong transaction CSDL để có lỗi thì tự rollback"</em> (Redis không rollback khi PostgreSQL rollback). Tự kiểm câu trả lời của mình trước khi buột miệng một trong bốn câu này.</p></div>

<h3>4. Chứng minh chạy thật 2: Live-coding câu hỏi số 1 — Transactional Outbox + Provider Idempotency Key</h3>
<p>Ở vòng phỏng vấn Junior/Mid (và cả ứng viên OJT nổi trội), người phỏng vấn rất hay đưa bảng trắng hoặc trình soạn thảo rồi hỏi: <em>"Sinh viên đặt phòng lab trên LabFlow. Hệ thống phải lưu đơn vào PostgreSQL và gửi biên nhận qua nhà cung cấp ngoài. Viết luồng xử lý sao cho chịu được cả hai sự cố: Redis chớp mạng đúng lúc đặt phòng VÀ relay/worker sập ngay sau khi đã gọi nhà cung cấp."</em></p>
<p>Đây là lời giải chạy thật trong <code>chay/job-9-4-phong-van/02-live-coding-outbox-idempotent.mjs</code> dùng <code>node:sqlite</code> (thay cho PostgreSQL) + BullMQ 5 trên Redis cổng <code>18649</code>. Đáng chú ý, script <em>cố tình</em> tiêm ĐỒNG THỜI hai sự cố nặng trong cùng một lượt chạy: (1) Relay lượt 1 sập ngay sau <code>queue.add()</code> trước khi kịp cập nhật <code>published_at</code>, và (2) Worker lượt 1 ném lỗi <em>sau khi</em> nhà cung cấp ngoài đã tạo biên nhận!</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-4-phong-van/02-live-coding-outbox-idempotent.mjs (trích đoạn: giao dịch nguyên tử + relay + nhà cung cấp idempotent)</span>
function createBookingWithOutbox({ bookingId, studentId, room }) {
  db.exec('BEGIN');
  try {
    db.prepare('INSERT INTO bookings (id, student_id, room, status) VALUES (?, ?, ?, ?)').run(
      bookingId, studentId, room, 'CONFIRMED',
    );
    const payload = JSON.stringify({
      bookingId, studentId, room,
      idempotencyKey: &#96;confirm-mail:&#36;{bookingId}&#96;,
    });
    db.prepare('INSERT INTO outbox_events (event_key, payload) VALUES (?, ?)').run(
      &#96;booking.confirmed:&#36;{bookingId}&#96;, payload,
    );
    db.exec('COMMIT');
  } catch (err) {
    db.exec('ROLLBACK');
    throw err;
  }
}

<span class="tok-comment">// Mô phỏng dịch vụ ngoài (thanh toán / gửi mail) hỗ trợ Idempotency-Key (PRIMARY KEY)</span>
function callExternalProvider({ idempotencyKey, bookingId, channel }) {
  providerApiCalls++;
  const existing = db
    .prepare('SELECT provider_receipt_id FROM provider_ledger WHERE idempotency_key = ?')
    .get(idempotencyKey);
  if (existing) {
    providerIdempotentHits++;
    return { status: 'IDEMPOTENT_REPLAY', receiptId: existing.provider_receipt_id };
  }
  const receiptId = &#96;rcpt-&#36;{bookingId}-&#36;{providerActualSends + 1}&#96;;
  db.prepare(
    'INSERT INTO provider_ledger (idempotency_key, booking_id, channel, provider_receipt_id) VALUES (?, ?, ?, ?)',
  ).run(idempotencyKey, bookingId, channel, receiptId);
  providerActualSends++;
  return { status: 'CREATED', receiptId };
}</code></pre>

<p>Chạy <code>node chay/job-9-4-phong-van/02-live-coding-outbox-idempotent.mjs</code> và đọc từng dòng output thật (đo trên macOS arm64, Node <code>v26.8.1</code>, Redis <code>8.2.2</code>, BullMQ <code>5.81.6</code>):</p>
<div class="out">[TX_COMMIT] Luu booking BK-904 + outbox trong 1 giao dich. outboxPending=1
[RELAY_1] Da enqueue jobId=outbox-1 nhung CRASH truoc khi UPDATE published_at!
[WORKER] exec#1 jobId=outbox-1 attempt=1 providerStatus=CREATED receipt=rcpt-BK-904-1
[WORKER] exec#2 jobId=outbox-1 attempt=2 providerStatus=IDEMPOTENT_REPLAY receipt=rcpt-BK-904-1
[RELAY_2] Re-enqueue jobId=outbox-1 va danh dau published_at thanh cong.
[WORKER] exec#3 jobId=outbox-1 attempt=1 providerStatus=IDEMPOTENT_REPLAY receipt=rcpt-BK-904-1
[SUMMARY] workerExecutions=3 providerApiCalls=3 actualSends=1 idempotentHits=2 outboxPending=0
[LEDGER] rows=1 data=[{"idempotency_key":"confirm-mail:BK-904","booking_id":"BK-904","channel":"email","provider_receipt_id":"rcpt-BK-904-1"}]</div>

<p>Nhìn dòng <code>[SUMMARY]</code>: <strong>worker chạy tới 3 lượt</strong> (gồm cả retry sau khi gửi lẫn lượt đẩy lại do Relay sập) — nhưng <code>actualSends=1</code>, <code>idempotentHits=2</code> và sổ cái nhà cung cấp chỉ có <strong>đúng 1 dòng</strong> (<code>rcpt-BK-904-1</code>). <strong>Vì sao <code>exec#3</code> vẫn chạy dù Relay 1 và Relay 2 dùng chung <code>jobId=outbox-1</code>?</strong> Bởi Demo 2 cố tình đặt <code>removeOnComplete: true</code> — ngay sau khi <code>exec#2</code> hoàn tất, BullMQ xoá job hash <code>outbox-1</code> khỏi Redis (y hệt Bẫy A1), khiến <code>jobId</code> vô hiệu ở lượt đẩy lại của Relay 2; chính <strong><code>idempotencyKey</code> ở đích</strong> mới là lớp cứu hệ thống khỏi gửi trùng! Và nếu người phỏng vấn vặn tiếp: <em>"Thế nếu máy chủ SMTP ngoài KHÔNG hỗ trợ idempotency key thì sao?"</em> Hãy trả lời thẳng thắn: <em>"Khi đó exactly-once phân tán là bất khả thi về mặt toán học. Ta phải chốt rõ đánh đổi theo nghiệp vụ: chấp nhận at-least-once (phù hợp với email thông báo nếu giảm trùng tối đa bằng kiểm tra trạng thái) hoặc chọn at-most-once (ghi sổ giữ chỗ trước khi gửi, không bao giờ trùng nhưng chấp nhận rủi ro hiếm bị rớt thư nếu sập đúng giữa chừng) — hoặc đổi sang cổng hỗ trợ idempotency key kết hợp job đối soát (reconciliation) theo máy trạng thái (<a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Bài 3.2</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a>)."</em></p>

<p>Trên dự án PostgreSQL + Prisma thật (đoạn mã bảng trắng minh hoạ — không chạy trong bài vì máy soạn không chạy máy chủ PostgreSQL/Prisma; hành vi giao dịch nguyên tử tương đương đã chạy thật ở Demo 2 phía trên trên <code>node:sqlite</code>), bạn PHẢI bọc đủ <code>SELECT … FOR UPDATE SKIP LOCKED</code>, <code>queue.add()</code> và <code>UPDATE published_at</code> trong cùng một <code>prisma.&#36;transaction()</code> để khoá dòng được giữ xuyên suốt cả lượt lấy lô (nếu chạy <code>&#36;queryRaw</code> ngoài transaction ở chế độ autocommit, PostgreSQL nhả khoá ngay khi <code>SELECT</code> vừa xong khiến nhiều relay vẫn lấy trùng đúng một lô!). Ở tải cao hơn, để không giữ transaction CSDL mở trong lúc gọi Redis, ta có thể nhận lô nguyên tử bằng <code>UPDATE outbox_events SET claimed_at = NOW() WHERE id IN (SELECT id FROM outbox_events WHERE published_at IS NULL AND claimed_at IS NULL ORDER BY id LIMIT 50 FOR UPDATE SKIP LOCKED) RETURNING id, event_key, payload</code>. Dù dùng cách nào, <strong>relay vẫn là at-least-once</strong>: nếu tiến trình sập hoặc CSDL rollback giữa <code>queue.add()</code> và lúc <code>COMMIT</code>, lô đó vẫn sẽ được đẩy lại — nên idempotency ở đích vẫn bắt buộc:</p>

<pre><code class="language-typescript"><span class="tok-comment">// Đoạn mã minh hoạ Prisma + PostgreSQL (không chạy tại đây — cần PostgreSQL/Prisma)</span>
<span class="tok-comment">// 1) Lưu booking + outbox nguyên tử trong cùng một giao dịch PostgreSQL</span>
await prisma.&#36;transaction(async (tx) =&gt; {
  const booking = await tx.booking.create({ data: { id: bookingId, studentId, room } });
  await tx.outboxEvent.create({
    data: {
      eventKey: &#96;booking.confirmed:&#36;{booking.id}&#96;,
      payload: { bookingId: booking.id, idempotencyKey: &#96;confirm-mail:&#36;{booking.id}&#96; },
    },
  });
});

<span class="tok-comment">// 2) Relay nhiều máy an toàn: BẮT BUỘC bọc trong prisma.$transaction để khoá SKIP LOCKED</span>
<span class="tok-comment">// được giữ tới khi UPDATE published_at commit (vẫn là at-least-once nếu sập giữa add và commit!)</span>
await prisma.&#36;transaction(async (tx) =&gt; {
  const batch = await tx.&#36;queryRaw&lt;Array&lt;{ id: number; payload: Record&lt;string, unknown&gt; }&gt;&gt;&#96;
    SELECT id, event_key, payload
    FROM outbox_events
    WHERE published_at IS NULL
    ORDER BY id
    LIMIT 50
    FOR UPDATE SKIP LOCKED
  &#96;;
  if (batch.length === 0) return;

  for (const row of batch) {
    await queue.add('send-booking-confirmation', row.payload, { jobId: &#96;outbox-&#36;{row.id}&#96; });
  }
  await tx.outboxEvent.updateMany({
    where: { id: { in: batch.map((r) =&gt; r.id) } },
    data: { publishedAt: new Date() },
  });
});</code></pre>

<h3>5. Thiết kế bảng trắng &amp; Chứng minh chạy thật 3: Ước lượng <code>concurrency</code>, <code>limiter</code> và bảo vệ lựa chọn broker</h3>
<p>Khi người phỏng vấn đưa đề: <em>"Thiết kế hệ thống gửi thông báo &amp; webhook chịu tải 10.000 lượt đặt phòng/giờ"</em>, đừng vội vẽ ngay Kafka lên bảng. Hãy đi mượt theo <strong>quy trình bảng trắng 5 bước</strong> trong đúng 5 phút:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 45s</span><span class="lz-t">Hỏi rõ quy mô &amp; SLA</span><span class="lz-d">Hỏi lại: tải trung bình vs đỉnh? Độ trễ cho phép (vài giây hay vài phút)? Có cần giữ thứ tự theo từng người dùng? Trần API ngoài (ví dụ SMTP 20 req/s)? Phải chịu được mất kết nối 10 phút không?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 60s</span><span class="lz-t">Ước lượng trên bảng trắng</span><span class="lz-d">Đổi sang job/giây, áp Định luật Little (<code>minConcurrency = ceil(λ × độ_trễ)</code> cho tốc độ mục tiêu <code>λ</code>), tính thời gian xả tồn đọng bằng <code>backlog / (cap − arrival)</code> cho cả tải TB &amp; đỉnh, và ước lượng RAM Redis kèm giả định kích thước job.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 90s</span><span class="lz-t">Vẽ đường ống cốt lõi</span><span class="lz-d">API (202/201) → Giao dịch Postgres (nghiệp vụ + <code>outbox_events</code>) → Relay → Hàng đợi BullMQ tách theo mức ưu tiên (<code>mail-otp</code> vs <code>mail-bulk</code>) → Worker có <code>limiter</code> + <code>AbortSignal</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · 60s</span><span class="lz-t">Đường lỗi &amp; bảo mật</span><span class="lz-d">Retry lỗi tạm (backoff + jitter), <code>UnrecoverableError</code> → DLQ có runbook replay, idempotency key nhà cung cấp, chặn SSRF (giả mạo yêu cầu phía máy chủ) / payload phình, Redis <code>noeviction</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · 45s</span><span class="lz-t">Quan sát &amp; ngưỡng nâng cấp</span><span class="lz-d">Truyền <code>correlationId</code>, cảnh báo <code>oldest_waiting_seconds</code>/<code>stalled</code>/RAM Redis, và chốt rõ ngưỡng kích hoạt (revisit trigger) khi nào mới chuyển sang RabbitMQ, SQS hay Kafka.</span></div>
</div>

<h4>Chứng minh chạy thật 3: Phép tính ước lượng + đo thật <code>concurrency</code> vs <code>limiter</code> trên BullMQ 5</h4>
<p>Trong <code>chay/job-9-4-phong-van/03-uoc-luong-va-concurrency-limiter.mjs</code>, Phần A in minh bạch mọi giả định trên bảng trắng (đồng thời đo thật 1 job hash gọn trong Redis bằng <code>MEMORY USAGE</code> bên cạnh mức giả định dự phòng <code>1536 B/job</code>), tính số slot tối thiểu theo Định luật Little (<code>L = λ × W</code> — số slot <em>tối thiểu</em> để đạt tốc độ mục tiêu <code>λ</code>) và tính thời gian xả tồn đọng theo công thức đúng <code>backlog / (cap − arrival)</code> cho cả sự cố lúc tải trung bình lẫn giờ đỉnh 5×. Sau đó Phần B đo thật trên BullMQ 5 trước một dịch vụ ngoài có trần <code>20 req/s</code> (<code>5 req / 250 ms</code>) và độ trễ <code>80 ms</code> mỗi lời gọi:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-4-phong-van/03-uoc-luong-va-concurrency-limiter.mjs (trích đoạn: Little, công thức xả, limiter)</span>
const bookingsPerHour = 10000;
const avgRate = bookingsPerHour / 3600;         <span class="tok-comment">// ~2,78 job/s</span>
const peakRate = avgRate * 5;                   <span class="tok-comment">// ~13,89 job/s (giả định đỉnh gấp 5)</span>
const smtpLatencySec = 0.12;                    <span class="tok-comment">// giả định độ trễ SMTP 120ms</span>
const providerCapPerSec = 20;                   <span class="tok-comment">// trần dịch vụ ngoài: 20 req/s</span>
const approxBytesPerJob = 1536;                 <span class="tok-comment">// giả định bảng trắng ~1,5 KB/job (đo thật bằng MEMORY USAGE)</span>

<span class="tok-comment">// Định luật Little cho số slot TỐI THIỂU để đạt tốc độ mục tiêu lambda:</span>
const minConcPeak = Math.ceil(peakRate * smtpLatencySec);         <span class="tok-comment">// ceil(1,67) = 2 slot theo kịp tải đỉnh 5x</span>
const minConcAtCap = Math.ceil(providerCapPerSec * smtpLatencySec); <span class="tok-comment">// ceil(2,4) = 3 slot để chạm trần 20 req/s</span>

<span class="tok-comment">// Thời gian xả thật phải trừ tải MỚI vẫn đổ về: backlog / (cap - arrivalRate)</span>
const drainAvgSec = Math.ceil(avgRate * 600) / (providerCapPerSec - avgRate);   <span class="tok-comment">// 1667 / (20 - 2,78) ≈ 96,8s</span>
const drainPeakSec = Math.ceil(peakRate * 600) / (providerCapPerSec - peakRate); <span class="tok-comment">// 8334 / (20 - 13,89) ≈ 1363,7s (~22,7p)</span>

<span class="tok-comment">// Lượt 3 Phần B: concurrency dư so với mức Little tối thiểu (ceil(20*0,08)=2) vẫn an toàn KHI có limiter</span>
const worker = new Worker(queueName, processor, {
  connection,
  concurrency: 8,
  limiter: { max: 5, duration: 250 },           <span class="tok-comment">// tối đa 5 job mỗi 250ms = trần ổn định 20 job/s</span>
});</code></pre>

<p>Chạy <code>node chay/job-9-4-phong-van/03-uoc-luong-va-concurrency-limiter.mjs</code> (đo trên một lần chạy thật ở máy soạn macOS arm64, Node <code>v26.8.1</code>, Redis <code>8.2.2</code>, BullMQ <code>5.81.6</code> — máy bạn sẽ xê dịch nhẹ):</p>
<div class="out">=== PHAN A: Phep tinh uoc luong tren bang trang (Back-of-the-Envelope) ===
[ASSUMPTIONS] 10000 bookings/h | peak=5x | smtpLatency=120ms | providerCap=20 req/s | outage=10m | assumedJobSize=1536 B (measured 1 hash via MEMORY USAGE=766 B)
[CALC_RATE] avgRate=2.78/s peakRate=13.89/s | Little minConc: peak=2, atCap=3
[CALC_DRAIN] avgOutage(10m): backlog=1667 jobs, drain=backlog/(20-2.78)=96.8s, estRAM=2.44 MB
[CALC_DRAIN] peakOutage(10m): backlog=8334 jobs, drain=backlog/(20-13.89)=1363.7s (~22.7m), estRAM=12.21 MB

=== PHAN B: Do that BullMQ 5 voi tran nha cung cap 5 req / 250ms (20 req/s) ===
[BENCH] 1) concurrency=1 (no limit)  | jobs=15 elapsedMs=1243 throughput=12.1 jobs/s | ok200=15 rejected429=0
[BENCH] 2) concurrency=8 (no limit)  | jobs=15 elapsedMs=165 throughput=90.9 jobs/s | ok200=5 rejected429=10
[BENCH] 3) concurrency=8 + limiter   | jobs=15 elapsedMs=597 throughput=25.1 jobs/s | ok200=15 rejected429=0</div>

<p>Hai bài học ước lượng cực đắt giá bật ra ngay từ Phần A trước cả khi nhìn Phần B:</p>
<ul>
  <li><strong>Đừng bao giờ chia ngây thơ <code>backlog / cap</code> khi tính thời gian xả!</strong> Trong lúc xả tồn đọng, đơn mới vẫn đổ về liên tục nên tốc độ xả ròng chỉ còn <code>cap − arrivalRate</code>. Ở tải trung bình (<code>2,78/s</code>), tồn đọng 10 phút (<code>1667</code> job) mất <code>1667 / (20 − 2,78) ≈ 96,8 giây</code> (≈ 97 giây). Nhưng nếu đúng sự cố 10 phút đó rơi vào <strong>giờ đỉnh 5×</strong> (<code>13,89/s</code>), tồn đọng tăng lên <code>8334</code> job VÀ tốc độ xả ròng teo xuống chỉ còn <code>6,11/s</code> — mất tới <strong><code>1363,7 giây</code> (≈ 23 phút)</strong> mới xả xong! (Và nếu <code>arrivalRate &ge; cap</code> thì hàng đợi không bao giờ xả hết.) Chỉ ra điểm này trên bảng trắng sẽ ghi điểm tuyệt đối.</li>
  <li><strong>Luôn ghi rõ số RAM là ước chừng theo giả định và nêu cách đo thật:</strong> <code>estRAM=2.44 MB</code> (tải TB) / <code>12.21 MB</code> (giờ đỉnh) dùng giả định bảng trắng an toàn <code>1536 B/job</code> (~1,5 KB, gấp khoảng 2 lần con số <code>766 B</code> của một job hash gọn vừa đo thật trên Redis 8.2.2 bằng <code>MEMORY USAGE bull:labflow-iv-mem-sample:1</code> để chừa dư địa cho list chờ, event stream và payload lớn hơn). Ngoài thực tế, hãy đo thật trên staging bằng <code>MEMORY USAGE bull:&lt;queue&gt;:&lt;id&gt;</code>.</li>
</ul>

<p>Giờ nhìn sang Phần B — vì sao ta chạy <code>concurrency=8</code> trong khi theo Định luật Little ở độ trễ <code>80 ms</code> và trần <code>20 req/s</code> chỉ cần tối thiểu <code>ceil(20 × 0,08) = 2</code> slot? Bởi Định luật Little chỉ cho <em>số slot tối thiểu</em> để đạt tốc độ mục tiêu <code>λ</code>; cố tình đặt <code>concurrency=8</code> chứng minh trọn cả hai vế:</p>
<ul>
  <li><strong><code>concurrency=1</code> (<code>1243 ms</code>, <code>0</code> lỗi 429):</strong> An toàn, nhưng lãng phí trần <code>20 req/s</code> (chỉ đạt <code>12,1 job/s</code> vì tối đa <code>1 / 0,08s = 12,5/s</code>).</li>
  <li><strong><code>concurrency=8</code> không có limiter (<code>165 ms</code>, <code>10/15</code> bị từ chối 429!):</strong> Đặt dư concurrency mà quên limiter nhìn tưởng "nhanh", nhưng <strong>hai phần ba lời gọi bị nhà cung cấp đá văng bằng lỗi 429</strong>! Ngoài production, 10 lỗi 429 đó lập tức kích hoạt retry và tạo bão lỗi.</li>
  <li><strong><code>concurrency=8 + limiter</code> (<code>597 ms</code>, <code>15/15</code> thành công 200, <code>0</code> lỗi 429):</strong> Chứng minh rằng khi đã có <code>limiter</code> của BullMQ gác cổng, việc đặt concurrency dư hơn mức tối thiểu Little là <strong>hoàn toàn an toàn</strong> (slot dư chỉ chờ nhịp limiter và giúp hấp thụ khi độ trễ mạng dao động), đồng thời giảm hơn nửa thời gian xả so với <code>concurrency=1</code>. (Lưu ý về con số ngắn hạn <code>25,1 job/s</code>: 15 job chia làm 3 nhịp 5 job bắn tại <code>t=0ms</code>, <code>t=250ms</code> và <code>t=500ms</code> + <code>80ms</code> xử lý ≈ <code>580–600ms</code>; trên hàng đợi dài ổn định, tốc độ hội tụ đúng về <code>5 / 0,25s = 20 job/s</code>.)</li>
</ul>

<h4>Bảo vệ lựa chọn broker trong 30 giây</h4>
<p>Phỏng vấn viên rất thích hỏi <em>"Sao dùng BullMQ mà không dùng Kafka/RabbitMQ/SQS?"</em> Giữ bảng phản biện 30 giây này trong đầu (bảng sâu 10 tiêu chí nằm ở <a href="/courses/background-jobs/learn?lessonSlug=job-7-4-chon">Bài 7.4</a>):</p>

<table>
  <thead>
    <tr>
      <th>Công cụ</th>
      <th>Nói "Em sẽ chọn công cụ này khi…"</th>
      <th>Thừa nhận thẳng điểm yếu</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bảng PostgreSQL (<code>SKIP LOCKED</code>)</strong></td>
      <td>Tải thấp–vừa, đội đã có sẵn Postgres, không muốn thêm hạ tầng, cần gắn chặt giao dịch với dữ liệu CSDL.</td>
      <td>Quét định kỳ (polling) tốn tải CSDL; thiếu sẵn rate limiter, luồng cha–con (DAG) hay độ trễ cực thấp khi tải lớn.</td>
    </tr>
    <tr>
      <td><strong>BullMQ 5 (trên Redis)</strong></td>
      <td>Backend Node.js/TypeScript cần đủ trạng thái job, hẹn giờ dài (nhắc lịch 24h) huỷ được theo <code>jobId</code>, <code>FlowProducer</code>, <code>limiter</code> và vận hành gọn trên 1 VPS.</td>
      <td>Giới hạn bởi RAM Redis (cần <code>noeviction</code> + trần dọn); gắn chặt mô hình Lua/Redis của BullMQ nên khó cho đội đa ngôn ngữ Java/Go cùng đọc.</td>
    </tr>
    <tr>
      <td><strong>RabbitMQ (AMQP 0-9-1)</strong></td>
      <td>Hệ đa ngôn ngữ (Node.js + Spring Boot + Python) cần định tuyến phức tạp theo topic/header và giao thức chuẩn công nghiệp.</td>
      <td>Thêm một cụm broker phải vận hành; hẹn giờ dài và huỷ từng job theo ID nghiệp vụ kém tiện hơn BullMQ.</td>
    </tr>
    <tr>
      <td><strong>Amazon SQS (Standard / FIFO)</strong></td>
      <td>Đội chạy thuần AWS / serverless Lambda muốn không phải tự trông broker và có sẵn DLQ được quản lý.</td>
      <td>Trễ tối đa dựng sẵn chỉ 15 phút (<code>900s</code>); không huỷ được một tin nhắn lẻ theo ID nghiệp vụ; phụ thuộc nhà cung cấp cloud.</td>
    </tr>
    <tr>
      <td><strong>Apache Kafka</strong></td>
      <td>Dòng sự kiện (event streaming) lưu lượng cao, nhiều nhóm tiêu thụ độc lập cần phân vùng theo thứ tự và phát lại lịch sử nhiều ngày.</td>
      <td>Chi phí vận hành nặng (KRaft — giao thức đồng thuận quản lý metadata cụm Kafka — và rebalance phân vùng); không phải hàng đợi việc nền có hẹn giờ tuỳ ý hay huỷ từng job lẻ.</td>
    </tr>
  </tbody>
</table>

<h3>6. Tình huống "Nếu… thì sao?", góc nhìn kẻ xấu và chuyện thật có thể kể khi phỏng vấn</h3>
<p>Ứng viên xuất sắc luôn biến các câu hỏi bất ngờ <em>"Nếu… thì sao?"</em> thành điểm cộng lớn:</p>
<ul>
  <li><strong>Nếu phỏng vấn viên hỏi về một broker bạn chưa từng chạy thật (ví dụ rebalance phân vùng Kafka hay Quorum Queue — hàng đợi sao lưu phân tán chịu lỗi của RabbitMQ)?</strong> Tuyệt đối không đoán mò. Nói rành mạch: <em>"Em đã làm và vận hành thật BullMQ trên Redis ở dự án; em chưa vận hành Kafka trên production. Qua phần tìm hiểu mô hình nhật ký (log) của Kafka, em biết khi consumer group rebalance thì luồng đọc phân vùng sẽ tạm dừng và consumer cần idempotent — nếu phải tinh chỉnh trên production, em sẽ kiểm tra consumer lag (số tin nhắn consumer đang tụt lại phía sau) và tài liệu cooperative sticky assignment (chiến lược chia lại phân vùng dần dần để không dừng toàn bộ consumer cùng lúc) trước."</em> Trung thực + mô hình tư duy đúng luôn ghi điểm cao hơn nhiều so với đoán bừa (<a href="/courses/interview-prep/learn?lessonSlug=pv-8-3-ky-thuat">Phỏng vấn IT 8.3</a>).</li>
  <li><strong>Nếu người phỏng vấn bẻ đề giữa chừng ("Giờ giả sử tải tăng gấp 100 lần và có thêm dịch vụ tính tiền bằng Spring Boot tham gia")?</strong> Đừng cố bảo vệ BullMQ một cách cứng nhắc! Mỉm cười rồi đáp: <em>"Điều đó chạm đúng ngưỡng nâng cấp (revisit trigger) của em — khi dịch vụ Java/Spring Boot cần đọc chung sự kiện hoặc cần phát lại lịch sử 7 ngày, em giữ nguyên bảng Transactional Outbox và chỉ đổi lớp adapter hàng đợi từ BullMQ sang RabbitMQ hoặc Kafka mà không phải sửa logic nghiệp vụ đặt phòng."</em></li>
  <li><strong>Nếu bạn bị khựng 5 giây trước một đề bảng trắng khó?</strong> Mua thời gian có cấu trúc bằng cách nói thành tiếng: <em>"Em xin lần từng ranh giới hỏng hóc từ trái sang phải: API → CSDL, rồi CSDL → Hàng đợi, rồi Hàng đợi → Worker → API ngoài."</em> Đi tuần tự theo đường dữ liệu gần như lúc nào cũng giúp bạn nhìn ra ngay chỗ lỗi!</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bỏ quên góc nhìn kẻ xấu (Security &amp; Abuse) trong câu hỏi thiết kế hàng đợi.</strong> Phỏng vấn viên có tư duy bảo mật rất hay hỏi: <em>"Kẻ xấu có thể phá hàng đợi việc nền của em bằng cách nào?"</em> Bốn mũi tấn công thật cần gọi tên và chặn được: (1) <strong>Bơm ngập hàng đợi (Queue Flooding DoS)</strong> — kẻ tấn công spam API tạo việc nặng (nén ảnh, gọi AI) làm tràn RAM Redis hoặc bỏ đói người dùng thật → phòng bằng giới hạn tần suất theo tài khoản ở API, tách riêng hàng đợi nặng khỏi hàng đợi OTP quan trọng và giới hạn kích thước payload; (2) <strong>Tấn công SSRF (Server-Side Request Forgery — giả mạo yêu cầu từ phía máy chủ) qua Worker gửi Webhook</strong> — người dùng đăng ký URL webhook trỏ vào <code>http://169.254.169.254/latest/meta-data/</code> hoặc <code>http://127.0.0.1:6379</code> để mượn tay worker dò mạng nội bộ → kiểm tra IP sau phân giải DNS chặn dải nội bộ/loopback trên mọi lượt chuyển hướng và đặt timeout chặt; (3) <strong>Lộ PII (dữ liệu định danh cá nhân) / bí mật trong Redis</strong> — lưu mật khẩu thô, JWT hay thông tin nhạy cảm trong <code>job.data</code> khiến chúng lộ qua bản sao lưu Redis, Bull Board và log → chỉ lưu ID và đọc dữ liệu lúc chạy; (4) <strong>Hở Bull Board / Redis không mật khẩu</strong> — mở Bull Board không xác thực hoặc mở cổng Redis <code>0.0.0.0:6379</code> khiến kẻ lạ tự chèn job giả hoặc xoá sạch hàng đợi → chỉ gắn Redis vào mạng Docker nội bộ, đặt mật khẩu mạnh và khoá Bull Board sau VPN/phân quyền admin.</p></div>

<div class="note-ct">
  <p><strong>Biến sự cố thật thành câu chuyện phỏng vấn đắt giá:</strong> Thay vì ví dụ sách giáo khoa chung chung, hãy kể chính xác các bài học thật (không thổi phồng chi tiết):</p>
  <ul>
    <li><strong>Từ chính <code>cuongthai.com</code> (bài học vận hành thật):</strong> (1) <em>Vì sao bắt buộc tách việc nặng</em>: Cloudflare cắt request HTTP quá khoảng 100–125 giây bằng lỗi <code>524</code>, buộc tác vụ AI/việc lâu phải đi đường stream hoặc chạy nền; (2) <em>Vì sao "xếp hàng" chưa phải là "chống trùng"</em>: ngày <strong>19–20/08/2026</strong>, nhiều phiên cùng bấm phát hành app desktop làm tăng số phiên bản 11 lần trong 4,5 giờ và dựng một bản phát hành tới hai lượt chồng nhau — vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn trùng, chỉ giải quyết triệt để khi gom về một script kiểm tra lượt đang chạy + bản đã công bố kèm chốt thứ hai trong workflow; (3) <em>Vì sao worker phải có hộp cát dev/test</em>: ngày <strong>10/10/2026</strong>, lượt chạy dev/test trỏ nhầm khoá production để lại 98 tệp rác trên R2 thật và bắn email báo cáo thật ra địa chỉ giả — cách sửa là mặc định bật hộp cát lưu trữ &amp; email khi không phải production; (4) <em>Liên hệ lease &amp; heartbeat</em>: CT Work giao việc cho agent AI bằng cơ chế <strong>lease</strong> (thuê việc có hạn) kèm nhịp tim (heartbeat) và bộ quét mỗi 60 giây đánh dấu <code>Blocked</code> khi quá hạn — cùng họ tư duy với khoá lock và stalled check của BullMQ!</li>
    <li><strong>Từ sự cố công khai nổi tiếng (nêu đúng năm &amp; nguồn):</strong> <strong>GitLab.com (31/01/2017</strong>, postmortem chính thức 10/02/2017) — sao lưu định kỳ <code>pg_dump</code> hỏng âm thầm vì lệch phiên bản trong khi email báo lỗi bị DMARC chặn, minh chứng vì sao việc bảo trì chạy nền cần diễn tập khôi phục và kiểm chứng kênh cảnh báo; <strong>Stripe Engineering (2017</strong>, <code>stripe.com/blog/idempotency</code>) — nguồn chuẩn ngành về idempotency key chống trùng khi retry.</li>
  </ul>
</div>

<h3>7. Ở công ty làm thế nào?</h3>
<p>Biết trước cách đội kỹ thuật chấm bài ở công ty sẽ giúp bạn tập trúng đúng thứ được đánh giá:</p>
<ul>
  <li><strong>Bài kiểm tra đọc PR / Take-home ("Job này chạy hai lần thì sao?"):</strong> Nhiều đội Node.js đưa ứng viên một kho mã nhỏ gồm route Express + Worker BullMQ và nhờ review. Người chấm nhìn xem bạn có bắt ra ngay 5 lỗi kinh điển không: (a) thiếu <code>maxRetriesPerRequest: null</code> trên kết nối Redis của Worker, (b) quên đặt trần <code>removeOnComplete</code> / <code>removeOnFail</code>, (c) tác động ngoài không idempotent nằm trong worker có retry, (d) thiếu <code>AbortSignal</code> / timeout cho lời gọi <code>fetch</code>, và (e) quên bắt <code>SIGTERM</code> gọi <code>worker.close()</code> để tắt êm.</li>
  <li><strong>Khung trình bày miệng 60 giây (song ngữ EN &amp; VI):</strong> Khi phỏng vấn OJT hay backend ở công ty làm dự án quốc tế (như FPT Software), người phỏng vấn thường đề nghị bạn giải thích nhanh một ý kiến trúc bằng tiếng Anh ngắn gọn, rõ ràng. Hãy đọc to khung 4 nhịp sau nhiều lần cho tới khi bật ra tự nhiên (mẫu lời thoại — không phải mã chạy):</li>
</ul>

<pre><code class="language-text">[Mẫu trình bày 60 giây bằng tiếng Anh — Luyện nói thành tiếng]
1. Failure boundary (10s — Chốt ranh giới hỏng hóc):
   "In distributed systems, network failures mean queues guarantee at-least-once
    delivery, not exactly-once — a worker can crash right after sending an email."

2. Mechanism (20s — Nêu cơ chế cụ thể):
   "In our LabFlow booking service, we write the booking and an outbox row in
    one PostgreSQL transaction, relay it to BullMQ on Redis, and pass a
    deterministic idempotency key to the external provider."

3. Trade-off (15s — Thừa nhận đánh đổi):
   "The trade-off is eventual consistency of a few hundred milliseconds and an
    extra relay loop to monitor, plus Redis memory must use noeviction with
    removeOnComplete caps."

4. Guardrail / proof (15s — Lan can kiểm chứng):
   "We verify duplicate retries and stalled re-runs in integration tests against
    a real Redis instance, and alert on oldest waiting job age and stalled counts."</code></pre>

<h3>8. Phỏng vấn viên sẽ hỏi (4 bài luyện tập phân cấp)</h3>
<p>Hãy tự trả lời thành tiếng từng câu <em>trước</em> khi đọc đáp án mẫu, rồi tự kiểm xem mình có đỡ được câu hỏi đào sâu "vì sao?" phía dưới không:</p>
<ol>
  <li><strong>Intern / OJT — "Trong dự án Node.js của em, sao phải dựng thêm BullMQ + Redis mà không gọi thẳng <code>sendEmail()</code> bỏ qua <code>await</code> trong route Express?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Gọi <code>sendEmail()</code> không <code>await</code> giữ toàn bộ việc đang dở trong RAM tiến trình Node.js: chỉ cần container khởi động lại lúc deploy hay sập OOM là email bốc hơi âm thầm, không retry, không giám sát và không hãm tốc khi 500 sinh viên đặt phòng cùng lúc. Đưa sang BullMQ trên Redis giúp tách độ trễ HTTP (tránh lỗi timeout cổng như Cloudflare 524), lưu việc bền qua lượt khởi động lại, retry lỗi SMTP tạm thời bằng exponential backoff và kiểm soát tốc độ gọi ra ngoài.</li>
      <li><em>Câu hỏi đào sâu "vì sao?":</em> "Thế nếu chính Redis khởi động lại thì có mất hết job đang chờ không?" → Trả lời: Nếu Redis chỉ lưu RAM hoặc chụp RDB (ảnh chụp nhanh bộ nhớ định kỳ xuống đĩa) thưa thì có thể mất job gần nhất; với việc quan trọng cần bật AOF (Append-Only File — nhật ký ghi từng lệnh thay đổi xuống đĩa: <code>appendonly yes</code>, <code>appendfsync everysec</code>) và dùng Transactional Outbox trên PostgreSQL làm nguồn sự thật để luôn phát lại được sự kiện chưa gửi.</li>
      <li><em>Lỗi hay gặp:</em> Trả lời "không <code>await</code> sẽ làm kẹt event loop Node.js" (sai — I/O mạng bất đồng bộ không chặn event loop; vấn đề thật là độ bền, retry, quan sát và đệm tải).</li>
    </ul>
  </li>
  <li><strong>Junior (1–2 năm) — "Worker BullMQ của mình cho retry 5 lần, hôm qua có khách nhận 3 email giống hệt nhau. Nguyên nhân có thể từ đâu và em sửa thế nào?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Trước hết đối chiếu bảng log thư đã gửi với siêu dữ liệu job trong Redis (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a>) để khoanh đúng 1 trong 4 thủ phạm: (1) producer đẩy nhiều <code>jobId</code> khác nhau, (2) <code>removeOnComplete: true</code> xoá mất job hash của <code>jobId</code> cũ khiến lần đẩy sau chạy lại, (3) Lượt 1 gửi email xong rồi mới ném lỗi ở bước sau (như ghi log CSDL) khiến Lượt 2–3 gửi lặp, hoặc (4) worker bị stalled quá <code>lockDuration</code> sau khi đã gửi. Sửa hai lớp: chống trùng đầu vào (<code>deduplication: { id, ttl }</code>) VÀ làm tác động đích idempotent — truyền <code>Idempotency-Key</code> cho nhà cung cấp hoặc dùng máy trạng thái + đối soát, đồng thời không để lỗi bước phụ sau khi gửi kích hoạt retry lại cả bước gửi thư.</li>
      <li><em>Câu hỏi đào sâu "vì sao?":</em> "Sao không cứ <code>INSERT</code> vào bảng <code>sent_emails</code> TRƯỚC khi gọi SMTP rồi bỏ qua nếu đã có?" → Trả lời: Cách giữ chỗ trước (claim-before-send) chặn được trùng, nhưng đổi ngữ nghĩa từ at-least-once sang <strong>at-most-once</strong>: nếu worker sập đúng khoảng giữa lệnh <code>INSERT</code> và lúc gọi SMTP xong, email sẽ mất âm thầm trừ khi có máy trạng thái <code>sending → sent</code> kèm job đối soát.</li>
      <li><em>Lỗi hay gặp:</em> Tắt toàn bộ retry (<code>attempts: 1</code>) — đổi lỗi gửi trùng thành mất email âm thầm mỗi khi SMTP chập chờn.</li>
    </ul>
  </li>
  <li><strong>Mid (2–3 năm) — "Hệ thống lưu đơn vào PostgreSQL rồi gọi <code>queue.add()</code> ngay sau đó. Khi tải cao, khoảng 1/1.000 đơn không bao giờ có job xác nhận. Vì sao và xoá khoảng hở đó thế nào?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Đó là <strong>bài toán ghi hai nơi (dual-write)</strong> kinh điển: PostgreSQL commit xong đơn hàng rồi Redis mới chớp mạng, timeout hoặc tiến trình Node chết trước khi <code>queue.add()</code> kịp chạy — làm CSDL và hàng đợi lệch nhau vĩnh viễn (còn đảo ngược gọi <code>queue.add()</code> trước commit thì sinh lỗi ngược lại: job ma chạy cho đơn đã rollback). Giải bằng mẫu <strong>Transactional Outbox</strong>: chèn đơn hàng và một dòng <code>outbox_events</code> trong CÙNG một transaction PostgreSQL, sau đó chạy tiến trình relay riêng (dùng <code>FOR UPDATE SKIP LOCKED</code> khi có nhiều relay) đẩy sang BullMQ rồi đánh dấu đã xuất bản, kết hợp worker idempotent.</li>
      <li><em>Câu hỏi đào sâu "vì sao?":</em> "Nếu relay sập sau khi <code>queue.add()</code> mà chưa kịp cập nhật <code>published_at</code> thì relay sẽ đẩy sự kiện đó hai lần à?" → Trả lời: Đúng! Transactional Outbox đảm bảo <strong>xuất bản ít nhất một lần (at-least-once)</strong>. Trong Demo 2, <code>jobId</code> xác định chỉ là lớp tối ưu phụ — nó mất tác dụng ngay khi <code>removeOnComplete: true</code> xoá job hash đã xong (nên <code>exec#3</code> vẫn chạy!); chính <strong><code>idempotencyKey</code> ở đích</strong> mới là chốt bảo vệ thực sự giúp lượt đẩy trùng hoàn toàn vô hại.</li>
      <li><em>Lỗi hay gặp:</em> Bọc <code>await queue.add()</code> bên trong <code>prisma.&#36;transaction()</code> rồi tưởng PostgreSQL rollback thì Redis cũng tự rollback theo.</li>
    </ul>
  </li>
  <li><strong>Senior (3+ năm) — "Worker BullMQ của em xử lý 20.000 webhook/giờ cho 500 khách hàng (tenant). Bỗng máy chủ webhook của một khách chậm từ 100ms lên 25 giây, làm toàn bộ 499 khách còn lại đứng hình không nhận được webhook. Chuyện gì xảy ra và em thiết kế lại ra sao?"</strong>
    <ul>
      <li><em>Trả lời mẫu:</em> Đây là lỗi <strong>tắc đầu hàng (head-of-line blocking) / hàng xóm ồn ào (noisy neighbor)</strong> cộng thêm thiếu timeout gọi ngoài: toàn bộ slot <code>concurrency</code> của worker bị lấp kín bởi các lệnh chờ 25 giây sang khách X (và vì BullMQ không có timeout dựng sẵn, lock vẫn tự gia hạn nên slot kẹt cứng!). Thiết kế lại theo 4 lớp: (1) ép chặt <code>AbortSignal.timeout()</code> cho từng lời gọi (ví dụ 5 giây) để không đầu cuối nào giữ slot 25 giây; (2) lắp cầu dao (circuit breaker — cơ chế tự tạm ngắt lời gọi tới một đích đang hỏng liên tiếp) theo từng tenant để khi một khách chậm/lỗi liên tiếp thì tự lùi lịch hoặc đẩy sang hàng đợi chậm riêng mà không chặn khách khoẻ; (3) tách hàng đợi quan trọng khỏi hàng đợi lô lớn và giới hạn suất/công bằng theo tenant (<a href="/courses/background-jobs/learn?lessonSlug=job-5-3-uu-tien">Bài 5.3</a>); (4) giám sát tuổi job chờ lâu nhất và độ trễ P95 (ngưỡng thời gian mà 95% số job hoàn tất nhanh hơn) theo từng hàng đợi để phát hiện sớm.</li>
      <li><em>Câu hỏi đào sâu "vì sao?":</em> "Sao không tăng <code>concurrency</code> từ 10 lên 500 cho thoáng?" → Trả lời: Tăng lên 500 chỉ trì hoãn cảnh tắc thêm vài giây trong khi làm bùng nổ số socket mở, RAM và cạn kết nối CSDL — và một khách hỏng vẫn đủ sức chiếm sạch cả 500 slot. Cách ly, timeout chặt và cầu dao theo tenant mới giải quyết tận gốc.</li>
      <li><em>Lỗi hay gặp:</em> Đề xuất "đổi sang Kafka là hết" mà không đặt timeout hay cách ly tenant (một consumer chậm trong phân vùng Kafka còn gây tắc đầu hàng nặng hơn nữa!).</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy đủ cả 3 script chứng minh chạy độc lập</strong> (mỗi script tự bật và tự tắt <code>redis-server</code> cục bộ bằng <code>spawn</code>) rồi đối chiếu từng dòng với kết quả trong bài: <code>node chay/job-9-4-phong-van/01-chung-minh-bay-phong-van.mjs</code>, <code>node chay/job-9-4-phong-van/02-live-coding-outbox-idempotent.mjs</code> và <code>node chay/job-9-4-phong-van/03-uoc-luong-va-concurrency-limiter.mjs</code>.</li>
    <li><strong>Kiểm chứng hai mặt của <code>lockDuration</code> và <code>maxStalledCount</code>:</strong> đọc nhánh <code>[TRAP_B3]</code> trong <code>01-chung-minh-bay-phong-van.mjs</code> nơi Worker 1 bị giết bằng <code>SIGKILL</code> (<code>kill -9</code>) giữa chừng và Worker 2 phát hiện <code>stalled=1</code> rồi chạy bù thành công. Sau đó tạo bản nháp, đặt <code>maxStalledCount: 0</code> trên <code>wB3</code>, chạy lại và quan sát job chuyển thẳng sang <code>failed</code> thay vì chạy lại! (Thử thêm: nếu thay <code>await sleep(600)</code> trong worker đơn <code>wB</code> bằng vòng lặp đốt CPU 600ms, bộ quét stalled của chính tiến trình đó cũng bị chặn nên bạn sẽ thấy lỗi <code>Missing lock for job … moveToFinished</code> — chứng minh vì sao cần tiến trình worker thứ hai mới bắt stalled đáng tin cậy.)</li>
    <li><strong>Diễn tập tình huống vặn ngược live-coding trên Demo 2:</strong> trên bản nháp của <code>02-live-coding-outbox-idempotent.mjs</code>, bỏ đoạn kiểm tra <code>provider_ledger</code> trong hàm <code>callExternalProvider</code> nhưng vẫn giữ nguyên <code>jobId: 'outbox-1'</code> và <code>removeOnComplete: true</code>. Chạy lại và xem <code>actualSends</code> vọt từ <code>1</code> lên <code>3</code> — tự mắt thấy vì sao chỉ mỗi <code>jobId</code> ở tầng hàng đợi là chưa đủ chống retry sau gửi và relay sập.</li>
    <li><strong>Tự ghi âm câu trả lời 60 giây:</strong> chọn <strong>Q3</strong> (huyền thoại exactly-once) và <strong>Q7</strong> (dual-write &amp; outbox) ở Mục 2, bấm đồng hồ 60 giây và nói thành tiếng theo <strong>khung 4 nhịp</strong> (Liếc gương → Xi-nhan → Đánh đổi → Lan can) — một lượt tiếng Việt, một lượt tiếng Anh theo mẫu ở Mục 7.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Cả 3 script trong <code>chay/job-9-4-phong-van/</code> kết thúc sạch với mã thoát <code>0</code> (không còn tiến trình Redis nào chạy sót), nhánh <code>[TRAP_B3]</code> in <code>worker2 stalled=1 recoveredBy=worker-2</code> (và bản nháp đặt <code>maxStalledCount: 0</code> đẩy job sang <code>failed</code> khi bị stalled), bản Demo 2 bỏ chốt idempotency cho ra <code>actualSends=3</code> so với <code>1</code> khi có chốt, và bạn nói trôi chảy Q3 cùng Q7 dưới 60 giây mỗi câu mà không cần nhìn tài liệu.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">4-Beat Framework (Khung trả lời 4 nhịp)</span><span class="v">Trình tự trả lời phỏng vấn có cấu trúc: Liếc gương (ranh giới hỏng) → Xi-nhan (cơ chế) → Đánh đổi (cái giá) → Lan can (kiểm chứng/giám sát).</span></div>
  <div class="kv"><span class="k">At-least-once delivery (Giao ít nhất một lần)</span><span class="v">Cam kết không làm mất job âm thầm, đổi lại chấp nhận job có thể được giao lặp khi retry, worker sập hoặc relay chạy lại.</span></div>
  <div class="kv"><span class="k">Idempotency Key (Khoá bất biến)</span><span class="v">Mã định danh xác định do phía gọi gửi kèm sang CSDL hoặc nhà cung cấp ngoài để nhiều lượt gọi lặp chỉ tạo đúng một kết quả.</span></div>
  <div class="kv"><span class="k">Dual-Write Problem (Vấn đề ghi hai nơi)</span><span class="v">Lệch dữ liệu xảy ra khi ghi vào hai hệ thống độc lập (như PostgreSQL và Redis) mà không có giao dịch nguyên tử chung.</span></div>
  <div class="kv"><span class="k">Transactional Outbox (Hộp thư đi giao dịch)</span><span class="v">Mẫu lưu dữ liệu nghiệp vụ và dòng sự kiện outbox trong cùng một transaction CSDL, rồi tiến trình relay mới đẩy bất đồng bộ sang hàng đợi.</span></div>
  <div class="kv"><span class="k">Lock Renewal vs Job Timeout (Gia hạn khoá vs Giới hạn thời gian job)</span><span class="v"><code>lockDuration</code> của BullMQ phát hiện worker chết/kẹt CPU; worker còn sống tự gia hạn khoá nên I/O async chậm cần tự cài timeout bằng <code>AbortSignal</code>.</span></div>
  <div class="kv"><span class="k">Little's Law (Định luật Little)</span><span class="v">Công thức hàng đợi <code>L = λ × W</code> dùng trên bảng trắng để ước lượng <code>concurrency</code> từ tốc độ mục tiêu (<code>λ</code>) và độ trễ trung bình mỗi job (<code>W</code>).</span></div>
  <div class="kv"><span class="k">Head-of-Line Blocking (Tắc đầu hàng)</span><span class="v">Tình trạng các job chậm hoặc lỗi của một khách hàng chiếm hết slot worker khiến các job khoẻ của khách khác bị đứng chờ phía sau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Phỏng vấn hàng đợi chấm tư duy kỹ thuật chứ không chấm học thuộc API: trả lời gọn theo <strong>4 nhịp</strong> — ranh giới hỏng hóc, cơ chế cụ thể, đánh đổi thẳng thắn và lan can vận hành.</li>
  <li>Tránh xa 4 câu nói bẫy hay làm mất điểm nhất: không có <em>exactly-once</em> phân tán; <code>jobId</code> kèm <code>removeOnComplete: true</code> không chống trùng mãi mãi; <code>lockDuration</code> không phải job timeout; và <code>queue.add()</code> không rollback theo giao dịch SQL.</li>
  <li>Ghép <strong>Transactional Outbox</strong> (giải dual-write) với <strong>relay at-least-once + đích idempotent</strong> (<code>Idempotency-Key</code> nhà cung cấp hoặc ràng buộc <code>UNIQUE</code> CSDL) để sống sót qua cả chớp mạng CSDL/Redis lẫn worker sập giữa chừng.</li>
  <li>Ước lượng công suất minh bạch trên bảng trắng bằng <strong>Định luật Little</strong> (<code>minConcurrency = ceil(λ × độ_trễ)</code> cho tốc độ mục tiêu <code>λ</code>), tính thời gian xả tồn đọng đúng theo <code>backlog / (cap − arrival)</code> (kiểm cả giờ đỉnh!), đo thật kích thước job Redis bằng <code>MEMORY USAGE</code> và cặp concurrency với <code>limiter</code> của BullMQ để không dính bão <code>429</code>.</li>
  <li>Bảo vệ lựa chọn broker dựa trên ràng buộc vận hành thật (BullMQ vs Postgres vs RabbitMQ vs SQS vs Kafka) và nêu rõ <em>ngưỡng kích hoạt nâng cấp</em> khi hệ thống mở rộng hoặc thêm dịch vụ ngôn ngữ khác.</li>
  <li>Tiếp tục luyện tay nghề ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-5-lab">Lab 9 (job-9-5-lab)</a>, tự kiểm ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-6-quiz">Kiểm tra Chương 9</a> và hoàn thiện câu chuyện dự án cuối khoá ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-4-tong-ket">Bài 10.4</a>.</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Nguồn tra cứu chuẩn về Queue, Worker, deduplication, rate limiter, job scheduler và cấu hình Redis production (noeviction) ở BullMQ 5.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn taskforcesh/bullmq trên GitHub</span><span class="lc-sub">Đọc trực tiếp script Lua, mặc định gia hạn khoá và định nghĩa kiểu TypeScript khi cần đào sâu câu hỏi kỹ thuật nâng cao.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🔑</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với Idempotency (2017)</span><span class="lc-sub">Bài viết chuẩn mực của ngành giải thích idempotency key và an toàn khi retry mà phỏng vấn viên backend rất hay hỏi tới.</span></span>
</a>
<a class="link-card" href="https://microservices.io/patterns/data/transactional-outbox.html" target="_blank" rel="noopener">
  <span class="lc-ico">📤</span>
  <span class="lc-body"><span class="lc-title">Microservices.io — Mẫu Transactional Outbox</span><span class="lc-sub">Đặc tả kiến trúc chuẩn giải quyết triệt để bài toán ghi hai nơi giữa cơ sở dữ liệu quan hệ và hàng đợi thông điệp.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com — Báo cáo sự cố cơ sở dữ liệu ngày 31/01/2017</span><span class="lc-sub">Postmortem thật minh hoạ bài học về việc sao lưu chạy nền hỏng âm thầm và email cảnh báo bị chặn không ai hay biết.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.5 — 🧪 Lab 9: Debug & Harden StudyRoom Ops + Milestone 9|||9.5 — 🧪 Lab 9: Kiểm thử, truy vết & giải cứu StudyRoom Ops + Mốc dự án 9",
      slug: "job-9-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Bài lab thực chiến tổng hợp Chương 9 (test tích hợp cô lập prefix + Humble Worker + Cầu chì Hộp cát, Correlation ID xuyên Outbox/Flow/BullMQ opts.tm + NDJSON redaction + keepLogs, chẩn đoán 4 hiện trường hàng đợi phình + Claim-First chặn trùng + giải cứu Redis OOM bảo toàn job waiting, và chứng minh 3 bất biến phỏng vấn deduplication/AbortSignal/limiter) cùng Mốc dự án 9 cho CourtSlot Notify.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.5 · Lab &amp; Course Project Milestone 9</span>
<h2>Test, trace, diagnose, and harden StudyRoom Ops — and complete Milestone 9</h2>
<p class="lead">Async systems fail quietly: flaky tests steal each other's jobs, logs split across HTTP and worker processes, queues silently pile up for four different reasons, and interview traps hide inside default BullMQ options. In this hands-on lab, you repair five live Chapter 9 defects on real BullMQ 5 + Redis 8 + SQLite — spanning isolated integration testing, Correlation ID tracing, incident triage &amp; OOM rescue, and interview invariants — then ship Milestone 9 for your course project.</p>

<div class="callout ok"><p>↪ Already covered in earlier published lessons: testable Ports &amp; Adapters design, real-DB integration tests, isolation and flaky tests in <a href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke">Testing 3.4</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-1-vi-sao">Testing 4.1</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">Testing 4.4</a>, and <a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">Testing 8.3</a>; structured JSON logs, <code>AsyncLocalStorage</code>, and cross-boundary correlation in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Observability 1.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Observability 3.2</a>, and <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>; redacting secrets in <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Logs 16.3</a>; Redis failure modes and eviction policies in <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Redis 12.2</a> and <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>; and general backend interview frameworks in <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">Interview Prep 4.1</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Interview Prep 7.3</a>, and <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep 2.3</a>. This lab does not repeat those foundations — it merges all four Chapter 9 lessons into one live BullMQ 5 troubleshooting and verification suite.</p></div>

<h3>1. Context and brief: hardening StudyRoom Ops before finals week</h3>
<p>Imagine you just inherited <strong>StudyRoom Ops</strong> — the background-job service for FPTU's library study-room booking portal (sending booking confirmations, handling schedule changes, resizing check-in photos, and relaying outbox rows to BullMQ 5 on Redis 8). Finals week starts tomorrow, and five async quality defects just surfaced during staging rehearsal.</p>
<p>Think of testing, tracing, and debugging an async queue like running an <strong>aviation flight simulator and black-box forensics room</strong>:</p>
<ul>
  <li><strong>Flight simulator &amp; training runway (Lesson 9.1):</strong> test engine logic alone on the bench (Humble Worker unit tests), then fly on a real test runway (integration tests against real Redis) with separate runway lanes (unique <code>prefix</code>) and a safety interlock (non-production Sandbox Guard) so training runs never fire live emails or touch production storage.</li>
  <li><strong>Black-box flight recorder (Lesson 9.2):</strong> stamp every booking with one flight number (<code>correlationId</code>) stored inside BullMQ's native <code>opts.tm</code> telemetry envelope, logged in redacted NDJSON with all five IDs, bounded in Redis with <code>keepLogs</code>, and carried cleanly through SQLite outbox rows and <code>FlowProducer</code> parent–child trees.</li>
  <li><strong>Air-incident forensics board (Lesson 9.3):</strong> inspect read-only telemetry before touching controls — distinguish whether planes stopped because the runway is frozen (<code>QUEUE_PAUSED</code>), no pilots are on duty (<code>NO_ACTIVE_WORKERS</code>), air-traffic control is throttling departures (<code>RATE_LIMITED</code>), or planes keep aborting takeoff (<code>RETRY_STORM</code>); stop duplicate dispatch with claim-first database keys; and vent waste safely when storage hits <code>OOM</code> without dumping waiting passengers.</li>
  <li><strong>Captain's checkride board (Lesson 9.4):</strong> prove under pressure why <code>deduplication</code> beats <code>jobId + removeOnComplete: true</code>, why <code>AbortSignal.timeout()</code> — not <code>lockDuration</code> — enforces async I/O timeouts, and why a worker <code>limiter</code> protects downstream SMTP from <code>429</code> storms.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bug 1 · 9.1</span><span class="lz-t">Leaky tests &amp; missing sandbox</span><span class="lz-d">Two parallel test suites share prefix <code>bull</code> and steal each other's jobs; <code>removeOnComplete: true</code> breaks <code>waitUntilFinished()</code>; and <code>NODE_ENV=development</code> still hits live SMTP and R2.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 2 · 9.2</span><span class="lz-t">Broken trace &amp; PII leaks</span><span class="lz-d">No BullMQ telemetry adapter means no <code>opts.tm</code> and lost <code>AsyncLocalStorage</code>; raw logs leak student emails and <code>smtpPass</code>; unbounded <code>job.log()</code> bloats Redis; and <code>FlowProducer</code> loses <code>correlationId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 3 · 9.3a</span><span class="lz-t">Blind triage &amp; duplicate emails</span><span class="lz-d">A naive backlog check blames "need more workers" for all four distinct failure modes, while missing claim-first idempotency sends <code>6</code> emails for <code>3</code> bookings.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 4 · 9.3b</span><span class="lz-t">Panic <code>drain()</code> during OOM</span><span class="lz-d">When a <code>noeviction</code> Redis fills up with bloated history, panicking with <code>queue.drain()</code> erases all <code>5/5</code> waiting VIP bookings without saving a <code>failed</code> snapshot.</span></div>
  <div class="lz-step"><span class="lz-k">Bug 5 · 9.4</span><span class="lz-t">Three classic interview traps</span><span class="lz-d"><code>jobId + removeOnComplete: true</code> runs twice, <code>lockDuration</code> fails to abort slow async I/O (<code>503ms</code>), and unthrottled <code>concurrency: 6</code> triggers <code>8/12</code> HTTP <code>429</code> rejections.</span></div>
</div>

<div class="note-ct"><p><strong>Real-world operational lessons:</strong> On <strong>cuongthai.com</strong>, on <strong>10/10/2026</strong>, running dev/test code with real production credentials left <code>98</code> junk files in the production R2 bucket and sent real report emails to fake addresses — proving why a Sandbox Guard must engage by default for every <code>NODE_ENV !== 'production'</code>, not just <code>test</code>. On <strong>19–20/08/2026</strong>, racing desktop release runs bumped version numbers <code>11</code> times in <code>4.5</code> hours and built the same version twice because GitHub Actions <code>concurrency:</code> queues runs rather than deduplicating them. Earlier, an <code>Upstream stream ended without a terminal response event</code> error was nearly misdiagnosed as a broken model before tracing revealed overlapping load runs; and on <strong>18/08/2026</strong>, a green Alpine/musl Docker build still broke Prisma for ~7 minutes of <code>502</code> while another deploy hit <code>no space left on device</code> at <code>1.8 GB</code> free. Across the industry, the official <strong>GitLab.com 31/01/2017</strong> postmortem (10/02/2017) documented silent backup failures masked by DMARC-blocked alerts, and <strong>Stripe Engineering (2017)</strong> established idempotency keys as the defense against at-least-once retries.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Attacker perspective on async testing, logging, and incident handling.</strong> Careless observability and testing create direct security holes: (1) trusting raw <code>X-Correlation-ID</code> or email fields allows <strong>CRLF / Log Forging injection</strong> that plants fake audit lines or email headers; (2) dumping full <code>job.data</code> into stdout or <code>job.log()</code> leaks student PII and SMTP secrets into log aggregators and Redis RAM; (3) triggering rapid duplicate requests without <code>deduplication</code> or claim-first database keys turns your worker into an email-bombing engine; and (4) letting untrusted blobs fill a <code>noeviction</code> Redis triggers Memory Exhaustion DoS where panic-running <code>drain()</code> or <code>FLUSHDB</code> turns a recoverable incident into permanent data loss. <strong>Defense:</strong> strictly allowlist correlation IDs, reject CRLF with <code>UnrecoverableError</code>, redact PII/secrets in a centralized logger, enforce non-production sandboxing, and follow read-only triage before cleanup.</p></div>

<h3>2. Five mandatory requirements and automated self-check</h3>
<div class="callout ok"><p><strong>Chapter 9 quick map:</strong> jump back to <a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Lesson 9.1</a> (Humble Worker, Redis integration tests, <code>prefix</code> isolation, Sandbox Guard), <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a> (5 IDs, BullMQ 5 <code>telemetry</code> / <code>opts.tm</code>, NDJSON redaction, <code>keepLogs</code>, Outbox &amp; <code>FlowProducer</code>), <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a> (backlog triage tree, 4 duplicate culprits, safe OOM rescue), and <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Lesson 9.4</a> (interview traps, live-coding Outbox, <code>AbortSignal.timeout</code>, <code>limiter</code>) whenever a check fails.</p></div>

<p>All five checks in this lab run <strong>100% live against real BullMQ 5.81.6 + real Redis 8.2.2 + <code>node:sqlite</code></strong> (via <code>cong-cu/redis-tam.mjs</code> on local ports <code>18610–18613</code>; email sending is simulated in-memory because Mailpit is not installed in the authoring sandbox). Your repaired script must turn all five checks from <code>FAIL</code> to <code>PASS</code>:</p>
<ol>
  <li><strong>Check 1 — Isolated Integration Tests &amp; Sandbox Guard (Lesson 9.1):</strong> Extract pure business logic into <code>processStudyRoomBooking(payload, deps)</code> that validates ISO timestamps and rejects CRLF inputs with <code>UnrecoverableError</code> without Redis. Run two parallel suites with unique <code>prefix</code> values and ordered teardown (<code>worker.close</code> → <code>qe.close</code> → <code>obliterate({ force: true })</code> → <code>queue.close</code>) achieving <code>crossStolen=0</code> and <code>leftoverKeys=0</code>. Disable <code>removeOnComplete: true</code> in the fixture and await <code>qe.waitUntilReady()</code> before <code>queue.add()</code> so <code>waitUntilFinished()</code> succeeds. Make the Sandbox Guard block <em>every</em> <code>NODE_ENV !== 'production'</code> (both <code>test</code> and <code>development</code>).</li>
  <li><strong>Check 2 — Correlation ID, BullMQ <code>opts.tm</code>, NDJSON &amp; <code>keepLogs</code> (Lesson 9.2):</strong> Sanitize untrusted <code>X-Correlation-ID</code> headers with a strict regex allowlist; attach a zero-dependency <code>AsyncLocalStorage</code> <code>Telemetry</code> adapter (including <code>span.setSpanOnContext(ctx)</code>) to <code>Queue</code>, <code>Worker</code>, and <code>FlowProducer</code> so Redis stores <code>"tm"</code> and restores ALS inside workers. Emit NDJSON containing all 5 IDs (<code>correlationId</code>, <code>causationId</code>, <code>jobId</code>, <code>executionId</code>, <code>workerId</code>) with masked email and <code>[REDACTED]</code> secrets. Cap <code>job.log()</code> in Redis with <code>keepLogs: 3</code> (<code>LLEN === 3</code> after 10 logs) and preserve <code>correlationId</code> across SQLite <code>outbox_events</code> → independent relay → <code>FlowProducer</code> parent + 2 children.</li>
  <li><strong>Check 3 — Backlog Triage Tree &amp; Claim-First Duplicate Defense (Lesson 9.3a):</strong> Implement read-only <code>diagnoseBacklog(queue)</code> following the 4-branch decision tree (<code>isPaused()</code> → <code>getWorkersCount()</code> → <code>getRateLimitTtl()</code> → <code>getDelayed()</code> with <code>attemptsMade &gt; 0</code>) so all <code>4/4</code> live scenes classify accurately (<code>QUEUE_PAUSED</code>, <code>NO_ACTIVE_WORKERS</code>, <code>RATE_LIMITED</code>, <code>RETRY_STORM</code>) and rescuing the paused queue drains <code>2/2</code> jobs. Protect the duplicate-prone worker with a SQLite claim-first <code>PRIMARY KEY</code> (<code>INSERT OR IGNORE</code>) before sending so double-enqueue, <code>removeOnComplete: true</code> dedup loss, and retry-after-send produce exactly <code>3</code> emails and <code>3</code> blocked duplicates for 3 bookings.</li>
  <li><strong>Check 4 — Safe Redis <code>noeviction</code> OOM Rescue (Lesson 9.3b):</strong> On a <code>3584kb</code> <code>noeviction</code> Redis pushed to <code>OOM</code> with bloated completed/failed jobs plus <code>5</code> waiting VIP jobs, never call <code>drain()</code> or <code>FLUSHDB</code> or <code>KEYS *</code>. Inspect keys safely via <code>SCAN</code> + <code>MEMORY USAGE</code>, export all <code>8</code> failed jobs to a JSON snapshot file on disk first, then clean in safe order: <code>clean(0, 500, 'completed')</code> → <code>trimEvents(20)</code> → <code>clean(0, 500, 'failed')</code>. Prove memory drops by &gt; <code>500 KB</code>, a new <code>VIP-6</code> enqueues cleanly, and a worker processes all <code>6/6</code> VIP jobs.</li>
  <li><strong>Check 5 — Three Interview Invariants Proved Live (Lesson 9.4):</strong> Replace <code>jobId + removeOnComplete: true</code> with BullMQ 5 <code>deduplication: { id, ttl: 4000 }</code> so duplicate bursts run once (<code>dedupRuns=1</code>); wrap slow <code>500ms</code> async I/O with <code>AbortSignal.timeout(180)</code> so it aborts cleanly under <code>350ms</code> instead of relying on <code>lockDuration</code>; and add worker <code>limiter: { max: 4, duration: 260 }</code> alongside <code>concurrency: 6</code> so <code>12/12</code> SMTP jobs finish with <code>rejected429=0/12</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Trap — Four subtle BullMQ 5 behaviors verified directly from source and live runs.</strong> (1) <code>removeOnComplete: true</code> deletes the job hash immediately upon completion — breaking both <code>job.waitUntilFinished()</code> (throws <code>Missing key for job ... isFinished</code>) and <code>jobId</code> deduplication. (2) When writing a custom BullMQ 5 <code>Telemetry</code> adapter, every object returned by <code>tracer.startSpan()</code> <strong>must</strong> implement <code>setSpanOnContext(ctx)</code> — omitting it crashes <code>Queue.add()</code> and <code>Worker.startStalledCheckTimer()</code> with <code>TypeError: span.setSpanOnContext is not a function</code>. (3) <code>queue.obliterate({ force: true })</code> does <em>not</em> remove active TTL deduplication keys (<code>:de:&lt;id&gt;</code>) before expiry — call <code>await queue.removeDeduplicationKey(id)</code> during teardown if you assert zero leftover keys. (4) Never weaken assertions or hardcode results to fake a green check — bypassed checks receive 0 points on the rubric.</p></div>

<h3>3. Starter code (intentionally broken) — run it to see all 5 failures</h3>
<p>Before running locally: scripts use Node 22+ ESM (<code>.mjs</code>) and built-in <code>node:sqlite</code> (available without flags from Node 22.13 / 23.4; if you write TypeScript <code>.ts</code> files locally, Node 22.18+ / 23.6+ runs them directly, while earlier Node 22 needs <code>--experimental-strip-types</code>) plus <code>redis-server</code> on your <code>PATH</code>. Email delivery is mocked via an in-memory array because Mailpit is not running in this environment.</p>
<div class="callout warn"><p><strong>Where <code>cong-cu/redis-tam.mjs</code> comes from &amp; how to run standalone:</strong> All runnable scripts in <code>chay/job-9-5-lab/</code> import <code>../../cong-cu/redis-tam.mjs</code>, a small helper located at the root of this course repository that spawns an isolated temporary <code>redis-server</code> on localhost ports <code>18610–18615</code> (<code>--save ""</code>, no disk writes) and shuts it down in <code>finally</code>. If you run outside the course repo without <code>cong-cu/redis-tam.mjs</code>, start your own local Redis via <code>redis-server --port 6380 --save "" &amp;</code> (plus a second instance with <code>--maxmemory 3584kb --maxmemory-policy noeviction</code> for Check 4's OOM test), pass <code>REDIS_URL=redis://127.0.0.1:6380</code>, and remove <code>batRedisTam</code> / <code>r.tat()</code>.<br><strong>Critical <code>ioredis</code> rule for your own tests:</strong> The demo scripts pass <code>maxRetriesPerRequest: null</code> in their connection options object. Whenever you pass your own <code>ioredis</code> instance to a BullMQ <code>Worker</code> or <code>QueueEvents</code> (e.g., in <code>tests/queue-integration.test.mjs</code>), you <strong>must</strong> construct it as <code>new IORedis(process.env.REDIS_URL, { maxRetriesPerRequest: null })</code> — otherwise BullMQ throws <code>Your redis options maxRetriesPerRequest must be null</code> because blocking commands (<code>BZPOPMIN</code>, <code>XREAD BLOCK</code>) cannot use ioredis's default 20-retry cap.</p></div>
<p>Inspect the five intentionally broken parts inside <code>chay/job-9-5-lab/01-khoi-dau-hong.mjs</code> (key excerpts below; open the full file to study and repair):</p>

<pre><code class="language-javascript">// chay/job-9-5-lab/01-khoi-dau-hong.mjs (broken excerpts across Checks 1–5)

// CHECK 1 BUG: shared default prefix 'bull', removeOnComplete: true before waitUntilFinished, Sandbox skips 'development'
const qA = new Queue('sr-broken-c1', { connection: connMain });
const qB = new Queue('sr-broken-c1', { connection: connMain }); // BUG: collides with Suite A!
const fastJob = await qA.add('fast-confirm', { suite: 'A' }, { removeOnComplete: true });
await sleep(180);
await fastJob.waitUntilFinished(qeA, 800); // BUG: throws "Missing key for job ... isFinished"
function brokenSendExternal(env, target) {
  if (env === 'test') return { blocked: true }; // BUG: dev still calls real SMTP/R2 (guard only blocks 'test')
  realExternalCalls.push(target);
  return { blocked: false };
}

// CHECK 2 BUG: no telemetry adapter (no opts.tm), raw log leaks PII/secrets, no keepLogs cap, FlowProducer drops correlationId
rawLogs.push(&#96;processing booking=&#36;{job.data.bookingId} email=&#36;{job.data.email} smtpPass=&#36;{job.data.smtpPass}&#96;);
for (let i = 1; i &lt;= 10; i++) await job.log(&#96;step-&#36;{i}&#96;); // BUG: keeps all 10 entries in Redis RAM

// CHECK 3 BUG: blind diagnosis always guesses NEED_MORE_WORKERS + no claim-first idempotency guard
async function brokenDiagnose() { return 'NEED_MORE_WORKERS'; }
// Worker pushes to sentEmails without claiming a UNIQUE key in SQLite -&gt; 6 emails for 3 bookings!

// CHECK 4 BUG: panicking on OOM calls queue.drain() -&gt; deletes 5/5 waiting VIP jobs and saves no failed snapshot
await qOom.drain();

// CHECK 5 BUG: jobId + removeOnComplete: true, lockDuration mistaken for async timeout, concurrency=6 without limiter
await q5.add('dedup-test', { room: 'R101' }, { jobId: 'room-r101', removeOnComplete: true });
// Worker runs await sleep(500) with lockDuration: 250 (never aborts!) and runs 12 SMTP jobs without limiter</code></pre>

<p>Run the starter script from the course workspace root (where <code>cong-cu/redis-tam.mjs</code> lives):</p>
<pre><code class="language-bash">node chay/job-9-5-lab/01-khoi-dau-hong.mjs</code></pre>

<p>Or, if you are running your own tests standalone outside the course repository without <code>cong-cu/redis-tam.mjs</code>:</p>
<pre><code class="language-bash">redis-server --port 6380 --save "" &amp;
REDIS_URL=redis://127.0.0.1:6380 node --test tests/queue-integration.test.mjs</code></pre>

<div class="out">=== STUDYROOM OPS — LAB CHƯƠNG 9 (MÃ KHỞI ĐẦU HỎNG) ===
[FAIL] Check 1 — Test tích hợp cô lập &amp; Cầu chì hộp cát (Bài 9.1): crossStolen=4 waitFinishErr="Missing key for job bull:sr-broken-c1:9. isFinished" devBlocked=false realExternalCalls=2
[FAIL] Check 2 — Correlation ID, Telemetry opts.tm, NDJSON &amp; keepLogs (Bài 9.2): hasTm=false piiLeaked=true redisLogLen=10 flowHasCorr=false
[FAIL] Check 3 — Chẩn đoán hàng đợi phình &amp; chặn Job trùng (Bài 9.3): diagCorrect=0/4 emailsSentFor3Bookings=6
[FAIL] Check 4 — Giải cứu Redis OOM bảo toàn job waiting (Bài 9.3): oomHit=true snapshotSaved=false vipSurviving=0/5
[FAIL] Check 5 — Ba bất biến phỏng vấn: deduplication, AbortSignal &amp; limiter (Bài 9.4): dedupRuns=2 slowAborted=false(503ms) rejected429=8/12
TỔNG KẾT KHỞI ĐẦU: 0/5 PASS</div>

<p>Look closely at that single live run (measured on macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — millisecond counts and stolen-job split may vary slightly on your machine): Suite A and Suite B stole <code>4</code> jobs from each other, <code>waitUntilFinished()</code> crashed with <code>Missing key for job bull:sr-broken-c1:9. isFinished</code>, raw logs leaked both student email and <code>smtpPass</code>, panic-running <code>drain()</code> wiped all <code>5/5</code> VIP bookings, and unthrottled concurrency triggered <code>8/12</code> simulated <code>429</code> errors.</p>

<h3>4. Three-tier hints — read one tier at a time only when stuck</h3>
<p>Try fixing a copy of <code>01-khoi-dau-hong.mjs</code> yourself first. Only move down one tier when you genuinely get stuck:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tier 1 — Architectural direction (what is missing)</div><div class="lz-nsub">Check 1: pull pure validation/mail logic out of the worker, isolate parallel suites with distinct Redis prefixes + ordered teardown, keep completed jobs in test fixtures for <code>waitUntilFinished()</code>, and invert the Sandbox Guard to allow live dispatch <em>only</em> when <code>NODE_ENV === 'production'</code>. Check 2: sanitize correlation IDs, attach an <code>AsyncLocalStorage</code> Telemetry adapter, emit redacted NDJSON with 5 IDs, cap Redis logs with <code>keepLogs</code>, and carry <code>correlationId</code> out of SQLite outbox rows into <code>FlowProducer</code>. Check 3: inspect queue state read-only in strict priority order, and claim a <code>PRIMARY KEY</code> in SQLite before calling the mailer. Check 4: never call <code>drain()</code> — inspect with <code>SCAN</code>, dump <code>failed</code> jobs to JSON first, then clean <code>completed</code>, trim <code>:events</code>, and clean <code>failed</code>. Check 5: switch to BullMQ <code>deduplication</code>, enforce I/O timeout with <code>AbortSignal.timeout()</code>, and attach a worker <code>limiter</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tier 2 — Exact BullMQ 5 &amp; Node.js APIs</div><div class="lz-nsub">Check 1: always pass <code>maxRetriesPerRequest: null</code> when creating your own ioredis client for <code>Worker</code>/<code>QueueEvents</code> (<code>new IORedis(process.env.REDIS_URL, { maxRetriesPerRequest: null })</code>); use <code>new Queue(name, { connection, prefix })</code>, <code>await qe.waitUntilReady()</code>, <code>{ removeOnComplete: false }</code>, teardown <code>w.close()</code> → <code>qe.close()</code> → <code>q.obliterate({ force: true })</code> → <code>q.close()</code>, and <code>throw new UnrecoverableError(...)</code> on CRLF. Check 2: <code>AsyncLocalStorage</code> + <code>telemetry: { tracer, contextManager }</code> where <code>startSpan()</code> returns <code>setSpanOnContext(ctx)</code>; verify <code>cliMain.hget(&#96;&#36;{prefix}:&#36;{queue}:&#36;{id}&#96;, 'opts')</code> includes <code>"tm"</code>; add <code>{ keepLogs: 3 }</code>. Check 3: check <code>await queue.isPaused()</code>, <code>await queue.getWorkersCount() === 0</code>, <code>await queue.getRateLimitTtl() &gt; 0</code>, then <code>(await queue.getDelayed(0, 19)).some(j =&gt; j.attemptsMade &gt; 0)</code>; SQLite <code>INSERT OR IGNORE INTO sent_notices (idempotency_key) VALUES (?)</code> checking <code>res.changes === 0</code>. Check 4: <code>redis.scan(...)</code> + <code>redis.memory('USAGE', k)</code>, <code>fs.writeFile(...)</code> of <code>await qOom.getFailed(0, 100)</code>, then <code>qOom.clean(0, 500, 'completed')</code>, <code>qOom.trimEvents(20)</code>, <code>qOom.clean(0, 500, 'failed')</code>. Check 5: <code>{ deduplication: { id: 'sr-dedup-room-101', ttl: 4000 }, removeOnComplete: true }</code>, <code>AbortSignal.timeout(180)</code>, and worker option <code>limiter: { max: 4, duration: 260 }</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tier 3 — Subtle edge cases right before peeking at the solution</div><div class="lz-nsub">(a) In Check 2, remember BullMQ 5 calls <code>span.setSpanOnContext(currentContext)</code> inside <code>Queue.add()</code> and <code>Worker.startStalledCheckTimer()</code> — return <code>{ ...(ctx ?? {}), spanId }</code> so ALS propagation works seamlessly across both <code>Queue</code> and <code>FlowProducer</code>. (b) In Check 3, remember that claim-first SQLite <code>INSERT OR IGNORE</code> before calling an external mailer protects against duplicate emails on crash/retry, with the trade-off of at-most-once if the process crashes right between DB insert and SMTP send (for payments or strict email guarantees, pair with a provider idempotency key or <code>sending -&gt; sent</code> reconciliation as taught in Lesson 9.3). (c) In Check 5, set BullMQ's <code>limiter.duration</code> slightly above the simulated provider window (<code>260ms</code> vs <code>240ms</code>) so timer jitter never lets a 5th request sneak into the tail edge of a rolling window.</div></div></div>
</div>

<h3>5. Grading rubric (10 points total)</h3>
<table>
  <thead><tr><th>Criterion</th><th>Max</th><th>How it is verified (automated + code review)</th></tr></thead>
  <tbody>
    <tr><td>1. Pure unit core, <code>prefix</code> isolation &amp; Sandbox Guard (9.1)</td><td>2.0</td><td><code>processStudyRoomBooking</code> blocks CRLF via <code>UnrecoverableError</code>; parallel suites report <code>crossStolen=0</code>, <code>leftoverKeys=0</code>, <code>waitFinishOk=true</code>; Sandbox blocks <code>development</code> with <code>realCalls=0</code>.</td></tr>
    <tr><td>2. Correlation ID, <code>opts.tm</code>, NDJSON &amp; <code>keepLogs</code> (9.2)</td><td>2.0</td><td>Header sanitized, Redis <code>opts</code> contains <code>"tm"</code>, <code>alsRestored=true</code>, NDJSON has all 5 IDs with <code>piiLeaked=false</code>, <code>redisLogLen=3</code>, and SQLite Outbox → <code>FlowProducer</code> preserves one <code>correlationId</code>.</td></tr>
    <tr><td>3. Backlog Triage &amp; Claim-First Idempotency (9.3a)</td><td>2.0</td><td><code>diagnoseBacklog()</code> scores <code>4/4</code> (<code>QUEUE_PAUSED</code>, <code>NO_ACTIVE_WORKERS</code>, <code>RATE_LIMITED</code>, <code>RETRY_STORM</code>), resumes paused queue (<code>2/2</code>), and claim-first limits 3 duplicate scenarios to <code>emailsSent=3, dupBlocked=3</code>.</td></tr>
    <tr><td>4. Safe Redis <code>noeviction</code> OOM Rescue (9.3b)</td><td>2.0</td><td>Uses <code>SCAN</code> + <code>MEMORY USAGE</code> (no <code>KEYS *</code>), writes <code>8</code> failed jobs to JSON snapshot before cleaning, frees &gt; <code>500 KB</code>, and processes all <code>6/6</code> VIP jobs without losing waiting work.</td></tr>
    <tr><td>5. Interview Invariants Proved Live (9.4)</td><td>2.0</td><td><code>deduplication</code> yields <code>dedupRuns=1</code> despite <code>removeOnComplete: true</code>; <code>AbortSignal.timeout(180)</code> aborts slow I/O in &lt; <code>350ms</code>; worker <code>limiter</code> completes <code>12/12</code> jobs with <code>rejected429=0/12</code>.</td></tr>
  </tbody>
</table>
<p><strong>Pass threshold:</strong> ≥ <strong>8.0 / 10.0</strong> (with all 5 checks passing genuinely — weakening assertions or hardcoding outputs scores 0 on that criterion).</p>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Below are the core reusable helpers from the complete runnable solution in <code>chay/job-9-5-lab/02-loi-giai-chuan.mjs</code>:</p>

<pre><code class="language-javascript">// chay/job-9-5-lab/02-loi-giai-chuan.mjs (core reusable Chapter 9 helpers)
import { AsyncLocalStorage } from 'node:async_hooks';
import crypto from 'node:crypto';
import { UnrecoverableError } from 'bullmq';

// 1. Pure Humble Worker core (Lesson 9.1): zero BullMQ/Redis imports needed to test
function processStudyRoomBooking(payload, deps) {
  const { bookingId, roomId, email, startsAt } = payload ?? {};
  if (!bookingId || !roomId || typeof email !== 'string' || !email.includes('@')) {
    throw new UnrecoverableError('Missing bookingId/roomId or invalid email');
  }
  if (/[&#92;r&#92;n]/.test(email) || /[&#92;r&#92;n]/.test(String(roomId))) {
    throw new UnrecoverableError('CRLF characters detected in input');
  }
  const parsedTime = typeof startsAt === 'string' ? Date.parse(startsAt) : NaN;
  if (Number.isNaN(parsedTime)) throw new UnrecoverableError('startsAt must be a valid ISO string');
  deps.sendMail({ to: email, subject: &#96;Confirm room &#36;{roomId} (&#36;{bookingId})&#96;, at: new Date(parsedTime).toISOString() });
  return { bookingId, roomId, sent: true };
}

// 2. Non-production Sandbox Guard (Lesson 9.1): blocks BOTH test and development by default
function createExternalGuard(nodeEnv) {
  const realCalls = [], sandboxSink = [];
  return {
    realCalls, sandboxSink,
    dispatch(channel, target, payload) {
      if (nodeEnv !== 'production') {
        sandboxSink.push({ channel, target, blocked: true, env: nodeEnv });
        return { blocked: true, sandboxed: true };
      }
      realCalls.push({ channel, target, payload });
      return { blocked: false, sandboxed: false };
    },
  };
}

// 3. Zero-dependency BullMQ 5 Telemetry adapter on AsyncLocalStorage (Lesson 9.2)
const traceAls = new AsyncLocalStorage();
function createAlsTelemetry() {
  const contextManager = {
    active: () =&gt; traceAls.getStore() ?? {},
    with: (ctx, fn) =&gt; traceAls.run(ctx, fn),
    getMetadata: (ctx) =&gt; JSON.stringify(ctx ?? {}),
    fromMetadata: (_activeCtx, metadata) =&gt; { try { return JSON.parse(metadata); } catch { return {}; } },
  };
  const tracer = {
    startSpan: (name) =&gt; {
      const id = crypto.randomUUID().slice(0, 8);
      return {
        setSpanOnContext: (ctx) =&gt; ({ ...(ctx ?? {}), spanId: id }), // Required by BullMQ 5!
        setAttribute() {}, setAttributes() {}, addEvent() {}, recordException() {}, end() {},
      };
    },
  };
  return { telemetry: { tracer, contextManager } };
}

// 4. Read-only 4-branch backlog diagnosis tree (Lesson 9.3)
async function diagnoseBacklog(queue) {
  if (await queue.isPaused()) return 'QUEUE_PAUSED';
  if ((await queue.getWorkersCount()) === 0) return 'NO_ACTIVE_WORKERS';
  if ((await queue.getRateLimitTtl()) &gt; 0) return 'RATE_LIMITED';
  const delayedSample = await queue.getDelayed(0, 19);
  if (delayedSample.some((j) =&gt; (j.attemptsMade ?? 0) &gt; 0)) return 'RETRY_STORM';
  return 'THROUGHPUT_BOTTLENECK';
}</code></pre>

<p>And the key fixes for Check 4 (safe OOM cleanup) and Check 5 (interview invariants) inside <code>chay/job-9-5-lab/02-loi-giai-chuan.mjs</code>:</p>
<pre><code class="language-javascript">// Check 4: Snapshot failed jobs FIRST, then clean safely without ever touching waiting VIP jobs
const failedJobs = await qOom.getFailed(0, 100);
await fs.writeFile(SNAPSHOT_FILE, JSON.stringify(failedJobs.map((j) =&gt; ({ id: j.id, reason: j.failedReason })), null, 2));
await qOom.clean(0, 500, 'completed');
await qOom.trimEvents(20);
await qOom.clean(0, 500, 'failed');

// Check 5a: BullMQ 5 deduplication with TTL survives removeOnComplete: true
const dedupOpts = { deduplication: { id: 'sr-dedup-room-101', ttl: 4000 }, removeOnComplete: true };
await q5.add('dedup-test', { room: 'R101' }, dedupOpts);

// Check 5b: Real async I/O timeout with AbortSignal.timeout(180)
const signal = AbortSignal.timeout(180);
// Attach signal abort listener to cancel timers / pass signal to fetch(url, { signal })

// Check 5c: Worker limiter protects downstream SMTP despite concurrency: 6
const w5c = new Worker('sr-iv-rate-fixed', processor, {
  connection: connMain, prefix, concurrency: 6, limiter: { max: 4, duration: 260 },
});</code></pre>

<p>Run the reference solution and compare every single diagnostic against the broken starter run:</p>
<pre><code class="language-bash">node chay/job-9-5-lab/02-loi-giai-chuan.mjs</code></pre>

<div class="out">=== STUDYROOM OPS — LAB CHƯƠNG 9 (LỜI GIẢI CHUẨN) ===
[PASS] Check 1 — Test tích hợp cô lập &amp; Cầu chì hộp cát (Bài 9.1): unitCrlfBlocked=true crossStolen=0 waitFinishOk=true leftoverKeys=0 devBlocked=true realCalls=0
[PASS] Check 2 — Correlation ID, Telemetry opts.tm, NDJSON &amp; keepLogs (Bài 9.2): hasTm=true alsRestored=true hasAll5Ids=true piiLeaked=false redisLogLen=3 flowAllSameCorr=true
[PASS] Check 3 — Chẩn đoán hàng đợi phình &amp; chặn Job trùng (Bài 9.3): diagCorrect=4/4 pausedRescued=2/2 emailsSent=3 dupBlocked=3
[PASS] Check 4 — Giải cứu Redis OOM bảo toàn job waiting (Bài 9.3): oomHit=true scannedKeys=48 failedSnapshot=8 memKB=3557.1-&gt;2027(-1530.1KB) vipProcessed=6/6
[PASS] Check 5 — Ba bất biến phỏng vấn: deduplication, AbortSignal &amp; limiter (Bài 9.4): dedupRuns=1 slowAborted=true(183ms) rejected429=0/12
TỔNG KẾT LỜI GIẢI: 5/5 PASS</div>

<p>Look at those verified numbers from that single run (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — timings and Redis allocator bytes may shift slightly on your machine): cross-suite theft dropped from <code>4</code> to <code>0</code> with <code>0</code> leftover Redis keys, <code>keepLogs: 3</code> trimmed Redis logs from <code>10</code> to <code>3</code> with zero PII leaks, backlog triage jumped from <code>0/4</code> to <code>4/4</code>, OOM rescue freed <code>1,530.1 KB</code> while preserving <code>6/6</code> VIP jobs after snapshotting <code>8</code> failed jobs, and <code>AbortSignal.timeout(180)</code> cut slow I/O at <code>183ms</code> while <code>limiter</code> eliminated all <code>8/12</code> simulated <code>429</code> failures.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · Interview &amp; Contract Proof (9.4)</span><span class="lz-v">Runnable proofs of <code>deduplication</code> TTL, <code>AbortSignal.timeout()</code>, worker <code>limiter</code>, and back-of-the-envelope capacity math.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Read-Only Incident Forensics (9.3)</span><span class="lz-v">4-branch backlog triage tree, claim-first SQLite/PostgreSQL duplicate locks, and <code>SCAN</code> + snapshot-first OOM rescue without <code>drain()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · End-to-End Traceability (9.2)</span><span class="lz-v">Sanitized <code>correlationId</code> across Outbox → <code>FlowProducer</code> → BullMQ <code>opts.tm</code>, redacted NDJSON with 5 IDs, and bounded <code>keepLogs</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Automated Safety Net (9.1)</span><span class="lz-v">Pure Humble Worker unit tests, <code>prefix</code>-isolated real-Redis integration suites with clean teardown, and default non-production Sandbox Guard.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Mocking Redis for "faster tests" and panicking with <code>KEYS *</code> / <code>drain()</code> during OOM.</strong> Mocking <code>Queue</code> and <code>Worker</code> completely hides JSON <code>Date</code>-to-string loss, <code>removeOnComplete: true</code> breaking <code>waitUntilFinished()</code>, missing <code>setSpanOnContext()</code> on custom telemetry, and Redis OOM behavior — all four bugs pass mocked unit tests yet explode in staging. And once Redis hits OOM on production, running <code>KEYS *</code> freezes Redis's single thread while <code>queue.drain()</code> permanently erases legitimate waiting customer jobs. Keep unit tests for pure domain rules, always run a fast real-Redis integration suite with isolated prefixes, and always inspect via <code>SCAN</code> + snapshot before cleaning.</p></div>

<h3>🚀 Stretch challenges (for going further)</h3>
<p>Copy <code>chay/job-9-5-lab/02-loi-giai-chuan.mjs</code> into a scratch file (or inspect our live verification script <code>chay/job-9-5-lab/04-thu-thach-them.mjs</code>) and run these three experiments:</p>
<ol>
  <li><strong>Test <code>telemetry: { omitContext: true }</code> for fan-out protection:</strong> In Check 2, add a bulk cron job with <code>{ telemetry: { omitContext: true } }</code>, inspect <code>HGET</code> on its Redis hash <code>opts</code> field, and confirm BullMQ writes <code>"omc":true</code> and omits <code>"tm"</code> so 10,000 nightly jobs do not attach to one giant trace.</li>
  <li><strong>Verify claim-first against a real stalled crash:</strong> In Check 3, spawn two workers with short <strong>demo-only</strong> lock settings (<code>lockDuration: 400, stalledInterval: 200</code> — <em>only for fast local demo; keep BullMQ's default <code>30000ms</code> in production so healthy jobs are not falsely flagged as stalled</em>), force-close Worker 1 with <code>worker.close(true)</code> right after it inserts the SQLite claim and sends mail, and verify Worker 2's stalled re-execution is still blocked by <code>INSERT OR IGNORE</code> (zero duplicate emails).</li>
  <li><strong>Reproduce the <code>:de:*</code> leftover-key trap in Milestone 9:</strong> Open a copy of <code>chay/job-9-5-lab/03-moc-du-an-9-mau.mjs</code>, comment out <code>await q.removeDeduplicationKey('cs-court-2')</code>, run it, and observe <code>leftoverKeys=1</code> even after <code>q.obliterate({ force: true })</code> — proving why deduplication TTL keys must be explicitly cleared during strict test teardown.</li>
</ol>
<p>Challenges #1 and #2 are verified live in <code>chay/job-9-5-lab/04-thu-thach-them.mjs</code> (port <code>18615</code>, BullMQ 5.81.6 + Redis 8.2.2 + SQLite):</p>
<pre><code class="language-bash">node chay/job-9-5-lab/04-thu-thach-them.mjs</code></pre>
<div class="out">=== STUDYROOM OPS — THỬ THÁCH THÊM #1 &amp; #2 (CHẠY THẬT) ===
[Stretch 1] normalHasTm=true omitHasOmc=true omitHasTm=false rawOmitOpts={"omc":true,"attempts":0}
[Stretch 2] stalledEvents=1 emailsSent=1 dupBlocked=1 recoveredBy=w2</div>
<p>Notice both live proofs: in Stretch 1, Redis stored <code>{"omc":true,"attempts":0}</code> with no <code>"tm"</code> field while the normal job kept <code>"tm"</code>; in Stretch 2, Worker 2 caught <code>stalledEvents=1</code> after <code>w1.close(true)</code> and SQLite <code>INSERT OR IGNORE</code> blocked the duplicate (<code>emailsSent=1</code>, <code>dupBlocked=1</code>).</p>

<h3>🛠 Course project · Milestone 9 — Integration Test Suite, Tracing &amp; Incident Drill</h3>
<p>Now apply all of Chapter 9 to the course-long project you registered in <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Lesson 0.8</a> (continuing directly from <a href="/courses/background-jobs/learn?lessonSlug=job-8-5-lab">Milestone 8</a> and preparing for the full Capstone in <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Chapter 10</a>). Here is what Milestone 9 adds for each suggested topic (self-chosen topics follow the same four deliverables):</p>

<table>
  <thead><tr><th>Project topic</th><th>Milestone 8 baseline</th><th>Milestone 9 upgrade (what you add now)</th></tr></thead>
  <tbody>
    <tr><td><strong>LabFlow Notify</strong> (lab booking)</td><td>Compose prod pack, <code>/metrics</code>, boot guard, v1→v2 deploy</td><td>Isolated real-Redis test suite with <code>prefix</code> + non-prod Sandbox Guard, Correlation ID from booking HTTP → Outbox → <code>opts.tm</code> + redacted NDJSON, backlog/OOM drill script, and 1-page interview defense sheet.</td></tr>
    <tr><td><strong>ClinicRemind</strong> (clinic reminders)</td><td>Dead-Man's Switch, graceful SMS drain, v1→v2 schema</td><td>Humble Worker unit tests for 24h reminder delay math, patient PII masking in NDJSON + <code>keepLogs: 5</code>, duplicate-SMS claim-first test, and <code>AbortSignal.timeout()</code> proof for SMS gateway calls.</td></tr>
    <tr><td><strong>ShopPulse</strong> (order &amp; invoice jobs)</td><td><code>setGlobalConcurrency</code>, slim payloads, rolling deploy</td><td>Outbox → <code>FlowProducer</code> trace continuity (invoice PDF + confirmation email), <code>SCAN</code> + snapshot-first OOM rescue drill protecting pending orders, and <code>deduplication</code> TTL test for double checkout clicks.</td></tr>
    <tr><td><strong>CourseMail</strong> (LMS notifications)</td><td>Prometheus scrape, shared <code>IORedis</code>, Contract Gate</td><td>Parallel test-suite isolation across OTP &amp; bulk queues, <code>omitContext: true</code> on cohort fan-out jobs, <code>RATE_LIMITED</code> triage check + worker <code>limiter</code> proof against SMTP <code>429</code>.</td></tr>
    <tr><td><strong>DevDeploy Notifier</strong> (CI/CD hooks)</td><td><code>noeviction</code> guard, disk-cleanup switch, versioned hooks</td><td>CRLF/header sanitization on webhook <code>X-Correlation-ID</code>, Sandbox Guard preventing dev tests from firing real Slack/Discord hooks, and 4-branch backlog triage script.</td></tr>
  </tbody>
</table>

<h4>Required deliverables for Milestone 9</h4>
<ol>
  <li><strong>Real-Redis Integration Test Suite (<code>tests/queue-integration.test.mjs</code>):</strong> Runs pure Humble Worker unit checks + real-Redis integration tests using unique random <code>prefix</code>, clean ordered teardown (including <code>removeDeduplicationKey</code> when testing dedup), and a verified non-production Sandbox Guard.</li>
  <li><strong>Tracing &amp; Redacted Logger Module (<code>src/trace/telemetry-logger.mjs</code>):</strong> Sanitizes incoming correlation IDs, wires BullMQ 5 <code>telemetry</code> (with <code>setSpanOnContext</code>) so <code>opts.tm</code> propagates across Outbox/Flow/Workers, redacts PII/secrets into NDJSON with 5 IDs, and enforces <code>keepLogs</code>.</li>
  <li><strong>Automated Incident &amp; Invariant Drill (<code>scripts/verify-milestone-9.mjs</code>):</strong> Live script proving all four gates shown in the sample below: (1) <strong>Test &amp; Sandbox</strong> (zero leftover keys, dev blocked), (2) <strong>Trace &amp; Logs</strong> (<code>opts.tm</code>, ALS restored, PII safe, bounded <code>keepLogs</code>), (3) <strong>Incident Drill</strong> (<code>QUEUE_PAUSED</code> triage + claim-first duplicate block), and (4) <strong>Interview Invariants</strong> (<code>deduplication</code> TTL + <code>AbortSignal.timeout()</code>).</li>
  <li><strong>Interview Defense Sheet (<code>docs/interview-defense.md</code>):</strong> 1-page cheat sheet with your 60-second project pitch (Vietnamese + English), back-of-the-envelope concurrency/RAM calculation for your own project (full formula derivations &amp; live benchmark in <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Lesson 9.4</a>), and one STAR incident story grounded in a real drill you ran (general STAR storytelling in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep 2.3</a>).</li>
</ol>

<p>Starter skeleton for Deliverable #1 (<code>tests/queue-integration.test.mjs</code> using Node's built-in <code>node:test</code>, ordered <code>before</code>/<code>after</code> teardown, and <code>waitUntilFinished</code>):</p>
<pre><code class="language-javascript">// tests/queue-integration.test.mjs (starter skeleton for your project repo)
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import IORedis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';

describe('Milestone 9 — Queue integration (isolated prefix)', () =&gt; {
  const prefix = &#96;m9-test-&#36;{crypto.randomUUID().slice(0, 8)}&#96;;
  const qName = 'booking-notify';
  // Worker &amp; QueueEvents REQUIRE maxRetriesPerRequest: null on custom ioredis instances
  const connection = new IORedis(process.env.REDIS_URL ?? 'redis://127.0.0.1:6380', {
    maxRetriesPerRequest: null,
  });
  let queue, qe, worker;

  before(async () =&gt; {
    queue = new Queue(qName, { connection, prefix });
    qe = new QueueEvents(qName, { connection: connection.duplicate(), prefix });
    worker = new Worker(qName, async (job) =&gt; ({ ok: true, id: job.data.bookingId }), {
      connection: connection.duplicate(), prefix, concurrency: 2,
    });
    await Promise.all([queue.waitUntilReady(), qe.waitUntilReady(), worker.waitUntilReady()]);
  });

  it('completes a job via waitUntilFinished when removeOnComplete is false', async () =&gt; {
    const job = await queue.add('confirm', { bookingId: 'B-101' }, { removeOnComplete: false });
    const result = await job.waitUntilFinished(qe, 2000);
    assert.deepEqual(result, { ok: true, id: 'B-101' });
  });

  after(async () =&gt; {
    // Strict teardown order: Worker -&gt; QueueEvents -&gt; dedup keys (if any) -&gt; obliterate -&gt; Queue -&gt; Redis
    await worker.close();
    await qe.close();
    // await queue.removeDeduplicationKey('your-dedup-id'); // call if your tests used deduplication
    await queue.obliterate({ force: true });
    await queue.close();
    await connection.quit();
  });
});</code></pre>

<p>Module contract &amp; exported signatures for Deliverable #2 (<code>src/trace/telemetry-logger.mjs</code>):</p>
<pre><code class="language-javascript">// src/trace/telemetry-logger.mjs (exported API contract)
import crypto from 'node:crypto';

export function sanitizeCorrelationId(raw) {
  if (typeof raw === 'string' &amp;&amp; /^[A-Za-z0-9._-]{6,64}$/.test(raw)) return raw;
  return &#96;corr-&#36;{crypto.randomUUID().slice(0, 12)}&#96;;
}

export function createTracedTelemetry(als) {
  return {
    tracer: {
      startSpan: () =&gt; ({
        setSpanOnContext: (ctx) =&gt; ({ ...(ctx ?? {}), spanId: crypto.randomUUID().slice(0, 8) }),
        setAttribute() {}, setAttributes() {}, addEvent() {}, recordException() {}, end() {},
      }),
    },
    contextManager: {
      active: () =&gt; als.getStore() ?? {},
      with: (ctx, fn) =&gt; als.run(ctx, fn),
      getMetadata: (ctx) =&gt; JSON.stringify(ctx ?? {}),
      fromMetadata: (_ctx, meta) =&gt; { try { return JSON.parse(meta); } catch { return {}; } },
    },
  };
}

export function formatNdjsonLog({ level, event, correlationId, causationId, jobId, executionId, workerId, email, secret, extra }) {
  const maskedEmail = typeof email === 'string' &amp;&amp; email.includes('@')
    ? &#96;&#36;{email[0]}***@&#36;{email.split('@')[1]}&#96; : undefined;
  return JSON.stringify({
    ts: new Date().toISOString(), level, event, correlationId, causationId, jobId, executionId, workerId,
    ...(maskedEmail ? { email: maskedEmail } : {}),
    ...(secret ? { secret: '[REDACTED]' } : {}),
    ...extra,
  });
}</code></pre>

<p>Compact template for Deliverable #4 (<code>docs/interview-defense.md</code> — see <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Lesson 9.4</a> for the full Little's Law / RAM benchmark and 60-second pitch, and <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep 2.3</a> for STAR structure):</p>
<pre><code class="language-text"># docs/interview-defense.md (sample formulas + STAR snippet)

## 1. Back-of-the-envelope capacity math (replace with your project's numbers)
- Arrival rate:       lambda = 10,000 jobs/h / 3600 = 2.78 jobs/s (5x peak = 13.89 jobs/s)
- Min concurrency:    ceil(lambda * latency_sec)  -- e.g., ceil(13.89 * 0.12s) = 2 slots (guard with limiter)
- Outage drain time:  backlog / (providerCap - lambda)  -- NEVER divide by providerCap alone!
- Redis RAM estimate: RAM ≈ backlog * KB/job  -- e.g., 8,334 jobs * 1.5 KB/job ≈ 12.2 MB (verify via MEMORY USAGE)

## 2. STAR incident story (from your real Milestone 9 drill)
- Situation: Our staging Redis (3.5 MB noeviction) hit OOM from uncleaned completed/failed jobs while 5 VIP bookings waited.
- Task:      Reclaim memory and resume ingestion without losing any waiting customer job or freezing Redis.
- Action:    Inspected via SCAN + MEMORY USAGE (no KEYS *), exported 8 failed jobs to JSON, then ran clean(completed) -&gt; trimEvents -&gt; clean(failed) without drain().
- Result:    Freed 1.5 MB immediately, preserved 6/6 VIP jobs, and added removeOnComplete caps + RAM alerts in CI.</code></pre>

<p>Illustrative GitHub Actions CI workflow running your Milestone 9 real-Redis integration suite on every pull request (this YAML is illustrative and not executed on the authoring machine because GitHub Actions / Docker are not installed here; the live Redis + BullMQ verification runs directly below in <code>03-moc-du-an-9-mau.mjs</code>):</p>

<pre><code class="language-yaml"># .github/workflows/test-milestone-9.yml (illustrative — not executed in this environment; needs GitHub Actions + Docker)
name: Queue Integration &amp; Incident Drill (Milestone 9)
on: [pull_request, push]
jobs:
  verify-queues:
    runs-on: ubuntu-latest
    services:
      redis:
        image: redis:8-alpine
        ports: ["6379:6379"]
        options: &gt;-
          --health-cmd "redis-cli ping"
          --health-interval 5s
          --health-timeout 3s
          --health-retries 5
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "22" }
      - run: npm ci
      - name: Run unit + real-Redis integration tests
        env:
          NODE_ENV: test
          REDIS_URL: redis://127.0.0.1:6379
        run: node --test tests/queue-integration.test.mjs &amp;&amp; node scripts/verify-milestone-9.mjs</code></pre>

<p>Now run the minimal working Milestone 9 verification script for the sample topic <strong>CourtSlot Notify</strong> — <code>chay/job-9-5-lab/03-moc-du-an-9-mau.mjs</code> (port <code>18614</code>, live Redis 8.2.2 + BullMQ 5.81.6 + SQLite):</p>

<pre><code class="language-javascript">// chay/job-9-5-lab/03-moc-du-an-9-mau.mjs (core excerpt — full runnable file in chay/job-9-5-lab/)
const PREFIX = &#96;courtslot-m9-&#36;{crypto.randomUUID().slice(0, 6)}&#96;;
// 1. Outbox SQLite -&gt; Relay runs inside als.run({ correlationId }, () =&gt; q.add(..., { keepLogs: 2 }))
// 2. Claim-first SQLite INSERT OR IGNORE blocks a duplicate CS-901 job (dupBlocked=1) while Sandbox blocks dev SMTP
// 3. Incident drill pauses queue, detects QUEUE_PAUSED via q.isPaused(), and resumes cleanly
// 4. Interview invariants verify deduplication TTL (dedupExecs=1) and AbortSignal.timeout(150)
// 5. Clean teardown removes :de: key BEFORE obliterate so leftoverKeys === 0:
await w.close();
await qe.close();
await q.removeDeduplicationKey('cs-court-2');
await q.obliterate({ force: true });
await q.close();</code></pre>

<pre><code class="language-bash">node chay/job-9-5-lab/03-moc-du-an-9-mau.mjs</code></pre>

<div class="out">=== COURTSLOT NOTIFY — MỐC DỰ ÁN 9 (CHẠY THẬT) ===
[1. Test &amp; Sandbox] prefixIsolated=true leftoverKeys=0 sandboxBlockedDev=1
[2. Trace &amp; Logs] hasTm=true alsRestored=true piiSafe=true redisLogLen=2
[3. Incident Drill] pausedDetected=true dupBlocked=1
[4. Interview Invariants] dedupExecs=1 smsAborted=true(153ms)
MỐC DỰ ÁN 9 MẪU: ĐẠT</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">M0–M7</span><span class="lz-t">Core queue to Broker ADR</span><span class="lz-d">Queue/Worker, retry/DLQ, idempotency, schedulers, flows, rate limits, Outbox/Saga, and Port/Adapter ADR.</span></div>
  <div class="lz-step"><span class="lz-k">M8</span><span class="lz-t">Production Ops Pack</span><span class="lz-d"><code>compose.prod.yaml</code>, Prometheus <code>/metrics</code>, heartbeat healthcheck, <code>noeviction</code> guard, and v1→v2 deploy.</span></div>
  <div class="lz-step"><span class="lz-k">M9 · Now</span><span class="lz-t">Test, Trace &amp; Incident Drill</span><span class="lz-d"><code>prefix</code>-isolated real-Redis tests, Sandbox Guard, <code>opts.tm</code> + NDJSON redaction, triage/OOM drills, and interview defense sheet.</span></div>
  <div class="lz-step"><span class="lz-k">Ch. 10</span><span class="lz-t">Full Capstone Assembly</span><span class="lz-d">Assemble the complete multi-queue booking notification system, run live drills, and rehearse your final interview story.</span></div>
</div>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 9):</strong></p><ul><li><code>tests/queue-integration.test.mjs</code> runs both pure Humble Worker unit tests and <code>prefix</code>-isolated real-Redis tests with <code>0</code> leftover keys (including deduplication keys) and a verified non-production Sandbox Guard.</li><li><code>src/trace/telemetry-logger.mjs</code> propagates sanitized <code>correlationId</code> via BullMQ <code>opts.tm</code> across Outbox/Flow/Workers, outputs redacted NDJSON with 5 IDs, and bounds <code>job.log()</code> with <code>keepLogs</code>.</li><li><code>scripts/verify-milestone-9.mjs</code> passes all 4 gates live with exit code <code>0</code>, and <code>docs/interview-defense.md</code> is committed and tagged as <code>milestone-9</code>.</li></ul></div>

<h3>🏢 How companies handle this in production</h3>
<ul>
  <li><strong>Mandatory real-Redis integration CI with unique prefixes:</strong> Backend teams never rely solely on mocked queues; CI spins up a lightweight Redis service container, gives every test file a random <code>prefix</code>, and fails the build if teardown leaves open Redis handles or stray keys.</li>
  <li><strong>Default-on non-production Sandbox Guard:</strong> External adapters (SMTP, SMS, R2/S3, payment webhooks) check <code>NODE_ENV === 'production'</code> as an explicit allowlist rather than blacklisting <code>'test'</code> — preventing local scripts or staging jobs from emailing real users or polluting production buckets (the exact lesson from cuongthai.com's <code>10/10/2026</code> incident).</li>
  <li><strong>Centralized <code>enqueueWithTrace()</code> and <code>createTracedWorker()</code> wrappers:</strong> Application code never calls raw <code>new Queue()</code> or <code>console.log()</code> directly; shared wrappers enforce correlation-ID sanitization, <code>opts.tm</code> propagation, centralized PII redaction, and default <code>keepLogs</code> limits automatically.</li>
  <li><strong>Read-only 60-second incident triage before any mutation:</strong> On-call runbooks forbid restarting workers, running <code>KEYS *</code>, or calling <code>drain()</code> during the first minute. Engineers first read <code>isPaused</code>, <code>getWorkersCount</code>, <code>getRateLimitTtl</code>, delayed retry counts, and <code>INFO memory</code>, then export a JSON snapshot of <code>failed</code> jobs before any cleanup.</li>
  <li><strong>Five-question Chapter 9 PR checklist:</strong> (1) Is domain logic testable without Redis? (2) Does the new test isolate its <code>prefix</code> and close Worker → QueueEvents → Queue cleanly? (3) Are emails/tokens masked in NDJSON and <code>keepLogs</code> bounded? (4) Does every external I/O call inside the worker carry an <code>AbortSignal.timeout()</code>? (5) What happens if this job executes twice under at-least-once delivery?</li>
</ul>

<h3>🎯 What interviewers will ask</h3>
<ol>
  <li><strong>Intern / OJT:</strong> <em>"Why did our BullMQ integration test pass locally on its own, yet randomly fail in CI when two test files run in parallel — and why did <code>job.waitUntilFinished()</code> throw <code>Missing key for job ... isFinished</code>?"</em><br><strong>Model answer:</strong> Two parallel test files sharing the default prefix <code>bull</code> and the same queue name steal jobs from each other; give each suite a random <code>prefix</code> and call <code>obliterate({ force: true })</code> (plus <code>removeDeduplicationKey</code> if used) in teardown. And <code>Missing key ... isFinished</code> happens when <code>removeOnComplete: true</code> deletes the job hash in Redis before <code>waitUntilFinished()</code> checks it — disable <code>removeOnComplete: true</code> in test fixtures and await <code>queueEvents.waitUntilReady()</code> before <code>queue.add()</code>.<br><strong>Follow-up "why?":</strong> <em>"Why can't we just mock BullMQ instead of starting Redis in CI?"</em> (Mocks hide real Lua script behavior, JSON <code>Date</code>-to-string serialization, retry backoff, lock renewal, and Redis memory limits.)<br><strong>Common mistake:</strong> Adding <code>setTimeout(5000)</code> everywhere instead of fixing prefix collisions and event readiness.</li>
  <li><strong>Junior (1–2 years):</strong> <em>"A user clicked 'Book study room' and never received an email. Your API returned HTTP 202. How do you trace that single request across Express, PostgreSQL Outbox, and BullMQ workers?"</em><br><strong>Model answer:</strong> Generate or sanitize a <code>correlationId</code> at the HTTP edge (rejecting unsafe characters to stop CRLF log forging), store it in the <code>outbox_events</code> row inside the same DB transaction, have the relay restore it into <code>AsyncLocalStorage</code> when calling <code>queue.add()</code> with BullMQ 5's <code>telemetry</code> adapter (writing <code>opts.tm</code> into Redis), and emit redacted NDJSON logs carrying <code>correlationId</code>, <code>causationId</code>, <code>jobId</code>, <code>executionId</code>, and <code>workerId</code> so one query stitches API + worker + retry attempts together.<br><strong>Follow-up "why?":</strong> <em>"Why shouldn't you log everything via <code>job.log()</code> without <code>keepLogs</code>?"</em> (Because <code>job.log()</code> appends to a Redis list in RAM — unbounded logs bloat a <code>noeviction</code> Redis toward OOM.)<br><strong>Common mistake:</strong> Thinking <code>AsyncLocalStorage</code> automatically jumps across Redis or outbox tables without serializing context into <code>opts.tm</code> or <code>outbox_events</code>.</li>
  <li><strong>Mid-level (2–3 years):</strong> <em>"On-call page: waiting jobs spiked to 5,000 and Redis memory just hit 99% under <code>noeviction</code>. Walk through your exact first 3 minutes without losing a single waiting customer job."</em><br><strong>Model answer:</strong> First, run read-only triage: check <code>isPaused()</code>, <code>getWorkersCount()</code>, <code>getRateLimitTtl()</code>, and sample <code>getDelayed()</code> to see whether the backlog is paused, dead workers, 429 rate-limited, or a retry storm (adding workers blindly can worsen rate limits or retry storms). Second, inspect Redis memory safely using <code>INFO memory</code> and <code>SCAN</code> + <code>MEMORY USAGE</code> (never <code>KEYS *</code>). Third, free space in safe order without touching <code>waiting</code>: export <code>failed</code> jobs to a JSON snapshot on disk, then run <code>clean(..., 'completed')</code>, <code>trimEvents()</code>, and <code>clean(..., 'failed')</code> — never <code>drain()</code> or <code>FLUSHDB</code>.<br><strong>Follow-up "why?":</strong> <em>"What if Redis is already at 100% so even Lua cleanup commands get rejected?"</em> (Temporarily raise <code>maxmemory</code> slightly if host RAM allows, or <code>UNLINK</code> known large completed/junk keys directly to regain headroom first.)<br><strong>Common mistake:</strong> Running <code>queue.drain()</code> to "clear the alert" or calling <code>KEYS *</code> on a busy production Redis.</li>
  <li><strong>Senior (3+ years):</strong> <em>"A candidate tells you: 'We prevented duplicate emails with <code>jobId</code> + <code>removeOnComplete: true</code>, and we prevented hanging SMTP calls by setting <code>lockDuration: 5000</code>.' What two subtle flaws do you push back on?"</em><br><strong>Model answer:</strong> First, once a job completes with <code>removeOnComplete: true</code>, BullMQ deletes its job hash immediately, so a second <code>queue.add()</code> with the same <code>jobId</code> is accepted and runs again; time-windowed dedup requires BullMQ 5 <code>deduplication: { id, ttl }</code>, and true end-to-end safety against retries/crashes requires database claim-first constraints or provider idempotency keys. Second, <code>lockDuration</code> is only a crash-detection lease that BullMQ keeps renewing in the background while an async I/O call awaits — it never aborts a hung socket; you must enforce real timeouts with <code>AbortSignal.timeout()</code> inside the processor and clean up partial work.<br><strong>Follow-up "why?":</strong> <em>"What trade-off does claim-first <code>INSERT PRIMARY KEY</code> before calling SMTP introduce?"</em> (It shifts the crash window to at-most-once if the worker dies right between DB insert and SMTP call; high-value side effects need a provider idempotency key or a <code>sending -&gt; sent</code> state machine with reconciliation.)<br><strong>Common mistake:</strong> Claiming BullMQ or Kafka gives "exactly-once delivery" out of the box when external side effects (SMTP, payments) are involved.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>From the course repository root (where <code>cong-cu/redis-tam.mjs</code> lives), run <code>node chay/job-9-5-lab/01-khoi-dau-hong.mjs</code> and inspect all five failing diagnostics (<code>crossStolen</code>, <code>waitFinishErr</code>, <code>piiLeaked</code>, <code>vipSurviving</code>, <code>rejected429</code>). (If running standalone outside the course repo, start <code>redis-server --port 6380 --save "" &amp;</code> with <code>REDIS_URL</code> and <code>maxRetriesPerRequest: null</code> as noted in Section 3.)</li>
  <li>Copy <code>chay/job-9-5-lab/01-khoi-dau-hong.mjs</code> to a working copy (e.g., <code>01-my-fix.mjs</code>) and repair Checks 1–5 step by step using the 3-tier hints before looking at <code>02-loi-giai-chuan.mjs</code>.</li>
  <li>Compare your work against <code>node chay/job-9-5-lab/02-loi-giai-chuan.mjs</code> and confirm every check reports <code>PASS</code> (<code>5/5 PASS</code>).</li>
  <li>Run <code>node chay/job-9-5-lab/03-moc-du-an-9-mau.mjs</code>, then create <code>tests/queue-integration.test.mjs</code>, <code>src/trace/telemetry-logger.mjs</code>, <code>scripts/verify-milestone-9.mjs</code>, and <code>docs/interview-defense.md</code> in your course project repo and tag <code>milestone-9</code>.</li>
</ol>
<p><strong>Done when:</strong> your repaired Lab 9 script prints <code>5/5 PASS</code> on live Redis 8 + BullMQ 5 (with <code>crossStolen=0</code>, <code>leftoverKeys=0</code>, <code>piiLeaked=false</code>, <code>diagCorrect=4/4</code>, <code>vipProcessed=6/6</code>, and <code>rejected429=0/12</code>), and your project's Milestone 9 verification script exits with code <code>0</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Humble Worker</span><span class="v">A thin BullMQ worker shell that delegates all validation and business logic to pure functions testable without Redis.</span></div>
  <div class="kv"><span class="k">Prefix Isolation</span><span class="v">Assigning each test suite a unique Redis key <code>prefix</code> plus ordered <code>obliterate</code> teardown so parallel suites never collide.</span></div>
  <div class="kv"><span class="k">Sandbox Guard</span><span class="v">A safety interlock that blocks live SMTP/R2/webhook calls by default whenever <code>NODE_ENV !== 'production'</code>.</span></div>
  <div class="kv"><span class="k">BullMQ Telemetry (<code>opts.tm</code>)</span><span class="v">BullMQ 5's native context propagation slot that serializes <code>AsyncLocalStorage</code> metadata into Redis and restores it inside workers.</span></div>
  <div class="kv"><span class="k"><code>keepLogs</code></span><span class="v">A job option that bounds the Redis list length of <code>job.log()</code> entries via <code>LTRIM</code> so logs never exhaust Redis RAM.</span></div>
  <div class="kv"><span class="k">Read-Only Triage Tree</span><span class="v">Inspecting <code>isPaused</code>, <code>getWorkersCount</code>, <code>getRateLimitTtl</code>, and delayed retries before restarting workers or deleting jobs.</span></div>
  <div class="kv"><span class="k">Claim-First Idempotency</span><span class="v">Inserting a unique database key (<code>PRIMARY KEY</code>) before executing a side effect so duplicate deliveries skip safely.</span></div>
  <div class="kv"><span class="k"><code>deduplication</code> &amp; <code>AbortSignal.timeout</code></span><span class="v">BullMQ 5's TTL-backed dedup key (surviving <code>removeOnComplete: true</code>) and Node.js's real async I/O cancellation timer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Reliable BullMQ testing pairs fast pure unit tests (Humble Worker) with <code>prefix</code>-isolated real-Redis integration suites, disabled <code>removeOnComplete: true</code> in fixtures for <code>waitUntilFinished()</code>, explicit <code>removeDeduplicationKey()</code> cleanup, and a default non-production Sandbox Guard.</li>
  <li>End-to-end async tracing requires sanitized <code>correlationId</code>, a BullMQ 5 <code>Telemetry</code> adapter implementing <code>setSpanOnContext</code> (writing <code>opts.tm</code>), redacted NDJSON with all 5 IDs, bounded <code>keepLogs</code>, and explicit handoff through Outbox tables and <code>FlowProducer</code> trees.</li>
  <li>Always diagnose queue backlogs read-only before scaling workers — <code>QUEUE_PAUSED</code>, <code>NO_ACTIVE_WORKERS</code>, <code>RATE_LIMITED</code>, and <code>RETRY_STORM</code> demand completely different fixes.</li>
  <li>Under a <code>noeviction</code> Redis OOM, never run <code>KEYS *</code> or <code>drain()</code>: inspect via <code>SCAN</code> + <code>MEMORY USAGE</code>, snapshot <code>failed</code> jobs to JSON first, then clean <code>completed</code>, <code>:events</code>, and <code>failed</code> while preserving 100% of waiting jobs.</li>
  <li>In technical interviews, prove invariants with facts: <code>deduplication</code> beats <code>jobId + removeOnComplete: true</code>, <code>AbortSignal.timeout()</code> (not <code>lockDuration</code>) enforces async timeouts, and worker <code>limiter</code> prevents <code>429</code> cascades.</li>
  <li>Next up: lock in your instincts with the <a href="/courses/background-jobs/learn?lessonSlug=job-9-6-quiz">Chapter 9 Quiz (9.6)</a>, then enter the final Capstone in <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Chapter 10 (Lesson 10.1 — Designing the queues)</a> to bring every milestone together!</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Reference for Telemetry integration, deduplication options, keepLogs, queue cleanup APIs, rate limiters, and production testing guides.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Code</span><span class="lc-sub">Inspect real BullMQ 5 TypeScript interfaces for Telemetry/Span (setSpanOnContext), removeDeduplicationKey, obliterate, and Lua scripts.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Official reference for SCAN, MEMORY USAGE, INFO memory, maxmemory-policy noeviction, and safe non-blocking cleanup.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙</span>
  <span class="lc-body"><span class="lc-title">Node.js API Documentation</span><span class="lc-sub">Official reference for AsyncLocalStorage, AbortSignal.timeout(), built-in node:sqlite DatabaseSync, and node:test runner.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing Robust APIs with Idempotency (2017)</span><span class="lc-sub">Foundational engineering post explaining why at-least-once delivery demands idempotency keys across retries and crashes.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem (Jan 31, 2017)</span><span class="lc-sub">Real-world incident report showing why silent background failures and unverified alerts require end-to-end testing and drills.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.5 · Lab &amp; Mốc dự án cuối khoá 9</span>
<h2>Kiểm thử, truy vết, chẩn đoán và gia cố StudyRoom Ops — hoàn thành Mốc dự án 9</h2>
<p class="lead">Hệ thống chạy nền thường hỏng trong im lặng: test chạy song song ăn nhầm job của nhau, log bị đứt gãy giữa HTTP và tiến trình worker, hàng đợi phình to vì bốn căn bệnh hoàn toàn khác nhau, và nhiều bẫy phỏng vấn ẩn ngay sau tuỳ chọn mặc định của BullMQ. Trong bài lab thực chiến này, bạn tự tay sửa năm lỗi Chương 9 trên BullMQ 5 + Redis 8 + SQLite thật — gom trọn kiểm thử tích hợp cô lập, truy vết Correlation ID, chẩn đoán sự cố &amp; giải cứu OOM, và chứng minh bất biến phỏng vấn — rồi hoàn thiện Mốc dự án 9 cho dự án cuối khoá.</p>

<div class="callout ok"><p>↪ Đã học ở các bài trước trên web: thiết kế code dễ test (Ports &amp; Adapters), vì sao cần kiểm thử trên CSDL thật, cô lập test và xử lý test chập chờn ở <a href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke">Testing 3.4</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-1-vi-sao">Testing 4.1</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">Testing 4.4</a> và <a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">Testing 8.3</a>; log JSON có cấu trúc, <code>AsyncLocalStorage</code> và truyền dấu vết qua ranh giới ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Observability 1.1</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Observability 3.2</a> và <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3</a>; nguyên tắc không log bí mật ở <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Log A–Z 16.3</a>; các hình dáng hỏng hóc và chính sách đẩy khoá Redis ở <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Redis 12.2</a> và <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2</a>; cùng khung phỏng vấn Node.js/system design/STAR ở <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">Interview Prep 4.1</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Interview Prep 7.3</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep 2.3</a>. Bài lab này không giảng lại phần nền đó mà gộp cả bốn bài Chương 9 thành một ca kiểm thử, truy vết và giải cứu BullMQ 5 trọn vẹn.</p></div>

<h3>1. Bối cảnh và đề bài: gia cố StudyRoom Ops trước tuần thi cuối kỳ</h3>
<p>Hình dung bạn vừa tiếp quản <strong>StudyRoom Ops</strong> — hệ thống việc chạy nền của cổng đặt phòng tự học thư viện FPTU (gửi email xác nhận đặt phòng, đổi lịch/nhắc lịch, nén ảnh minh chứng check-in và chuyển tiếp bản ghi outbox sang BullMQ 5 trên Redis 8). Ngày mai là tuần thi cuối kỳ, lượng sinh viên đặt phòng tăng vọt, và trong buổi chạy thử ở môi trường staging, năm lỗi chất lượng bất đồng bộ nổ ra cùng lúc.</p>
<p>Hãy hình dung việc kiểm thử, truy vết và gỡ lỗi hệ hàng đợi giống như vận hành một <strong>buồng tập bay mô phỏng và phòng giải mã hộp đen máy bay</strong>:</p>
<ul>
  <li><strong>Buồng tập bay &amp; đường băng thử nghiệm (Bài 9.1):</strong> thử lõi động cơ tách riêng trên giá thử (unit test — kiểm thử đơn vị kiểu Humble Worker), rồi mới chạy trên đường băng thật (integration test — kiểm thử tích hợp với Redis thật) có phân làn riêng (<code>prefix</code> — tiền tố khoá duy nhất) và chốt khoá an toàn (Sandbox Guard — cầu chì hộp cát) để bài tập không bao giờ gửi email thật hay chạm kho lưu trữ production.</li>
  <li><strong>Hộp đen &amp; số hiệu chuyến bay (Bài 9.2):</strong> đóng cùng một mã chuyến bay (<code>correlationId</code> — mã tương quan xuyên suốt) vào phong bì gốc <code>opts.tm</code> của BullMQ 5 trong Redis, xuất nhật ký buồng lái dạng NDJSON (JSON từng dòng) đã che dữ liệu cá nhân (PII) với đủ năm mã định danh, chặn phình RAM bằng <code>keepLogs</code>, và giữ liền mạch dấu vết qua bảng SQLite <code>outbox_events</code> lẫn cây <code>FlowProducer</code>.</li>
  <li><strong>Ban điều tra sự cố hàng không (Bài 9.3):</strong> đọc sinh hiệu chỉ-đọc trước khi động vào cần gạt — phân biệt máy bay không cất cánh vì đường băng bị đóng băng (<code>QUEUE_PAUSED</code>), không có phi công trực (<code>NO_ACTIVE_WORKERS</code>), đài không lưu đang bóp tốc độ (<code>RATE_LIMITED</code>), hay máy bay cứ quay vòng thử lại (<code>RETRY_STORM</code>); chặn xuất vé trùng bằng khoá đặt chỗ trước (claim-first) ở CSDL; và xả rác đúng thứ tự khi khoang chứa chạm trần <code>OOM</code> mà không vứt bỏ hành khách đang chờ (<code>waiting</code>).</li>
  <li><strong>Hội đồng sát hạch phi công trưởng (Bài 9.4):</strong> đứng trước câu hỏi xoáy phải chứng minh được bằng sự thật chạy được: vì sao <code>deduplication</code> (chống trùng theo cửa sổ thời gian) thắng <code>jobId + removeOnComplete: true</code>, vì sao <code>AbortSignal.timeout()</code> — chứ không phải <code>lockDuration</code> — mới cắt được I/O bất đồng bộ treo, và vì sao <code>limiter</code> bảo vệ máy chủ SMTP khỏi bão lỗi <code>429</code>.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Lỗi 1 · 9.1</span><span class="lz-t">Test lọt job &amp; hở hộp cát</span><span class="lz-d">Hai suite chạy song song chung tiền tố <code>bull</code> nên ăn nhầm job của nhau; <code>removeOnComplete: true</code> làm vỡ <code>waitUntilFinished()</code>; và <code>NODE_ENV=development</code> vẫn bắn thẳng tới SMTP/R2 production.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 2 · 9.2</span><span class="lz-t">Đứt dấu vết &amp; lộ PII/mật khẩu</span><span class="lz-d">Thiếu adapter <code>telemetry</code> nên Redis không có <code>opts.tm</code> và mất <code>AsyncLocalStorage</code>; log trần lộ email sinh viên + <code>smtpPass</code>; <code>job.log()</code> không giới hạn làm phình Redis; và <code>FlowProducer</code> rơi mất <code>correlationId</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 3 · 9.3a</span><span class="lz-t">Chẩn đoán mù &amp; gửi trùng thư</span><span class="lz-d">Hàm chẩn đoán thô sơ luôn kết luận "thiếu worker" cho cả bốn hiện trường khác nhau, còn worker thiếu chốt claim-first nên gửi tới <code>6</code> email chỉ cho <code>3</code> lượt đặt phòng.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 4 · 9.3b</span><span class="lz-t">Hoảng loạn gọi <code>drain()</code> lúc OOM</span><span class="lz-d">Khi Redis <code>noeviction</code> chạm trần OOM vì lịch sử job nặng, gọi vội <code>queue.drain()</code> xoá sạch cả <code>5/5</code> job VIP đang chờ mà không hề chụp bản sao <code>failed</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Lỗi 5 · 9.4</span><span class="lz-t">Ba bẫy phỏng vấn kinh điển</span><span class="lz-d"><code>jobId + removeOnComplete: true</code> vẫn chạy 2 lần, <code>lockDuration</code> không cắt nổi I/O chậm (<code>503ms</code>), và <code>concurrency: 6</code> không có <code>limiter</code> dính <code>8/12</code> lỗi <code>429</code>.</span></div>
</div>

<div class="note-ct"><p><strong>Bài học từ sự cố thật:</strong> Trên <strong>cuongthai.com</strong>, ngày <strong>10/10/2026</strong>, chạy code dev/test với khoá thật để lại <code>98</code> tệp rác trên bucket R2 production và gửi email báo cáo thật tới địa chỉ giả — bài học sống động vì sao Cầu chì Hộp cát phải bật mặc định cho mọi <code>NODE_ENV !== 'production'</code> chứ không chỉ riêng <code>test</code>. Ngày <strong>19–20/08/2026</strong>, nhiều phiên cùng bấm phát hành app desktop gây <code>11</code> lần tăng phiên bản trong <code>4,5</code> giờ và dựng trùng hai lượt chồng nhau vì <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chống trùng. Một lần khác, lỗi <code>Upstream stream ended without a terminal response event</code> suýt bị đổ oan cho model AI cho tới khi kiểm tra mới thấy có phép đo khác chạy chồng; và ngày <strong>18/08/2026</strong>, ảnh Docker nền Alpine/musl dựng xanh vẫn làm API lỗi <code>502</code> khoảng bảy phút, cùng ngày một lần deploy chạm <code>no space left on device</code> khi đĩa tụt còn <code>1,8 GB</code>. Ở quy mô ngành, postmortem chính thức của <strong>GitLab.com ngày 31/01/2017</strong> (công bố 10/02/2017) cho thấy việc chạy nền sao lưu hỏng âm thầm bị che khuất bởi email báo lỗi bị DMARC chặn, còn <strong>Stripe Engineering (2017)</strong> đặt nền móng cho idempotency key (khoá bất biến) để chống chạy trùng dưới giao hàng ít nhất một lần.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Góc nhìn kẻ xấu với kiểm thử, log và xử lý sự cố bất đồng bộ.</strong> Thiết kế sơ sài ở tầng test và quan sát tạo lỗ hổng trực tiếp: (1) tin nguyên văn header <code>X-Correlation-ID</code> hay trường email cho phép <strong>CRLF / Log Forging Injection</strong> (chèn ký tự xuống dòng giả mạo dòng log kiểm toán hoặc chèn header <code>Bcc:</code> vào email); (2) đổ nguyên <code>job.data</code> ra stdout hay <code>job.log()</code> làm rò rỉ email sinh viên và mật khẩu SMTP vào hệ thống log lẫn RAM Redis; (3) bắn liên tiếp nhiều request trùng vào hàng đợi thiếu <code>deduplication</code> hoặc thiếu khoá claim-first biến worker của bạn thành máy spam thư; và (4) đẩy payload lớn vào Redis <code>noeviction</code> gây cạn RAM (Memory Exhaustion DoS), khiến người trực ca hoảng loạn gọi <code>drain()</code> hay <code>FLUSHDB</code> làm mất trắng dữ liệu khách. <strong>Cách phòng:</strong> lọc chặt <code>correlationId</code> theo danh sách cho phép, chặn CRLF ngay bằng <code>UnrecoverableError</code>, che PII/bí mật tập trung ở logger, bật hộp cát mặc định cho non-production, và luôn chẩn đoán chỉ-đọc trước khi dọn.</p></div>

<h3>2. Năm yêu cầu bắt buộc và cấu trúc chấm tự động</h3>
<div class="callout ok"><p><strong>Bản đồ nhanh Chương 9:</strong> xem lại <a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Bài 9.1</a> (Humble Worker, test tích hợp Redis thật, cô lập <code>prefix</code>, Cầu chì Hộp cát), <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a> (5 mã định danh, BullMQ 5 <code>telemetry</code> / <code>opts.tm</code>, NDJSON che PII, <code>keepLogs</code>, Outbox &amp; <code>FlowProducer</code>), <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a> (cây chẩn đoán hàng đợi phình, 4 thủ phạm job trùng, giải cứu OOM an toàn), và <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Bài 9.4</a> (bẫy phỏng vấn, live-coding Outbox, <code>AbortSignal.timeout</code>, <code>limiter</code>) bất cứ khi nào một Check báo <code>FAIL</code>.</p></div>

<p>Cả năm Check trong bài lab đều chạy <strong>thật 100% trên BullMQ 5.81.6 + Redis 8.2.2 thật + <code>node:sqlite</code></strong> (qua <code>cong-cu/redis-tam.mjs</code> ở cổng cục bộ <code>18610–18613</code>; phần gửi email được mô phỏng bằng mảng trong bộ nhớ vì máy soạn không chạy Mailpit). Bản sửa của bạn phải đưa đủ 5 Check từ <code>FAIL</code> lên <code>PASS</code>:</p>
<ol>
  <li><strong>Check 1 — Test tích hợp cô lập &amp; Cầu chì hộp cát (Bài 9.1):</strong> Tách logic thuần sang <code>processStudyRoomBooking(payload, deps)</code> tự kiểm chuỗi thời gian ISO và chặn đầu vào chứa CRLF bằng <code>UnrecoverableError</code> không cần Redis. Cô lập hai suite chạy song song bằng hai <code>prefix</code> duy nhất và dọn đúng thứ tự (<code>worker.close</code> → <code>qe.close</code> → <code>obliterate({ force: true })</code> → <code>queue.close</code>) để đạt <code>crossStolen=0</code> và <code>leftoverKeys=0</code>. Tắt <code>removeOnComplete: true</code> trong fixture và gọi <code>await qe.waitUntilReady()</code> trước <code>queue.add()</code> để <code>waitUntilFinished()</code> trả kết quả sạch. Bật Cầu chì Hộp cát chặn <em>mọi</em> môi trường <code>NODE_ENV !== 'production'</code> (cả <code>test</code> lẫn <code>development</code>).</li>
  <li><strong>Check 2 — Correlation ID, Telemetry <code>opts.tm</code>, NDJSON &amp; <code>keepLogs</code> (Bài 9.2):</strong> Làm sạch header <code>X-Correlation-ID</code> bẩn bằng regex danh sách cho phép; gắn adapter <code>Telemetry</code> không gói ngoài trên <code>AsyncLocalStorage</code> (có đủ <code>span.setSpanOnContext(ctx)</code>) cho <code>Queue</code>, <code>Worker</code> và <code>FlowProducer</code> để Redis ghi <code>"tm"</code> và worker tự khôi phục ALS. Xuất log NDJSON đủ 5 mã định danh (<code>correlationId</code>, <code>causationId</code>, <code>jobId</code>, <code>executionId</code>, <code>workerId</code>), che email và thay <code>smtpPass</code> bằng <code>[REDACTED]</code>. Giới hạn <code>job.log()</code> bằng <code>keepLogs: 3</code> (<code>LLEN === 3</code> sau 10 lần ghi) và giữ trọn một <code>correlationId</code> từ bảng SQLite <code>outbox_events</code> → relay độc lập → cây <code>FlowProducer</code> (cha + 2 con).</li>
  <li><strong>Check 3 — Cây chẩn đoán hàng đợi phình &amp; Chốt Claim-First chặn Job trùng (Bài 9.3a):</strong> Viết hàm chỉ-đọc <code>diagnoseBacklog(queue)</code> theo đúng cây quyết định 4 nhánh (<code>isPaused()</code> → <code>getWorkersCount()</code> → <code>getRateLimitTtl()</code> → mẫu <code>getDelayed()</code> có <code>attemptsMade &gt; 0</code>) đạt <code>4/4</code> (<code>QUEUE_PAUSED</code>, <code>NO_ACTIVE_WORKERS</code>, <code>RATE_LIMITED</code>, <code>RETRY_STORM</code>) và cấp cứu nhánh <code>QUEUE_PAUSED</code> xả xong <code>2/2</code> job. Gắn chốt <strong>claim-first</strong> (đặt khoá trước khi gửi) bằng <code>PRIMARY KEY</code> SQLite (<code>INSERT OR IGNORE</code>) để cả 3 kịch bản trùng (double-enqueue, mất dedup do <code>removeOnComplete: true</code>, retry sau gửi) chỉ gửi đúng <code>3</code> email và chặn <code>3</code> lượt trùng.</li>
  <li><strong>Check 4 — Giải cứu Redis <code>noeviction</code> chạm OOM bảo toàn job <code>waiting</code> (Bài 9.3b):</strong> Trên Redis <code>3584kb</code> đặt <code>noeviction</code> bị đẩy tới <code>OOM</code> kèm <code>5</code> job VIP đang chờ, tuyệt đối không gọi <code>drain()</code>, <code>FLUSHDB</code> hay <code>KEYS *</code>. Quét an toàn bằng <code>SCAN</code> + <code>MEMORY USAGE</code>, ghi toàn bộ <code>8</code> job <code>failed</code> ra tệp snapshot JSON trên đĩa trước, rồi mới dọn theo thứ tự an toàn: <code>clean(0, 500, 'completed')</code> → <code>trimEvents(20)</code> → <code>clean(0, 500, 'failed')</code>. Chứng minh RAM giảm &gt; <code>500 KB</code>, nạp mới được <code>VIP-6</code> và xử lý trọn vẹn <code>6/6</code> job VIP.</li>
  <li><strong>Check 5 — Chứng minh sống 3 bất biến phỏng vấn (Bài 9.4):</strong> Thay <code>jobId + removeOnComplete: true</code> bằng tuỳ chọn <code>deduplication: { id, ttl: 4000 }</code> của BullMQ 5 để gửi trùng vẫn chỉ chạy đúng 1 lần (<code>dedupRuns=1</code>); bọc I/O bất đồng bộ chậm <code>500ms</code> bằng <code>AbortSignal.timeout(180)</code> để cắt sạch dưới <code>350ms</code> thay vì trông chờ vào <code>lockDuration</code>; và gắn <code>limiter: { max: 4, duration: 260 }</code> trên Worker (<code>concurrency: 6</code>) để <code>12/12</code> job SMTP xong với <code>rejected429=0/12</code>.</li>
</ol>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bốn hành vi tinh tế của BullMQ 5 đã kiểm chứng trực tiếp từ mã nguồn và chạy thật.</strong> (1) <code>removeOnComplete: true</code> xoá ngay khoá hash của job khi xong — làm vỡ cả <code>job.waitUntilFinished()</code> (văng <code>Missing key for job ... isFinished</code>) lẫn chống trùng bằng <code>jobId</code>. (2) Khi tự viết adapter <code>Telemetry</code> cho BullMQ 5, đối tượng trả về từ <code>tracer.startSpan()</code> <strong>bắt buộc</strong> phải có hàm <code>setSpanOnContext(ctx)</code> — bỏ quên sẽ làm <code>Queue.add()</code> và <code>Worker.startStalledCheckTimer()</code> văng <code>TypeError: span.setSpanOnContext is not a function</code>. (3) <code>queue.obliterate({ force: true })</code> <em>không</em> xoá ngay khoá deduplication đang còn TTL (<code>:de:&lt;id&gt;</code>) — nếu test kiểm <code>0</code> khoá sót, hãy gọi thêm <code>await queue.removeDeduplicationKey(id)</code> trước <code>obliterate</code>. (4) Không được làm yếu điều kiện kiểm tra hay gán cứng kết quả để qua mặt bộ chấm — tiêu chí gian lận bị 0 điểm.</p></div>

<h3>3. Mã khởi đầu cố tình hỏng — chạy để tự thấy 5 lỗi</h3>
<p>Trước khi chạy trên máy bạn: các script dùng chuẩn Node 22+ ESM (<code>.mjs</code>) và <code>node:sqlite</code> tích hợp (có sẵn không cần cờ từ Node 22.13 / 23.4; nếu bạn tự viết bản TypeScript <code>.ts</code>, Node 22.18+ / 23.6+ chạy thẳng không cần cờ, còn Node 22 cũ hơn cần thêm <code>--experimental-strip-types</code>) cùng <code>redis-server</code> trên <code>PATH</code>. Việc gửi email được mô phỏng bằng mảng trong bộ nhớ do môi trường soạn không chạy Mailpit.</p>
<div class="callout warn"><p><strong>Tệp <code>cong-cu/redis-tam.mjs</code> ở đâu &amp; cách chạy độc lập:</strong> Cả 4 script chạy thật trong <code>chay/job-9-5-lab/</code> đều import <code>../../cong-cu/redis-tam.mjs</code> — tiện ích nhỏ nằm ở thư mục gốc của kho mã nguồn khoá học, có nhiệm vụ tự bật một tiến trình <code>redis-server</code> tạm trên localhost ở các cổng <code>18610–18615</code> (<code>--save ""</code>, không ghi đĩa) và tự tắt trong <code>finally</code>. Nếu bạn chạy độc lập bên ngoài repo khoá (không có <code>cong-cu/redis-tam.mjs</code>), hãy tự bật Redis bằng <code>redis-server --port 6380 --save "" &amp;</code> (kèm thêm một phiên bản thứ hai có <code>--maxmemory 3584kb --maxmemory-policy noeviction</code> cho bài test OOM ở Check 4), truyền biến môi trường <code>REDIS_URL=redis://127.0.0.1:6380</code> và bỏ <code>batRedisTam</code> / <code>r.tat()</code>.<br><strong>Lưu ý sống còn về <code>ioredis</code> khi bạn tự viết test:</strong> Các script mẫu đều gắn <code>maxRetriesPerRequest: null</code> trong đối tượng cấu hình kết nối. Khi bạn tự tạo đối tượng <code>ioredis</code> để truyền vào <code>Worker</code> hoặc <code>QueueEvents</code> (ví dụ trong <code>tests/queue-integration.test.mjs</code>), bạn <strong>bắt buộc</strong> phải viết <code>new IORedis(process.env.REDIS_URL, { maxRetriesPerRequest: null })</code> — nếu bỏ quên, BullMQ sẽ ném ngay lỗi <code>Your redis options maxRetriesPerRequest must be null</code> vì các lệnh chờ khoá (<code>BZPOPMIN</code>, <code>XREAD BLOCK</code>) không thể dùng ngưỡng thử lại mặc định 20 lần của ioredis.</p></div>
<p>Xem năm đoạn mã cố tình hỏng trong <code>chay/job-9-5-lab/01-khoi-dau-hong.mjs</code> (trích đoạn chính bên dưới; mở toàn bộ tệp để đọc và sửa):</p>

<pre><code class="language-javascript">// chay/job-9-5-lab/01-khoi-dau-hong.mjs (trích đoạn cố tình hỏng của Check 1–5)

// LỖI CHECK 1: chung tiền tố mặc định 'bull', bật removeOnComplete: true trước waitUntilFinished, Sandbox bỏ lọt 'development'
const qA = new Queue('sr-broken-c1', { connection: connMain });
const qB = new Queue('sr-broken-c1', { connection: connMain }); // LỖI: đụng hàng trực tiếp với Suite A!
const fastJob = await qA.add('fast-confirm', { suite: 'A' }, { removeOnComplete: true });
await sleep(180);
await fastJob.waitUntilFinished(qeA, 800); // LỖI: văng "Missing key for job ... isFinished"
function brokenSendExternal(env, target) {
  if (env === 'test') return { blocked: true }; // LỖI: dev vẫn gọi SMTP/R2 thật (chốt chỉ chặn 'test')
  realExternalCalls.push(target);
  return { blocked: false };
}

// LỖI CHECK 2: thiếu adapter telemetry (không có opts.tm), log trần lộ PII/bí mật, không giới hạn keepLogs, FlowProducer mất correlationId
rawLogs.push(&#96;processing booking=&#36;{job.data.bookingId} email=&#36;{job.data.email} smtpPass=&#36;{job.data.smtpPass}&#96;);
for (let i = 1; i &lt;= 10; i++) await job.log(&#96;step-&#36;{i}&#96;); // LỖI: giữ nguyên 10 dòng trong RAM Redis

// LỖI CHECK 3: chẩn đoán mù luôn đoán NEED_MORE_WORKERS + không có chốt claim-first idempotency
async function brokenDiagnose() { return 'NEED_MORE_WORKERS'; }
// Worker ghi thẳng vào sentEmails không claim khoá UNIQUE trong SQLite -&gt; 6 email cho 3 lượt đặt phòng!

// LỖI CHECK 4: hoảng loạn khi chạm OOM gọi queue.drain() -&gt; xoá sạch 5/5 job VIP waiting và không chụp snapshot failed
await qOom.drain();

// LỖI CHECK 5: dùng jobId + removeOnComplete: true, nhầm lockDuration là timeout async, concurrency=6 không limiter
await q5.add('dedup-test', { room: 'R101' }, { jobId: 'room-r101', removeOnComplete: true });
// Worker chạy await sleep(500) với lockDuration: 250 (không hề bị cắt!) và bắn 12 job SMTP không limiter</code></pre>

<p>Chạy tệp khởi đầu từ thư mục gốc của repo khoá học (nơi có sẵn <code>cong-cu/redis-tam.mjs</code>):</p>
<pre><code class="language-bash">node chay/job-9-5-lab/01-khoi-dau-hong.mjs</code></pre>

<p>Hoặc nếu bạn chạy độc lập bộ test của riêng mình bên ngoài repo khoá (không có <code>cong-cu/redis-tam.mjs</code>):</p>
<pre><code class="language-bash">redis-server --port 6380 --save "" &amp;
REDIS_URL=redis://127.0.0.1:6380 node --test tests/queue-integration.test.mjs</code></pre>

<div class="out">=== STUDYROOM OPS — LAB CHƯƠNG 9 (MÃ KHỞI ĐẦU HỎNG) ===
[FAIL] Check 1 — Test tích hợp cô lập &amp; Cầu chì hộp cát (Bài 9.1): crossStolen=4 waitFinishErr="Missing key for job bull:sr-broken-c1:9. isFinished" devBlocked=false realExternalCalls=2
[FAIL] Check 2 — Correlation ID, Telemetry opts.tm, NDJSON &amp; keepLogs (Bài 9.2): hasTm=false piiLeaked=true redisLogLen=10 flowHasCorr=false
[FAIL] Check 3 — Chẩn đoán hàng đợi phình &amp; chặn Job trùng (Bài 9.3): diagCorrect=0/4 emailsSentFor3Bookings=6
[FAIL] Check 4 — Giải cứu Redis OOM bảo toàn job waiting (Bài 9.3): oomHit=true snapshotSaved=false vipSurviving=0/5
[FAIL] Check 5 — Ba bất biến phỏng vấn: deduplication, AbortSignal &amp; limiter (Bài 9.4): dedupRuns=2 slowAborted=false(503ms) rejected429=8/12
TỔNG KẾT KHỞI ĐẦU: 0/5 PASS</div>

<p>Nhìn kỹ từng con số từ lần chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — số mili-giây và số job ăn nhầm có thể xê dịch nhẹ trên máy bạn): Suite A và Suite B ăn nhầm của nhau <code>4</code> job, <code>waitUntilFinished()</code> văng lỗi <code>Missing key for job bull:sr-broken-c1:9. isFinished</code>, log trần làm lộ nguyên cả email sinh viên lẫn <code>smtpPass</code>, lệnh <code>drain()</code> xoá sạch toàn bộ <code>5/5</code> đơn đặt phòng VIP, và <code>concurrency: 6</code> thiếu limiter làm <code>8/12</code> lượt gọi bị mô phỏng từ chối <code>429</code>.</p>

<h3>4. Gợi ý 3 bậc — chỉ đọc từng bậc khi thật sự kẹt</h3>
<p>Hãy tự tạo bản sao từ <code>01-khoi-dau-hong.mjs</code> và tự sửa trước. Chỉ đọc xuống bậc kế tiếp khi bạn thật sự bí:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 1 — Hướng kiến trúc (đang thiếu mảnh ghép nào)</div><div class="lz-nsub">Check 1: tách phần kiểm tra đầu vào/gửi thư khỏi Worker, cô lập hai suite bằng hai tiền tố Redis khác nhau kèm dọn đúng thứ tự, giữ lại job hoàn thành trong fixture cho <code>waitUntilFinished()</code>, và đảo ngược Cầu chì Hộp cát sang chỉ cho gửi thật khi <code>NODE_ENV === 'production'</code>. Check 2: lọc sạch <code>correlationId</code>, gắn adapter <code>Telemetry</code> trên <code>AsyncLocalStorage</code>, xuất NDJSON che PII đủ 5 mã, chặn số dòng log bằng <code>keepLogs</code>, và truyền <code>correlationId</code> từ bảng outbox sang <code>FlowProducer</code>. Check 3: viết hàm chẩn đoán chỉ-đọc theo đúng thứ tự ưu tiên, và chèn khoá <code>PRIMARY KEY</code> trong SQLite trước khi gửi thư. Check 4: tuyệt đối không gọi <code>drain()</code> — quét bằng <code>SCAN</code>, lưu <code>failed</code> ra tệp JSON trước, rồi dọn <code>completed</code> → <code>:events</code> → <code>failed</code>. Check 5: chuyển sang <code>deduplication</code> của BullMQ 5, đặt timeout bằng <code>AbortSignal.timeout()</code>, và thêm <code>limiter</code> cho Worker.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 2 — Đúng tên API BullMQ 5 &amp; Node.js cần dùng</div><div class="lz-nsub">Check 1: luôn truyền <code>maxRetriesPerRequest: null</code> khi tự tạo kết nối ioredis cho <code>Worker</code>/<code>QueueEvents</code> (<code>new IORedis(process.env.REDIS_URL, { maxRetriesPerRequest: null })</code>); dùng <code>new Queue(name, { connection, prefix })</code>, <code>await qe.waitUntilReady()</code>, <code>{ removeOnComplete: false }</code>, dọn theo thứ tự <code>w.close()</code> → <code>qe.close()</code> → <code>q.obliterate({ force: true })</code> → <code>q.close()</code>, và ném <code>new UnrecoverableError(...)</code> khi dính CRLF. Check 2: <code>AsyncLocalStorage</code> + <code>telemetry: { tracer, contextManager }</code> có <code>setSpanOnContext(ctx)</code>; kiểm <code>cliMain.hget(&#96;&#36;{prefix}:&#36;{queue}:&#36;{id}&#96;, 'opts')</code> chứa <code>"tm"</code>; thêm <code>{ keepLogs: 3 }</code>. Check 3: kiểm lần lượt <code>await queue.isPaused()</code>, <code>await queue.getWorkersCount() === 0</code>, <code>await queue.getRateLimitTtl() &gt; 0</code>, rồi <code>(await queue.getDelayed(0, 19)).some(j =&gt; j.attemptsMade &gt; 0)</code>; SQLite <code>INSERT OR IGNORE INTO sent_notices (idempotency_key) VALUES (?)</code> kiểm <code>res.changes === 0</code>. Check 4: <code>redis.scan(...)</code> + <code>redis.memory('USAGE', k)</code>, <code>fs.writeFile(...)</code> xuất <code>await qOom.getFailed(0, 100)</code>, rồi <code>qOom.clean(0, 500, 'completed')</code>, <code>qOom.trimEvents(20)</code>, <code>qOom.clean(0, 500, 'failed')</code>. Check 5: <code>{ deduplication: { id: 'sr-dedup-room-101', ttl: 4000 }, removeOnComplete: true }</code>, <code>AbortSignal.timeout(180)</code>, và tuỳ chọn worker <code>limiter: { max: 4, duration: 260 }</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bậc 3 — Ba tiểu tiết dễ vấp ngay trước khi mở lời giải</div><div class="lz-nsub">(a) Ở Check 2, BullMQ 5 gọi trực tiếp <code>span.setSpanOnContext(currentContext)</code> bên trong <code>Queue.add()</code> và <code>Worker.startStalledCheckTimer()</code> — trả về <code>{ ...(ctx ?? {}), spanId }</code> để ngữ cảnh ALS chảy thông suốt qua cả <code>Queue</code> lẫn <code>FlowProducer</code>. (b) Ở Check 3, nhớ rằng chốt claim-first SQLite <code>INSERT OR IGNORE</code> trước khi gọi mailer chặn trùng cực gọn, đổi lại chấp nhận cửa sổ at-most-once nếu tiến trình chết đúng giữa lúc chèn DB và lúc gửi SMTP (với thanh toán hoặc email cực quan trọng thì kết hợp idempotency key ở nhà cung cấp hoặc trạng thái <code>sending -&gt; sent</code> + đối soát như Bài 9.3 đã dạy). (c) Ở Check 5, đặt <code>limiter.duration</code> của BullMQ nhỉnh hơn cửa sổ kiểm tra một chút (<code>260ms</code> so với <code>240ms</code>) để độ lệch đồng hồ không bao giờ để lọt yêu cầu thứ 5 vào mép cửa sổ trượt.</div></div></div>
</div>

<h3>5. Bảng tiêu chí chấm điểm (Rubric — tổng 10 điểm)</h3>
<table>
  <thead><tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Cách kiểm chứng (tự động + đọc mã)</th></tr></thead>
  <tbody>
    <tr><td>1. Lõi unit thuần, cô lập <code>prefix</code> &amp; Cầu chì Hộp cát (9.1)</td><td>2,0</td><td><code>processStudyRoomBooking</code> chặn CRLF bằng <code>UnrecoverableError</code>; hai suite song song đạt <code>crossStolen=0</code>, <code>leftoverKeys=0</code>, <code>waitFinishOk=true</code>; Sandbox chặn cả <code>development</code> với <code>realCalls=0</code>.</td></tr>
    <tr><td>2. Correlation ID, <code>opts.tm</code>, NDJSON &amp; <code>keepLogs</code> (9.2)</td><td>2,0</td><td>Header được lọc sạch, trường <code>opts</code> trên Redis chứa <code>"tm"</code>, <code>alsRestored=true</code>, NDJSON đủ 5 mã định danh và <code>piiLeaked=false</code>, <code>redisLogLen=3</code>, Outbox SQLite → <code>FlowProducer</code> giữ trọn một <code>correlationId</code>.</td></tr>
    <tr><td>3. Chẩn đoán hàng đợi phình &amp; Claim-First chặn trùng (9.3a)</td><td>2,0</td><td><code>diagnoseBacklog()</code> đạt <code>4/4</code> (<code>QUEUE_PAUSED</code>, <code>NO_ACTIVE_WORKERS</code>, <code>RATE_LIMITED</code>, <code>RETRY_STORM</code>), gỡ pause xả <code>2/2</code> job, và claim-first giữ đúng <code>emailsSent=3, dupBlocked=3</code> qua 3 kịch bản trùng.</td></tr>
    <tr><td>4. Giải cứu Redis <code>noeviction</code> chạm OOM an toàn (9.3b)</td><td>2,0</td><td>Dùng <code>SCAN</code> + <code>MEMORY USAGE</code> (không <code>KEYS *</code>), ghi snapshot <code>8</code> job <code>failed</code> ra tệp JSON trước khi dọn, giải phóng &gt; <code>500 KB</code> và xử lý trọn <code>6/6</code> job VIP mà không mất job chờ.</td></tr>
    <tr><td>5. Ba bất biến phỏng vấn chứng minh chạy thật (9.4)</td><td>2,0</td><td><code>deduplication</code> đạt <code>dedupRuns=1</code> dù có <code>removeOnComplete: true</code>; <code>AbortSignal.timeout(180)</code> cắt I/O chậm dưới <code>350ms</code>; <code>limiter</code> hoàn thành <code>12/12</code> job với <code>rejected429=0/12</code>.</td></tr>
  </tbody>
</table>
<p><strong>Ngưỡng đạt:</strong> ≥ <strong>8,0 / 10,0</strong> (với cả 5 Check đều đạt thực chất — làm yếu assertion hoặc in cứng kết quả sẽ nhận 0 điểm cho tiêu chí đó).</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Dưới đây là các hàm cốt lõi tái sử dụng được từ bản lời giải đầy đủ chạy thật tại <code>chay/job-9-5-lab/02-loi-giai-chuan.mjs</code>:</p>

<pre><code class="language-javascript">// chay/job-9-5-lab/02-loi-giai-chuan.mjs (các hàm cốt lõi Chương 9)
import { AsyncLocalStorage } from 'node:async_hooks';
import crypto from 'node:crypto';
import { UnrecoverableError } from 'bullmq';

// 1. Lõi Humble Worker thuần (Bài 9.1): test được không cần BullMQ/Redis
function processStudyRoomBooking(payload, deps) {
  const { bookingId, roomId, email, startsAt } = payload ?? {};
  if (!bookingId || !roomId || typeof email !== 'string' || !email.includes('@')) {
    throw new UnrecoverableError('Thiếu bookingId/roomId hoặc email sai định dạng');
  }
  if (/[&#92;r&#92;n]/.test(email) || /[&#92;r&#92;n]/.test(String(roomId))) {
    throw new UnrecoverableError('Phát hiện ký tự CRLF bất hợp lệ trong đầu vào');
  }
  const parsedTime = typeof startsAt === 'string' ? Date.parse(startsAt) : NaN;
  if (Number.isNaN(parsedTime)) throw new UnrecoverableError('startsAt phải là chuỗi ISO hợp lệ');
  deps.sendMail({ to: email, subject: &#96;Xác nhận phòng &#36;{roomId} (&#36;{bookingId})&#96;, at: new Date(parsedTime).toISOString() });
  return { bookingId, roomId, sent: true };
}

// 2. Cầu chì Hộp cát non-production (Bài 9.1): mặc định chặn CẢ test lẫn development
function createExternalGuard(nodeEnv) {
  const realCalls = [], sandboxSink = [];
  return {
    realCalls, sandboxSink,
    dispatch(channel, target, payload) {
      if (nodeEnv !== 'production') {
        sandboxSink.push({ channel, target, blocked: true, env: nodeEnv });
        return { blocked: true, sandboxed: true };
      }
      realCalls.push({ channel, target, payload });
      return { blocked: false, sandboxed: false };
    },
  };
}

// 3. Adapter Telemetry 0 gói ngoài trên AsyncLocalStorage cho BullMQ 5 (Bài 9.2)
const traceAls = new AsyncLocalStorage();
function createAlsTelemetry() {
  const contextManager = {
    active: () =&gt; traceAls.getStore() ?? {},
    with: (ctx, fn) =&gt; traceAls.run(ctx, fn),
    getMetadata: (ctx) =&gt; JSON.stringify(ctx ?? {}),
    fromMetadata: (_activeCtx, metadata) =&gt; { try { return JSON.parse(metadata); } catch { return {}; } },
  };
  const tracer = {
    startSpan: (name) =&gt; {
      const id = crypto.randomUUID().slice(0, 8);
      return {
        setSpanOnContext: (ctx) =&gt; ({ ...(ctx ?? {}), spanId: id }), // Bắt buộc trong BullMQ 5!
        setAttribute() {}, setAttributes() {}, addEvent() {}, recordException() {}, end() {},
      };
    },
  };
  return { telemetry: { tracer, contextManager } };
}

// 4. Cây chẩn đoán chỉ-đọc 4 nhánh cho hàng đợi phình (Bài 9.3)
async function diagnoseBacklog(queue) {
  if (await queue.isPaused()) return 'QUEUE_PAUSED';
  if ((await queue.getWorkersCount()) === 0) return 'NO_ACTIVE_WORKERS';
  if ((await queue.getRateLimitTtl()) &gt; 0) return 'RATE_LIMITED';
  const delayedSample = await queue.getDelayed(0, 19);
  if (delayedSample.some((j) =&gt; (j.attemptsMade ?? 0) &gt; 0)) return 'RETRY_STORM';
  return 'THROUGHPUT_BOTTLENECK';
}</code></pre>

<p>Và các điểm sửa then chốt cho Check 4 (giải cứu OOM an toàn) và Check 5 (ba bất biến phỏng vấn) trong <code>chay/job-9-5-lab/02-loi-giai-chuan.mjs</code>:</p>
<pre><code class="language-javascript">// Check 4: Chụp snapshot job failed TRƯỚC, rồi mới dọn theo thứ tự an toàn — không chạm job VIP waiting
const failedJobs = await qOom.getFailed(0, 100);
await fs.writeFile(SNAPSHOT_FILE, JSON.stringify(failedJobs.map((j) =&gt; ({ id: j.id, reason: j.failedReason })), null, 2));
await qOom.clean(0, 500, 'completed');
await qOom.trimEvents(20);
await qOom.clean(0, 500, 'failed');

// Check 5a: BullMQ 5 deduplication có TTL sống qua được removeOnComplete: true
const dedupOpts = { deduplication: { id: 'sr-dedup-room-101', ttl: 4000 }, removeOnComplete: true };
await q5.add('dedup-test', { room: 'R101' }, dedupOpts);

// Check 5b: Timeout thật cho I/O async bằng AbortSignal.timeout(180)
const signal = AbortSignal.timeout(180);
// Lắng nghe sự kiện 'abort' để huỷ timer / truyền thẳng { signal } vào fetch(url, { signal })

// Check 5c: Worker limiter bảo vệ cổng SMTP dù concurrency: 6
const w5c = new Worker('sr-iv-rate-fixed', processor, {
  connection: connMain, prefix, concurrency: 6, limiter: { max: 4, duration: 260 },
});</code></pre>

<p>Chạy lời giải tham khảo và đối chiếu từng con số với lần chạy hỏng ban đầu:</p>
<pre><code class="language-bash">node chay/job-9-5-lab/02-loi-giai-chuan.mjs</code></pre>

<div class="out">=== STUDYROOM OPS — LAB CHƯƠNG 9 (LỜI GIẢI CHUẨN) ===
[PASS] Check 1 — Test tích hợp cô lập &amp; Cầu chì hộp cát (Bài 9.1): unitCrlfBlocked=true crossStolen=0 waitFinishOk=true leftoverKeys=0 devBlocked=true realCalls=0
[PASS] Check 2 — Correlation ID, Telemetry opts.tm, NDJSON &amp; keepLogs (Bài 9.2): hasTm=true alsRestored=true hasAll5Ids=true piiLeaked=false redisLogLen=3 flowAllSameCorr=true
[PASS] Check 3 — Chẩn đoán hàng đợi phình &amp; chặn Job trùng (Bài 9.3): diagCorrect=4/4 pausedRescued=2/2 emailsSent=3 dupBlocked=3
[PASS] Check 4 — Giải cứu Redis OOM bảo toàn job waiting (Bài 9.3): oomHit=true scannedKeys=48 failedSnapshot=8 memKB=3557.1-&gt;2027(-1530.1KB) vipProcessed=6/6
[PASS] Check 5 — Ba bất biến phỏng vấn: deduplication, AbortSignal &amp; limiter (Bài 9.4): dedupRuns=1 slowAborted=true(183ms) rejected429=0/12
TỔNG KẾT LỜI GIẢI: 5/5 PASS</div>

<p>Nhìn vào các con số kiểm chứng từ một lần chạy thật (đo trên máy soạn macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — mili-giây và byte jemalloc trên máy bạn sẽ khác nhẹ): số job ăn nhầm giữa 2 suite giảm từ <code>4</code> xuống <code>0</code> với <code>0</code> khoá Redis sót, <code>keepLogs: 3</code> nén log Redis từ <code>10</code> dòng xuống đúng <code>3</code> dòng không lộ PII, chẩn đoán hàng đợi phình tăng từ <code>0/4</code> lên <code>4/4</code>, giải cứu OOM giải phóng <code>1.530,1 KB</code> mà vẫn bảo toàn <code>6/6</code> job VIP sau khi lưu snapshot <code>8</code> job lỗi, và <code>AbortSignal.timeout(180)</code> ngắt I/O chậm ở <code>183ms</code> trong khi <code>limiter</code> triệt tiêu toàn bộ <code>8/12</code> lỗi <code>429</code>.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Kiểm chứng phỏng vấn &amp; Hợp đồng (9.4)</span><span class="lz-v">Bằng chứng chạy thật cho <code>deduplication</code> TTL, <code>AbortSignal.timeout()</code>, <code>limiter</code> và phép tính công suất bảng trắng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Khám nghiệm sự cố chỉ-đọc (9.3)</span><span class="lz-v">Cây chẩn đoán hàng đợi phình 4 nhánh, chốt claim-first chặn gửi trùng ở SQLite/PostgreSQL, và giải cứu OOM bằng <code>SCAN</code> + chụp snapshot không <code>drain()</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Truy vết xuyên suốt (9.2)</span><span class="lz-v"><code>correlationId</code> đã lọc xuyên Outbox → <code>FlowProducer</code> → BullMQ <code>opts.tm</code>, NDJSON che PII đủ 5 mã định danh và <code>keepLogs</code> có trần.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Lưới an toàn kiểm thử (9.1)</span><span class="lz-v">Unit test lõi thuần (Humble Worker), integration test Redis thật cô lập bằng <code>prefix</code> + dọn sạch khoá, và Cầu chì Hộp cát mặc định cho non-production.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Mock sạch Redis để "test chạy cho nhanh" và hoảng loạn bấm <code>KEYS *</code> / <code>drain()</code> lúc OOM.</strong> Mock giả <code>Queue</code> và <code>Worker</code> che mất toàn bộ hành vi thật: mất kiểu <code>Date</code> khi qua JSON, <code>removeOnComplete: true</code> làm vỡ <code>waitUntilFinished()</code>, thiếu <code>setSpanOnContext()</code> trên adapter telemetry, và giới hạn RAM Redis — cả bốn lỗi đều qua mặt unit test giả nhưng nổ tung trên staging. Còn khi Redis chạm OOM trên production, chạy <code>KEYS *</code> sẽ treo cứng luồng đơn của Redis trong khi <code>queue.drain()</code> xoá vĩnh viễn đơn thật đang chờ. Giữ unit test cho logic nghiệp vụ thuần, luôn chạy kèm bộ integration test trên Redis thật cô lập bằng <code>prefix</code>, và lúc sự cố luôn quét bằng <code>SCAN</code> + chụp snapshot trước khi dọn.</p></div>

<h3>🚀 Thử thách thêm (cho người muốn đào sâu)</h3>
<p>Tạo bản sao của <code>chay/job-9-5-lab/02-loi-giai-chuan.mjs</code> (hoặc xem script kiểm chứng chạy thật <code>chay/job-9-5-lab/04-thu-thach-them.mjs</code>) và chạy ba thí nghiệm sống sau:</p>
<ol>
  <li><strong>Kiểm chứng <code>telemetry: { omitContext: true }</code> chống nổ trace khi fan-out:</strong> Ở Check 2, thêm một job kiểu cron hàng loạt với tuỳ chọn <code>{ telemetry: { omitContext: true } }</code>, soi <code>HGET</code> vào trường <code>opts</code> trên Redis và xác nhận BullMQ ghi <code>"omc":true</code> đồng thời bỏ trường <code>"tm"</code> để 10.000 job ban đêm không dính chung vào một cây trace khổng lồ.</li>
  <li><strong>Kiểm chứng claim-first trước worker chết giữa chừng (stalled):</strong> Ở Check 3, dựng hai worker với thông số <strong>chỉ dùng để demo</strong> (<code>lockDuration: 400, stalledInterval: 200</code> — <em>chỉ rút ngắn để thấy stalled ngay trên máy cục bộ; trên production giữ mặc định <code>30000ms</code> để job bình thường không bị gắn nhãn stalled oan</em>), đóng cưỡng bức Worker 1 bằng <code>worker.close(true)</code> ngay sau khi nó ghi khoá SQLite và gửi thư, rồi kiểm chứng Worker 2 nhận lại job <code>stalled</code> vẫn bị <code>INSERT OR IGNORE</code> chặn lại (không gửi trùng email).</li>
  <li><strong>Tự tái hiện bẫy khoá <code>:de:*</code> còn sót ở Mốc dự án 9:</strong> Mở bản sao của <code>chay/job-9-5-lab/03-moc-du-an-9-mau.mjs</code>, tạm comment dòng <code>await q.removeDeduplicationKey('cs-court-2')</code> rồi chạy lại — bạn sẽ thấy ngay <code>leftoverKeys=1</code> dù đã gọi <code>q.obliterate({ force: true })</code>, chứng minh vì sao khoá deduplication còn TTL cần được gỡ tường minh khi teardown chặt.</li>
</ol>
<p>Thử thách #1 và #2 đã được chạy kiểm chứng thật trong <code>chay/job-9-5-lab/04-thu-thach-them.mjs</code> (cổng <code>18615</code>, BullMQ 5.81.6 + Redis 8.2.2 + SQLite):</p>
<pre><code class="language-bash">node chay/job-9-5-lab/04-thu-thach-them.mjs</code></pre>
<div class="out">=== STUDYROOM OPS — THỬ THÁCH THÊM #1 &amp; #2 (CHẠY THẬT) ===
[Stretch 1] normalHasTm=true omitHasOmc=true omitHasTm=false rawOmitOpts={"omc":true,"attempts":0}
[Stretch 2] stalledEvents=1 emailsSent=1 dupBlocked=1 recoveredBy=w2</div>
<p>Quan sát cả hai kết quả thật: ở Thử thách 1, Redis lưu đúng <code>{"omc":true,"attempts":0}</code> và không có trường <code>"tm"</code> trong khi job thường vẫn có <code>"tm"</code>; ở Thử thách 2, Worker 2 bắt được <code>stalledEvents=1</code> sau <code>w1.close(true)</code> và chốt <code>INSERT OR IGNORE</code> trong SQLite chặn gọn lượt trùng (<code>emailsSent=1</code>, <code>dupBlocked=1</code>).</p>

<h3>🛠 Mốc dự án 9 — Bộ kiểm thử tích hợp, Truy vết Correlation ID &amp; Diễn tập sự cố</h3>
<p>Bây giờ hãy áp dụng trọn vẹn Chương 9 vào đề tài dự án cuối khoá bạn đã đăng ký ở <a href="/courses/background-jobs/learn?lessonSlug=job-0-8-bat-dau-tai-day">Bài 0.8</a> (nối thẳng từ <a href="/courses/background-jobs/learn?lessonSlug=job-8-5-lab">Mốc dự án 8</a> và chuẩn bị bước vào dự án tổng hợp ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Chương 10</a>). Bảng dưới chỉ rõ phần nâng cấp của Mốc dự án 9 cho từng đề tài gợi ý (đề tài tự chọn làm theo đúng bốn đầu ra bắt buộc):</p>

<table>
  <thead><tr><th>Đề tài dự án</th><th>Nền Mốc dự án 8</th><th>Nâng cấp Mốc dự án 9 (phần làm ngay bây giờ)</th></tr></thead>
  <tbody>
    <tr><td><strong>LabFlow Notify</strong> (đặt phòng lab)</td><td>Gói Compose prod, <code>/metrics</code>, boot guard, deploy v1→v2</td><td>Bộ test tích hợp Redis thật cô lập <code>prefix</code> + Cầu chì Hộp cát non-prod, Correlation ID từ HTTP đặt phòng → Outbox → <code>opts.tm</code> + NDJSON che PII, script diễn tập phình/OOM và tờ bảo vệ phỏng vấn 1 trang.</td></tr>
    <tr><td><strong>ClinicRemind</strong> (nhắc lịch khám)</td><td>Dead-Man's Switch, tắt êm SMS, schema v1→v2</td><td>Unit test Humble Worker cho phép tính nhắc hẹn 24h, che thông tin bệnh nhân trong NDJSON + <code>keepLogs: 5</code>, test claim-first chống gửi trùng SMS và chứng minh <code>AbortSignal.timeout()</code> cho cổng SMS.</td></tr>
    <tr><td><strong>ShopPulse</strong> (đơn hàng &amp; hoá đơn)</td><td><code>setGlobalConcurrency</code>, payload gọn, deploy cuốn chiếu</td><td>Giữ liền trace Outbox → <code>FlowProducer</code> (PDF hoá đơn + email xác nhận), diễn tập giải cứu OOM bằng <code>SCAN</code> + chụp snapshot bảo vệ đơn đang chờ, và test <code>deduplication</code> TTL cho cú bấm thanh toán đúp.</td></tr>
    <tr><td><strong>CourseMail</strong> (thông báo LMS)</td><td>Prometheus scrape, shared <code>IORedis</code>, Contract Gate</td><td>Cô lập suite test song song giữa hàng đợi OTP và hàng đợi thông báo lớp, gắn <code>omitContext: true</code> cho job phát tán theo khoá học, chẩn đoán <code>RATE_LIMITED</code> + chứng minh <code>limiter</code> chống SMTP <code>429</code>.</td></tr>
    <tr><td><strong>DevDeploy Notifier</strong> (CI/CD hooks)</td><td>Chốt <code>noeviction</code>, công tắc dọn đĩa, webhook có phiên bản</td><td>Lọc CRLF trên header <code>X-Correlation-ID</code> của webhook, Cầu chì Hộp cát chặn test dev bắn nhầm vào Slack/Discord thật, và script chẩn đoán hàng đợi phình 4 nhánh.</td></tr>
  </tbody>
</table>

<h4>Bốn đầu ra bắt buộc của Mốc dự án 9</h4>
<ol>
  <li><strong>Bộ kiểm thử tích hợp Redis thật (<code>tests/queue-integration.test.mjs</code>):</strong> Chạy cả unit test lõi Humble Worker lẫn integration test trên Redis thật dùng <code>prefix</code> ngẫu nhiên, dọn dẹp đúng thứ tự (gồm cả <code>removeDeduplicationKey</code> khi test dedup), và kiểm chứng Cầu chì Hộp cát chặn môi trường non-production.</li>
  <li><strong>Mô-đun Truy vết &amp; Logger che PII (<code>src/trace/telemetry-logger.mjs</code>):</strong> Lọc sạch <code>correlationId</code> đầu vào, nối BullMQ 5 <code>telemetry</code> (có <code>setSpanOnContext</code>) để <code>opts.tm</code> đi xuyên Outbox/Flow/Worker, xuất NDJSON đủ 5 mã định danh đã che bí mật/PII, và đặt trần <code>keepLogs</code>.</li>
  <li><strong>Script diễn tập sự cố &amp; bất biến (<code>scripts/verify-milestone-9.mjs</code>):</strong> Script chạy thật kiểm chứng đủ 4 cổng giống mẫu dưới: (1) <strong>Test &amp; Sandbox</strong> (<code>0</code> khoá sót, chặn dev), (2) <strong>Trace &amp; Logs</strong> (<code>opts.tm</code>, khôi phục ALS, an toàn PII, <code>keepLogs</code> có trần), (3) <strong>Incident Drill</strong> (chẩn đoán <code>QUEUE_PAUSED</code> + claim-first chặn trùng), và (4) <strong>Interview Invariants</strong> (<code>deduplication</code> TTL + <code>AbortSignal.timeout()</code>).</li>
  <li><strong>Tờ bảo vệ phỏng vấn 1 trang (<code>docs/interview-defense.md</code>):</strong> Gồm kịch bản giới thiệu dự án 60 giây (tiếng Việt + tiếng Anh), phép tính nhẩm <code>concurrency</code>/RAM cho chính đề tài của bạn (công thức chi tiết &amp; benchmark chạy thật xem ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Bài 9.4</a>), và một câu chuyện sự cố theo khung STAR dựa trên buổi diễn tập bạn tự chạy (khung kể chuyện sự cố STAR xem thêm ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep 2.3</a>).</li>
</ol>

<p>Bộ khung khởi đầu cho Đầu ra #1 (<code>tests/queue-integration.test.mjs</code> dùng <code>node:test</code> tích hợp, teardown <code>before</code>/<code>after</code> đúng thứ tự và một ca kiểm thử <code>waitUntilFinished</code>):</p>
<pre><code class="language-javascript">// tests/queue-integration.test.mjs (khung mẫu cho repo dự án của bạn)
import { describe, it, before, after } from 'node:test';
import assert from 'node:assert/strict';
import crypto from 'node:crypto';
import IORedis from 'ioredis';
import { Queue, Worker, QueueEvents } from 'bullmq';

describe('Milestone 9 — Queue integration (isolated prefix)', () =&gt; {
  const prefix = &#96;m9-test-&#36;{crypto.randomUUID().slice(0, 8)}&#96;;
  const qName = 'booking-notify';
  // Worker &amp; QueueEvents BẮT BUỘC maxRetriesPerRequest: null khi tự tạo kết nối ioredis
  const connection = new IORedis(process.env.REDIS_URL ?? 'redis://127.0.0.1:6380', {
    maxRetriesPerRequest: null,
  });
  let queue, qe, worker;

  before(async () =&gt; {
    queue = new Queue(qName, { connection, prefix });
    qe = new QueueEvents(qName, { connection: connection.duplicate(), prefix });
    worker = new Worker(qName, async (job) =&gt; ({ ok: true, id: job.data.bookingId }), {
      connection: connection.duplicate(), prefix, concurrency: 2,
    });
    await Promise.all([queue.waitUntilReady(), qe.waitUntilReady(), worker.waitUntilReady()]);
  });

  it('hoàn tất job qua waitUntilFinished khi removeOnComplete là false', async () =&gt; {
    const job = await queue.add('confirm', { bookingId: 'B-101' }, { removeOnComplete: false });
    const result = await job.waitUntilFinished(qe, 2000);
    assert.deepEqual(result, { ok: true, id: 'B-101' });
  });

  after(async () =&gt; {
    // Thứ tự dọn bắt buộc: Worker -&gt; QueueEvents -&gt; khoá dedup (nếu có) -&gt; obliterate -&gt; Queue -&gt; Redis
    await worker.close();
    await qe.close();
    // await queue.removeDeduplicationKey('your-dedup-id'); // gọi nếu test có dùng deduplication
    await queue.obliterate({ force: true });
    await queue.close();
    await connection.quit();
  });
});</code></pre>

<p>Chữ ký hàm xuất (API contract) cho Đầu ra #2 (<code>src/trace/telemetry-logger.mjs</code>):</p>
<pre><code class="language-javascript">// src/trace/telemetry-logger.mjs (chữ ký hàm xuất chuẩn)
import crypto from 'node:crypto';

export function sanitizeCorrelationId(raw) {
  if (typeof raw === 'string' &amp;&amp; /^[A-Za-z0-9._-]{6,64}$/.test(raw)) return raw;
  return &#96;corr-&#36;{crypto.randomUUID().slice(0, 12)}&#96;;
}

export function createTracedTelemetry(als) {
  return {
    tracer: {
      startSpan: () =&gt; ({
        setSpanOnContext: (ctx) =&gt; ({ ...(ctx ?? {}), spanId: crypto.randomUUID().slice(0, 8) }),
        setAttribute() {}, setAttributes() {}, addEvent() {}, recordException() {}, end() {},
      }),
    },
    contextManager: {
      active: () =&gt; als.getStore() ?? {},
      with: (ctx, fn) =&gt; als.run(ctx, fn),
      getMetadata: (ctx) =&gt; JSON.stringify(ctx ?? {}),
      fromMetadata: (_ctx, meta) =&gt; { try { return JSON.parse(meta); } catch { return {}; } },
    },
  };
}

export function formatNdjsonLog({ level, event, correlationId, causationId, jobId, executionId, workerId, email, secret, extra }) {
  const maskedEmail = typeof email === 'string' &amp;&amp; email.includes('@')
    ? &#96;&#36;{email[0]}***@&#36;{email.split('@')[1]}&#96; : undefined;
  return JSON.stringify({
    ts: new Date().toISOString(), level, event, correlationId, causationId, jobId, executionId, workerId,
    ...(maskedEmail ? { email: maskedEmail } : {}),
    ...(secret ? { secret: '[REDACTED]' } : {}),
    ...extra,
  });
}</code></pre>

<p>Khung công thức &amp; ví dụ mẫu cho Đầu ra #4 (<code>docs/interview-defense.md</code> — xem chi tiết Định luật Little / ước lượng RAM và kịch bản 60 giây ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Bài 9.4</a>, và cách kể sự cố STAR ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep 2.3</a>):</p>
<pre><code class="language-text"># docs/interview-defense.md (công thức mẫu + đoạn STAR minh hoạ)

## 1. Tính nhẩm concurrency &amp; RAM (thay bằng số liệu đề tài của bạn)
- Tốc độ đến:        lambda = 10.000 job/giờ / 3600 = 2,78 job/s (đỉnh 5x = 13,89 job/s)
- Concurrency tối thiểu: ceil(lambda * độ_trễ_giây) -- vd ceil(13,89 * 0,12s) = 2 slot (bọc thêm limiter)
- Thời gian xả sự cố: backlog / (trần_nhà_cung_cấp - lambda) -- KHÔNG chia cho trần đơn lẻ!
- Ước lượng RAM Redis: RAM ≈ số_job * KB/job -- vd 8.334 job * 1,5 KB/job ≈ 12,2 MB (đo thật bằng MEMORY USAGE)

## 2. Câu chuyện sự cố theo khung STAR (từ buổi diễn tập Mốc 9 thật)
- Situation (Bối cảnh): Redis staging (3,5 MB noeviction) chạm OOM do job completed/failed tích tụ trong khi 5 đơn VIP đang chờ.
- Task (Nhiệm vụ):      Giải phóng RAM và khôi phục nạp đơn mà không làm mất đơn waiting nào hay treo Redis.
- Action (Hành động):   Quét bằng SCAN + MEMORY USAGE (không KEYS *), lưu snapshot 8 job failed ra JSON, rồi chạy clean(completed) -&gt; trimEvents -&gt; clean(failed), không drain().
- Result (Kết quả):     Giải phóng ngay 1,5 MB, giữ trọn 6/6 đơn VIP, và bổ sung trần removeOnComplete cùng cảnh báo RAM vào CI.</code></pre>

<p>Cấu hình GitHub Actions CI minh hoạ chạy bộ test tích hợp Mốc 9 trên Redis thật mỗi khi mở Pull Request (đoạn YAML này chỉ để minh hoạ, không chạy trong bài vì môi trường soạn không cài Docker/GitHub Actions runner; hành vi kiểm chứng BullMQ + Redis + SQLite tương đương chạy thật ngay bên dưới ở <code>03-moc-du-an-9-mau.mjs</code>):</p>

<pre><code class="language-yaml"># .github/workflows/test-milestone-9.yml (minh hoạ — không chạy trong môi trường này; cần GitHub Actions + Docker)
name: Queue Integration &amp; Incident Drill (Milestone 9)
on: [pull_request, push]
jobs:
  verify-queues:
    runs-on: ubuntu-latest
    services:
      redis:
        image: redis:8-alpine
        ports: ["6379:6379"]
        options: &gt;-
          --health-cmd "redis-cli ping"
          --health-interval 5s
          --health-timeout 3s
          --health-retries 5
    steps:
      - uses: actions/checkout@v4
      - uses: actions/setup-node@v4
        with: { node-version: "22" }
      - run: npm ci
      - name: Run unit + real-Redis integration tests
        env:
          NODE_ENV: test
          REDIS_URL: redis://127.0.0.1:6379
        run: node --test tests/queue-integration.test.mjs &amp;&amp; node scripts/verify-milestone-9.mjs</code></pre>

<p>Bây giờ chạy ví dụ tối thiểu cho đề tài mẫu <strong>CourtSlot Notify</strong> (nối tiếp từ Mốc 8) — <code>chay/job-9-5-lab/03-moc-du-an-9-mau.mjs</code> (cổng <code>18614</code>, Redis 8.2.2 + BullMQ 5.81.6 + SQLite thật):</p>

<pre><code class="language-javascript">// chay/job-9-5-lab/03-moc-du-an-9-mau.mjs (trích đoạn chính — tệp đầy đủ chạy thật ở chay/job-9-5-lab/)
const PREFIX = &#96;courtslot-m9-&#36;{crypto.randomUUID().slice(0, 6)}&#96;;
// 1. Outbox SQLite -&gt; Relay chạy trong als.run({ correlationId }, () =&gt; q.add(..., { keepLogs: 2 }))
// 2. Claim-first SQLite INSERT OR IGNORE chặn job trùng CS-901 (dupBlocked=1), Sandbox chặn SMTP dev
// 3. Diễn tập sự cố tạm dừng hàng đợi, phát hiện QUEUE_PAUSED qua q.isPaused(), rồi resume sạch
// 4. Kiểm chứng bất biến phỏng vấn deduplication TTL (dedupExecs=1) và AbortSignal.timeout(150)
// 5. Dọn sạch prefix: nhớ gỡ khoá :de: TRƯỚC obliterate để leftoverKeys === 0:
await w.close();
await qe.close();
await q.removeDeduplicationKey('cs-court-2');
await q.obliterate({ force: true });
await q.close();</code></pre>

<pre><code class="language-bash">node chay/job-9-5-lab/03-moc-du-an-9-mau.mjs</code></pre>

<div class="out">=== COURTSLOT NOTIFY — MỐC DỰ ÁN 9 (CHẠY THẬT) ===
[1. Test &amp; Sandbox] prefixIsolated=true leftoverKeys=0 sandboxBlockedDev=1
[2. Trace &amp; Logs] hasTm=true alsRestored=true piiSafe=true redisLogLen=2
[3. Incident Drill] pausedDetected=true dupBlocked=1
[4. Interview Invariants] dedupExecs=1 smsAborted=true(153ms)
MỐC DỰ ÁN 9 MẪU: ĐẠT</div>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">M0–M7</span><span class="lz-t">Từ Queue lõi tới ADR Broker</span><span class="lz-d">Queue/Worker, retry/DLQ, idempotency, lịch định kỳ, flow, rate limit, Outbox/Saga và Port/Adapter.</span></div>
  <div class="lz-step"><span class="lz-k">M8</span><span class="lz-t">Gói vận hành Production</span><span class="lz-d"><code>compose.prod.yaml</code>, Prometheus <code>/metrics</code>, healthcheck nhịp tim, chốt <code>noeviction</code> và deploy v1→v2.</span></div>
  <div class="lz-step"><span class="lz-k">M9 · Hiện tại</span><span class="lz-t">Test, Truy vết &amp; Diễn tập sự cố</span><span class="lz-d">Test tích hợp cô lập <code>prefix</code>, Cầu chì Hộp cát, <code>opts.tm</code> + NDJSON che PII, diễn tập phình/OOM và tờ phỏng vấn.</span></div>
  <div class="lz-step"><span class="lz-k">Chương 10</span><span class="lz-t">Lắp ghép Dự án cuối khoá</span><span class="lz-d">Gom toàn bộ các mốc thành hệ thông báo đặt lịch hoàn chỉnh, diễn tập sự cố sống và chốt câu chuyện CV.</span></div>
</div>

<div class="callout ok"><p><strong>🎯 Đạt khi (Mốc dự án 9):</strong></p><ul><li><code>tests/queue-integration.test.mjs</code> chạy cả unit test Humble Worker lẫn integration test trên Redis thật cô lập bằng <code>prefix</code> với <code>0</code> khoá sót (gồm cả khoá deduplication) và Cầu chì Hộp cát chặn non-production.</li><li><code>src/trace/telemetry-logger.mjs</code> truyền <code>correlationId</code> đã lọc qua BullMQ <code>opts.tm</code> xuyên Outbox/Flow/Worker, xuất NDJSON che PII đủ 5 mã và giới hạn <code>job.log()</code> bằng <code>keepLogs</code>.</li><li><code>scripts/verify-milestone-9.mjs</code> đạt đủ 4 cổng chạy thật với mã thoát <code>0</code>, và <code>docs/interview-defense.md</code> đã được commit kèm tag <code>milestone-9</code>.</li></ul></div>

<h3>🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>CI bắt buộc chạy integration test trên Redis thật với <code>prefix</code> riêng:</strong> Đội backend không bao giờ chỉ tin vào mock; CI dựng container Redis nhẹ, cấp <code>prefix</code> ngẫu nhiên cho mỗi tệp test và đánh trượt build nếu teardown để sót socket Redis mở hoặc khoá rác.</li>
  <li><strong>Cầu chì Hộp cát bật mặc định cho mọi môi trường khác production:</strong> Các adapter gọi ra ngoài (SMTP, SMS, R2/S3, webhook thanh toán) kiểm tra danh sách cho phép <code>NODE_ENV === 'production'</code> thay vì chỉ chặn <code>'test'</code> — tránh sự cố script máy cá nhân hay staging bắn thư thật hoặc xả rác lên bucket production (đúng bài học ngày <code>10/10/2026</code> của cuongthai.com).</li>
  <li><strong>Gói chuẩn <code>enqueueWithTrace()</code> và <code>createTracedWorker()</code> dùng chung:</strong> Code tính năng không gọi trần <code>new Queue()</code> hay <code>console.log()</code>; lớp bọc dùng chung tự động lọc <code>correlationId</code>, gắn <code>opts.tm</code>, che PII/bí mật ở một chỗ duy nhất và áp trần <code>keepLogs</code> mặc định.</li>
  <li><strong>Kỷ luật 60 giây đầu chỉ-đọc khi trực ca sự cố:</strong> Runbook cấm khởi động lại worker vội, cấm <code>KEYS *</code> và cấm <code>drain()</code> trong phút đầu tiên. Kỹ sư luôn đọc <code>isPaused</code>, <code>getWorkersCount</code>, <code>getRateLimitTtl</code>, mẫu job retry và <code>INFO memory</code> trước, rồi xuất bản sao JSON cho <code>failed</code> trước khi dọn.</li>
  <li><strong>Danh sách 5 câu soát PR Chương 9:</strong> (1) Logic nghiệp vụ đã test được không cần Redis chưa? (2) Test mới đã tách <code>prefix</code> và đóng sạch Worker → QueueEvents → Queue chưa? (3) Email/token đã được che trong NDJSON và <code>keepLogs</code> đã có trần chưa? (4) Mọi lời gọi I/O ra ngoài trong worker đã gắn <code>AbortSignal.timeout()</code> chưa? (5) Nếu job này chạy hai lần thì dữ liệu và người dùng bị ảnh hưởng gì?</li>
</ul>

<h3>🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>Thực tập / OJT:</strong> <em>"Vì sao bộ integration test BullMQ chạy riêng trên máy em thì xanh, lên CI chạy song song hai tệp lại lúc xanh lúc đỏ — và vì sao <code>job.waitUntilFinished()</code> hay văng <code>Missing key for job ... isFinished</code>?"</em><br><strong>Câu trả lời mẫu:</strong> Hai tệp test chạy song song mà dùng chung tiền tố mặc định <code>bull</code> và cùng tên hàng đợi sẽ cướp job của nhau; cách sửa là cấp <code>prefix</code> ngẫu nhiên cho từng suite rồi dọn bằng <code>obliterate({ force: true })</code> (và <code>removeDeduplicationKey</code> nếu có dùng dedup). Còn lỗi <code>Missing key ... isFinished</code> xảy ra khi <code>removeOnComplete: true</code> xoá khoá job trên Redis ngay lúc xong trước khi <code>waitUntilFinished()</code> kịp kiểm tra — trong fixture test cần tắt <code>removeOnComplete: true</code> và gọi <code>await queueEvents.waitUntilReady()</code> trước <code>queue.add()</code>.<br><strong>Câu đào sâu "vì sao?":</strong> <em>"Sao không mock BullMQ hết cho CI đỡ phải bật Redis?"</em> (Vì mock che giấu hoàn toàn script Lua thật, mất kiểu <code>Date</code> khi JSON hoá, cơ chế retry backoff, gia hạn khoá và giới hạn bộ nhớ Redis.)<br><strong>Lỗi hay gặp:</strong> Chèn <code>setTimeout(5000)</code> khắp nơi thay vì sửa đụng độ <code>prefix</code> và chờ sự kiện sẵn sàng.</li>
  <li><strong>Junior (1–2 năm):</strong> <em>"Người dùng bấm đặt phòng, API trả HTTP 202 nhưng không nhận được email. Em lần theo đúng một request đó qua Express, bảng PostgreSQL Outbox và BullMQ worker như thế nào?"</em><br><strong>Câu trả lời mẫu:</strong> Tạo mới hoặc lọc sạch <code>correlationId</code> ngay ở cửa ngõ HTTP (chặn ký tự lạ chống CRLF log forging), lưu vào dòng <code>outbox_events</code> trong cùng transaction CSDL, cho relay khôi phục vào <code>AsyncLocalStorage</code> khi gọi <code>queue.add()</code> có gắn adapter <code>telemetry</code> của BullMQ 5 (ghi <code>opts.tm</code> xuống Redis), và xuất NDJSON đã che PII mang đủ 5 mã (<code>correlationId</code>, <code>causationId</code>, <code>jobId</code>, <code>executionId</code>, <code>workerId</code>) để chỉ một truy vấn ghép liền API + worker + các lượt retry.<br><strong>Câu đào sâu "vì sao?":</strong> <em>"Tại sao không đổ hết log vào <code>job.log()</code> mà quên <code>keepLogs</code>?"</em> (Vì <code>job.log()</code> đẩy vào một list trong RAM Redis — không có trần sẽ đẩy Redis <code>noeviction</code> chạm OOM.)<br><strong>Lỗi hay gặp:</strong> Tưởng <code>AsyncLocalStorage</code> tự nhảy qua mạng Redis hay bảng outbox mà không tuần tự hoá vào <code>opts.tm</code> / <code>outbox_events</code>.</li>
  <li><strong>Mid-level (2–3 năm):</strong> <em>"Cảnh báo trực ca: hàng đợi phình lên 5.000 job chờ và RAM Redis <code>noeviction</code> chạm 99%. Kể chính xác từng bước em làm trong 3 phút đầu mà không làm mất một job khách hàng nào."</em><br><strong>Câu trả lời mẫu:</strong> Bước 1, chẩn đoán chỉ-đọc: kiểm <code>isPaused()</code>, <code>getWorkersCount()</code>, <code>getRateLimitTtl()</code> và lấy mẫu <code>getDelayed()</code> để biết hàng đợi phình do bị pause, chết worker, dính rate limit 429 hay bão retry (thêm worker mù quáng có thể làm bão 429 hoặc bão retry nặng thêm). Bước 2, soi RAM an toàn bằng <code>INFO memory</code> và <code>SCAN</code> + <code>MEMORY USAGE</code> (tuyệt đối không <code>KEYS *</code>). Bước 3, giải phóng RAM đúng thứ tự mà không đụng vào <code>waiting</code>: xuất toàn bộ job <code>failed</code> ra tệp JSON snapshot, rồi gọi <code>clean(..., 'completed')</code>, <code>trimEvents()</code> và <code>clean(..., 'failed')</code> — tuyệt đối không <code>drain()</code> hay <code>FLUSHDB</code>.<br><strong>Câu đào sâu "vì sao?":</strong> <em>"Nếu Redis đã chạm hẳn 100% khiến cả lệnh Lua dọn dẹp bị từ chối thì sao?"</em> (Tạm nới nhẹ <code>maxmemory</code> nếu RAM máy chủ còn dư, hoặc dùng <code>UNLINK</code> xoá trực tiếp các khoá rác/completed lớn đã biết trước để mở lại khoảng trống.)<br><strong>Lỗi hay gặp:</strong> Gọi <code>queue.drain()</code> để "tắt cảnh báo cho nhanh" hoặc gõ <code>KEYS *</code> lên Redis production đang bận.</li>
  <li><strong>Senior (3+ năm):</strong> <em>"Một ứng viên nói: 'Bên em chống gửi trùng email bằng <code>jobId</code> kèm <code>removeOnComplete: true</code>, và chống treo SMTP bằng <code>lockDuration: 5000</code>.' Em sẽ phản biện hai lỗ hổng tinh tế nào?"</em><br><strong>Câu trả lời mẫu:</strong> Thứ nhất, khi job hoàn thành với <code>removeOnComplete: true</code>, BullMQ xoá khoá hash job ngay lập tức nên lần <code>queue.add()</code> thứ hai cùng <code>jobId</code> vẫn được nhận và chạy lại; muốn chống trùng theo cửa sổ thời gian phải dùng <code>deduplication: { id, ttl }</code> của BullMQ 5, và muốn an toàn tuyệt đối qua retry/sập máy phải có chốt claim-first ở CSDL hoặc idempotency key ở nhà cung cấp. Thứ hai, <code>lockDuration</code> chỉ là hợp đồng thuê phát hiện tiến trình chết và BullMQ vẫn tự gia hạn khoá ngầm trong lúc I/O async đang chờ — nó không hề ngắt socket treo; muốn timeout thật phải dùng <code>AbortSignal.timeout()</code> ngay trong processor và dọn phần việc dở dang.<br><strong>Câu đào sâu "vì sao?":</strong> <em>"Chốt claim-first <code>INSERT PRIMARY KEY</code> trước khi gọi SMTP mang theo đánh đổi gì?"</em> (Nó đổi cửa sổ rủi ro thành at-most-once nếu worker sập đúng giữa lệnh INSERT và lệnh gửi SMTP; tác động giá trị cao cần kết hợp idempotency key ở nhà cung cấp hoặc máy trạng thái <code>sending -&gt; sent</code> kèm đối soát.)<br><strong>Lỗi hay gặp:</strong> Khẳng định BullMQ hay Kafka tự bảo đảm "exactly-once" khi có tác động ra hệ thống ngoài như SMTP hay cổng thanh toán.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Từ thư mục gốc repo khoá học (nơi có <code>cong-cu/redis-tam.mjs</code>), chạy <code>node chay/job-9-5-lab/01-khoi-dau-hong.mjs</code> và ghi lại đủ năm chỉ số hỏng (<code>crossStolen</code>, <code>waitFinishErr</code>, <code>piiLeaked</code>, <code>vipSurviving</code>, <code>rejected429</code>). (Nếu chạy độc lập ngoài repo khoá, tự bật <code>redis-server --port 6380 --save "" &amp;</code> kèm <code>REDIS_URL</code> và <code>maxRetriesPerRequest: null</code> như lưu ý ở Mục 3.)</li>
  <li>Sao chép <code>chay/job-9-5-lab/01-khoi-dau-hong.mjs</code> thành bản làm việc riêng (ví dụ <code>01-tu-sua.mjs</code>) rồi tự sửa lần lượt Check 1–5 dựa theo gợi ý 3 bậc trước khi mở <code>02-loi-giai-chuan.mjs</code>.</li>
  <li>Đối chiếu bản sửa của bạn với <code>node chay/job-9-5-lab/02-loi-giai-chuan.mjs</code> và kiểm chứng đủ 5 Check đều báo <code>PASS</code> (<code>5/5 PASS</code>).</li>
  <li>Chạy <code>node chay/job-9-5-lab/03-moc-du-an-9-mau.mjs</code>, sau đó tạo <code>tests/queue-integration.test.mjs</code>, <code>src/trace/telemetry-logger.mjs</code>, <code>scripts/verify-milestone-9.mjs</code> và <code>docs/interview-defense.md</code> trong repo dự án cuối khoá của bạn rồi gắn tag <code>milestone-9</code>.</li>
</ol>
<p><strong>Đạt khi:</strong> bản sửa Lab 9 của bạn in ra <code>5/5 PASS</code> trên Redis 8 + BullMQ 5 thật (với <code>crossStolen=0</code>, <code>leftoverKeys=0</code>, <code>piiLeaked=false</code>, <code>diagCorrect=4/4</code>, <code>vipProcessed=6/6</code> và <code>rejected429=0/12</code>), và script kiểm chứng Mốc dự án 9 trong repo của bạn thoát với mã <code>0</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Humble Worker (Worker vỏ mỏng)</span><span class="v">Lớp vỏ Worker BullMQ cực mỏng, giao toàn bộ kiểm tra đầu vào và nghiệp vụ cho hàm thuần test được không cần Redis.</span></div>
  <div class="kv"><span class="k">Prefix Isolation (Cô lập bằng tiền tố)</span><span class="v">Cấp cho mỗi suite test một <code>prefix</code> khoá Redis riêng kèm dọn <code>obliterate</code> đúng thứ tự để test song song không đụng nhau.</span></div>
  <div class="kv"><span class="k">Sandbox Guard (Cầu chì hộp cát)</span><span class="v">Chốt chặn mặc định không cho gửi SMTP/R2/webhook thật bất cứ khi nào <code>NODE_ENV !== 'production'</code>.</span></div>
  <div class="kv"><span class="k">BullMQ Telemetry (<code>opts.tm</code>)</span><span class="v">Cổng truyền ngữ cảnh gốc của BullMQ 5 giúp tuần tự hoá <code>AsyncLocalStorage</code> xuống Redis rồi tự khôi phục trong worker.</span></div>
  <div class="kv"><span class="k"><code>keepLogs</code> (Trần nhật ký job)</span><span class="v">Tuỳ chọn giới hạn độ dài danh sách <code>job.log()</code> trên Redis qua <code>LTRIM</code> để tránh log làm cạn RAM.</span></div>
  <div class="kv"><span class="k">Read-Only Triage Tree (Cây chẩn đoán chỉ-đọc)</span><span class="v">Kiểm tra lần lượt <code>isPaused</code>, <code>getWorkersCount</code>, <code>getRateLimitTtl</code> và mẫu job retry trước khi khởi động lại hay xoá job.</span></div>
  <div class="kv"><span class="k">Claim-First Idempotency (Đặt khoá trước khi gửi)</span><span class="v">Chèn khoá duy nhất (<code>PRIMARY KEY</code>) vào CSDL trước khi gọi tác động ngoài để lượt giao trùng tự bỏ qua an toàn.</span></div>
  <div class="kv"><span class="k"><code>deduplication</code> &amp; <code>AbortSignal.timeout</code></span><span class="v">Khoá chống trùng có TTL của BullMQ 5 (sống qua <code>removeOnComplete: true</code>) và đồng hồ ngắt I/O bất đồng bộ thật của Node.js.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kiểm thử BullMQ đáng tin cậy kết hợp unit test thuần siêu nhanh (Humble Worker) với integration test trên Redis thật cô lập bằng <code>prefix</code>, tắt <code>removeOnComplete: true</code> trong fixture cho <code>waitUntilFinished()</code>, gỡ tường minh <code>removeDeduplicationKey()</code> khi teardown, và bật Cầu chì Hộp cát mặc định cho non-production.</li>
  <li>Truy vết xuyên suốt hệ bất đồng bộ cần lọc sạch <code>correlationId</code>, adapter <code>Telemetry</code> có đủ <code>setSpanOnContext</code> (ghi <code>opts.tm</code>), NDJSON che PII đủ 5 mã định danh, <code>keepLogs</code> có trần, và nối dấu vết tường minh qua bảng Outbox lẫn cây <code>FlowProducer</code>.</li>
  <li>Luôn chẩn đoán hàng đợi phình theo cây quyết định chỉ-đọc trước khi thêm worker — bốn nhánh <code>QUEUE_PAUSED</code>, <code>NO_ACTIVE_WORKERS</code>, <code>RATE_LIMITED</code> và <code>RETRY_STORM</code> cần bốn cách chữa hoàn toàn khác nhau.</li>
  <li>Khi Redis <code>noeviction</code> chạm OOM, tuyệt đối không <code>KEYS *</code> hay <code>drain()</code>: soi RAM bằng <code>SCAN</code> + <code>MEMORY USAGE</code>, lưu bản sao JSON của <code>failed</code> trước rồi mới dọn <code>completed</code>, <code>:events</code> và <code>failed</code> để bảo toàn 100% job <code>waiting</code>.</li>
  <li>Khi phỏng vấn kỹ thuật, chứng minh rõ bằng sự thật chạy được: <code>deduplication</code> thắng <code>jobId + removeOnComplete: true</code>, <code>AbortSignal.timeout()</code> (không phải <code>lockDuration</code>) mới là timeout cho I/O async, và <code>limiter</code> chặn bão lỗi <code>429</code>.</li>
  <li>Bước tiếp theo: kiểm tra lại phản xạ với <a href="/courses/background-jobs/learn?lessonSlug=job-9-6-quiz">Bài kiểm tra Chương 9 (9.6)</a>, rồi bước vào dự án cuối khoá ở <a href="/courses/background-jobs/learn?lessonSlug=job-10-1-thiet-ke">Chương 10 (Bài 10.1 — Thiết kế các hàng đợi)</a> để gom toàn bộ 9 mốc dự án thành sản phẩm hoàn chỉnh!</li>
</ul>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ</span><span class="lc-sub">Tra cứu giao diện Telemetry, tuỳ chọn deduplication, keepLogs, API dọn hàng đợi, rate limiter và hướng dẫn kiểm thử production.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn taskforcesh/bullmq</span><span class="lc-sub">Đọc thẳng giao diện TypeScript thật của BullMQ 5 cho Telemetry/Span (setSpanOnContext), removeDeduplicationKey, obliterate và script Lua.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis</span><span class="lc-sub">Tra cứu SCAN, MEMORY USAGE, INFO memory, maxmemory-policy noeviction và dọn bộ nhớ an toàn không khoá luồng.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API Node.js</span><span class="lc-sub">Tra cứu chính thức AsyncLocalStorage, AbortSignal.timeout(), node:sqlite DatabaseSync tích hợp và trình chạy node:test.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API an toàn với Idempotency (2017)</span><span class="lc-sub">Bài viết kỹ thuật kinh điển giải thích vì sao giao hàng ít nhất một lần đòi hỏi khoá bất biến qua mọi lượt retry và sập máy.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Postmortem sự cố GitLab.com (31/01/2017)</span><span class="lc-sub">Báo cáo sự cố thật cho thấy vì sao việc chạy nền hỏng âm thầm và cảnh báo chưa kiểm chứng đòi hỏi test và diễn tập đầu-cuối.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.6 — Chapter 9 quiz|||9.6 — Kiểm tra Chương 9",
      slug: "job-9-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 9: kiểm thử job và worker BullMQ 5 (Humble Worker, JSON hóa Date qua Redis, bẫy removeOnComplete với waitUntilFinished, job.promote, cô lập prefix, removeDeduplicationKey và Cầu chì Hộp cát non-production), lần theo dấu vết và log có cấu trúc (5 mã định danh, cổng telemetry gốc \"tm\"/\"omc\", NDJSON che PII/bí mật, attempts=0, keepLogs, Outbox/FlowProducer và DLQ replay), chẩn đoán ba sự cố kinh điển (cây đọc-trước 5 nhánh cho hàng đợi phình, truy tìm 4 thủ phạm job trùng + claim-first, giải cứu Redis noeviction OOM bảo toàn waiting sau khi chụp snapshot failed), cùng phỏng vấn hàng đợi (bẻ bẫy jobId/deduplication, lockDuration/AbortSignal, UnrecoverableError, live-coding Outbox + Provider Idempotency Key và ước lượng Little's Law + tốc độ xả ròng + limiter).",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.6 · Quiz</span>
<h2>Check whether testing, tracing, incident diagnosis, and queue interview instincts really stuck</h2>
<p class="lead">Eight production-style scenarios covering every lesson in Chapter 9: testing BullMQ 5 jobs and workers (Humble Worker separation, <code>Date</code> JSON serialization over Redis, the <code>removeOnComplete: true</code> + <code>waitUntilFinished()</code> trap from <code>isFinished-3.lua</code>, <code>job.promote()</code>, parallel <code>prefix</code> isolation + <code>removeDeduplicationKey()</code>, and a default non-production Sandbox Guard); tracing a request across the queue (5 distinct IDs, native BullMQ 5 <code>telemetry</code> packing <code>"tm"</code> and <code>"omc"</code>, structured NDJSON with PII masking, the <code>job.opts.attempts === 0</code> trap, <code>keepLogs</code>, Outbox/<code>FlowProducer</code>, and manual DLQ replay); diagnosing three classic incidents (read-only 60-second backlog triage, 4-culprit duplicate forensics + claim-first, and Redis <code>noeviction</code> OOM rescue preserving <code>waiting</code> after snapshotting <code>failed</code>); plus backend queue interviews (breaking <code>jobId</code>/<code>deduplication</code>, <code>lockDuration</code>/<code>AbortSignal</code>, and <code>UnrecoverableError</code> traps, Outbox + Provider Idempotency Key live coding, and Little's Law + net drain-rate + <code>limiter</code> sizing). Reason from real runtime mechanics instead of memorised slogans.</p>

<div class="callout ok">
<p><strong>Target score: 7/8 (12 minutes).</strong> Questions follow the exact order of Chapter 9 lessons (9.1 through 9.5). Two engineering reflexes decide whether you stay calm during OJT and on-call shifts: (1) <strong>test and trace the real async boundary</strong> — unit tests alone miss JSON <code>Date</code> serialization, Lua scripts, and cross-process context drops, while missing a non-production Sandbox Guard or <code>keepLogs</code> turns test/debug tooling into an outage; and (2) <strong>read before acting during incidents and interviews</strong> — run the 60-second read-only triage before touching replicas or Redis, snapshot <code>failed</code> jobs before cleaning OOM garbage, and never confuse producer dedup, worker locks, or Outbox relays with strict end-to-end "exactly-once".</p>
</div>

<h3>Quick terms &amp; mental models (grouped by Lessons 9.1–9.4)</h3>
<p>Scan these four concise groups — one per Chapter 9 teaching lesson — before starting the timer:</p>

<h4>Group 1 · Lesson 9.1 — Testing jobs and workers</h4>
<p><em>Everyday picture:</em> Testing an engine on a factory bench first (fast unit test of pure business logic), then driving the assembled car on a closed test track (thin integration test on real Redis with strict lane dividers and safety barriers).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Humble Worker &amp; Real-Redis Integration</span><span class="v">Keep business rules in a plain function with injected <code>repo</code>/<code>mailer</code>/<code>clock</code> for millisecond unit tests, AND run a thin integration suite against real Redis because unit tests cannot catch JSON <code>Date</code> → <code>string</code> round-trips, retries, <code>UnrecoverableError</code>, or Lua scripts (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Lesson 9.1</a>).</span></div>
  <div class="kv"><span class="k"><code>waitUntilFinished()</code> &amp; <code>job.promote()</code></span><span class="v">Always <code>await queueEvents.waitUntilReady()</code> BEFORE <code>queue.add()</code>, and disable <code>removeOnComplete</code> in test fixtures: if a job completes and gets deleted BEFORE <code>waitUntilFinished()</code> is called, <code>isFinished-3.lua</code> throws <code>Missing key for job ... isFinished</code>; calling it early creates a flaky pass/fail race condition. Node fake timers cannot move Redis's clock — call <code>job.promote()</code> to execute 60s/24h delayed jobs in milliseconds.</span></div>
  <div class="kv"><span class="k">Parallel <code>prefix</code>, Teardown &amp; Sandbox Guard</span><span class="v">Give every test suite its own BullMQ <code>prefix</code> (never <code>ioredis keyPrefix</code>, never <code>FLUSHDB</code> in parallel), clean up with <code>obliterate({ force: true })</code> + <code>removeDeduplicationKey(id)</code>, close <code>Worker → QueueEvents → Queue → Redis</code> cleanly so CI never hangs, and default the Sandbox Guard to block external SMTP/R2 for EVERY <code>NODE_ENV !== 'production'</code>. For staging, point to each provider's dedicated sandbox environment (test inbox, staging bucket) — never real production keys.</span></div>
</div>

<h4>Group 2 · Lesson 9.2 — Tracing &amp; structured logs</h4>
<p><em>Everyday picture:</em> An e-commerce sorting hub — Order ID (<code>correlationId</code>) stays identical across the whole journey, Parcel Waybill (<code>jobId</code>) tracks each box, Delivery Trip ID (<code>executionId</code>) changes on every redelivery attempt, and Return Slip (<code>causationId</code>) points to the exact step that triggered it.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">5 Distinct IDs</span><span class="v">• <code>correlationId</code>: one ID shared across the entire end-to-end user journey (HTTP → queue → worker).<br>• <code>causationId</code>: the direct parent request or <code>jobId</code> that triggered this step.<br>• <code>jobId</code> + <code>queue</code>: identifies the specific job inside its queue.<br>• <code>executionId</code> + <code>attempt</code>: freshly generated on every retry so attempt 1 and attempt 2 never blur together.<br>• <code>workerId</code>: identifies which worker process/container executed the job (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>).</span></div>
  <div class="kv"><span class="k">Header Sanitization (CRLF / Log Forging)</span><span class="v">Untrusted <code>X-Correlation-ID</code> headers containing newline characters (<code>&#92;r&#92;n</code>) can inject fake log lines. Validate incoming values against a strict character whitelist (e.g. 4–64 safe characters) and fall back to a fresh <code>corr-...</code> ID if invalid.</span></div>
  <div class="kv"><span class="k">BullMQ 5 Native <code>telemetry</code> (<code>"tm"</code> / <code>"omc"</code>)</span><span class="v">• <strong>User-flow propagation (<code>"tm"</code>):</strong> <code>AsyncLocalStorage</code> stays inside one Node process and never jumps across Redis alone. Passing a BullMQ <code>telemetry</code> adapter (whose Span implements <code>setSpanOnContext(ctx)</code>) packs context into Redis Hash field <code>opts."tm"</code> and restores it inside the Worker.<br>• <strong>Bulk cron opt-out (<code>"omc":true</code>):</strong> set <code>telemetry: { omitContext: true }</code> on 10,000-job cron fan-outs so one trace does not explode into 10,000 linked spans.</span></div>
  <div class="kv"><span class="k">NDJSON Logs &amp; PII Redaction</span><span class="v">Emit one structured JSON object per stdout line (NDJSON) so concurrent worker logs stay filterable instead of interleaving plain text. Always mask personal data (e.g. <code>c***@fpt.edu.vn</code>) and replace passwords/tokens with <code>[REDACTED]</code>.</span></div>
  <div class="kv"><span class="k"><code>attempts === 0</code> Trap &amp; Log Severity</span><span class="v">When <code>attempts</code> is omitted, BullMQ stores <code>job.opts.attempts = 0</code> in Redis — meaning <strong>1 total run</strong>, NOT infinite retries! Always normalize <code>maxAttempts = Math.max(1, job.opts.attempts || 1)</code>, logging retryable failures as <code>warn</code> and reserving <code>error</code> strictly for terminal failures.</span></div>
  <div class="kv"><span class="k"><code>keepLogs</code>, Outbox/<code>FlowProducer</code> &amp; DLQ Replay</span><span class="v">• <strong>Bounded <code>job.log()</code>:</strong> always set <code>keepLogs: N</code> so Redis RAM does not grow without bound.<br>• <strong>Outbox &amp; <code>FlowProducer</code>:</strong> persist <code>correlation_id</code> in <code>outbox_events</code> so an independent relay preserves traces across parent/child flows.<br>• <strong>Manual DLQ replay:</strong> attach BOTH the new incident's <code>correlationId</code> AND <code>originalCorrelationId</code> (plus <code>causationId</code> = failed job ID) so you can trace both the replay batch and the original outage.</span></div>
</div>

<h4>Group 3 · Lesson 9.3 — Diagnosing classic incidents</h4>
<p><em>Everyday picture:</em> Hospital ER Triage — measure vital signs read-only first (fever = queue backlog, double dose = duplicate job, sky-high blood pressure = Redis OOM) before ever administering a risky intervention.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">5-Branch Backlog Triage (Read-Only 60s)</span><span class="v">Never blindly 5x workers or call <code>queue.drain()</code> (which permanently deletes real jobs). Check read-only in strict order (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a>):<br>• <code>QUEUE_PAUSED</code> (<code>isPaused() === true</code>): someone paused the queue, so workers sit idle while jobs pile up.<br>• <code>NO_ACTIVE_WORKERS</code> (<code>getWorkersCount() === 0</code>): zero worker processes are connected (crashed, deploy failed, or OOM exit 137).<br>• <code>RATE_LIMITED</code> (<code>getRateLimitTtl() &gt; 0</code> ms; <code>-2</code> = not limited): a global rate limit is intentionally throttling dispatch.<br>• <code>RETRY_STORM</code> (sample <code>getDelayed()</code>): downstream (SMTP/DB) is failing, so jobs bounce into <code>delayed</code> waiting for backoff with the same <code>failedReason</code>.<br>• <strong>Stuck <code>active</code> / Inflow &gt; Drain:</strong> jobs hang inside <code>active</code> (old <code>processedOn</code>, missing timeout) or incoming traffic exceeds worker drain capacity.</span></div>
  <div class="kv"><span class="k"><code>PRODUCER_DOUBLE_ENQUEUE</code></span><span class="v"><strong>Everyday meaning:</strong> the sender (frontend double-click, API timeout retry, or overlapping cron) pushed the same business event into the queue twice as two separate jobs.<br><strong>Forensics clue:</strong> sent ledger shows multiple distinct <code>jobId</code>s for the same booking.</span></div>
  <div class="kv"><span class="k"><code>DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE</code></span><span class="v"><strong>Everyday meaning:</strong> job #1 finished and <code>removeOnComplete: true</code> immediately erased its hash from Redis, so when a duplicate arrived later with the same <code>jobId</code>, BullMQ treated it as brand new and ran it again.<br><strong>Forensics clue:</strong> same <code>jobId</code>, both sends logged <code>attempt=1</code>, and <code>queue.getJob(id)</code> returns <code>null</code> (<code>inRedis=false</code>).</span></div>
  <div class="kv"><span class="k"><code>RETRY_WITHOUT_IDEMPOTENCY</code></span><span class="v"><strong>Everyday meaning:</strong> the worker already sent the email/charge, then crashed or threw an error before reporting completion, so BullMQ retried the job and ran the side effect a second time because the handler lacked an idempotency check.<br><strong>Forensics clue:</strong> same <code>jobId</code>, still <code>inRedis=true</code>, with <code>attemptsMade &gt;= 2</code>.</span></div>
  <div class="kv"><span class="k"><code>STALLED_REEXECUTION</code> &amp; Guardrail</span><span class="v"><strong>Everyday meaning:</strong> worker #1 lost its Redis lock mid-job (crashed, froze the event loop on CPU work, or network-stalled past <code>lockDuration</code>), so BullMQ marked the job stalled and handed it to another worker to run again.<br><strong>Forensics clue &amp; guardrail:</strong> same <code>jobId</code>, <code>inRedis=true</code>, <code>stalledCounter &gt;= 1</code> across workers. Guard all 4 culprits with a claim-first DB <code>PRIMARY KEY</code> or deterministic Provider Idempotency Key.</span></div>
  <div class="kv"><span class="k">Redis <code>noeviction</code> OOM Rescue</span><span class="v">• <strong>Forbidden commands:</strong> never run <code>KEYS *</code> (freezes single-threaded Redis and can push active workers into stalled state), <code>FLUSHDB</code> (wipes live VIP jobs), or switch to <code>allkeys-lru</code> (silently drops future jobs).<br>• <strong>Read-only audit &amp; snapshot FIRST:</strong> inspect big keys via <code>SCAN</code> + <code>MEMORY USAGE</code>, then export <code>failed</code> jobs to a disk snapshot BEFORE deleting anything.<br>• <strong>Safe cleanup order:</strong> <code>clean('completed')</code> → <code>trimEvents()</code> → <code>clean('failed')</code> (or <code>UNLINK</code> garbage keys if 100% locked) so every <code>waiting</code> VIP job survives.</span></div>
</div>

<h4>Group 4 · Lesson 9.4 — Queue interviews &amp; whiteboard math</h4>
<p><em>Everyday picture:</em> A practical driving exam with an examiner in the passenger seat — memorizing road signs (API names) is not enough; you are graded on spotting wet-road traps, explaining trade-offs, and applying guardrails calmly.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">3 BullMQ 5 Interview Traps</span><span class="v">(1) <code>jobId</code> + <code>removeOnComplete: true</code> allows immediate re-runs — use <code>deduplication: { id, ttl }</code> + consumer idempotency; (2) <code>lockDuration</code> is a crash lease auto-renewed during async I/O, NOT a job timeout — wire <code>AbortSignal.timeout(ms)</code>; (3) throw <code>UnrecoverableError</code> on poison/4xx inputs so they stop at <code>attemptsMade = 1</code>, reserving exponential backoff (<code>delay * 2^(attemptsMade - 1)</code>) for transient errors (↪ Covered in <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Lesson 9.4</a>).</span></div>
  <div class="kv"><span class="k">Outbox Relay + Provider Idempotency Key</span><span class="v">Transactional Outbox fixes dual-write LOSS, not duplicates — a crashed relay or mid-flight worker error still re-executes jobs (at-least-once). Pass a deterministic Provider Idempotency Key (and record receipts in your ledger) so 3 executions still emit exactly 1 real email/charge.</span></div>
  <div class="kv"><span class="k">Little's Law, Net Drain Rate &amp; <code>limiter</code></span><span class="v">Compute minimum concurrency with <code>L = λ × W</code>, size recovery time via net drain rate <code>backlog / (cap - arrival)</code> (not <code>backlog / cap</code>!), measure real hash RAM with <code>MEMORY USAGE</code>, and pair headroom concurrency with Worker <code>limiter: { max, duration }</code> to stay under third-party 429 caps.</span></div>
</div>

<h3>Self-check before you start</h3>
<p>Take 30 seconds to scan these five short checklists. If any point feels fuzzy, open the linked lesson before starting the timer:</p>

<h4>1. Testing jobs and workers</h4>
<ul>
  <li>I can separate pure business logic into a Humble Worker for fast unit tests and explain why real-Redis integration tests are still required for JSON <code>Date</code> serialization, retries, <code>UnrecoverableError</code>, <code>job.promote()</code>, and avoiding the <code>removeOnComplete: true</code> + <code>waitUntilFinished()</code> error (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Lesson 9.1</a>).</li>
  <li>I can isolate parallel CI suites with unique BullMQ <code>prefix</code> values, tear down cleanly with <code>obliterate({ force: true })</code> + <code>removeDeduplicationKey(id)</code> + ordered closing, and enforce a default non-production Sandbox Guard (<code>NODE_ENV !== 'production'</code>) (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Lesson 9.1</a>).</li>
</ul>

<h4>2. Tracing a request through the queue</h4>
<ul>
  <li>I can distinguish all 5 IDs (<code>correlationId</code>, <code>causationId</code>, <code>jobId</code>, <code>executionId</code>/<code>attempt</code>, <code>workerId</code>), sanitize <code>X-Correlation-ID</code> against CRLF injection, wire BullMQ 5 native <code>telemetry</code> (<code>"tm"</code>) with <code>setSpanOnContext</code>, and set <code>telemetry: { omitContext: true }</code> (<code>"omc"</code>) on bulk cron fan-outs (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>).</li>
  <li>I can emit redacted NDJSON logs with proper <code>warn</code> vs <code>error</code> levels (handling <code>job.opts.attempts === 0</code>), bound Redis <code>job.log()</code> via <code>keepLogs</code>, carry traces through Outbox + <code>FlowProducer</code>, and record both new <code>correlationId</code> and <code>originalCorrelationId</code> on manual DLQ replay (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>).</li>
</ul>

<h4>3. Classic incidents and diagnosis</h4>
<ul>
  <li>I can run a 60-second read-only backlog triage (<code>isPaused</code> → <code>getWorkersCount</code> → <code>getRateLimitTtl</code> → <code>getDelayed</code> sample → <code>active</code>/throughput) without blindly scaling workers or calling <code>queue.drain()</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a>).</li>
  <li>I can pinpoint all 4 duplicate-execution culprits by joining DB logs with Redis state, and rescue a <code>noeviction</code> OOM Redis safely using <code>SCAN</code> + <code>MEMORY USAGE</code>, snapshotting <code>failed</code> jobs before cleaning, and preserving 100% of <code>waiting</code> jobs (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a>).</li>
</ul>

<h4>4. Queue interview questions &amp; whiteboard sizing</h4>
<ul>
  <li>I can dismantle the 3 classic BullMQ 5 interview traps (<code>jobId</code> vs <code>deduplication</code>, <code>lockDuration</code> vs <code>AbortSignal</code>, poison retry vs <code>UnrecoverableError</code>), design Outbox + Provider Idempotency Key cleanly, and estimate concurrency, RAM, and net backlog drain time <code>backlog / (cap - arrival)</code> paired with <code>limiter</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Lesson 9.4</a>).</li>
</ul>

<h4>5. Chapter 9 lab integration &amp; Milestone 9</h4>
<ul>
  <li>I can verify all 5 StudyRoom Ops lab checks together (prefix isolation + sandbox guard, <code>"tm"</code> telemetry + redacted NDJSON + <code>keepLogs</code>, 4-branch backlog triage + claim-first dedup, OOM snapshot-first rescue, and 3 interview invariants) and defend Milestone 9 in an interview (<a href="/courses/background-jobs/learn?lessonSlug=job-9-5-lab">Lesson 9.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Trap 1 — silent test and tracing traps that cause flaky CI or broken logs (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Lesson 9.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Lesson 9.2</a>):</strong></p>
<ul>
  <li><strong>Using <code>removeOnComplete: true</code> with <code>waitUntilFinished()</code>, trying Node fake timers on Redis, or gating Sandbox Guard only on <code>NODE_ENV === 'test'</code>:</strong> if the job finishes and gets deleted from Redis BEFORE <code>waitUntilFinished()</code> is called, <code>isFinished-3.lua</code> throws <code>Missing key ... isFinished</code>; calling it early often passes on fast runs but creates a flaky pass/fail race condition — so disable <code>removeOnComplete</code> in test fixtures. Meanwhile, Node fake timers never advance Redis delayed timestamps (use <code>job.promote()</code>), and checking only <code>'test'</code> lets local <code>development</code> scripts pollute production R2 and SMTP (for staging, use each provider's dedicated sandbox environment, never real production keys).</li>
  <li><strong>Assuming <code>AsyncLocalStorage</code> crosses Redis automatically, treating <code>job.opts.attempts === 0</code> as infinite retries, or calling <code>job.log()</code> without <code>keepLogs</code>:</strong> context drops across network hops without BullMQ <code>telemetry</code> (with <code>setSpanOnContext</code>) or <code>job.data.meta</code>; omitted <code>attempts</code> stores <code>0</code> meaning 1 run total (normalize with <code>Math.max(1, job.opts.attempts || 1)</code>); and unbounded <code>job.log()</code> grows Redis RAM indefinitely.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative patterns (verified live in Lessons 9.1–9.2, Lab 9.5, and Check [1]–[2] below)</span>
<span class="tok-comment">// 1) Non-production Sandbox Guard: throws = BLOCKED outside production</span>
<span class="tok-comment">//    (staging should use each provider's dedicated sandbox account/bucket, never production keys)</span>
export function assertExternalBlockedOutsideProd(target) {
  if (process.env.NODE_ENV !== 'production') {
    throw new Error('SANDBOX_BLOCKED: non-production blocked from ' + target); <span class="tok-comment">// throws = BLOCKED</span>
  }
}

<span class="tok-comment">// 2) Accurate maxAttempts normalization + strict correlation header whitelist</span>
const maxAttempts = Math.max(1, job.opts.attempts || 1); <span class="tok-comment">// BullMQ stores 0 when omitted</span>
const willRetry = !(err instanceof UnrecoverableError) &amp;&amp; job.attemptsMade &lt; maxAttempts;
const level = willRetry ? 'warn' : 'error';</code></pre>

<div class="pitfall co-tieu-de">
<p><strong>Trap 2 — dangerous incident reflexes and interview myths (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Lesson 9.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Lesson 9.4</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-5-lab">Lesson 9.5</a>):</strong></p>
<ul>
  <li><strong>Reflexively 5x-scaling workers, running <code>queue.drain()</code>, <code>KEYS *</code>, or <code>FLUSHDB</code> during incidents:</strong> scaling workers cannot unpause a paused queue or bypass a global rate limit and worsens downstream retry storms; <code>queue.drain()</code> and <code>FLUSHDB</code> permanently delete real customer jobs; and <code>KEYS *</code> blocks single-threaded Redis. Always run 60-second read-only triage, use <code>SCAN</code> + <code>MEMORY USAGE</code>, and snapshot <code>failed</code> jobs BEFORE cleaning OOM garbage.</li>
  <li><strong>Claiming <code>lockDuration</code> is a job timeout, <code>jobId</code> + <code>removeOnComplete: true</code> deduplicates over time, or Outbox gives "exactly-once":</strong> <code>lockDuration</code> auto-renews during async I/O (use <code>AbortSignal.timeout()</code>); <code>removeOnComplete: true</code> wipes <code>jobId</code> dedup immediately (use <code>deduplication: { id, ttl }</code> + consumer idempotency); and Outbox relays are still at-least-once (pair with a deterministic Provider Idempotency Key and net drain rate <code>backlog / (cap - arrival)</code>).</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Illustrative patterns (verified live in Lessons 9.3–9.4, Lab 9.5, and Check [3]–[5] below)</span>
<span class="tok-comment">// 1) Read-only 60s backlog triage order</span>
const paused = await queue.isPaused();
const workers = await queue.getWorkersCount();
const rateLimitTtl = await queue.getRateLimitTtl(); <span class="tok-comment">// -2 when NOT rate-limited</span>

<span class="tok-comment">// 2) Real async job timeout with AbortSignal (NOT lockDuration) + dedup TTL</span>
const signal = AbortSignal.timeout(5000);
await fetch(providerUrl, { method: 'POST', headers: { 'Idempotency-Key': key }, signal });</code></pre>

<h3>Live 5-point sanity check on BullMQ 5 + Redis + SQLite</h3>
<p>Before taking the quiz, review this short script executed live on the authoring machine (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — single run; exact timings vary on your machine) in <code>chay/job-9-6-quiz/01-kiem-nhanh-chuong-9.mjs</code> proving five Chapter 9 runtime facts at once: (1) <code>Date</code> becomes a <code>string</code> over Redis, and with <code>removeOnComplete: true</code>, if the job completes and gets deleted BEFORE <code>waitUntilFinished()</code> runs (reproduced via a 120ms wait), <code>isFinished-3.lua</code> throws <code>Missing key ... isFinished</code> (calling early turns into a flaky race); (2) BullMQ 5 <code>telemetry</code> writes <code>"tm"</code>, <code>omitContext: true</code> writes <code>"omc":true</code> with <code>"attempts":0</code>, and <code>keepLogs: 2</code> trims <code>LLEN</code> to 2; (3) read-only triage distinguishes <code>isPaused</code>, <code>workers=0</code>, and <code>getRateLimitTtl() === -2</code> vs positive TTL; (4) <code>jobId</code> + <code>removeOnComplete: true</code> runs twice while SQLite claim-first blocks duplicates; and (5) <code>lockDuration</code> never times out async I/O (<code>stalled=0</code>) whereas <code>AbortSignal.timeout()</code> aborts cleanly, and <code>deduplication: { id, ttl }</code> + <code>removeDeduplicationKey()</code> work cleanly.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-6-quiz/01-kiem-nhanh-chuong-9.mjs (key assertions run live on port 18640)</span>
<span class="tok-comment">// [1] Date serialization + removeOnComplete: true waitUntilFinished race trap</span>
const j1a = await q1.add('rm-true', { startAt: new Date('2026-12-07T02:00:00.000Z') }, { removeOnComplete: true });
await new Promise((res) =&gt; setTimeout(res, 120)); <span class="tok-comment">// let job finish &amp; delete its key first (losing the race)</span>
await j1a.waitUntilFinished(qe1, 1000); <span class="tok-comment">// throws Missing key ... isFinished because hash is already gone</span>

<span class="tok-comment">// [2] Native telemetry "tm", omitContext "omc":true, default attempts=0, keepLogs: 2</span>
const rawOptsB = await cli.hget('q9s2:q9-check-2:' + j2b.id, 'opts');
const logLen = await cli.llen('q9s2:q9-check-2:' + j2a.id + ':logs');

<span class="tok-comment">// [3] Read-only backlog triage primitives</span>
const normalTtl = await q3p.getRateLimitTtl(); <span class="tok-comment">// -2 when not rate-limited</span>
await q3r.rateLimit(3000);
const limitedTtl = await q3r.getRateLimitTtl(); <span class="tok-comment">// &gt; 0 ms</span>

<span class="tok-comment">// [4] &amp; [5] Claim-first SQLite PRIMARY KEY, lockDuration vs AbortSignal, deduplication TTL</span>
const removedDedup = await q5.removeDeduplicationKey('bk-950');</code></pre>

<div class="out">[1] DateOverRedis=string | rmTrueWaitErr="Missing key for job q9s1:q9-check-1:1. isFinished" | rmFalseWaitOk=true
[2] hasTm=true | alsRestored=true | omitOpts={"removeOnComplete":false,"omc":true,"attempts":0} | omc=true | defaultAttempts=0 | keepLogsLlen=2
[3] isPaused=true | pausedCount=3 | workers=0 | normalRateLimitTtl=-2 | activeRateLimitTtl&gt;0=true
[4] sameJobId=true | rmTrueHandlerRuns=2 | claimFirstActualSends=1 | claimFirstBlocked=1
[5] lockDurationNoTimeout=true | stalled=0 | abortSignalErr="ABORTED_BY_SIGNAL" | dedupTtlRuns=1 | removedDedupKey=1</div>

<h3>Chapter 9 recap in one flow</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1 · 9.1</span><span class="lz-t">Test both layers safely</span><span class="lz-d">Unit-test pure Humble Worker logic, run thin real-Redis integration tests with unique <code>prefix</code> + <code>job.promote()</code>, and lock external SMTP/R2 behind a non-production Sandbox Guard.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2 · 9.2</span><span class="lz-t">Keep the trace unbroken</span><span class="lz-d">Sanitize <code>X-Correlation-ID</code>, track 5 IDs, propagate via BullMQ <code>telemetry</code> (<code>"tm"</code>/<code>"omc"</code>), log redacted NDJSON with <code>keepLogs</code>, and bridge Outbox, <code>FlowProducer</code>, and DLQ replays.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3 · 9.3</span><span class="lz-t">Diagnose before mutating</span><span class="lz-d">Run 60s read-only backlog triage, join DB + Redis to classify 4 duplicate culprits, and rescue OOM <code>noeviction</code> Redis via <code>SCAN</code> + snapshot-first <code>failed</code> cleanup preserving <code>waiting</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4 · 9.4</span><span class="lz-t">Defend choices in interviews</span><span class="lz-d">Spot BullMQ 5 traps (<code>deduplication</code>, <code>AbortSignal</code>, <code>UnrecoverableError</code>), pair Outbox with Provider Idempotency Keys, and size with Little's Law + net drain rate + <code>limiter</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5 · 9.5</span><span class="lz-t">Prove everything in Lab 9</span><span class="lz-d">Fix all 5 StudyRoom Ops failures from 0/5 to 5/5 PASS on live BullMQ + Redis + SQLite and ship Milestone 9 with CI tests, tracing, incident drills, and interview defense notes.</span></div>
</div>

<h4>Four-layer quality &amp; debugging shield for async queue systems</h4>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Pre-merge Verification</span><span class="lz-v">Fast Humble Worker unit tests (<code>node:test</code> / Vitest) + isolated real-Redis integration tests (unique <code>prefix</code>, <code>obliterate</code> + <code>removeDeduplicationKey</code>, ordered close) + default <code>NODE_ENV !== 'production'</code> Sandbox Guard.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · End-to-End Traceability</span><span class="lz-v">Sanitized <code>X-Correlation-ID</code>, 5 structured IDs, BullMQ 5 <code>telemetry</code> (<code>"tm"</code> for user flows, <code>"omc":true</code> for bulk cron), redacted NDJSON on stdout (<code>warn</code> vs <code>error</code>), bounded <code>keepLogs</code>, and dual-ID DLQ replays.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Incident Triage &amp; Forensics</span><span class="lz-v">60-second read-only backlog decision tree (no blind scaling, no <code>drain()</code>), DB + Redis duplicate forensics backed by claim-first / provider idempotency keys, and <code>SCAN</code> + snapshot-first OOM recovery preserving <code>waiting</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Engineering Communication</span><span class="lz-v">4-beat interview answers (failure boundary → mechanism → trade-off → guardrail), live-coded Outbox + Idempotency, and transparent back-of-the-envelope capacity math (<code>L = λ × W</code>, <code>backlog / (cap - arrival)</code>, <code>MEMORY USAGE</code>).</span></div>
</div>

<h3>How companies handle this in production</h3>
<div class="note-ct">
<p><strong>Real <code>cuongthai.com</code> and industry incidents behind Chapter 9's habits — mapped as Incident ⇒ Root cause ⇒ Prevention:</strong></p>
<table>
  <thead>
    <tr><th>Incident</th><th>Root cause</th><th>Prevention</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>cuongthai.com</code> <code>10/10/2026</code> dev/test leakage</strong> — 98 test files landed on the production R2 bucket and an automated run sent real report emails causing dozens of bounces to fake addresses.</td>
      <td>Local dev/test runs used real production R2 and email credentials without an automatic non-production sandbox guard.</td>
      <td>Enforce an automatic storage + email sandbox guard for EVERY <code>NODE_ENV !== 'production'</code> (not just <code>'test'</code>) so dev and CI can never hit live buckets or real inboxes.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> <code>19–20/08/2026</code> desktop release race</strong> — 11 version bumps in 4.5 hours, skipped versions nobody noticed, and one version built twice concurrently over the same release.</td>
      <td>Multiple sessions triggered releases while GitHub Actions <code>concurrency:</code> only queued overlapping runs instead of rejecting duplicates.</td>
      <td>Treat concurrency queues as ordering/buffering only — enforce explicit idempotency checks (claim-first / provider idempotency keys / version uniqueness) at the destination.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> misattributed LLM stream error</strong> — <code>Upstream stream ended without a terminal response event</code> was nearly blamed on a broken model.</td>
      <td>An overlapping benchmark load ran concurrently against the same gateway; re-testing during quiet traffic succeeded cleanly.</td>
      <td>Attach structured <code>correlationId</code> + <code>workerId</code> logs and check concurrent load / read-only vitals first before blaming downstream models or providers.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> <code>18/08/2026</code> ~7-minute <code>502</code> &amp; low disk</strong> — backend built green with Alpine/musl (Prisma needed glibc) then crash-looped; another deploy hit <code>no space left on device</code> at <code>1.8 GB</code> free disk.</td>
      <td>Unit/build checks alone did not validate runtime packaging, and unmonitored disk/cache growth hit capacity limits.</td>
      <td>Pair unit + integration tests with post-build smoke tests, and enforce bounded retention (<code>removeOnComplete</code>, <code>keepLogs</code>, <code>trimEvents</code>) plus proactive capacity alerts.</td>
    </tr>
    <tr>
      <td><strong>GitLab.com <code>31/01/2017</code></strong> (official postmortem <code>10/02/2017</code>) &amp; <strong>Stripe Engineering (2017)</strong> — silent <code>pg_dump</code> backup failure with DMARC-blocked alerts; ambiguous network timeouts on payments.</td>
      <td>Unverified failure alerts hid broken cron backups; network timeouts hide whether a remote write succeeded before the connection dropped.</td>
      <td>Verify alert channels and snapshots (always snapshot <code>failed</code> before cleaning OOM Redis) and pair every at-least-once queue/Outbox worker with deterministic idempotency keys.</td>
    </tr>
  </tbody>
</table>
<p><strong>Cross-course references already published on this site:</strong> review <a href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke">Testing 3.4 (Testable Design)</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-1-vi-sao">Testing 4.1 (Real DB Integration)</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">Testing 4.4 (Test Isolation)</a>, <a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">Testing 8.3 (Flaky Tests)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-2-unit-test">Node.js 14.2 (Unit Tests)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-5-do-phu-flaky-ci">Node.js 14.5 (Flaky CI)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-1-log-co-cau-truc">Node.js 15.1 (Structured Logs)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Observability 1.1 (JSON Logs)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Observability 3.2 (AsyncLocalStorage)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 (Across Boundaries)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Observability 3.4 (W3C Trace Context)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Logs A–Z 16.3 (Never Log Secrets)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">Debugging 6.4 (Correlation ID)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">Debugging 10.1 (Read-Only First)</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 (maxmemory Policies)</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Redis 12.1 (First 5 Minutes)</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Redis 12.2 (Seven Failure Shapes)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1 (Exit 137)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep 2.3 (Incident Stories)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">Interview Prep 4.1 (Node.js Interviews)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Interview Prep 7.3 (Junior System Design)</a>, and <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">API Design 11.1 (Interview Framework)</a>.</p>
</div>

<h3>What interviewers will ask</h3>
<p>Four leveled backend interview questions distilled from Chapter 9 — rehearse answering with failure boundary, mechanism, trade-off, and guardrail:</p>
<ul>
  <li><strong>Intern / OJT — "Why aren't unit tests with mocked BullMQ enough, and how do you keep parallel integration tests from stealing each other's jobs?"</strong> — Pure unit tests never serialize payloads through Redis (missing <code>Date</code> → <code>string</code> bugs), never run BullMQ's Lua scripts (missing <code>removeOnComplete: true</code> + <code>waitUntilFinished()</code> race errors), and cannot verify retries or <code>UnrecoverableError</code>. Pair Humble Worker unit tests with a thin real-Redis integration suite giving each test file a unique BullMQ <code>prefix</code> (never <code>FLUSHDB</code> in parallel, never <code>ioredis keyPrefix</code>), tearing down with <code>obliterate({ force: true })</code> + <code>removeDeduplicationKey(id)</code> + ordered closing, and protecting non-production runs with a <code>NODE_ENV !== 'production'</code> Sandbox Guard (staging should use each provider's own sandbox account, never production keys).</li>
  <li><strong>Junior (1–2 yrs) — "A booking request creates a BullMQ job that retries twice and spawns a child flow. How do you follow one request through worker logs without leaking secrets or bloating Redis?"</strong> — Validate <code>X-Correlation-ID</code> with a strict whitelist, separate 5 IDs (<code>correlationId</code>, <code>causationId</code>, <code>jobId</code>, <code>executionId</code>/<code>attempt</code>, <code>workerId</code>), and propagate via BullMQ 5 native <code>telemetry</code> (<code>opts."tm"</code>; <code>omitContext: true</code> / <code>"omc":true</code> for bulk cron fan-outs) plus <code>outbox_events.correlation_id</code> for Outbox → <code>FlowProducer</code>. Emit redacted NDJSON to stdout (normalizing <code>maxAttempts = Math.max(1, job.opts.attempts || 1)</code> so retryable failures log <code>warn</code> and terminal ones log <code>error</code>), bound Redis <code>job.log()</code> with <code>keepLogs: N</code>, and keep both new <code>correlationId</code> and <code>originalCorrelationId</code> on DLQ replays.</li>
  <li><strong>Mid-level (2–3 yrs) — "At 2 AM, your email queue spikes to 5,000 jobs AND a separate <code>noeviction</code> Redis hits OOM. What do you do in the first 60 seconds, and what commands are strictly forbidden?"</strong> — Never blindly 5x workers, never run <code>queue.drain()</code>, <code>KEYS *</code>, or <code>FLUSHDB</code>, and never switch to <code>allkeys-lru</code>. On the backlog, run read-only triage in order: <code>isPaused()</code> → <code>getWorkersCount()</code> → <code>getRateLimitTtl()</code> → sample <code>getDelayed()</code> for retry-storm reasons → inspect stuck <code>active</code> jobs / throughput. On the OOM Redis, inspect via <code>SCAN</code> + <code>MEMORY USAGE</code>, snapshot <code>failed</code> jobs to disk FIRST, then <code>clean('completed')</code>, <code>trimEvents()</code>, and <code>clean('failed')</code> (or <code>UNLINK</code> garbage keys if 100% full) to drop RAM while preserving 100% of <code>waiting</code> jobs.</li>
  <li><strong>Senior (3+ yrs) — "Does Transactional Outbox + BullMQ <code>jobId</code> guarantee exactly-once email delivery? Also, if an SMTP provider caps us at 20 req/s and peak traffic is 13.89 req/s (W = 120ms), how do you size concurrency and a 10-minute outage recovery?"</strong> — No: Outbox prevents dual-write <em>loss</em>, not duplicates — a relay crashing before <code>UPDATE published_at</code> or a worker failing after calling SMTP still re-runs the job (and <code>removeOnComplete: true</code> deletes <code>jobId</code> dedup immediately). Guarantee 1 real send with a deterministic Provider Idempotency Key + ledger (and note claim-first DB trade-offs). For sizing, Little's Law gives min concurrency <code>ceil(13.89 × 0.12) = 2</code> (3 at 20 req/s cap); pair headroom concurrency with Worker <code>limiter: { max, duration }</code> to avoid 429s; and calculate outage drain time via net drain rate <code>backlog / (cap - arrival)</code> — at 5× peak, 8,334 jobs take <code>8334 / (20 - 13.89) ≈ 22.7 minutes</code>, not <code>8334 / 20</code>.</li>
</ul>

<p>Once you score at least 7/8 and review the explanation for every question that gave you pause, you are ready for Chapter 10 (Capstone: notifications for a booking app — starting with Lesson 10.1, Designing the queues) to assemble the complete end-to-end system.</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">BullMQ Official Documentation</span><span class="lc-sub">Authoritative guide to BullMQ 5 telemetry, deduplication, UnrecoverableError, rate limiters, FlowProducer, obliterate, removeDeduplicationKey, and production Redis tuning.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">taskforcesh/bullmq Source Repository</span><span class="lc-sub">Verify exact BullMQ 5.81.6 internals: isFinished-3.lua, addLog-2.lua, backoffs.js, Telemetry interfaces (setSpanOnContext), opts "tm"/"omc", and removeOrphanedJobs notes.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Redis Official Documentation</span><span class="lc-sub">Reference for SCAN, MEMORY USAGE, UNLINK, maxmemory-policy noeviction, Streams XTRIM, and safe OOM recovery without blocking single-threaded Redis.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Official docs for node:test, node:sqlite (DatabaseSync), AsyncLocalStorage, and AbortSignal.timeout() used across Chapter 9 demos and tests.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">GitLab.com Postmortem — Database Outage of January 31, 2017</span><span class="lc-sub">Official postmortem showing why untested backup jobs and silently blocked alert emails turn routine errors into major outages.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Designing robust and predictable APIs with idempotency (2017)</span><span class="lc-sub">Classic engineering reference explaining why at-least-once retries and ambiguous network timeouts require deterministic provider idempotency keys.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.6 · Kiểm tra</span>
<h2>Kiểm tra xem kỹ năng test, truy vết, chẩn đoán sự cố và phỏng vấn hàng đợi đã thật sự ngấm chưa</h2>
<p class="lead">Tám tình huống thực chiến tổng hợp trọn bộ Chương 9: kiểm thử job và worker BullMQ 5 (mẫu Humble Worker, JSON-hóa <code>Date</code> qua Redis, bẫy <code>removeOnComplete: true</code> + <code>waitUntilFinished()</code> từ <code>isFinished-3.lua</code>, <code>job.promote()</code>, cô lập <code>prefix</code> song song + <code>removeDeduplicationKey()</code> và Cầu chì Hộp cát mặc định cho mọi môi trường ngoài production); lần theo dấu vết qua hàng đợi (5 loại mã định danh, cổng <code>telemetry</code> gốc của BullMQ 5 nén <code>"tm"</code> và <code>"omc"</code>, log NDJSON có cấu trúc che PII/bí mật, bẫy <code>job.opts.attempts === 0</code>, <code>keepLogs</code>, Outbox/<code>FlowProducer</code> và replay DLQ thủ công); chẩn đoán ba sự cố kinh điển (khám chỉ-đọc 60 giây cho hàng đợi phình, khám nghiệm 4 thủ phạm job trùng + claim-first, và giải cứu Redis <code>noeviction</code> chạm OOM bảo toàn <code>waiting</code> sau khi chụp snapshot <code>failed</code>); cùng phỏng vấn hàng đợi backend (bẻ bẫy <code>jobId</code>/<code>deduplication</code>, <code>lockDuration</code>/<code>AbortSignal</code> và <code>UnrecoverableError</code>, live-coding Outbox + Provider Idempotency Key, và ước lượng Little's Law + tốc độ xả ròng + <code>limiter</code>). Hãy suy luận từ cơ chế chạy thật thay vì đoán theo khẩu hiệu.</p>

<div class="callout ok">
<p><strong>Mục tiêu: đạt từ 7/8 câu (12 phút).</strong> Tám câu hỏi đi đúng thứ tự các bài trong Chương 9 (từ 9.1 đến 9.5). Hai phản xạ nghề nghiệp quyết định bạn có giữ được bình tĩnh khi đi OJT và trực ca thật hay không là: (1) <strong>test và lần vết đúng ranh giới bất đồng bộ thật</strong> — chỉ viết unit test sẽ bỏ lọt lỗi JSON-hóa <code>Date</code>, script Lua và đứt ngữ cảnh qua mạng, còn quên Cầu chì Hộp cát ngoài production hay quên <code>keepLogs</code> sẽ biến chính công cụ test/debug thành sự cố; và (2) <strong>đọc trước rồi mới sửa khi trực ca và phỏng vấn</strong> — luôn chạy khám chỉ-đọc 60 giây trước khi đụng vào replica hay Redis, chụp snapshot tập <code>failed</code> trước khi dọn rác OOM, và tuyệt đối không nhầm dedup ở producer, khóa lock của worker hay Outbox relay thành "đúng-một-lần" (exactly-once) đầu cuối.</p>
</div>

<h3>Thuật ngữ &amp; bức tranh nhanh (gom theo Bài 9.1–9.4)</h3>
<p>Quét nhanh bốn nhóm gọn dưới đây — mỗi nhóm ứng với một bài dạy Chương 9 — trước khi bắt đầu tính giờ:</p>

<h4>Nhóm 1 · Bài 9.1 — Test job và worker</h4>
<p><em>Liên tưởng đời thường:</em> Thử động cơ trên giá thử trong xưởng trước (unit test lõi thuần chạy trong vài mili-giây), rồi vẫn phải lái xe lắp hoàn chỉnh ra bãi thử kín (integration test mỏng trên Redis thật, có vạch chia làn riêng và hàng rào an toàn).</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Humble Worker (Worker vỏ mỏng) &amp; Integration Test Redis thật</span><span class="v">Tách logic nghiệp vụ thành hàm thuần tiêm phụ thuộc <code>repo</code>/<code>mailer</code>/<code>clock</code> để unit test nhanh, ĐỒNG THỜI chạy bộ integration test mỏng trên Redis thật để bắt lỗi JSON-hóa <code>Date</code> → <code>string</code>, retry, <code>UnrecoverableError</code> và script Lua (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Bài 9.1</a>).</span></div>
  <div class="kv"><span class="k"><code>waitUntilFinished()</code> &amp; <code>job.promote()</code></span><span class="v">Luôn gọi <code>await queueEvents.waitUntilReady()</code> TRƯỚC <code>queue.add()</code> và tắt <code>removeOnComplete</code> trong fixture test: nếu job hoàn tất và bị xóa TRƯỚC khi gọi <code>waitUntilFinished()</code> thì <code>isFinished-3.lua</code> nổ <code>Missing key for job ... isFinished</code>; còn gọi sớm thì thành race, test lúc xanh lúc đỏ. Fake timer của Node không tua được đồng hồ Redis — dùng <code>job.promote()</code> để chạy ngay job trễ 60s/24h trong vài chục mili-giây.</span></div>
  <div class="kv"><span class="k">Cô lập <code>prefix</code>, Teardown sạch &amp; Cầu chì Hộp cát (Sandbox Guard)</span><span class="v">Mỗi bộ test dùng một <code>prefix</code> riêng của BullMQ (cấm <code>keyPrefix</code> của ioredis, cấm <code>FLUSHDB</code> khi chạy song song), dọn bằng <code>obliterate({ force: true })</code> + <code>removeDeduplicationKey(id)</code>, đóng đúng thứ tự <code>Worker → QueueEvents → Queue → Redis</code> để CI không treo, và bật mặc định Cầu chì Hộp cát chặn SMTP/R2 thật cho MỌI <code>NODE_ENV !== 'production'</code>. Riêng staging nên dùng sandbox riêng của nhà cung cấp (hòm thư test, bucket staging), không dùng khóa production thật.</span></div>
</div>

<h4>Nhóm 2 · Bài 9.2 — Lần theo một request qua hàng đợi</h4>
<p><em>Liên tưởng đời thường:</em> Trung tâm phân loại đơn hàng thương mại điện tử — Mã đơn hàng (<code>correlationId</code>) giữ nguyên suốt hành trình, Mã vận đơn kiện (<code>jobId</code>) gắn từng thùng, Mã chuyến giao (<code>executionId</code>) đổi ở mỗi lượt giao lại, và Phiếu bảo hành (<code>causationId</code>) đóng dấu đúng kiện nguồn sinh ra nó.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">5 loại mã định danh</span><span class="v">• <code>correlationId</code> (mã tương quan): một mã giữ nguyên xuyên suốt hành trình người dùng (HTTP → hàng đợi → worker).<br>• <code>causationId</code> (mã nhân quả): mã của request hoặc <code>jobId</code> trực tiếp sinh ra bước này.<br>• <code>jobId</code> + <code>queue</code>: định danh đúng từng job bên trong hàng đợi.<br>• <code>executionId</code> + <code>attempt</code>: cấp mới ở mỗi lượt retry để không trộn lần thử 1 với lần thử 2.<br>• <code>workerId</code>: định danh đúng container/tiến trình worker đã chạy job (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>).</span></div>
  <div class="kv"><span class="k">Lọc header chống Log Forging (CRLF)</span><span class="v">Header <code>X-Correlation-ID</code> từ client nếu chứa ký tự xuống dòng (<code>&#92;r&#92;n</code>) có thể chèn dòng log giả (Log Forging). Luôn kiểm duyệt chặt bằng whitelist ký tự (vd. 4–64 ký tự an toàn); nếu sai định dạng thì tự sinh mã mới <code>corr-...</code>.</span></div>
  <div class="kv"><span class="k">Cổng <code>telemetry</code> gốc BullMQ 5 (<code>"tm"</code> / <code>"omc"</code>)</span><span class="v">• <strong>Truyền ngữ cảnh luồng người dùng (<code>"tm"</code>):</strong> <code>AsyncLocalStorage</code> chỉ sống trong một tiến trình Node, không tự nhảy qua mạng/Redis. Truyền adapter <code>telemetry</code> (Span có <code>setSpanOnContext(ctx)</code>) giúp BullMQ nén ngữ cảnh vào trường <code>opts."tm"</code> trong Redis Hash rồi khôi phục bên Worker.<br>• <strong>Ngắt ngữ cảnh cho cron hàng loạt (<code>"omc":true</code>):</strong> đặt <code>telemetry: { omitContext: true }</code> cho cron fan-out 10.000 job để tránh làm nổ một cây trace thành 10.000 span con.</span></div>
  <div class="kv"><span class="k">Log NDJSON &amp; che PII / bí mật</span><span class="v">Xuất mỗi dòng một đối tượng JSON có cấu trúc (NDJSON) ra stdout để log của nhiều worker chạy song song không bị trộn lẫn chữ thường. Luôn che thông tin cá nhân (vd. <code>c***@fpt.edu.vn</code>) và thay mật khẩu/token bằng <code>[REDACTED]</code>.</span></div>
  <div class="kv"><span class="k">Bẫy <code>attempts === 0</code> &amp; mức độ log</span><span class="v">Khi bỏ trống <code>attempts</code>, BullMQ lưu <code>job.opts.attempts = 0</code> trong Redis — nghĩa là chạy đúng <strong>1 lượt</strong>, KHÔNG phải thử lại vô hạn! Luôn chuẩn hóa <code>maxAttempts = Math.max(1, job.opts.attempts || 1)</code>, log <code>warn</code> cho lỗi tạm còn retry và chỉ dành <code>error</code> cho lỗi chết hẳn.</span></div>
  <div class="kv"><span class="k"><code>keepLogs</code>, Outbox/<code>FlowProducer</code> &amp; Replay DLQ thủ công</span><span class="v">• <strong>Giới hạn <code>job.log()</code>:</strong> luôn đặt <code>keepLogs: N</code> để log lưu trong RAM Redis không phình vô hạn.<br>• <strong>Outbox &amp; <code>FlowProducer</code>:</strong> lưu <code>correlation_id</code> vào bảng <code>outbox_events</code> để relay độc lập giữ liền mạch dấu vết qua cây job cha/con.<br>• <strong>Replay DLQ thủ công:</strong> gắn CẢ <code>correlationId</code> mới theo phiếu sự cố LẪN <code>originalCorrelationId</code> gốc (kèm <code>causationId</code> = mã job lỗi) để tra được cả đợt replay lẫn sự cố ban đầu.</span></div>
</div>

<h4>Nhóm 3 · Bài 9.3 — Sự cố kinh điển và cách chẩn đoán</h4>
<p><em>Liên tưởng đời thường:</em> Khoa cấp cứu bệnh viện (ER Triage) — đo dấu hiệu sinh tồn chỉ-đọc trước (sốt cao = hàng đợi phình, uống thuốc hai lần = job trùng, huyết áp kịch trần = Redis đầy) rồi mới cầm máu an toàn, tuyệt đối không tiêm thuốc đại.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Cây khám chỉ-đọc 5 nhánh cho hàng đợi phình (60 giây đầu)</span><span class="v">Cấm tăng gấp 5 worker mù quáng hay gọi <code>queue.drain()</code> (xóa vĩnh viễn job thật). Khám chỉ-đọc đúng thứ tự (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a>):<br>• <code>QUEUE_PAUSED</code> (<code>isPaused() === true</code>): có người hoặc script đã tạm dừng hàng đợi nên worker ngồi chờ trong khi job dồn ứ.<br>• <code>NO_ACTIVE_WORKERS</code> (<code>getWorkersCount() === 0</code>): không còn tiến trình worker nào kết nối (vừa sập, lỗi deploy hoặc bị OOM kill mã 137).<br>• <code>RATE_LIMITED</code> (<code>getRateLimitTtl() &gt; 0</code> ms; <code>-2</code> = không bị bóp): hàng đợi đang bị kìm tốc độ toàn cục theo hạn mức API.<br>• <code>RETRY_STORM</code> (soi mẫu <code>getDelayed()</code>): dịch vụ đích (SMTP/CSDL) đang lỗi khiến hàng loạt job bật sang tập <code>delayed</code> chờ retry với cùng một <code>failedReason</code>.<br>• <strong>Job <code>active</code> treo / Tốc độ vào &gt; sức xả:</strong> job kẹt mãi trong <code>active</code> (mốc <code>processedOn</code> quá cũ do thiếu timeout) hoặc lượng đơn mới đổ vào nhanh hơn tốc độ worker xả.</span></div>
  <div class="kv"><span class="k"><code>PRODUCER_DOUBLE_ENQUEUE</code></span><span class="v"><strong>Nghĩa đời thường:</strong> đầu gửi (người dùng bấm đúp, API retry sau timeout hoặc cron chạy chồng) đã đẩy cùng một nghiệp vụ vào hàng đợi hai lần thành hai job riêng biệt.<br><strong>Dấu vết đối chiếu:</strong> sổ gửi ghi nhận nhiều <code>jobId</code> khác nhau cho cùng một đơn đặt phòng.</span></div>
  <div class="kv"><span class="k"><code>DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE</code></span><span class="v"><strong>Nghĩa đời thường:</strong> job lượt 1 vừa xong đã bị <code>removeOnComplete: true</code> xóa sạch dấu vết khỏi Redis, nên khi yêu cầu trùng đến sau với cùng <code>jobId</code>, BullMQ tưởng là job mới tinh và chạy lại từ đầu.<br><strong>Dấu vết đối chiếu:</strong> cùng <code>jobId</code>, cả hai lần đều ghi <code>attempt=1</code> và <code>queue.getJob(id)</code> trả <code>null</code> (<code>inRedis=false</code>).</span></div>
  <div class="kv"><span class="k"><code>RETRY_WITHOUT_IDEMPOTENCY</code></span><span class="v"><strong>Nghĩa đời thường:</strong> worker đã gửi email/trừ tiền xong rồi mới văng lỗi trước lúc báo hoàn tất, khiến BullMQ tự động retry và chạy lại tác vụ lần hai do hàm xử lý thiếu chốt chống lặp.<br><strong>Dấu vết đối chiếu:</strong> cùng <code>jobId</code>, vẫn còn trong Redis (<code>inRedis=true</code>) và <code>attemptsMade &gt;= 2</code>.</span></div>
  <div class="kv"><span class="k"><code>STALLED_REEXECUTION</code> &amp; Cách chặn</span><span class="v"><strong>Nghĩa đời thường:</strong> worker giữ job mất khóa lock giữa chừng (do sập tiến trình, kẹt CPU đơ event loop hoặc đứt mạng quá <code>lockDuration</code>), nên BullMQ đánh dấu job bị treo (stalled) và giao cho worker khác nhặt chạy lại.<br><strong>Dấu vết &amp; cách chặn:</strong> cùng <code>jobId</code>, <code>inRedis=true</code>, <code>stalledCounter &gt;= 1</code> trên hai worker. Chặn cả 4 thủ phạm bằng claim-first <code>PRIMARY KEY</code> CSDL hoặc Provider Idempotency Key cố định.</span></div>
  <div class="kv"><span class="k">Giải cứu Redis <code>noeviction</code> chạm OOM</span><span class="v">• <strong>Lệnh tuyệt đối cấm:</strong> cấm <code>KEYS *</code> (khóa cứng đơn luồng Redis, dễ đẩy worker đang chạy mất lock thành stalled), cấm <code>FLUSHDB</code> (xóa bay job VIP sống) và cấm đổi sang <code>allkeys-lru</code> (mất âm thầm job sau này).<br>• <strong>Soi chỉ-đọc &amp; chụp snapshot TRƯỚC:</strong> kiểm tra khóa phình bằng <code>SCAN</code> + <code>MEMORY USAGE</code>, rồi xuất tập <code>failed</code> ra tệp snapshot TRƯỚC khi xóa.<br>• <strong>Thứ tự dọn an toàn:</strong> <code>clean('completed')</code> → <code>trimEvents()</code> → <code>clean('failed')</code> (hoặc <code>UNLINK</code> khóa rác nếu kẹt 100%) để bảo toàn nguyên 100% job <code>waiting</code>.</span></div>
</div>

<h4>Nhóm 4 · Bài 9.4 — Câu hỏi phỏng vấn &amp; ước lượng bảng trắng</h4>
<p><em>Liên tưởng đời thường:</em> Bài thi sát hạch lái xe thực hành có giám khảo ngồi ghế phụ — thuộc tên biển báo (tên API) chưa đủ; bạn được chấm điểm bằng cách nhận ra bẫy đường trơn, nói rõ đánh đổi và đặt lan can an toàn.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">3 bẫy phỏng vấn BullMQ 5 kinh điển</span><span class="v">(1) <code>jobId</code> + <code>removeOnComplete: true</code> vẫn cho chạy trùng ngay — phải dùng <code>deduplication: { id, ttl }</code> + consumer idempotency; (2) <code>lockDuration</code> là hạn thuê phát hiện worker chết được tự gia hạn khi chạy I/O async chứ KHÔNG phải job timeout — phải tự cài <code>AbortSignal.timeout(ms)</code>; (3) ném <code>UnrecoverableError</code> cho lỗi độc/4xx để dừng ngay ở <code>attemptsMade = 1</code>, chỉ dùng exponential backoff (<code>delay * 2^(attemptsMade - 1)</code>) cho lỗi tạm (↪ Đã học ở <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Bài 9.4</a>).</span></div>
  <div class="kv"><span class="k">Outbox Relay + Provider Idempotency Key</span><span class="v">Transactional Outbox chống MẤT sự kiện do ghi hai nơi (dual-write), không biến đường ống thành đúng-một-lần — relay sập hay worker lỗi giữa chừng vẫn gây chạy lặp (at-least-once). Phải truyền Provider Idempotency Key cố định (kèm sổ ledger) để 3 lượt chạy vẫn chỉ gửi thật đúng 1 email/lệnh trừ tiền.</span></div>
  <div class="kv"><span class="k">Định luật Little, tốc độ xả ròng &amp; <code>limiter</code></span><span class="v">Tính concurrency tối thiểu bằng <code>L = λ × W</code>, tính thời gian xả tồn đọng bằng tốc độ xả ròng <code>backlog / (cap - arrival)</code> (không chia cho <code>cap</code>!), đo RAM 1 hash thật bằng <code>MEMORY USAGE</code>, và ghép concurrency dư với <code>limiter: { max, duration }</code> trên Worker để không dính bão <code>429</code>.</span></div>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Dành 30 giây rà nhanh năm mục kiểm ngắn dưới đây. Ý nào còn mơ hồ thì mở lại đúng bài để nhìn sơ đồ trước khi bắt đầu tính giờ:</p>

<h4>1. Test job và worker</h4>
<ul>
  <li>Tôi tách được logic thuần thành Humble Worker để unit test nhanh và giải thích được vì sao vẫn bắt buộc có integration test trên Redis thật để bắt lỗi JSON-hóa <code>Date</code>, retry, <code>UnrecoverableError</code>, dùng <code>job.promote()</code> và né lỗi <code>removeOnComplete: true</code> + <code>waitUntilFinished()</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Bài 9.1</a>).</li>
  <li>Tôi cô lập được các suite CI chạy song song bằng <code>prefix</code> BullMQ riêng, dọn sạch theo đúng thứ tự kèm <code>obliterate({ force: true })</code> + <code>removeDeduplicationKey(id)</code>, và dựng Cầu chì Hộp cát mặc định cho mọi <code>NODE_ENV !== 'production'</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Bài 9.1</a>).</li>
</ul>

<h4>2. Lần theo một request qua hàng đợi</h4>
<ul>
  <li>Tôi phân biệt rành mạch 5 loại mã (<code>correlationId</code>, <code>causationId</code>, <code>jobId</code>, <code>executionId</code>/<code>attempt</code>, <code>workerId</code>), lọc <code>X-Correlation-ID</code> chống CRLF injection, nối cổng <code>telemetry</code> gốc BullMQ 5 (<code>"tm"</code>) có <code>setSpanOnContext</code>, và bật <code>telemetry: { omitContext: true }</code> (<code>"omc"</code>) cho cron fan-out (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>).</li>
  <li>Tôi thiết kế được log NDJSON có che PII/bí mật với mức <code>warn</code>/<code>error</code> chuẩn (xử lý bẫy <code>job.opts.attempts === 0</code>), chặn RAM <code>job.log()</code> bằng <code>keepLogs</code>, nối trace qua Outbox + <code>FlowProducer</code>, và giữ đủ cả <code>correlationId</code> mới lẫn <code>originalCorrelationId</code> khi replay DLQ (<a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>).</li>
</ul>

<h4>3. Sự cố kinh điển và cách chẩn đoán</h4>
<ul>
  <li>Tôi chạy được quy trình khám chỉ-đọc 60 giây cho hàng đợi phình (<code>isPaused</code> → <code>getWorkersCount</code> → <code>getRateLimitTtl</code> → mẫu <code>getDelayed</code> → <code>active</code>/thông lượng) mà không tăng worker mù quáng hay gọi <code>queue.drain()</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a>).</li>
  <li>Tôi truy ra được đủ 4 thủ phạm job chạy trùng khi đối chiếu CSDL với Redis, và giải cứu được Redis <code>noeviction</code> chạm OOM bằng <code>SCAN</code> + <code>MEMORY USAGE</code>, ghi snapshot <code>failed</code> trước khi dọn để bảo toàn 100% job <code>waiting</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a>).</li>
</ul>

<h4>4. Câu hỏi phỏng vấn &amp; tính toán bảng trắng</h4>
<ul>
  <li>Tôi bẻ gãy được 3 bẫy phỏng vấn BullMQ 5 (<code>jobId</code> vs <code>deduplication</code>, <code>lockDuration</code> vs <code>AbortSignal</code>, retry lỗi độc vs <code>UnrecoverableError</code>), thiết kế gọn Outbox + Provider Idempotency Key, và tính nhẩm được concurrency, RAM cùng thời gian xả ròng <code>backlog / (cap - arrival)</code> kèm <code>limiter</code> (<a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Bài 9.4</a>).</li>
</ul>

<h4>5. Tổng hợp Lab 9 &amp; Mốc dự án 9</h4>
<ul>
  <li>Tôi kiểm chứng ghép nối được trọn bộ 5 kiểm tra StudyRoom Ops (cô lập prefix + hộp cát, telemetry <code>"tm"</code> + NDJSON che PII + <code>keepLogs</code>, khám 4 nhánh hàng phình + claim-first, giải cứu OOM chụp snapshot trước, và 3 bất biến phỏng vấn) và bảo vệ được Mốc dự án 9 khi phỏng vấn (<a href="/courses/background-jobs/learn?lessonSlug=job-9-5-lab">Bài 9.5</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy 1 — những cái bẫy test và truy vết âm thầm làm CI chập chờn hoặc đứt log (<a href="/courses/background-jobs/learn?lessonSlug=job-9-1-test">Bài 9.1</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-2-trace">Bài 9.2</a>):</strong></p>
<ul>
  <li><strong>Bật <code>removeOnComplete: true</code> khi gọi <code>waitUntilFinished()</code>, dùng fake timer của Node cho Redis, hay chỉ bật hộp cát lúc <code>NODE_ENV === 'test'</code>:</strong> nếu job hoàn tất và bị xóa khỏi Redis TRƯỚC khi gọi <code>waitUntilFinished()</code> thì <code>isFinished-3.lua</code> nổ <code>Missing key ... isFinished</code>; còn gọi sớm thì thường vẫn qua nhưng thành race, khiến test lúc xanh lúc đỏ — vì vậy nên tắt <code>removeOnComplete</code> trong fixture test. Ngoài ra, fake timer của Node không tua được đồng hồ Redis (phải dùng <code>job.promote()</code>), còn chỉ kiểm <code>'test'</code> sẽ để lọt script <code>development</code> ghi rác lên R2 và gửi email thật (riêng staging nên dùng sandbox riêng của nhà cung cấp, không dùng khóa production thật).</li>
  <li><strong>Tưởng <code>AsyncLocalStorage</code> tự nhảy qua Redis, xem <code>job.opts.attempts === 0</code> là thử vô hạn, hay gọi <code>job.log()</code> quên <code>keepLogs</code>:</strong> ngữ cảnh sẽ đứt ngay khi qua mạng nếu thiếu BullMQ <code>telemetry</code> (có <code>setSpanOnContext</code>) hoặc <code>job.data.meta</code>; bỏ trống <code>attempts</code> thì BullMQ lưu <code>0</code> nghĩa là chạy đúng 1 lần (chuẩn hóa bằng <code>Math.max(1, job.opts.attempts || 1)</code>); còn gọi <code>job.log()</code> không có <code>keepLogs</code> sẽ làm phình RAM Redis không đáy.</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Mẫu minh họa (đã chạy kiểm chứng ở Bài 9.1–9.2, Lab 9.5 và Kiểm nhanh [1]–[2] bên dưới)</span>
<span class="tok-comment">// 1) Cầu chì Hộp cát ngoài production: ném lỗi = CHẶN mọi môi trường không phải production</span>
<span class="tok-comment">//    (staging nên dùng sandbox riêng của nhà cung cấp, không dùng khóa production thật)</span>
export function assertExternalBlockedOutsideProd(target) {
  if (process.env.NODE_ENV !== 'production') {
    throw new Error('SANDBOX_BLOCKED: môi trường ngoài production bị chặn gọi ' + target); <span class="tok-comment">// ném lỗi = CHẶN</span>
  }
}

<span class="tok-comment">// 2) Chuẩn hóa maxAttempts đúng khi attempts bị bỏ trống (BullMQ lưu 0)</span>
const maxAttempts = Math.max(1, job.opts.attempts || 1); <span class="tok-comment">// 0 nghĩa là 1 lượt, KHÔNG phải vô hạn</span>
const willRetry = !(err instanceof UnrecoverableError) &amp;&amp; job.attemptsMade &lt; maxAttempts;
const level = willRetry ? 'warn' : 'error';</code></pre>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy 2 — phản xạ trực ca nguy hiểm và huyền thoại khi phỏng vấn (<a href="/courses/background-jobs/learn?lessonSlug=job-9-3-su-co">Bài 9.3</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-4-phong-van">Bài 9.4</a>, <a href="/courses/background-jobs/learn?lessonSlug=job-9-5-lab">Bài 9.5</a>):</strong></p>
<ul>
  <li><strong>Tăng gấp 5 worker mù quáng, bấm <code>queue.drain()</code>, <code>KEYS *</code> hay <code>FLUSHDB</code> lúc sự cố:</strong> thêm worker không bỏ được <code>pause</code> hay <code>rateLimit</code> mà còn giết nốt SMTP/DB lúc bão retry; <code>queue.drain()</code> và <code>FLUSHDB</code> xóa vĩnh viễn job thật của người dùng; còn <code>KEYS *</code> khóa cứng luồng duy nhất của Redis. Luôn khám chỉ-đọc 60 giây đầu, dùng <code>SCAN</code> + <code>MEMORY USAGE</code>, và ghi snapshot tập <code>failed</code> TRƯỚC khi dọn rác OOM.</li>
  <li><strong>Khẳng định <code>lockDuration</code> là job timeout, <code>jobId</code> + <code>removeOnComplete: true</code> chống trùng theo thời gian, hay Outbox cho "exactly-once":</strong> <code>lockDuration</code> tự gia hạn trong lúc chạy I/O async (phải dùng <code>AbortSignal.timeout()</code>); <code>removeOnComplete: true</code> xóa mất dedup <code>jobId</code> ngay khi xong (phải dùng <code>deduplication: { id, ttl }</code> + consumer idempotency); còn Outbox relay vẫn là at-least-once (phải ghép Provider Idempotency Key cố định và tính xả tồn đọng bằng tốc độ xả ròng <code>backlog / (cap - arrival)</code>).</li>
</ul>
</div>

<pre><code class="language-javascript"><span class="tok-comment">// Mẫu minh họa (đã chạy kiểm chứng ở Bài 9.3–9.4, Lab 9.5 và Kiểm nhanh [3]–[5] bên dưới)</span>
<span class="tok-comment">// 1) Thứ tự khám chỉ-đọc 60 giây đầu cho hàng đợi phình</span>
const paused = await queue.isPaused();
const workers = await queue.getWorkersCount();
const rateLimitTtl = await queue.getRateLimitTtl(); <span class="tok-comment">// trả -2 khi KHÔNG bị bóp rate-limit</span>

<span class="tok-comment">// 2) Timeout thật cho tác vụ async bằng AbortSignal (KHÔNG dùng lockDuration)</span>
const signal = AbortSignal.timeout(5000);
await fetch(providerUrl, { method: 'POST', headers: { 'Idempotency-Key': key }, signal });</code></pre>

<h3>Kiểm chứng chạy thật 5 điểm trên BullMQ 5 + Redis + SQLite</h3>
<p>Trước khi bấm giờ làm bài, hãy nhìn nhanh một script ngắn chạy thật trên máy soạn (macOS arm64, Node v26.8.1, Redis 8.2.2, BullMQ 5.81.6 — kết quả của một lần chạy; máy bạn sẽ khác nhẹ ở thời gian) tại <code>chay/job-9-6-quiz/01-kiem-nhanh-chuong-9.mjs</code> chứng minh cùng lúc năm cơ chế dễ nhầm nhất của Chương 9: (1) <code>Date</code> đi qua Redis thành <code>string</code>, và với <code>removeOnComplete: true</code>, nếu job hoàn tất và bị xóa TRƯỚC khi gọi <code>waitUntilFinished()</code> (tái hiện bằng bước chờ 120ms) thì <code>isFinished-3.lua</code> nổ <code>Missing key ... isFinished</code> (gọi sớm thì thành race khiến test lúc xanh lúc đỏ); (2) cổng <code>telemetry</code> BullMQ 5 ghi <code>"tm"</code>, <code>omitContext: true</code> ghi <code>"omc":true</code> kèm <code>"attempts":0</code>, và <code>keepLogs: 2</code> cắt <code>LLEN</code> còn đúng 2 dòng; (3) lệnh khám chỉ-đọc phân biệt <code>isPaused</code>, <code>workers=0</code> và <code>getRateLimitTtl() === -2</code> với TTL dương; (4) <code>jobId</code> + <code>removeOnComplete: true</code> vẫn chạy 2 lượt còn chốt claim-first SQLite chặn gửi trùng; và (5) <code>lockDuration</code> không cắt timeout I/O async (<code>stalled=0</code>) trong khi <code>AbortSignal.timeout()</code> hủy gọn, kèm <code>deduplication: { id, ttl }</code> + <code>removeDeduplicationKey()</code> hoạt động sạch.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/job-9-6-quiz/01-kiem-nhanh-chuong-9.mjs (các kiểm chứng cốt lõi chạy thật trên cổng 18640)</span>
<span class="tok-comment">// [1] JSON-hóa Date qua Redis + bẫy race removeOnComplete: true với waitUntilFinished</span>
const j1a = await q1.add('rm-true', { startAt: new Date('2026-12-07T02:00:00.000Z') }, { removeOnComplete: true });
await new Promise((res) =&gt; setTimeout(res, 120)); <span class="tok-comment">// chờ job hoàn tất &amp; bị xóa key trước (tái hiện nhánh thua race)</span>
await j1a.waitUntilFinished(qe1, 1000); <span class="tok-comment">// ném Missing key ... isFinished vì hash đã bị xóa</span>

<span class="tok-comment">// [2] Telemetry gốc "tm", omitContext "omc":true, attempts mặc định = 0, keepLogs: 2</span>
const rawOptsB = await cli.hget('q9s2:q9-check-2:' + j2b.id, 'opts');
const logLen = await cli.llen('q9s2:q9-check-2:' + j2a.id + ':logs');

<span class="tok-comment">// [3] Các hàm khám chỉ-đọc hàng đợi phình</span>
const normalTtl = await q3p.getRateLimitTtl(); <span class="tok-comment">// -2 khi không bị rate-limit</span>
await q3r.rateLimit(3000);
const limitedTtl = await q3r.getRateLimitTtl(); <span class="tok-comment">// &gt; 0 ms</span>

<span class="tok-comment">// [4] &amp; [5] Claim-first SQLite PRIMARY KEY, lockDuration vs AbortSignal, deduplication TTL</span>
const removedDedup = await q5.removeDeduplicationKey('bk-950');</code></pre>

<div class="out">[1] DateOverRedis=string | rmTrueWaitErr="Missing key for job q9s1:q9-check-1:1. isFinished" | rmFalseWaitOk=true
[2] hasTm=true | alsRestored=true | omitOpts={"removeOnComplete":false,"omc":true,"attempts":0} | omc=true | defaultAttempts=0 | keepLogsLlen=2
[3] isPaused=true | pausedCount=3 | workers=0 | normalRateLimitTtl=-2 | activeRateLimitTtl&gt;0=true
[4] sameJobId=true | rmTrueHandlerRuns=2 | claimFirstActualSends=1 | claimFirstBlocked=1
[5] lockDurationNoTimeout=true | stalled=0 | abortSignalErr="ABORTED_BY_SIGNAL" | dedupTtlRuns=1 | removedDedupKey=1</div>

<h3>Ôn nhanh mạch Chương 9 trong một dòng chảy</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1 · 9.1</span><span class="lz-t">Test đủ hai tầng an toàn</span><span class="lz-d">Unit test lõi thuần Humble Worker, chạy integration test mỏng trên Redis thật với <code>prefix</code> riêng + <code>job.promote()</code>, và khóa SMTP/R2 bằng Cầu chì Hộp cát ngoài production.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2 · 9.2</span><span class="lz-t">Giữ liền mạch dấu vết</span><span class="lz-d">Lọc <code>X-Correlation-ID</code>, gắn đủ 5 mã, truyền qua BullMQ <code>telemetry</code> (<code>"tm"</code>/<code>"omc"</code>), xuất NDJSON che PII kèm <code>keepLogs</code>, và nối qua Outbox, <code>FlowProducer</code>, DLQ replay.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3 · 9.3</span><span class="lz-t">Khám trước rồi mới chữa</span><span class="lz-d">Chạy khám chỉ-đọc 60s cho hàng phình, ghép CSDL + Redis phân biệt 4 thủ phạm trùng, và cứu Redis OOM <code>noeviction</code> bằng <code>SCAN</code> + chụp snapshot <code>failed</code> trước khi dọn để giữ nguyên <code>waiting</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4 · 9.4</span><span class="lz-t">Bảo vệ thiết kế khi phỏng vấn</span><span class="lz-d">Bẻ 3 bẫy BullMQ 5 (<code>deduplication</code>, <code>AbortSignal</code>, <code>UnrecoverableError</code>), ghép Outbox với Provider Idempotency Key, và ước lượng bằng Little's Law + tốc độ xả ròng + <code>limiter</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5 · 9.5</span><span class="lz-t">Chứng minh trọn gói ở Lab 9</span><span class="lz-d">Đưa StudyRoom Ops từ 0/5 lên 5/5 PASS trên BullMQ + Redis + SQLite thật và hoàn thiện Mốc dự án 9 với bộ test CI, truy vết, diễn tập sự cố và tài liệu bảo vệ phỏng vấn.</span></div>
</div>

<h4>Bốn tầng lá chắn kiểm thử và gỡ lỗi hệ bất đồng bộ</h4>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Kiểm chứng trước khi merge</span><span class="lz-v">Unit test Humble Worker siêu nhanh (<code>node:test</code> / Vitest) + integration test trên Redis thật cô lập bằng <code>prefix</code> (<code>obliterate</code> + <code>removeDeduplicationKey</code>, đóng sạch handle) + Cầu chì Hộp cát <code>NODE_ENV !== 'production'</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Truy vết đầu cuối</span><span class="lz-v">Lọc chặt <code>X-Correlation-ID</code>, đủ 5 mã định danh, cổng <code>telemetry</code> BullMQ 5 (<code>"tm"</code> cho luồng người dùng, <code>"omc":true</code> cho cron fan-out), log NDJSON che PII ra stdout (<code>warn</code> vs <code>error</code>), chặn <code>keepLogs</code> và gắn 2 mã khi replay DLQ.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Cấp cứu &amp; Khám nghiệm sự cố</span><span class="lz-v">Cây quyết định chỉ-đọc 60s cho hàng phình (không scale mù, không <code>drain()</code>), đối chiếu CSDL + Redis bắt 4 thủ phạm trùng kèm chốt claim-first / provider idempotency key, và giải cứu OOM bằng <code>SCAN</code> + chụp snapshot <code>failed</code> bảo toàn <code>waiting</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Trình bày &amp; Bảo vệ kỹ thuật</span><span class="lz-v">Khung trả lời phỏng vấn 4 nhịp (ranh giới hỏng → cơ chế → đánh đổi → lan can kiểm chứng), live-coding Outbox + Idempotency, và phép tính bảng trắng minh bạch (<code>L = λ × W</code>, <code>backlog / (cap - arrival)</code>, <code>MEMORY USAGE</code>).</span></div>
</div>

<h3>Ở công ty làm thế nào</h3>
<div class="note-ct">
<p><strong>Sự cố thật của <code>cuongthai.com</code> và ngành công nghiệp đứng sau các thói quen Chương 9 — tóm theo khung Sự cố ⇒ Nguyên nhân gốc ⇒ Cách phòng:</strong></p>
<table>
  <thead>
    <tr><th>Sự cố</th><th>Nguyên nhân gốc</th><th>Cách phòng</th></tr>
  </thead>
  <tbody>
    <tr>
      <td><strong><code>cuongthai.com</code> <code>10/10/2026</code> rò rỉ dev/test</strong> — 98 tệp rác test rơi lên bucket R2 production và một lượt chạy tự động gửi email báo cáo thật gây hàng chục thư trả về tới địa chỉ giả.</td>
      <td>Chạy dev/test ở máy cá nhân bằng khóa R2 và email production thật mà thiếu cầu chì hộp cát tự động ngoài production.</td>
      <td>Bật mặc định Cầu chì Hộp cát lưu trữ + email cho MỌI <code>NODE_ENV !== 'production'</code> (không chỉ riêng <code>'test'</code>) để máy dev và CI không thể chạm bucket hay hòm thư thật.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> <code>19–20/08/2026</code> đua phát hành app desktop</strong> — 11 lần tăng số phiên bản trong 4,5 giờ, một số bản tưởng đã phát hành mà chưa từng ra, và một bản bị dựng hai lượt chồng lên nhau.</td>
      <td>Nhiều phiên cùng bấm phát hành trong khi <code>concurrency:</code> của GitHub Actions chỉ xếp hàng nối đuôi chứ không chặn việc trùng.</td>
      <td>Xem hàng đợi/concurrency chỉ là đệm và xếp hàng — luôn đặt chốt idempotency tường minh (claim-first / provider idempotency key / kiểm duy nhất phiên bản) ngay tại đích.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> suýt đổ oan model AI</strong> — lỗi <code>Upstream stream ended without a terminal response event</code> từng suýt bị kết luận là do model hỏng.</td>
      <td>Có phép đo tải khác đang chạy chồng lên cùng cổng; đo lại lúc vắng thì chạy hoàn toàn bình thường.</td>
      <td>Gắn log có cấu trúc đủ <code>correlationId</code> + <code>workerId</code> và khám chỉ-đọc xem cái gì đang chạy chồng trước khi vội đổ lỗi cho dịch vụ đích hay model.</td>
    </tr>
    <tr>
      <td><strong><code>cuongthai.com</code> <code>18/08/2026</code> <code>502</code> ~7 phút &amp; tụt đĩa</strong> — dựng ảnh backend bằng nhầm Dockerfile Alpine/musl (Prisma cần glibc) khiến build xanh mà chạy lại vô tận; một lần deploy khác chạm <code>no space left on device</code> khi đĩa còn <code>1,8 GB</code>.</td>
      <td>Chỉ kiểm ở bước build không bắt được lỗi đóng gói lúc chạy thật, còn dung lượng rác không có trần và lịch dọn dễ chạm trần phần cứng.</td>
      <td>Ghép unit + integration test với smoke test sau build/deploy, đồng thời đặt trần lưu giữ (<code>removeOnComplete</code>, <code>keepLogs</code>, <code>trimEvents</code>) và cảnh báo dung lượng sớm.</td>
    </tr>
    <tr>
      <td><strong>GitLab.com <code>31/01/2017</code></strong> (postmortem chính thức <code>10/02/2017</code>) &amp; <strong>Stripe Engineering (2017)</strong> — sao lưu <code>pg_dump</code> hỏng âm thầm và email báo lỗi bị DMARC chặn; timeout mạng làm mơ hồ kết quả thanh toán.</td>
      <td>Kênh cảnh báo lỗi không được kiểm chứng đã che giấu job định kỳ hỏng; timeout mạng không cho biết lệnh ghi ở đích đã thành công trước lúc rớt mạng hay chưa.</td>
      <td>Kiểm chứng kênh báo lỗi và bản sao lưu (luôn chụp snapshot <code>failed</code> trước khi dọn Redis OOM), và ghép mọi hàng đợi/Outbox at-least-once với khóa idempotency cố định.</td>
    </tr>
  </tbody>
</table>
<p><strong>Liên kết đọc thêm các bài đã xuất bản trên web:</strong> đối chiếu thêm <a href="/courses/testing/learn?lessonSlug=tst-3-4-thiet-ke">Testing 3.4 (Thiết kế dễ test)</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-1-vi-sao">Testing 4.1 (CSDL thật hơn giả)</a>, <a href="/courses/testing/learn?lessonSlug=tst-4-4-co-lap">Testing 4.4 (Cô lập test)</a>, <a href="/courses/testing/learn?lessonSlug=tst-8-3-flaky">Testing 8.3 (Săn test chập chờn)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-2-unit-test">Node.js 14.2 (Unit test)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-14-5-do-phu-flaky-ci">Node.js 14.5 (Flaky CI)</a>, <a href="/courses/nodejs/learn?lessonSlug=nodejs-15-1-log-co-cau-truc">Node.js 15.1 (Log có cấu trúc)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-1-1-tu-console-toi-json">Observability 1.1 (Từ console tới JSON)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-2-asynclocalstorage">Observability 3.2 (AsyncLocalStorage)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-3-qua-ranh-gioi">Observability 3.3 (Đi qua ranh giới)</a>, <a href="/courses/observability-monitoring/learn?lessonSlug=obs-3-4-trace-context">Observability 3.4 (W3C Trace Context)</a>, <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-16-3-khong-log-bi-mat">Log A–Z 16.3 (Không log bí mật)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-4-tuong-quan">Debug 6.4 (Correlation ID)</a>, <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-1-nguyen-tac">Debug 10.1 (Luật vàng chỉ đọc trước)</a>, <a href="/courses/redis/learn?lessonSlug=rd-9-2-day-khoa">Redis 9.2 (maxmemory &amp; Đẩy khóa)</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-1-nam-phut-dau">Redis 12.1 (5 phút đầu sự cố)</a>, <a href="/courses/redis/learn?lessonSlug=rd-12-2-bay-hinh-dang">Redis 12.2 (Bảy hình dáng hỏng hóc)</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-1-ma-137">Deploy VPS 8.1 (Mã thoát 137)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Phỏng vấn 2.3 (Kể chuyện sự cố)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-4-1-node">Phỏng vấn 4.1 (Câu hỏi Node.js)</a>, <a href="/courses/interview-prep/learn?lessonSlug=pv-7-3-system-design">Phỏng vấn 7.3 (System Design Junior)</a> và <a href="/courses/api-design/learn?lessonSlug=api-11-1-khung">API Design 11.1 (Khung trả lời phỏng vấn)</a>.</p>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Bốn câu hỏi phỏng vấn backend phân cấp chắt lọc từ Chương 9 — hãy luyện trả lời gọn gàng theo 4 nhịp (ranh giới hỏng → cơ chế → đánh đổi → lan can kiểm chứng):</p>
<ul>
  <li><strong>Thực tập / OJT — "Vì sao chỉ viết unit test mock BullMQ là chưa đủ, và làm sao để nhiều tệp integration test chạy song song trên CI không ăn nhầm job của nhau?"</strong> — Unit test thuần không chuyển payload qua Redis (bỏ lọt lỗi <code>Date</code> → <code>string</code>), không chạy script Lua của BullMQ (bỏ lọt lỗi race <code>removeOnComplete: true</code> + <code>waitUntilFinished()</code>) và không kiểm chứng được retry hay <code>UnrecoverableError</code>. Phải ghép unit test Humble Worker với một bộ integration test mỏng trên Redis thật, gán cho mỗi tệp một <code>prefix</code> riêng của BullMQ (cấm <code>FLUSHDB</code> khi chạy song song, cấm <code>keyPrefix</code> của ioredis), dọn sạch bằng <code>obliterate({ force: true })</code> + <code>removeDeduplicationKey(id)</code> + đóng đúng thứ tự, và đặt Cầu chì Hộp cát cho mọi <code>NODE_ENV !== 'production'</code> (staging nên dùng sandbox riêng của nhà cung cấp, không dùng khóa thật).</li>
  <li><strong>Junior (1–2 năm) — "Một request đặt lịch sinh job BullMQ thử lại 2 lần rồi đẩy tiếp flow con. Bạn lần theo log từ đầu đến cuối thế nào mà không lộ bí mật hay làm phình RAM Redis?"</strong> — Kiểm duyệt <code>X-Correlation-ID</code> bằng whitelist chặt, tách đủ 5 loại mã (<code>correlationId</code>, <code>causationId</code>, <code>jobId</code>, <code>executionId</code>/<code>attempt</code>, <code>workerId</code>), truyền qua cổng <code>telemetry</code> gốc BullMQ 5 (<code>opts."tm"</code>; bật <code>omitContext: true</code> / <code>"omc":true</code> cho cron fan-out) và lưu <code>correlation_id</code> vào <code>outbox_events</code> cho luồng Outbox → <code>FlowProducer</code>. Xuất NDJSON đã che PII/bí mật ra stdout (chuẩn hóa <code>maxAttempts = Math.max(1, job.opts.attempts || 1)</code> để lỗi tạm log <code>warn</code> còn lỗi chết hẳn mới log <code>error</code>), chặn RAM <code>job.log()</code> bằng <code>keepLogs: N</code>, và gắn cả <code>correlationId</code> mới lẫn <code>originalCorrelationId</code> khi replay DLQ.</li>
  <li><strong>Mid-level (2–3 năm) — "Lúc 2 giờ sáng, hàng đợi email vọt lên 5.000 job ĐỒNG THỜI một Redis <code>noeviction</code> khác chạm OOM. Trong 60 giây đầu bạn làm gì, và những lệnh nào tuyệt đối bị cấm?"</strong> — Tuyệt đối không tăng gấp 5 worker mù quáng, không chạy <code>queue.drain()</code>, <code>KEYS *</code> hay <code>FLUSHDB</code>, và không đổi sang <code>allkeys-lru</code>. Với hàng phình, chạy cây khám chỉ-đọc theo thứ tự: <code>isPaused()</code> → <code>getWorkersCount()</code> → <code>getRateLimitTtl()</code> → soi mẫu <code>getDelayed()</code> tìm lý do bão retry → kiểm job <code>active</code> treo / thông lượng. Với Redis OOM, soi bằng <code>SCAN</code> + <code>MEMORY USAGE</code>, ghi snapshot tập <code>failed</code> ra tệp TRƯỚC, rồi mới <code>clean('completed')</code>, <code>trimEvents()</code> và <code>clean('failed')</code> (hoặc <code>UNLINK</code> khóa rác nếu kẹt 100%) để hạ RAM mà bảo toàn nguyên 100% job <code>waiting</code>.</li>
  <li><strong>Senior (3+ năm) — "Transactional Outbox kết hợp <code>jobId</code> của BullMQ có đảm bảo gửi email đúng-một-lần không? Và nếu nhà cung cấp SMTP chặn trần 20 req/s còn giờ đỉnh là 13,89 req/s (W = 120ms), bạn ước lượng concurrency và thời gian xả sau sự cố 10 phút thế nào?"</strong> — Không: Outbox chỉ chống <em>mất</em> sự kiện do dual-write chứ không chống trùng — relay sập trước <code>UPDATE published_at</code> hoặc worker văng lỗi sau khi gọi SMTP vẫn chạy lại job (và <code>removeOnComplete: true</code> xóa ngay dedup <code>jobId</code>). Phải đảm bảo gửi thật 1 lần bằng Provider Idempotency Key cố định + sổ ledger (và nêu rõ đánh đổi claim-first ở CSDL). Về công suất, định luật Little cho concurrency tối thiểu <code>ceil(13,89 × 0,12) = 2</code> (3 ở trần 20 req/s); ghép concurrency dư với <code>limiter: { max, duration }</code> trên Worker để tránh bão 429; và tính thời gian xả tồn đọng theo tốc độ xả ròng <code>backlog / (cap - arrival)</code> — ở giờ đỉnh 5×, 8.334 job cần <code>8334 / (20 - 13,89) ≈ 22,7 phút</code> chứ không phải <code>8334 / 20</code>.</li>
</ul>

<p>Khi đã đạt tối thiểu 7/8 và đọc kỹ giải thích ở mọi câu khiến bạn phân vân, bạn đã sẵn sàng bước sang Chương 10 (Dự án cuối khoá: thông báo cho app đặt lịch — bắt đầu từ Bài 10.1 Thiết kế các hàng đợi) để ghép toàn bộ kiến thức cả khoá thành một hệ thống hoàn chỉnh.</p>

<a class="link-card" href="https://docs.bullmq.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức BullMQ (docs.bullmq.io)</span><span class="lc-sub">Tra cứu chuẩn về telemetry BullMQ 5, deduplication, UnrecoverableError, rate limiter, FlowProducer, obliterate, removeDeduplicationKey và cấu hình Redis production.</span></span>
</a>
<a class="link-card" href="https://github.com/taskforcesh/bullmq" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Mã nguồn chính thức taskforcesh/bullmq trên GitHub</span><span class="lc-sub">Kiểm chứng trực tiếp chi tiết nội bộ BullMQ 5.81.6: isFinished-3.lua, addLog-2.lua, backoffs.js, giao diện Telemetry (setSpanOnContext), opts "tm"/"omc" và ghi chú removeOrphanedJobs.</span></span>
</a>
<a class="link-card" href="https://redis.io/docs/latest/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Redis (redis.io)</span><span class="lc-sub">Tài liệu gốc cho lệnh SCAN, MEMORY USAGE, UNLINK, chính sách maxmemory-policy noeviction, Streams XTRIM và giải cứu OOM không khóa đơn luồng Redis.</span></span>
</a>
<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Tài liệu API chính thức Node.js (nodejs.org)</span><span class="lc-sub">Tài liệu gốc cho node:test, node:sqlite (DatabaseSync), AsyncLocalStorage và AbortSignal.timeout() dùng xuyên suốt các demo và bài kiểm thử Chương 9.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Postmortem sự cố cơ sở dữ liệu GitLab.com ngày 31/01/2017</span><span class="lc-sub">Báo cáo hậu kiểm chính thức cho thấy vì sao job sao lưu không được kiểm thử cùng email cảnh báo bị chặn âm thầm có thể biến lỗi nhỏ thành thảm họa.</span></span>
</a>
<a class="link-card" href="https://stripe.com/blog/idempotency" target="_blank" rel="noopener">
  <span class="lc-ico">💳</span>
  <span class="lc-body"><span class="lc-title">Stripe Engineering — Thiết kế API bền vững với idempotency (2017)</span><span class="lc-sub">Bài viết kỹ thuật kinh điển giải thích vì sao thử lại at-least-once và timeout mạng mơ hồ luôn cần khóa idempotency cố định ở phía đích.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A developer writes only unit tests for LabFlow's BullMQ 5 notification handler by mocking Queue/Worker and passing { startAt: new Date() } directly into the processor. All unit tests pass, yet three problems hit staging and CI: (1) the worker throws TypeError: job.data.startAt.getTime is not a function; (2) a new integration test calling job.waitUntilFinished(queueEvents) throws 'Missing key for job ... isFinished'; and (3) testing a 24-hour reminder job sleeps 60 real seconds. What explains all three issues and fixes them cleanly?|||Một lập trình viên chỉ viết unit test cho handler thông báo BullMQ 5 của LabFlow bằng cách mock sạch Queue/Worker và truyền thẳng { startAt: new Date() } vào hàm xử lý. Unit test xanh 100%, nhưng lên staging và CI lại nổ ba vấn đề: (1) worker ném TypeError: job.data.startAt.getTime is not a function; (2) integration test mới gọi job.waitUntilFinished(queueEvents) ném 'Missing key for job ... isFinished'; và (3) test job nhắc lịch 24 giờ phải ngủ thật 60 giây. Phương án nào giải thích đúng và sửa gọn cả ba?",
            "options": [
              "Mock BullMQ deeper with Sinon so Date stays an instance, set removeOnComplete: true so waitUntilFinished() reads faster from memory, and call sinon.useFakeTimers() inside Node.js to make Redis advance its internal delayed-job clock instantly.|||Mock BullMQ sâu hơn bằng Sinon để giữ Date là một đối tượng, bật removeOnComplete: true để waitUntilFinished() đọc nhanh hơn từ RAM, và gọi sinon.useFakeTimers() trong Node.js để bắt Redis tua nhanh đồng hồ job trễ tức thì.",
              "Redis JSON-serializes Date into a string (catch via Humble Worker unit tests plus real-Redis integration tests), disable removeOnComplete: true in test fixtures (and await queueEvents.waitUntilReady() before add()), and call job.promote() instead of sleeping 60s.|||Redis JSON-hóa Date thành string (cần tách Humble Worker để unit test và bổ sung integration test Redis thật), tắt removeOnComplete: true trong fixture test (kèm await queueEvents.waitUntilReady() trước add()), và gọi job.promote() thay vì ngủ 60s.",
              "BullMQ 5 converts every Date field into a Unix millisecond number automatically, waitUntilFinished() only fails when concurrency is 1, and you must call queue.drain(true) before enqueueing a delayed job so it executes immediately without waiting.|||BullMQ 5 tự chuyển mọi trường Date thành số mili-giây Unix, waitUntilFinished() chỉ lỗi khi concurrency bằng 1, và bạn phải gọi queue.drain(true) trước khi đẩy job delayed để nó chạy ngay lập tức mà không cần chờ.",
              "Replace Redis with an in-memory JavaScript array during CI integration tests so JSON round-trip bugs never happen, attach queueEvents after calling queue.add() to avoid extra sockets, and set lockDuration: 100 to force delayed reminders to fire early.|||Thay Redis bằng một mảng JavaScript trong RAM ở integration test CI để không dính lỗi JSON, khởi tạo queueEvents sau khi gọi queue.add() để đỡ tốn socket, và đặt lockDuration: 100 để ép job nhắc lịch trễ chạy sớm."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (verified live on BullMQ 5.81.6 + Redis 8.2.2 in Lesson 9.1 Demo 2 and Quiz 9.6 Check [1]):\n- Date over Redis: BullMQ JSON-serializes job.data, so a Date arrives in the worker as an ISO string (DateOverRedis=string). Keep pure rules in a Humble Worker for fast unit tests AND run thin real-Redis integration tests to catch JSON round-trips, retries, UnrecoverableError, and Lua behavior.\n- removeOnComplete + waitUntilFinished() race trap: in commands/isFinished-3.lua, if a job with removeOnComplete: true completes and its Redis hash is deleted BEFORE waitUntilFinished() runs, BullMQ throws 'Missing key for job ... isFinished' (reproduced in Check [1] via a 120ms wait). Calling waitUntilFinished() immediately after add() often passes, but it is a race condition that makes tests flaky (green/red depending on worker speed). Fix: disable removeOnComplete (removeOnComplete: false) in test fixtures AND always await queueEvents.waitUntilReady() BEFORE queue.add().\n- Delayed jobs in tests: Node.js fake timers never move Redis's server clock. Call job.promote() (or use a short delay) to trigger a 60s/24h job in milliseconds (Lesson 9.1 Demo 2 Test 4: 9.23ms).\n- Why A is the most tempting wrong option: many developers reach for sinon.useFakeTimers(), forgetting that BullMQ's delayed sorted set runs on Redis server time rather than Node's process clock.|||B đúng (kiểm chứng chạy thật trên BullMQ 5.81.6 + Redis 8.2.2 ở Bài 9.1 Demo 2 và Kiểm nhanh [1] Bài 9.6):\n- Date đi qua Redis: BullMQ JSON-hóa job.data nên đối tượng Date tới tay worker thành chuỗi ISO (DateOverRedis=string). Tách lõi thuần thành Humble Worker để unit test chạy vài ms, ĐỒNG THỜI giữ bộ integration test mỏng trên Redis thật để bắt lỗi JSON, retry, UnrecoverableError và script Lua.\n- Bẫy race removeOnComplete + waitUntilFinished(): trong commands/isFinished-3.lua, nếu job đặt removeOnComplete: true hoàn tất và bị xóa khóa Redis TRƯỚC khi gọi waitUntilFinished() thì sẽ nổ 'Missing key for job ... isFinished' (Kiểm nhanh [1] tái hiện bằng cách chờ 120ms trước khi gọi). Gọi sớm ngay sau add() thì thường vẫn qua nhưng thành điều kiện đua (race), khiến test lúc xanh lúc đỏ. Cách sửa: tắt removeOnComplete (removeOnComplete: false) trong fixture test VÀ luôn await queueEvents.waitUntilReady() TRƯỚC queue.add().\n- Test job trễ 24h: fake timer của Node.js không tua được đồng hồ máy chủ Redis. Dùng job.promote() (hoặc delay ngắn) để chạy job trễ 60s/24h trong vài chục ms (Demo 2 Ca 4 Bài 9.1: 9,23ms).\n- Vì sao A là phương án nhiễu hấp dẫn nhất: nhiều người quen gọi sinon.useFakeTimers() mà quên rằng tập delayed của BullMQ chạy theo đồng hồ bên trong Redis chứ không phải tiến trình Node.js."
          },
          {
            "question": "In CI, two BullMQ integration test files run in parallel against one Redis server using the same queue name 'labflow-notify' and steal each other's jobs. A teammate suggests calling FLUSHDB in afterEach(). Separately, a local script under NODE_ENV=development accidentally writes to production R2 and sends real emails because the sandbox guard only checks NODE_ENV === 'test'. Finally, even after queue.obliterate({ force: true }), one ':de:<id>' key still remains in Redis when deduplication TTL is used. What is the complete fix?|||Trên CI, hai tệp integration test BullMQ chạy song song vào cùng một Redis với cùng tên hàng đợi 'labflow-notify' nên ăn nhầm job của nhau. Một đồng đội gợi ý gọi FLUSHDB trong afterEach(). Ngoài ra, một script chạy cục bộ với NODE_ENV=development vô tình ghi rác lên R2 production và gửi email thật vì cầu chì hộp cát chỉ chặn NODE_ENV === 'test'. Cuối cùng, ngay cả sau khi gọi queue.obliterate({ force: true }), vẫn còn sót 1 khóa ':de:<id>' trên Redis khi có dùng deduplication TTL. Cách sửa trọn vẹn là gì?",
            "options": [
              "Run FLUSHDB in afterEach() so every test starts completely blank, keep the sandbox guard checking only NODE_ENV === 'test' so local dev can test real production credentials easily, and close Queue before Worker so Redis drops remaining keys automatically.|||Chạy FLUSHDB trong afterEach() để mọi test luôn bắt đầu trắng tinh, giữ nguyên cầu chì chỉ kiểm NODE_ENV === 'test' để máy dev dễ thử bằng khóa production thật, và đóng Queue trước Worker để Redis tự xóa các khóa còn sót.",
              "Pass ioredis keyPrefix per test file while keeping BullMQ prefix unchanged, rely on queue.drain() alone to wipe all Redis state cleanly, and call process.exit(0) at the end of afterAll() so lingering open Redis sockets never hang CI runners.|||Truyền keyPrefix của ioredis cho từng tệp test trong khi giữ nguyên prefix của BullMQ, chỉ cần gọi queue.drain() là xóa sạch toàn bộ khóa Redis, và gọi process.exit(0) cuối afterAll() để socket Redis còn mở không làm treo CI.",
              "Force CI to run all suites serially with --concurrency=1 instead of isolating prefixes, delete ':de:*' keys manually with KEYS * inside afterEach(), and allow NODE_ENV=development to call real SMTP as long as the bookingId starts with 'TEST-'.|||Ép CI chạy tuần tự từng file bằng --concurrency=1 thay vì tách prefix, xóa khóa ':de:*' bằng lệnh KEYS * trong afterEach(), và cho phép NODE_ENV=development gọi SMTP thật miễn là bookingId bắt đầu bằng 'TEST-'.",
              "Give each suite a unique BullMQ prefix, tear down in order (worker.close -> qe.close -> obliterate({ force: true }) + removeDeduplicationKey(id) -> queue.close -> redis.quit), and default the Sandbox Guard to block external SMTP/R2 whenever NODE_ENV !== 'production'.|||Gán cho mỗi suite một BullMQ prefix riêng, dọn đúng thứ tự (worker.close -> qe.close -> obliterate({ force: true }) + removeDeduplicationKey(id) -> queue.close -> redis.quit), và đặt mặc định Cầu chì Hộp cát chặn SMTP/R2 thật với mọi NODE_ENV !== 'production'."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (verified in Lesson 9.1 Demo 3, Lab 9.5 Check 1 & Milestone 9, and cuongthai.com's 10/10/2026 incident):\n- Parallel isolation: sharing one queue/prefix caused 5 cross-stolen jobs in Lesson 9.1 Demo 3A1 (4 in Lab 9.5 Starter), and FLUSHDB wipes sibling suites mid-run. Assign each suite a unique BullMQ prefix (NEVER ioredis keyPrefix, which breaks BullMQ Lua scripts).\n- Deduplication key cleanup: queue.obliterate({ force: true }) alone leaves active ':de:<id>' TTL keys behind — also call queue.removeDeduplicationKey(id) (verified in Lab 9.5 Milestone 9 and Quiz 9.6 Check [5]).\n- Ordered teardown: close Worker -> QueueEvents -> Queue -> shared Redis client cleanly so open TCP handles never hang CI (do not hide leaks with process.exit(0)).\n- Default-safe Sandbox Guard: checking only NODE_ENV === 'test' leaves local development scripts exposed (cuongthai.com's 10/10/2026 incident dropped 98 test files onto production R2 and sent real emails). Block external production calls for EVERY NODE_ENV !== 'production'; for staging, point to each provider's dedicated sandbox environment, never real production keys.\n- Why B is the most tempting wrong option: developers often confuse ioredis keyPrefix with BullMQ's prefix option or mask unclosed sockets with process.exit(0).|||D đúng (đã kiểm chứng ở Bài 9.1 Demo 3, Lab 9.5 Check 1 & Mốc 9 và sự cố thật 10/10/2026 của cuongthai.com):\n- Cô lập chạy song song: dùng chung tên hàng đợi/prefix gây ăn nhầm 5 job ở Demo 3A1 Bài 9.1 (4 job ở Starter Lab 9.5), còn gọi FLUSHDB sẽ xóa bay dữ liệu suite đang chạy song song. Cấp cho mỗi suite một BullMQ prefix riêng (CẤM keyPrefix của ioredis vì làm vỡ script Lua của BullMQ).\n- Dọn khóa deduplication: riêng queue.obliterate({ force: true }) vẫn để sót khóa TTL ':de:<id>' — cần gọi thêm queue.removeDeduplicationKey(id) (kiểm chứng ở Mốc 9 Lab 9.5 và Kiểm nhanh [5] Bài 9.6).\n- Đóng theo thứ tự: đóng Worker -> QueueEvents -> Queue -> client Redis để không còn TCP socket mở làm treo CI (không che lỗi rò handle bằng process.exit(0)).\n- Cầu chì Hộp cát mặc định an toàn: chỉ chặn NODE_ENV === 'test' sẽ để lọt script dev cục bộ (vụ 10/10/2026 của cuongthai.com rơi 98 tệp rác lên R2 production và gửi email thật ra địa chỉ giả). Chặn mặc định với MỌI NODE_ENV !== 'production'; riêng staging nên dùng môi trường sandbox riêng của nhà cung cấp, không dùng khóa thật.\n- Vì sao B là phương án nhiễu hấp dẫn nhất: nhiều người nhầm keyPrefix của ioredis với tùy chọn prefix của BullMQ hoặc gọi process.exit(0) để che việc quên đóng socket worker."
          },
          {
            "question": "A POST /api/bookings request enqueues 'send-confirm' (retried twice due to SMTP 421), which then enqueues 'schedule-reminder'. The team wants correlation context to cross Redis automatically into Worker AsyncLocalStorage, wants a nightly cron fan-out of 10,000 jobs NOT to share one giant parent trace, and must reject malicious headers like X-Correlation-ID: 'ok\\r\\n{\"level\":\"info\",\"fake\":true}'. What is the right BullMQ 5 telemetry design?|||Một request POST /api/bookings đẩy job 'send-confirm' (thử lại 2 lượt do SMTP 421), rồi job đó đẩy tiếp 'schedule-reminder'. Đội muốn ngữ cảnh truy vết tự đi xuyên Redis vào AsyncLocalStorage của Worker, muốn một cron đêm fan-out 10.000 job KHÔNG dính chung một trace khổng lồ, và phải chặn header độc hại X-Correlation-ID: 'ok\\r\\n{\"level\":\"info\",\"fake\":true}'. Thiết kế telemetry chuẩn BullMQ 5 là gì?",
            "options": [
              "Validate X-Correlation-ID with a strict character whitelist (generating a fresh corr-... ID if invalid), keep one correlationId across the chain while updating causationId to the parent jobId and issuing a new executionId per attempt, pass a BullMQ telemetry adapter (with setSpanOnContext) so metadata persists in opts.tm, and set telemetry: { omitContext: true } (opts.omc) on the 10,000-job cron fan-out.|||Kiểm duyệt X-Correlation-ID bằng whitelist ký tự chặt (sinh mới corr-... nếu sai), giữ một correlationId xuyên chuỗi nhưng đổi causationId thành jobId của bước sinh và cấp executionId mới mỗi lượt retry, truyền adapter telemetry của BullMQ (có setSpanOnContext) để lưu ngữ cảnh vào opts.tm, và đặt telemetry: { omitContext: true } (opts.omc) cho cron fan-out 10.000 job.",
              "Trust the client's raw X-Correlation-ID header directly so browser logs match byte-for-byte, reuse the exact same executionId across all retry attempts so they merge in dashboards, and rely on Node.js AsyncLocalStorage to jump across Redis automatically without any BullMQ telemetry adapter or job.data.meta envelope.|||Tin tưởng nguyên văn header X-Correlation-ID từ client để khớp từng byte với log trình duyệt, tái sử dụng cùng một executionId cho mọi lượt retry để dashboard tự gộp, và dựa vào AsyncLocalStorage của Node.js tự nhảy xuyên qua Redis mà không cần adapter telemetry hay phong bì job.data.meta.",
              "Overwrite correlationId with each job's jobId at every hop so you do not need causationId, pass telemetry: { omitContext: true } on POST /api/bookings so Redis saves RAM on user requests, and keep full trace propagation enabled on the 10,000-job nightly cron fan-out so all 10,000 jobs attach to one single span tree.|||Ghi đè correlationId bằng jobId mới ở mỗi chặng để khỏi cần causationId, đặt telemetry: { omitContext: true } cho POST /api/bookings để tiết kiệm RAM Redis cho request người dùng, và bật truyền trace đầy đủ trên cron đêm 10.000 job để cả 10.000 job nối chung một cây span.",
              "Store correlationId inside a module-level global variable let currentCorrId = ... in the Worker process, omit setSpanOnContext() from the BullMQ 5 telemetry span mock because BullMQ never calls it, and put X-Correlation-ID into Redis key names so SCAN finds traces directly.|||Lưu correlationId trong một biến toàn cục cấp module let currentCorrId = ... trong tiến trình Worker, bỏ qua hàm setSpanOnContext() trong adapter telemetry BullMQ 5 vì BullMQ không gọi tới nó, và nhét X-Correlation-ID vào tên khóa Redis để dùng SCAN tìm trace."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (verified in Lesson 9.2 Demo 1, Lab 9.5 Check 2 & Stretch 1, and Quiz 9.6 Check [2]):\n- Header sanitization: raw X-Correlation-ID containing \\r\\n allows CRLF / Log Forging injection. Validate with a strict whitelist (e.g. /^[A-Za-z0-9._-]{4,64}$/) and generate a fresh 'corr-...' ID if invalid (Lesson 9.2 Demo 1 replaced a malicious header with 'corr-0b09d1d2b4d9').\n- Five distinct IDs: correlationId stays constant across HTTP -> send-confirm -> schedule-reminder; causationId points to the direct parent (HTTP requestId for job 1, then jobId '1' for follow-up job 5); executionId + attempt change on every retry so Attempt 1 (SMTP 421) and Attempt 2 stay distinct; workerId names the executing process.\n- BullMQ 5 native telemetry ('tm'): AsyncLocalStorage lives inside one Node process and NEVER jumps across Redis on its own. Passing a Telemetry adapter (whose Span implements setSpanOnContext(ctx), required in BullMQ 5.81.6 interfaces/telemetry.d.ts:193) writes context into Redis Hash opts.'tm' and restores it in the Worker (alsRestored=true).\n- Bulk cron opt-out ('omc'): on a 10,000-job cron fan-out, set telemetry: { omitContext: true } (writes 'omc':true without 'tm') so one parent trace does not explode into 10,000 linked spans (group them by batchId instead).\n- Why B is the most tempting wrong option: beginners often assume AsyncLocalStorage crosses network/Redis hops automatically or blindly log raw client headers.|||A đúng (đã kiểm chứng ở Bài 9.2 Demo 1, Lab 9.5 Check 2 & Thử thách 1 và Kiểm nhanh [2] Bài 9.6):\n- Lọc header chống Log Forging: tin nguyên văn X-Correlation-ID chứa \\r\\n sẽ bị tấn công chèn dòng log giả (CRLF). Kiểm duyệt bằng whitelist chặt (vd. /^[A-Za-z0-9._-]{4,64}$/), sai thì sinh mới 'corr-...' (Demo 1 Bài 9.2 đã thay header độc bằng 'corr-0b09d1d2b4d9').\n- Phân biệt 5 loại mã: correlationId giữ nguyên xuyên chuỗi HTTP -> send-confirm -> schedule-reminder; causationId ghi đúng mắt xích sinh trực tiếp (requestId cho job 1, rồi jobId '1' cho job nối tiếp 5); executionId + attempt đổi mới mỗi lượt retry để không trộn Lượt 1 (SMTP 421) với Lượt 2; workerId định danh tiến trình xử lý.\n- Cổng telemetry gốc BullMQ 5 ('tm'): AsyncLocalStorage chỉ sống trong một tiến trình Node, KHÔNG tự nhảy qua Redis. Truyền adapter Telemetry (Span bắt buộc có setSpanOnContext(ctx) — kiểm trong interfaces/telemetry.d.ts:193) giúp Queue.add() nén ngữ cảnh vào trường opts.'tm' và Worker khôi phục lại (alsRestored=true).\n- Ngắt ngữ cảnh cho cron hàng loạt ('omc'): với cron fan-out 10.000 job, đặt telemetry: { omitContext: true } (ghi 'omc':true, không ghi 'tm') để tránh làm nổ một cây trace thành 10.000 span con (gom nhóm bằng batchId).\n- Vì sao B là phương án nhiễu hấp dẫn nhất: người mới hay tưởng AsyncLocalStorage tự xuyên qua mạng/Redis hoặc vô tư ghi thẳng header thô từ client vào log."
          },
          {
            "question": "A worker running concurrency: 8 prints plain console.log() lines that leak full studentEmail and smtpPass, emits level='error' on attempt 1 of a transient SMTP 421 (and breaks maxAttempts math when attempts is omitted so job.opts.attempts === 0), and calls job.log() inside a loop without keepLogs, bloating Redis RAM. Later, an operator manually replays failed job 'dlq-job:1' (original correlationId 'corr-orig-909') under incident ticket INC-402. Which logging and replay design fixes every flaw?|||Một worker chạy concurrency: 8 in console.log() văn bản thường làm lộ nguyên studentEmail và smtpPass, bắn level='error' ngay ở lần thử đầu của lỗi tạm SMTP 421 (và tính sai maxAttempts khi bỏ trống attempts khiến job.opts.attempts === 0), đồng thời gọi job.log() trong vòng lặp không đặt keepLogs làm phình RAM Redis. Sau đó, người trực vận hành replay thủ công job lỗi 'dlq-job:1' (correlationId gốc 'corr-orig-909') theo phiếu sự cố INC-402. Thiết kế log và replay nào sửa đúng toàn bộ?",
            "options": [
              "Switch all worker logs from stdout into Redis job.log() without keepLogs so Bull Board acts as your permanent 90-day log archive, log every failed attempt at level='error' so on-call notices retries immediately, and drop 'corr-orig-909' during replay so old failures stay separate from INC-402.|||Chuyển toàn bộ log worker từ stdout sang job.log() trong Redis và bỏ trống keepLogs để Bull Board làm kho lưu log 90 ngày, ghi mọi lượt lỗi tạm ở mức level='error' để trực ca biết ngay có retry, và bỏ hẳn 'corr-orig-909' lúc replay để tách biệt lỗi cũ khỏi INC-402.",
              "Keep plain text console.log() prefixed with emoji, treat job.opts.attempts === 0 as 'unlimited retries' when computing willRetry, mask only passwords while logging full emails for easier support lookup, and reuse the exact old 'corr-orig-909' as the sole correlationId during replay with no incident ticket ID.|||Giữ console.log() chữ thường gắn thêm emoji, xem job.opts.attempts === 0 là 'thử lại vô hạn' khi tính willRetry, chỉ che mật khẩu còn giữ nguyên email cho dễ tra cứu hỗ trợ, và dùng lại đúng 'corr-orig-909' làm correlationId duy nhất lúc replay mà không cần mã phiếu sự cố.",
              "Emit structured NDJSON to stdout with all 5 IDs plus email masking and '[REDACTED]' secrets, compute maxAttempts = Math.max(1, job.opts.attempts || 1) logging retryable errors as 'warn' and only terminal failures as 'error', bound job.log() via keepLogs: N, and attach BOTH correlationId='replay-INC-402' AND originalCorrelationId='corr-orig-909' (causationId='dlq-job:1') on replay.|||Xuất NDJSON có cấu trúc ra stdout kèm đủ 5 mã, che email và thay bí mật bằng '[REDACTED]', tính maxAttempts = Math.max(1, job.opts.attempts || 1) chỉ log 'warn' cho lỗi còn retry và 'error' cho lỗi chết hẳn, chặn RAM job.log() bằng keepLogs: N, và gắn CẢ correlationId='replay-INC-402' LẪN originalCorrelationId='corr-orig-909' (causationId='dlq-job:1') khi replay.",
              "Write worker logs synchronously with fs.appendFileSync() to local disk, keep keepLogs: 0 because 0 disables Redis log retention automatically in addLog-2.lua, rely on AsyncLocalStorage inside worker.on('stalled') listeners without fetching the job, and pass correlationId only in HTTP headers rather than in SQLite/Postgres outbox_events.|||Ghi log worker đồng bộ bằng fs.appendFileSync() ra đĩa cục bộ, đặt keepLogs: 0 vì số 0 tự tắt lưu log trong addLog-2.lua, dựa vào AsyncLocalStorage ngay trong listener worker.on('stalled') mà không cần đọc job, và chỉ truyền correlationId qua HTTP header chứ không lưu vào bảng outbox_events."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (verified live in Lesson 9.2 Demos 2–3, Lab 9.5 Check 2, and Quiz 9.6 Check [2]):\n- Structured NDJSON + redaction: under concurrency: 8, plain console.log lines interleave unreadably. Print one JSON object per stdout line with all 5 IDs (correlationId, causationId, jobId, executionId/attempt, workerId), mask PII (e.g. 'c***@fpt.edu.vn'), and replace secrets with '[REDACTED]'.\n- attempts === 0 trap & log levels: when attempts is omitted, BullMQ stores job.opts.attempts = 0 in Redis (Check [2]: defaultAttempts=0), meaning 1 total run — NOT infinite retries! Normalize maxAttempts = Math.max(1, job.opts.attempts || 1); log transient retryable errors as 'warn' and reserve 'error' strictly for terminal failures (UnrecoverableError or attempts exhausted).\n- Bounded job.log() via keepLogs: job.log() pushes strings into Redis RAM ('bull:<q>:<id>:logs'), and addLog-2.lua only trims with LTRIM when keepLogs is positive (Lesson 9.2 Demo 2: keepLogs: 3 kept LLEN=3 after 12 writes; Check [2]: keepLogs: 2 kept LLEN=2 after 5 writes). Never use job.log() as a 90-day archive.\n- Outbox & FlowProducer: store correlation_id in outbox_events so an independent relay preserves the trace across FlowProducer parent/child jobs.\n- Manual DLQ replay (dual IDs): attach BOTH the new incident correlationId ('replay-INC-402') AND originalCorrelationId ('corr-orig-909') plus causationId ('dlq-job:1') so engineers can search either the replay batch or the original outage.\n- Out-of-processor listeners: worker.on('stalled') runs outside AsyncLocalStorage, so look up correlationId via queue.getJob(jobId).\n- Why B is the most tempting wrong option: many developers mistake attempts === 0 for infinite retries or keep only one correlationId during replay, losing either incident grouping or origin linkage.|||C đúng (đã kiểm chứng chạy thật ở Bài 9.2 Demo 2–3, Lab 9.5 Check 2 và Kiểm nhanh [2] Bài 9.6):\n- NDJSON có cấu trúc & che bí mật: khi concurrency: 8, các dòng console.log thường đan xen rất khó lọc. Xuất mỗi dòng một JSON ra stdout kèm đủ 5 mã (correlationId, causationId, jobId, executionId/attempt, workerId), che PII ('c***@fpt.edu.vn') và thay mật khẩu/token bằng '[REDACTED]'.\n- Bẫy attempts === 0 & mức log: khi bỏ trống attempts, BullMQ lưu job.opts.attempts = 0 trong Redis (Kiểm nhanh [2]: defaultAttempts=0), nghĩa là chạy đúng 1 lần chứ KHÔNG phải thử vô hạn! Chuẩn hóa maxAttempts = Math.max(1, job.opts.attempts || 1); log 'warn' cho lỗi tạm còn retry và chỉ log 'error' cho lỗi chết hẳn (UnrecoverableError hoặc hết lượt).\n- Chặn RAM job.log() bằng keepLogs: job.log() đẩy thẳng chuỗi vào RAM Redis ('bull:<q>:<id>:logs'), và addLog-2.lua chỉ cắt bằng LTRIM khi keepLogs dương (Demo 2 Bài 9.2: keepLogs: 3 giữ LLEN=3 sau 12 lần ghi; Kiểm nhanh [2]: keepLogs: 2 giữ LLEN=2 sau 5 lần ghi). Không biến job.log() thành kho log 90 ngày.\n- Outbox & FlowProducer: lưu correlation_id vào bảng outbox_events để relay độc lập giữ mạch dấu vết qua cây job cha/con.\n- Replay DLQ thủ công (giữ 2 mã): gắn CẢ correlationId mới ('replay-INC-402') LẪN originalCorrelationId ('corr-orig-909') + causationId ('dlq-job:1') để tra được cả đợt replay lẫn sự cố gốc.\n- Listener ngoài processor: worker.on('stalled') không nằm trong AsyncLocalStorage nên phải tra correlationId qua queue.getJob(jobId).\n- Vì sao B là phương án nhiễu hấp dẫn nhất: nhiều người tưởng attempts === 0 là thử lại vô hạn hoặc chỉ giữ một mã khi replay khiến đứt mất một đầu dấu vết."
          },
          {
            "question": "An alert fires because queue 'labflow-email' has grown to thousands of jobs. An on-call engineer is about to 5x the worker containers immediately or run queue.drain() to clear the backlog. Before touching anything, you run the 60-second read-only triage script across four separate clusters and observe: (A) isPaused()=true, paused=600; (B) getWorkersCount()=0, waiting=800; (C) getRateLimitTtl()=2848, waiting=500; (D) waiting=0, delayed=1200 with delayed samples all showing failedReason='SMTP 421'. Which diagnosis and action plan is correct?|||Cảnh báo nổ vì hàng đợi 'labflow-email' phình lên hàng nghìn job. Một kỹ sư trực ca định tăng gấp 5 số container worker ngay hoặc gọi queue.drain() cho gọn hàng. Trước khi đụng vào hệ thống, bạn chạy script khám chỉ-đọc 60 giây đầu trên bốn cụm sự cố khác nhau và thấy: (A) isPaused()=true, paused=600; (B) getWorkersCount()=0, waiting=800; (C) getRateLimitTtl()=2848, waiting=500; (D) waiting=0, delayed=1200 với mẫu getDelayed toàn failedReason='SMTP 421'. Chẩn đoán và hướng xử lý nào đúng?",
            "options": [
              "Never blindly 5x workers or call queue.drain() (which deletes real jobs): A is QUEUE_PAUSED (check downstream, then queue.resume()); B is NO_ACTIVE_WORKERS (check crash/OOM exit 137 logs and restart); C is RATE_LIMITED (respect API quota); D is RETRY_STORM (stabilize SMTP first).|||Không tăng gấp 5 worker mù quáng hay gọi queue.drain() (xóa sạch job thật): A là QUEUE_PAUSED (kiểm đích rồi queue.resume()); B là NO_ACTIVE_WORKERS (soi log crash/exit 137 rồi bật lại); C là RATE_LIMITED (kiểm hạn mức API); D là RETRY_STORM (ổn định SMTP trước).",
              "Scale workers 5x across all four clusters right away because extra worker replicas automatically clear paused flags in A, bypass Redis global rate-limit TTLs in C, and drain SMTP 421 retries 5x faster in D without overloading the downstream email provider.|||Tăng gấp 5 số worker cho cả bốn cụm ngay vì tăng replica sẽ tự gỡ trạng thái paused ở A, tự vượt qua khóa TTL rate-limit toàn cục trên Redis ở C, và chạy xong bão retry SMTP 421 nhanh gấp 5 lần ở D mà không gây quá tải cho máy chủ email đích.",
              "Run queue.drain(true) across A, B, C, and D first so the queue-depth chart drops to zero within seconds, because BullMQ's queue.drain(true) safely snapshots waiting, paused, and delayed jobs into a persistent backup key before clearing Redis.|||Chạy queue.drain(true) trên cả A, B, C và D trước để biểu đồ tồn đọng tụt về 0 sau vài giây, vì queue.drain(true) của BullMQ tự sao lưu toàn bộ job waiting, paused và delayed vào một khóa dự phòng bền vững trước khi dọn sạch khỏi Redis.",
              "Treat C as healthy because getRateLimitTtl() returns -2 when a queue is actively rate-limited and positive milliseconds when idle, and treat D as normal scheduled reminders because failed jobs waiting for retry backoff never sit in BullMQ's delayed set.|||Xem C là khỏe vì getRateLimitTtl() trả -2 khi hàng đợi đang bị bóp tốc độ còn số mili-giây dương nghĩa là đang rảnh, và xem D là job nhắc lịch bình thường vì job lỗi đang chờ backoff thử lại không bao giờ nằm trong tập delayed của BullMQ."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right (verified live in Lesson 9.3 Demo 1, Lab 9.5 Check 3, and Quiz 9.6 Check [3]):\n- 60-second read-only triage order (what each label means):\n  • QUEUE_PAUSED (A: isPaused()=true): someone paused the queue, so workers stay idle — verify downstream health, then call queue.resume().\n  • NO_ACTIVE_WORKERS (B: getWorkersCount()=0): zero workers are connected (crashed or OOM exit 137) — inspect container logs and restart workers.\n  • RATE_LIMITED (C: getRateLimitTtl()=2848 ms): queue hit its global rate limit (note: -2 means NOT rate-limited; positive ms means actively throttled) — respect API quota.\n  • RETRY_STORM (D: delayed=1200 with failedReason='SMTP 421'): downstream SMTP is failing, so BullMQ places retrying jobs waiting for backoff inside 'delayed' — stabilize SMTP first.\n  • Only after ruling out those 4 do you inspect stuck 'active' jobs (old processedOn) or inflow > drain rate.\n- Why blind 5x scaling fails: extra replicas cannot unpause A or bypass Redis global rate limit C, and in D they amplify load and finish killing SMTP/DB.\n- Why queue.drain() is dangerous: it permanently DELETES waiting/paused jobs (and delayed if delayed=true) with NO backup.\n- Why B is the most tempting wrong option: under incident pressure, engineers reflexively scale replicas before running read-only checks.|||A đúng (đã kiểm chứng chạy thật ở Bài 9.3 Demo 1, Lab 9.5 Check 3 và Kiểm nhanh [3] Bài 9.6):\n- Thứ tự khám chỉ-đọc 60 giây đầu (ý nghĩa từng nhãn):\n  • QUEUE_PAUSED (A: isPaused()=true): hàng đợi đang bị tạm dừng nên worker ngồi chờ — kiểm dịch vụ đích rồi mới queue.resume().\n  • NO_ACTIVE_WORKERS (B: getWorkersCount()=0): không còn worker nào kết nối (đã sập hoặc OOM exit 137) — soi log container rồi bật lại.\n  • RATE_LIMITED (C: getRateLimitTtl()=2848 ms): hàng đợi đang bị kìm tốc độ toàn cục (lưu ý: -2 là KHÔNG bị bóp; số ms dương là đang bị rate-limit) — tôn trọng hạn mức API.\n  • RETRY_STORM (D: delayed=1200 toàn failedReason='SMTP 421'): dịch vụ SMTP đích đang ốm nên BullMQ đẩy các job chờ backoff thử lại vào chính tập 'delayed' — ổn định SMTP trước.\n  • Sau khi loại trừ 4 nhánh trên mới soi job 'active' treo quá lâu (processedOn cũ) hoặc tốc độ vào vượt sức xả.\n- Vì sao tăng 5x worker mù quáng là sai: thêm replica vô tác dụng ở A và C, còn ở D sẽ bồi thêm tải làm sập hẳn SMTP/CSDL.\n- Vì sao queue.drain() nguy hiểm: nó XÓA VĨNH VIỄN toàn bộ job waiting/paused (và cả delayed nếu truyền true) mà không sao lưu đi đâu cả.\n- Vì sao B là phương án nhiễu hấp dẫn nhất: dưới áp lực trực ca, nhiều người có phản xạ tăng vội số replica trước khi khám chỉ-đọc."
          },
          {
            "question": "Customers report receiving two confirmation emails for the same booking. Forensics across the sent ledger and Redis show: Case X has the same jobId='confirm-BK-02', both sends logged attempt=1, and queue.getJob('confirm-BK-02') returns null (inRedis=false); Case Y has the same jobId='confirm-BK-04', both sends logged attempt=1 on two different workers, inRedis=true, and stalledCounter=1. Meanwhile, another Redis instance running maxmemory-policy noeviction hits OOM rejecting queue.add(), while holding 5 VIP waiting jobs, 45 completed jobs, 12 failed jobs, and a bloated :events stream. Which diagnosis and OOM rescue order are right?|||Khách báo nhận hai email xác nhận cho cùng một lịch đặt. Đối chiếu sổ gửi với Redis thấy: Ca X có cùng jobId='confirm-BK-02', cả hai lượt ghi attempt=1 và queue.getJob('confirm-BK-02') trả null (inRedis=false); Ca Y có cùng jobId='confirm-BK-04', cả hai lượt ghi attempt=1 trên hai worker khác nhau, inRedis=true và stalledCounter=1. Cùng lúc đó, một Redis khác chạy maxmemory-policy noeviction chạm OOM từ chối queue.add(), bên trong đang giữ 5 job VIP ở waiting, 45 job completed, 12 job failed và stream :events phình to. Chẩn đoán và thứ tự giải cứu OOM nào đúng?",
            "options": [
              "Both Case X and Case Y are producer double-click bugs on the frontend form; for Redis OOM, run KEYS * to inspect big keys immediately, then run FLUSHDB and switch maxmemory-policy to allkeys-lru so queue.add() never throws OOM errors again.|||Cả Ca X và Ca Y đều là lỗi producer do người dùng bấm gửi hai lần trên giao diện; còn với Redis OOM, chạy ngay KEYS * để liệt kê khóa lớn rồi chạy FLUSHDB kèm đổi maxmemory-policy sang allkeys-lru để queue.add() không bao giờ báo OOM nữa.",
              "Case X is stalled re-execution (inRedis=false proves the lock expired) and Case Y is retry-without-idempotency; for Redis OOM, call queue.clean(0, 1000, 'failed') BEFORE saving any snapshot and run queue.drain() to free waiting memory first.|||Ca X là stalled chạy lại (inRedis=false chứng tỏ lock đã hết hạn), còn Ca Y là retry thiếu idempotency; với Redis OOM, gọi queue.clean(0, 1000, 'failed') TRƯỚC khi chụp snapshot rồi gọi queue.drain() để giải phóng RAM của waiting trước.",
              "Case X is DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE and Case Y is STALLED_REEXECUTION (guard with claim-first DB PRIMARY KEY / provider key); for OOM, run SCAN + MEMORY USAGE, snapshot failed jobs FIRST, then clean completed, trimEvents, and clean failed while keeping all 5 waiting VIPs.|||Ca X là DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE và Ca Y là STALLED_REEXECUTION (chặn bằng claim-first PRIMARY KEY CSDL / provider key); với OOM, soi bằng SCAN + MEMORY USAGE, ghi snapshot failed TRƯỚC, rồi clean completed, trimEvents và clean failed để giữ nguyên 5 VIP ở waiting.",
              "Case X and Case Y are both fixed permanently by raising lockDuration to 600000ms and keeping removeOnComplete: true without database constraints; for OOM, queue.removeOrphanedJobs() is BullMQ's primary routine cleaner that safely frees all waiting and completed memory.|||Cả Ca X lẫn Ca Y đều trị dứt điểm bằng cách tăng lockDuration lên 600000ms và bật removeOnComplete: true không cần ràng buộc CSDL; còn với OOM, queue.removeOrphanedJobs() là lệnh dọn định kỳ chính của BullMQ để giải phóng sạch RAM waiting và completed."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right (verified live in Lesson 9.3 Demos 2–3, Lab 9.5 Checks 3–4, and Quiz 9.6 Check [4]):\n- 4-culprit duplicate forensics (plain meaning + Redis/DB signature):\n  • PRODUCER_DOUBLE_ENQUEUE: the sender pushed the same action twice (double-click / API retry) -> multiple distinct jobIds in the sent ledger.\n  • DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE (Case X): job #1 finished and removeOnComplete: true immediately erased its hash from Redis, so a later duplicate with the same jobId ran as brand new -> same jobId, both attempt=1, inRedis=false.\n  • RETRY_WITHOUT_IDEMPOTENCY: the worker sent the email/charge then threw before finishing, so BullMQ retried and executed the side effect again -> same jobId, inRedis=true, attemptsMade >= 2.\n  • STALLED_REEXECUTION (Case Y): worker #1 lost its Redis lock mid-job (crashed, CPU-blocked, or network-stalled past lockDuration), so BullMQ marked it stalled and another worker picked it up and ran it again -> same jobId, inRedis=true, stalledCounter >= 1 across two workers.\n- Guardrail & trade-off: a claim-first DB PRIMARY KEY blocks duplicates across all 4 culprits (trade-off: crashing between DB claim and external send becomes at-most-once, so external calls should pair with a provider idempotency key or sending->sent reconciliation).\n- Redis noeviction OOM rescue: NEVER run KEYS * (blocks single-threaded Redis, stalling workers), FLUSHDB (wipes the 5 VIP waiting jobs), or switch to allkeys-lru (silently drops future jobs). Audit read-only via SCAN + MEMORY USAGE, export the 12 failed jobs to a JSON snapshot FIRST, then clean completed, trimEvents(), and clean failed (or UNLINK garbage keys if 100% locked). In Lesson 9.3 Demo 3 this cut RAM 3561.3 -> 2152.3 KB while delivering 6/6 VIPs (Lab 9.5 Check 4: 3557.1 -> 2027 KB, 6/6 VIPs).\n- removeOrphanedJobs() note: per BullMQ 5.81.6 queue.d.ts, this is a rare one-off helper for a v5.66.6 regression, NOT a routine cleaner.\n- Why B is the most tempting wrong option: it swaps the forensics labels and deletes failed/waiting jobs before snapshotting, destroying real data.|||C đúng (đã kiểm chứng chạy thật ở Bài 9.3 Demo 2–3, Lab 9.5 Check 3–4 và Kiểm nhanh [4] Bài 9.6):\n- Khám nghiệm 4 thủ phạm job trùng (nghĩa đời thường + dấu vết Redis/CSDL):\n  • PRODUCER_DOUBLE_ENQUEUE: đầu gửi đẩy cùng một việc hai lần (bấm đúp / API retry) -> sổ gửi có nhiều jobId khác nhau.\n  • DEDUP_LOST_AFTER_REMOVE_ON_COMPLETE (Ca X): job lượt 1 xong đã bị removeOnComplete: true xóa mất khóa trong Redis nên lượt trùng sau cùng jobId tưởng là job mới và chạy lại -> cùng jobId, đều attempt=1, inRedis=false.\n  • RETRY_WITHOUT_IDEMPOTENCY: worker gửi email/trừ tiền xong rồi mới văng lỗi trước lúc báo hoàn tất nên BullMQ retry và chạy tác vụ lần hai -> cùng jobId, inRedis=true, attemptsMade >= 2.\n  • STALLED_REEXECUTION (Ca Y): worker giữ job mất khóa lock giữa chừng (sập tiến trình, kẹt CPU hay đứt mạng quá lockDuration) nên BullMQ coi là stalled và giao cho worker khác nhặt chạy lại -> cùng jobId, inRedis=true, stalledCounter >= 1 giữa hai worker.\n- Cách chặn & đánh đổi: chốt claim-first bằng PRIMARY KEY CSDL chặn trùng cho cả 4 thủ phạm (đánh đổi: sập giữa lúc claim và lúc gửi sẽ thành at-most-once, nên tác động ra ngoài cần ghép provider idempotency key hoặc trạng thái sending->sent + đối soát).\n- Giải cứu Redis OOM dưới noeviction: CẤM KEYS * (khóa cứng đơn luồng Redis gây stalled), CẤM FLUSHDB (xóa bay 5 VIP ở waiting) và CẤM đổi sang allkeys-lru (mất âm thầm job sau này). Soi chỉ-đọc bằng SCAN + MEMORY USAGE, xuất 12 job failed ra tệp snapshot JSON TRƯỚC, rồi mới clean completed, trimEvents() và clean failed (hoặc UNLINK khóa rác nếu kẹt 100%). Demo 3 Bài 9.3 hạ RAM từ 3561,3 xuống 2152,3 KB mà chạy trọn 6/6 VIP (Lab 9.5 Check 4: 3557,1 -> 2027 KB, 6/6 VIP).\n- Lưu ý removeOrphanedJobs(): theo queue.d.ts BullMQ 5.81.6, đây chỉ là công cụ hiếm trị lỗi hồi quy v5.66.6, KHÔNG phải lệnh dọn định kỳ.\n- Vì sao B là phương án nhiễu hấp dẫn nhất: tráo nhãn thủ phạm và xóa failed trước khi chụp snapshot hoặc drain waiting sẽ hủy dữ liệu thật."
          },
          {
            "question": "In a Node.js backend interview, a candidate makes three claims about BullMQ 5: (1) 'Setting jobId alongside removeOnComplete: true deduplicates duplicate requests for 5 minutes while keeping Redis lean'; (2) 'Setting lockDuration: 5000 automatically times out and cancels a stuck async fetch() after 5 seconds'; and (3) 'All errors — including malformed email syntax — should retry 5 times with exponential backoff to be safe'. Which interviewer rebuttal is completely accurate?|||Trong buổi phỏng vấn backend Node.js, một ứng viên phát biểu ba ý về BullMQ 5: (1) 'Đặt jobId kèm removeOnComplete: true là đủ chống trùng trong 5 phút mà vẫn giữ Redis nhẹ'; (2) 'Đặt lockDuration: 5000 sẽ tự cắt timeout và hủy lời gọi fetch() bất đồng bộ bị treo quá 5 giây'; và (3) 'Mọi lỗi — kể cả email sai cú pháp — cứ cho retry 5 lần bằng exponential backoff cho chắc'. Lời phản biện nào của phỏng vấn viên là hoàn toàn chính xác?",
            "options": [
              "Claims (1) and (2) are both valid in BullMQ 5 because jobId keeps a 5-minute shadow TTL and lockDuration aborts slow promises; only claim (3) is wrong because BullMQ automatically classifies any Error message containing '400' or 'invalid' as UnrecoverableError.|||Ý (1) và (2) đều đúng trong BullMQ 5 vì jobId giữ một TTL ẩn 5 phút còn lockDuration tự hủy promise chậm; chỉ ý (3) sai vì BullMQ tự phân loại mọi Error có chữ '400' hoặc 'invalid' thành UnrecoverableError mà không cần ném tường minh.",
              "All three are traps: (1) removeOnComplete: true wipes jobId dedup immediately (use deduplication: { id, ttl } + consumer idempotency); (2) lockDuration auto-renews during async I/O and is NOT a timeout (use AbortSignal.timeout); (3) throw UnrecoverableError for poison/4xx inputs (attemptsMade=1).|||Cả ba đều là bẫy: (1) removeOnComplete: true xóa ngay dedup jobId (dùng deduplication: { id, ttl } + consumer idempotency); (2) lockDuration tự gia hạn khi chạy I/O async chứ KHÔNG cắt timeout (dùng AbortSignal.timeout); (3) ném UnrecoverableError cho lỗi độc/4xx (attemptsMade=1).",
              "Claim (1) is false because BullMQ 5 removed the jobId option completely in favor of random UUIDs; claim (2) is fixed by lowering stalledInterval to 100ms so BullMQ terminates hanging HTTP sockets; and claim (3) is best practice because retrying invalid emails costs negligible RAM.|||Ý (1) sai vì BullMQ 5 đã xóa bỏ hoàn toàn tùy chọn jobId để dùng UUID ngẫu nhiên; ý (2) chỉ cần hạ stalledInterval xuống 100ms là BullMQ tự ngắt socket HTTP đang treo; còn ý (3) là thông lệ tốt vì retry email sai cú pháp tốn rất ít RAM Redis.",
              "Claim (1) works reliably as long as priority: 1 is also set on queue.add(); claim (2) times out slow async fetch() calls whenever lockRenewTime is set smaller than lockDuration; and for claim (3), BullMQ computes exponential backoff as delay * attemptsMade so attempt 3 waits 3x delay.|||Ý (1) chạy ổn miễn là gắn thêm priority: 1 trên queue.add(); ý (2) cắt timeout tốt cho async fetch() hễ đặt lockRenewTime nhỏ hơn lockDuration; còn ở ý (3), BullMQ tính exponential backoff theo công thức delay * attemptsMade nên lượt 3 chờ gấp 3 lần delay."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right (all three traps proved live in Lesson 9.4 Demo 1, Lab 9.5 Check 5, and Quiz 9.6 Check [5]):\n- Trap 1 — jobId + removeOnComplete: true: as soon as Run 1 finishes, BullMQ deletes the job hash, so Run 2 with the same jobId runs again (Lesson 9.4 TRAP_A1: totalRuns=2; Check [4]: rmTrueHandlerRuns=2). Use deduplication: { id, ttl } (renamed from 'debounce' in BullMQ 5) to block duplicates over a TTL window (Check [5]: dedupTtlRuns=1), AND keep consumer idempotency for crashes/retries.\n- Trap 2 — lockDuration is NOT a job timeout: during slow async fetch(), Node's event loop stays free and BullMQ auto-renews the lock every lockRenewTime (default 15s for 30s lockDuration), so a 600ms async job under lockDuration=250ms finishes with stalled=0 (Check [5]: lockDurationNoTimeout=true). Only a dead worker (SIGKILL) or a CPU-blocking loop causes stalled recovery. Wire AbortSignal.timeout(ms) / AbortController yourself.\n- Trap 3 — poison messages: BullMQ does NOT auto-classify generic Error strings; explicitly throw UnrecoverableError so invalid 4xx inputs stop at attemptsMade=1 (TRAP_C2), reserving exponential backoff (Math.round(Math.pow(2, attemptsMade - 1) * delay) in classes/backoffs.js) for transient errors like SMTP 421/429/503.\n- Why D is the most tempting wrong option: candidates often misunderstand lockRenewTime (thinking renewal triggers timeouts when it prevents them!) and confuse linear backoff (delay * attemptsMade) with exponential backoff.|||B đúng (cả ba bẫy đều đã chứng minh chạy thật ở Bài 9.4 Demo 1, Lab 9.5 Check 5 và Kiểm nhanh [5] Bài 9.6):\n- Bẫy 1 — jobId + removeOnComplete: true: vừa xong Lượt 1 là BullMQ xóa mất job hash, nên Lượt 2 đẩy cùng jobId vẫn chạy lại bình thường (Bài 9.4 TRAP_A1: totalRuns=2; Kiểm nhanh [4]: rmTrueHandlerRuns=2). Dùng deduplication: { id, ttl } (đổi tên từ 'debounce' ở BullMQ 5) để chặn trùng trong cửa sổ TTL (Kiểm nhanh [5]: dedupTtlRuns=1), ĐỒNG THỜI giữ consumer idempotency khi sập/retry.\n- Bẫy 2 — lockDuration KHÔNG phải job timeout: khi gọi async fetch() chậm, event loop vẫn rảnh nên BullMQ tự gia hạn lock mỗi lockRenewTime (mặc định 15s cho lockDuration 30s); job async 600ms dưới lockDuration=250ms vẫn xong êm với stalled=0 (Kiểm nhanh [5]: lockDurationNoTimeout=true). Chỉ khi worker chết hẳn (SIGKILL) hoặc kẹt CPU đơ event loop mới thành stalled. Phải tự gắn AbortSignal.timeout(ms) / AbortController.\n- Bẫy 3 — thông điệp độc: BullMQ KHÔNG tự phân loại chuỗi Error thường; phải ném tường minh UnrecoverableError để dữ liệu hỏng dừng ngay ở attemptsMade=1 (TRAP_C2), chỉ dành exponential backoff (Math.round(Math.pow(2, attemptsMade - 1) * delay) trong classes/backoffs.js) cho lỗi tạm như SMTP 421/429/503.\n- Vì sao D là phương án nhiễu hấp dẫn nhất: ứng viên hay hiểu ngược lockRenewTime (tưởng gia hạn giúp cắt timeout trong khi nó làm điều ngược lại!) và nhầm backoff tuyến tính (delay * attemptsMade) với hàm mũ."
          },
          {
            "question": "On a whiteboard interview, you design LabFlow's email pipeline for 10,000 bookings/hour (avg 2.78/s, 5x peak 13.89/s, SMTP latency W = 0.12s, provider cap = 20 req/s) using Transactional Outbox + BullMQ 5. Two failures happen at once: Relay 1 enqueues 'outbox-1' and crashes right before UPDATE published_at, AND Worker 1 sends the email then throws before returning. Which statement gets BOTH the Outbox/Idempotency design AND the whiteboard sizing/rate-limit math right?|||Trên bảng trắng phỏng vấn, bạn thiết kế đường ống gửi email cho LabFlow ở mức 10.000 bookings/giờ (TB 2,78/s, đỉnh 5× là 13,89/s, độ trễ SMTP W = 0,12s, trần nhà cung cấp = 20 req/s) dùng Transactional Outbox + BullMQ 5. Hai lỗi xảy ra cùng lúc: Relay 1 vừa đẩy 'outbox-1' xong thì sập ngay trước lệnh UPDATE published_at, VÀ Worker 1 gửi xong email rồi văng lỗi trước lúc trả về. Phát biểu nào ĐÚNG cả về thiết kế Outbox/Idempotency LẪN phép tính công suất và limiter?",
            "options": [
              "Transactional Outbox guarantees strict end-to-end exactly-once execution inside the worker so no provider idempotency key is needed; Little's Law requires at least 20 concurrent workers for peak load; and drain time after a 10-minute outage equals backlog / 20 because new traffic pauses during recovery.|||Transactional Outbox đảm bảo thực thi đúng-một-lần (exactly-once) tuyệt đối trong worker nên không cần provider idempotency key; định luật Little đòi tối thiểu 20 worker chạy song song ở giờ đỉnh; và thời gian xả sau sự cố 10 phút bằng backlog / 20 vì tải mới tự tạm dừng lúc hồi phục.",
              "To prevent Relay 1 from ever duplicating jobs, drop the SQL transaction and call queue.add() before prisma.booking.create(); then raise Worker concurrency to 8 WITHOUT a BullMQ limiter because BullMQ automatically inspects HTTP 429 headers and throttles itself to exactly 20 req/s.|||Để Relay 1 không bao giờ đẩy trùng, hãy bỏ transaction SQL và gọi queue.add() trước prisma.booking.create(); sau đó tăng Worker concurrency lên 8 KHÔNG CẦN limiter vì BullMQ tự đọc header HTTP 429 và tự kìm tốc độ về đúng 20 req/s.",
              "Write bookings to PostgreSQL and outbox rows to Redis Streams inside one distributed 2PC transaction, estimate Redis RAM assuming 100 bytes per job hash without checking MEMORY USAGE, and divide peak backlog by arrival rate (backlog / 13.89) to compute exact recovery duration.|||Lưu bookings vào PostgreSQL và bản ghi outbox vào Redis Streams trong cùng một giao dịch 2PC phân tán, ước lượng RAM Redis bằng 100 byte mỗi job hash mà không cần đo MEMORY USAGE, và chia backlog giờ đỉnh cho tốc độ đến (backlog / 13,89) để ra thời gian xả.",
              "Outbox Relay is still at-least-once, so attach a deterministic Provider Idempotency Key + ledger (3 runs -> 1 real send); Little's Law gives min concurrency ceil(13.89 * 0.12) = 2 at peak (3 at cap); pair concurrency with Worker limiter: { max, duration }; and compute drain time via net rate backlog / (cap - arrival).|||Outbox Relay vẫn là at-least-once, nên phải gắn Provider Idempotency Key cố định + ledger (3 lượt -> 1 lần gửi thật); Little's Law cho concurrency tối thiểu ceil(13,89 * 0,12) = 2 ở đỉnh (3 ở trần); ghép concurrency với Worker limiter: { max, duration }; và tính xả theo tốc độ ròng backlog / (cap - arrival)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right (verified live in Lesson 9.4 Demos 2–3 and Lab 9.5 Check 5 & Milestone 9):\n- Outbox prevents LOSS, not duplicates: committing booking + outbox_events in one SQL transaction fixes dual-write loss, but delivery is still at-least-once — when Relay 1 crashes before UPDATE published_at (even with FOR UPDATE SKIP LOCKED) and Worker 1 throws after calling SMTP, the handler runs multiple times (Lesson 9.4 Demo 2: workerExecutions=3, providerApiCalls=3).\n- Provider Idempotency Key + ledger: send a deterministic Idempotency-Key header (Stripe 2017 pattern) and record receipts in your ledger so 3 worker executions still produce exactly 1 real send (actualSends=1, idempotentHits=2).\n- Little's Law (L = lambda * W): minimum concurrency is ceil(13.89 * 0.12) = 2 at 5x peak, and ceil(20 * 0.12) = 3 at the 20 req/s provider cap.\n- Concurrency + Worker limiter: raising concurrency to 8 WITHOUT a BullMQ limiter triggers HTTP 429 storms (Demo 3B: 10/15 rejected429; Lab 9.5 Starter: 8/12 rejected429). Pairing concurrency=8 with Worker limiter: { max, duration } delivered 15/15 HTTP 200 with 0 rejected429.\n- Net drain rate & RAM sizing: new bookings keep arriving during recovery, so divide backlog by (cap - arrival), NOT cap! Avg 10-min backlog 1667 drains in 1667 / (20 - 2.78) = 96.8s; 5x peak backlog 8334 takes 8334 / (20 - 13.89) = 1363.7s (~22.7 min) and ~12.21 MB RAM at 1536 B/job (measured single hash via MEMORY USAGE = 766 B).\n- Why A is the most tempting wrong option: candidates routinely claim Transactional Outbox gives end-to-end 'exactly-once' or forget to subtract incoming arrival rate when estimating backlog recovery time.|||D đúng (đã kiểm chứng chạy thật ở Bài 9.4 Demo 2–3 và Lab 9.5 Check 5 & Mốc 9):\n- Outbox chống MẤT, không chống trùng: commit nguyên tử bookings + outbox_events giải quyết lỗi ghi hai nơi (dual-write), nhưng đường ống vẫn là at-least-once — khi Relay 1 sập trước UPDATE published_at (dù có FOR UPDATE SKIP LOCKED) và Worker 1 văng lỗi sau khi gọi SMTP, handler vẫn chạy nhiều lượt (Demo 2 Bài 9.4: workerExecutions=3, providerApiCalls=3).\n- Provider Idempotency Key + sổ ledger: gửi kèm header Idempotency-Key cố định (thiết kế Stripe 2017) và lưu biên nhận vào ledger để 3 lượt chạy vẫn chỉ gửi thật đúng 1 email (actualSends=1, idempotentHits=2).\n- Định luật Little (L = lambda * W): concurrency tối thiểu ở giờ đỉnh 5x là ceil(13,89 * 0,12) = 2, và ở trần nhà cung cấp 20 req/s là ceil(20 * 0,12) = 3.\n- Concurrency + Worker limiter: tăng concurrency lên 8 mà KHÔNG gắn BullMQ limiter sẽ dính bão 429 (Demo 3B: 10/15 lỗi 429; Starter Lab 9.5: 8/12 lỗi 429). Ghép concurrency=8 với Worker limiter: { max, duration } đạt 15/15 HTTP 200, 0 lỗi 429.\n- Tốc độ xả ròng & RAM: trong lúc xả backlog của sự cố 10 phút thì đơn mới vẫn đổ vào liên tục, nên phải chia cho (cap - arrival), KHÔNG chia cho cap! Backlog tải TB 1667 xả trong 1667 / (20 - 2,78) = 96,8s; backlog đỉnh 5x là 8334 mất 8334 / (20 - 13,89) = 1363,7s (~22,7 phút) và khoảng 12,21 MB RAM ở mức 1536 B/job (đo 1 hash thật bằng MEMORY USAGE = 766 B).\n- Vì sao A là phương án nhiễu hấp dẫn nhất: ứng viên rất hay khẳng định Transactional Outbox cho 'exactly-once' đầu cuối hoặc quên trừ tốc độ tải mới đổ vào khi tính thời gian xả tồn đọng."
          }
        ]
      },
    },
  ],
};
