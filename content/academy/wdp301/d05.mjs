/**
 * WDP301 — chương 5 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-WDP301) 2026-12-07T04:42.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 5,
  lessons: [
    {
      title: "5.2 — Self-testing & integrating: unit tests, API tests, test cases & bug log|||5.2 — Tự kiểm & tích hợp: unit test, test API, test case & nhật ký lỗi",
      slug: "wdp301-d5-2-tu-kiem-tich-hop",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Áp dụng kim tự tháp kiểm thử cho đồ án WDP301: viết unit test bằng node:test, test API Express trong tiến trình, lập bảng test case có truy vết, mở bug GitLab và tích hợp hằng ngày.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 5 · Lesson 5.2 · Iteration 2–3 (FLM Sessions 11–16, 23–28, 35–40 · CLO2, CLO3, CLO4)</span>
<h2>Self-testing and integrating: unit tests, API tests, test cases and the bug log</h2>
<p class="lead">Writing code that works once on your laptop is only half of the job in a 3–5 person WDP301 team. The Construction iterations in the syllabus follow the recurring four-step practice rhythm: <strong>design, code, self-test, integrate</strong>. In this lesson you will apply the testing pyramid, write real automated unit tests with Node's built-in <code>node:test</code>, run in-process Express API tests covering happy, error, boundary and duplicate-slot paths, build a traceable Test Case sheet linked back to your SRS use cases, log reproducible bugs on GitLab for On-going Assessment, and integrate small branches daily so your team never suffers a midnight Big Bang merge crash.</p>

<div class="callout ok"><strong>Where this fits in the WDP301 syllabus (FLM sylID 12037):</strong> This lesson directly covers the core practice sessions in the <strong>CONSTRUCTION</strong> phase: <strong>Sessions 11–16</strong> (Iteration 1 — titled <em>"Practice: design, code, self-test, integrate"</em> in FLM), along with the matching practice rhythm in <strong>Sessions 23–28</strong> (Iteration 2) and <strong>Sessions 35–40</strong> (Iteration 3); the same self-test and integration rhythm continues into the <strong>Final Iteration (Sessions 43–52)</strong> in the <strong>CLOSING</strong> phase. It develops <strong>CLO2</strong> (clean layered module design that can be tested in isolation), <strong>CLO3</strong> (building reliable MERN web features), and <strong>CLO4</strong> (professional engineering discipline and traceable issue logs). It directly answers constructive questions <strong>CQ6.2</strong> (business rules per screen), <strong>CQ7.2</strong> (required code modules), and <strong>CQ7.3</strong> (screen integration and common integration bugs). As noted in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-8-1-advanced">Lesson 8.1</a>, <strong>self-testing is mandatory inside the syllabus</strong> and is evaluated through your <strong>Tasks/Issues Log</strong> and live demo during all three <strong>On-going Assessments (20% each, 45 minutes per team)</strong> and the <strong>Final Project Presentation (40%, 45 minutes per team)</strong>. You built the core booking "gem" in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Lesson 5.1</a> and learned FE–BE error contracts in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>; here we prove that gem under real tests and merge it cleanly every day.</div>

<h3>1. Why "I clicked it once on localhost" fails every On-going Assessment (CQ7.3)</h3>
<p>Picture a scene that happens in almost every FPTU WDP301 class the night before On-going Assessment 2. Four teammates on <strong>ClinicBook (Team G03)</strong> have worked quietly on four separate Git branches for ten days. Each person clicked through their own page once, saw no red error on screen, and declared: "My feature is done!" At 11:00 PM they merge all four branches into <code>main</code>:</p>
<ul>
  <li>Member A renamed <code>slotTime</code> to <code>startTime</code> in the appointment controller, breaking Member B's booking form.</li>
  <li>Member C relaxed the cancel button logic on the front end, and nobody noticed that cancelling 119 minutes before the exam now prints <code>[object Object]</code> instead of the hotline alert.</li>
  <li>Member D forgot to check <code>item.patientId === req.user.id</code> on the cancel endpoint, leaving an <strong>IDOR</strong> (Insecure Direct Object Reference) hole that the lecturer spots in ten seconds during Q&amp;A.</li>
  <li>Nobody wrote a single automated test or a Test Case sheet, so the team spends until 4:00 AM clicking buttons manually — fixing one screen only to silently break another.</li>
</ul>
<p>Think of building a motorbike in a factory. No engineer waits until the entire bike is welded together, rides it onto the highway once, and hopes the brakes hold. Instead, factories test at three levels: first the brake caliper alone on a bench (<strong>unit test</strong>), next the brake lever connected to the hydraulic line and wheel (<strong>API / integration test</strong>), and finally a short test ride around the yard (<strong>UI / end-to-end test</strong>). Software teams do the exact same thing — and they assemble parts every single day instead of dumping a pile of metal together on the final night.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d5-2-tu-kiem-tich-hop-a1.webp" alt="Illustration contrasting a three-tier testing pyramid (wide fast unit tests at the base, API integration tests in the middle, focused browser checks at the top) with daily small-branch integration into a green main branch instead of a chaotic late merge"></p>

<h3>2. The Testing Pyramid — where to put your effort in a one-semester project</h3>
<p>Students often hear "write tests" and immediately imagine clicking every single form in Chrome for two hours, or installing heavy browser automation tools on Week 2. That upside-down shape is called the <strong>Ice-cream Cone anti-pattern</strong>: almost all testing is slow manual UI clicking, with few or zero fast automated tests underneath. Every time anyone edits one line of backend code, re-testing the whole app feels so painful that the team stops testing altogether.</p>
<p>The healthy shape is the <strong>Testing Pyramid</strong> (you learned the theory in <a href="/academy/courses/software-testing">SWT301</a>; for an in-depth hands-on dive with measurements, see <a href="/courses/testing/learn?lessonSlug=tst-0-1-kim-tu-thap">Testing Course — Lesson 0.2: The Testing Pyramid</a>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Top — E2E / Manual UI checks (Fewest, slowest)</span><span class="lz-v">Click through critical end-to-end journeys in the browser (register → book → cancel → check-in) and verify responsive layout, Vietnamese messages, and visual states. Record results in your Test Case sheet.</span></div>
  <div class="lz-layer"><span class="lz-k">Middle — API / Integration tests (Moderate, fast)</span><span class="lz-v">Send real HTTP requests into your Express app (routes, JWT auth, validation middleware, service, error handler) to verify status codes (<code>201</code>, <code>401</code>, <code>403</code>, <code>409</code>, <code>422</code>), security guards, and concurrency rules.</span></div>
  <div class="lz-layer"><span class="lz-k">Base — Unit tests (Most numerous, milliseconds)</span><span class="lz-v">Test pure business-rule functions in complete isolation using <code>node:test</code> + <code>node:assert/strict</code> — no Express, no MongoDB, no network. Instant feedback on every save.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Layer</th>
      <th>What it verifies in ClinicBook G03</th>
      <th>Speed &amp; cost</th>
      <th>Tooling for WDP301</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Unit Test</strong></td>
      <td>Pure business rules: 30-minute lead time (<code>BR-02</code>), phone/note validation (<code>BR-04</code>), 2-hour cancel cutoff (<code>BR-05</code>), status transition table (<code>BR-07</code>)</td>
      <td>Runs in milliseconds; zero setup</td>
      <td>Built-in <code>node:test</code> + <code>node:assert/strict</code> (Node 22 LTS)</td>
    </tr>
    <tr>
      <td><strong>API / Integration Test</strong></td>
      <td>Full Express pipeline: JWT auth (<code>401</code>), role &amp; IDOR ownership (<code>403</code>), validation (<code>422</code>), double-booking concurrency &amp; 3-active limit (<code>409</code>), slot reopening (<code>BR-06</code>)</td>
      <td>Runs in tens of milliseconds (in-process)</td>
      <td><code>node:test</code> + in-process caller (or Supertest / Postman)</td>
    </tr>
    <tr>
      <td><strong>Manual UI / E2E Test</strong></td>
      <td>User journeys across React screens <code>SCR-01..SCR-11</code>, error banners, loading/empty states, mobile width <code>375px</code></td>
      <td>Minutes per pass; human eyes catch layout &amp; UX bugs</td>
      <td>Structured Test Case sheet (Excel/Markdown) + Chrome DevTools</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><strong>Practical rule for WDP301 teams:</strong> You do not have to chase fake "100% line coverage" on trivial boilerplate getters. Concentrate automated tests on your <strong>"gem" (core feature)</strong>, authentication/IDOR boundaries, and every bug that has ever occurred once (so it can never come back).</div>

<h3>3. Unit testing the "gem" business rules with <code>node:test</code> (runs for real)</h3>
<p>Starting with Node.js 20/22 LTS, you do <strong>not</strong> need to install Jest, Mocha, or any extra packages to start unit testing. Node ships with a built-in test runner (<code>node:test</code>) and strict assertion module (<code>node:assert/strict</code>). Every teammate who has Node 22 installed can run <code>node --test</code> immediately with zero configuration fights.</p>
<p>To make your "gem" from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Lesson 5.1</a> easy to unit test, extract pure business logic out of Express route handlers into a plain module (<code>booking-rules.mjs</code>) that takes all inputs — <strong>including the current timestamp <code>nowMs</code></strong> — as parameters. If a function reads <code>Date.now()</code> directly inside itself, a test written today will randomly fail tomorrow!</p>
<p>When designing unit tests, follow two classic rules from software testing (see deeper coverage in <a href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan">Testing — Lesson 1.4: Testing Pure Functions</a> and <a href="/courses/testing/learn?lessonSlug=tst-2-2-thoi-gian">Lesson 2.2: Controlling Time</a>):</p>
<ul>
  <li><strong>AAA pattern (Arrange – Act – Assert):</strong> Set up fixed input data (Arrange), call the function once (Act), and check the exact result (Assert).</li>
  <li><strong>Equivalence Partitioning &amp; Boundary Value Analysis (BVA):</strong> Bugs almost always hide right on the boundary line (<code>&gt;</code> vs <code>&gt;=</code>). For <code>BR-02</code> ("at least 30 minutes in advance"), test <strong>30 minutes</strong> (must pass) and <strong>29 minutes</strong> (must fail). For <code>BR-05</code> ("at least 120 minutes before exam"), test <strong>120 minutes</strong> vs <strong>119 minutes</strong>. For <code>BR-04</code> ("note length 5–500 chars"), test <strong>4</strong>, <strong>5</strong>, and <strong>501</strong>.</li>
</ul>

<p>First, here is the pure business-rules module extracted for ClinicBook G03 (<code>chay/wdp301-d5-2-tu-kiem-tich-hop/booking-rules.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// booking-rules.mjs — Pure business rules for ClinicBook G03 ("gem" logic)</span>
<span class="tok-comment">// No Express, no MongoDB; accepts nowMs explicitly so unit tests are deterministic.</span>
export const ACTIVE_STATUSES = new Set(['PENDING', 'CONFIRMED']);

export const ALLOWED_TRANSITIONS = Object.freeze({
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['CHECKED_IN', 'CANCELLED'],
  CHECKED_IN: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: []
});

const VN_OFFSET = '+07:00';
const DATE_RE = /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/;
const TIME_RE = /^([01]&#92;d|2[0-3]):(00|30)$/;
const PHONE_RE = /^0&#92;d{9}$/;

export function makeSlotKey(doctorId, slotDate, slotTime) {
  return &#96;&#36;{String(doctorId).trim()}::&#36;{slotDate}::&#36;{slotTime}&#96;;
}

export function parseVnSlotToMs(slotDate, slotTime) {
  if (!DATE_RE.test(String(slotDate)) || !TIME_RE.test(String(slotTime))) {
    return Number.NaN;
  }
  const ms = Date.parse(&#96;&#36;{slotDate}T&#36;{slotTime}:00&#36;{VN_OFFSET}&#96;);
  if (Number.isNaN(ms)) return Number.NaN;
  <span class="tok-comment">// Reject impossible calendar dates like 2026-02-30 that JS rolls over to March</span>
  const check = new Date(ms + 7 * 60 * 60 * 1000);
  const y = check.getUTCFullYear();
  const m = String(check.getUTCMonth() + 1).padStart(2, '0');
  const d = String(check.getUTCDate()).padStart(2, '0');
  if (&#96;&#36;{y}-&#36;{m}-&#36;{d}&#96; !== slotDate) return Number.NaN;
  return ms;
}

export function validateBookingPayload(input) {
  const errors = [];
  const data = input &amp;&amp; typeof input === 'object' ? input : {};
  const doctorId = typeof data.doctorId === 'string' ? data.doctorId.trim() : '';
  if (!doctorId) errors.push({ field: 'doctorId', message: 'Thieu ma bac si.' });

  const slotDate = typeof data.slotDate === 'string' ? data.slotDate.trim() : '';
  const slotTime = typeof data.slotTime === 'string' ? data.slotTime.trim() : '';
  if (Number.isNaN(parseVnSlotToMs(slotDate, slotTime))) {
    errors.push({ field: 'slotTime', message: 'Ngay/gio khong hop le (dung YYYY-MM-DD va khung 30 phut nhu 09:00, 09:30).' });
  }

  const patientPhone = typeof data.patientPhone === 'string' ? data.patientPhone.trim() : '';
  if (!PHONE_RE.test(patientPhone)) {
    errors.push({ field: 'patientPhone', message: 'So dien thoai phai gom dung 10 chu so va bat dau bang 0.' });
  }

  const symptomNote = typeof data.symptomNote === 'string' ? data.symptomNote.trim() : '';
  if (symptomNote.length &lt; 5 || symptomNote.length &gt; 500) {
    errors.push({ field: 'symptomNote', message: 'Ghi chu trieu chung phai tu 5 den 500 ky tu.' });
  }
  return errors;
}

export function isSlotBeyondCutoff(slotDate, slotTime, nowMs, minLeadMinutes = 30) {
  const slotMs = parseVnSlotToMs(slotDate, slotTime);
  if (Number.isNaN(slotMs)) return false;
  return (slotMs - nowMs) / 60000 &gt;= minLeadMinutes;
}

export function canPatientCancel(slotDate, slotTime, nowMs, minCancelMinutes = 120) {
  const slotMs = parseVnSlotToMs(slotDate, slotTime);
  if (Number.isNaN(slotMs)) return false;
  return (slotMs - nowMs) / 60000 &gt;= minCancelMinutes;
}

export function canTransitionStatus(currentStatus, nextStatus) {
  const allowed = ALLOWED_TRANSITIONS[currentStatus];
  return Array.isArray(allowed) &amp;&amp; allowed.includes(nextStatus);
}</code></pre>

<p>Now we write and run real unit tests with <code>node:test</code> and <code>node:assert/strict</code> (<code>chay/wdp301-d5-2-tu-kiem-tich-hop/01-unit-test-vien-ngoc.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-unit-test-vien-ngoc.mjs — Real unit tests with Node built-in node:test</span>
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  canPatientCancel,
  canTransitionStatus,
  isSlotBeyondCutoff,
  parseVnSlotToMs,
  validateBookingPayload
} from './booking-rules.mjs';

<span class="tok-comment">// Freeze "now" at 2026-06-15 08:30 (+07:00) so tests never drift with wall clock</span>
const FIXED_NOW_MS = Date.parse('2026-06-15T08:30:00+07:00');

describe('BR-02: Chi dat khung gio tuong lai truoc it nhat 30 phut', { concurrency: false }, () =&gt; {
  it('cho phep dat khung gio dung moc bien 30 phut (09:00 khi bay gio la 08:30)', () =&gt; {
    const allowed = isSlotBeyondCutoff('2026-06-15', '09:00', FIXED_NOW_MS, 30);
    assert.equal(allowed, true);
  });

  it('tu choi khung gio sat gio 29 phut (bien duoi)', () =&gt; {
    const now0831 = Date.parse('2026-06-15T08:31:00+07:00');
    const allowed = isSlotBeyondCutoff('2026-06-15', '09:00', now0831, 30);
    assert.equal(allowed, false);
  });

  it('tu choi khung gio trong qua khu hoac ngay khong ton tai (2026-02-30)', () =&gt; {
    assert.equal(isSlotBeyondCutoff('2026-06-15', '08:00', FIXED_NOW_MS, 30), false);
    assert.equal(Number.isNaN(parseVnSlotToMs('2026-02-30', '09:00')), true);
  });
});

describe('BR-04: Validate dinh dang so dien thoai va ghi chu trieu chung', { concurrency: false }, () =&gt; {
  const validPayload = {
    doctorId: 'doc-01',
    slotDate: '2026-06-15',
    slotTime: '09:00',
    patientPhone: '0912345678',
    symptomNote: 'Dau hong nhe 2 ngay'
  };

  it('tra mang loi rong voi du lieu hop le (ca duong)', () =&gt; {
    assert.deepEqual(validateBookingPayload(validPayload), []);
  });

  it('bat loi so dien thoai sai do dai hoac khong bat dau bang 0', () =&gt; {
    const errs = validateBookingPayload({ ...validPayload, patientPhone: '8491234567' });
    assert.equal(errs.length, 1);
    assert.equal(errs[0].field, 'patientPhone');
  });

  it('kiem tra bien do dai symptomNote: 4 ky tu loi, 5 ky tu dat, 501 ky tu loi', () =&gt; {
    assert.equal(validateBookingPayload({ ...validPayload, symptomNote: 'Ho n' }).length, 1);
    assert.equal(validateBookingPayload({ ...validPayload, symptomNote: 'Ho nh' }).length, 0);
    assert.equal(validateBookingPayload({ ...validPayload, symptomNote: 'a'.repeat(501) }).length, 1);
  });
});

describe('BR-05 &amp; BR-07: Huy lich truoc 2 gio va vong doi chuyen trang thai', { concurrency: false }, () =&gt; {
  it('BR-05: dung 120 phut duoc tu huy, 119 phut bi tu choi', () =&gt; {
    assert.equal(canPatientCancel('2026-06-15', '10:30', FIXED_NOW_MS, 120), true);
    const now0831 = Date.parse('2026-06-15T08:31:00+07:00');
    assert.equal(canPatientCancel('2026-06-15', '10:30', now0831, 120), false);
  });

  it('BR-07: cho phep luong hop le va chan chuyen nguoc tu CANCELLED / COMPLETED', () =&gt; {
    assert.equal(canTransitionStatus('PENDING', 'CONFIRMED'), true);
    assert.equal(canTransitionStatus('CONFIRMED', 'CHECKED_IN'), true);
    assert.equal(canTransitionStatus('CHECKED_IN', 'COMPLETED'), true);
    assert.equal(canTransitionStatus('CANCELLED', 'CONFIRMED'), false);
    assert.equal(canTransitionStatus('COMPLETED', 'CANCELLED'), false);
    assert.equal(canTransitionStatus('PENDING', 'COMPLETED'), false);
  });
});</code></pre>
<p>Real output from running <code>node chay/wdp301-d5-2-tu-kiem-tich-hop/01-unit-test-vien-ngoc.mjs</code>:</p>
<div class="out">▶ BR-02: Chi dat khung gio tuong lai truoc it nhat 30 phut
  ✔ cho phep dat khung gio dung moc bien 30 phut (09:00 khi bay gio la 08:30) (2.24075ms)
  ✔ tu choi khung gio sat gio 29 phut (bien duoi) (0.194292ms)
  ✔ tu choi khung gio trong qua khu hoac ngay khong ton tai (2026-02-30) (0.130375ms)
✔ BR-02: Chi dat khung gio tuong lai truoc it nhat 30 phut (3.331084ms)
▶ BR-04: Validate dinh dang so dien thoai va ghi chu trieu chung
  ✔ tra mang loi rong voi du lieu hop le (ca duong) (0.761167ms)
  ✔ bat loi so dien thoai sai do dai hoac khong bat dau bang 0 (0.120458ms)
  ✔ kiem tra bien do dai symptomNote: 4 ky tu loi, 5 ky tu dat, 501 ky tu loi (0.078083ms)
✔ BR-04: Validate dinh dang so dien thoai va ghi chu trieu chung (1.13775ms)
▶ BR-05 &amp; BR-07: Huy lich truoc 2 gio va vong doi chuyen trang thai
  ✔ BR-05: dung 120 phut duoc tu huy, 119 phut bi tu choi (0.1265ms)
  ✔ BR-07: cho phep luong hop le va chan chuyen nguoc tu CANCELLED / COMPLETED (0.09875ms)
✔ BR-05 &amp; BR-07: Huy lich truoc 2 gio va vong doi chuyen trang thai (0.343792ms)
ℹ tests 8
ℹ suites 3
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 9.088417</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Calling <code>Date.now()</code> inside business rules and writing "false-green" tests.</strong> Two mistakes make student unit tests useless: (1) hardcoding an appointment date like <code>2026-06-15</code> in a test while calling <code>Date.now()</code> inside the rule — written today (before June 15, 2026) it passes, yet after that date it turns red even though you changed nothing (<em>flaky test</em>); always pass <code>nowMs</code> (or a clock function <code>nowFn</code>) as an argument. (2) Writing an async test that forgets <code>await</code> or only checks <code>res.status !== 500</code> — the test turns green even when a bug returns <code>400</code> instead of <code>201</code>. Always assert both the exact HTTP status and the exact <code>error.code</code> or field values.</p></div>

<h3>4. In-process API testing for happy, sad, boundary &amp; concurrent cases (runs for real)</h3>
<p>Unit tests prove each rule works alone, but real bugs love hiding in the glue between layers: Did you forget to attach <code>requireAuth</code> on one route? Did <code>express.json()</code> run before validation? Does the Express 5 error handler translate a duplicate slot error (<code>code === 11000</code>) into HTTP <code>409 SLOT_CONFLICT</code> instead of leaking a raw <code>500</code>? That is the job of <strong>API tests</strong> (see also <a href="/courses/testing/learn?lessonSlug=tst-5-1-supertest">Testing — Lesson 5.1: Supertest</a> and <a href="/courses/testing/learn?lessonSlug=tst-5-2-xac-thuc">Lesson 5.2: Testing Auth &amp; Authorization</a>).</p>
<p>Notice the clean architecture pattern you already practiced in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>: <strong>separate <code>app.mjs</code> (which creates and exports the Express app) from <code>server.mjs</code> (which calls <code>app.listen(PORT)</code>)</strong>, and inject a repository (<code>repo</code>) plus clock (<code>nowFn</code>). Because <code>app</code> is just a regular Node HTTP request handler function, we can call it <strong>in-process</strong> using <code>cong-cu/goi-app.mjs</code> without opening a network port or booting MongoDB — every middleware, JWT verifier, router, and error handler runs for real!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Isolate rules &amp; repo</span><span class="lz-d">Keep pure rules in <code>booking-rules.mjs</code> and swap MongoDB for an in-memory repository in tests (simulating partial unique index <code>BR-01</code> and slot release <code>BR-06</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Export <code>createApp()</code></span><span class="lz-d">Wire Express 5 middleware, JWT guards, routes, and centralized error handler inside <code>app.mjs</code> — never call <code>listen()</code> here.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Reset state per test</span><span class="lz-d">Call <code>repo.reset()</code> and reset <code>currentNowMs</code> inside <code>beforeEach()</code> so tests never pollute each other regardless of run order.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Run all 4 case groups</span><span class="lz-d">Verify happy path, security/negative cases (<code>401</code>/<code>403</code> IDOR/<code>422</code>), boundaries (29 vs 30 min, 3 vs 4 active bookings), and duplicate-slot error translation (<code>11000</code> &rarr; <code>409</code>).</span></div>
</div>

<p>Here is the core structure of <code>chay/wdp301-d5-2-tu-kiem-tich-hop/app.mjs</code> (accepting injected <code>repo</code> and <code>nowFn</code>, enforcing <code>BR-01..BR-08</code> and returning the unified error envelope from Lesson 2.3):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/wdp301-d5-2-tu-kiem-tich-hop/app.mjs — Express 5 app decoupled from listen()</span>
export function createApp({
  repo = createMemoryAppointmentRepo(),
  nowFn = () =&gt; Date.now(),
  jwtSecret = 'clinicbook-test-secret-only'
} = {}) {
  const app = express();
  app.use(express.json({ limit: '50kb' }));

  <span class="tok-comment">// UC-03 (Gem): Book appointment preventing double-booking (BR-01..BR-04)</span>
  app.post('/api/v1/appointments', requireAuth, requireRole('patient'), async (req, res) =&gt; {
    const details = validateBookingPayload(req.body);
    if (details.length &gt; 0) {
      throw new AppError(422, 'VALIDATION_ERROR', 'Du lieu dat lich chua hop le.', details);
    }
    const { doctorId, slotDate, slotTime, patientPhone, symptomNote } = req.body;
    if (!isSlotBeyondCutoff(slotDate, slotTime, nowFn(), 30)) {
      throw new AppError(422, 'SLOT_TOO_SOON', 'Chi duoc dat khung gio cach thoi diem hien tai it nhat 30 phut.');
    }
    const activeCount = await repo.countActiveByPatient(req.user.id);
    if (activeCount &gt;= 3) {
      throw new AppError(409, 'MAX_ACTIVE_BOOKINGS', 'Ban chi duoc giu toi da 3 lich hen dang mo cung luc.');
    }
    <span class="tok-comment">// Always take patientId from verified JWT (req.user.id), ignoring any forged body.patientId</span>
    try {
      const created = await repo.createAtomic({
        patientId: req.user.id, doctorId: doctorId.trim(),
        slotDate: slotDate.trim(), slotTime: slotTime.trim(),
        patientPhone: patientPhone.trim(), symptomNote: symptomNote.trim()
      });
      res.status(201).json({ success: true, data: created });
    } catch (err) {
      if (err?.code === 11000) {
        throw new AppError(409, 'SLOT_CONFLICT', 'Khung gio nay vua co nguoi dat. Vui long chon khung gio khac.');
      }
      throw err;
    }
  });
  <span class="tok-comment">// ... routes GET /my, GET /:id (BR-08 IDOR), PATCH /:id/cancel (BR-05/06), PATCH /:id/status (BR-07) ...</span>
  return { app, repo };
}</code></pre>

<div class="callout warn"><strong>Warning — Do not copy this test shortcut into your real project:</strong> In the test <code>app.mjs</code> excerpt above, <code>requireAuth</code> and <code>requireRole</code> are omitted for brevity, <code>/api/v1/auth/login</code> skips password checks, and <code>jwtSecret</code> defaults to a hardcoded string solely to keep the automated demo database-free. In your real WDP301 project, login must verify password hashes with <code>bcrypt.compare()</code>, <code>jwtSecret</code> must be read from <code>process.env.JWT_SECRET</code>, and full <code>requireAuth</code> / <code>requireRole</code> guards (see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a>) must protect every private route.</div>

<p>Now let us run the full in-process API test suite (<code>chay/wdp301-d5-2-tu-kiem-tich-hop/02-api-test-trong-tien-trinh.mjs</code>, using IDs <code>API-01..API-06</code>) covering happy path, security (<code>401</code> + forged <code>patientId</code> + IDOR <code>403</code>), validation &amp; time boundaries, max-3 active bookings, slot reopening after cancel, lifecycle transitions, and simulated duplicate-slot translation (<code>11000</code> &rarr; <code>409 SLOT_CONFLICT</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-api-test-trong-tien-trinh.mjs — Express 5 API tests via cong-cu/goi-app.mjs + node:test</span>
import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { goi } from '../../cong-cu/goi-app.mjs';
import { createApp } from './app.mjs';

let currentNowMs = Date.parse('2026-06-15T08:30:00+07:00');
const { app, repo } = createApp({ nowFn: () =&gt; currentNowMs });

async function loginAs(email) {
  const res = await goi(app, { method: 'POST', url: '/api/v1/auth/login', body: { email } });
  assert.equal(res.status, 200);
  return res.body.data.accessToken;
}

describe('API Test ClinicBook G03 (trong tien trinh, khong mo cong)', { concurrency: false }, () =&gt; {
  let tokenAn, tokenBinh, tokenLeTan;

  beforeEach(async () =&gt; {
    repo.reset();
    currentNowMs = Date.parse('2026-06-15T08:30:00+07:00');
    tokenAn = await loginAs('an.nv@example.com');
    tokenBinh = await loginAs('binh.tt@example.com');
    tokenLeTan = await loginAs('linh.lt@example.com');
  });

  it('API-01 (Happy path): dat lich hop le -&gt; 201 Created va tu gan patientId tu JWT', async () =&gt; {
    const res = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: {
        patientId: 'pat-binh', <span class="tok-comment">// Attacker tries spoofing owner in body -&gt; server must ignore</span>
        doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '09:00',
        patientPhone: '0912345678', symptomNote: 'Kham noi tong quat dinh ky'
      }
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.patientId, 'pat-an');
    assert.equal(res.body.data.status, 'PENDING');
  });

  it('API-02 (Ca sai &amp; bao mat): thieu token -&gt; 401; du lieu sai -&gt; 422; dat sat gio 29 phut -&gt; 422', async () =&gt; {
    const noAuth = await goi(app, { method: 'GET', url: '/api/v1/appointments/my' });
    assert.equal(noAuth.status, 401);
    assert.equal(noAuth.body.error.code, 'UNAUTHORIZED');

    const badFormat = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '09:15', patientPhone: '123', symptomNote: 'Ho' }
    });
    assert.equal(badFormat.status, 422);
    assert.equal(badFormat.body.error.details.length, 3);

    currentNowMs = Date.parse('2026-06-15T08:31:00+07:00');
    const tooSoon = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '09:00', patientPhone: '0912345678', symptomNote: 'Dau dau nhe tu sang' }
    });
    assert.equal(tooSoon.status, 422);
    assert.equal(tooSoon.body.error.code, 'SLOT_TOO_SOON');
  });

  it('API-03 (Mo phong trung khung gio BR-01): 2 request cung slot -&gt; 1 ma 201, 1 ma 409 (dich loi 11000)', async () =&gt; {
    const payload = { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '10:00', patientPhone: '0912345678', symptomNote: 'Kham tai mui hong' };
    const [r1, r2] = await Promise.all([
      goi(app, { method: 'POST', url: '/api/v1/appointments', headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; }, body: payload }),
      goi(app, { method: 'POST', url: '/api/v1/appointments', headers: { authorization: &#96;Bearer &#36;{tokenBinh}&#96; }, body: payload })
    ]);
    assert.deepEqual([r1.status, r2.status].sort((a, b) =&gt; a - b), [201, 409]);
  });

  it('API-04 (Bien BR-03): giu toi da 3 lich dang mo, lich thu 4 bi chan 409 MAX_ACTIVE_BOOKINGS', async () =&gt; {
    for (const slotTime of ['09:30', '10:00', '10:30']) {
      const ok = await goi(app, {
        method: 'POST', url: '/api/v1/appointments',
        headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
        body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime, patientPhone: '0912345678', symptomNote: 'Dat lich theo doi dinh ky' }
      });
      assert.equal(ok.status, 201);
    }
    const fourth = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '11:00', patientPhone: '0912345678', symptomNote: 'Co tinh dat lich thu 4' }
    });
    assert.equal(fourth.status, 409);
    assert.equal(fourth.body.error.code, 'MAX_ACTIVE_BOOKINGS');
  });

  it('API-05 (IDOR BR-08 + Huy lich BR-05/BR-06): chan xem/huy lich nguoi khac, huy truoc 2h mo lai slot', async () =&gt; {
    const created = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '11:00', patientPhone: '0912345678', symptomNote: 'Kham rang ham mat' }
    });
    const aptId = created.body.data.id;
    const idorRead = await goi(app, { method: 'GET', url: &#96;/api/v1/appointments/&#36;{aptId}&#96;, headers: { authorization: &#96;Bearer &#36;{tokenBinh}&#96; } });
    assert.equal(idorRead.status, 403);
    const cancelled = await goi(app, {
      method: 'PATCH', url: &#96;/api/v1/appointments/&#36;{aptId}/cancel&#96;,
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; }, body: { cancelReason: 'Ban lich hoc dot xuat' }
    });
    assert.equal(cancelled.status, 200);
    const rebooked = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenBinh}&#96; },
      body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '11:00', patientPhone: '0987654321', symptomNote: 'Dat lai khung gio vua trong' }
    });
    assert.equal(rebooked.status, 201);
  });

  it('API-06 (Bien huy 119 phut BR-05 + Vong doi BR-07): chan huy sat gio va chan chuyen nguoc trang thai', async () =&gt; {
    const created = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: { doctorId: 'doc-02', slotDate: '2026-06-15', slotTime: '10:30', patientPhone: '0912345678', symptomNote: 'Kham da lieu' }
    });
    const aptId = created.body.data.id;
    currentNowMs = Date.parse('2026-06-15T08:31:00+07:00');
    const lateCancel = await goi(app, {
      method: 'PATCH', url: &#96;/api/v1/appointments/&#36;{aptId}/cancel&#96;,
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; }, body: { cancelReason: 'Muon huy gap' }
    });
    assert.equal(lateCancel.status, 409);
    assert.equal(lateCancel.body.error.code, 'CANCEL_CUTOFF_PASSED');
    await goi(app, { method: 'PATCH', url: &#96;/api/v1/appointments/&#36;{aptId}/status&#96;, headers: { authorization: &#96;Bearer &#36;{tokenLeTan}&#96; }, body: { nextStatus: 'CANCELLED' } });
    const invalidReverse = await goi(app, { method: 'PATCH', url: &#96;/api/v1/appointments/&#36;{aptId}/status&#96;, headers: { authorization: &#96;Bearer &#36;{tokenLeTan}&#96; }, body: { nextStatus: 'CHECKED_IN' } });
    assert.equal(invalidReverse.status, 409);
  });
});</code></pre>
<p>Real output from running <code>node chay/wdp301-d5-2-tu-kiem-tich-hop/02-api-test-trong-tien-trinh.mjs</code>:</p>
<div class="out">▶ API Test ClinicBook G03 (trong tien trinh, khong mo cong)
  ✔ API-01 (Happy path): dat lich hop le -&gt; 201 Created va tu gan patientId tu JWT (10.172833ms)
  ✔ API-02 (Ca sai &amp; bao mat): thieu token -&gt; 401; du lieu sai -&gt; 422; dat sat gio 29 phut -&gt; 422 (2.677958ms)
  ✔ API-03 (Mo phong trung khung gio BR-01): 2 request cung slot -&gt; 1 ma 201, 1 ma 409 (dich loi 11000) (1.684708ms)
  ✔ API-04 (Bien BR-03): giu toi da 3 lich dang mo, lich thu 4 bi chan 409 MAX_ACTIVE_BOOKINGS (1.2385ms)
  ✔ API-05 (IDOR BR-08 + Huy lich BR-05/BR-06): chan xem/huy lich nguoi khac, huy truoc 2h mo lai slot (1.747375ms)
  ✔ API-06 (Bien huy 119 phut BR-05 + Vong doi BR-07): chan huy sat gio va chan chuyen nguoc trang thai (1.603042ms)
✔ API Test ClinicBook G03 (trong tien trinh, khong mo cong) (20.347709ms)
ℹ tests 6
ℹ suites 1
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 22.838209</div>

<p><strong>Running the exact same server on your own laptop:</strong> Because <code>server.mjs</code> only wraps <code>createApp()</code> with <code>app.listen(19965)</code>, on your own machine you can boot it and test with <code>curl</code> or Postman and receive the identical JSON responses (illustrative commands for your local terminal):</p>
<pre><code class="language-bash"><span class="tok-comment"># Terminal 1 — start ClinicBook test API locally on port 19965</span>
node chay/wdp301-d5-2-tu-kiem-tich-hop/server.mjs

<span class="tok-comment"># Terminal 2 — log in as patient An and test missing token (401)</span>
curl -s -X POST http://127.0.0.1:19965/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":"an.nv@example.com"}'
curl -i http://127.0.0.1:19965/api/v1/appointments/my</code></pre>

<div class="callout danger"><strong>Attacker's perspective — why UI-only testing misses real security bugs:</strong> Suppose your React screen disables the "Cancel" button when less than 2 hours remain, and hides other patients' appointment IDs from the dropdown. A student who only clicks through Chrome thinks the system is safe. An attacker never touches your React UI — they open <code>curl</code> or DevTools, paste another user's <code>appointmentId</code> into <code>PATCH /api/v1/appointments/apt-001/cancel</code>, or fire two <code>POST /api/v1/appointments</code> calls in parallel to double-book a scarce slot (<strong>race condition / TOCTOU</strong>). Automated API tests like <code>API-01</code>, <code>API-03</code>, and <code>API-05</code> above prove that the <strong>Express layer</strong> blocks spoofed ownership, blocks IDOR, and translates duplicate-key error <code>11000</code> into HTTP <code>409 SLOT_CONFLICT</code> — even when the UI is completely bypassed. Important honesty note: because our in-memory repository checks and inserts synchronously inside Node's single-threaded event loop, <code>Promise.all</code> on the mock repo does <em>not</em> reproduce a true database race — it specifically verifies the app's error-translation logic; true uniqueness under real concurrency is guaranteed by a <strong>partial unique index on real MongoDB</strong>, which your team must also verify directly against MongoDB Atlas or local MongoDB (see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Lesson 2.4</a>).</div>

<h3>5. Writing Test Cases &amp; the Test-to-Use-Case Traceability Matrix (RTM)</h3>
<p>Students often ask: "If we already wrote automated <code>node:test</code> files (numbered <code>API-01..06</code> above), why do we still need a Test Case spreadsheet (<code>TC-01..08</code>) on OneDrive?" Note that the two ID series are separate: <code>API-xx</code> labels automated backend tests, whereas <code>TC-xx</code> labels end-to-end Test Cases in your team's Test Report. You need both for two very practical reasons:</p>
<ol>
  <li><strong>Automated backend tests cannot see visual &amp; UX bugs:</strong> Notice what happened in <code>TC-07</code> below — our Express API returned HTTP <code>409 CANCEL_CUTOFF_PASSED</code> cleanly, yet the React page rendered <code>[object Object]</code> on screen because a teammate passed the wrong property to <code>&lt;Alert&gt;</code>.</li>
  <li><strong>Lecturers and outsourcing clients grade traceability:</strong> During an On-going Assessment review, a lecturer will point at <code>UC-05</code> in your SRS (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a>) and ask: "How did your team verify every business rule of this use case?" A structured Test Case table linked to <code>UC-xx</code> and <code>BR-xx</code> answers that question in five seconds.</li>
</ol>
<p>Every professional Test Case contains <strong>8 standard fields</strong>: (1) <strong>Test Case ID</strong> (<code>TC-01</code>), (2) <strong>Linked UC / BR</strong>, (3) <strong>Pre-condition</strong> (logged-in role, seed data, clock), (4) <strong>Steps</strong> (numbered, repeatable by anyone), (5) <strong>Test Data</strong> (exact inputs, never "enter valid data"), (6) <strong>Expected Result</strong> (exact status code, DB change, UI text), (7) <strong>Actual Result</strong> (what truly happened when executed), and (8) <strong>Status (PASS/FAIL) + Bug ID</strong> if failed.</p>

<table>
  <thead>
    <tr>
      <th>TC-ID</th>
      <th>UC / BR</th>
      <th>Pre-condition</th>
      <th>Steps &amp; Test Data</th>
      <th>Expected Result</th>
      <th>Actual Result &amp; Status</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>TC-01</code></td>
      <td><code>UC-03</code><br><code>BR-02, BR-04</code></td>
      <td>Patient An logged in; clock <code>08:30</code>; <code>doc-01</code> slot <code>09:00</code> open</td>
      <td>Open <code>/book/doc-01</code>, pick <code>2026-06-15 09:00</code>, phone <code>0912345678</code>, note <code>"Kham noi tong quat dinh ky"</code>, click Confirm</td>
      <td>HTTP <code>201</code>, status <code>PENDING</code>, <code>patientId="pat-an"</code>, appears on <code>/my-appointments</code></td>
      <td>HTTP <code>201</code>, shown on list — <strong>PASS</strong></td>
    </tr>
    <tr>
      <td><code>TC-03</code></td>
      <td><code>UC-03</code><br><code>BR-01</code></td>
      <td>Patients An &amp; Binh logged in; slot <code>10:00</code> open</td>
      <td>Fire 2 parallel <code>POST /api/v1/appointments</code> via <code>Promise.all</code> for <code>(doc-01, 2026-06-15, 10:00)</code> (verified on real MongoDB Atlas/local as well)</td>
      <td>Exactly one returns <code>201</code> and the other returns <code>409 SLOT_CONFLICT</code> (app translates duplicate-key <code>11000</code>); on real MongoDB, partial unique index ensures only 1 active record</td>
      <td>1 × <code>201</code>, 1 × <code>409</code> (index verified on MongoDB) — <strong>PASS</strong></td>
    </tr>
    <tr>
      <td><code>TC-06</code></td>
      <td><code>UC-05</code><br><code>BR-08</code></td>
      <td>An owns <code>apt-001</code>; Binh logged in</td>
      <td>Binh sends <code>GET</code> and <code>PATCH /cancel</code> to <code>/api/v1/appointments/apt-001</code></td>
      <td>Both blocked with <code>403 FORBIDDEN_OWNER</code>; An's booking unchanged</td>
      <td>Both returned <code>403</code> — <strong>PASS</strong></td>
    </tr>
    <tr>
      <td><code>TC-07</code></td>
      <td><code>UC-05</code><br><code>BR-05</code></td>
      <td>An has booking at <code>10:30</code>; clock <code>08:31</code> (119 min left)</td>
      <td>On <code>/my-appointments/apt-002</code>, enter reason <code>"Muon huy gap"</code>, click Cancel</td>
      <td>API returns <code>409 CANCEL_CUTOFF_PASSED</code>; UI alert displays Vietnamese message &amp; hotline</td>
      <td>API returned <code>409</code>, UI showed <code>[object Object]</code> — <strong>FAIL (Bug #47)</strong></td>
    </tr>
  </tbody>
</table>

<p>Just like we audited SRS traceability in Lesson 1.5, you can run a tiny Node script (<code>chay/wdp301-d5-2-tu-kiem-tich-hop/03-kiem-truy-vet-test-case.mjs</code>) against your JSON/CSV test log before every On-going submission to automatically print the <strong>Test Traceability Matrix</strong> and catch coverage gaps (missing rules, Happy-Path-only use cases, or failed tests missing a GitLab Bug ID):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-kiem-truy-vet-test-case.mjs — Build TC &lt;-&gt; UC &lt;-&gt; BR matrix &amp; audit test coverage</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'clinic-test-cases.json'), 'utf8'));

console.log(&#96;=== MA TRAN TRUY VET TEST CASE — &#36;{data.project} ===&#96;);
console.log('UC    | Luat bat buoc (SRS)        | Test Case phu              | Ca duong | Ca am/bien | Tinh trang');
console.log('------+----------------------------+----------------------------+----------+------------+-----------');

const issues = [];
const allRequiredRules = new Set();
const coveredRules = new Set();

for (const uc of data.scopeUseCases) {
  uc.rules.forEach((r) =&gt; allRequiredRules.add(r));
  const matched = data.testCases.filter((tc) =&gt; tc.ucId === uc.id);
  const posCount = matched.filter((tc) =&gt; tc.type === 'positive').length;
  const negCount = matched.filter((tc) =&gt; tc.type === 'negative' || tc.type === 'boundary').length;
  const ucCoveredRules = new Set(matched.flatMap((tc) =&gt; tc.ruleIds));
  ucCoveredRules.forEach((r) =&gt; coveredRules.add(r));

  const missingInUc = uc.rules.filter((r) =&gt; !ucCoveredRules.has(r));
  if (missingInUc.length &gt; 0) issues.push(&#96;[THIEU PHU BR] &#36;{uc.id} thieu test cho: &#36;{missingInUc.join(', ')}&#96;);
  if (posCount === 0) issues.push(&#96;[THIEU HAPPY PATH] &#36;{uc.id} chua co test case duong tinh&#96;);
  if (negCount === 0) issues.push(&#96;[THIEU CA AM/BIEN] &#36;{uc.id} chi co Happy Path, chua co negative/boundary&#96;);

  const tcList = matched.map((tc) =&gt; tc.id).join(', ');
  const hasFail = matched.some((tc) =&gt; tc.status === 'FAIL');
  const stateLabel = missingInUc.length &gt; 0 ? 'THIEU BR' : hasFail ? 'CO BUG MO' : 'DU &amp; XANH';
  console.log(&#96;&#36;{uc.id.padEnd(5)} | &#36;{uc.rules.join(', ').padEnd(26)} | &#36;{tcList.padEnd(26)} | &#36;{String(posCount).padEnd(8)} | &#36;{String(negCount).padEnd(10)} | &#36;{stateLabel}&#96;);
}</code></pre>
<p>Real output from running <code>node chay/wdp301-d5-2-tu-kiem-tich-hop/03-kiem-truy-vet-test-case.mjs</code> — notice how it immediately spots two gaps in <code>UC-06</code> before the lecturer ever sees the spreadsheet:</p>
<div class="out">=== MA TRAN TRUY VET TEST CASE — ClinicBook — Nhom G03 (Iteration 2) ===
UC    | Luat bat buoc (SRS)        | Test Case phu              | Ca duong | Ca am/bien | Tinh trang
------+----------------------------+----------------------------+----------+------------+-----------
UC-03 | BR-01, BR-02, BR-03, BR-04 | TC-01, TC-02, TC-03, TC-04 | 1        | 3          | DU &amp; XANH
UC-05 | BR-05, BR-06, BR-08        | TC-05, TC-06, TC-07        | 1        | 2          | CO BUG MO
UC-06 | BR-01, BR-06, BR-07        | TC-08                      | 0        | 1          | THIEU BR

--- TONG KET KIEM TRA HO SO TEST ---
Tong Test Case: 8 | PASS: 7 | FAIL: 1
Do phu luat nghiep vu (BR): 8/8 (KHONG BO SOT)
Danh sach TC FAIL da gan Bug GitLab:
  - TC-07 (UC-05): Huy lich khi con 119 phut truoc gio kham -&gt; 409 CANCEL_CUTOFF_PASSED -&gt; GitLab Issue #47
Canh bao chat luong ho so: 2
  ! [THIEU PHU BR] UC-06 thieu test cho: BR-01
  ! [THIEU HAPPY PATH] UC-06 chua co test case duong tinh</div>

<h3>6. The Tasks/Issues Log on GitLab: opening real bug reports (graded on On-going)</h3>
<p>Look back at the FLM grading breakdown: every <strong>On-going Assessment (20% × 3)</strong> and the <strong>Final Presentation (40%)</strong> explicitly list <strong>Tasks/Issues Log</strong> alongside SRS, SDS, and Code. Yet many student teams keep a spotless GitLab Issues board with zero bugs — thinking "no bugs = good project." Experienced lecturers know the opposite is true: <strong>zero logged bugs usually means nobody actually tested the app</strong>, or bugs were whispered in Zalo chat and forgotten.</p>
<p>Think of a GitLab Bug Issue like a <strong>hospital referral slip</strong>. If a nurse only writes "Patient hurts, please treat," the doctor wastes half an hour re-examining everything. A proper bug report gives the developer everything needed to reproduce the bug in under 60 seconds:</p>
<ul>
  <li><strong>Clear title with scope:</strong> <code>[FE][SCR-06] Appointment detail shows "[object Object]" on 409 late cancel</code> — never "Booking page broken."</li>
  <li><strong>Environment &amp; Commit:</strong> Branch/commit hash, browser/OS, backend URL, and linked <code>TC-ID</code> / <code>UC-ID</code>.</li>
  <li><strong>Steps to Reproduce (numbered):</strong> Exact account, exact clicks, exact payload so any teammate sees the exact same failure.</li>
  <li><strong>Expected vs. Actual Result + Evidence:</strong> Exact HTTP status, JSON response snippet, or screenshot.</li>
  <li><strong>Labels for Severity &amp; Priority + Milestone:</strong> e.g. <code>type::bug</code>, <code>severity::S2-Major</code>, <code>priority::P1-High</code>, <code>module::frontend</code>, Milestone <code>Iteration 2</code>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Level</th>
      <th>Severity (technical impact on the system)</th>
      <th>Priority (business urgency to fix)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>S1 / P1</strong></td>
      <td><strong>S1 — Blocker / Critical:</strong> App crashes, data corruption, double-booking happens, IDOR security breach, login impossible.</td>
      <td><strong>P1 — Immediate / High:</strong> Must be fixed before merging or before the upcoming On-going demo.</td>
    </tr>
    <tr>
      <td><strong>S2 / P2</strong></td>
      <td><strong>S2 — Major:</strong> Core rule works on server, but UI shows broken error text (<code>[object Object]</code>) or breaks a secondary flow.</td>
      <td><strong>P2 — Medium:</strong> Fix within the current Iteration once P1 issues are cleared.</td>
    </tr>
    <tr>
      <td><strong>S3 / P3</strong></td>
      <td><strong>S3 — Minor:</strong> Minor layout shift, wrong date format label, missing loading spinner.</td>
      <td><strong>P3 — Low:</strong> Fix if time remains in the iteration or move to next Iteration backlog.</td>
    </tr>
    <tr>
      <td><strong>S4</strong></td>
      <td><strong>S4 — Cosmetic:</strong> Typo in footer text or 2px icon misalignment.</td>
      <td><em>Real-life contrast:</em> A misspelled clinic name on the home page banner is <strong>S4 Cosmetic</strong> technically, yet <strong>P1 High</strong> priority one hour before Final Presentation!</td>
    </tr>
  </tbody>
</table>

<p>Every bug moves through a clean 6-stage lifecycle on your GitLab Issue Board (we cover full Issue Board rituals in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Lesson 6.4</a> and developer–tester collaboration in <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Agile Teamwork — Lesson 7.1</a>):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open / New</div><div class="lz-nsub">Tester or teammate discovers a failure (e.g., <code>TC-07</code>) and files a reproducible GitLab Issue with labels and evidence.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Triaged &amp; Assigned</div><div class="lz-nsub">Team lead confirms Severity/Priority, assigns the owner (FE or BE), and places it in the active Iteration Milestone.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">In Progress</div><div class="lz-nsub">Developer creates a small fix branch (<code>fix/issue-47-cancel-error-text</code>), writes a regression test first, and fixes the root cause.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ready for Retest</div><div class="lz-nsub">Merge Request (<code>Related to #47</code> or <code>Refs #47</code> — <em>not</em> <code>Closes #47</code>, which would auto-close the issue on merge) is reviewed and merged into <code>main</code>; developer adds label <code>status::ready-for-retest</code>, comments the commit hash, and hands back to the reporter.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Verified &amp; Closed</div><div class="lz-nsub">Only the reporter pulls <code>main</code>, re-runs exact <code>TC-07</code> steps, updates sheet to <code>PASS</code>, removes <code>status::ready-for-retest</code>, and closes Issue <code>#47</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Returned / Reopened (if still failing)</div><div class="lz-nsub">If the bug still reproduces or broke another screen, reporter attaches new evidence and moves it back to <code>In Progress</code> (or clicks <em>Reopen</em> if already closed).</div></div></div>
</div>

<p>Below is a ready-to-copy GitLab Issue template filled out for ClinicBook Bug <code>#47</code> (save the blank version into <code>.gitlab/issue_templates/Bug.md</code> so GitLab shows it automatically whenever anyone clicks <em>New issue</em>):</p>
<pre><code class="language-text">### Title
[FE][SCR-06] Appointment detail shows "[object Object]" when cancelling &lt; 2 hours before slot (HTTP 409)

### Metadata
- Linked Test Case / Use Case: TC-07 · UC-05 · BR-05
- Branch / Commit: main @ d9dd082
- Environment: Chrome on macOS, Node 22, FE http://localhost:5173, BE http://localhost:5000
- Labels: type::bug, severity::S2-Major, priority::P1-High, module::frontend
- Milestone: Iteration 2 | Assignee: @dev-b | Reporter: @dev-c

### Steps to Reproduce
1. Log in as demo patient an.nv@example.com.
2. Open an appointment starting in less than 120 minutes (e.g. 10:30 slot at 08:31).
3. Enter cancel reason "Muon huy gap" and click Confirm Cancel.

### Expected Result
- API responds 409 Conflict with error.code = CANCEL_CUTOFF_PASSED.
- UI alert displays error.message in Vietnamese plus reception hotline.

### Actual Result
- DevTools Network confirms backend returns HTTP 409:
  {"success":false,"error":{"code":"CANCEL_CUTOFF_PASSED","message":"Chi duoc tu huy truoc gio kham it nhat 2 gio. Vui long goi le tan."}}
- React renders "[object Object]" because AppointmentDetailPage passes err.error instead of err.error.message.

### Verification Checklist
- [ ] MR merged with regression check (Related to #47) and label set to status::ready-for-retest
- [ ] Reporter re-ran TC-07 on latest main, marked PASS, and closed Issue #47</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Trap — Letting the bug fixer self-close the GitLab Issue (or auto-closing via <code>Closes #47</code> before retest), or confusing Severity with Priority.</strong> On GitLab, writing <code>Closes #47</code> in a Merge Request automatically closes Issue <code>#47</code> the instant the MR merges into <code>main</code> — skipping re-verification just like clicking <em>Close issue</em> yourself. "Fixed on my branch" bugs routinely survive on <code>main</code> (forgotten environment variable, bad merge conflict resolution). Instead, link the MR with <code>Related to #47</code> (or <code>Refs #47</code>), switch the label to <code>status::ready-for-retest</code>, and let only the reporter close the issue after verifying PASS on <code>main</code>. (If your team prefers GitLab's <code>Closes #47</code> auto-close workflow, state explicitly that the issue closes on merge and the tester must click <em>Reopen</em> if retesting fails.) When practicing solo, switch hats: check out <code>main</code>, run the exact Test Case steps from scratch, and close only on a clean PASS.</p></div>

<h3>7. Daily branch integration: killing the "Big Bang" nightmare (runs for real with Git)</h3>
<p>Why do student teams dread the word "integration"? Because they treat integration as a one-time event on Day 13 of a 14-day Iteration. Imagine four people each editing the same kitchen independently in four parallel universes for two weeks — one moved the sink, another removed a wall, a third changed the pipe diameter — and at midnight you try to teleport all four rooms into one apartment. That is <strong>Big Bang Integration</strong>: giant merge conflicts, hours of panic, and broken demos.</p>
<p>Professional teams eliminate Big Bang with <strong>Daily Small-Batch Integration</strong> (you will go deeper into branching strategies, conflict resolution, and GitLab CI pipelines in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>, and <a href="/courses/git/learn?lessonSlug=git-18-2-xung-dot-web-xml">Git Course — Lesson 18.2</a>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Morning</span><span class="lz-t">Sync with <code>main</code></span><span class="lz-d">Run <code>git fetch origin &amp;&amp; git merge origin/main</code> (or <code>git rebase origin/main</code> if your team standardizes on rebasing) on your feature branch so you spot contract changes in 5 minutes, not 10 days.</span></div>
  <div class="lz-step"><span class="lz-k">Midday</span><span class="lz-t">Slice small (≤ 1–2 days)</span><span class="lz-d">One branch solves one GitLab Issue (e.g., <code>feat/issue-42-cancel-cutoff</code>). Small diffs are fast to review and almost never collide.</span></div>
  <div class="lz-step"><span class="lz-k">Before push</span><span class="lz-t">Self-test locally</span><span class="lz-d">Run <code>node --test</code> (unit + API tests) plus smoke-check the touched screen in the browser. Never open a Merge Request with failing tests.</span></div>
  <div class="lz-step"><span class="lz-k">End of day</span><span class="lz-t">Review &amp; merge green</span><span class="lz-d">Teammate reviews the small MR, confirms green tests, merges into <code>main</code>, and deletes the merged branch. <code>main</code> is demo-ready every evening!</span></div>
</div>

<p>Let us watch this daily integration rhythm run for real in a local temporary Git repository inside <code>chay/wdp301-d5-2-tu-kiem-tich-hop/04-tich-hop-nhanh-hang-ngay.sh</code> (note: this offline script has no remote <code>origin</code>, so Dev B branches directly from the updated local <code>main</code>; on your team's GitLab repository, run <code>git fetch origin &amp;&amp; git merge origin/main</code> or <code>git pull origin main</code> first): Dev A adds <code>BR-05</code> + unit test and merges into <code>main</code> on Day 1; Dev B starts from fresh <code>main</code> on Day 2, adds <code>BR-07</code> + unit test, runs the <strong>entire</strong> test suite (both Dev A's and Dev B's tests together), and merges cleanly:</p>
<pre><code class="language-bash"><span class="tok-comment"># Excerpt from chay/wdp301-d5-2-tu-kiem-tich-hop/04-tich-hop-nhanh-hang-ngay.sh</span>
<span class="tok-comment"># Day 1: Dev A works on small branch feat/issue-42-cancel-cutoff, runs tests, merges to main</span>
git checkout -b feat/issue-42-cancel-cutoff
<span class="tok-comment"># ... implement canCancelBefore() in rules.mjs and add unit test in rules.test.mjs ...</span>
node --test rules.test.mjs
git add rules.mjs rules.test.mjs
git -c user.name="Dev A" -c user.email="dev.a@example.com" commit -m "feat(booking): them luat huy truoc 2 gio (#42)"
git checkout main
git -c user.name="Lead" -c user.email="lead@example.com" merge --no-ff feat/issue-42-cancel-cutoff

<span class="tok-comment"># Day 2: Dev B branches from fresh main, implements #43, runs ALL tests together, merges cleanly</span>
git checkout -b feat/issue-43-status-flow
<span class="tok-comment"># ... implement canTransition() in status.mjs and status.test.mjs ...</span>
node --test rules.test.mjs status.test.mjs
git add status.mjs status.test.mjs
git -c user.name="Dev B" -c user.email="dev.b@example.com" commit -m "feat(queue): them luat chuyen trang thai lich hen (#43)"
git checkout main
git -c user.name="Lead" -c user.email="lead@example.com" merge --no-ff feat/issue-43-status-flow
git log --oneline --graph --decorate</code></pre>
<p>Real output from running <code>bash chay/wdp301-d5-2-tu-kiem-tich-hop/04-tich-hop-nhanh-hang-ngay.sh</code>:</p>
<div class="out">=== NGAY 1: Dev A lam nhanh nho feat/issue-42-cancel-cutoff ===
✔ BR-02: dat truoc &gt;= 30 phut (0.370666ms)
✔ BR-05: huy truoc &gt;= 120 phut (0.069708ms)
ℹ tests 2
ℹ pass 2
ℹ fail 0
=== NGAY 1 (Chieu): Merge nhanh Dev A vao main ===
=== NGAY 2 (Sang): Dev B tach tu main moi nhat (demo local khong remote; tren GitLab dung git fetch origin &amp;&amp; git merge origin/main) ===
--- Chay toan bo bo test sau khi tich hop nhanh Dev B ---
✔ BR-02: dat truoc &gt;= 30 phut (0.413125ms)
✔ BR-05: huy truoc &gt;= 120 phut (0.082542ms)
✔ BR-07: chuyen trang thai hop le va chan chuyen nguoc (0.418667ms)
ℹ tests 3
ℹ pass 3
ℹ fail 0
=== LICH SU TICH HOP HANG NGAY TREN MAIN ===
*   d9dd082 (HEAD -&gt; main) Merge branch 'feat/issue-43-status-flow' into main
|&#92;  
| * 87e83bf (feat/issue-43-status-flow) feat(queue): them luat chuyen trang thai lich hen (#43)
|/  
*   0ababf4 Merge branch 'feat/issue-42-cancel-cutoff' into main
|&#92;  
| * 5b6ffcd (feat/issue-42-cancel-cutoff) feat(booking): them luat huy truoc 2 gio (#42)
|/  
* 01052f4 chore: khoi tao luat dat lich va unit test co ban</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "Long-lived silent branches" that explode 12 hours before On-going Assessment.</strong> If a teammate's branch has lived for more than 3 days without pulling <code>main</code> or opening a draft MR, treat it as a red-alert project risk. Even when two people edit different files, an API response field rename on Backend silently breaks Frontend until the two sides are merged and tested together. Pull <code>main</code> every morning and merge small working slices every 1–2 days.</p></div>

<h3>8. Deliverable pack &amp; what your lecturer grades for self-testing</h3>
<p>You can copy the complete pre-filled template from <code>chay/wdp301-d5-2-tu-kiem-tich-hop/mau-test-case-va-bug-log-clinicbook-g03.md</code> straight into your team's OneDrive Test Report and GitLab <code>.gitlab/issue_templates/Bug.md</code>. Before every On-going Assessment (45 minutes per team) and Final Presentation, run this 6-point checklist (note: exact LOC conversion rubrics are determined by your class lecturer — always follow your lecturer's rubric):</p>
<ul>
  <li><strong>Automated test command works cleanly:</strong> Running <code>npm test</code> (configured to <code>node --test</code> in <code>package.json</code>) auto-discovers and executes all unit + API tests for your core "gem" and exits with zero failures.</li>
  <li><strong>Both Happy Path and Sad/Boundary Paths proven:</strong> Your tests cover not only <code>201 Created</code>, but also <code>401</code>, <code>403</code> (IDOR), <code>422</code>, and <code>409</code> (duplicate-slot / business cutoff).</li>
  <li><strong>Test Case table traces back to SRS:</strong> Every critical <code>UC-xx</code> and <code>BR-xx</code> in your Iteration scope maps to at least one positive and one negative/boundary <code>TC-xx</code>.</li>
  <li><strong>Tasks/Issues Log on GitLab is alive and honest:</strong> Bugs discovered during self-testing and cross-testing are logged as GitLab Issues with reproducible steps, Severity/Priority labels, Milestone, linked fixing MRs (<code>Related to #47</code> + label <code>status::ready-for-retest</code>), and reporter sign-off before closing.</li>
  <li><strong>Zero stale mega-branches:</strong> Git graph on <code>main</code> shows steady small merges across the entire Iteration — not one giant commit pushed at 3:00 AM before class.</li>
  <li><strong>Clean separation of duties (or solo hat-switching):</strong> Every closed bug shows who re-tested and verified it on <code>main</code>.</li>
</ul>

<p><strong>Sample <code>package.json</code> &amp; file-naming rule for <code>node --test</code>:</strong> When you run <code>node --test</code> with no file arguments, Node.js only auto-discovers files matching patterns like <code>*.test.mjs</code>, <code>*-test.mjs</code>, <code>*_test.mjs</code>, <code>test-*.mjs</code>, or files inside a <code>test/</code> folder. Our lesson demo scripts use numeric prefixes (<code>01-...</code>, <code>02-...</code>) purely for lesson ordering, so we pass their paths explicitly; in your own WDP301 repository, put tests inside <code>test/</code> and end filenames with <code>.test.mjs</code> (e.g. <code>test/unit/booking-rules.test.mjs</code>, <code>test/api/appointments.test.mjs</code>) so <code>npm test</code> finds every file automatically:</p>
<pre><code class="language-json">{
  "name": "clinicbook-server",
  "type": "module",
  "scripts": {
    "dev": "node --watch server.mjs",
    "test": "node --test",
    "test:unit": "node --test test/unit/*.test.mjs",
    "test:api": "node --test test/api/*.test.mjs"
  }
}</code></pre>

<h3>🎯 What the lecturer asks</h3>
<p>During the 45-minute On-going Assessment and Final Presentation, lecturers frequently use FLM constructive questions <strong>CQ6.2</strong>, <strong>CQ7.2</strong>, and <strong>CQ7.3</strong> to probe whether you truly tested and integrated your own code:</p>

<ol>
  <li><strong>Question 1 (CQ7.3): "How did your team prove your core feature actually prevents double-booking instead of just working when one person clicks slowly?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "We separated the booking rules and Express app from <code>listen()</code> and verify this at two layers: our automated in-process API tests use a mock in-memory repository throwing duplicate-key error <code>11000</code> to prove Express translates it cleanly into <code>409 SLOT_CONFLICT</code> (alongside unit tests for <code>BR-02/04/05/07</code> and slot reopening <code>BR-06</code>); true uniqueness under concurrent requests is guaranteed by a partial unique index on real MongoDB, which our team also verified directly against MongoDB Atlas/local."</li>
      <li><strong>Weak answer:</strong> "I opened Chrome, booked a slot, refreshed, and saw the button disabled."</li>
      <li><strong>Why it fails:</strong> Disabling a button on the client proves zero server integrity; two users opening the page at the same second both see an enabled button.</li>
    </ul>
  </li>
  <li><strong>Question 2 (CQ7.3): "What integration bugs happened when connecting React to Express in this iteration, and where are they tracked?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "When integrating <code>UC-05</code> cancel cutoff, our backend correctly returned HTTP <code>409 CANCEL_CUTOFF_PASSED</code>, but the React alert rendered <code>[object Object]</code> because the component read <code>err.error</code> instead of <code>err.error.message</code>. We logged it as GitLab Issue <code>#47</code> linked to <code>TC-07</code>, assigned <code>severity::S2-Major</code> and <code>priority::P1-High</code>, merged the fix MR with <code>Related to #47</code>, moved the label to <code>status::ready-for-retest</code>, and let the reporter re-verify on <code>main</code> before closing the issue."</li>
      <li><strong>Weak answer:</strong> "We had a few tiny bugs but we fixed them in Messenger, so our GitLab Issue list is empty."</li>
      <li><strong>Why it fails:</strong> The Tasks/Issues Log is a graded deliverable; an empty bug log looks like zero testing or faked process.</li>
    </ul>
  </li>
  <li><strong>Question 3 (CQ6.2 / CQ7.2): "Why did your team still write a Test Case document if you already have automated <code>node:test</code> scripts?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "Unit and in-process API tests verify backend rules and security in milliseconds on every commit, while the Test Case table traces every SRS Use Case and Business Rule to end-to-end UI checks — catching display bugs like <code>#47</code> and responsive layout issues that backend tests cannot see."</li>
      <li><strong>Weak answer:</strong> "Because the template required an Excel file, so we copied the feature list and wrote PASS everywhere."</li>
      <li><strong>Why it fails:</strong> Copy-pasted PASS tables without concrete test data, boundary values, or bug links are immediately recognized as fake documentation.</li>
    </ul>
  </li>
  <li><strong>Question 4 (CQ7.3): "How did your team avoid huge merge conflicts at the end of Iteration 2?"</strong>
    <ul>
      <li><strong>Strong answer:</strong> "We locked the API contract first (Lesson 2.3), broke stories into 1–2 day issues, pulled <code>origin/main</code> onto feature branches every morning, ran <code>node --test</code> before every MR, and merged small green branches daily — as visible in our GitLab commit history."</li>
      <li><strong>Weak answer:</strong> "One person coded everything on their own laptop and uploaded a zip before the deadline."</li>
      <li><strong>Why it fails:</strong> Violates FLM teamwork requirements (every member must collaborate on GitLab in every phase) and destroys individual contribution/LOC evidence.</li>
    </ul>
  </li>
</ol>

<div class="callout ok"><strong>Quick situational check (2 mini-questions):</strong>
  <p><strong>Q1:</strong> One hour before Final Presentation, your teammate spots a typo in the big clinic title on the landing page (<code>"ClincBook"</code>). The booking flow still works 100%. How should you classify it?</p>
  <p><strong>Answer:</strong> <strong>Low Severity (<code>S4-Cosmetic</code>), High Priority (<code>P1-High</code>)</strong> — technically nothing crashes, but the panel will see it on Slide 1 in 60 minutes, so fix it immediately.</p>
  <p><strong>Q2:</strong> A developer writes <code>it('blocks 409', () =&gt; { goi(app, { ... }).then(r =&gt; assert.equal(r.status, 409)); });</code> without returning the Promise or using <code>async/await</code>. Why is this dangerous?</p>
  <p><strong>Answer:</strong> The test callback finishes immediately before the Promise resolves, so the test can pass as a <strong>false positive</strong> (or throw an unhandled rejection outside the test) even when the API breaks. Always use <code>async () =&gt; { const r = await goi(...); assert.equal(...); }</code>.</p>
</div>

<h3>How teams do this in industry</h3>
<ul>
  <li><strong>Automated tests as a merge gate (CI):</strong> In many software companies, teams protect <code>main</code> with a CI gate so a Merge Request is only merged once the automated unit + API test suite passes inside GitLab CI or GitHub Actions (we build that exact pipeline in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a>).</li>
  <li><strong>Excel Test Specs &amp; Evidence in enterprise and outsourcing projects:</strong> Across many enterprise and outsourcing software teams, developers and QA maintain detailed Test Specification spreadsheets (Unit Test / Integration Test) with attached screenshot/log evidence for every test case before delivery — see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-4-test-spec">Agile Teamwork — Lesson 9.4: Test Specs, Evidence &amp; UT Checklists</a>.</li>
  <li><strong>Regression test on every bug fix:</strong> Mature teams enforce a simple rule: every bug fix MR must include a new automated test that <em>fails before the fix and passes after the fix</em>, permanently immunizing the codebase against that bug.</li>
</ul>

<div class="note-ct"><strong>Real project note (cuongthai.com):</strong> On <strong>cuongthai.com</strong> (Next.js front end + Node.js/Express/TypeScript backend + PostgreSQL via Prisma), issues and feature tasks are tracked on its own Jira-style board called <strong>CT Work</strong>, and releases are deployed deliberately by script rather than blindly pushing straight to production. Catching contract mismatches and business-rule regressions locally before deploying protects live learners from broken lessons or quizzes.</div>

<h3>What interviewers will ask</h3>
<p>Internship (OJT) and junior fullstack interviewers frequently ask about testing and team integration using the <strong>STAR</strong> framework (Situation – Task – Action – Result):</p>
<ol>
  <li><strong>"Tell me about a tough bug your team found during a group project and how you tracked and fixed it."</strong>
    <br><em>How to answer (STAR):</em> Pick a concrete case like double-booking or error-format mismatch (<code>#47</code>). State the exact reproduction steps, how you checked DevTools Network + backend status code to isolate FE vs. BE, how you wrote an automated test for it, and how the reporter verified it on <code>main</code>.</li>
  <li><strong>"How do you test an Express API without spinning up a full database or external services?"</strong>
    <br><em>How to answer:</em> Explain separating pure business rules (unit tests with injected clock <code>nowFn</code>) and decoupling <code>app.mjs</code> from <code>server.mjs</code> using a repository abstraction so you can inject an in-memory repository for fast API tests, while keeping real database integration tests for critical constraints like MongoDB partial unique indexes.</li>
  <li><strong>"What would you do if your teammate kept code on a local branch for 10 days and caused massive merge conflicts right before a sprint demo?"</strong>
    <br><em>How to answer:</em> Resolve the immediate conflict calmly together by feature contract, run the automated test suite to verify nothing regressed, and then propose daily small MRs + morning <code>main</code> syncs in the Iteration Retrospective so it never recurs.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run the real unit &amp; API suites locally:</strong> Execute <code>node chay/wdp301-d5-2-tu-kiem-tich-hop/01-unit-test-vien-ngoc.mjs</code> and <code>02-api-test-trong-tien-trinh.mjs</code>. Confirm all 8 unit tests and 6 API tests pass.</li>
    <li><strong>Break one rule on purpose (mutation check):</strong> Temporarily change <code>&gt;= minLeadMinutes</code> to <code>&gt; minLeadMinutes</code> in <code>booking-rules.mjs</code>, re-run <code>01-unit-test-vien-ngoc.mjs</code>, watch the exact 30-minute boundary test turn red, then restore <code>&gt;=</code> so it turns green again.</li>
    <li><strong>Close the 2 coverage gaps in <code>UC-06</code>:</strong> Add <code>TC-09</code> (Happy Path: <code>PENDING -&gt; CONFIRMED -&gt; CHECKED_IN -&gt; COMPLETED</code>) and <code>TC-10</code> (Negative <code>BR-01</code>: receptionist walk-in booking collides with an existing slot) to your project's Test Case sheet (or a copy of <code>clinic-test-cases.json</code>) and re-run <code>03-kiem-truy-vet-test-case.mjs</code> until <code>Canh bao chat luong ho so: 0</code>.</li>
    <li><strong>Practice Bug Log &amp; Daily Integration:</strong>
      <ul>
        <li><em>Team mode (3–5 members):</em> Have Dev A test Dev B's screen from your ongoing project (Lesson 0.7), open at least 1 real GitLab Bug Issue with Steps/Expected/Actual/Severity/Priority, have Dev B merge a small fix branch referencing <code>Related to #...</code> and add label <code>status::ready-for-retest</code>, and let Dev A pull <code>main</code>, verify PASS, and close the Issue.</li>
        <li><em>Solo mode (self-study):</em> Switch hats explicitly — under the Tester hat, file 1 bug issue in your repo following <code>.gitlab/issue_templates/Bug.md</code>; under the Dev hat, create a <code>fix/issue-...</code> branch, add a failing test, fix it, merge into <code>main</code> with <code>Related to #...</code>, and set label <code>status::ready-for-retest</code>; switch back to Tester to verify on <code>main</code> and close.</li>
      </ul>
    </li>
  </ol>
  <p><strong>Done when:</strong> Your own WDP301 project has <code>"test": "node --test"</code> in <code>package.json</code> running at least 1 passing <code>*.test.mjs</code> unit file for its core "gem", 1 passing in-process API test covering happy/sad/boundary cases, a Test Case traceability table with zero uncovered required Business Rules, and at least 1 properly structured GitLab Bug Issue linked to a fix Merge Request (<code>Related to #...</code>), verified on <code>main</code>, and closed by the reporter.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Testing Pyramid</span><span class="v">A strategy putting many fast unit tests at the base, API/integration tests in the middle, and focused UI/E2E checks at the top.</span></div>
  <div class="kv"><span class="k">Unit Test</span><span class="v">An automated test verifying one isolated pure function or small module in milliseconds without network or database.</span></div>
  <div class="kv"><span class="k">In-process API Test</span><span class="v">Sending HTTP requests directly into an Express app inside the same Node process (no open port) to test routes, middleware, and error handling.</span></div>
  <div class="kv"><span class="k">Boundary Value Analysis (BVA)</span><span class="v">Testing inputs right on and adjacent to rule limits (e.g., 29 vs 30 minutes, 3 vs 4 bookings, 119 vs 120 minutes).</span></div>
  <div class="kv"><span class="k">Flaky Test</span><span class="v">A test that randomly passes or fails without code changes — often caused by calling <code>Date.now()</code> directly or sharing mutable state.</span></div>
  <div class="kv"><span class="k">Test Traceability Matrix (RTM)</span><span class="v">A mapping table linking every Test Case (<code>TC-xx</code>) back to SRS Use Cases (<code>UC-xx</code>) and Business Rules (<code>BR-xx</code>) to prove zero blind spots.</span></div>
  <div class="kv"><span class="k">Severity vs. Priority</span><span class="v">Severity measures technical damage (S1–S4); Priority measures how urgently the team must fix it (P1–P3).</span></div>
  <div class="kv"><span class="k">Big Bang Integration</span><span class="v">The anti-pattern of merging weeks of isolated branches at the last minute, causing massive conflicts and broken demos.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><strong>Self-testing is part of the WDP301 syllabus</strong> (FLM Sessions 11–16, 23–28, 35–40), not optional extra credit — and your Tasks/Issues Log is graded in every On-going Assessment and Final Presentation.</li>
  <li>Follow the <strong>Testing Pyramid</strong>: write fast <code>node:test</code> unit tests for pure "gem" business rules with injected time (<code>nowFn</code>), mid-layer in-process API tests for auth/IDOR/status codes/concurrency, and focused UI test cases for visual flows.</li>
  <li>Always decouple <code>app.mjs</code> from <code>server.mjs</code> and inject your repository layer so API tests run cleanly without port conflicts or manual DB clicking.</li>
  <li>Trace every Test Case (<code>TC-xx</code>) back to SRS Use Cases (<code>UC-xx</code>) and Business Rules (<code>BR-xx</code>) with both positive and negative/boundary checks.</li>
  <li>Log bugs transparently on GitLab with reproducible steps, Expected vs. Actual evidence, and clear Severity/Priority labels — and let the reporter verify on <code>main</code> before closing.</li>
  <li>Sync with <code>main</code> every morning and merge small green branches every 1–2 days to kill Big Bang integration forever (next up: reusing your tested API from a React Native client in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a> and building the full Chapter 5 Lab in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lesson 5.4</a>).</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Docs (node:test &amp; node:assert)</span><span class="lc-sub">Reference for Node's built-in test runner, describe/it hooks, strict assertions, and CLI options without extra packages.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Express Error Handling Guide</span><span class="lc-sub">Official guide on centralized error middleware and Express 5 automatic async error forwarding used in our API tests.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN HTTP Response Status Codes</span><span class="lc-sub">Authoritative definitions of 200, 201, 401, 403, 404, 409, 422, and 500 to assert accurately in API tests.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation (Issues, Labels &amp; Milestones)</span><span class="lc-sub">How to configure Issue templates, scoped labels (severity/priority/status), Issue Boards, and Merge Request issue links (Related to #id / Closes #id).</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Pro Git Book (2nd Edition)</span><span class="lc-sub">The official deep reference on branching, merging, and clean daily integration workflows.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Checklist of server-side validation, authentication, and authorization controls every API test suite should verify.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 5 · Bài 5.2 · Iteration 2–3 (Buổi FLM 11–16, 23–28, 35–40 · CLO2, CLO3, CLO4)</span>
<h2>Tự kiểm và tích hợp: unit test, test API, test case và nhật ký lỗi</h2>
<p class="lead">Viết xong đoạn mã chạy được một lần trên máy cá nhân mới chỉ là một nửa công việc trong một nhóm 3–5 người ở WDP301. Các vòng lặp pha Construction trong giáo trình đều bám nhịp thực hành bốn động từ: <strong>thiết kế, lập trình, tự kiểm, tích hợp (design, code, self-test, integrate)</strong>. Trong bài này, bạn sẽ áp dụng kim tự tháp kiểm thử, tự viết <em>unit test</em> (kiểm thử đơn vị) chạy thật bằng <code>node:test</code> tích hợp sẵn của Node.js, chạy <em>API test</em> (kiểm thử giao diện lập trình ứng dụng) trong tiến trình phủ đủ ca đúng/sai/biên/trùng khung giờ, lập bảng <em>Test Case</em> (ca kiểm thử) có truy vết ngược về SRS, mở <em>Bug Report</em> (báo cáo lỗi) chuẩn trên GitLab cho hồ sơ On-going, và tích hợp nhánh nhỏ hằng ngày để chấm dứt ác mộng gộp mã "Big Bang" nửa đêm.</p>

<div class="callout ok"><strong>Vị trí bài học trong giáo trình WDP301 (FLM sylID 12037):</strong> Phần này ứng trực tiếp với các buổi thực hành cốt lõi trong pha <strong>CONSTRUCTION</strong>: <strong>Buổi 11–16</strong> (Iteration 1 — được FLM ghi nguyên văn <em>"Practice: design, code, self-test, integrate"</em>), cùng nhịp thực hành tương ứng ở <strong>Buổi 23–28</strong> (Iteration 2) và <strong>Buổi 35–40</strong> (Iteration 3); nhịp tự kiểm và tích hợp này tiếp tục được duy trì sang <strong>Final Iteration (Buổi 43–52)</strong> thuộc pha <strong>CLOSING</strong>. Bài rèn <strong>CLO2</strong> (tách lớp/module sạch để kiểm thử độc lập), <strong>CLO3</strong> (xây chức năng web MERN tin cậy) và <strong>CLO4</strong> (kỷ luật nghề nghiệp cùng nhật ký công việc/lỗi minh bạch); trả lời trực tiếp các câu hỏi kiến tạo <strong>CQ6.2</strong> (luật nghiệp vụ từng màn hình), <strong>CQ7.2</strong> (các module mã cần có) và <strong>CQ7.3</strong> (tích hợp các màn hình và lỗi tích hợp hay gặp). Như đã nhấn mạnh ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-8-1-advanced">Bài 8.1</a>, <strong>tự kiểm (self-test) NẰM TRONG giáo trình</strong> và được chấm thông qua <strong>Nhật ký Task/Issue (Tasks/Issues Log)</strong> cùng phần demo trực tiếp ở cả 3 lần <strong>On-going Assessment (20%/lần, 45 phút/nhóm)</strong> và <strong>Thuyết trình cuối kỳ (40%, 45 phút/nhóm)</strong>. Bạn đã xây tính năng lõi "viên ngọc" ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Bài 5.1</a> và chốt hợp đồng API/lỗi FE–BE ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>; bài này giúp bạn chứng minh viên ngọc đó chạy đúng dưới áp lực thật và gộp nhánh sạch mỗi ngày.</div>

<h3>1. Vì sao "em bấm thử một lần trên localhost thấy chạy" luôn gãy ở buổi On-going (CQ7.3)</h3>
<p>Hãy hình dung cảnh tượng quen thuộc ở hầu hết lớp WDP301 FPTU đêm trước buổi On-going Assessment 2. Bốn thành viên nhóm <strong>ClinicBook (Nhóm G03)</strong> lặng lẽ code trên bốn nhánh Git riêng biệt suốt mười ngày. Ai cũng mở trình duyệt bấm thử màn hình của mình một lần, không thấy dòng đỏ nào liền nhắn lên nhóm: "Phần em xong rồi nhé!". Đúng 23 giờ, cả nhóm gộp cả bốn nhánh vào <code>main</code>:</p>
<ul>
  <li>Thành viên A vừa đổi tên trường <code>slotTime</code> thành <code>startTime</code> trong controller đặt lịch, làm biểu mẫu đặt lịch của thành viên B hỏng trắng.</li>
  <li>Thành viên C chỉnh lại nút hủy lịch ở front end nhưng không ai phát hiện khi hủy sát giờ (còn 119 phút), màn hình hiện nguyên chữ <code>[object Object]</code> thay vì câu hướng dẫn gọi lễ tân.</li>
  <li>Thành viên D quên kiểm tra <code>item.patientId === req.user.id</code> ở API hủy lịch, để hở lỗ hổng <strong>IDOR</strong> (Insecure Direct Object Reference — truy cập trái phép tài nguyên của người khác qua mã định danh), bị giảng viên bắt bài trong mười giây khi hỏi đáp.</li>
  <li>Cả nhóm không có lấy một dòng test tự động hay bảng Test Case nào, thế là thức tới 4 giờ sáng bấm tay từng nút — sửa xong màn này lại âm thầm làm vỡ màn kia.</li>
</ul>
<p>Hãy liên tưởng tới <strong>nhà máy lắp ráp xe máy</strong>. Không kỹ sư nào đợi hàn xong cả chiếc xe rồi mới phóng ra quốc lộ thử một lần cầu may xem phanh có ăn không. Họ kiểm ở ba tầng: đầu tiên thử riêng cụm phanh trên bàn máy (<strong>unit test</strong> — kiểm thử đơn vị), kế tiếp nối tay phanh với dây dầu và bánh xe để bóp thử lực hãm (<strong>API / integration test</strong> — kiểm thử tích hợp), cuối cùng mới chạy thử vài vòng trong sân nhà máy (<strong>UI / end-to-end test</strong> — kiểm thử đầu-cuối trên giao diện). Đội phần mềm làm y hệt như vậy — và họ lắp ghép từng cụm nhỏ mỗi ngày thay vì đổ đống linh kiện vào đêm cuối.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d5-2-tu-kiem-tich-hop-a1.webp" alt="Minh hoạ kết hợp kim tự tháp kiểm thử ba tầng (đáy rộng gồm các unit test nhanh, tầng giữa kiểm API và bảo mật, đỉnh nhỏ kiểm giao diện trình duyệt) cùng mạch tích hợp các nhánh nhỏ hằng ngày vào nhánh chính xanh mượt thay cho mớ rối gộp dồn cuối kỳ"></p>

<h3>2. Kim tự tháp kiểm thử (Testing Pyramid) — đổ công vào đâu cho đồ án 1 học kỳ</h3>
<p>Khi nghe "viết test", sinh viên thường tưởng ngay tới cảnh ngồi bấm tay mọi biểu mẫu trên Chrome suốt hai tiếng, hoặc cố cài công cụ tự động hóa trình duyệt nặng nề ngay từ tuần 2. Hình dáng ngược đời đó gọi là <strong>phản mẫu nón kem ngược (Ice-cream Cone anti-pattern)</strong>: dồn gần hết công sức vào việc bấm tay chậm chạp ở tầng giao diện, trong khi bên dưới gần như không có test tự động nhanh nào. Cứ mỗi lần ai đó sửa một dòng ở backend, việc bấm test lại cả web quá mệt mỏi khiến cả nhóm dần bỏ luôn việc kiểm thử.</p>
<p>Hình dáng lành mạnh là <strong>Kim tự tháp kiểm thử (Testing Pyramid)</strong> (bạn đã học nền lý thuyết ở môn <a href="/academy/courses/software-testing">SWT301</a>; muốn học sâu và đo thực tế từng tầng, xem thêm <a href="/courses/testing/learn?lessonSlug=tst-0-1-kim-tu-thap">Khoá Testing — Bài 0.2: Kim tự tháp test</a>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Đỉnh — Kiểm thử E2E / UI thủ công (Ít nhất, chậm nhất)</span><span class="lz-v">Bấm qua các luồng người dùng cốt lõi trên trình duyệt (đăng ký → đặt lịch → hủy lịch → check-in), rà bố cục responsive, thông báo tiếng Việt và trạng thái hiển thị. Ghi kết quả vào bảng Test Case.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng giữa — Kiểm thử API / Tích hợp (Vừa phải, nhanh)</span><span class="lz-v">Gửi request HTTP thật vào app Express (route, xác thực JWT, middleware validate, service, bộ xử lý lỗi) để kiểm mã trạng thái (<code>201</code>, <code>401</code>, <code>403</code>, <code>409</code>, <code>422</code>), chốt bảo mật và ca tương tranh.</span></div>
  <div class="lz-layer"><span class="lz-k">Đáy rộng — Unit Test / Kiểm thử đơn vị (Nhiều nhất, tính bằng mili-giây)</span><span class="lz-v">Kiểm các hàm luật nghiệp vụ thuần (pure function) hoàn toàn cô lập bằng <code>node:test</code> + <code>node:assert/strict</code> — không Express, không MongoDB, không mạng. Phản hồi tức thì mỗi khi lưu tệp.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Tầng kiểm thử</th>
      <th>Kiểm gì trong ClinicBook G03</th>
      <th>Tốc độ &amp; chi phí</th>
      <th>Công cụ cho WDP301</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Unit Test</strong> (Đơn vị)</td>
      <td>Các luật nghiệp vụ thuần: đặt trước 30 phút (<code>BR-02</code>), định dạng SĐT/ghi chú (<code>BR-04</code>), mốc hủy 2 giờ (<code>BR-05</code>), bảng chuyển trạng thái (<code>BR-07</code>)</td>
      <td>Chạy vài mili-giây; không cần cấu hình rườm rà</td>
      <td><code>node:test</code> + <code>node:assert/strict</code> có sẵn trong Node 22 LTS</td>
    </tr>
    <tr>
      <td><strong>API / Integration Test</strong> (Tích hợp)</td>
      <td>Cả đường ống Express: xác thực JWT (<code>401</code>), role &amp; quyền sở hữu IDOR (<code>403</code>), validate (<code>422</code>), tranh chấp đặt trùng &amp; giới hạn 3 lịch mở (<code>409</code>), hủy mở lại khung giờ (<code>BR-06</code>)</td>
      <td>Chạy vài chục mili-giây (ngay trong tiến trình)</td>
      <td><code>node:test</code> + hàm gọi trong tiến trình (hoặc Supertest / Postman)</td>
    </tr>
    <tr>
      <td><strong>Manual UI / E2E Test</strong> (Giao diện)</td>
      <td>Hành trình người dùng qua các màn React <code>SCR-01..SCR-11</code>, hộp cảnh báo lỗi, trạng thái tải/rỗng, độ rộng di động <code>375px</code></td>
      <td>Tốn vài phút mỗi lượt; mắt người bắt được lỗi vỡ giao diện &amp; chữ hiển thị</td>
      <td>Bảng Test Case có cấu trúc (Excel/Markdown) + Chrome DevTools</td>
    </tr>
  </tbody>
</table>

<div class="callout warn"><strong>Nguyên tắc thực dụng cho nhóm WDP301:</strong> Bạn không cần chạy theo con số ảo "100% độ phủ dòng lệnh" trên mấy hàm getter đơn giản. Hãy dồn test tự động vào đúng <strong>"viên ngọc" (tính năng lõi)</strong>, các rào chắn xác thực/IDOR, và mọi lỗi từng xuất hiện một lần (để nó không bao giờ quay lại phá buổi demo).</div>

<h3>3. Unit test luật nghiệp vụ "viên ngọc" bằng <code>node:test</code> (chạy thật)</h3>
<p>Từ Node.js 20/22 LTS, bạn <strong>không cần cài thêm</strong> Jest, Mocha hay bất kỳ thư viện ngoài nào để bắt đầu viết unit test. Node đã tích hợp sẵn bộ chạy test (<em>test runner</em>) tên <code>node:test</code> và bộ khẳng định nghiêm ngặt (<em>strict assertion</em>) tên <code>node:assert/strict</code>. Mọi thành viên trong nhóm cài Node 22 đều chạy được ngay lệnh <code>node --test</code> mà không tốn công cấu hình.</p>
<p>Để "viên ngọc" đặt lịch ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Bài 5.1</a> dễ viết unit test nhất, hãy tách phần luật nghiệp vụ thuần ra khỏi route Express thành một module độc lập (<code>booking-rules.mjs</code>) nhận toàn bộ đầu vào — <strong>kể cả mốc thời gian hiện tại <code>nowMs</code></strong> — qua tham số. Nếu hàm tự gọi <code>Date.now()</code> bên trong, bộ test viết hôm nay xanh mượt nhưng sang tháng sau sẽ tự động đỏ lòm!</p>
<p>Khi thiết kế các ca unit test, hãy nhớ hai kỹ thuật kinh điển (xem học sâu tại <a href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan">Khoá Testing — Bài 1.4: Test hàm thuần</a> và <a href="/courses/testing/learn?lessonSlug=tst-2-2-thoi-gian">Bài 2.2: Kiểm soát thời gian</a>):</p>
<ul>
  <li><strong>Mô hình AAA (Arrange – Act – Assert — Chuẩn bị – Hành động – Khẳng định):</strong> Dựng dữ liệu cố định (Arrange), gọi hàm đúng 1 lần (Act), rồi khẳng định kết quả chính xác (Assert).</li>
  <li><strong>Phân vùng tương đương (Equivalence Partitioning) &amp; Phân tích giá trị biên (Boundary Value Analysis — BVA):</strong> Lỗi lập trình cực kỳ thích trốn ngay trên đường biên (nhầm <code>&gt;</code> với <code>&gt;=</code>). Với <code>BR-02</code> ("trước ít nhất 30 phút"), nhất định phải kiểm đúng biên <strong>30 phút</strong> (được đặt) và biên dưới <strong>29 phút</strong> (bị chặn). Với <code>BR-05</code> ("hủy trước ít nhất 120 phút"), kiểm <strong>120 phút</strong> đối đầu <strong>119 phút</strong>. Với <code>BR-04</code> ("ghi chú 5–500 ký tự"), kiểm đúng <strong>4</strong>, <strong>5</strong> và <strong>501</strong> ký tự.</li>
</ul>

<p>Trước tiên là module luật nghiệp vụ thuần tách riêng cho ClinicBook G03 (<code>chay/wdp301-d5-2-tu-kiem-tich-hop/booking-rules.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// booking-rules.mjs — Cac ham thuan (pure functions) cho luat nghiep vu "vien ngoc" ClinicBook G03</span>
<span class="tok-comment">// Khong cham Express, khong cham MongoDB; nhan nowMs tu ngoai de unit test lap lai 100%.</span>
export const ACTIVE_STATUSES = new Set(['PENDING', 'CONFIRMED']);

export const ALLOWED_TRANSITIONS = Object.freeze({
  PENDING: ['CONFIRMED', 'CANCELLED'],
  CONFIRMED: ['CHECKED_IN', 'CANCELLED'],
  CHECKED_IN: ['COMPLETED'],
  COMPLETED: [],
  CANCELLED: []
});

const VN_OFFSET = '+07:00';
const DATE_RE = /^&#92;d{4}-&#92;d{2}-&#92;d{2}$/;
const TIME_RE = /^([01]&#92;d|2[0-3]):(00|30)$/;
const PHONE_RE = /^0&#92;d{9}$/;

export function makeSlotKey(doctorId, slotDate, slotTime) {
  return &#96;&#36;{String(doctorId).trim()}::&#36;{slotDate}::&#36;{slotTime}&#96;;
}

export function parseVnSlotToMs(slotDate, slotTime) {
  if (!DATE_RE.test(String(slotDate)) || !TIME_RE.test(String(slotTime))) {
    return Number.NaN;
  }
  const ms = Date.parse(&#96;&#36;{slotDate}T&#36;{slotTime}:00&#36;{VN_OFFSET}&#96;);
  if (Number.isNaN(ms)) return Number.NaN;
  <span class="tok-comment">// Chan ngay khong ton tai nhu 2026-02-30 bi JS tu don sang thang 3</span>
  const check = new Date(ms + 7 * 60 * 60 * 1000);
  const y = check.getUTCFullYear();
  const m = String(check.getUTCMonth() + 1).padStart(2, '0');
  const d = String(check.getUTCDate()).padStart(2, '0');
  if (&#96;&#36;{y}-&#36;{m}-&#36;{d}&#96; !== slotDate) return Number.NaN;
  return ms;
}

export function validateBookingPayload(input) {
  const errors = [];
  const data = input &amp;&amp; typeof input === 'object' ? input : {};
  const doctorId = typeof data.doctorId === 'string' ? data.doctorId.trim() : '';
  if (!doctorId) errors.push({ field: 'doctorId', message: 'Thieu ma bac si.' });

  const slotDate = typeof data.slotDate === 'string' ? data.slotDate.trim() : '';
  const slotTime = typeof data.slotTime === 'string' ? data.slotTime.trim() : '';
  if (Number.isNaN(parseVnSlotToMs(slotDate, slotTime))) {
    errors.push({ field: 'slotTime', message: 'Ngay/gio khong hop le (dung YYYY-MM-DD va khung 30 phut nhu 09:00, 09:30).' });
  }

  const patientPhone = typeof data.patientPhone === 'string' ? data.patientPhone.trim() : '';
  if (!PHONE_RE.test(patientPhone)) {
    errors.push({ field: 'patientPhone', message: 'So dien thoai phai gom dung 10 chu so va bat dau bang 0.' });
  }

  const symptomNote = typeof data.symptomNote === 'string' ? data.symptomNote.trim() : '';
  if (symptomNote.length &lt; 5 || symptomNote.length &gt; 500) {
    errors.push({ field: 'symptomNote', message: 'Ghi chu trieu chung phai tu 5 den 500 ky tu.' });
  }
  return errors;
}

export function isSlotBeyondCutoff(slotDate, slotTime, nowMs, minLeadMinutes = 30) {
  const slotMs = parseVnSlotToMs(slotDate, slotTime);
  if (Number.isNaN(slotMs)) return false;
  return (slotMs - nowMs) / 60000 &gt;= minLeadMinutes;
}

export function canPatientCancel(slotDate, slotTime, nowMs, minCancelMinutes = 120) {
  const slotMs = parseVnSlotToMs(slotDate, slotTime);
  if (Number.isNaN(slotMs)) return false;
  return (slotMs - nowMs) / 60000 &gt;= minCancelMinutes;
}

export function canTransitionStatus(currentStatus, nextStatus) {
  const allowed = ALLOWED_TRANSITIONS[currentStatus];
  return Array.isArray(allowed) &amp;&amp; allowed.includes(nextStatus);
}</code></pre>

<p>Tiếp theo là tệp unit test chạy thật bằng <code>node:test</code> và <code>node:assert/strict</code> (<code>chay/wdp301-d5-2-tu-kiem-tich-hop/01-unit-test-vien-ngoc.mjs</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-unit-test-vien-ngoc.mjs — Unit test luat nghiep vu "vien ngoc" bang node:test (chay that)</span>
import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import {
  canPatientCancel,
  canTransitionStatus,
  isSlotBeyondCutoff,
  parseVnSlotToMs,
  validateBookingPayload
} from './booking-rules.mjs';

<span class="tok-comment">// Co dinh moc thoi gian "hien tai": 08:30 ngay 2026-06-15 gio Viet Nam (+07:00)</span>
const FIXED_NOW_MS = Date.parse('2026-06-15T08:30:00+07:00');

describe('BR-02: Chi dat khung gio tuong lai truoc it nhat 30 phut', { concurrency: false }, () =&gt; {
  it('cho phep dat khung gio dung moc bien 30 phut (09:00 khi bay gio la 08:30)', () =&gt; {
    const allowed = isSlotBeyondCutoff('2026-06-15', '09:00', FIXED_NOW_MS, 30);
    assert.equal(allowed, true);
  });

  it('tu choi khung gio sat gio 29 phut (bien duoi)', () =&gt; {
    const now0831 = Date.parse('2026-06-15T08:31:00+07:00');
    const allowed = isSlotBeyondCutoff('2026-06-15', '09:00', now0831, 30);
    assert.equal(allowed, false);
  });

  it('tu choi khung gio trong qua khu hoac ngay khong ton tai (2026-02-30)', () =&gt; {
    assert.equal(isSlotBeyondCutoff('2026-06-15', '08:00', FIXED_NOW_MS, 30), false);
    assert.equal(Number.isNaN(parseVnSlotToMs('2026-02-30', '09:00')), true);
  });
});

describe('BR-04: Validate dinh dang so dien thoai va ghi chu trieu chung', { concurrency: false }, () =&gt; {
  const validPayload = {
    doctorId: 'doc-01',
    slotDate: '2026-06-15',
    slotTime: '09:00',
    patientPhone: '0912345678',
    symptomNote: 'Dau hong nhe 2 ngay'
  };

  it('tra mang loi rong voi du lieu hop le (ca duong)', () =&gt; {
    assert.deepEqual(validateBookingPayload(validPayload), []);
  });

  it('bat loi so dien thoai sai do dai hoac khong bat dau bang 0', () =&gt; {
    const errs = validateBookingPayload({ ...validPayload, patientPhone: '8491234567' });
    assert.equal(errs.length, 1);
    assert.equal(errs[0].field, 'patientPhone');
  });

  it('kiem tra bien do dai symptomNote: 4 ky tu loi, 5 ky tu dat, 501 ky tu loi', () =&gt; {
    assert.equal(validateBookingPayload({ ...validPayload, symptomNote: 'Ho n' }).length, 1);
    assert.equal(validateBookingPayload({ ...validPayload, symptomNote: 'Ho nh' }).length, 0);
    assert.equal(validateBookingPayload({ ...validPayload, symptomNote: 'a'.repeat(501) }).length, 1);
  });
});

describe('BR-05 &amp; BR-07: Huy lich truoc 2 gio va vong doi chuyen trang thai', { concurrency: false }, () =&gt; {
  it('BR-05: dung 120 phut duoc tu huy, 119 phut bi tu choi', () =&gt; {
    assert.equal(canPatientCancel('2026-06-15', '10:30', FIXED_NOW_MS, 120), true);
    const now0831 = Date.parse('2026-06-15T08:31:00+07:00');
    assert.equal(canPatientCancel('2026-06-15', '10:30', now0831, 120), false);
  });

  it('BR-07: cho phep luong hop le va chan chuyen nguoc tu CANCELLED / COMPLETED', () =&gt; {
    assert.equal(canTransitionStatus('PENDING', 'CONFIRMED'), true);
    assert.equal(canTransitionStatus('CONFIRMED', 'CHECKED_IN'), true);
    assert.equal(canTransitionStatus('CHECKED_IN', 'COMPLETED'), true);
    assert.equal(canTransitionStatus('CANCELLED', 'CONFIRMED'), false);
    assert.equal(canTransitionStatus('COMPLETED', 'CANCELLED'), false);
    assert.equal(canTransitionStatus('PENDING', 'COMPLETED'), false);
  });
});</code></pre>
<p>Kết quả chạy thật lệnh <code>node chay/wdp301-d5-2-tu-kiem-tich-hop/01-unit-test-vien-ngoc.mjs</code>:</p>
<div class="out">▶ BR-02: Chi dat khung gio tuong lai truoc it nhat 30 phut
  ✔ cho phep dat khung gio dung moc bien 30 phut (09:00 khi bay gio la 08:30) (2.24075ms)
  ✔ tu choi khung gio sat gio 29 phut (bien duoi) (0.194292ms)
  ✔ tu choi khung gio trong qua khu hoac ngay khong ton tai (2026-02-30) (0.130375ms)
✔ BR-02: Chi dat khung gio tuong lai truoc it nhat 30 phut (3.331084ms)
▶ BR-04: Validate dinh dang so dien thoai va ghi chu trieu chung
  ✔ tra mang loi rong voi du lieu hop le (ca duong) (0.761167ms)
  ✔ bat loi so dien thoai sai do dai hoac khong bat dau bang 0 (0.120458ms)
  ✔ kiem tra bien do dai symptomNote: 4 ky tu loi, 5 ky tu dat, 501 ky tu loi (0.078083ms)
✔ BR-04: Validate dinh dang so dien thoai va ghi chu trieu chung (1.13775ms)
▶ BR-05 &amp; BR-07: Huy lich truoc 2 gio va vong doi chuyen trang thai
  ✔ BR-05: dung 120 phut duoc tu huy, 119 phut bi tu choi (0.1265ms)
  ✔ BR-07: cho phep luong hop le va chan chuyen nguoc tu CANCELLED / COMPLETED (0.09875ms)
✔ BR-05 &amp; BR-07: Huy lich truoc 2 gio va vong doi chuyen trang thai (0.343792ms)
ℹ tests 8
ℹ suites 3
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 9.088417</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gọi thẳng <code>Date.now()</code> trong hàm nghiệp vụ và viết test "xanh giả" (false positive).</strong> Hai lỗi kinh điển khiến bộ unit test của sinh viên trở nên vô dụng: (1) Gắn cứng ngày hẹn kiểu <code>2026-06-15</code> trong bài test nhưng bên trong hàm lại gọi <code>Date.now()</code> — viết hôm nay (trước 15/6/2026) thì chạy xanh, nhưng sau ngày đó bộ test tự động đỏ dù bạn không sửa gì (<em>flaky test</em> — test chập chờn); luôn truyền <code>nowMs</code> (hoặc hàm đồng hồ <code>nowFn</code>) từ ngoài vào. (2) Viết test bất đồng bộ mà quên <code>await</code> hoặc chỉ kiểm tra qua loa <code>res.status !== 500</code> — test vẫn báo xanh ngay cả khi API hỏng trả về <code>400</code> thay vì <code>201</code>. Luôn khẳng định chính xác cả mã trạng thái HTTP lẫn <code>error.code</code> hoặc giá trị trường trả về.</p></div>

<h3>4. Test API trong tiến trình cho ca đúng, sai, biên và tương tranh (chạy thật)</h3>
<p>Unit test chứng minh từng luật chạy đúng khi đứng một mình, nhưng bug thật rất hay ẩn ở chỗ nối giữa các tầng: bạn có lỡ quên gắn <code>requireAuth</code> trên một route không? Middleware <code>express.json()</code> đã chạy trước validate chưa? Bộ xử lý lỗi Express 5 có dịch đúng lỗi trùng khóa (<code>code === 11000</code>) thành HTTP <code>409 SLOT_CONFLICT</code> thay vì văng lỗi <code>500</code> thô ra ngoài không? Đó là nhiệm vụ của <strong>API test</strong> (xem sâu thêm ở <a href="/courses/testing/learn?lessonSlug=tst-5-1-supertest">Khoá Testing — Bài 5.1: Supertest</a> và <a href="/courses/testing/learn?lessonSlug=tst-5-2-xac-thuc">Bài 5.2: Test xác thực và phân quyền</a>).</p>
<p>Hãy nhớ lại nguyên tắc kiến trúc sạch bạn đã thực hành ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>: <strong>tách <code>app.mjs</code> (khởi tạo và xuất app Express) khỏi <code>server.mjs</code> (gọi <code>app.listen(PORT)</code>)</strong>, đồng thời tiêm tầng kho lưu trữ (<code>repo</code>) và đồng hồ (<code>nowFn</code>). Nhờ <code>app</code> bản chất chỉ là một hàm xử lý HTTP chuẩn của Node.js, ta có thể gọi nó <strong>ngay trong tiến trình (in-process)</strong> bằng <code>cong-cu/goi-app.mjs</code> mà không cần mở cổng mạng hay bật MongoDB — toàn bộ middleware, kiểm tra JWT, router và error handler vẫn chạy y như thật!</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tách luật &amp; kho bộ nhớ</span><span class="lz-d">Giữ luật thuần trong <code>booking-rules.mjs</code> và thay MongoDB bằng kho bộ nhớ (in-memory repository) trong test (mô phỏng partial unique index <code>BR-01</code> và mở lại slot <code>BR-06</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Xuất hàm <code>createApp()</code></span><span class="lz-d">Lắp middleware Express 5, lớp bảo vệ JWT, các route và error handler tập trung trong <code>app.mjs</code> — tuyệt đối không gọi <code>listen()</code> ở đây.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Dọn sạch trước mỗi test</span><span class="lz-d">Gọi <code>repo.reset()</code> và đặt lại <code>currentNowMs</code> trong <code>beforeEach()</code> để test trước không làm bẩn dữ liệu của test sau dù chạy theo thứ tự nào.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Phủ đủ 4 nhóm ca</span><span class="lz-d">Kiểm đủ ca đúng (happy path), ca sai/bảo mật (<code>401</code>/<code>403</code> IDOR/<code>422</code>), ca biên (29 vs 30 phút, 3 vs 4 lịch mở) và dịch lỗi trùng khoá (<code>11000</code> &rarr; <code>409</code>).</span></div>
</div>

<p>Dưới đây là phần lõi của <code>chay/wdp301-d5-2-tu-kiem-tich-hop/app.mjs</code> (nhận <code>repo</code> và <code>nowFn</code> từ ngoài, thực thi <code>BR-01..BR-08</code> và trả khuôn lỗi JSON thống nhất từ Bài 2.3):</p>
<pre><code class="language-javascript"><span class="tok-comment">// Trich doan chay/wdp301-d5-2-tu-kiem-tich-hop/app.mjs — Express 5 tach roi listen()</span>
export function createApp({
  repo = createMemoryAppointmentRepo(),
  nowFn = () =&gt; Date.now(),
  jwtSecret = 'clinicbook-test-secret-only'
} = {}) {
  const app = express();
  app.use(express.json({ limit: '50kb' }));

  <span class="tok-comment">// UC-03 (Vien ngoc): Dat lich kham chong trung khung gio (BR-01..BR-04)</span>
  app.post('/api/v1/appointments', requireAuth, requireRole('patient'), async (req, res) =&gt; {
    const details = validateBookingPayload(req.body);
    if (details.length &gt; 0) {
      throw new AppError(422, 'VALIDATION_ERROR', 'Du lieu dat lich chua hop le.', details);
    }
    const { doctorId, slotDate, slotTime, patientPhone, symptomNote } = req.body;
    if (!isSlotBeyondCutoff(slotDate, slotTime, nowFn(), 30)) {
      throw new AppError(422, 'SLOT_TOO_SOON', 'Chi duoc dat khung gio cach thoi diem hien tai it nhat 30 phut.');
    }
    const activeCount = await repo.countActiveByPatient(req.user.id);
    if (activeCount &gt;= 3) {
      throw new AppError(409, 'MAX_ACTIVE_BOOKINGS', 'Ban chi duoc giu toi da 3 lich hen dang mo cung luc.');
    }
    <span class="tok-comment">// Luon lay patientId tu JWT (req.user.id), bo qua patientId gia mao trong req.body</span>
    try {
      const created = await repo.createAtomic({
        patientId: req.user.id, doctorId: doctorId.trim(),
        slotDate: slotDate.trim(), slotTime: slotTime.trim(),
        patientPhone: patientPhone.trim(), symptomNote: symptomNote.trim()
      });
      res.status(201).json({ success: true, data: created });
    } catch (err) {
      if (err?.code === 11000) {
        throw new AppError(409, 'SLOT_CONFLICT', 'Khung gio nay vua co nguoi dat. Vui long chon khung gio khac.');
      }
      throw err;
    }
  });
  <span class="tok-comment">// ... cac route GET /my, GET /:id (BR-08 IDOR), PATCH /:id/cancel (BR-05/06), PATCH /:id/status (BR-07) ...</span>
  return { app, repo };
}</code></pre>

<div class="callout warn"><strong>Cảnh báo — Đừng chép nguyên cấu hình rút gọn này vào đồ án thật:</strong> Trong trích đoạn <code>app.mjs</code> ở trên, phần định nghĩa <code>requireAuth</code> và <code>requireRole</code> được lược bớt cho gọn, route <code>/api/v1/auth/login</code> bỏ qua kiểm tra mật khẩu và <code>jwtSecret</code> gắn cứng chuỗi mẫu chỉ để chạy demo tự động không cần CSDL. Trong đồ án WDP301 thật, đăng nhập bắt buộc phải so khớp mật khẩu băm bằng <code>bcrypt.compare()</code>, <code>jwtSecret</code> phải lấy từ biến môi trường <code>process.env.JWT_SECRET</code>, và hai middleware <code>requireAuth</code> / <code>requireRole</code> (xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a>) phải kiểm token cùng phân quyền đầy đủ.</div>

<p>Bây giờ ta chạy bộ test API trong tiến trình hoàn chỉnh (<code>chay/wdp301-d5-2-tu-kiem-tich-hop/02-api-test-trong-tien-trinh.mjs</code>, đánh mã <code>API-01..API-06</code>) phủ ca đúng, bảo mật (<code>401</code>, giả mạo <code>patientId</code>, chống IDOR <code>403</code>), validate &amp; biên thời gian, biên tối đa 3 lịch mở, hủy lịch mở lại khung giờ, vòng đời trạng thái và kiểm chứng dịch lỗi trùng khoá (<code>11000</code> &rarr; <code>409 SLOT_CONFLICT</code>):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-api-test-trong-tien-trinh.mjs — Test API Express 5 trong tien trinh bang cong-cu/goi-app.mjs + node:test</span>
import { beforeEach, describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { goi } from '../../cong-cu/goi-app.mjs';
import { createApp } from './app.mjs';

let currentNowMs = Date.parse('2026-06-15T08:30:00+07:00');
const { app, repo } = createApp({ nowFn: () =&gt; currentNowMs });

async function loginAs(email) {
  const res = await goi(app, { method: 'POST', url: '/api/v1/auth/login', body: { email } });
  assert.equal(res.status, 200);
  return res.body.data.accessToken;
}

describe('API Test ClinicBook G03 (trong tien trinh, khong mo cong)', { concurrency: false }, () =&gt; {
  let tokenAn, tokenBinh, tokenLeTan;

  beforeEach(async () =&gt; {
    repo.reset();
    currentNowMs = Date.parse('2026-06-15T08:30:00+07:00');
    tokenAn = await loginAs('an.nv@example.com');
    tokenBinh = await loginAs('binh.tt@example.com');
    tokenLeTan = await loginAs('linh.lt@example.com');
  });

  it('API-01 (Happy path): dat lich hop le -&gt; 201 Created va tu gan patientId tu JWT', async () =&gt; {
    const res = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: {
        patientId: 'pat-binh', <span class="tok-comment">// Co tinh gia mao chu so huu trong body -&gt; server phai bo qua</span>
        doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '09:00',
        patientPhone: '0912345678', symptomNote: 'Kham noi tong quat dinh ky'
      }
    });
    assert.equal(res.status, 201);
    assert.equal(res.body.data.patientId, 'pat-an');
    assert.equal(res.body.data.status, 'PENDING');
  });

  it('API-02 (Ca sai &amp; bao mat): thieu token -&gt; 401; du lieu sai -&gt; 422; dat sat gio 29 phut -&gt; 422', async () =&gt; {
    const noAuth = await goi(app, { method: 'GET', url: '/api/v1/appointments/my' });
    assert.equal(noAuth.status, 401);
    assert.equal(noAuth.body.error.code, 'UNAUTHORIZED');

    const badFormat = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '09:15', patientPhone: '123', symptomNote: 'Ho' }
    });
    assert.equal(badFormat.status, 422);
    assert.equal(badFormat.body.error.details.length, 3);

    currentNowMs = Date.parse('2026-06-15T08:31:00+07:00');
    const tooSoon = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '09:00', patientPhone: '0912345678', symptomNote: 'Dau dau nhe tu sang' }
    });
    assert.equal(tooSoon.status, 422);
    assert.equal(tooSoon.body.error.code, 'SLOT_TOO_SOON');
  });

  it('API-03 (Mo phong trung khung gio BR-01): 2 request cung slot -&gt; 1 ma 201, 1 ma 409 (dich loi 11000)', async () =&gt; {
    const payload = { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '10:00', patientPhone: '0912345678', symptomNote: 'Kham tai mui hong' };
    const [r1, r2] = await Promise.all([
      goi(app, { method: 'POST', url: '/api/v1/appointments', headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; }, body: payload }),
      goi(app, { method: 'POST', url: '/api/v1/appointments', headers: { authorization: &#96;Bearer &#36;{tokenBinh}&#96; }, body: payload })
    ]);
    assert.deepEqual([r1.status, r2.status].sort((a, b) =&gt; a - b), [201, 409]);
  });

  it('API-04 (Bien BR-03): giu toi da 3 lich dang mo, lich thu 4 bi chan 409 MAX_ACTIVE_BOOKINGS', async () =&gt; {
    for (const slotTime of ['09:30', '10:00', '10:30']) {
      const ok = await goi(app, {
        method: 'POST', url: '/api/v1/appointments',
        headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
        body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime, patientPhone: '0912345678', symptomNote: 'Dat lich theo doi dinh ky' }
      });
      assert.equal(ok.status, 201);
    }
    const fourth = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '11:00', patientPhone: '0912345678', symptomNote: 'Co tinh dat lich thu 4' }
    });
    assert.equal(fourth.status, 409);
    assert.equal(fourth.body.error.code, 'MAX_ACTIVE_BOOKINGS');
  });

  it('API-05 (IDOR BR-08 + Huy lich BR-05/BR-06): chan xem/huy lich nguoi khac, huy truoc 2h mo lai slot', async () =&gt; {
    const created = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '11:00', patientPhone: '0912345678', symptomNote: 'Kham rang ham mat' }
    });
    const aptId = created.body.data.id;
    const idorRead = await goi(app, { method: 'GET', url: &#96;/api/v1/appointments/&#36;{aptId}&#96;, headers: { authorization: &#96;Bearer &#36;{tokenBinh}&#96; } });
    assert.equal(idorRead.status, 403);
    const cancelled = await goi(app, {
      method: 'PATCH', url: &#96;/api/v1/appointments/&#36;{aptId}/cancel&#96;,
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; }, body: { cancelReason: 'Ban lich hoc dot xuat' }
    });
    assert.equal(cancelled.status, 200);
    const rebooked = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenBinh}&#96; },
      body: { doctorId: 'doc-01', slotDate: '2026-06-15', slotTime: '11:00', patientPhone: '0987654321', symptomNote: 'Dat lai khung gio vua trong' }
    });
    assert.equal(rebooked.status, 201);
  });

  it('API-06 (Bien huy 119 phut BR-05 + Vong doi BR-07): chan huy sat gio va chan chuyen nguoc trang thai', async () =&gt; {
    const created = await goi(app, {
      method: 'POST', url: '/api/v1/appointments',
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; },
      body: { doctorId: 'doc-02', slotDate: '2026-06-15', slotTime: '10:30', patientPhone: '0912345678', symptomNote: 'Kham da lieu' }
    });
    const aptId = created.body.data.id;
    currentNowMs = Date.parse('2026-06-15T08:31:00+07:00');
    const lateCancel = await goi(app, {
      method: 'PATCH', url: &#96;/api/v1/appointments/&#36;{aptId}/cancel&#96;,
      headers: { authorization: &#96;Bearer &#36;{tokenAn}&#96; }, body: { cancelReason: 'Muon huy gap' }
    });
    assert.equal(lateCancel.status, 409);
    assert.equal(lateCancel.body.error.code, 'CANCEL_CUTOFF_PASSED');
    await goi(app, { method: 'PATCH', url: &#96;/api/v1/appointments/&#36;{aptId}/status&#96;, headers: { authorization: &#96;Bearer &#36;{tokenLeTan}&#96; }, body: { nextStatus: 'CANCELLED' } });
    const invalidReverse = await goi(app, { method: 'PATCH', url: &#96;/api/v1/appointments/&#36;{aptId}/status&#96;, headers: { authorization: &#96;Bearer &#36;{tokenLeTan}&#96; }, body: { nextStatus: 'CHECKED_IN' } });
    assert.equal(invalidReverse.status, 409);
  });
});</code></pre>
<p>Kết quả chạy thật lệnh <code>node chay/wdp301-d5-2-tu-kiem-tich-hop/02-api-test-trong-tien-trinh.mjs</code>:</p>
<div class="out">▶ API Test ClinicBook G03 (trong tien trinh, khong mo cong)
  ✔ API-01 (Happy path): dat lich hop le -&gt; 201 Created va tu gan patientId tu JWT (10.172833ms)
  ✔ API-02 (Ca sai &amp; bao mat): thieu token -&gt; 401; du lieu sai -&gt; 422; dat sat gio 29 phut -&gt; 422 (2.677958ms)
  ✔ API-03 (Mo phong trung khung gio BR-01): 2 request cung slot -&gt; 1 ma 201, 1 ma 409 (dich loi 11000) (1.684708ms)
  ✔ API-04 (Bien BR-03): giu toi da 3 lich dang mo, lich thu 4 bi chan 409 MAX_ACTIVE_BOOKINGS (1.2385ms)
  ✔ API-05 (IDOR BR-08 + Huy lich BR-05/BR-06): chan xem/huy lich nguoi khac, huy truoc 2h mo lai slot (1.747375ms)
  ✔ API-06 (Bien huy 119 phut BR-05 + Vong doi BR-07): chan huy sat gio va chan chuyen nguoc trang thai (1.603042ms)
✔ API Test ClinicBook G03 (trong tien trinh, khong mo cong) (20.347709ms)
ℹ tests 6
ℹ suites 1
ℹ pass 6
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 22.838209</div>

<p><strong>Chạy y hệt trên máy cá nhân của bạn:</strong> Vì <code>server.mjs</code> chỉ bọc <code>createApp()</code> bằng lệnh <code>app.listen(19965)</code>, trên laptop của mình bạn chỉ việc bật server lên rồi gọi bằng <code>curl</code> hoặc Postman — kết quả JSON trả về sẽ giống hệt 100% (lệnh minh hoạ để bạn gõ trên terminal cá nhân):</p>
<pre><code class="language-bash"><span class="tok-comment"># Cua so Terminal 1 — bat API ClinicBook thu nghiem tai cong 19965</span>
node chay/wdp301-d5-2-tu-kiem-tich-hop/server.mjs

<span class="tok-comment"># Cua so Terminal 2 — dang nhap lay token benh nhan An va thu goi khong token (401)</span>
curl -s -X POST http://127.0.0.1:19965/api/v1/auth/login -H "Content-Type: application/json" -d '{"email":"an.nv@example.com"}'
curl -i http://127.0.0.1:19965/api/v1/appointments/my</code></pre>

<div class="callout danger"><strong>Góc nhìn kẻ xấu — vì sao chỉ bấm thử trên giao diện sẽ bỏ lọt lỗ hổng thật:</strong> Giả sử màn hình React của bạn làm mờ nút "Hủy lịch" khi còn dưới 2 giờ và giấu mã lịch hẹn của người khác khỏi danh sách. Sinh viên chỉ bấm thử trên Chrome tưởng hệ thống đã an toàn tuyệt đối. Nhưng kẻ xấu chẳng bao giờ đụng tới giao diện React — họ mở <code>curl</code> hoặc DevTools, dán mã <code>apt-001</code> của người khác vào <code>PATCH /api/v1/appointments/apt-001/cancel</code>, hoặc bắn liền hai request <code>POST /api/v1/appointments</code> cùng một nhịp để đặt trùng khung giờ hiếm (lỗi tranh chấp <strong>race condition / TOCTOU</strong>). Các bài API test như <code>API-01</code>, <code>API-03</code> và <code>API-05</code> ở trên chứng minh chính <strong>tầng Express</strong> chặn đứng trò giả mạo chủ sở hữu, chặn IDOR và dịch đúng mã lỗi trùng khoá <code>11000</code> thành HTTP <code>409 SLOT_CONFLICT</code> — kể cả khi giao diện bị qua mặt hoàn toàn. Lưu ý trung thực về kỹ thuật: vì kho bộ nhớ kiểm tra rồi ghi theo kiểu đồng bộ trong vòng lặp sự kiện đơn luồng của Node nên <code>Promise.all</code> trên kho giả lập <em>không</em> tạo ra race thật ở mức CSDL — test này chứng minh logic dịch lỗi của app; còn tính duy nhất thực sự dưới tương tranh do <em>partial unique index</em> (chỉ mục duy nhất bán phần) trên <strong>MongoDB thật</strong> đảm bảo, nên nhóm bạn bắt buộc phải kiểm lại trực tiếp trên MongoDB Atlas hoặc local trước khi thuyết trình cuối (xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-4-mongoose-sau">Bài 2.4</a>).</div>

<h3>5. Viết Test Case chuẩn và Ma trận truy vết ngược về Use Case (RTM)</h3>
<p>Nhiều bạn thắc mắc: "Đã viết file <code>node:test</code> chạy tự động (đánh mã <code>API-01..06</code> ở mục 4) rồi, sao vẫn phải lập bảng Test Case (<code>TC-01..08</code>) trên OneDrive làm gì?" Lưu ý hai bộ mã này là độc lập: <code>API-xx</code> đặt tên cho các bài test backend tự động, còn <code>TC-xx</code> là mã ca kiểm thử đầu-cuối trong bảng Test Report của nhóm. Bạn cần cả hai vì hai lý do rất thực tế:</p>
<ol>
  <li><strong>Test backend tự động không nhìn thấy lỗi hiển thị giao diện:</strong> Hãy xem tình huống <code>TC-07</code> ngay bảng dưới — API Express của chúng ta trả mã <code>409 CANCEL_CUTOFF_PASSED</code> rất đúng, nhưng trang React lại hiện chữ <code>[object Object]</code> trên màn hình vì thành viên FE truyền nhầm cả đối tượng lỗi vào <code>&lt;Alert&gt;</code>.</li>
  <li><strong>Giảng viên và khách hàng doanh nghiệp chấm tính truy vết (traceability):</strong> Trong buổi review On-going, giảng viên rất hay chỉ vào <code>UC-05</code> trong tài liệu SRS (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a>) rồi hỏi: "Nhóm em chứng minh thế nào là đã kiểm đủ mọi luật nghiệp vụ của Use Case này?" Một bảng Test Case gắn mã <code>UC-xx</code> và <code>BR-xx</code> trả lời dứt điểm câu hỏi đó trong năm giây.</li>
</ol>
<p>Một Test Case chuyên nghiệp gồm đủ <strong>8 cột chuẩn</strong>: (1) <strong>Mã ca kiểm thử (TC-ID)</strong> như <code>TC-01</code>, (2) <strong>UC / BR liên kết</strong>, (3) <strong>Tiền điều kiện (Pre-condition)</strong> (vai trò đã đăng nhập, dữ liệu mẫu, đồng hồ), (4) <strong>Các bước thực hiện (Steps)</strong> đánh số rõ ai làm theo cũng ra giống nhau, (5) <strong>Dữ liệu đầu vào (Test Data)</strong> ghi giá trị cụ thể — cấm ghi chung chung "nhập dữ liệu hợp lệ", (6) <strong>Kết quả mong đợi (Expected Result)</strong> (mã HTTP, thay đổi dữ liệu, dòng chữ hiển thị), (7) <strong>Kết quả thực tế (Actual Result)</strong> ghi đúng thứ xảy ra lúc chạy, và (8) <strong>Trạng thái (PASS/FAIL) + Mã Bug GitLab</strong> nếu hỏng.</p>

<table>
  <thead>
    <tr>
      <th>TC-ID</th>
      <th>UC / BR</th>
      <th>Tiền điều kiện</th>
      <th>Bước thực hiện &amp; Dữ liệu mẫu</th>
      <th>Kết quả mong đợi</th>
      <th>Kết quả thực tế &amp; Trạng thái</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>TC-01</code></td>
      <td><code>UC-03</code><br><code>BR-02, BR-04</code></td>
      <td>Bệnh nhân An đã đăng nhập; đồng hồ <code>08:30</code>; <code>doc-01</code> trống khung <code>09:00</code></td>
      <td>Mở <code>/book/doc-01</code>, chọn <code>2026-06-15 09:00</code>, SĐT <code>0912345678</code>, ghi chú <code>"Kham noi tong quat dinh ky"</code>, bấm Xác nhận</td>
      <td>HTTP <code>201</code>, trạng thái <code>PENDING</code>, <code>patientId="pat-an"</code>, hiện trên <code>/my-appointments</code></td>
      <td>HTTP <code>201</code>, hiện đúng trên danh sách — <strong>PASS</strong></td>
    </tr>
    <tr>
      <td><code>TC-03</code></td>
      <td><code>UC-03</code><br><code>BR-01</code></td>
      <td>Bệnh nhân An &amp; Bình cùng đăng nhập; khung <code>10:00</code> đang trống</td>
      <td>Bắn đồng thời 2 request <code>POST /api/v1/appointments</code> qua <code>Promise.all</code> vào <code>(doc-01, 2026-06-15, 10:00)</code> (kiểm lại cả trên MongoDB thật Atlas/local)</td>
      <td>Đúng 1 request trả <code>201</code>, request kia trả <code>409 SLOT_CONFLICT</code> (app dịch đúng lỗi trùng khoá <code>11000</code>); trên MongoDB thật, <em>partial unique index</em> đảm bảo chỉ tồn tại 1 bản ghi mở</td>
      <td>1 × <code>201</code>, 1 × <code>409</code> (đã xác nhận index trên MongoDB) — <strong>PASS</strong></td>
    </tr>
    <tr>
      <td><code>TC-06</code></td>
      <td><code>UC-05</code><br><code>BR-08</code></td>
      <td>An sở hữu <code>apt-001</code>; Bình đăng nhập tài khoản riêng</td>
      <td>Bình gửi <code>GET</code> và <code>PATCH /cancel</code> tới <code>/api/v1/appointments/apt-001</code></td>
      <td>Cả hai bị chặn <code>403 FORBIDDEN_OWNER</code>; lịch của An giữ nguyên</td>
      <td>Cả hai đều trả <code>403</code> — <strong>PASS</strong></td>
    </tr>
    <tr>
      <td><code>TC-07</code></td>
      <td><code>UC-05</code><br><code>BR-05</code></td>
      <td>An có lịch lúc <code>10:30</code>; đồng hồ <code>08:31</code> (còn 119 phút)</td>
      <td>Tại <code>/my-appointments/apt-002</code>, nhập lý do <code>"Muon huy gap"</code>, bấm Hủy lịch</td>
      <td>API trả <code>409 CANCEL_CUTOFF_PASSED</code>; hộp cảnh báo hiện câu tiếng Việt kèm hotline lễ tân</td>
      <td>API đúng <code>409</code>, UI hiện <code>[object Object]</code> — <strong>FAIL (Bug #47)</strong></td>
    </tr>
  </tbody>
</table>

<p>Tương tự cách ta rà truy vết SRS ở Bài 1.5, bạn có thể chạy một script Node nhỏ (<code>chay/wdp301-d5-2-tu-kiem-tich-hop/03-kiem-truy-vet-test-case.mjs</code>) trên tệp dữ liệu Test Case trước mỗi đợt nộp On-going để tự động sinh <strong>Ma trận truy vết Test (Test Traceability Matrix)</strong> và bắt ngay lỗ hổng phủ (thiếu luật <code>BR</code>, Use Case chỉ test Happy Path, hoặc ca <code>FAIL</code> mà quên gắn mã Bug GitLab):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-kiem-truy-vet-test-case.mjs — Sinh ma tran truy vet TC &lt;-&gt; UC &lt;-&gt; BR va kiem do phu</span>
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const data = JSON.parse(fs.readFileSync(path.join(__dirname, 'clinic-test-cases.json'), 'utf8'));

console.log(&#96;=== MA TRAN TRUY VET TEST CASE — &#36;{data.project} ===&#96;);
console.log('UC    | Luat bat buoc (SRS)        | Test Case phu              | Ca duong | Ca am/bien | Tinh trang');
console.log('------+----------------------------+----------------------------+----------+------------+-----------');

const issues = [];
const allRequiredRules = new Set();
const coveredRules = new Set();

for (const uc of data.scopeUseCases) {
  uc.rules.forEach((r) =&gt; allRequiredRules.add(r));
  const matched = data.testCases.filter((tc) =&gt; tc.ucId === uc.id);
  const posCount = matched.filter((tc) =&gt; tc.type === 'positive').length;
  const negCount = matched.filter((tc) =&gt; tc.type === 'negative' || tc.type === 'boundary').length;
  const ucCoveredRules = new Set(matched.flatMap((tc) =&gt; tc.ruleIds));
  ucCoveredRules.forEach((r) =&gt; coveredRules.add(r));

  const missingInUc = uc.rules.filter((r) =&gt; !ucCoveredRules.has(r));
  if (missingInUc.length &gt; 0) issues.push(&#96;[THIEU PHU BR] &#36;{uc.id} thieu test cho: &#36;{missingInUc.join(', ')}&#96;);
  if (posCount === 0) issues.push(&#96;[THIEU HAPPY PATH] &#36;{uc.id} chua co test case duong tinh&#96;);
  if (negCount === 0) issues.push(&#96;[THIEU CA AM/BIEN] &#36;{uc.id} chi co Happy Path, chua co negative/boundary&#96;);

  const tcList = matched.map((tc) =&gt; tc.id).join(', ');
  const hasFail = matched.some((tc) =&gt; tc.status === 'FAIL');
  const stateLabel = missingInUc.length &gt; 0 ? 'THIEU BR' : hasFail ? 'CO BUG MO' : 'DU &amp; XANH';
  console.log(&#96;&#36;{uc.id.padEnd(5)} | &#36;{uc.rules.join(', ').padEnd(26)} | &#36;{tcList.padEnd(26)} | &#36;{String(posCount).padEnd(8)} | &#36;{String(negCount).padEnd(10)} | &#36;{stateLabel}&#96;);
}</code></pre>
<p>Kết quả chạy thật lệnh <code>node chay/wdp301-d5-2-tu-kiem-tich-hop/03-kiem-truy-vet-test-case.mjs</code> — hãy để ý cách script tự vạch trần ngay 2 lỗ hổng của <code>UC-06</code> trước khi giảng viên mở bảng ra xem:</p>
<div class="out">=== MA TRAN TRUY VET TEST CASE — ClinicBook — Nhom G03 (Iteration 2) ===
UC    | Luat bat buoc (SRS)        | Test Case phu              | Ca duong | Ca am/bien | Tinh trang
------+----------------------------+----------------------------+----------+------------+-----------
UC-03 | BR-01, BR-02, BR-03, BR-04 | TC-01, TC-02, TC-03, TC-04 | 1        | 3          | DU &amp; XANH
UC-05 | BR-05, BR-06, BR-08        | TC-05, TC-06, TC-07        | 1        | 2          | CO BUG MO
UC-06 | BR-01, BR-06, BR-07        | TC-08                      | 0        | 1          | THIEU BR

--- TONG KET KIEM TRA HO SO TEST ---
Tong Test Case: 8 | PASS: 7 | FAIL: 1
Do phu luat nghiep vu (BR): 8/8 (KHONG BO SOT)
Danh sach TC FAIL da gan Bug GitLab:
  - TC-07 (UC-05): Huy lich khi con 119 phut truoc gio kham -&gt; 409 CANCEL_CUTOFF_PASSED -&gt; GitLab Issue #47
Canh bao chat luong ho so: 2
  ! [THIEU PHU BR] UC-06 thieu test cho: BR-01
  ! [THIEU HAPPY PATH] UC-06 chua co test case duong tinh</div>

<h3>6. Nhật ký Task/Issue: mở Bug chuẩn trên GitLab (tài liệu nộp chấm On-going)</h3>
<p>Nhìn lại tiêu chí chấm điểm trong FLM: cả 3 lần <strong>On-going Assessment (20%/lần)</strong> và <strong>Thuyết trình cuối kỳ (40%)</strong> đều chấm <strong>Tasks/Issues Log (Nhật ký công việc/lỗi)</strong> ngang hàng với SRS, SDS và Mã nguồn. Thế nhưng rất nhiều nhóm sinh viên lại giữ bảng GitLab Issues trống trơn không một lỗi nào vì sợ "ghi bug ra thầy tưởng code mình dở". Giảng viên giàu kinh nghiệm nhìn vào lại hiểu hoàn toàn ngược lại: <strong>nhật ký có 0 bug thường đồng nghĩa nhóm không hề test thật</strong>, hoặc báo lỗi bằng tin nhắn Zalo rồi trôi mất dấu vết.</p>
<p>Hãy liên tưởng một Bug Issue trên GitLab giống <strong>giấy chuyển viện có đủ phim chụp và chỉ số xét nghiệm</strong>. Nếu y tá chỉ ghi "Bệnh nhân bị đau, nhờ bác sĩ chữa", bác sĩ sẽ mất nửa tiếng khám lại từ đầu. Một báo cáo lỗi chuẩn giúp lập trình viên tái hiện được lỗi trong chưa đầy 60 giây:</p>
<ul>
  <li><strong>Tiêu đề rõ phạm vi:</strong> <code>[FE][SCR-06] Màn chi tiết lịch hẹn hiện "[object Object]" khi hủy sát giờ dưới 2 tiếng (HTTP 409)</code> — cấm đặt kiểu "Trang đặt lịch lỗi".</li>
  <li><strong>Môi trường &amp; Commit phát hiện:</strong> Nhánh/mã commit, trình duyệt/hệ điều hành, địa chỉ FE/BE và liên kết mã <code>TC-ID</code> / <code>UC-ID</code>.</li>
  <li><strong>Bước tái hiện (Steps to Reproduce):</strong> Đánh số từng bước, ghi rõ tài khoản mẫu, dữ liệu gõ vào để bất kỳ ai trong nhóm làm theo cũng gặp đúng lỗi đó.</li>
  <li><strong>Kết quả mong đợi (Expected) vs. Kết quả thực tế (Actual) + Bằng chứng:</strong> Dán thẳng mã HTTP, đoạn JSON từ tab Network hoặc ảnh chụp màn hình.</li>
  <li><strong>Nhãn Mức độ (Severity) &amp; Độ ưu tiên (Priority) + Milestone:</strong> ví dụ <code>type::bug</code>, <code>severity::S2-Major</code>, <code>priority::P1-High</code>, <code>module::frontend</code>, gắn vào Milestone <code>Iteration 2</code>.</li>
</ul>

<table>
  <thead>
    <tr>
      <th>Cấp độ</th>
      <th>Severity — Mức độ nghiêm trọng (tác hại kỹ thuật lên hệ thống)</th>
      <th>Priority — Độ ưu tiên (độ gấp cần sửa trước)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>S1 / P1</strong></td>
      <td><strong>S1 — Blocker / Critical (Nghiêm trọng nhất):</strong> Sập app, hỏng dữ liệu, đặt trùng khung giờ, hở bảo mật IDOR, không đăng nhập được.</td>
      <td><strong>P1 — Immediate / High (Rất gấp):</strong> Phải sửa ngay trước khi merge hoặc trước buổi chấm On-going sắp tới.</td>
    </tr>
    <tr>
      <td><strong>S2 / P2</strong></td>
      <td><strong>S2 — Major (Lớn):</strong> Server vẫn chặn đúng luật nhưng UI hiển thị hỏng (<code>[object Object]</code>) hoặc gãy một nhánh luồng phụ.</td>
      <td><strong>P2 — Medium (Trung bình):</strong> Sửa trong Iteration hiện tại sau khi dọn xong các lỗi P1.</td>
    </tr>
    <tr>
      <td><strong>S3 / P3</strong></td>
      <td><strong>S3 — Minor (Nhỏ):</strong> Lệch nhẹ giao diện, sai định dạng nhãn ngày giờ, thiếu biểu tượng loading.</td>
      <td><strong>P3 — Low (Thấp):</strong> Sửa khi còn dư thời gian hoặc đẩy sang backlog Iteration sau.</td>
    </tr>
    <tr>
      <td><strong>S4</strong></td>
      <td><strong>S4 — Cosmetic (Thẩm mỹ):</strong> Sai chính tả dòng chân trang hoặc icon lệch 2px.</td>
      <td><em>Ví dụ phân biệt dễ nhớ:</em> Sai chính tả tên phòng khám to đùng ngay trang chủ là <strong>S4 Cosmetic</strong> về kỹ thuật, nhưng 1 tiếng trước giờ thuyết trình cuối lại là <strong>P1 High</strong> về độ ưu tiên!</td>
    </tr>
  </tbody>
</table>

<p>Mỗi lỗi đi qua một vòng đời 6 chặng rõ ràng trên GitLab Issue Board (chúng ta sẽ đi sâu hơn về vận hành Issue Board ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-4-sprint-va-nhom">Bài 6.4</a> và cách lập trình viên phối hợp tester ở <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Khoá Agile Teamwork — Bài 7.1</a>):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Open / New (Mở mới)</div><div class="lz-nsub">Tester hoặc thành viên gặp lỗi khi chạy <code>TC-07</code> và tạo GitLab Issue đủ bước tái hiện, nhãn và bằng chứng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Triaged &amp; Assigned (Phân loại &amp; Giao việc)</div><div class="lz-nsub">Trưởng nhóm chốt Severity/Priority, gán người phụ trách (FE hoặc BE) và đưa vào Milestone Iteration đang chạy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">In Progress (Đang sửa)</div><div class="lz-nsub">Dev tạo nhánh sửa nhỏ (<code>fix/issue-47-cancel-error-text</code>), viết test hồi quy tái hiện lỗi trước rồi mới sửa gốc rễ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Ready for Retest (Chờ kiểm lại)</div><div class="lz-nsub">Merge Request gắn <code>Related to #47</code> hoặc <code>Refs #47</code> (<em>không</em> dùng <code>Closes #47</code> vì GitLab sẽ tự đóng Issue ngay khi merge vào <code>main</code>) được review và gộp vào <code>main</code>; dev đổi nhãn sang <code>status::ready-for-retest</code>, bình luận mã commit và báo người phát hiện kiểm lại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Verified &amp; Closed (Đã xác nhận &amp; Đóng)</div><div class="lz-nsub">Chỉ người báo lỗi kéo <code>main</code> mới nhất, chạy lại đúng các bước <code>TC-07</code>, đổi bảng Test Case sang <code>PASS</code>, gỡ nhãn <code>status::ready-for-retest</code> rồi mới đóng Issue <code>#47</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Returned / Reopened (Trả về hoặc Mở lại nếu vẫn lỗi)</div><div class="lz-nsub">Nếu lỗi vẫn tái hiện hoặc sửa xong lại làm hỏng chỗ khác, người báo đính kèm bằng chứng mới và đẩy ngược về <code>In Progress</code> (hoặc bấm <em>Reopen</em> nếu Issue đã bị đóng).</div></div></div>
</div>

<p>Dưới đây là mẫu GitLab Bug Report điền sẵn cho lỗi <code>#47</code> của ClinicBook G03 (bạn có thể lưu khung trống vào tệp <code>.gitlab/issue_templates/Bug.md</code> trong repo để mỗi lần bấm <em>New issue</em> trên GitLab mẫu hiện sẵn ra luôn):</p>
<pre><code class="language-text">### Tieu de
[FE][SCR-06] Man chi tiet lich hen hien "[object Object]" khi huy sat gio duoi 2 tieng (HTTP 409)

### Thong tin chung
- Lien ket Test Case / Use Case: TC-07 · UC-05 · BR-05
- Nhanh / Commit phat hien: main @ d9dd082
- Moi truong: Chrome tren macOS, Node 22, FE http://localhost:5173, BE http://localhost:5000
- Nhan (Labels): type::bug, severity::S2-Major, priority::P1-High, module::frontend
- Milestone: Iteration 2 | Assignee: @dev-b | Reporter: @dev-c

### Buoc tai hien (Steps to Reproduce)
1. Dang nhap bang tai khoan benh nhan mau an.nv@example.com.
2. Mo mot lich hen con duoi 120 phut truoc gio kham (vd lich 10:30 luc dong ho 08:31).
3. Nhap ly do "Muon huy gap" va bam nut Xac nhan huy lich.

### Ket qua mong doi (Expected Result)
- API tra 409 Conflict voi error.code = CANCEL_CUTOFF_PASSED.
- Hop canh bao UI hien dung error.message tieng Viet kem so hotline le tan.

### Ket qua thuc te (Actual Result)
- Tab Network xac nhan backend tra dung HTTP 409:
  {"success":false,"error":{"code":"CANCEL_CUTOFF_PASSED","message":"Chi duoc tu huy truoc gio kham it nhat 2 gio. Vui long goi le tan."}}
- React hien "[object Object]" do AppointmentDetailPage truyen nham err.error thay vi err.error.message.

### Tieu chi dong Bug (Verification Checklist)
- [ ] Da merge MR co kem kiem tra hoi quy (Related to #47) va chuyen nhan sang status::ready-for-retest
- [ ] Nguoi bao loi chay lai dung TC-07 tren nhanh main moi nhat, danh dau PASS roi moi dong Issue #47</code></pre>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Để người sửa bug tự đóng Issue trên GitLab (hoặc dùng <code>Closes #47</code> khiến GitLab tự đóng trước khi kiểm lại), hoặc đánh đồng Severity với Priority.</strong> Trên GitLab, ghi <code>Closes #47</code> trong mô tả MR sẽ làm Issue <code>#47</code> tự động đóng ngay khoảnh khắc MR gộp vào <code>main</code> — bỏ qua bước kiểm lại chẳng khác nào dev tự bấm <em>Close issue</em>. Lỗi "máy em hết rồi" rất hay sống sót trên <code>main</code> (do thiếu biến môi trường hoặc giải xung đột merge bị sót). Hãy dùng <code>Related to #47</code> (hoặc <code>Refs #47</code>), chuyển nhãn sang <code>status::ready-for-retest</code>, và giữ luật vàng: chỉ người báo lỗi (hoặc tester) kiểm lại trên <code>main</code> thấy PASS mới đóng Issue. (Nếu nhóm chọn cách dùng <code>Closes #47</code> thì phải thống nhất rõ Issue sẽ tự đóng khi merge và người kiểm lại phải bấm <em>Reopen</em> ngay nếu kiểm lại vẫn lỗi.) Khi tự học một mình, hãy cố tình "đổi mũ": chuyển về <code>main</code>, chạy lại đúng các bước Test Case từ đầu, thấy PASS sạch mới bấm đóng.</p></div>

<h3>7. Tích hợp nhánh hằng ngày để tránh ác mộng "Big Bang" cuối Iteration (chạy Git thật)</h3>
<p>Vì sao các nhóm sinh viên sợ hai chữ "tích hợp"? Bởi vì họ biến việc tích hợp thành một sự kiện duy nhất vào Ngày 13 của một Iteration 14 ngày. Hãy tưởng tượng bốn người cùng sửa một căn bếp ở bốn vũ trụ song song suốt hai tuần — người dời bồn rửa, người đập bức tường, người đổi cỡ ống nước — rồi nửa đêm cố ghép cả bốn căn phòng lại thành một. Đó chính là <strong>Tích hợp dồn cục (Big Bang Integration)</strong>: hàng trăm dòng xung đột (<em>merge conflict</em>), hoảng loạn và vỡ demo.</p>
<p>Các đội kỹ sư chuyên nghiệp tiêu diệt Big Bang bằng <strong>Tích hợp lô nhỏ hằng ngày (Daily Integration)</strong> (ta sẽ đi sâu chiến lược nhánh, giải xung đột và CI GitLab ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a> và <a href="/courses/git/learn?lessonSlug=git-18-2-xung-dot-web-xml">Khoá Git — Bài 18.2</a>):</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Đầu ngày</span><span class="lz-t">Đồng bộ với <code>main</code></span><span class="lz-d">Chạy <code>git fetch origin &amp;&amp; git merge origin/main</code> (hoặc <code>git rebase origin/main</code> nếu nhóm quy ước rebase) ngay trên nhánh tính năng của bạn để phát hiện thay đổi hợp đồng API sau 5 phút, không phải sau 10 ngày.</span></div>
  <div class="lz-step"><span class="lz-k">Trong ngày</span><span class="lz-t">Cắt nhánh nhỏ (≤ 1–2 ngày)</span><span class="lz-d">Mỗi nhánh chỉ giải quyết đúng 1 GitLab Issue (ví dụ <code>feat/issue-42-cancel-cutoff</code>). Diff nhỏ thì đồng đội review nhanh và hiếm khi đụng nhau.</span></div>
  <div class="lz-step"><span class="lz-k">Trước khi push</span><span class="lz-t">Tự kiểm tại máy</span><span class="lz-d">Chạy <code>node --test</code> (unit + API test) cộng thêm mở trình duyệt rà nhanh màn vừa sửa. Không bao giờ mở Merge Request khi test đang đỏ.</span></div>
  <div class="lz-step"><span class="lz-k">Cuối ngày</span><span class="lz-t">Review &amp; merge xanh</span><span class="lz-d">Đồng đội review nhanh MR nhỏ, xác nhận test xanh, gộp vào <code>main</code> rồi xoá nhánh cũ. Nhánh <code>main</code> luôn ở trạng thái demo được mỗi tối!</span></div>
</div>

<p>Hãy xem nhịp tích hợp hằng ngày đó chạy thật trong một repo Git tạm cục bộ ở <code>chay/wdp301-d5-2-tu-kiem-tich-hop/04-tich-hop-nhanh-hang-ngay.sh</code> (lưu ý: script demo này chạy offline không có remote <code>origin</code> nên Dev B tách thẳng từ nhánh <code>main</code> cục bộ vừa cập nhật; trên repo GitLab của nhóm, bạn chạy <code>git fetch origin &amp;&amp; git merge origin/main</code> hoặc <code>git pull origin main</code> trước): Ngày 1, Dev A làm nhánh nhỏ thêm luật <code>BR-05</code> kèm unit test rồi gộp vào <code>main</code>; sáng Ngày 2, Dev B bắt đầu từ <code>main</code> mới nhất, thêm luật <code>BR-07</code> kèm test, chạy <strong>toàn bộ</strong> bộ test (cả phần Dev A lẫn Dev B) thấy xanh 3/3 rồi mới merge sạch:</p>
<pre><code class="language-bash"><span class="tok-comment"># Trich doan chay/wdp301-d5-2-tu-kiem-tich-hop/04-tich-hop-nhanh-hang-ngay.sh</span>
<span class="tok-comment"># Ngay 1: Dev A lam nhanh nho feat/issue-42-cancel-cutoff, chay test, merge vao main</span>
git checkout -b feat/issue-42-cancel-cutoff
<span class="tok-comment"># ... viet canCancelBefore() trong rules.mjs va bo sung unit test trong rules.test.mjs ...</span>
node --test rules.test.mjs
git add rules.mjs rules.test.mjs
git -c user.name="Dev A" -c user.email="dev.a@example.com" commit -m "feat(booking): them luat huy truoc 2 gio (#42)"
git checkout main
git -c user.name="Lead" -c user.email="lead@example.com" merge --no-ff feat/issue-42-cancel-cutoff

<span class="tok-comment"># Ngay 2: Dev B tach tu main moi nhat, lam #43, chay TOAN BO bo test cung nhau, merge sach</span>
git checkout -b feat/issue-43-status-flow
<span class="tok-comment"># ... viet canTransition() trong status.mjs va status.test.mjs ...</span>
node --test rules.test.mjs status.test.mjs
git add status.mjs status.test.mjs
git -c user.name="Dev B" -c user.email="dev.b@example.com" commit -m "feat(queue): them luat chuyen trang thai lich hen (#43)"
git checkout main
git -c user.name="Lead" -c user.email="lead@example.com" merge --no-ff feat/issue-43-status-flow
git log --oneline --graph --decorate</code></pre>
<p>Kết quả chạy thật lệnh <code>bash chay/wdp301-d5-2-tu-kiem-tich-hop/04-tich-hop-nhanh-hang-ngay.sh</code>:</p>
<div class="out">=== NGAY 1: Dev A lam nhanh nho feat/issue-42-cancel-cutoff ===
✔ BR-02: dat truoc &gt;= 30 phut (0.370666ms)
✔ BR-05: huy truoc &gt;= 120 phut (0.069708ms)
ℹ tests 2
ℹ pass 2
ℹ fail 0
=== NGAY 1 (Chieu): Merge nhanh Dev A vao main ===
=== NGAY 2 (Sang): Dev B tach tu main moi nhat (demo local khong remote; tren GitLab dung git fetch origin &amp;&amp; git merge origin/main) ===
--- Chay toan bo bo test sau khi tich hop nhanh Dev B ---
✔ BR-02: dat truoc &gt;= 30 phut (0.413125ms)
✔ BR-05: huy truoc &gt;= 120 phut (0.082542ms)
✔ BR-07: chuyen trang thai hop le va chan chuyen nguoc (0.418667ms)
ℹ tests 3
ℹ pass 3
ℹ fail 0
=== LICH SU TICH HOP HANG NGAY TREN MAIN ===
*   d9dd082 (HEAD -&gt; main) Merge branch 'feat/issue-43-status-flow' into main
|&#92;  
| * 87e83bf (feat/issue-43-status-flow) feat(queue): them luat chuyen trang thai lich hen (#43)
|/  
*   0ababf4 Merge branch 'feat/issue-42-cancel-cutoff' into main
|&#92;  
| * 5b6ffcd (feat/issue-42-cancel-cutoff) feat(booking): them luat huy truoc 2 gio (#42)
|/  
* 01052f4 chore: khoi tao luat dat lich va unit test co ban</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Ngâm nhánh im lặng" quá 3 ngày rồi nổ tung sát buổi On-going.</strong> Nếu nhánh của một thành viên tồn tại quá 3 ngày mà chưa hề kéo <code>main</code> hay mở MR nháp, hãy coi đó là báo động đỏ của dự án. Ngay cả khi hai người sửa hai tệp hoàn toàn khác nhau, một lần đổi tên trường JSON ở Backend vẫn âm thầm làm sập Frontend cho tới khi hai bên gộp lại và chạy test cùng nhau. Hãy kéo <code>main</code> mỗi sáng và merge từng lát cắt nhỏ chạy được sau mỗi 1–2 ngày.</p></div>

<h3>8. Sản phẩm nộp được &amp; Checklist "giảng viên chấm gì" cho phần Tự kiểm</h3>
<p>Bạn có thể chép nguyên mẫu điền sẵn tại <code>chay/wdp301-d5-2-tu-kiem-tich-hop/mau-test-case-va-bug-log-clinicbook-g03.md</code> sang bảng tính OneDrive (Test Report) và tệp <code>.gitlab/issue_templates/Bug.md</code> của nhóm mình. Trước mỗi buổi On-going Assessment (45 phút/nhóm) và Thuyết trình cuối, hãy tự rà theo checklist 6 điểm sau (lưu ý: bảng hệ số quy đổi LOC cụ thể do giảng viên lớp quyết định — luôn hỏi và bám theo rubric của giảng viên lớp bạn):</p>
<ul>
  <li><strong>Một lệnh chạy test xanh sạch:</strong> Chạy <code>npm test</code> (khai báo <code>"test": "node --test"</code> trong <code>package.json</code>) tự động tìm và chạy toàn bộ unit test + API test cho "viên ngọc" và kết thúc với 0 lỗi.</li>
  <li><strong>Chứng minh đủ cả ca đúng lẫn ca sai/biên:</strong> Bộ test không chỉ kiểm <code>201 Created</code> mà còn chứng minh <code>401</code>, <code>403</code> (IDOR), <code>422</code> và <code>409</code> (trùng khung giờ / quá hạn hủy).</li>
  <li><strong>Bảng Test Case truy vết ngược được về SRS:</strong> Mọi <code>UC-xx</code> và <code>BR-xx</code> trọng yếu trong phạm vi Iteration đều gắn ít nhất một ca dương và một ca âm/biên <code>TC-xx</code>.</li>
  <li><strong>Nhật ký Task/Issue trên GitLab sống động và trung thực:</strong> Lỗi phát hiện khi tự kiểm và kiểm chéo được mở thành GitLab Issue đầy đủ bước tái hiện, nhãn Severity/Priority, Milestone, MR sửa lỗi gắn <code>Related to #47</code> + nhãn <code>status::ready-for-retest</code>, và chỉ đóng sau khi người báo kiểm lại PASS.</li>
  <li><strong>Không có nhánh khổng lồ gộp phút chót:</strong> Đồ thị Git trên <code>main</code> thể hiện các lần merge nhỏ rải đều suốt Iteration — không phải một cục commit đẩy lên lúc 3 giờ sáng trước giờ lên lớp.</li>
  <li><strong>Tách vai kiểm lại rõ ràng (hoặc đổi mũ khi tự học):</strong> Mỗi bug đã đóng đều ghi rõ ai đã kiểm lại trên <code>main</code> xác nhận hết lỗi.</li>
</ul>

<p><strong>Mẫu <code>package.json</code> và quy tắc đặt tên tệp cho <code>node --test</code>:</strong> Khi chạy <code>node --test</code> mà không truyền tên tệp cụ thể, Node.js chỉ tự động tìm các tệp khớp mẫu <code>*.test.mjs</code>, <code>*-test.mjs</code>, <code>*_test.mjs</code>, <code>test-*.mjs</code> hoặc nằm trong thư mục <code>test/</code>. Các tệp demo trong bài đánh số <code>01-...</code>, <code>02-...</code> để xếp thứ tự học nên ta truyền thẳng đường dẫn cho lệnh <code>node</code>; còn trong repo đồ án WDP301 thật, bạn hãy đặt tệp test trong thư mục <code>test/</code> với đuôi <code>*.test.mjs</code> (ví dụ <code>test/unit/booking-rules.test.mjs</code>, <code>test/api/appointments.test.mjs</code>) để <code>npm test</code> tự động tìm thấy toàn bộ:</p>
<pre><code class="language-json">{
  "name": "clinicbook-server",
  "type": "module",
  "scripts": {
    "dev": "node --watch server.mjs",
    "test": "node --test",
    "test:unit": "node --test test/unit/*.test.mjs",
    "test:api": "node --test test/api/*.test.mjs"
  }
}</code></pre>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Trong buổi review On-going và bảo vệ cuối kỳ 45 phút/nhóm, giảng viên rất hay xoáy vào các câu hỏi kiến tạo FLM <strong>CQ6.2</strong>, <strong>CQ7.2</strong> và <strong>CQ7.3</strong> để kiểm chứng xem nhóm có thật sự tự kiểm và tích hợp hay chỉ bấm thử qua loa:</p>

<ol>
  <li><strong>Câu 1 (CQ7.3): "Làm sao nhóm chứng minh tính năng lõi thực sự chống đặt trùng chứ không phải chỉ chạy khi một người bấm chậm rãi?"</strong>
    <ul>
      <li><strong>Trả lời mẫu tốt:</strong> "Nhóm em tách rõ hai lớp kiểm chứng: ở mức API test tự động trong tiến trình, nhóm dùng kho giả lập mô phỏng mã lỗi trùng khoá <code>11000</code> để kiểm logic Express dịch đúng sang <code>409 SLOT_CONFLICT</code> (cùng unit test cho <code>BR-02/04/05/07</code> và ca hủy mở lại slot <code>BR-06</code>); còn tính duy nhất thực sự khi nhiều người đặt cùng lúc do <em>partial unique index</em> trên MongoDB thật đảm bảo, và nhóm đã chạy kiểm chứng trực tiếp trên MongoDB Atlas/local."</li>
      <li><strong>Trả lời kém hay gặp:</strong> "Em mở Chrome đặt thử một lần, bấm F5 thấy nút đặt bị mờ đi là được rồi ạ."</li>
      <li><strong>Vì sao bị trừ điểm:</strong> Khóa nút ở trình duyệt không bảo vệ được dữ liệu ở server; hai người mở trang cùng một giây đều thấy nút sáng và gửi trùng nhau được.</li>
    </ul>
  </li>
  <li><strong>Câu 2 (CQ7.3): "Trong iteration này khi nối React với Express nhóm gặp những lỗi tích hợp nào, và ghi nhận ở đâu?"</strong>
    <ul>
      <li><strong>Trả lời mẫu tốt:</strong> "Khi tích hợp luật hủy lịch <code>UC-05</code>, backend trả đúng <code>409 CANCEL_CUTOFF_PASSED</code> nhưng màn React lại hiện <code>[object Object]</code> vì component đọc nhầm <code>err.error</code> thay vì <code>err.error.message</code>. Nhóm em mở GitLab Issue <code>#47</code> nối với <code>TC-07</code>, gắn nhãn <code>severity::S2-Major</code> và <code>priority::P1-High</code>, gộp MR sửa lỗi gắn <code>Related to #47</code>, chuyển nhãn sang <code>status::ready-for-retest</code> rồi để người báo kiểm lại trên <code>main</code> trước khi đóng Issue."</li>
      <li><strong>Trả lời kém hay gặp:</strong> "Nhóm em có mấy lỗi lặt vặt nhắn nhau trên Messenger sửa luôn nên bảng GitLab Issue trống ạ."</li>
      <li><strong>Vì sao bị trừ điểm:</strong> Nhật ký Task/Issue là tài liệu chấm điểm bắt buộc; bảng lỗi trống trơn khiến hội đồng đánh giá nhóm không có quy trình kiểm thử.</li>
    </ul>
  </li>
  <li><strong>Câu 3 (CQ6.2 / CQ7.2): "Nhóm đã có file test tự động bằng <code>node:test</code> rồi thì viết thêm bảng Test Case làm gì cho mất công?"</strong>
    <ul>
      <li><strong>Trả lời mẫu tốt:</strong> "Unit test và API test trong tiến trình bảo vệ luật nghiệp vụ và bảo mật backend trong vài mili-giây sau mỗi commit, còn bảng Test Case truy vết từng Use Case/BR trong SRS ra bước kiểm giao diện đầu-cuối — giúp bắt các lỗi hiển thị như <code>#47</code> hay vỡ layout di động mà test backend không thấy được."</li>
      <li><strong>Trả lời kém hay gặp:</strong> "Tại thấy template có bảng Excel nên nhóm em chép tên chức năng sang rồi điền PASS hết cho đủ hồ sơ ạ."</li>
      <li><strong>Vì sao bị trừ điểm:</strong> Bảng toàn chữ PASS mà không có dữ liệu đầu vào cụ thể, ca biên hay liên kết bug bị nhận ra ngay là làm đối phó.</li>
    </ul>
  </li>
  <li><strong>Câu 4 (CQ7.3): "Nhóm làm cách nào để tránh xung đột Git hàng trăm dòng ở cuối Iteration 2?"</strong>
    <ul>
      <li><strong>Trả lời mẫu tốt:</strong> "Nhóm em chốt hợp đồng API trước (Bài 2.3), chia việc thành issue nhỏ làm trong 1–2 ngày, sáng nào cũng kéo <code>origin/main</code> về nhánh của mình, chạy <code>node --test</code> xanh rồi mới mở MR và gộp hằng ngày — thầy có thể xem ngay đồ thị commit trên GitLab."</li>
      <li><strong>Trả lời kém hay gặp:</strong> "Một bạn gánh hết code ở máy cá nhân rồi gần tới hạn nén file zip gửi lên ạ."</li>
      <li><strong>Vì sao bị trừ điểm:</strong> Vi phạm quy định FLM (mọi thành viên phải dùng GitLab cộng tác ở mọi pha) và mất sạch bằng chứng đóng góp/LOC cá nhân.</li>
    </ul>
  </li>
</ol>

<div class="callout ok"><strong>Tự kiểm nhanh (2 câu tình huống):</strong>
  <p><strong>Câu 1:</strong> Còn 1 tiếng nữa tới giờ Thuyết trình cuối kỳ, đồng đội phát hiện chữ tiêu đề lớn ngay trang chủ bị gõ sai chính tả thành <code>"ClincBook"</code>. Luồng đặt lịch vẫn chạy đúng 100%. Nên gắn nhãn Severity và Priority thế nào?</p>
  <p><strong>Đáp án:</strong> <strong>Severity thấp (<code>S4-Cosmetic</code>), Priority cao (<code>P1-High</code>)</strong> — về mặt kỹ thuật hệ thống không hề sập, nhưng 60 phút nữa hội đồng sẽ nhìn thẳng vào chữ sai đó đầu tiên nên phải sửa ngay lập tức.</p>
  <p><strong>Câu 2:</strong> Một bạn viết test: <code>it('chan 409', () =&gt; { goi(app, { ... }).then(r =&gt; assert.equal(r.status, 409)); });</code> mà quên <code>return</code> Promise hoặc không dùng <code>async/await</code>. Nguy hiểm chỗ nào?</p>
  <p><strong>Đáp án:</strong> Hàm callback kết thúc ngay trước khi Promise kịp chạy xong nên test rất dễ báo <strong>xanh giả (false positive)</strong> (hoặc văng lỗi không kiểm soát ngoài test) ngay cả khi API sai. Luôn viết <code>async () =&gt; { const r = await goi(...); assert.equal(...); }</code>.</p>
</div>

<h3>Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Test tự động là cổng gác Merge Request (CI):</strong> Ở nhiều công ty phần mềm, nhánh <code>main</code> thường được bảo vệ bằng cổng CI: một Merge Request chỉ được gộp vào <code>main</code> khi bộ unit test + API test chạy xanh trên GitLab CI hoặc GitHub Actions (ta sẽ tự dựng pipeline đó ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a>).</li>
  <li><strong>Test Spec Excel &amp; Evidence trong dự án doanh nghiệp và outsourcing:</strong> Ở nhiều dự án phần mềm doanh nghiệp và gia công (outsourcing), dev và QA thường lập bảng Test Specification (Unit Test / Integration Test) chi tiết kèm ảnh chụp/log bằng chứng (<em>evidence</em>) cho từng ca trước khi bàn giao — xem chi tiết tại <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-4-test-spec">Khoá Agile Teamwork — Bài 9.4: Test spec, evidence và checklist UT</a>.</li>
  <li><strong>Mỗi lỗi đã sửa bắt buộc đính kèm test hồi quy (regression test):</strong> Quy ước của các đội chín muồi là mọi MR sửa bug phải thêm một test tự động <em>đỏ trước khi sửa và xanh sau khi sửa</em>, giúp lỗi đó vĩnh viễn không tái phát.</li>
</ul>

<div class="note-ct"><strong>Ghi chú dự án thật (cuongthai.com):</strong> Trên <strong>cuongthai.com</strong> (frontend Next.js + backend Node.js/Express/TypeScript + PostgreSQL qua Prisma), các thẻ việc và lỗi được theo dõi trên bảng quản lý kiểu Jira tự làm tên <strong>CT Work</strong>, và bản phát hành được deploy chủ động bằng script chứ không đẩy mù thẳng lên production. Tự bắt lỗi lệch hợp đồng và hồi quy luật nghiệp vụ ngay ở máy phát triển trước khi deploy giúp người học không bao giờ gặp bài học hay bài quiz bị hỏng giữa chừng.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Các buổi phỏng vấn thực tập (OJT) và vị trí junior fullstack thường hỏi về kiểm thử và làm việc nhóm theo khung <strong>STAR</strong> (Situation — Bối cảnh, Task — Nhiệm vụ, Action — Hành động của bạn, Result — Kết quả đo được):</p>
<ol>
  <li><strong>"Hãy kể về một bug khó nhóm em gặp trong đồ án và cách em tìm ra, ghi nhận rồi sửa nó."</strong>
    <br><em>Cách trả lời (STAR):</em> Kể một ca cụ thể như đặt trùng khung giờ hoặc lệch khuôn lỗi <code>#47</code>. Nêu rõ bước tái hiện, cách bạn mở DevTools Network đối chiếu HTTP status để khoanh vùng FE hay BE, viết test tự động ghim lại lỗi và để đồng đội kiểm lại trên <code>main</code>.</li>
  <li><strong>"Làm sao test một Express API mà không cần bật cả cơ sở dữ liệu hay dịch vụ ngoài?"</strong>
    <br><em>Cách trả lời:</em> Trình bày việc tách luật nghiệp vụ thuần để chạy unit test (tiêm đồng hồ <code>nowFn</code> tránh flaky), tách <code>app.mjs</code> khỏi <code>server.mjs</code> và dùng tầng repository trừu tượng để tiêm kho bộ nhớ khi chạy API test nhanh — đồng thời vẫn kiểm riêng các ràng buộc đặc thù như partial unique index trên MongoDB thật.</li>
  <li><strong>"Nếu một bạn trong nhóm giữ code trên nhánh riêng suốt 10 ngày gây xung đột lớn sát buổi demo, em xử lý sao?"</strong>
    <br><em>Cách trả lời:</em> Trước mắt ngồi ghép xung đột bình tĩnh theo đúng hợp đồng API và chạy bộ test tự động để đảm bảo không vỡ tính năng khác; sau đó trong buổi họp cải tiến (Retrospective) đề xuất quy ước kéo <code>main</code> mỗi sáng và merge nhánh nhỏ mỗi 1–2 ngày để cả nhóm không gặp lại.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy thật hai bộ test của bài:</strong> Gõ <code>node chay/wdp301-d5-2-tu-kiem-tich-hop/01-unit-test-vien-ngoc.mjs</code> và <code>02-api-test-trong-tien-trinh.mjs</code>. Xác nhận 8/8 unit test và 6/6 API test đều xanh.</li>
    <li><strong>Cố tình phá một luật (kiểm đột biến nhỏ):</strong> Tạm sửa <code>&gt;= minLeadMinutes</code> thành <code>&gt; minLeadMinutes</code> trong <code>booking-rules.mjs</code>, chạy lại <code>01-unit-test-vien-ngoc.mjs</code> để nhìn tận mắt ca biên 30 phút báo đỏ, rồi trả lại <code>&gt;=</code> cho xanh lại.</li>
    <li><strong>Lấp 2 lỗ hổng phủ ở <code>UC-06</code>:</strong> Bổ sung <code>TC-09</code> (Happy Path: <code>PENDING -&gt; CONFIRMED -&gt; CHECKED_IN -&gt; COMPLETED</code>) và <code>TC-10</code> (Ca âm <code>BR-01</code>: lễ tân tạo lịch tại quầy đụng khung giờ đã đặt) vào bảng Test Case dự án bạn (hoặc bản sao <code>clinic-test-cases.json</code>), rồi chạy lại <code>03-kiem-truy-vet-test-case.mjs</code> tới khi thấy <code>Canh bao chat luong ho so: 0</code>.</li>
    <li><strong>Thực hành Nhật ký Bug &amp; Tích hợp hằng ngày:</strong>
      <ul>
        <li><em>Chế độ nhóm (3–5 người):</em> Dev A kiểm chéo màn hình của Dev B trong đề tài xuyên suốt (Bài 0.7), mở ít nhất 1 GitLab Bug Issue đủ Bước tái hiện/Mong đợi/Thực tế/Severity/Priority; Dev B mở nhánh sửa nhỏ gắn <code>Related to #...</code> và đổi nhãn sang <code>status::ready-for-retest</code>; Dev A kéo <code>main</code> kiểm lại thấy PASS rồi mới đóng Issue.</li>
        <li><em>Chế độ tự học một mình:</em> Chủ động đổi vai rõ ràng — đội mũ Tester mở 1 Bug Issue theo mẫu <code>.gitlab/issue_templates/Bug.md</code>; đổi mũ Dev tạo nhánh <code>fix/issue-...</code>, viết test tái hiện, sửa lỗi, merge vào <code>main</code> với <code>Related to #...</code> và gắn nhãn <code>status::ready-for-retest</code>; đội lại mũ Tester kiểm chứng trên <code>main</code> rồi mới đóng.</li>
      </ul>
    </li>
  </ol>
  <p><strong>Đạt khi:</strong> Dự án WDP301 của bạn có <code>"test": "node --test"</code> trong <code>package.json</code> chạy xanh ít nhất 1 tệp unit test <code>*.test.mjs</code> cho "viên ngọc", 1 tệp API test trong tiến trình phủ đủ ca đúng/sai/biên, 1 bảng Test Case truy vết không bỏ sót luật nghiệp vụ bắt buộc nào, và ít nhất 1 Bug Issue chuẩn trên GitLab được nối với Merge Request sửa lỗi (<code>Related to #...</code>), kiểm lại trên <code>main</code> rồi mới đóng bởi người báo lỗi.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Testing Pyramid (Kim tự tháp kiểm thử)</span><span class="v">Chiến lược dồn nhiều unit test nhanh ở đáy, test API/tích hợp ở giữa và ít lượt kiểm giao diện E2E có chọn lọc ở đỉnh.</span></div>
  <div class="kv"><span class="k">Unit Test (Kiểm thử đơn vị)</span><span class="v">Bài test tự động kiểm riêng một hàm thuần hoặc module nhỏ trong vài mili-giây, không cần mạng hay cơ sở dữ liệu.</span></div>
  <div class="kv"><span class="k">In-process API Test (Test API trong tiến trình)</span><span class="v">Gửi request HTTP thẳng vào app Express trong cùng tiến trình Node (không mở cổng) để kiểm route, middleware và xử lý lỗi.</span></div>
  <div class="kv"><span class="k">Boundary Value Analysis (Phân tích giá trị biên)</span><span class="v">Chọn dữ liệu thử ngay tại ranh giới của luật (như 29 vs 30 phút, 3 vs 4 lịch mở, 119 vs 120 phút) — nơi lỗi hay trốn nhất.</span></div>
  <div class="kv"><span class="k">Flaky Test (Test chập chờn)</span><span class="v">Bài test lúc xanh lúc đỏ dù không sửa mã — thường do gọi thẳng <code>Date.now()</code> hoặc dùng chung dữ liệu không dọn giữa các test.</span></div>
  <div class="kv"><span class="k">Test Traceability Matrix (Ma trận truy vết kiểm thử)</span><span class="v">Bảng nối từng Test Case (<code>TC-xx</code>) về Use Case (<code>UC-xx</code>) và Luật nghiệp vụ (<code>BR-xx</code>) trong SRS để chứng minh không bỏ sót.</span></div>
  <div class="kv"><span class="k">Severity vs. Priority (Mức độ nghiêm trọng vs. Độ ưu tiên)</span><span class="v">Severity đo tác hại kỹ thuật (S1–S4); Priority đo mức độ gấp cần sửa trước (P1–P3).</span></div>
  <div class="kv"><span class="k">Big Bang Integration (Tích hợp dồn cục)</span><span class="v">Thói quen xấu giữ nhánh riêng nhiều tuần rồi gộp hết vào phút chót, gây xung đột lớn và vỡ buổi demo.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><strong>Tự kiểm (self-test) là phần bắt buộc trong giáo trình WDP301</strong> (Buổi FLM 11–16, 23–28, 35–40), không phải làm thêm cho vui — và Nhật ký Task/Issue được chấm ở mọi kỳ On-going lẫn Thuyết trình cuối.</li>
  <li>Bám sát <strong>Kim tự tháp kiểm thử</strong>: viết unit test nhanh bằng <code>node:test</code> cho luật thuần "viên ngọc" (có tiêm đồng hồ <code>nowFn</code>), tầng giữa test API trong tiến trình cho auth/IDOR/status code/tương tranh, và đỉnh kiểm giao diện theo kịch bản.</li>
  <li>Luôn tách <code>app.mjs</code> khỏi <code>server.mjs</code> và tiêm tầng repository để bộ API test chạy mượt không đụng cổng mạng hay lệ thuộc bấm tay DB.</li>
  <li>Truy vết mọi Test Case (<code>TC-xx</code>) về Use Case (<code>UC-xx</code>) và Business Rule (<code>BR-xx</code>) trong SRS với đủ cả ca dương lẫn ca âm/biên.</li>
  <li>Mở bug minh bạch trên GitLab đủ bước tái hiện, Mong đợi vs. Thực tế, nhãn Severity/Priority — và luôn để người báo kiểm lại trên <code>main</code> rồi mới đóng Issue.</li>
  <li>Kéo <code>main</code> mỗi sáng và merge nhánh nhỏ xanh test sau mỗi 1–2 ngày để xoá sổ Big Bang (tiếp theo: tái dùng API đã kiểm cho ứng dụng di động ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a> và thực chiến toàn diện ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Bài 5.4 — Lab Chương 5</a>).</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🟢</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Docs (node:test &amp; node:assert)</span><span class="lc-sub">Tài liệu chính thức về bộ chạy test tích hợp sẵn của Node.js, các hook describe/it/beforeEach và assert nghiêm ngặt không cần cài thêm gói.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚙️</span>
  <span class="lc-body"><span class="lc-title">Express Error Handling Guide</span><span class="lc-sub">Hướng dẫn chính thức về error handler tập trung và cơ chế Express 5 tự bắt lỗi async được kiểm chứng trong bộ API test của bài.</span></span>
</a>
<a class="link-card" href="https://developer.mozilla.org/en-US/docs/Web/HTTP/Status" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">MDN HTTP Response Status Codes</span><span class="lc-sub">Tra cứu chuẩn ý nghĩa các mã 200, 201, 401, 403, 404, 409, 422, 500 để viết câu khẳng định (assert) chính xác trong API test.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation (Issues, Labels &amp; Milestones)</span><span class="lc-sub">Hướng dẫn dựng Issue Template cho Bug Report, nhãn phân tầng Severity/Priority/Status, Issue Board và liên kết Merge Request với Issue (Related to #id / Closes #id).</span></span>
</a>
<a class="link-card" href="https://git-scm.com/book/en/v2" target="_blank" rel="noopener">
  <span class="lc-ico">🌿</span>
  <span class="lc-body"><span class="lc-title">Pro Git Book (Ấn bản 2)</span><span class="lc-sub">Sách chính thức về tạo nhánh, gộp nhánh và giữ lịch sử tích hợp hằng ngày sạch sẽ cho dự án nhóm.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Danh mục kiểm tra bảo mật API (xác thực, phân quyền, validate server-side) mà mọi bộ API test nên phủ qua.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Adding a React Native client to the same API|||5.3 — Thêm client React Native dùng chung API",
      slug: "wdp301-d5-3-client-react-native",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Quyết định phạm vi app React Native trong đồ án WDP301, tách gói shared/ dùng chung cho Web và Mobile, xử lý 10.0.2.2, SecureStore, mạng chập chờn và chia việc nhóm.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 5 · Lesson 5.3 · Construction (Iteration 2–3) &amp; Closing</span>
<h2>One Express API, two clients: adding a React Native app without duplicating your codebase</h2>
<p class="lead">Your backend Express API and React web app are already running end-to-end. Now your team faces a real question from the WDP301 syllabus: should you add a React Native mobile client, and how do you wire it to the <strong>exact same</strong> API without copy-pasting logic or losing nights to <code>localhost</code>, insecure token storage, and flaky mobile networks? By the end of this lesson, you will know when a mobile app adds real value, how to extract a shared pure-JavaScript package (<code>shared/</code>) verified by Node, and how to split web, backend, and mobile work cleanly across a 4–6 person team.</p>

<div class="callout ok">
  <p><strong>FLM Alignment (FPT University Syllabus sylID 12037):</strong> The official WDP301 description lists React, <strong>React Native</strong>, Node.js, Express, and MongoDB alongside three mobile references (<em>React Native for Mobile Development</em> — Akshat Paul &amp; Abhishek Nalwaya; <em>Mastering React Native</em> — Sufyan bin Uzayr; and the Coursera <code>react-native-course</code>). This lesson maps to the practice sessions of <strong>CONSTRUCTION (Iteration 2–3, Sessions 19–42)</strong> and final polishing in <strong>CLOSING (Final Iteration, Sessions 43–52)</strong>, serving <strong>CLO2</strong> (applying MVC/layered principles and OOP/modular design when structuring code modules and database models — here extracting a UI-independent <code>shared/</code> package), <strong>CLO3</strong> (proficiency in MERN web programming and wiring a companion client to the same API), and <strong>CLO4</strong> (professional working attitude through API-contract discipline and team coordination). It directly addresses constructive questions <strong>CQ4.3</strong> (folder/package layout), <strong>CQ6.2</strong> (consistent business rules), <strong>CQ7.1</strong> (demo-ready screens), <strong>CQ7.2</strong> (required code modules), <strong>CQ7.3</strong> (multi-client integration bugs), and <strong>CQ18</strong> (final-iteration polish &amp; review readiness).</p>
  <p><strong>Cross-course note:</strong> Core React Native UI components, Expo setup, navigation, and native permissions belong to <a href="/academy/courses/multiplatform-mobile-app-development">MMA301 (Multiplatform Mobile App Development)</a> and the in-depth <a href="/courses/react-native">React Native course</a>. This lesson focuses strictly on <strong>adding a mobile client into a team MERN project</strong>.</p>
</div>

<h3>1. When a WDP301 project should add React Native — and when NOT to overreach</h3>
<p>Think of a busy restaurant. The back-office manager sits at a wide desktop monitor to edit 50 menu items, reconcile supplier invoices, and export monthly tax tables. Meanwhile, diners and waiters hold 6-inch phones to book a table, check queue status, or place an order right at the table. Both sides talk to the <strong>exact same kitchen</strong> (your Express API + MongoDB), yet nobody forces a diner to scroll through a 14-column accounting spreadsheet on a phone.</p>
<p>That is the exact filter your team needs in WDP301. A common mistake in FPTU student teams is declaring in Week 4: <em>"We will build all 11 screens on Web AND duplicate all 11 screens on React Native!"</em> By On-going Assessment 3, neither client is finished, login breaks on Android, and the demo collapses during the 45-minute team presentation.</p>
<p>Instead, decide by <strong>user role (actor) and context of use</strong>. On our running sample project <strong>ClinicBook (Team G03)</strong>, patients often book or cancel appointments on the go and check upcoming visit times in a waiting room — a natural mobile workflow. Receptionists checking in dozens of visitors and admins editing doctor shifts across weekly grids belong on the React web app.</p>

<p><strong>Quick recap of ClinicBook G03 rule &amp; screen IDs used throughout this lesson</strong> (originally defined in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Lesson 1.5</a> and tested in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>; <code>UC-03</code> = Book Appointment, <code>UC-05</code> = View &amp; Cancel My Appointments, <code>SCR-01/02/04/05</code> = Login / Doctor List / Book Slot / My Bookings):</p>

<table>
  <thead>
    <tr>
      <th>Rule ID</th>
      <th>ClinicBook G03 business rule</th>
      <th>Enforcement &amp; HTTP response</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>BR-01</code></td>
      <td>No double-booking of the same doctor &amp; time slot</td>
      <td>MongoDB partial unique index → <code>409 SLOT_CONFLICT</code></td>
    </tr>
    <tr>
      <td><code>BR-02</code></td>
      <td>Minimum booking lead time ≥ 30 minutes before slot start</td>
      <td>Validated in <code>shared/</code> &amp; server → <code>422 SLOT_TOO_SOON</code></td>
    </tr>
    <tr>
      <td><code>BR-03</code></td>
      <td>At most 3 active bookings (<code>PENDING</code>/<code>CONFIRMED</code>) per patient</td>
      <td>Enforced on server before insert → <code>409 MAX_ACTIVE_BOOKINGS</code></td>
    </tr>
    <tr>
      <td><code>BR-04</code></td>
      <td>Valid booking payload (10-digit VN phone starting with <code>0</code>, symptom note 5–500 chars)</td>
      <td>Validated in <code>shared/</code> &amp; server → <code>422 VALIDATION_ERROR</code></td>
    </tr>
    <tr>
      <td><code>BR-05</code></td>
      <td>Only the booking owner may cancel (anti-IDOR), and at least 120 minutes before slot start</td>
      <td>Owner check (<code>403</code>) + time cutoff in <code>shared/</code> &amp; server (<code>409</code>)</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d5-3-client-react-native-a1.webp" alt="Illustration of a laptop web client and a smartphone mobile client sharing one central reusable logic module that connects to a single protected backend API server and database"></p>

<table>
  <thead>
    <tr>
      <th>Actor (ClinicBook G03)</th>
      <th>Primary context</th>
      <th>Web (React)</th>
      <th>Mobile (React Native)</th>
      <th>Scope decision for 1 semester</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Patient</strong></td>
      <td>Books on the bus, checks appointment time at the clinic, cancels if delayed</td>
      <td>Yes (full flow)</td>
      <td><strong>Yes (4 core screens)</strong></td>
      <td>Ideal mobile scope: Login, Doctor list, Book slot ("gem" <code>BR-01..04</code>), My bookings &amp; cancel (<code>BR-05</code>)</td>
    </tr>
    <tr>
      <td><strong>Doctor</strong></td>
      <td>Checks today's patient queue between exams</td>
      <td>Yes</td>
      <td>Optional (read-only list)</td>
      <td>Add only if Iteration 3 finishes early; otherwise keep on Web</td>
    </tr>
    <tr>
      <td><strong>Receptionist</strong></td>
      <td>Desk PC, fast keyboard search, rapid check-in</td>
      <td><strong>Yes</strong></td>
      <td>No</td>
      <td>Desktop-first workflow; mobile brings zero advantage here</td>
    </tr>
    <tr>
      <td><strong>Admin</strong></td>
      <td>Weekly schedule grids, doctor CRUD, summary tables</td>
      <td><strong>Yes</strong></td>
      <td>No</td>
      <td>Wide tables and bulk forms perform poorly on 6-inch screens</td>
    </tr>
  </tbody>
</table>

<div class="callout warn">
  <p><strong>Rule of thumb for a 4–6 person WDP301 team:</strong> First make your Backend API + React Web app completely stable and self-tested (see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>). Only add React Native when (1) your lecturer agrees or requests a mobile companion, (2) at least one role genuinely benefits from a phone, and (3) you scope mobile tightly to <strong>1–2 core user journeys (3–5 screens)</strong> that share the exact same API contract.</p>
</div>

<h3>2. Reusing the API contract and extracting <code>shared/</code>: write once, run on Web &amp; Mobile (CQ4.3, CQ7.2)</h3>
<p>Never build a second backend like <code>/api/mobile/v1/appointments</code> that copies controller code from your web routes. Think of electrical outlets in an apartment: the building has <strong>one wiring system and one breaker box</strong> (Express API + business rules), while each room plugs in a different appliance (React web in the browser, React Native on the phone).</p>
<p>Even better: because both React and React Native run JavaScript, you can move all <strong>platform-agnostic logic</strong> into a single shared package (<code>packages/shared/</code>) inside your GitLab monorepo. Both <code>web/</code> and <code>mobile/</code> import from <code>@clinicbook/shared</code>, so a phone number regex change or a Vietnamese currency formatter fix is written <strong>once</strong> and tested in seconds with Node.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Platform UI Layer</span><span class="lz-v"><strong>Separate per platform:</strong> <code>web/</code> uses HTML, Bootstrap/React-Bootstrap, React Router, and <code>VITE_*</code> env vars. <code>mobile/</code> uses React Native <code>&lt;View&gt;</code>, <code>&lt;Text&gt;</code>, <code>&lt;Pressable&gt;</code>, Expo Router, and <code>EXPO_PUBLIC_*</code> env vars.</span></div>
  <div class="lz-layer"><span class="lz-k">Platform Adapters</span><span class="lz-v"><strong>Thin wrappers (~20 lines each):</strong> <code>web/</code> injects an in-memory access-token store + browser <code>HttpOnly</code> cookie credentials; <code>mobile/</code> injects an <code>expo-secure-store</code> adapter + <code>X-Client-Platform: mobile</code> header.</span></div>
  <div class="lz-layer"><span class="lz-k">packages/shared/</span><span class="lz-v"><strong>100% pure JS/ESM (shared by Web, Mobile &amp; Node tests):</strong> status/error constants, VND &amp; GMT+7 formatters, <code>BR-02/BR-04/BR-05</code> validators, <code>resolveApiBaseUrl</code>, <code>createApiClient</code> (with single-flight refresh + timeout + safe retry), and <code>createClinicApi</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">server/ (Express + MongoDB)</span><span class="lz-v"><strong>Single source of truth:</strong> one <code>/api/v1/*</code> REST contract (see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Lesson 2.3</a>), enforcing authentication, RBAC/IDOR, <code>Idempotency-Key</code>, and MongoDB unique indexes (<code>BR-01</code>).</span></div>
</div>

<p>Here is the clean monorepo folder layout using npm workspaces (supported out of the box in Node 22 / npm) so both clients import <code>@clinicbook/shared</code> without awkward relative paths like <code>../../../shared</code>:</p>

<pre><code class="language-text">clinicbook-monorepo/
├── package.json              &lt;-- { "workspaces": ["packages/*", "server", "web", "mobile"] }
├── packages/
│   └── shared/
│       ├── package.json      &lt;-- { "name": "@clinicbook/shared", "type": "module", "main": "./index.mjs" }
│       ├── formatters.mjs    &lt;-- formatVnd, formatVnSlotLabel, status &amp; error code maps
│       ├── validators.mjs    &lt;-- validateBookingPayload (BR-04), BR-02, BR-05
│       ├── network-config.mjs&lt;-- resolveApiBaseUrl + localhost/HTTPS warnings
│       ├── api-client.mjs    &lt;-- createApiClient (Dependency Injection for tokenStore)
│       ├── clinic-api.mjs    &lt;-- createClinicApi (login, getMe, listDoctors, bookAppointment)
│       └── index.mjs
├── server/                   &lt;-- Express 5 + Mongoose (single API for all clients)
├── web/                      &lt;-- React + Vite + Bootstrap (11 screens)
└── mobile/                   &lt;-- Expo + React Native (4 patient screens)</code></pre>

<p>Why does the currency formatter in <code>shared/formatters.mjs</code> avoid blindly calling <code>Intl.NumberFormat('vi-VN')</code>? Older Android builds or lightweight Hermes configurations sometimes ship incomplete ICU locale data, producing inconsistent spacing or failing formatting across devices. Writing a tiny pure-JS formatter guarantees that Web, iOS, Android, and Node tests print the exact same string (<code>250.000 đ</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Importing browser or mobile globals inside <code>shared/</code>.</strong> The moment one teammate writes <code>localStorage.getItem('token')</code>, <code>window.location.href = '/login'</code>, or <code>import * as SecureStore from 'expo-secure-store'</code> inside <code>packages/shared/</code>, the other client crashes at build or runtime, and Node unit tests stop running. Keep <code>shared/</code> 100% pure JavaScript: inject platform capabilities (<code>tokenStore</code>, <code>onUnauthorized</code>, <code>baseURL</code>) through function arguments — this pattern is <strong>Dependency Injection</strong>.</p></div>

<p>If you need a refresher on the web API client architecture or React Native's core view primitives, review <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3 (API client &amp; interceptors)</a>, <a href="/courses/react-native/learn?lessonSlug=rn-0-8-bat-dau-tai-day">React Native Lesson 0.8 (Why Expo)</a>, and <a href="/courses/react-native/learn?lessonSlug=rn-1-1-view-text">React Native Lesson 1.1 (View, Text, and why there is no div)</a>.</p>

<h3>3. Three mobile differences that cost students entire nights: Networking, Token Storage &amp; Flaky Networks (CQ7.3)</h3>
<p>Calling an Express API from a phone looks identical on the surface — it is still HTTP + JSON — yet three platform realities break almost every student team on their first mobile demo.</p>

<h4>3.1. The <code>localhost</code> trap: Android Emulator (<code>10.0.2.2</code>), iOS Simulator &amp; Physical Phones</h4>
<p>Imagine you stay in room 402 of a hotel and pick up the room phone to dial "my own room" hoping to reach the hotel lobby downstairs. It rings your own room! That is what happens when your React Native app inside an Android Emulator calls <code>http://localhost:4000/api/v1</code>: the emulator is a separate virtual Linux machine with its own network stack, so <code>localhost</code> points to the <strong>emulator itself</strong>, not your laptop running Express. Result: <code>TypeError: Network request failed</code>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">React Native app</span><span class="lz-d">Reads <code>EXPO_PUBLIC_API_BASE_URL</code> (for Android Emulator: <code>http://10.0.2.2:19965/api/v1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Emulator virtual router</span><span class="lz-d">Translates the special alias <code>10.0.2.2</code> directly to the host machine's loopback interface.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Host OS &amp; Firewall</span><span class="lz-d">For physical phones on Wi-Fi, traffic arrives on LAN IP (e.g. <code>192.168.1.25</code>). <code>app.listen(PORT)</code> binds all interfaces by default (only breaks if someone explicitly binds <code>127.0.0.1</code>); check macOS/Windows firewall rules on Private networks.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Express 5 API</span><span class="lz-d">Processes <code>/api/v1/*</code> identically for Web and Mobile and returns the unified JSON contract.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Where the client runs</th>
      <th>API <code>baseURL</code> during dev</th>
      <th>Key gotcha &amp; fix</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Web browser (laptop)</td>
      <td><code>http://localhost:19965/api/v1</code></td>
      <td>Browser enforces CORS; allow origin in Express <code>cors()</code>.</td>
    </tr>
    <tr>
      <td>iOS Simulator (macOS)</td>
      <td><code>http://localhost:19965/api/v1</code></td>
      <td>Shares macOS network stack, so <code>localhost</code> works directly.</td>
    </tr>
    <tr>
      <td>Android Emulator</td>
      <td><code>http://10.0.2.2:19965/api/v1</code></td>
      <td><code>localhost</code> fails unless you run <code>adb reverse tcp:19965 tcp:19965</code>.</td>
    </tr>
    <tr>
      <td>Physical phone (same Wi-Fi / Expo Go)</td>
      <td><code>http://192.168.x.x:19965/api/v1</code></td>
      <td><code>app.listen(PORT)</code> already listens on all interfaces by default (only fails if explicitly bound to <code>127.0.0.1</code>), and allow Node through macOS/Windows firewall for Private networks. On campus Wi-Fi with AP isolation (devices cannot ping each other), Android phones can use USB + <code>adb reverse</code>; physical iPhones cannot use <code>adb reverse</code> and must use a personal hotspot or an HTTPS tunnel.</td>
    </tr>
    <tr>
      <td>Staging / Production</td>
      <td><code>https://api.yourdomain.com/api/v1</code></td>
      <td><strong>HTTPS required.</strong> Both iOS (App Transport Security) and Android (cleartext traffic restriction) block plain HTTP in release builds by default.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Explicitly binding Express to <code>127.0.0.1</code>, ignoring the OS firewall, or committing your home Wi-Fi IP to Git.</strong> Calling <code>app.listen(PORT)</code> already accepts connections on all network interfaces by default — the phone timeout bug happens only when someone explicitly writes <code>app.listen(19965, '127.0.0.1')</code> (passing <code>'0.0.0.0'</code> simply makes listening on all interfaces explicit) OR when macOS Firewall / Windows Defender Firewall blocks incoming LAN traffic on Private networks (remember to allow Node on your dev port before demoing). Also never commit your personal <code>192.168.1.25</code> into source code: put it in a gitignored <code>mobile/.env</code> (<code>EXPO_PUBLIC_API_BASE_URL</code>) and commit only <code>mobile/.env.example</code> so teammates do not overwrite each other's IPs on every pull.</p></div>

<h4>3.2. Storing tokens safely on mobile: <code>SecureStore</code> instead of <code>AsyncStorage</code> (and why Mobile has no CORS)</h4>
<p>In <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a> and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Lesson 4.3</a>, the React web app kept the short-lived <code>accessToken</code> in RAM and let the browser hold the long-lived <code>refreshToken</code> inside an <code>HttpOnly</code> cookie so JavaScript XSS could not steal it. On React Native, there is <strong>no browser cookie jar</strong> behaving consistently across iOS/Android restarts, and <strong>no CORS enforcement</strong>.</p>
<p>How does one Express backend cleanly serve both? Look at the contract pattern our team uses on ClinicBook G03:</p>
<ul>
  <li>Clients send an explicit header <code>X-Client-Platform: web</code> or <code>X-Client-Platform: mobile</code>.</li>
  <li>When <code>web</code> logs in or refreshes, Express sets the <code>HttpOnly</code> cookie and omits <code>refreshToken</code> from the JSON body.</li>
  <li>When <code>mobile</code> logs in or refreshes, Express returns <code>{ accessToken, refreshToken }</code> in JSON (over HTTPS in staging/prod) and <strong>rotates</strong> the refresh token on every refresh (invalidating the old one).</li>
  <li>The React Native app saves both tokens exclusively via <code>expo-secure-store</code>, which delegates to hardware-backed <strong>iOS Keychain</strong> and <strong>Android Keystore</strong> encryption — never plain <code>AsyncStorage</code>.</li>
</ul>

<p><strong>Important security note on <code>X-Client-Platform</code>:</strong> Because this header is sent by the client, any script or attacker can spoof <code>X-Client-Platform: mobile</code> to ask for the refresh token in JSON — the header is <strong>only a token-delivery switch</strong>, never an authentication or authorization mechanism. Real security still depends on valid credentials, mandatory HTTPS in staging/production, encrypted device storage, and <strong>refresh token rotation with reuse detection</strong> (if an already-rotated token is replayed, the server revokes the entire session family).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Login with X-Client-Platform: mobile</div><div class="lz-nsub">POST <code>/api/v1/auth/login</code> returns short-lived <code>accessToken</code> + rotating <code>refreshToken</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Persist in SecureStore</div><div class="lz-nsub"><code>secureTokenStore</code> encrypts both tokens into iOS Keychain / Android Keystore so the user stays logged in after app restart.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Attach Bearer token</div><div class="lz-nsub"><code>shared/api-client.mjs</code> reads <code>accessToken</code> via <code>await tokenStore.getAccessToken()</code> and sets <code>Authorization: Bearer …</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">401 → Single-Flight Refresh</div><div class="lz-nsub">If 2 mobile screens trigger 401 simultaneously, <code>inflightRefresh</code> ensures only ONE <code>POST /auth/refresh</code> runs using the stored <code>refreshToken</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Rotate or Force Logout</div><div class="lz-nsub">Success overwrites both tokens in <code>SecureStore</code> and replays the paused requests; failure clears <code>SecureStore</code> and navigates to Login.</div></div></div>
</div>

<div class="callout danger">
  <p><strong>Attacker's perspective — 3 real vulnerabilities in student mobile apps:</strong></p>
  <ol>
    <li><strong>Storing JWT / refresh tokens in <code>AsyncStorage</code>:</strong> <code>AsyncStorage</code> writes unencrypted SQLite/plain files on disk. On a rooted Android phone or an unencrypted device backup, an attacker extracts the file and hijacks the patient's session until the token expires. <em>Defense:</em> use <code>expo-secure-store</code> (see <a href="/courses/react-native/learn?lessonSlug=rn-5-2-securestore">React Native Lesson 5.2</a>) and keep <code>AsyncStorage</code> strictly for non-sensitive preferences (theme, last selected filter).</li>
    <li><strong>Leaking backend secrets inside <code>EXPO_PUBLIC_*</code>:</strong> Every <code>EXPO_PUBLIC_*</code> variable is bundled straight into the client JavaScript shipped inside the <code>.apk</code>/<code>.ipa</code>. Anyone can unzip an <code>.apk</code> in seconds and read hardcoded MongoDB URIs, JWT signing secrets, or paid third-party API keys. <em>Defense:</em> only put public config (like <code>EXPO_PUBLIC_API_BASE_URL</code>) in the mobile app; all secrets stay strictly on your Express server.</li>
    <li><strong>Assuming CORS protects your API:</strong> CORS is enforced <em>only</em> by web browsers. React Native, Postman, and attacker scripts ignore CORS headers completely. <em>Defense:</em> never rely on CORS for security — every protected endpoint must enforce JWT verification, role checks, ownership checks (anti-IDOR), and rate limiting on the server (see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Lesson 3.2</a> and <a href="/courses/authentication/learn?lessonSlug=auth-4-5-cat-token-o-dau">Authentication Lesson 4.5</a>).</li>
  </ol>
</div>

<h4>3.3. Flaky mobile networks: Timeouts, Selective Retries &amp; <code>Idempotency-Key</code></h4>
<p><strong>What if a patient steps into the clinic elevator right as they tap "Confirm Booking"?</strong> The request reaches Express, MongoDB inserts the booking, and then the phone loses 4G signal before receiving the HTTP <code>201</code> response. Two disasters happen if your client is naive:</p>
<ul>
  <li><strong>No timeout:</strong> The spinner hangs indefinitely while the user taps the button three more times.</li>
  <li><strong>Blind auto-retry on <code>POST</code>:</strong> The client retries <code>POST /appointments</code> automatically without an <code>Idempotency-Key</code>. If the endpoint creates a payment or an order without a unique slot constraint, the user gets charged twice!</li>
</ul>
<p>The production-grade rule is simple and sits right inside our <code>shared/api-client.mjs</code>:</p>
<ol>
  <li><strong>Always enforce a timeout via <code>AbortController</code></strong> (e.g., 10 seconds in production) and map aborts cleanly to <code>ApiError(status: 0, code: 'NETWORK_TIMEOUT')</code>.</li>
  <li><strong>Retry transiently failed requests (offline / HTTP 503) ONLY when safe:</strong> automatic retry is allowed for idempotent <code>GET</code> reads, OR for <code>POST</code> mutations that carry a client-generated <strong><code>Idempotency-Key</code></strong> header that the server deduplicates.</li>
  <li><strong>Never auto-retry <code>4xx</code> business errors</strong> (<code>400</code>, <code>401</code> handled separately by refresh, <code>403</code>, <code>404</code>, <code>409</code>, <code>422</code>) — retrying a <code>422</code> validation error three times only wastes battery and floods server logs.</li>
  <li><strong>Expose a clear "Offline / Retry" UI state</strong> (paired with <code>@react-native-community/netinfo</code>; see <a href="/courses/react-native/learn?lessonSlug=rn-5-4-offline-tinh-huong">React Native Lesson 5.4</a> and <a href="/courses/react/learn?lessonSlug=rx-14-2-api-that">React Lesson 14.2</a>).</li>
</ol>

<p><strong>Two subtle details that separate demo code from production code:</strong></p>
<ul>
  <li><strong><code>Idempotency-Key</code> lifecycle &amp; payload hash:</strong> Keep the same key <em>only</em> when retrying the exact same payload. Always <strong>generate a new <code>Idempotency-Key</code> whenever the user edits the payload</strong> (e.g., changes doctor, slot time, or note after a <code>4xx</code> error) or starts a fresh booking attempt. On the server, store each key alongside a hash of the request payload (e.g., SHA-256) so reusing an old key with different data returns <code>409 IDEMPOTENCY_CONFLICT</code> instead of silently returning a stale appointment.</li>
  <li><strong>Backoff, jitter, and total UX wait time:</strong> Waiting progressively longer between retries (linear/exponential <strong>backoff</strong> such as <code>retryDelayMs * attempt</code>) plus a small random offset (<strong>jitter</strong>) keeps recovering servers from being hit by synchronized retry spikes. Also watch your latency budget: if a client retried hanging timeouts, <code>timeoutMs = 10s</code> × 3 attempts would trap the user behind a spinner for <strong>nearly 30 seconds</strong>! That is why our client retries only fast transient errors (<code>NETWORK_OFFLINE</code> / <code>503</code>), does not auto-retry <code>NETWORK_TIMEOUT</code>, and pairs with an early Cancel/Retry button in the UI.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — Retrying non-idempotent <code>POST</code> requests blindly or leaving timers open.</strong> Blindly retrying every failed <code>POST</code> causes duplicate records whenever a response drops mid-flight. Equally subtle: when implementing a timeout with <code>setTimeout(() =&gt; controller.abort(), timeoutMs)</code>, always call <code>clearTimeout(timer)</code> inside a <code>finally</code> block — otherwise dangling timers leak memory in long-running apps and keep Node test processes from exiting.</p></div>

<h3>4. Runnable Node.js demos: proving <code>shared/</code> works for both Web and Mobile (CQ6.2, CQ7.2)</h3>
<p>Because our authoring environment runs Node without a mobile simulator or external network socket, we verify the entire shared package and Express 5 multi-client backend <strong>for real in-process</strong> using <code>cong-cu/goi-app.mjs</code> (same Express middleware, JWT signing, cookies, headers, and status codes as a live server). Every line of output below comes verbatim from executing these scripts. If you have the course workspace cloned locally, all companion files (<code>shared/</code>, <code>app.mjs</code>, <code>server.mjs</code>, <code>01..03-*.mjs</code>) live in <code>chay/wdp301-d5-3-client-react-native/</code>; if you are studying directly from the browser without cloning, the complete core of <code>packages/shared/api-client.mjs</code> (including single-flight refresh, timeout, and selective retry) is printed in full in Demo 3 below so you can copy it straight into your own project.</p>

<h4>Demo 1 — Pure <code>shared/</code> formatters, validators &amp; platform URL resolver</h4>
<p>Run <code>node chay/wdp301-d5-3-client-react-native/01-shared-logic-web-va-mobile.mjs</code> to verify that currency formatting, Vietnam timezone slot rules (<code>BR-02</code>, <code>BR-04</code>, <code>BR-05</code>), and platform <code>baseURL</code> diagnostics run identically with zero browser or React Native imports:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/wdp301-d5-3-client-react-native/shared/network-config.mjs</span>
<span class="tok-keyword">export</span> <span class="tok-keyword">function</span> <span class="tok-function">resolveApiBaseUrl</span>({
  target = <span class="tok-string">'web'</span>, port = <span class="tok-number">4000</span>, apiPrefix = <span class="tok-string">'/api/v1'</span>, lanIp = <span class="tok-string">''</span>, envUrl = <span class="tok-string">''</span>
} = {}) {
  <span class="tok-keyword">const</span> prefix = apiPrefix.startsWith(<span class="tok-string">'/'</span>) ? apiPrefix : <span class="tok-string">&#96;/&#36;{apiPrefix}&#96;</span>;
  <span class="tok-keyword">if</span> (envUrl) {
    <span class="tok-keyword">const</span> clean = String(envUrl).replace(/&#92;/+&#36;/, <span class="tok-string">''</span>);
    <span class="tok-keyword">return</span> { baseUrl: clean, warning: validateBaseUrlForTarget(clean, target) };
  }
  <span class="tok-keyword">switch</span> (target) {
    <span class="tok-keyword">case</span> <span class="tok-string">'web'</span>:
    <span class="tok-keyword">case</span> <span class="tok-string">'ios-simulator'</span>:
      <span class="tok-keyword">return</span> { baseUrl: <span class="tok-string">&#96;http://localhost:&#36;{port}&#36;{prefix}&#96;</span>, warning: <span class="tok-keyword">null</span> };
    <span class="tok-keyword">case</span> <span class="tok-string">'android-emulator'</span>:
      <span class="tok-keyword">return</span> { baseUrl: <span class="tok-string">&#96;http://10.0.2.2:&#36;{port}&#36;{prefix}&#96;</span>, warning: <span class="tok-keyword">null</span> };
    <span class="tok-keyword">case</span> <span class="tok-string">'physical-device'</span>:
      <span class="tok-keyword">return</span> lanIp
        ? { baseUrl: <span class="tok-string">&#96;http://&#36;{lanIp}:&#36;{port}&#36;{prefix}&#96;</span>, warning: <span class="tok-keyword">null</span> }
        : { baseUrl: <span class="tok-keyword">null</span>, warning: <span class="tok-string">'Missing LAN IP or HTTPS tunnel URL.'</span> };
  }
}</code></pre>

<div class="out">=== 1. Dinh dang dung chung (khong phu thuoc Intl Android/iOS) ===
fee=250.000 đ | slot=09:30 · 10/12/2026 (GMT+7) | status=Đã xác nhận

=== 2. Validate &amp; luat nghiep vu BR-02 / BR-04 / BR-05 ===
invalidPayloadErrors=4 (doctorId, slotTime, patientPhone, symptomNote)
BR-02 (lead &gt;= 30m): 09:30 -&gt; true | 09:00 -&gt; false
BR-05 (cancel &gt;= 120m): 11:00 -&gt; true | 10:30 -&gt; false

=== 3. Phan giai API baseURL theo tung nen tang ===
web              -&gt; http://localhost:4000/api/v1
ios-simulator    -&gt; http://localhost:4000/api/v1
android-emulator -&gt; http://10.0.2.2:4000/api/v1
physical-device  -&gt; http://192.168.1.25:4000/api/v1
android+localhost warning -&gt; Android Emulator dùng localhost sẽ gọi vào chính máy ảo; hãy đổi sang http://10.0.2.2:&lt;port&gt;/api/v1 hoặc chạy adb reverse.
prod+http warning         -&gt; Môi trường production bắt buộc dùng HTTPS để bảo vệ Bearer token trên mạng công cộng.

PASS: 100% logic trong shared/ chay sach bang Node, san sang cho ca Web &amp; Mobile.</div>

<h4>Demo 2 — Web Client and Mobile Client hitting the SAME Express 5 backend</h4>
<p>In <code>chay/wdp301-d5-3-client-react-native/02-cung-api-web-va-mobile.mjs</code>, we instantiate two clients from the exact same <code>createApiClient</code> + <code>createClinicApi</code> factory in <code>shared/</code>: one behaves like React Web (in-memory access token + <code>HttpOnly</code> cookie jar) and one behaves like React Native (<code>SecureStore</code> mock + <code>X-Client-Platform: mobile</code>). Both talk to one Express 5 app (note: our in-process demo uses an in-memory user/appointment store; your real server must use <code>bcrypt.compare()</code>, <code>process.env.JWT_ACCESS_SECRET</code>, and MongoDB unique indexes):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Excerpt from chay/wdp301-d5-3-client-react-native/02-cung-api-web-va-mobile.mjs</span>
<span class="tok-keyword">const</span> webClient = createApiClient({
  baseURL: <span class="tok-string">'http://localhost:4000/api/v1'</span>,
  platform: <span class="tok-string">'web'</span>,
  tokenStore: webStore,
  fetchImpl: createInProcessFetch(app, { useCookieJar: <span class="tok-keyword">true</span> }),
  onLog
});

<span class="tok-keyword">const</span> mobileClient = createApiClient({
  baseURL: <span class="tok-string">'http://10.0.2.2:4000/api/v1'</span>,
  platform: <span class="tok-string">'mobile'</span>,
  tokenStore: mobileStore,
  fetchImpl: createInProcessFetch(app, { useCookieJar: <span class="tok-keyword">false</span> }),
  onLog
});

<span class="tok-comment">// Expire mobile accessToken -&gt; fire 2 protected calls concurrently (single-flight refresh!)</span>
<span class="tok-keyword">await</span> mobileStore.setAccessToken(<span class="tok-string">'EXPIRED_DEMO_TOKEN'</span>);
<span class="tok-keyword">const</span> [meOnMobile, myListOnMobile] = <span class="tok-keyword">await</span> Promise.all([
  mobileApi.getMe(),
  mobileApi.listMyAppointments()
]);</code></pre>

<div class="out">=== 1. Dang nhap hai nen tang vao CUNG backend /api/v1/auth/login ===
web    login ok: user=pat-01 | refreshInBody=false | mode=HttpOnly-Cookie
mobile login ok: user=pat-02 | refreshInBody=true | secureStoreKeys=cb_access,cb_refresh

=== 2. Mobile accessToken het han -&gt; 2 request bao ve song song chi refresh DUNG 1 LAN ===
mobile profile=Trần Thị Bình | doctors=2 (BS. Lê Minh Quân - 250.000 đ)
refreshCallsIssued=1 (single-flight) | myAppointments=0
  [REFRESH_START] [mobile] POST /auth/refresh
  [REFRESH_WAIT] [mobile] Chờ phiên refresh đang chạy (single-flight)
  [REFRESH_OK] [mobile] Đã làm mới accessToken

=== 3. Mobile dat lich (201) -&gt; Web dat trung khung gio (409 SLOT_CONFLICT) ===
mobile booked: id=apt-001 | slot=09:30 · 10/12/2026 (GMT+7) | via=mobile
web duplicate attempt blocked: status=409 | code=SLOT_CONFLICT | msg=Khung giờ này đã có người đặt.

PASS: Web va Mobile dung chung 1 backend &amp; 1 goi shared/, totalAppointments=1.</div>

<p>Read section 3 of that output carefully — this is a killer live-demo moment for your final defense: the patient books slot <code>09:30</code> from React Native (<code>201 Created</code>), and immediately trying to book the same slot on React Web returns <code>409 SLOT_CONFLICT</code> with the exact same error code and Vietnamese message. Both clients share one source of truth.</p>

<h4>Demo 3 — Complete core <code>shared/api-client.mjs</code> + flaky mobile network simulation</h4>
<p>Below is the complete, copy-paste-ready core of <code>packages/shared/api-client.mjs</code> (~70 lines) combining <code>AbortController</code> timeouts, single-flight refresh, <code>X-Client-Platform</code> switching, and selective retry with backoff + random jitter. In <code>chay/wdp301-d5-3-client-react-native/03-mang-chap-chon-va-idempotency.mjs</code>, we inject realistic mobile faults (dropped connection, HTTP <code>503</code>, payload-mismatch key reuse, and a hanging socket) to verify every branch:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Complete core of packages/shared/api-client.mjs (works in Web, Mobile &amp; Node)</span>
<span class="tok-keyword">export</span> <span class="tok-keyword">class</span> <span class="tok-function">ApiError</span> <span class="tok-keyword">extends</span> Error {
  <span class="tok-function">constructor</span>({ status, code, message, details = [] }) {
    <span class="tok-keyword">super</span>(message);
    <span class="tok-keyword">this</span>.status = status; <span class="tok-keyword">this</span>.code = code; <span class="tok-keyword">this</span>.details = details;
  }
}
<span class="tok-keyword">const</span> sleep = (ms) =&gt; <span class="tok-keyword">new</span> Promise((r) =&gt; setTimeout(r, ms));

<span class="tok-keyword">export</span> <span class="tok-keyword">function</span> <span class="tok-function">createApiClient</span>({
  baseURL, platform = <span class="tok-string">'web'</span>, tokenStore, fetchImpl = globalThis.fetch,
  refreshPath = <span class="tok-string">'/auth/refresh'</span>, timeoutMs = <span class="tok-number">10000</span>, maxGetRetries = <span class="tok-number">2</span>,
  retryDelayMs = <span class="tok-number">200</span>, onUnauthorized = () =&gt; {}
}) {
  <span class="tok-keyword">const</span> cleanBase = String(baseURL || <span class="tok-string">''</span>).replace(/&#92;/+&#36;/, <span class="tok-string">''</span>);
  <span class="tok-keyword">let</span> inflightRefresh = <span class="tok-keyword">null</span>;

  <span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">fetchWithTimeout</span>(url, init) {
    <span class="tok-keyword">const</span> controller = <span class="tok-keyword">new</span> AbortController();
    <span class="tok-keyword">const</span> timer = setTimeout(() =&gt; controller.abort(), timeoutMs);
    <span class="tok-keyword">try</span> {
      <span class="tok-keyword">return</span> <span class="tok-keyword">await</span> fetchImpl(url, { ...init, signal: controller.signal });
    } <span class="tok-keyword">catch</span> (err) {
      <span class="tok-keyword">const</span> code = (err?.name === <span class="tok-string">'AbortError'</span> || controller.signal.aborted)
        ? <span class="tok-string">'NETWORK_TIMEOUT'</span> : <span class="tok-string">'NETWORK_OFFLINE'</span>;
      <span class="tok-keyword">throw</span> <span class="tok-keyword">new</span> ApiError({ status: <span class="tok-number">0</span>, code, message: code });
    } <span class="tok-keyword">finally</span> { clearTimeout(timer); }
  }

  <span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">refreshAccessTokenOnce</span>() {
    <span class="tok-keyword">if</span> (inflightRefresh) <span class="tok-keyword">return</span> inflightRefresh; <span class="tok-comment">// single-flight lock</span>
    inflightRefresh = (<span class="tok-keyword">async</span> () =&gt; {
      <span class="tok-keyword">try</span> {
        <span class="tok-keyword">const</span> headers = { Accept: <span class="tok-string">'application/json'</span>, <span class="tok-string">'X-Client-Platform'</span>: platform };
        <span class="tok-keyword">const</span> init = { method: <span class="tok-string">'POST'</span>, headers };
        <span class="tok-keyword">if</span> (platform === <span class="tok-string">'mobile'</span>) {
          <span class="tok-keyword">const</span> refreshToken = <span class="tok-keyword">await</span> tokenStore.getRefreshToken?.();
          <span class="tok-keyword">if</span> (!refreshToken) <span class="tok-keyword">throw</span> <span class="tok-keyword">new</span> ApiError({ status: <span class="tok-number">401</span>, code: <span class="tok-string">'UNAUTHORIZED'</span>, message: <span class="tok-string">'Missing refreshToken'</span> });
          headers[<span class="tok-string">'Content-Type'</span>] = <span class="tok-string">'application/json'</span>;
          init.body = JSON.stringify({ refreshToken });
        } <span class="tok-keyword">else</span> { init.credentials = <span class="tok-string">'include'</span>; }
        <span class="tok-keyword">const</span> res = <span class="tok-keyword">await</span> fetchWithTimeout(<span class="tok-string">&#96;&#36;{cleanBase}&#36;{refreshPath}&#96;</span>, init);
        <span class="tok-keyword">const</span> json = <span class="tok-keyword">await</span> res.json().catch(() =&gt; <span class="tok-keyword">null</span>);
        <span class="tok-keyword">if</span> (!res.ok || !json?.data?.accessToken) <span class="tok-keyword">throw</span> <span class="tok-keyword">new</span> ApiError({ status: res.status, code: <span class="tok-string">'UNAUTHORIZED'</span>, message: <span class="tok-string">'Refresh failed'</span> });
        <span class="tok-keyword">await</span> tokenStore.setAccessToken(json.data.accessToken);
        <span class="tok-keyword">if</span> (platform === <span class="tok-string">'mobile'</span> &amp;&amp; json.data.refreshToken) <span class="tok-keyword">await</span> tokenStore.setRefreshToken?.(json.data.refreshToken);
        <span class="tok-keyword">return</span> json.data.accessToken;
      } <span class="tok-keyword">catch</span> (err) {
        <span class="tok-keyword">await</span> tokenStore.clear?.(); onUnauthorized(err.code || <span class="tok-string">'UNAUTHORIZED'</span>); <span class="tok-keyword">throw</span> err;
      }
    })();
    <span class="tok-keyword">try</span> { <span class="tok-keyword">return</span> <span class="tok-keyword">await</span> inflightRefresh; } <span class="tok-keyword">finally</span> { inflightRefresh = <span class="tok-keyword">null</span>; }
  }

  <span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">executeOnce</span>(path, opts) {
    <span class="tok-keyword">const</span> { method = <span class="tok-string">'GET'</span>, body, headers = {}, skipAuth = <span class="tok-keyword">false</span>, idempotencyKey = <span class="tok-string">''</span>, _retry = <span class="tok-keyword">false</span> } = opts;
    <span class="tok-keyword">const</span> finalHeaders = { Accept: <span class="tok-string">'application/json'</span>, <span class="tok-string">'X-Client-Platform'</span>: platform, ...headers };
    <span class="tok-keyword">if</span> (idempotencyKey) finalHeaders[<span class="tok-string">'Idempotency-Key'</span>] = idempotencyKey;
    <span class="tok-keyword">if</span> (body !== <span class="tok-keyword">undefined</span>) finalHeaders[<span class="tok-string">'Content-Type'</span>] = <span class="tok-string">'application/json'</span>;
    <span class="tok-keyword">if</span> (!skipAuth) {
      <span class="tok-keyword">const</span> token = <span class="tok-keyword">await</span> tokenStore.getAccessToken();
      <span class="tok-keyword">if</span> (token) finalHeaders.Authorization = <span class="tok-string">&#96;Bearer &#36;{token}&#96;</span>;
    }
    <span class="tok-keyword">const</span> init = { method, headers: finalHeaders, body: body !== <span class="tok-keyword">undefined</span> ? JSON.stringify(body) : <span class="tok-keyword">undefined</span> };
    <span class="tok-keyword">if</span> (platform === <span class="tok-string">'web'</span>) init.credentials = <span class="tok-string">'include'</span>;
    <span class="tok-keyword">const</span> res = <span class="tok-keyword">await</span> fetchWithTimeout(<span class="tok-string">&#96;&#36;{cleanBase}&#36;{path}&#96;</span>, init);
    <span class="tok-keyword">const</span> json = <span class="tok-keyword">await</span> res.json().catch(() =&gt; <span class="tok-keyword">null</span>);
    <span class="tok-keyword">if</span> (res.status === <span class="tok-number">401</span> &amp;&amp; !skipAuth &amp;&amp; !_retry &amp;&amp; path !== refreshPath) {
      <span class="tok-keyword">await</span> refreshAccessTokenOnce();
      <span class="tok-keyword">return</span> executeOnce(path, { ...opts, _retry: <span class="tok-keyword">true</span> });
    }
    <span class="tok-keyword">if</span> (!res.ok) <span class="tok-keyword">throw</span> <span class="tok-keyword">new</span> ApiError({ status: res.status, code: json?.error?.code || <span class="tok-string">&#96;HTTP_&#36;{res.status}&#96;</span>, message: json?.error?.message || <span class="tok-string">'Request failed'</span>, details: json?.error?.details || [] });
    <span class="tok-keyword">return</span> json;
  }

  <span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">request</span>(path, opts = {}) {
    <span class="tok-keyword">const</span> method = String(opts.method || <span class="tok-string">'GET'</span>).toUpperCase();
    <span class="tok-keyword">const</span> maxAttempts = (method === <span class="tok-string">'GET'</span> || opts.idempotencyKey) ? <span class="tok-number">1</span> + maxGetRetries : <span class="tok-number">1</span>;
    <span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> attempt = <span class="tok-number">1</span>; attempt &lt;= maxAttempts; attempt++) {
      <span class="tok-keyword">try</span> { <span class="tok-keyword">return</span> <span class="tok-keyword">await</span> executeOnce(path, { ...opts, method }); }
      <span class="tok-keyword">catch</span> (err) {
        <span class="tok-keyword">const</span> transient = err <span class="tok-keyword">instanceof</span> ApiError &amp;&amp; (err.code === <span class="tok-string">'NETWORK_OFFLINE'</span> || err.status === <span class="tok-number">503</span>);
        <span class="tok-keyword">if</span> (!transient || attempt &gt;= maxAttempts) <span class="tok-keyword">throw</span> err;
        <span class="tok-comment">// Backoff + random jitter avoids synchronized retry spikes across mobile devices</span>
        <span class="tok-keyword">await</span> sleep(retryDelayMs * attempt + Math.floor(Math.random() * <span class="tok-number">100</span>));
      }
    }
  }
  <span class="tok-keyword">return</span> { request, get: (p, o) =&gt; request(p, { ...o, method: <span class="tok-string">'GET'</span> }), post: (p, b, o) =&gt; request(p, { ...o, method: <span class="tok-string">'POST'</span>, body: b }) };
}</code></pre>

<div class="out">=== 1. GET /doctors (idempotent) gap loi mang + 503 -&gt; tu retry thanh cong ===
GET /doctors -&gt; ok sau 3 lan goi | count=2

=== 2. POST /appointments KHONG co Idempotency-Key -&gt; KHONG tu retry mu quang ===
POST khong key -&gt; attempts=1 | code=NETWORK_OFFLINE | msg=Không thể kết nối máy chủ. Kiểm tra Wi-Fi/4G và bấm Thử lại.

=== 3. POST /appointments CO Idempotency-Key -&gt; retry an toan, KHONG tao 2 lich ===
POST co key -&gt; attempts=2 | id=apt-001 | totalAppointmentsInDB=1
POST tai su dung key voi payload khac -&gt; status=409 | code=IDEMPOTENCY_CONFLICT

=== 4. Request treo vuot timeoutMs -&gt; AbortController ngat gon ===
timeout test -&gt; status=0 | code=NETWORK_TIMEOUT | msg=Mạng phản hồi quá chậm. Vui lòng kiểm tra kết nối và thử lại.

=== Nhat ky retry ===
  [RETRY_BACKOFF] [mobile] GET /doctors lỗi tạm (NETWORK_OFFLINE) -&gt; thử lại lần 2/3
  [RETRY_BACKOFF] [mobile] GET /doctors lỗi tạm (SERVICE_UNAVAILABLE) -&gt; thử lại lần 3/3
  [RETRY_BACKOFF] [mobile] POST /appointments lỗi tạm (SERVICE_UNAVAILABLE) -&gt; thử lại lần 2/3

PASS: Client di dong chiu duoc mang chap chon ma khong tao lich trung lap.</div>

<p>Notice the new line in section 3 above: when the client mistakenly reuses <code>mob-req-20261210-001</code> after changing the doctor and slot time, the Express backend compares the SHA-256 payload hash and blocks it with <code>409 IDEMPOTENCY_CONFLICT</code>. Also remember: <code>timeoutMs = 10s</code> × 3 attempts could make a user wait nearly 30 seconds if timeouts were retried, so keep auto-retries strictly on fast transient errors (<code>NETWORK_OFFLINE</code> / <code>503</code>) and surface a Cancel / Retry button early in the UI.</p>

<h4>Running it over a real port on your own machine</h4>
<p>On your laptop (Node 22), start the same Express app via <code>server.mjs</code> bound to <code>0.0.0.0</code>, then test the mobile auth header with <code>curl</code> or bridge your Android phone over USB using <code>adb reverse</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Start the shared backend on your laptop (port 19965)</span>
node chay/wdp301-d5-3-client-react-native/server.mjs

<span class="tok-comment"># 2. Verify mobile auth mode returns refreshToken in JSON (no cookie required)</span>
curl -s -X POST http://localhost:19965/api/v1/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -H "X-Client-Platform: mobile" &#92;
  -d '{"email":"binh.tt@example.com","password":"Clinic@2026"}'

<span class="tok-comment"># 3. Optional: let an Android Emulator or USB-connected Android phone reach localhost:19965</span>
adb reverse tcp:19965 tcp:19965</code></pre>

<h3>5. Illustrative React Native (Expo) code: plugging <code>shared/</code> into real mobile screens</h3>
<p><em>Note: The React Native / Expo snippets below are illustrative (no React Native runtime exists in this Node sandbox, so no <code>.out</code> block is attached). Follow <a href="/courses/react-native/learn?lessonSlug=rn-0-1-cai-dat-expo">React Native Lesson 0.1</a> to run them inside your Expo project.</em></p>

<p>First, write the ~25-line mobile adapter that connects <code>expo-secure-store</code> and <code>EXPO_PUBLIC_API_BASE_URL</code> to our shared <code>createApiClient</code> and <code>createClinicApi</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// mobile/src/lib/clinicClient.ts — Thin mobile adapter over @clinicbook/shared</span>
<span class="tok-keyword">import</span> * <span class="tok-keyword">as</span> SecureStore <span class="tok-keyword">from</span> <span class="tok-string">'expo-secure-store'</span>;
<span class="tok-keyword">import</span> { Platform } <span class="tok-keyword">from</span> <span class="tok-string">'react-native'</span>;
<span class="tok-keyword">import</span> { createApiClient, createClinicApi, resolveApiBaseUrl } <span class="tok-keyword">from</span> <span class="tok-string">'@clinicbook/shared'</span>;

<span class="tok-keyword">const</span> ACCESS_KEY = <span class="tok-string">'cb_access_token'</span>;
<span class="tok-keyword">const</span> REFRESH_KEY = <span class="tok-string">'cb_refresh_token'</span>;

<span class="tok-keyword">export</span> <span class="tok-keyword">const</span> secureTokenStore = {
  getAccessToken: () =&gt; SecureStore.getItemAsync(ACCESS_KEY),
  setAccessToken: (t: string) =&gt; SecureStore.setItemAsync(ACCESS_KEY, t),
  getRefreshToken: () =&gt; SecureStore.getItemAsync(REFRESH_KEY),
  setRefreshToken: (t: string) =&gt; SecureStore.setItemAsync(REFRESH_KEY, t),
  <span class="tok-keyword">async</span> clear() {
    <span class="tok-keyword">await</span> SecureStore.deleteItemAsync(ACCESS_KEY);
    <span class="tok-keyword">await</span> SecureStore.deleteItemAsync(REFRESH_KEY);
  }
};

<span class="tok-comment">// Fallback target only works on emulators/simulators.</span>
<span class="tok-comment">// On a physical phone, you MUST set EXPO_PUBLIC_API_BASE_URL in mobile/.env!</span>
<span class="tok-keyword">const</span> target = Platform.OS === <span class="tok-string">'android'</span> ? <span class="tok-string">'android-emulator'</span> : <span class="tok-string">'ios-simulator'</span>;
<span class="tok-keyword">const</span> { baseUrl, warning } = resolveApiBaseUrl({
  target,
  port: <span class="tok-number">19965</span>,
  envUrl: process.env.EXPO_PUBLIC_API_BASE_URL
});
<span class="tok-keyword">if</span> (__DEV__ &amp;&amp; warning) console.warn(<span class="tok-string">'[API Config]'</span>, warning);

<span class="tok-keyword">let</span> onSessionExpired: () =&gt; <span class="tok-keyword">void</span> = () =&gt; {};
<span class="tok-keyword">export</span> <span class="tok-keyword">function</span> <span class="tok-function">registerLogoutHandler</span>(fn: () =&gt; <span class="tok-keyword">void</span>) { onSessionExpired = fn; }

<span class="tok-keyword">const</span> client = createApiClient({
  baseURL: baseUrl,
  platform: <span class="tok-string">'mobile'</span>,
  tokenStore: secureTokenStore,
  timeoutMs: <span class="tok-number">10000</span>,
  onUnauthorized: () =&gt; onSessionExpired()
});

<span class="tok-keyword">export</span> <span class="tok-keyword">const</span> clinicApi = createClinicApi(client, secureTokenStore);</code></pre>

<p><strong>Physical device warning:</strong> The <code>target</code> fallback above (<code>android-emulator</code> / <code>ios-simulator</code>) only works on simulators. When running on a physical phone, you <strong>must</strong> set <code>EXPO_PUBLIC_API_BASE_URL</code> in <code>mobile/.env</code> (otherwise Android falls back to <code>10.0.2.2</code> and iPhone falls back to <code>localhost</code>, both failing on real hardware). Remember also that <code>adb reverse</code> works <strong>only on Android</strong> — a physical iPhone must connect via LAN IP (on a non-isolated Wi-Fi network), a personal hotspot, or an HTTPS tunnel.</p>

<p>Now look at how thin the mobile booking screen becomes when validation, formatting, timeout, and <code>Idempotency-Key</code> live inside <code>@clinicbook/shared</code> (note: we import <code>SafeAreaView</code> from <code>react-native-safe-area-context</code> — bundled with Expo — because React Native's built-in <code>SafeAreaView</code> was deprecated starting in RN 0.81 / Expo SDK 54 and prints a runtime warning):</p>

<pre><code class="language-jsx"><span class="tok-comment">// mobile/src/screens/BookingScreen.tsx — Reuses validateBookingPayload, formatVnd &amp; clinicApi</span>
<span class="tok-keyword">import</span> { useRef, useState } <span class="tok-keyword">from</span> <span class="tok-string">'react'</span>;
<span class="tok-keyword">import</span> {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable,
  StyleSheet, Text, TextInput
} <span class="tok-keyword">from</span> <span class="tok-string">'react-native'</span>;
<span class="tok-keyword">import</span> { SafeAreaView } <span class="tok-keyword">from</span> <span class="tok-string">'react-native-safe-area-context'</span>;
<span class="tok-keyword">import</span> { formatVnd, validateBookingPayload } <span class="tok-keyword">from</span> <span class="tok-string">'@clinicbook/shared'</span>;
<span class="tok-keyword">import</span> { clinicApi } <span class="tok-keyword">from</span> <span class="tok-string">'../lib/clinicClient'</span>;

<span class="tok-keyword">type</span> BookingScreenProps = {
  doctor: { id: string; fullName: string; feeVnd: number };
  slotDate: string;
  slotTime: string;
  onBooked: (created: unknown) =&gt; <span class="tok-keyword">void</span>;
};

<span class="tok-keyword">export</span> <span class="tok-keyword">default</span> <span class="tok-keyword">function</span> <span class="tok-function">BookingScreen</span>({ doctor, slotDate, slotTime, onBooked }: BookingScreenProps) {
  <span class="tok-keyword">const</span> [phone, setPhone] = useState(<span class="tok-string">''</span>);
  <span class="tok-keyword">const</span> [note, setNote] = useState(<span class="tok-string">''</span>);
  <span class="tok-keyword">const</span> [submitting, setSubmitting] = useState(<span class="tok-keyword">false</span>);
  <span class="tok-keyword">const</span> [errorMsg, setErrorMsg] = useState(<span class="tok-string">''</span>);
  <span class="tok-comment">// Regenerate Idempotency-Key whenever payload changes or a new booking starts</span>
  <span class="tok-keyword">const</span> idemRef = useRef&lt;{ sig: string; key: string } | <span class="tok-keyword">null</span>&gt;(<span class="tok-keyword">null</span>);

  <span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">handleSubmit</span>() {
    <span class="tok-keyword">if</span> (submitting) <span class="tok-keyword">return</span>;
    <span class="tok-keyword">const</span> payload = {
      doctorId: doctor.id, slotDate, slotTime,
      patientPhone: phone.trim(), symptomNote: note.trim()
    };
    <span class="tok-keyword">const</span> errors = validateBookingPayload(payload);
    <span class="tok-keyword">if</span> (errors.length &gt; <span class="tok-number">0</span>) {
      setErrorMsg(errors[<span class="tok-number">0</span>].message);
      <span class="tok-keyword">return</span>;
    }

    <span class="tok-keyword">const</span> sig = JSON.stringify(payload);
    <span class="tok-keyword">if</span> (!idemRef.current || idemRef.current.sig !== sig) {
      idemRef.current = { sig, key: <span class="tok-string">&#96;mob-&#36;{doctor.id}-&#36;{Date.now()}&#96;</span> };
    }

    setSubmitting(<span class="tok-keyword">true</span>);
    setErrorMsg(<span class="tok-string">''</span>);
    <span class="tok-keyword">try</span> {
      <span class="tok-keyword">const</span> created = <span class="tok-keyword">await</span> clinicApi.bookAppointment(payload, {
        idempotencyKey: idemRef.current.key
      });
      idemRef.current = <span class="tok-keyword">null</span>; <span class="tok-comment">// reset key for the next booking attempt</span>
      onBooked(created);
    } <span class="tok-keyword">catch</span> (err: unknown) {
      <span class="tok-keyword">const</span> msg = err <span class="tok-keyword">instanceof</span> Error ? err.message : <span class="tok-string">'Đặt lịch thất bại, vui lòng thử lại.'</span>;
      setErrorMsg(msg);
    } <span class="tok-keyword">finally</span> {
      setSubmitting(<span class="tok-keyword">false</span>);
    }
  }

  <span class="tok-keyword">return</span> (
    &lt;SafeAreaView <span class="tok-attr">style</span>={styles.root}&gt;
      &lt;KeyboardAvoidingView behavior={Platform.OS === <span class="tok-string">'ios'</span> ? <span class="tok-string">'padding'</span> : <span class="tok-keyword">undefined</span>}&gt;
        &lt;Text <span class="tok-attr">style</span>={styles.title}&gt;{doctor.fullName}&lt;/Text&gt;
        &lt;Text <span class="tok-attr">style</span>={styles.sub}&gt;Phí khám: {formatVnd(doctor.feeVnd)}&lt;/Text&gt;
        &lt;TextInput placeholder=<span class="tok-string">"Số điện thoại (10 số)"</span> keyboardType=<span class="tok-string">"phone-pad"</span>
          value={phone} onChangeText={setPhone} <span class="tok-attr">style</span>={styles.input} /&gt;
        &lt;TextInput placeholder=<span class="tok-string">"Triệu chứng (tối thiểu 5 ký tự)"</span> multiline
          value={note} onChangeText={setNote} <span class="tok-attr">style</span>={styles.input} /&gt;
        {errorMsg ? &lt;Text <span class="tok-attr">style</span>={styles.err}&gt;{errorMsg}&lt;/Text&gt; : <span class="tok-keyword">null</span>}
        &lt;Pressable onPress={handleSubmit} disabled={submitting} <span class="tok-attr">style</span>={styles.btn}&gt;
          {submitting ? &lt;ActivityIndicator color=<span class="tok-string">"#fff"</span> /&gt; : &lt;Text <span class="tok-attr">style</span>={styles.btnText}&gt;Xác nhận đặt lịch&lt;/Text&gt;}
        &lt;/Pressable&gt;
      &lt;/KeyboardAvoidingView&gt;
    &lt;/SafeAreaView&gt;
  );
}

<span class="tok-keyword">const</span> styles = StyleSheet.create({
  root: { flex: <span class="tok-number">1</span>, padding: <span class="tok-number">16</span>, backgroundColor: <span class="tok-string">'#fff'</span> },
  title: { fontSize: <span class="tok-number">18</span>, fontWeight: <span class="tok-string">'700'</span> },
  sub: { marginBottom: <span class="tok-number">12</span>, color: <span class="tok-string">'#475569'</span> },
  input: { borderWidth: <span class="tok-number">1</span>, borderColor: <span class="tok-string">'#cbd5e1'</span>, borderRadius: <span class="tok-number">8</span>, padding: <span class="tok-number">12</span>, marginBottom: <span class="tok-number">10</span> },
  err: { color: <span class="tok-string">'#b91c1c'</span>, marginBottom: <span class="tok-number">10</span> },
  btn: { backgroundColor: <span class="tok-string">'#0f766e'</span>, padding: <span class="tok-number">14</span>, borderRadius: <span class="tok-number">8</span>, alignItems: <span class="tok-string">'center'</span> },
  btnText: { color: <span class="tok-string">'#fff'</span>, fontWeight: <span class="tok-string">'600'</span> }
});</code></pre>

<p>Want to go deeper into mobile navigation guards, TanStack Query on phones, keyboard-safe forms, push notifications, or cloud builds? Continue with <a href="/academy/courses/multiplatform-mobile-app-development">MMA301</a> and these exact lessons in <a href="/courses/react-native">React Native</a>: <a href="/courses/react-native/learn?lessonSlug=rn-3-4-auth-flow-nav">3.4 Auth Flow Navigation</a>, <a href="/courses/react-native/learn?lessonSlug=rn-4-2-tanstack-query-rn">4.2 TanStack Query on RN</a>, <a href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">4.4 Forms &amp; Keyboard</a>, <a href="/courses/react-native/learn?lessonSlug=rn-6-1-dang-ky-token">6.1 Push Notifications</a>, and <a href="/courses/react-native/learn?lessonSlug=rn-10-1-eas-build">10.1 EAS Build</a>.</p>

<h3>6. Splitting Web, Backend, and Mobile work in a 4–6 person team (plus solo mode)</h3>
<p>Think of two construction crews building a bridge from opposite riverbanks. If they do not lock the exact joint measurements first, the two halves miss each other by two meters in the middle. In a team with both Web and Mobile, your <strong>API contract + <code>packages/shared/</code></strong> is that joint measurement.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Phase 1</span><span class="lz-t">Contract &amp; <code>shared/</code> first</span><span class="lz-d">Backend, Web, and Mobile agree on endpoint payloads, error codes, and validators in <code>packages/shared/</code> before opening UI branches.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 2</span><span class="lz-t">Parallel scoped issues</span><span class="lz-d">Tag GitLab issues with <code>scope::backend</code>, <code>scope::shared</code>, <code>scope::web</code>, and <code>scope::mobile</code> so nobody edits the same files blindly.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 3</span><span class="lz-t">Cross-client smoke test</span><span class="lz-d">Any MR touching <code>server/</code> or <code>packages/shared/</code> must pass <code>node</code> tests and get a quick check from both Web and Mobile owners.</span></div>
  <div class="lz-step"><span class="lz-k">Phase 4</span><span class="lz-t">Joint demo rehearsal</span><span class="lz-d">Before On-going 3 and Final Presentation, run one end-to-end scenario live across both Web and Mobile against the same database.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Team Role (5 students)</th>
      <th>Primary ownership</th>
      <th>GitLab label</th>
      <th>How LOC quality is earned</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Dev A (Backend Lead)</strong></td>
      <td><code>server/</code> — dual auth mode (cookie + mobile header), <code>Idempotency-Key</code>, <code>BR-01</code></td>
      <td><code>scope::backend</code></td>
      <td>API endpoints, middleware, security guards, integration tests</td>
    </tr>
    <tr>
      <td><strong>Dev B (Shared &amp; Contract Owner)</strong></td>
      <td><code>packages/shared/</code> + reviews every contract change MR</td>
      <td><code>scope::shared</code></td>
      <td>Reusable SDK, validators, network resilience, Node test suite</td>
    </tr>
    <tr>
      <td><strong>Dev C + Dev D (Web FE)</strong></td>
      <td><code>web/</code> — 11 React screens (Patient + Receptionist + Admin)</td>
      <td><code>scope::web</code></td>
      <td>Full responsive screens, state management, role-protected routes</td>
    </tr>
    <tr>
      <td><strong>Dev E (Mobile FE)</strong></td>
      <td><code>mobile/</code> — 4 Patient Expo screens + <code>SecureStore</code> + offline handling</td>
      <td><code>scope::mobile</code></td>
      <td>Complete mobile user journey wired to real API (not static mock screens)</td>
    </tr>
  </tbody>
</table>

<p><strong>Remember the FLM LOC rule:</strong> Rated LOC (180 per On-going, 720 for Final Presentation) is evaluated by lecturers on complexity and quality of working screens/features — never raw line counts. As a practical recommendation of this lesson, four real mobile screens connected to your live API with validation, secure auth, and conflict handling carry far more engineering value than ten copy-pasted static screens; however, this is our recommendation only — exact LOC conversion rules and grading weights are decided by your class lecturer, so confirm them before locking scope.</p>

<div class="callout ok">
  <p><strong>Studying solo?</strong> Do not try to build Web and Mobile simultaneously from Day 1. Complete Backend + core Web screens first (Iterations 1–2), then wear the "Contract Owner + Mobile Dev" hat in Iteration 3: extract your validators and API client into <code>shared/</code>, verify them with Node scripts, and build just 3–4 Expo screens pointing at the exact same backend. You will gain real multi-client experience without burning out.</p>
</div>

<p>For the Git branching, Merge Request review rules, and deployment steps that keep a monorepo clean, see <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2 (Git Flow)</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3 (MR &amp; CI)</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Lesson 7.2 (Deployment &amp; Release Document)</a>, and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork Lesson 5.2 (Writing ADRs)</a>.</p>

<h3>7. Deliverable pack &amp; Checklist "what your lecturer grades"</h3>
<p>Copy the compact Architecture Decision Record (ADR) template below directly into your OneDrive/GitLab SDS appendix (a fuller ClinicBook G03 version also lives at <code>chay/wdp301-d5-3-client-react-native/mau-ke-hoach-client-mobile-clinicbook-g03.md</code>). Before your 45-minute review, verify every box in the checklist (note: official grading rubrics follow your class lecturer's template):</p>

<pre><code class="language-text"># ADR-05: Mobile Client Scope (Template — copy to docs/adr/adr-05-mobile.md)
- Status: Agreed by team (Iteration 2-3)
- Context: 1-semester WDP301 project (4-6 students); duplicating all desktop screens hurts quality.
- Decision:
  1. Keep ONE Express API (/api/v1/*) + extract packages/shared/ (formatters, validators, api-client).
  2. Build 4 Patient screens in Expo: SCR-01 Login, SCR-02 Doctor List, SCR-04 Book (BR-01..04), SCR-05 My Bookings (BR-05).
  3. Keep Receptionist (SCR-06) and Admin (SCR-08, SCR-10) on React Web only.
- GitLab labels: scope::backend | scope::shared | scope::web | scope::mobile
- Demo backup plan (45-min review): pre-recorded 2-min mobile video + seeded DB + ready demo accounts.</code></pre>

<table>
  <thead>
    <tr>
      <th>Check item</th>
      <th>What passes review</th>
      <th>What loses marks</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Scope justification (ADR)</strong></td>
      <td>Clear actor matrix explaining why Patient gets 4 mobile screens while Admin stays on Web</td>
      <td>Duplicating all admin tables onto phone with half-broken layouts</td>
    </tr>
    <tr>
      <td><strong>Single API contract</strong></td>
      <td>Web and Mobile both call <code>/api/v1/*</code>; shared logic in <code>packages/shared/</code> passes Node tests</td>
      <td>Separate <code>/api/mobile/*</code> copy-pasted controllers or divergent validation rules</td>
    </tr>
    <tr>
      <td><strong>Networking config</strong></td>
      <td><code>EXPO_PUBLIC_API_BASE_URL</code> in <code>.env.example</code> (set on physical phones); no hardcoded <code>127.0.0.1</code> bind; works on emulator/device</td>
      <td>Hardcoded <code>localhost</code> or a teammate's personal <code>192.168.x.x</code> committed to Git</td>
    </tr>
    <tr>
      <td><strong>Mobile token security</strong></td>
      <td><code>expo-secure-store</code> + token rotation; zero backend secrets in <code>EXPO_PUBLIC_*</code></td>
      <td>Tokens stored in plain <code>AsyncStorage</code> or secrets embedded in mobile code</td>
    </tr>
    <tr>
      <td><strong>Cross-client "gem" proof</strong></td>
      <td>Live demo: Mobile books slot (<code>201</code>) → Web attempting same slot receives <code>409 SLOT_CONFLICT</code></td>
      <td>Web and Mobile pointing to different mock JSON files instead of one database</td>
    </tr>
    <tr>
      <td><strong>Flaky network resilience</strong></td>
      <td>Airplane mode / slow network shows friendly error + Retry button; no duplicate booking on retry</td>
      <td>Infinite spinner, unhandled promise rejection red screen, or double-created bookings</td>
    </tr>
  </tbody>
</table>

<h3>🎯 What the lecturer asks</h3>

<p><strong>Question 1 (CQ4.3, CQ7.2 — Package layout &amp; required code modules):</strong> <em>"Why did your team create a <code>packages/shared/</code> folder instead of just copying <code>apiClient.js</code> and <code>validators.js</code> into <code>mobile/</code>?"</em></p>
<ul>
  <li><strong>Strong answer:</strong> "Copying files creates silent drift: when we changed the appointment lead-time rule (<code>BR-02</code>) or added a new error code, one client would inevitably forget to update. By extracting pure JavaScript formatters, validators, and a dependency-injected <code>createApiClient</code> into <code>packages/shared/</code>, both React and React Native import one source of truth, and we verify it in under a second with Node tests before merging."</li>
  <li><strong>Weak answer:</strong> "Because monorepos look more professional and we wanted fewer files."</li>
  <li><strong>Why:</strong> Lecturers evaluate <strong>CLO2</strong> (applying MVC/layered thinking to modular code design) — they want concrete engineering reasons (UI-independent <code>shared/</code> module, Dependency Injection, testability without simulators), not buzzwords.</li>
</ul>

<p><strong>Question 2 (CQ7.3 — Integration &amp; mobile networking):</strong> <em>"Your Express server runs on port 19965 on your laptop. Why did your Android Emulator throw <code>Network request failed</code> when calling <code>http://localhost:19965</code>, and how did you fix it for both the emulator and a physical phone?"</em></p>
<ul>
  <li><strong>Strong answer:</strong> "Inside an Android Emulator, <code>localhost</code> resolves to the virtual Android device itself, not the host laptop. For the emulator, we point <code>EXPO_PUBLIC_API_BASE_URL</code> to <code>http://10.0.2.2:19965/api/v1</code> (the host loopback alias) or forward the port via <code>adb reverse</code>. For a physical phone on the same Wi-Fi, we make sure Express is not bound to <code>127.0.0.1</code> (default <code>app.listen(PORT)</code> or <code>0.0.0.0</code>), open the Private-network firewall rule, and set <code>EXPO_PUBLIC_API_BASE_URL</code> to the laptop's LAN IP — or use USB <code>adb reverse</code> (Android only) / a personal hotspot / an HTTPS tunnel when campus Wi-Fi enables AP isolation."</li>
  <li><strong>Weak answer:</strong> "Android blocks localhost for security, so we just guessed random IPs until it worked."</li>
  <li><strong>Why:</strong> Understanding host-vs-emulator loopback proves you genuinely ran and debugged the mobile client yourself.</li>
</ul>

<p><strong>Question 3 (CQ7.3 — Multi-client auth integration):</strong> <em>"On Web you stored the refresh token in an <code>HttpOnly</code> cookie, so why did you return it in JSON for Mobile? Isn't that insecure?"</em></p>
<ul>
  <li><strong>Strong answer:</strong> "React Native is not a web browser, so it lacks a consistent cross-platform cookie jar across iOS and Android restarts (note: even without a browser DOM, mobile apps can still face code-injection risks via WebView or untrusted libraries, so we never treat mobile as immune). Our backend reads <code>X-Client-Platform: mobile</code> solely to choose the token delivery format, transmits tokens over HTTPS in staging/prod, enforces refresh token rotation with reuse detection, and stores tokens immediately in <code>expo-secure-store</code> (backed by iOS Keychain and Android Keystore) — never in plain <code>AsyncStorage</code>."</li>
  <li><strong>Weak answer:</strong> "We saved the token in <code>AsyncStorage</code> because cookies were too annoying to configure."</li>
  <li><strong>Why:</strong> Saving refresh tokens in unencrypted <code>AsyncStorage</code> is a classic security red flag during final defense Q&amp;A.</li>
</ul>

<p><strong>Question 4 (CQ6.2 — Business rules under unstable networks):</strong> <em>"What happens if a patient taps 'Book Appointment' in a weak-signal area, the request times out on the phone, and they tap again?"</em></p>
<ul>
  <li><strong>Strong answer:</strong> "First, our <code>shared/api-client.mjs</code> never auto-retries a plain <code>POST</code> without an <code>Idempotency-Key</code>, and our button locks while submitting. Second, each booking attempt attaches a stable <code>Idempotency-Key</code> (which regenerates if the user edits the payload) and the server caches the key with a payload hash so a safe retry returns the original <code>201</code> booking while a mismatched reuse returns <code>409 IDEMPOTENCY_CONFLICT</code>. Third, our backend still enforces the MongoDB unique slot index (<code>BR-01</code>), so even two distinct requests cannot double-book the same doctor slot."</li>
  <li><strong>Weak answer:</strong> "We disable the button with <code>useState</code>, so it can never happen."</li>
  <li><strong>Why:</strong> Disabling a button prevents double-clicks in UI, but it does not solve dropped responses, retries, or concurrent users — real defense-in-depth combines UI lock, idempotency, and database constraints.</li>
</ul>

<p><strong>Question 5 (CQ7.1, CQ18 — Demo readiness, final-iteration polish &amp; fallback plan):</strong> <em>"Which completed mobile screens will your team demo during the 45-minute presentation, what did you polish in the final iteration, and what is your backup plan if the physical phone or Android Emulator crashes or loses Wi-Fi mid-demo?"</em></p>
<ul>
  <li><strong>Strong answer:</strong> "We have 4 completed Patient screens wired to the live API (<code>SCR-01</code> Login, <code>SCR-02</code> Doctor List, <code>SCR-04</code> Book Slot, <code>SCR-05</code> My Bookings &amp; Cancel). In the final iteration we polished offline/retry states, synchronized <code>BR-02/04/05</code> validation in <code>shared/</code>, and prepared clean seed data. If the phone or emulator drops mid-presentation, we do not waste the panel's 45-minute slot reinstalling tools: we immediately demo the React Web flow first using pre-seeded demo accounts, and play our pre-recorded 2-minute backup video showing the live mobile booking and cross-client <code>409 SLOT_CONFLICT</code> check."</li>
  <li><strong>Weak answer:</strong> "It worked on my laptop this morning — campus Wi-Fi must be bad, can we have 15 minutes to restart the emulator?"</li>
  <li><strong>Why:</strong> CQ7.1, CQ18, and <strong>CLO4/CLO5</strong> test professional presentation discipline: a prepared team always enters the 45-minute review with seeded accounts, a known working screen list, and a zero-panic fallback plan.</li>
</ul>

<p><strong>Quick scenario check (2 questions):</strong></p>
<ol>
  <li><em>Scenario A:</em> A teammate adds <code>EXPO_PUBLIC_MONGO_URI=mongodb+srv://…</code> to <code>mobile/.env</code> so the app can "read doctors faster." What is the primary risk?<br>
  <strong>Answer:</strong> Every <code>EXPO_PUBLIC_*</code> variable is embedded directly into the shipped JS bundle inside the <code>.apk</code>/<code>.ipa</code>. Anyone extracting the app package gains full database credentials. Mobile apps must NEVER connect directly to MongoDB — always go through the Express API.</li>
  <li><em>Scenario B:</em> A React Native screen calls <code>GET /api/v1/doctors</code> and gets HTTP <code>401</code> on two parallel calls right after the app wakes up from background. With single-flight refresh properly implemented, how many <code>POST /api/v1/auth/refresh</code> calls hit the server?<br>
  <strong>Answer:</strong> Exactly <strong>1</strong>. The second call waits on the shared <code>inflightRefresh</code> promise and replays using the newly rotated access token.</li>
</ol>

<h3>How teams do this in industry</h3>
<p>In many product engineering teams that ship both a web portal and a companion mobile app, Web and Mobile commonly live in a workspace monorepo (npm/pnpm workspaces or Turborepo) sharing TypeScript types, validation schemas (such as Zod), and an API client (often generated from an OpenAPI specification). Teams avoid duplicating backend routes until scale truly demands a dedicated <strong>BFF (Backend-for-Frontend)</strong> — a thin aggregation layer that tailors payloads for mobile bandwidth without duplicating core business rules. For QA testing on physical phones, teams rarely point testers to a developer's laptop IP: CI builds preview apps (e.g., via Expo EAS Build) pointed at a real HTTPS <code>staging</code> API URL.</p>

<div class="note-ct">
  <p><strong>Real-world connection on cuongthai.com:</strong> On <code>cuongthai.com</code>, the backend (Node.js + Express + TypeScript with PostgreSQL via Prisma) is separated from the Next.js (React) frontend, with tasks tracked in its custom-built <strong>CT Work</strong> tool. Hypothetically, if a companion mobile client were added to this kind of separated setup later, it could call that same Express backend rather than building a second server from scratch.</p>
</div>

<h3>What interviewers will ask</h3>
<ol>
  <li><strong>"Tell me about a time your team integrated multiple clients (Web + Mobile) with one backend." (STAR)</strong><br>
  <em>How to answer:</em> <strong>Situation:</strong> Our 5-person WDP301 team built ClinicBook with an 11-screen React web portal and a 4-screen React Native patient companion app. <strong>Task:</strong> Prevent validation drift and duplicated API code across platforms. <strong>Action:</strong> We extracted formatters, booking validators, and a dependency-injected <code>createApiClient</code> into <code>packages/shared/</code>, added <code>X-Client-Platform</code> auth handling (<code>HttpOnly</code> cookie for web, <code>SecureStore</code> + rotation for mobile), and tested both clients against Express with Node. <strong>Result:</strong> Zero contract mismatches during integration and a live cross-platform <code>409 SLOT_CONFLICT</code> demo.</li>
  <li><strong>"Why shouldn't you store authentication tokens in AsyncStorage on React Native?"</strong><br>
  <em>How to answer:</em> State concisely that <code>AsyncStorage</code> is unencrypted local storage intended for non-sensitive preferences, whereas <code>expo-secure-store</code> (or native Keychain/Keystore wrappers) encrypts tokens using OS-level secure storage. Pair that with short-lived access tokens and refresh token rotation.</li>
  <li><strong>"How do you prevent duplicate orders or bookings when mobile users have flaky 4G connections?"</strong><br>
  <em>How to answer:</em> Explain the three layers together: <code>AbortController</code> timeouts so requests do not hang, selective retries (auto-retry <code>GET</code>, never blindly retry plain <code>POST</code>), and <code>Idempotency-Key</code> headers backed by server-side deduplication and database unique constraints.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run the shared client locally:</strong> If you have the course workspace cloned, run <code>01-shared-logic-web-va-mobile.mjs</code>, <code>02-cung-api-web-va-mobile.mjs</code>, and <code>03-mang-chap-chon-va-idempotency.mjs</code> inside <code>chay/wdp301-d5-3-client-react-native/</code>. <em>No cloned workspace?</em> Copy the complete <code>api-client.mjs</code> from Demo 3 and <code>resolveApiBaseUrl</code> from Demo 1 into a local <code>packages/shared/</code> folder in your own repo and import them in a small Node test script.</li>
    <li><strong>Add a pure business-rule helper:</strong> Add <code>canCancelNow(appointment, nowMs)</code> to your <code>shared/validators.mjs</code> checking both status (<code>PENDING</code> or <code>CONFIRMED</code>) and <code>BR-05</code> (at least 120 minutes before the slot), then verify it with two <code>assert.equal</code> checks (one passing, one failing) in Node.</li>
    <li><strong>Verify dual auth mode on your Express API:</strong> Run <code>node chay/wdp301-d5-3-client-react-native/server.mjs</code> (or your own project's Express server), call <code>POST /api/v1/auth/login</code> twice with <code>curl</code> — once with <code>X-Client-Platform: web</code> and once with <code>X-Client-Platform: mobile</code> — and verify that web sets an <code>HttpOnly</code> cookie while mobile returns <code>refreshToken</code> in JSON.</li>
    <li><strong>Draft your project's Mobile ADR:</strong> Copy the compact <code>ADR-05</code> template from Section 7 (or <code>mau-ke-hoach-client-mobile-clinicbook-g03.md</code> if using the workspace) into your project's OneDrive/GitLab docs. <em>Team mode (4–6 students):</em> fill the Web-vs-Mobile actor matrix, assign <code>scope::shared</code> / <code>scope::mobile</code> labels, and write your 45-minute demo fallback plan. <em>Solo mode:</em> pick 3–4 core screens for one mobile role and list 3 functions to move into <code>shared/</code>.</li>
  </ol>
  <p><strong>Done when:</strong> Your Node verification script passes all assertions (including your two <code>canCancelNow</code> cases), your two <code>curl</code> calls demonstrate cookie-vs-JSON refresh delivery on the same endpoint, and your ADR markdown file (with backup demo plan) is saved in your project docs.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Monorepo / Workspaces</span><span class="v">A single Git repository hosting multiple packages (<code>server</code>, <code>web</code>, <code>mobile</code>, <code>packages/shared</code>) that import each other cleanly.</span></div>
  <div class="kv"><span class="k">Dependency Injection (DI)</span><span class="v">Passing platform-specific tools (such as <code>tokenStore</code> or <code>fetchImpl</code>) into shared functions instead of hardcoding globals inside them.</span></div>
  <div class="kv"><span class="k">Host Loopback Alias (10.0.2.2)</span><span class="v">The special IP inside Android Emulator that routes requests to <code>127.0.0.1</code> on the host computer running your Express server.</span></div>
  <div class="kv"><span class="k">SecureStore (Keychain / Keystore)</span><span class="v">Encrypted OS-backed storage on iOS and Android used to persist sensitive tokens safely on mobile devices.</span></div>
  <div class="kv"><span class="k">Single-Flight Refresh</span><span class="v">Sharing one in-flight refresh promise so concurrent <code>401</code> responses trigger only one <code>POST /auth/refresh</code> call.</span></div>
  <div class="kv"><span class="k">Idempotency-Key</span><span class="v">A client-generated unique request key (stored with a payload hash on the server) allowing safe retries without duplicate records.</span></div>
  <div class="kv"><span class="k">AbortController</span><span class="v">Standard Web/Node/React Native API used to cancel a slow or hanging <code>fetch()</code> request after a defined timeout.</span></div>
  <div class="kv"><span class="k">Contract-First Workflow</span><span class="v">Team discipline of locking REST request/response shapes and shared validators before Web, Backend, and Mobile work in parallel.</span></div>
  <div class="kv"><span class="k">ATS &amp; Cleartext Traffic</span><span class="v">iOS App Transport Security (ATS) and Android's cleartext-traffic policy block unencrypted plain <code>http://</code> calls in production builds by default, enforcing HTTPS.</span></div>
  <div class="kv"><span class="k">AP Isolation</span><span class="v">A Wi-Fi router security setting (common on campus networks) that prevents wireless devices on the same Wi-Fi from reaching each other's LAN IPs.</span></div>
  <div class="kv"><span class="k">BFF (Backend-for-Frontend)</span><span class="v">A thin server layer tailored to one specific client (such as Mobile) to aggregate or trim API payloads without duplicating core business rules.</span></div>
  <div class="kv"><span class="k">XSS &amp; IDOR</span><span class="v">XSS (Cross-Site Scripting) injects malicious scripts into web views/pages; IDOR (Insecure Direct Object Reference) lets a user access or modify another user's record by swapping IDs.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Add React Native to a WDP301 project only for roles that truly live on mobile, scoped tightly to <strong>3–5 core screens</strong> instead of cloning every desktop admin table.</li>
  <li>Keep <strong>one Express backend</strong> (<code>/api/v1/*</code>) and extract pure JavaScript formatters, validators, and a dependency-injected API client into <code>packages/shared/</code> so Node tests verify both clients at once.</li>
  <li>Never hardcode <code>localhost</code> for mobile: use <code>10.0.2.2</code> on Android Emulator, set <code>EXPO_PUBLIC_API_BASE_URL</code> on physical phones (avoid explicit <code>127.0.0.1</code> binds and check OS firewall; <code>adb reverse</code> is Android-only, iPhones need LAN IP, hotspot, or tunnel), and require HTTPS in staging/production.</li>
  <li>Store mobile tokens exclusively in <code>expo-secure-store</code> (never <code>AsyncStorage</code>), keep secrets out of <code>EXPO_PUBLIC_*</code>, treat <code>X-Client-Platform</code> strictly as a delivery switch backed by token rotation + reuse detection, and remember CORS does not protect mobile APIs.</li>
  <li>Protect mobile users on flaky networks with <code>AbortController</code> timeouts, selective retries with backoff + jitter (only <code>GET</code> or <code>Idempotency-Key</code> requests; regenerate key when payload changes), and early Cancel/Retry UI states.</li>
  <li>Coordinate Web and Mobile teams contract-first using <code>scope::shared</code> / <code>scope::web</code> / <code>scope::mobile</code> GitLab labels, prove integration live with a cross-client conflict demo, and bring a backup demo plan to the 45-minute review.</li>
</ul>

<a class="link-card" href="/academy/courses/multiplatform-mobile-app-development">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">MMA301 — Multiplatform Mobile App Development (Academy)</span><span class="lc-sub">Review the FPTU mobile course covering React Native UI, navigation, storage, and native device APIs.</span></span>
</a>
<a class="link-card" href="/courses/react-native">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">React Native Course (In-depth track)</span><span class="lc-sub">Deep dive into Expo Router, TanStack Query on mobile, SecureStore, offline UX, push notifications, and EAS Build.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/network" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Networking</span><span class="lc-sub">Official guide to fetch, HTTPS/ATS rules on iOS, cleartext traffic on Android, and handling network calls in React Native.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/security" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Security</span><span class="lc-sub">Official guidance on why AsyncStorage is unsafe for tokens, using Keychain/Keystore, and keeping secrets out of client bundles.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/react-native-course" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — React Native (FLM Official Reference)</span><span class="lc-sub">The online React Native course explicitly listed in FPT University's WDP301 syllabus (sylID 12037).</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Reference checklist for securing one REST API accessed by multiple client types (JWT, HTTPS, validation, access control).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 5 · Bài 5.3 · Pha Construction (Iteration 2–3) &amp; Closing</span>
<h2>Một Express API, hai client: thêm app React Native mà không nhân bản mã nguồn</h2>
<p class="lead">Backend Express và web React của nhóm bạn đã chạy thông suốt từ đầu đến cuối. Giờ cả nhóm đứng trước một câu hỏi thật từ đề cương môn WDP301: có nên làm thêm app di động React Native không, và làm sao cắm nó vào <strong>đúng một</strong> backend API hiện có mà không chép-dán mã nguồn hay mất trắng cả đêm vì lỗi <code>localhost</code>, lưu token (tín vật xác thực) sai chỗ và mạng điện thoại chập chờn? Học xong bài này, bạn sẽ biết cách chọn phạm vi di động hợp lý, tách gói dùng chung <code>shared/</code> kiểm chứng chạy thật bằng Node, và chia việc Web–Backend–Mobile trơn tru trong nhóm 4–6 người.</p>

<div class="callout ok">
  <p><strong>Đối chiếu FLM (Giáo trình Đại học FPT sylID 12037):</strong> Mô tả chính thức môn WDP301 liệt kê React, <strong>React Native</strong>, Node.js, Express và MongoDB, kèm ba học liệu di động (<em>React Native for Mobile Development</em> — Akshat Paul &amp; Abhishek Nalwaya; <em>Mastering React Native</em> — Sufyan bin Uzayr; và khoá Coursera <code>react-native-course</code>). Bài này ứng với các buổi thực hành pha <strong>CONSTRUCTION (Iteration 2–3, Buổi 19–42)</strong> và hoàn thiện pha <strong>CLOSING (Final Iteration, Buổi 43–52)</strong>, phục vụ <strong>CLO2</strong> (áp dụng mẫu MVC/phân lớp và kiến thức OOP khi thiết kế module mã và CSDL — ở đây là tổ chức module, tách gói <code>shared/</code> độc lập giao diện), <strong>CLO3</strong> (thành thạo lập trình web MERN và ghép thêm client di động vào cùng API) và <strong>CLO4</strong> (thái độ làm việc chuyên nghiệp qua kỷ luật hợp đồng API và phối hợp nhóm). Bài trả lời trực tiếp các câu hỏi kiến tạo <strong>CQ4.3</strong> (tổ chức thư mục/gói mã), <strong>CQ6.2</strong> (nhất quán luật nghiệp vụ), <strong>CQ7.1</strong> (màn hình sẵn sàng demo), <strong>CQ7.2</strong> (các module mã cần có), <strong>CQ7.3</strong> (lỗi tích hợp đa client) và <strong>CQ18</strong> (tối ưu iteration cuối &amp; phương án dự phòng buổi review).</p>
  <p><strong>Liên kết chéo:</strong> Phần nền giao diện React Native, cài Expo, điều hướng và quyền thiết bị đã có ở môn <a href="/academy/courses/multiplatform-mobile-app-development">MMA301 (Phát triển ứng dụng di động đa nền tảng)</a> và khoá chuyên sâu <a href="/courses/react-native">React Native</a>. Bài này tập trung trọn vào <strong>cách đưa app di động vào đồ án nhóm MERN</strong>.</p>
</div>

<h3>1. Khi nào đồ án WDP301 nên có app React Native — và khi nào KHÔNG nên ôm đồm</h3>
<p>Hãy liên tưởng tới một nhà hàng đông khách. Quản lý ngồi ở <strong>máy tính quầy thu ngân</strong> màn hình lớn để sửa thực đơn 50 món, đối soát hoá đơn nhập kho và xuất bảng báo cáo thuế. Trong khi đó, thực khách và nhân viên phục vụ cầm <strong>điện thoại màn hình 6 inch</strong> để đặt bàn, xem số thứ tự hoặc gọi món ngay tại bàn. Cả hai phía đều gửi đơn vào <strong>cùng một căn bếp duy nhất</strong> (Express API + MongoDB), chứ không ai ép thực khách ngồi kéo bảng kế toán 14 cột trên điện thoại cả.</p>
<p>Đó chính là bộ lọc thực tế nhất cho đồ án WDP301. Rất nhiều nhóm sinh viên FPTU ở tuần 4 hào hứng tuyên bố: <em>"Nhóm em làm đủ 11 màn Web VÀ bê nguyên 11 màn đó sang React Native!"</em> Đến tuần chấm On-going Assessment 3 (45 phút/nhóm), kết quả quen thuộc là cả Web lẫn Mobile đều dở dang, đăng nhập trên Android lỗi tung toé và buổi thuyết trình vỡ trận.</p>
<p>Thay vì nhân bản mù quáng, hãy quyết định theo <strong>vai trò người dùng (actor — tác nhân) và bối cảnh sử dụng</strong>. Trên đề tài mẫu xuyên suốt <strong>ClinicBook (Nhóm G03)</strong>, Bệnh nhân thường đặt hoặc huỷ lịch khi đang đi đường, mở điện thoại kiểm tra giờ khám ở phòng chờ — đó là luồng sinh ra cho di động. Ngược lại, Lễ tân check-in hàng chục bệnh nhân liên tục bằng bàn phím và Admin quản trị ca trực bác sĩ trên bảng lịch tuần thuộc về Web React.</p>

<p><strong>Bảng nhắc nhanh các mã luật nghiệp vụ &amp; màn hình ClinicBook G03 dùng xuyên suốt bài</strong> (đã định nghĩa ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-5-viet-srs">Bài 1.5</a> và kiểm thử ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>; <code>UC-03</code> = Use Case Đặt lịch khám, <code>UC-05</code> = Xem &amp; huỷ lịch hẹn của tôi, <code>SCR-01/02/04/05</code> = Đăng nhập / Danh sách bác sĩ / Đặt lịch / Lịch hẹn của tôi):</p>

<table>
  <thead>
    <tr>
      <th>Mã luật</th>
      <th>Luật nghiệp vụ ClinicBook G03</th>
      <th>Nơi chặn &amp; mã HTTP</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>BR-01</code></td>
      <td>Khung giờ không trùng cho cùng một bác sĩ</td>
      <td>Partial unique index MongoDB → <code>409 SLOT_CONFLICT</code></td>
    </tr>
    <tr>
      <td><code>BR-02</code></td>
      <td>Đặt trước giờ khám ít nhất 30 phút (lead time ≥ 30 phút)</td>
      <td>Kiểm ở <code>shared/</code> &amp; server → <code>422 SLOT_TOO_SOON</code></td>
    </tr>
    <tr>
      <td><code>BR-03</code></td>
      <td>Mỗi bệnh nhân giữ tối đa 3 lịch đang mở (<code>PENDING</code>/<code>CONFIRMED</code>) cùng lúc</td>
      <td>Chặn ở server trước khi tạo → <code>409 MAX_ACTIVE_BOOKINGS</code></td>
    </tr>
    <tr>
      <td><code>BR-04</code></td>
      <td>Payload đặt lịch hợp lệ (<code>patientPhone</code> 10 số bắt đầu bằng <code>0</code>, <code>symptomNote</code> 5–500 ký tự)</td>
      <td>Kiểm ở <code>shared/</code> &amp; server → <code>422 VALIDATION_ERROR</code></td>
    </tr>
    <tr>
      <td><code>BR-05</code></td>
      <td>Chỉ chủ lịch được huỷ (chống IDOR) và phải huỷ trước giờ khám ít nhất 120 phút</td>
      <td>Kiểm sở hữu (<code>403</code>) + mốc giờ ở <code>shared/</code> &amp; server (<code>409</code>)</td>
    </tr>
  </tbody>
</table>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d5-3-client-react-native-a1.webp" alt="Minh hoạ client web trên máy tính và client di động trên điện thoại cùng dùng chung một mô-đun logic lõi ở giữa rồi nối vào một máy chủ API và cơ sở dữ liệu được bảo vệ duy nhất"></p>

<table>
  <thead>
    <tr>
      <th>Vai trò (ClinicBook G03)</th>
      <th>Bối cảnh dùng thật</th>
      <th>Web (React)</th>
      <th>Mobile (React Native)</th>
      <th>Chốt phạm vi cho 1 học kỳ</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Bệnh nhân (Patient)</strong></td>
      <td>Đặt lịch trên xe buýt, xem giờ hẹn tại sảnh phòng khám, huỷ gấp khi bận</td>
      <td>Có (đủ luồng)</td>
      <td><strong>Có (4 màn lõi)</strong></td>
      <td>Phạm vi di động lý tưởng: Đăng nhập, Danh sách bác sĩ, Đặt lịch ("viên ngọc" <code>BR-01..04</code>), Lịch của tôi &amp; huỷ (<code>BR-05</code>)</td>
    </tr>
    <tr>
      <td><strong>Bác sĩ (Doctor)</strong></td>
      <td>Xem nhanh danh sách bệnh nhân hôm nay giữa các ca khám</td>
      <td>Có</td>
      <td>Tuỳ chọn (chỉ đọc)</td>
      <td>Chỉ làm thêm nếu Iteration 3 dư thời gian; không thì giữ trên Web</td>
    </tr>
    <tr>
      <td><strong>Lễ tân (Receptionist)</strong></td>
      <td>Máy tính tại quầy, tìm tên bằng bàn phím, check-in liên tục</td>
      <td><strong>Có</strong></td>
      <td>Không</td>
      <td>Thao tác ưu tiên máy tính; đưa lên điện thoại vừa chậm vừa thừa</td>
    </tr>
    <tr>
      <td><strong>Quản trị (Admin)</strong></td>
      <td>Bảng phân ca tuần, thêm/sửa bác sĩ, thống kê nhiều cột</td>
      <td><strong>Có</strong></td>
      <td>Không</td>
      <td>Bảng rộng và form dài rất khó dùng trên màn hình dọc 6 inch</td>
    </tr>
  </tbody>
</table>

<div class="callout warn">
  <p><strong>Quy tắc vàng cho nhóm 4–6 người ở WDP301:</strong> Trước hết phải làm Backend API + Web React chạy thật chắc và tự kiểm xanh (xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>). Chỉ thêm app React Native khi (1) giảng viên đồng ý hoặc yêu cầu có bản di động, (2) có ít nhất một vai trò thực sự hưởng lợi khi cầm điện thoại, và (3) khoanh gọn phạm vi di động trong <strong>1–2 luồng nghiệp vụ lõi (3–5 màn hình)</strong> dùng chung đúng một hợp đồng API.</p>
</div>

<h3>2. Tái dùng hợp đồng API và tách gói <code>shared/</code>: viết một lần, chạy cả Web lẫn Mobile (CQ4.3, CQ7.2)</h3>
<p>Tuyệt đối đừng dựng thêm một bộ route riêng kiểu <code>/api/mobile/v1/appointments</code> rồi chép-dán code controller từ web sang. Hãy liên tưởng hệ thống điện trong chung cư: cả toà nhà chỉ đi <strong>một hệ dây trục và một cầu dao tổng</strong> (Express API + luật nghiệp vụ), còn phòng khách cắm tivi (Web React), phòng ngủ cắm sạc điện thoại (React Native).</p>
<p>Điểm lợi lớn nhất của bộ công nghệ MERN + React Native là cả hai client đều chạy JavaScript. Nhờ vậy, nhóm bạn gom toàn bộ <strong>logic thuần (platform-agnostic — không phụ thuộc nền tảng)</strong> vào một gói dùng chung <code>packages/shared/</code> ngay trong kho mã hợp nhất (<strong>monorepo</strong> — một repo chứa nhiều gói/ứng dụng). Cả <code>web/</code> lẫn <code>mobile/</code> đều <code>import</code> từ <code>@clinicbook/shared</code>: sửa một biểu thức chính quy số điện thoại hay hàm định dạng tiền VND là sửa đúng <strong>một chỗ</strong>, và kiểm thử tức thì bằng Node.</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng giao diện riêng (UI)</span><span class="lz-v"><strong>Tách riêng từng nền tảng:</strong> <code>web/</code> dùng HTML, Bootstrap/React-Bootstrap, React Router và biến môi trường <code>VITE_*</code>. <code>mobile/</code> dùng <code>&lt;View&gt;</code>, <code>&lt;Text&gt;</code>, <code>&lt;Pressable&gt;</code>, Expo Router và biến môi trường <code>EXPO_PUBLIC_*</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng bộ chuyển đổi (Adapter)</span><span class="lz-v"><strong>Lớp bọc mỏng (~20 dòng mỗi bên):</strong> <code>web/</code> truyền kho token trong RAM + chế độ cookie <code>HttpOnly</code> của trình duyệt; <code>mobile/</code> truyền bộ bọc <code>expo-secure-store</code> + header <code>X-Client-Platform: mobile</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Gói packages/shared/</span><span class="lz-v"><strong>100% JavaScript thuần (chạy chung cho Web, Mobile &amp; test Node):</strong> bảng trạng thái/mã lỗi, định dạng tiền VND &amp; giờ GMT+7, bộ validate <code>BR-02/BR-04/BR-05</code>, hàm <code>resolveApiBaseUrl</code>, nhà máy <code>createApiClient</code> (có refresh 1 lần + timeout + retry an toàn) và <code>createClinicApi</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">server/ (Express + MongoDB)</span><span class="lz-v"><strong>Nguồn sự thật duy nhất:</strong> đúng một hợp đồng REST <code>/api/v1/*</code> (xem <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-3-thiet-ke-rest-api">Bài 2.3</a>), giữ trọn xác thực, phân quyền/chống IDOR, <code>Idempotency-Key</code> và unique index MongoDB (<code>BR-01</code>).</span></div>
</div>

<p>Dưới đây là cấu trúc thư mục monorepo gọn gàng dùng tính năng <code>workspaces</code> có sẵn của npm (chạy mặc định trên Node 22) giúp cả Web lẫn Mobile gọi <code>@clinicbook/shared</code> sạch đẹp thay vì đường dẫn tương đối chằng chịt <code>../../../shared</code>:</p>

<pre><code class="language-text">clinicbook-monorepo/
├── package.json              &lt;-- { "workspaces": ["packages/*", "server", "web", "mobile"] }
├── packages/
│   └── shared/
│       ├── package.json      &lt;-- { "name": "@clinicbook/shared", "type": "module", "main": "./index.mjs" }
│       ├── formatters.mjs    &lt;-- formatVnd, formatVnSlotLabel, bảng nhãn trạng thái &amp; mã lỗi
│       ├── validators.mjs    &lt;-- validateBookingPayload (BR-04), BR-02, BR-05
│       ├── network-config.mjs&lt;-- resolveApiBaseUrl + cảnh báo localhost/HTTPS
│       ├── api-client.mjs    &lt;-- createApiClient (tiêm tokenStore từ ngoài)
│       ├── clinic-api.mjs    &lt;-- createClinicApi (login, getMe, listDoctors, bookAppointment)
│       └── index.mjs
├── server/                   &lt;-- Express 5 + Mongoose (một API duy nhất cho mọi client)
├── web/                      &lt;-- React + Vite + Bootstrap (11 màn hình)
└── mobile/                   &lt;-- Expo + React Native (4 màn hình Bệnh nhân)</code></pre>

<p>Vì sao hàm định dạng tiền <code>formatVnd</code> trong <code>shared/formatters.mjs</code> tự nhóm 3 chữ số thay vì gọi thẳng <code>Intl.NumberFormat('vi-VN')</code>? Vì trên một số máy Android cũ hoặc bản build Hermes rút gọn, bộ dữ liệu ngôn ngữ ICU (International Components for Unicode) có thể thiếu hoặc định dạng khoảng trắng khác trình duyệt. Viết hàm thuần JS nhỏ gọn giúp Web, iOS, Android và test Node cho ra cùng một chuỗi duy nhất (<code>250.000 đ</code>).</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhúng biến toàn cục của trình duyệt hoặc di động vào bên trong <code>shared/</code>.</strong> Chỉ cần một thành viên viết <code>localStorage.getItem('token')</code>, <code>window.location.href = '/login'</code>, hay <code>import * as SecureStore from 'expo-secure-store'</code> trong <code>packages/shared/</code>, nền tảng còn lại sẽ gãy ngay lúc build hoặc chạy, và test Node cũng chết theo. Hãy giữ <code>shared/</code> thuần JavaScript 100%: truyền khả năng riêng từng nền tảng (<code>tokenStore</code>, <code>onUnauthorized</code>, <code>baseURL</code>) qua tham số hàm — kỹ thuật này gọi là <strong>Dependency Injection (tiêm phụ thuộc)</strong>.</p></div>

<p>Nếu cần ôn lại kiến trúc lớp API client bên Web hoặc các thẻ giao diện gốc của React Native, bạn xem lại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3 (API client có interceptor)</a>, <a href="/courses/react-native/learn?lessonSlug=rn-0-8-bat-dau-tai-day">React Native Bài 0.8 (Vì sao Expo thay đổi cuộc chơi)</a> và <a href="/courses/react-native/learn?lessonSlug=rn-1-1-view-text">React Native Bài 1.1 (View, Text và vì sao không có div)</a>.</p>

<h3>3. Ba khác biệt kỹ thuật khiến sinh viên mất cả đêm trên di động: Mạng, Lưu Token và Mạng chập chờn (CQ7.3)</h3>
<p>Nhìn bề ngoài, gọi Express API từ điện thoại cũng chỉ là HTTP + JSON — nhưng có đúng ba thực tế di động làm gần như mọi nhóm sinh viên "đứng hình" ngay buổi chạy thử đầu tiên.</p>

<h4>3.1. Cái bẫy <code>localhost</code>: Android Emulator (<code>10.0.2.2</code>), iOS Simulator và Điện thoại thật</h4>
<p>Hãy tưởng tượng bạn ở phòng 402 của khách sạn, nhấc điện thoại bàn và bấm gọi... chính số phòng của mình với hy vọng nối máy xuống lễ tân tầng trệt. Chuông sẽ chỉ reo ngay trong phòng bạn! Y hệt như vậy, khi app React Native chạy trong <strong>Android Emulator (trình giả lập Android)</strong> gọi tới <code>http://localhost:4000/api/v1</code>, trình giả lập là một máy ảo Linux độc lập có card mạng riêng nên <code>localhost</code> trỏ vào <strong>chính máy ảo Android</strong> chứ KHÔNG phải laptop đang chạy Express. Kết quả là lỗi kinh điển: <code>TypeError: Network request failed</code>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">App React Native</span><span class="lz-d">Đọc biến <code>EXPO_PUBLIC_API_BASE_URL</code> (trên Android Emulator là <code>http://10.0.2.2:19965/api/v1</code>).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bộ định tuyến ảo Emulator</span><span class="lz-d">Dịch địa chỉ đặc biệt <code>10.0.2.2</code> (host loopback alias — bí danh vòng lặp máy chủ) sang cổng loopback của laptop.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Hệ điều hành &amp; Tường lửa</span><span class="lz-d">Với điện thoại thật dùng chung Wi-Fi, gói tin đi qua LAN IP (vd <code>192.168.1.25</code>). <code>app.listen(PORT)</code> mặc định đã nghe mọi interface (chỉ lỗi khi ai đó tự ghi <code>127.0.0.1</code>); nhớ kiểm tra tường lửa macOS/Windows cho mạng riêng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Express 5 API</span><span class="lz-d">Xử lý <code>/api/v1/*</code> y hệt như khi Web gọi và trả về đúng một khuôn JSON thống nhất.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Nơi client đang chạy</th>
      <th><code>baseURL</code> khi lập trình</th>
      <th>Lỗi hay gặp &amp; cách xử lý</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td>Trình duyệt Web (laptop)</td>
      <td><code>http://localhost:19965/api/v1</code></td>
      <td>Trình duyệt áp CORS; nhớ khai báo origin trong <code>cors()</code> ở Express.</td>
    </tr>
    <tr>
      <td>iOS Simulator (macOS)</td>
      <td><code>http://localhost:19965/api/v1</code></td>
      <td>Dùng chung ngăn xếp mạng với macOS nên gọi <code>localhost</code> chạy thẳng.</td>
    </tr>
    <tr>
      <td>Android Emulator</td>
      <td><code>http://10.0.2.2:19965/api/v1</code></td>
      <td><code>localhost</code> sẽ lỗi trừ khi bạn chạy thêm <code>adb reverse tcp:19965 tcp:19965</code>.</td>
    </tr>
    <tr>
      <td>Điện thoại thật (chung Wi-Fi / Expo Go)</td>
      <td><code>http://192.168.x.x:19965/api/v1</code></td>
      <td><code>app.listen(PORT)</code> mặc định đã nghe mọi interface (chỉ lỗi khi ai đó tự ghi <code>127.0.0.1</code>), đồng thời nhớ cho phép Node qua tường lửa macOS/Windows ở chế độ mạng riêng (Private network). <strong>Tình huống Wi-Fi trường FPT:</strong> mạng trường thường bật cách ly thiết bị (AP isolation) chặn điện thoại gọi sang IP laptop ⇒ máy Android có thể cắm USB chạy <code>adb reverse</code>; riêng <strong>iPhone thật không dùng được <code>adb reverse</code></strong> mà phải phát điểm phát sóng (hotspot) từ điện thoại hoặc dùng đường hầm HTTPS khi demo.</td>
    </tr>
    <tr>
      <td>Staging / Production</td>
      <td><code>https://api.yourdomain.com/api/v1</code></td>
      <td><strong>Bắt buộc HTTPS.</strong> Cả iOS (App Transport Security) lẫn Android (chặn cleartext traffic) mặc định chặn HTTP thường trên bản đóng gói thật.</td>
    </tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự ràng Express vào <code>127.0.0.1</code>, quên tường lửa máy tính, hoặc commit IP Wi-Fi nhà mình lên GitLab.</strong> Thực tế <code>app.listen(PORT)</code> mặc định đã nghe trên mọi card mạng nên đủ dùng — lỗi treo mạng trên điện thoại thật chỉ xảy ra khi ai đó tự ghi <code>app.listen(19965, '127.0.0.1')</code> (ghi <code>'0.0.0.0'</code> chỉ giúp ý định rõ ràng hơn) HOẶC khi tường lửa macOS / Windows Defender Firewall chặn cổng vào từ mạng LAN (hãy mở cổng cho mạng riêng trước buổi demo). Đồng thời tuyệt đối không gắn cứng <code>192.168.1.25</code> trong mã nguồn: đặt nó trong tệp <code>mobile/.env</code> (đã ghi vào <code>.gitignore</code>) qua biến <code>EXPO_PUBLIC_API_BASE_URL</code> và chỉ commit <code>mobile/.env.example</code> để đồng đội không bị đè IP mỗi lần <code>git pull</code>.</p></div>

<h4>3.2. Lưu Token an toàn trên di động: <code>SecureStore</code> thay cho <code>AsyncStorage</code> (và vì sao Mobile không có CORS)</h4>
<p>Ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-3-state-goi-api">Bài 4.3</a>, Web React giữ <code>accessToken</code> ngắn hạn trong RAM và giao <code>refreshToken</code> dài hạn cho trình duyệt cất trong cookie <code>HttpOnly</code> để mã độc XSS (chèn kịch bản chéo trang) không đọc trộm được. Nhưng React Native <strong>không phải trình duyệt web</strong> — nó không có bộ quản lý cookie đồng nhất qua các lần tắt/mở app trên iOS và Android, và cũng <strong>không có CORS</strong>.</p>
<p>Vậy làm sao MỘT backend Express phục vụ sạch cả hai? Đây là thiết kế chuẩn trên ClinicBook G03:</p>
<ul>
  <li>Mỗi client gửi kèm header tường minh <code>X-Client-Platform: web</code> hoặc <code>X-Client-Platform: mobile</code>.</li>
  <li>Khi <code>web</code> đăng nhập hoặc làm mới phiên, Express gắn cookie <code>HttpOnly</code> và <strong>không</strong> trả <code>refreshToken</code> trong JSON body.</li>
  <li>Khi <code>mobile</code> đăng nhập hoặc làm mới phiên, Express trả <code>{ accessToken, refreshToken }</code> trong JSON (đi qua HTTPS ở staging/prod) và <strong>xoay vòng (token rotation)</strong> mỗi lần refresh (huỷ ngay refresh token cũ).</li>
  <li>App React Native lưu cả hai token duy nhất bằng <code>expo-secure-store</code> — dưới nắp là kho mã hoá cấp hệ điều hành <strong>iOS Keychain</strong> và <strong>Android Keystore</strong> — tuyệt đối không lưu trong <code>AsyncStorage</code> thường.</li>
</ul>

<p><strong>Lưu ý bảo mật quan trọng về <code>X-Client-Platform</code>:</strong> Vì header này do phía client tự gửi nên bất kỳ công cụ hay client độc hại nào cũng có thể tự khai <code>X-Client-Platform: mobile</code> để xin nhận <code>refreshToken</code> trong JSON — nó <strong>chỉ là công tắc chọn cách giao token</strong>, tuyệt đối không phải cơ chế xác thực hay phân quyền. Bảo mật thực sự vẫn dựa vào đăng nhập hợp lệ, truyền qua HTTPS ở môi trường thật, kho lưu mã hoá trên máy, và <strong>xoay vòng refresh token kèm phát hiện dùng lại (reuse detection)</strong> (nếu một refresh token cũ đã thu hồi bị dùng lại, server lập tức huỷ toàn bộ chuỗi phiên của tài khoản đó).</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Đăng nhập kèm X-Client-Platform: mobile</div><div class="lz-nsub">POST <code>/api/v1/auth/login</code> trả về <code>accessToken</code> ngắn hạn + <code>refreshToken</code> có xoay vòng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cất kín vào SecureStore</div><div class="lz-nsub"><code>secureTokenStore</code> mã hoá hai token vào Keychain/Keystore giúp người dùng tắt app mở lại vẫn giữ phiên đăng nhập.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tự động gắn Bearer token</div><div class="lz-nsub"><code>shared/api-client.mjs</code> đọc <code>await tokenStore.getAccessToken()</code> rồi gắn header <code>Authorization: Bearer …</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gặp 401 → Refresh đúng 1 lần (Single-Flight)</div><div class="lz-nsub">Nếu 2 màn hình gọi API cùng lúc gặp 401, khoá <code>inflightRefresh</code> đảm bảo chỉ bắn ĐÚNG 1 lệnh <code>POST /auth/refresh</code> bằng <code>refreshToken</code> từ <code>SecureStore</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Cập nhật cặp mới hoặc Đăng xuất</div><div class="lz-nsub">Thành công ⇒ ghi đè cặp token mới vào <code>SecureStore</code> và chạy lại request đang chờ; thất bại ⇒ xoá sạch <code>SecureStore</code> rồi đẩy về màn Đăng nhập.</div></div></div>
</div>

<div class="callout danger">
  <p><strong>Góc kẻ xấu (Hacker) — 3 lỗ hổng thật đồ án di động sinh viên hay mắc:</strong></p>
  <ol>
    <li><strong>Cất JWT / refresh token trong <code>AsyncStorage</code>:</strong> <code>AsyncStorage</code> chỉ là SQLite / tệp phẳng KHÔNG mã hoá trên bộ nhớ máy. Trên điện thoại Android đã root hoặc bản sao lưu chưa mã hoá, kẻ xấu trích xuất thẳng tệp là chiếm trọn phiên đăng nhập của bệnh nhân. <em>Cách phòng:</em> luôn dùng <code>expo-secure-store</code> (xem sâu ở <a href="/courses/react-native/learn?lessonSlug=rn-5-2-securestore">React Native Bài 5.2</a>); chỉ dùng <code>AsyncStorage</code> cho cài đặt không nhạy cảm (chế độ tối, bộ lọc gần nhất).</li>
    <li><strong>Nhét bí mật server vào biến <code>EXPO_PUBLIC_*</code>:</strong> Mọi biến mang tiền tố <code>EXPO_PUBLIC_*</code> đều được đóng gói thẳng thành chữ thường bên trong gói JS của tệp <code>.apk</code>/<code>.ipa</code>. Kẻ xấu giải nén tệp <code>.apk</code> trong vài giây là đọc sạch chuỗi kết nối MongoDB, <code>JWT_SECRET</code> hay khoá API trả phí. <em>Cách phòng:</em> app di động chỉ chứa cấu hình công khai (như <code>EXPO_PUBLIC_API_BASE_URL</code>); mọi bí mật giữ tuyệt đối trên server Express.</li>
    <li><strong>Tưởng CORS là tường lửa bảo vệ API:</strong> CORS chỉ do trình duyệt web tự thực thi. React Native, Postman và kịch bản tấn công bỏ qua CORS hoàn toàn. <em>Cách phòng:</em> mọi endpoint cần bảo vệ phải luôn kiểm JWT, kiểm vai trò, kiểm quyền sở hữu (chống IDOR) và giới hạn tần suất ngay trên server (ôn lại <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-2-bao-mat-api">Bài 3.2</a> và <a href="/courses/authentication/learn?lessonSlug=auth-4-5-cat-token-o-dau">Authentication Bài 4.5</a>).</li>
  </ol>
</div>

<h4>3.3. Mạng chập chờn (thang máy, chuyển Wi-Fi ↔ 4G): Timeout, Retry có chọn lọc và <code>Idempotency-Key</code></h4>
<p><strong>Nếu bệnh nhân vừa bước vào thang máy phòng khám vừa bấm nút "Xác nhận đặt lịch" thì sao?</strong> Yêu cầu đã kịp chạm tới Express, MongoDB đã lưu lịch khám, nhưng đúng nửa giây sau điện thoại mất sóng 4G nên không nhận được gói phản hồi <code>201</code>. Nếu client viết sơ sài, hai thảm hoạ sẽ xảy ra:</p>
<ul>
  <li><strong>Không có timeout (giới hạn thời gian chờ):</strong> vòng xoay quay mãi không dừng, người dùng sốt ruột bấm thêm ba lần nữa.</li>
  <li><strong>Tự động retry (thử lại) mù quáng cho <code>POST</code>:</strong> app tự gửi lại <code>POST /appointments</code> mà không có <code>Idempotency-Key</code> (khoá chống lặp thao tác). Với các API tạo đơn hàng hoặc thanh toán không có khoá trùng, người dùng bị tạo 2 đơn hoặc trừ tiền 2 lần!</li>
</ul>
<p>Nguyên tắc thực chiến rất gọn và nằm trọn trong <code>shared/api-client.mjs</code> của chúng ta:</p>
<ol>
  <li><strong>Luôn đặt timeout bằng <code>AbortController</code></strong> (vd 10 giây khi chạy thật) và đổi lỗi bị ngắt thành <code>ApiError(status: 0, code: 'NETWORK_TIMEOUT')</code>.</li>
  <li><strong>Chỉ tự retry lỗi mạng tạm thời (offline / HTTP 503) khi AN TOÀN:</strong> cho phép tự thử lại với <code>GET</code> (idempotent — gọi nhiều lần không đổi dữ liệu), HOẶC với <code>POST</code> có đính kèm <strong><code>Idempotency-Key</code></strong> để server nhận diện và chống tạo trùng.</li>
  <li><strong>Tuyệt đối KHÔNG tự retry lỗi nghiệp vụ <code>4xx</code></strong> (<code>400</code>, <code>403</code>, <code>404</code>, <code>409</code>, <code>422</code>; riêng <code>401</code> đi qua nhánh refresh đúng 1 lần) — thử lại lỗi thiếu số điện thoại <code>422</code> ba lần chỉ tổ tốn pin và làm rác log server.</li>
  <li><strong>Hiển thị rõ trạng thái Mất mạng + nút "Thử lại"</strong> (kết hợp <code>@react-native-community/netinfo</code>; xem sâu ở <a href="/courses/react-native/learn?lessonSlug=rn-5-4-offline-tinh-huong">React Native Bài 5.4</a> và <a href="/courses/react/learn?lessonSlug=rx-14-2-api-that">React Bài 14.2</a>).</li>
</ol>

<p><strong>Hai chi tiết dễ bỏ sót giữa mã demo và sản phẩm chạy thật:</strong></p>
<ul>
  <li><strong>Vòng đời <code>Idempotency-Key</code> &amp; hàm băm (hash) payload:</strong> Chỉ dùng lại cùng một key khi thử lại <em>đúng nguyên nội dung cũ</em>. Hãy luôn <strong>tạo key mới khi payload thay đổi</strong> (ví dụ người dùng đổi giờ khám hoặc đổi bác sĩ sau khi gặp lỗi <code>4xx</code>) hoặc khi bắt đầu một lượt đặt mới. Phía server lưu key kèm mã băm (SHA-256) của payload để nếu client lỡ gửi key cũ với nội dung khác thì trả về <code>409 IDEMPOTENCY_CONFLICT</code> thay vì trả nhầm kết quả lịch cũ.</li>
  <li><strong>Backoff, jitter và thời gian chờ trải nghiệm người dùng:</strong> Tăng dần khoảng nghỉ giữa các lần thử lại (<strong>backoff</strong> tuyến tính <code>retryDelayMs * attempt</code> hoặc theo hàm mũ) cộng thêm độ trễ ngẫu nhiên nhỏ (<strong>jitter</strong>) giúp hàng loạt máy điện thoại có mạng trở lại không đồng loạt dội request vào cùng một mili-giây. Đồng thời hãy tính trải nghiệm chờ: nếu tự retry cả lỗi treo mạng, <code>timeoutMs = 10 giây</code> × 3 lần có thể làm người dùng ngồi nhìn vòng xoay gần <strong>30 giây</strong>! Vì vậy mã của ta chỉ tự retry lỗi nhanh (<code>NETWORK_OFFLINE</code> / <code>503</code>), không tự retry <code>NETWORK_TIMEOUT</code>, và nên hiện nút <strong>Huỷ / Thử lại</strong> sớm hơn trên giao diện.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tự động retry mù quáng lệnh <code>POST</code> không idempotent hoặc quên xoá bộ hẹn giờ timeout.</strong> Tự gửi lại mọi <code>POST</code> bị rớt mạng dễ sinh bản ghi trùng mỗi khi gói phản hồi bị đứt giữa đường. Tinh vi không kém: khi dùng <code>setTimeout(() =&gt; controller.abort(), timeoutMs)</code> để ngắt yêu cầu treo, bạn BẮT BUỘC phải gọi <code>clearTimeout(timer)</code> trong khối <code>finally</code> — nếu quên, bộ hẹn giờ treo sẽ rò bộ nhớ trên app chạy lâu và làm kịch bản test Node không tự thoát.</p></div>

<h3>4. Demo chạy thật bằng Node.js: tách gói <code>shared/</code> dùng chung cho cả Web và Mobile (CQ6.2, CQ7.2)</h3>
<p>Vì môi trường soạn bài chạy Node trong hộp cát (không có máy ảo điện thoại hay ổ cắm mạng ngoài), chúng ta kiểm chứng toàn bộ gói <code>shared/</code> cùng backend Express 5 <strong>chạy thật trong tiến trình</strong> qua <code>cong-cu/goi-app.mjs</code> (vẫn chạy đúng middleware Express, ký JWT thật, cookie thật, header và mã trạng thái thật). Mọi dòng kết quả trong khung nền tối dưới đây đều chép nguyên văn từ lần chạy thật. Nếu bạn đã tải kho bài học về máy, toàn bộ tệp đi kèm (<code>shared/</code>, <code>app.mjs</code>, <code>server.mjs</code>, <code>01..03-*.mjs</code>) nằm trong thư mục <code>chay/wdp301-d5-3-client-react-native/</code>; nếu bạn chỉ đang đọc trực tiếp trên trình duyệt, phần lõi đầy đủ của <code>packages/shared/api-client.mjs</code> (gồm single-flight refresh, timeout và retry có chọn lọc) được in trọn vẹn ở Demo 3 ngay dưới đây để bạn chép chạy trực tiếp trên dự án của mình.</p>

<h4>Demo 1 — Gói <code>shared/</code> thuần JS: định dạng, validate và phân giải URL theo nền tảng</h4>
<p>Chạy <code>node chay/wdp301-d5-3-client-react-native/01-shared-logic-web-va-mobile.mjs</code> để kiểm chứng định dạng tiền VND không phụ thuộc ICU Android, các luật khung giờ Việt Nam (<code>BR-02</code>, <code>BR-04</code>, <code>BR-05</code>) và hàm cảnh báo sai <code>baseURL</code> hoạt động sạch sẽ không dính bất kỳ thư viện trình duyệt hay di động nào:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/wdp301-d5-3-client-react-native/shared/network-config.mjs</span>
<span class="tok-keyword">export</span> <span class="tok-keyword">function</span> <span class="tok-function">resolveApiBaseUrl</span>({
  target = <span class="tok-string">'web'</span>, port = <span class="tok-number">4000</span>, apiPrefix = <span class="tok-string">'/api/v1'</span>, lanIp = <span class="tok-string">''</span>, envUrl = <span class="tok-string">''</span>
} = {}) {
  <span class="tok-keyword">const</span> prefix = apiPrefix.startsWith(<span class="tok-string">'/'</span>) ? apiPrefix : <span class="tok-string">&#96;/&#36;{apiPrefix}&#96;</span>;
  <span class="tok-keyword">if</span> (envUrl) {
    <span class="tok-keyword">const</span> clean = String(envUrl).replace(/&#92;/+&#36;/, <span class="tok-string">''</span>);
    <span class="tok-keyword">return</span> { baseUrl: clean, warning: validateBaseUrlForTarget(clean, target) };
  }
  <span class="tok-keyword">switch</span> (target) {
    <span class="tok-keyword">case</span> <span class="tok-string">'web'</span>:
    <span class="tok-keyword">case</span> <span class="tok-string">'ios-simulator'</span>:
      <span class="tok-keyword">return</span> { baseUrl: <span class="tok-string">&#96;http://localhost:&#36;{port}&#36;{prefix}&#96;</span>, warning: <span class="tok-keyword">null</span> };
    <span class="tok-keyword">case</span> <span class="tok-string">'android-emulator'</span>:
      <span class="tok-keyword">return</span> { baseUrl: <span class="tok-string">&#96;http://10.0.2.2:&#36;{port}&#36;{prefix}&#96;</span>, warning: <span class="tok-keyword">null</span> };
    <span class="tok-keyword">case</span> <span class="tok-string">'physical-device'</span>:
      <span class="tok-keyword">return</span> lanIp
        ? { baseUrl: <span class="tok-string">&#96;http://&#36;{lanIp}:&#36;{port}&#36;{prefix}&#96;</span>, warning: <span class="tok-keyword">null</span> }
        : { baseUrl: <span class="tok-keyword">null</span>, warning: <span class="tok-string">'Thiếu lanIp máy chạy Express hoặc URL HTTPS tunnel.'</span> };
  }
}</code></pre>

<div class="out">=== 1. Dinh dang dung chung (khong phu thuoc Intl Android/iOS) ===
fee=250.000 đ | slot=09:30 · 10/12/2026 (GMT+7) | status=Đã xác nhận

=== 2. Validate &amp; luat nghiep vu BR-02 / BR-04 / BR-05 ===
invalidPayloadErrors=4 (doctorId, slotTime, patientPhone, symptomNote)
BR-02 (lead &gt;= 30m): 09:30 -&gt; true | 09:00 -&gt; false
BR-05 (cancel &gt;= 120m): 11:00 -&gt; true | 10:30 -&gt; false

=== 3. Phan giai API baseURL theo tung nen tang ===
web              -&gt; http://localhost:4000/api/v1
ios-simulator    -&gt; http://localhost:4000/api/v1
android-emulator -&gt; http://10.0.2.2:4000/api/v1
physical-device  -&gt; http://192.168.1.25:4000/api/v1
android+localhost warning -&gt; Android Emulator dùng localhost sẽ gọi vào chính máy ảo; hãy đổi sang http://10.0.2.2:&lt;port&gt;/api/v1 hoặc chạy adb reverse.
prod+http warning         -&gt; Môi trường production bắt buộc dùng HTTPS để bảo vệ Bearer token trên mạng công cộng.

PASS: 100% logic trong shared/ chay sach bang Node, san sang cho ca Web &amp; Mobile.</div>

<h4>Demo 2 — Client Web và Client Mobile cùng gọi vào MỘT backend Express 5</h4>
<p>Trong <code>chay/wdp301-d5-3-client-react-native/02-cung-api-web-va-mobile.mjs</code>, chúng ta tạo đồng thời hai client từ đúng một hàm <code>createApiClient</code> + <code>createClinicApi</code> trong <code>shared/</code>: một bên đóng vai Web React (giữ access token trong RAM + Cookie Jar cho <code>HttpOnly</code> cookie) và một bên đóng vai React Native (mô phỏng <code>SecureStore</code> + gửi <code>X-Client-Platform: mobile</code>). Cả hai gọi chung một <code>app.mjs</code> Express 5 (lưu ý: demo chạy trong bộ nhớ; bản đồ án thật BẮT BUỘC dùng <code>bcrypt.compare()</code>, <code>process.env.JWT_ACCESS_SECRET</code> và unique index của MongoDB):</p>

<pre><code class="language-javascript"><span class="tok-comment">// Trích từ chay/wdp301-d5-3-client-react-native/02-cung-api-web-va-mobile.mjs</span>
<span class="tok-keyword">const</span> webClient = createApiClient({
  baseURL: <span class="tok-string">'http://localhost:4000/api/v1'</span>,
  platform: <span class="tok-string">'web'</span>,
  tokenStore: webStore,
  fetchImpl: createInProcessFetch(app, { useCookieJar: <span class="tok-keyword">true</span> }),
  onLog
});

<span class="tok-keyword">const</span> mobileClient = createApiClient({
  baseURL: <span class="tok-string">'http://10.0.2.2:4000/api/v1'</span>,
  platform: <span class="tok-string">'mobile'</span>,
  tokenStore: mobileStore,
  fetchImpl: createInProcessFetch(app, { useCookieJar: <span class="tok-keyword">false</span> }),
  onLog
});

<span class="tok-comment">// Cho accessToken mobile hết hạn -&gt; bắn 2 request bảo vệ song song (refresh đúng 1 lần!)</span>
<span class="tok-keyword">await</span> mobileStore.setAccessToken(<span class="tok-string">'EXPIRED_DEMO_TOKEN'</span>);
<span class="tok-keyword">const</span> [meOnMobile, myListOnMobile] = <span class="tok-keyword">await</span> Promise.all([
  mobileApi.getMe(),
  mobileApi.listMyAppointments()
]);</code></pre>

<div class="out">=== 1. Dang nhap hai nen tang vao CUNG backend /api/v1/auth/login ===
web    login ok: user=pat-01 | refreshInBody=false | mode=HttpOnly-Cookie
mobile login ok: user=pat-02 | refreshInBody=true | secureStoreKeys=cb_access,cb_refresh

=== 2. Mobile accessToken het han -&gt; 2 request bao ve song song chi refresh DUNG 1 LAN ===
mobile profile=Trần Thị Bình | doctors=2 (BS. Lê Minh Quân - 250.000 đ)
refreshCallsIssued=1 (single-flight) | myAppointments=0
  [REFRESH_START] [mobile] POST /auth/refresh
  [REFRESH_WAIT] [mobile] Chờ phiên refresh đang chạy (single-flight)
  [REFRESH_OK] [mobile] Đã làm mới accessToken

=== 3. Mobile dat lich (201) -&gt; Web dat trung khung gio (409 SLOT_CONFLICT) ===
mobile booked: id=apt-001 | slot=09:30 · 10/12/2026 (GMT+7) | via=mobile
web duplicate attempt blocked: status=409 | code=SLOT_CONFLICT | msg=Khung giờ này đã có người đặt.

PASS: Web va Mobile dung chung 1 backend &amp; 1 goi shared/, totalAppointments=1.</div>

<p>Hãy đọc kỹ mục 3 trong kết quả trên — đây là cảnh demo "ăn điểm tuyệt đối" ở buổi bảo vệ cuối kỳ: bệnh nhân đặt khung giờ <code>09:30</code> trên điện thoại React Native thành công (<code>201 Created</code>), ngay lập tức một người khác bấm đặt đúng khung giờ ấy trên Web React thì bị chặn gọn bằng <code>409 SLOT_CONFLICT</code> với cùng mã lỗi và thông báo tiếng Việt. Hai nền tảng, một sự thật duy nhất.</p>

<h4>Demo 3 — Mã lõi đầy đủ <code>shared/api-client.mjs</code> + mô phỏng mạng di động chập chờn</h4>
<p>Dưới đây là phần lõi đầy đủ (~70 dòng, chép-dán chạy ngay) của <code>packages/shared/api-client.mjs</code> kết hợp timeout <code>AbortController</code>, single-flight refresh, công tắc <code>X-Client-Platform</code> và retry có chọn lọc kèm backoff + jitter. Trong <code>chay/wdp301-d5-3-client-react-native/03-mang-chap-chon-va-idempotency.mjs</code>, chúng ta cố ý bơm các sự cố di động thật (đứt mạng giữa chừng, lỗi tạm <code>503</code>, dùng lại key với payload khác, và kết nối bị treo) để kiểm chứng đủ mọi nhánh:</p>

<pre><code class="language-javascript"><span class="tok-comment">// Phần lõi đầy đủ của packages/shared/api-client.mjs (chạy chung cho Web, Mobile &amp; Node)</span>
<span class="tok-keyword">export</span> <span class="tok-keyword">class</span> <span class="tok-function">ApiError</span> <span class="tok-keyword">extends</span> Error {
  <span class="tok-function">constructor</span>({ status, code, message, details = [] }) {
    <span class="tok-keyword">super</span>(message);
    <span class="tok-keyword">this</span>.status = status; <span class="tok-keyword">this</span>.code = code; <span class="tok-keyword">this</span>.details = details;
  }
}
<span class="tok-keyword">const</span> sleep = (ms) =&gt; <span class="tok-keyword">new</span> Promise((r) =&gt; setTimeout(r, ms));

<span class="tok-keyword">export</span> <span class="tok-keyword">function</span> <span class="tok-function">createApiClient</span>({
  baseURL, platform = <span class="tok-string">'web'</span>, tokenStore, fetchImpl = globalThis.fetch,
  refreshPath = <span class="tok-string">'/auth/refresh'</span>, timeoutMs = <span class="tok-number">10000</span>, maxGetRetries = <span class="tok-number">2</span>,
  retryDelayMs = <span class="tok-number">200</span>, onUnauthorized = () =&gt; {}
}) {
  <span class="tok-keyword">const</span> cleanBase = String(baseURL || <span class="tok-string">''</span>).replace(/&#92;/+&#36;/, <span class="tok-string">''</span>);
  <span class="tok-keyword">let</span> inflightRefresh = <span class="tok-keyword">null</span>;

  <span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">fetchWithTimeout</span>(url, init) {
    <span class="tok-keyword">const</span> controller = <span class="tok-keyword">new</span> AbortController();
    <span class="tok-keyword">const</span> timer = setTimeout(() =&gt; controller.abort(), timeoutMs);
    <span class="tok-keyword">try</span> {
      <span class="tok-keyword">return</span> <span class="tok-keyword">await</span> fetchImpl(url, { ...init, signal: controller.signal });
    } <span class="tok-keyword">catch</span> (err) {
      <span class="tok-keyword">const</span> code = (err?.name === <span class="tok-string">'AbortError'</span> || controller.signal.aborted)
        ? <span class="tok-string">'NETWORK_TIMEOUT'</span> : <span class="tok-string">'NETWORK_OFFLINE'</span>;
      <span class="tok-keyword">throw</span> <span class="tok-keyword">new</span> ApiError({ status: <span class="tok-number">0</span>, code, message: code });
    } <span class="tok-keyword">finally</span> { clearTimeout(timer); }
  }

  <span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">refreshAccessTokenOnce</span>() {
    <span class="tok-keyword">if</span> (inflightRefresh) <span class="tok-keyword">return</span> inflightRefresh; <span class="tok-comment">// khoá single-flight</span>
    inflightRefresh = (<span class="tok-keyword">async</span> () =&gt; {
      <span class="tok-keyword">try</span> {
        <span class="tok-keyword">const</span> headers = { Accept: <span class="tok-string">'application/json'</span>, <span class="tok-string">'X-Client-Platform'</span>: platform };
        <span class="tok-keyword">const</span> init = { method: <span class="tok-string">'POST'</span>, headers };
        <span class="tok-keyword">if</span> (platform === <span class="tok-string">'mobile'</span>) {
          <span class="tok-keyword">const</span> refreshToken = <span class="tok-keyword">await</span> tokenStore.getRefreshToken?.();
          <span class="tok-keyword">if</span> (!refreshToken) <span class="tok-keyword">throw</span> <span class="tok-keyword">new</span> ApiError({ status: <span class="tok-number">401</span>, code: <span class="tok-string">'UNAUTHORIZED'</span>, message: <span class="tok-string">'Missing refreshToken'</span> });
          headers[<span class="tok-string">'Content-Type'</span>] = <span class="tok-string">'application/json'</span>;
          init.body = JSON.stringify({ refreshToken });
        } <span class="tok-keyword">else</span> { init.credentials = <span class="tok-string">'include'</span>; }
        <span class="tok-keyword">const</span> res = <span class="tok-keyword">await</span> fetchWithTimeout(<span class="tok-string">&#96;&#36;{cleanBase}&#36;{refreshPath}&#96;</span>, init);
        <span class="tok-keyword">const</span> json = <span class="tok-keyword">await</span> res.json().catch(() =&gt; <span class="tok-keyword">null</span>);
        <span class="tok-keyword">if</span> (!res.ok || !json?.data?.accessToken) <span class="tok-keyword">throw</span> <span class="tok-keyword">new</span> ApiError({ status: res.status, code: <span class="tok-string">'UNAUTHORIZED'</span>, message: <span class="tok-string">'Refresh failed'</span> });
        <span class="tok-keyword">await</span> tokenStore.setAccessToken(json.data.accessToken);
        <span class="tok-keyword">if</span> (platform === <span class="tok-string">'mobile'</span> &amp;&amp; json.data.refreshToken) <span class="tok-keyword">await</span> tokenStore.setRefreshToken?.(json.data.refreshToken);
        <span class="tok-keyword">return</span> json.data.accessToken;
      } <span class="tok-keyword">catch</span> (err) {
        <span class="tok-keyword">await</span> tokenStore.clear?.(); onUnauthorized(err.code || <span class="tok-string">'UNAUTHORIZED'</span>); <span class="tok-keyword">throw</span> err;
      }
    })();
    <span class="tok-keyword">try</span> { <span class="tok-keyword">return</span> <span class="tok-keyword">await</span> inflightRefresh; } <span class="tok-keyword">finally</span> { inflightRefresh = <span class="tok-keyword">null</span>; }
  }

  <span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">executeOnce</span>(path, opts) {
    <span class="tok-keyword">const</span> { method = <span class="tok-string">'GET'</span>, body, headers = {}, skipAuth = <span class="tok-keyword">false</span>, idempotencyKey = <span class="tok-string">''</span>, _retry = <span class="tok-keyword">false</span> } = opts;
    <span class="tok-keyword">const</span> finalHeaders = { Accept: <span class="tok-string">'application/json'</span>, <span class="tok-string">'X-Client-Platform'</span>: platform, ...headers };
    <span class="tok-keyword">if</span> (idempotencyKey) finalHeaders[<span class="tok-string">'Idempotency-Key'</span>] = idempotencyKey;
    <span class="tok-keyword">if</span> (body !== <span class="tok-keyword">undefined</span>) finalHeaders[<span class="tok-string">'Content-Type'</span>] = <span class="tok-string">'application/json'</span>;
    <span class="tok-keyword">if</span> (!skipAuth) {
      <span class="tok-keyword">const</span> token = <span class="tok-keyword">await</span> tokenStore.getAccessToken();
      <span class="tok-keyword">if</span> (token) finalHeaders.Authorization = <span class="tok-string">&#96;Bearer &#36;{token}&#96;</span>;
    }
    <span class="tok-keyword">const</span> init = { method, headers: finalHeaders, body: body !== <span class="tok-keyword">undefined</span> ? JSON.stringify(body) : <span class="tok-keyword">undefined</span> };
    <span class="tok-keyword">if</span> (platform === <span class="tok-string">'web'</span>) init.credentials = <span class="tok-string">'include'</span>;
    <span class="tok-keyword">const</span> res = <span class="tok-keyword">await</span> fetchWithTimeout(<span class="tok-string">&#96;&#36;{cleanBase}&#36;{path}&#96;</span>, init);
    <span class="tok-keyword">const</span> json = <span class="tok-keyword">await</span> res.json().catch(() =&gt; <span class="tok-keyword">null</span>);
    <span class="tok-keyword">if</span> (res.status === <span class="tok-number">401</span> &amp;&amp; !skipAuth &amp;&amp; !_retry &amp;&amp; path !== refreshPath) {
      <span class="tok-keyword">await</span> refreshAccessTokenOnce();
      <span class="tok-keyword">return</span> executeOnce(path, { ...opts, _retry: <span class="tok-keyword">true</span> });
    }
    <span class="tok-keyword">if</span> (!res.ok) <span class="tok-keyword">throw</span> <span class="tok-keyword">new</span> ApiError({ status: res.status, code: json?.error?.code || <span class="tok-string">&#96;HTTP_&#36;{res.status}&#96;</span>, message: json?.error?.message || <span class="tok-string">'Request failed'</span>, details: json?.error?.details || [] });
    <span class="tok-keyword">return</span> json;
  }

  <span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">request</span>(path, opts = {}) {
    <span class="tok-keyword">const</span> method = String(opts.method || <span class="tok-string">'GET'</span>).toUpperCase();
    <span class="tok-keyword">const</span> maxAttempts = (method === <span class="tok-string">'GET'</span> || opts.idempotencyKey) ? <span class="tok-number">1</span> + maxGetRetries : <span class="tok-number">1</span>;
    <span class="tok-keyword">for</span> (<span class="tok-keyword">let</span> attempt = <span class="tok-number">1</span>; attempt &lt;= maxAttempts; attempt++) {
      <span class="tok-keyword">try</span> { <span class="tok-keyword">return</span> <span class="tok-keyword">await</span> executeOnce(path, { ...opts, method }); }
      <span class="tok-keyword">catch</span> (err) {
        <span class="tok-keyword">const</span> transient = err <span class="tok-keyword">instanceof</span> ApiError &amp;&amp; (err.code === <span class="tok-string">'NETWORK_OFFLINE'</span> || err.status === <span class="tok-number">503</span>);
        <span class="tok-keyword">if</span> (!transient || attempt &gt;= maxAttempts) <span class="tok-keyword">throw</span> err;
        <span class="tok-comment">// Backoff + jitter ngẫu nhiên tránh nhiều máy đồng loạt thử lại cùng mili-giây</span>
        <span class="tok-keyword">await</span> sleep(retryDelayMs * attempt + Math.floor(Math.random() * <span class="tok-number">100</span>));
      }
    }
  }
  <span class="tok-keyword">return</span> { request, get: (p, o) =&gt; request(p, { ...o, method: <span class="tok-string">'GET'</span> }), post: (p, b, o) =&gt; request(p, { ...o, method: <span class="tok-string">'POST'</span>, body: b }) };
}</code></pre>

<div class="out">=== 1. GET /doctors (idempotent) gap loi mang + 503 -&gt; tu retry thanh cong ===
GET /doctors -&gt; ok sau 3 lan goi | count=2

=== 2. POST /appointments KHONG co Idempotency-Key -&gt; KHONG tu retry mu quang ===
POST khong key -&gt; attempts=1 | code=NETWORK_OFFLINE | msg=Không thể kết nối máy chủ. Kiểm tra Wi-Fi/4G và bấm Thử lại.

=== 3. POST /appointments CO Idempotency-Key -&gt; retry an toan, KHONG tao 2 lich ===
POST co key -&gt; attempts=2 | id=apt-001 | totalAppointmentsInDB=1
POST tai su dung key voi payload khac -&gt; status=409 | code=IDEMPOTENCY_CONFLICT

=== 4. Request treo vuot timeoutMs -&gt; AbortController ngat gon ===
timeout test -&gt; status=0 | code=NETWORK_TIMEOUT | msg=Mạng phản hồi quá chậm. Vui lòng kiểm tra kết nối và thử lại.

=== Nhat ky retry ===
  [RETRY_BACKOFF] [mobile] GET /doctors lỗi tạm (NETWORK_OFFLINE) -&gt; thử lại lần 2/3
  [RETRY_BACKOFF] [mobile] GET /doctors lỗi tạm (SERVICE_UNAVAILABLE) -&gt; thử lại lần 3/3
  [RETRY_BACKOFF] [mobile] POST /appointments lỗi tạm (SERVICE_UNAVAILABLE) -&gt; thử lại lần 2/3

PASS: Client di dong chiu duoc mang chap chon ma khong tao lich trung lap.</div>

<p>Hãy để ý dòng kiểm mới ở mục 3: khi client lỡ gửi lại key <code>mob-req-20261210-001</code> sau khi đổi sang bác sĩ và giờ khám khác, backend Express so mã băm SHA-256 của payload và chặn ngay bằng <code>409 IDEMPOTENCY_CONFLICT</code>. Đồng thời hãy nhớ về trải nghiệm người dùng: timeout 10 giây × 3 lần có thể làm người dùng chờ gần 30 giây nếu tự retry cả timeout, vì vậy chỉ tự retry lỗi nhanh (<code>NETWORK_OFFLINE</code> / <code>503</code>) và nên hiện nút Huỷ/Thử lại sớm hơn.</p>

<h4>Chạy thử trên cổng thật ở máy cá nhân của bạn</h4>
<p>Trên laptop của bạn (Node 22), hãy bật chính ứng dụng Express này bằng <code>server.mjs</code> lắng nghe trên <code>0.0.0.0</code>, rồi thử gọi chế độ mobile bằng <code>curl</code> hoặc mở cầu nối USB cho máy Android bằng <code>adb reverse</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Bật backend dùng chung trên máy cá nhân (cổng 19965)</span>
node chay/wdp301-d5-3-client-react-native/server.mjs

<span class="tok-comment"># 2. Kiểm tra chế độ đăng nhập mobile trả về refreshToken trong JSON (không cần cookie)</span>
curl -s -X POST http://localhost:19965/api/v1/auth/login &#92;
  -H "Content-Type: application/json" &#92;
  -H "X-Client-Platform: mobile" &#92;
  -d '{"email":"binh.tt@example.com","password":"Clinic@2026"}'

<span class="tok-comment"># 3. Tuỳ chọn: cho phép Android Emulator hoặc điện thoại Android cắm USB gọi localhost:19965</span>
adb reverse tcp:19965 tcp:19965</code></pre>

<h3>5. Mã React Native (Expo) minh hoạ: cắm gói <code>shared/</code> vào màn hình di động thật</h3>
<p><em>Lưu ý: Hai đoạn mã React Native / Expo dưới đây là mã minh hoạ đúng cú pháp và API hiện hành (máy soạn Node không có môi trường chạy React Native nên không gắn khung <code>.out</code>). Xem <a href="/courses/react-native/learn?lessonSlug=rn-0-1-cai-dat-expo">React Native Bài 0.1</a> để dựng dự án Expo trên máy bạn.</em></p>

<p>Đầu tiên là bộ chuyển đổi mỏng (~25 dòng) nối <code>expo-secure-store</code> và <code>EXPO_PUBLIC_API_BASE_URL</code> vào <code>createApiClient</code> và <code>createClinicApi</code> từ gói <code>@clinicbook/shared</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// mobile/src/lib/clinicClient.ts — Lớp bọc mỏng cho di động trên nền @clinicbook/shared</span>
<span class="tok-keyword">import</span> * <span class="tok-keyword">as</span> SecureStore <span class="tok-keyword">from</span> <span class="tok-string">'expo-secure-store'</span>;
<span class="tok-keyword">import</span> { Platform } <span class="tok-keyword">from</span> <span class="tok-string">'react-native'</span>;
<span class="tok-keyword">import</span> { createApiClient, createClinicApi, resolveApiBaseUrl } <span class="tok-keyword">from</span> <span class="tok-string">'@clinicbook/shared'</span>;

<span class="tok-keyword">const</span> ACCESS_KEY = <span class="tok-string">'cb_access_token'</span>;
<span class="tok-keyword">const</span> REFRESH_KEY = <span class="tok-string">'cb_refresh_token'</span>;

<span class="tok-keyword">export</span> <span class="tok-keyword">const</span> secureTokenStore = {
  getAccessToken: () =&gt; SecureStore.getItemAsync(ACCESS_KEY),
  setAccessToken: (t: string) =&gt; SecureStore.setItemAsync(ACCESS_KEY, t),
  getRefreshToken: () =&gt; SecureStore.getItemAsync(REFRESH_KEY),
  setRefreshToken: (t: string) =&gt; SecureStore.setItemAsync(REFRESH_KEY, t),
  <span class="tok-keyword">async</span> clear() {
    <span class="tok-keyword">await</span> SecureStore.deleteItemAsync(ACCESS_KEY);
    <span class="tok-keyword">await</span> SecureStore.deleteItemAsync(REFRESH_KEY);
  }
};

<span class="tok-comment">// Fallback target bên dưới chỉ đúng cho máy ảo (Emulator/Simulator).</span>
<span class="tok-comment">// Chạy trên điện thoại thật BẮT BUỘC đặt EXPO_PUBLIC_API_BASE_URL trong mobile/.env!</span>
<span class="tok-keyword">const</span> target = Platform.OS === <span class="tok-string">'android'</span> ? <span class="tok-string">'android-emulator'</span> : <span class="tok-string">'ios-simulator'</span>;
<span class="tok-keyword">const</span> { baseUrl, warning } = resolveApiBaseUrl({
  target,
  port: <span class="tok-number">19965</span>,
  envUrl: process.env.EXPO_PUBLIC_API_BASE_URL
});
<span class="tok-keyword">if</span> (__DEV__ &amp;&amp; warning) console.warn(<span class="tok-string">'[API Config]'</span>, warning);

<span class="tok-keyword">let</span> onSessionExpired: () =&gt; <span class="tok-keyword">void</span> = () =&gt; {};
<span class="tok-keyword">export</span> <span class="tok-keyword">function</span> <span class="tok-function">registerLogoutHandler</span>(fn: () =&gt; <span class="tok-keyword">void</span>) { onSessionExpired = fn; }

<span class="tok-keyword">const</span> client = createApiClient({
  baseURL: baseUrl,
  platform: <span class="tok-string">'mobile'</span>,
  tokenStore: secureTokenStore,
  timeoutMs: <span class="tok-number">10000</span>,
  onUnauthorized: () =&gt; onSessionExpired()
});

<span class="tok-keyword">export</span> <span class="tok-keyword">const</span> clinicApi = createClinicApi(client, secureTokenStore);</code></pre>

<p><strong>Lưu ý khi chạy trên điện thoại thật:</strong> Nhánh dự phòng <code>target</code> ở trên (<code>android-emulator</code> / <code>ios-simulator</code>) chỉ đúng trên trình giả lập. Khi chạy trên <strong>máy thật, bắt buộc phải đặt <code>EXPO_PUBLIC_API_BASE_URL</code> trong <code>mobile/.env</code></strong> (nếu thiếu, máy Android thật sẽ gọi nhầm <code>10.0.2.2</code> còn iPhone thật sẽ gọi nhầm <code>localhost</code> và báo lỗi kết nối). Cũng cần nhớ <code>adb reverse</code> <strong>chỉ dùng được cho Android</strong> — còn iPhone thật phải nối bằng LAN IP (trên Wi-Fi không bị AP isolation), điểm phát sóng (hotspot) hoặc đường hầm HTTPS.</p>

<p>Và đây là màn hình đặt lịch di động gọn gàng khi toàn bộ validate, định dạng tiền, timeout và <code>Idempotency-Key</code> đã nằm sẵn trong <code>@clinicbook/shared</code> (lưu ý: ta nhập <code>SafeAreaView</code> từ <code>react-native-safe-area-context</code> — gói đã có sẵn trong Expo — vì <code>SafeAreaView</code> có sẵn của <code>react-native</code> đã bị đánh dấu deprecated từ RN 0.81 / Expo SDK 54 và sẽ in cảnh báo khi chạy):</p>

<pre><code class="language-jsx"><span class="tok-comment">// mobile/src/screens/BookingScreen.tsx — Tái dùng validateBookingPayload, formatVnd &amp; clinicApi</span>
<span class="tok-keyword">import</span> { useRef, useState } <span class="tok-keyword">from</span> <span class="tok-string">'react'</span>;
<span class="tok-keyword">import</span> {
  ActivityIndicator, KeyboardAvoidingView, Platform, Pressable,
  StyleSheet, Text, TextInput
} <span class="tok-keyword">from</span> <span class="tok-string">'react-native'</span>;
<span class="tok-keyword">import</span> { SafeAreaView } <span class="tok-keyword">from</span> <span class="tok-string">'react-native-safe-area-context'</span>;
<span class="tok-keyword">import</span> { formatVnd, validateBookingPayload } <span class="tok-keyword">from</span> <span class="tok-string">'@clinicbook/shared'</span>;
<span class="tok-keyword">import</span> { clinicApi } <span class="tok-keyword">from</span> <span class="tok-string">'../lib/clinicClient'</span>;

<span class="tok-keyword">type</span> BookingScreenProps = {
  doctor: { id: string; fullName: string; feeVnd: number };
  slotDate: string;
  slotTime: string;
  onBooked: (created: unknown) =&gt; <span class="tok-keyword">void</span>;
};

<span class="tok-keyword">export</span> <span class="tok-keyword">default</span> <span class="tok-keyword">function</span> <span class="tok-function">BookingScreen</span>({ doctor, slotDate, slotTime, onBooked }: BookingScreenProps) {
  <span class="tok-keyword">const</span> [phone, setPhone] = useState(<span class="tok-string">''</span>);
  <span class="tok-keyword">const</span> [note, setNote] = useState(<span class="tok-string">''</span>);
  <span class="tok-keyword">const</span> [submitting, setSubmitting] = useState(<span class="tok-keyword">false</span>);
  <span class="tok-keyword">const</span> [errorMsg, setErrorMsg] = useState(<span class="tok-string">''</span>);
  <span class="tok-comment">// Tự tạo Idempotency-Key mới khi payload thay đổi hoặc bắt đầu lượt đặt mới</span>
  <span class="tok-keyword">const</span> idemRef = useRef&lt;{ sig: string; key: string } | <span class="tok-keyword">null</span>&gt;(<span class="tok-keyword">null</span>);

  <span class="tok-keyword">async</span> <span class="tok-keyword">function</span> <span class="tok-function">handleSubmit</span>() {
    <span class="tok-keyword">if</span> (submitting) <span class="tok-keyword">return</span>;
    <span class="tok-keyword">const</span> payload = {
      doctorId: doctor.id, slotDate, slotTime,
      patientPhone: phone.trim(), symptomNote: note.trim()
    };
    <span class="tok-keyword">const</span> errors = validateBookingPayload(payload);
    <span class="tok-keyword">if</span> (errors.length &gt; <span class="tok-number">0</span>) {
      setErrorMsg(errors[<span class="tok-number">0</span>].message);
      <span class="tok-keyword">return</span>;
    }

    <span class="tok-keyword">const</span> sig = JSON.stringify(payload);
    <span class="tok-keyword">if</span> (!idemRef.current || idemRef.current.sig !== sig) {
      idemRef.current = { sig, key: <span class="tok-string">&#96;mob-&#36;{doctor.id}-&#36;{Date.now()}&#96;</span> };
    }

    setSubmitting(<span class="tok-keyword">true</span>);
    setErrorMsg(<span class="tok-string">''</span>);
    <span class="tok-keyword">try</span> {
      <span class="tok-keyword">const</span> created = <span class="tok-keyword">await</span> clinicApi.bookAppointment(payload, {
        idempotencyKey: idemRef.current.key
      });
      idemRef.current = <span class="tok-keyword">null</span>; <span class="tok-comment">// đặt lại key cho lượt đặt tiếp theo</span>
      onBooked(created);
    } <span class="tok-keyword">catch</span> (err: unknown) {
      <span class="tok-keyword">const</span> msg = err <span class="tok-keyword">instanceof</span> Error ? err.message : <span class="tok-string">'Đặt lịch thất bại, vui lòng thử lại.'</span>;
      setErrorMsg(msg);
    } <span class="tok-keyword">finally</span> {
      setSubmitting(<span class="tok-keyword">false</span>);
    }
  }

  <span class="tok-keyword">return</span> (
    &lt;SafeAreaView <span class="tok-attr">style</span>={styles.root}&gt;
      &lt;KeyboardAvoidingView behavior={Platform.OS === <span class="tok-string">'ios'</span> ? <span class="tok-string">'padding'</span> : <span class="tok-keyword">undefined</span>}&gt;
        &lt;Text <span class="tok-attr">style</span>={styles.title}&gt;{doctor.fullName}&lt;/Text&gt;
        &lt;Text <span class="tok-attr">style</span>={styles.sub}&gt;Phí khám: {formatVnd(doctor.feeVnd)}&lt;/Text&gt;
        &lt;TextInput placeholder=<span class="tok-string">"Số điện thoại (10 số)"</span> keyboardType=<span class="tok-string">"phone-pad"</span>
          value={phone} onChangeText={setPhone} <span class="tok-attr">style</span>={styles.input} /&gt;
        &lt;TextInput placeholder=<span class="tok-string">"Triệu chứng (tối thiểu 5 ký tự)"</span> multiline
          value={note} onChangeText={setNote} <span class="tok-attr">style</span>={styles.input} /&gt;
        {errorMsg ? &lt;Text <span class="tok-attr">style</span>={styles.err}&gt;{errorMsg}&lt;/Text&gt; : <span class="tok-keyword">null</span>}
        &lt;Pressable onPress={handleSubmit} disabled={submitting} <span class="tok-attr">style</span>={styles.btn}&gt;
          {submitting ? &lt;ActivityIndicator color=<span class="tok-string">"#fff"</span> /&gt; : &lt;Text <span class="tok-attr">style</span>={styles.btnText}&gt;Xác nhận đặt lịch&lt;/Text&gt;}
        &lt;/Pressable&gt;
      &lt;/KeyboardAvoidingView&gt;
    &lt;/SafeAreaView&gt;
  );
}

<span class="tok-keyword">const</span> styles = StyleSheet.create({
  root: { flex: <span class="tok-number">1</span>, padding: <span class="tok-number">16</span>, backgroundColor: <span class="tok-string">'#fff'</span> },
  title: { fontSize: <span class="tok-number">18</span>, fontWeight: <span class="tok-string">'700'</span> },
  sub: { marginBottom: <span class="tok-number">12</span>, color: <span class="tok-string">'#475569'</span> },
  input: { borderWidth: <span class="tok-number">1</span>, borderColor: <span class="tok-string">'#cbd5e1'</span>, borderRadius: <span class="tok-number">8</span>, padding: <span class="tok-number">12</span>, marginBottom: <span class="tok-number">10</span> },
  err: { color: <span class="tok-string">'#b91c1c'</span>, marginBottom: <span class="tok-number">10</span> },
  btn: { backgroundColor: <span class="tok-string">'#0f766e'</span>, padding: <span class="tok-number">14</span>, borderRadius: <span class="tok-number">8</span>, alignItems: <span class="tok-string">'center'</span> },
  btnText: { color: <span class="tok-string">'#fff'</span>, fontWeight: <span class="tok-string">'600'</span> }
});</code></pre>

<p>Muốn học sâu từng chi tiết di động như điều hướng bảo vệ màn hình, TanStack Query trên điện thoại, xử lý bàn phím che ô nhập, thông báo đẩy (push notification) hay dựng tệp cài đặt trên mây? Hãy học tiếp ở môn <a href="/academy/courses/multiplatform-mobile-app-development">MMA301</a> và các bài đúng trọng tâm trong khoá <a href="/courses/react-native">React Native</a>: <a href="/courses/react-native/learn?lessonSlug=rn-3-4-auth-flow-nav">3.4 Luồng xác thực điều hướng</a>, <a href="/courses/react-native/learn?lessonSlug=rn-4-2-tanstack-query-rn">4.2 TanStack Query trên RN</a>, <a href="/courses/react-native/learn?lessonSlug=rn-4-4-form-mobile">4.4 Form và bàn phím</a>, <a href="/courses/react-native/learn?lessonSlug=rn-6-1-dang-ky-token">6.1 Thông báo đẩy</a> và <a href="/courses/react-native/learn?lessonSlug=rn-10-1-eas-build">10.1 EAS Build</a>.</p>

<h3>6. Chia việc Web, Backend và Mobile trong nhóm 4–6 người (và cách tự học một mình)</h3>
<p>Hãy liên tưởng hai đội thợ bắc một cây cầu từ hai bờ sông. Nếu trước khi đổ bê tông mà hai bên không khoá cứng kích thước khớp nối ở giữa, ngày ghép cầu sẽ lệch nhau cả hai mét. Trong nhóm làm song song Web và Mobile, <strong>hợp đồng API + gói <code>packages/shared/</code></strong> chính là bản vẽ khớp nối đó.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Nhịp 1</span><span class="lz-t">Chốt hợp đồng &amp; <code>shared/</code> trước</span><span class="lz-d">Backend, Web và Mobile thống nhất cấu trúc request/response, mã lỗi và hàm validate trong <code>packages/shared/</code> trước khi tách nhánh làm giao diện.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 2</span><span class="lz-t">Chia issue GitLab theo nhãn</span><span class="lz-d">Gắn nhãn <code>scope::backend</code>, <code>scope::shared</code>, <code>scope::web</code> và <code>scope::mobile</code> để mỗi người sở hữu rõ thư mục của mình, không đụng tệp lung tung.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 3</span><span class="lz-t">Kiểm chéo khi sửa <code>shared/</code></span><span class="lz-d">Mọi Merge Request đụng vào <code>server/</code> hoặc <code>packages/shared/</code> phải chạy xanh test Node và được đại diện cả Web lẫn Mobile duyệt.</span></div>
  <div class="lz-step"><span class="lz-k">Nhịp 4</span><span class="lz-t">Diễn tập demo liên nền tảng</span><span class="lz-d">Trước On-going 3 và Thuyết trình cuối, chạy thử trực tiếp một kịch bản xuyên suốt trên cả Web lẫn Mobile vào cùng một CSDL.</span></div>
</div>

<table>
  <thead>
    <tr>
      <th>Vai trò (nhóm 5 người)</th>
      <th>Phạm vi sở hữu chính</th>
      <th>Nhãn GitLab</th>
      <th>Cách tích luỹ LOC chất lượng</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Dev A (Backend Lead)</strong></td>
      <td><code>server/</code> — xác thực 2 chế độ (cookie + header mobile), <code>Idempotency-Key</code>, <code>BR-01</code></td>
      <td><code>scope::backend</code></td>
      <td>Endpoint API, middleware bảo mật, kiểm thử tích hợp</td>
    </tr>
    <tr>
      <td><strong>Dev B (Shared &amp; Contract)</strong></td>
      <td><code>packages/shared/</code> + duyệt mọi MR đổi hợp đồng API</td>
      <td><code>scope::shared</code></td>
      <td>SDK dùng chung, bộ validate, xử lý mạng, bộ test Node</td>
    </tr>
    <tr>
      <td><strong>Dev C + Dev D (Web FE)</strong></td>
      <td><code>web/</code> — 11 màn React (Bệnh nhân + Lễ tân + Admin)</td>
      <td><code>scope::web</code></td>
      <td>Màn hình đầy đủ luồng, quản lý state, route bảo vệ theo vai trò</td>
    </tr>
    <tr>
      <td><strong>Dev E (Mobile FE)</strong></td>
      <td><code>mobile/</code> — 4 màn Expo Bệnh nhân + <code>SecureStore</code> + xử lý mất mạng</td>
      <td><code>scope::mobile</code></td>
      <td>Luồng di động hoàn chỉnh nối API thật (không phải màn tĩnh giả lập)</td>
    </tr>
  </tbody>
</table>

<p><strong>Nhớ luật LOC của FLM:</strong> Điểm LOC (180 LOC quy đổi mỗi lần On-going, 720 LOC ở Thuyết trình cuối) được giảng viên đánh giá dựa trên độ phức tạp và chất lượng màn hình/chức năng chạy thật — không phải đếm dòng mã thô. Theo khuyến nghị thực tế của bài học này, bốn màn hình di động nối API thật, có validate, bảo mật token và xử lý trùng lịch đáng giá hơn nhiều so với mười màn chép-dán tĩnh không gọi được dữ liệu; tuy nhiên đây là khuyến nghị của bài, còn cách quy đổi và tiêu chí chấm LOC cụ thể do giảng viên lớp bạn quyết định — hãy hỏi thẳng giảng viên trước khi chốt phạm vi.</p>

<div class="callout ok">
  <p><strong>Bạn đang tự học một mình?</strong> Đừng cố gồng cả Web lẫn Mobile song song ngay từ ngày đầu. Hãy làm chắc Backend + các màn Web chính ở Iteration 1–2, rồi đóng vai "Contract Owner + Mobile Dev" ở Iteration 3: tách hàm validate và API client ra <code>shared/</code>, chạy xanh bằng Node, sau đó dựng đúng 3–4 màn Expo nối vào chính backend đó. Bạn vừa có trải nghiệm đa nền tảng thật vừa không bị kiệt sức.</p>
</div>

<p>Để giữ monorepo sạch khi gộp nhánh và triển khai thực tế, xem tiếp <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2 (Git flow nhóm)</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3 (Merge Request &amp; CI)</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d7-2-trien-khai-release">Bài 7.2 (Triển khai &amp; Release Document)</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-2-adr">Agile Teamwork Bài 5.2 (Ghi quyết định kiến trúc ADR)</a>.</p>

<h3>7. Sản phẩm nộp được &amp; Checklist "giảng viên chấm gì" khi có client di động</h3>
<p>Chép trực tiếp mẫu Quyết định kiến trúc (ADR — Architecture Decision Record) rút gọn dưới đây sang thư mục tài liệu OneDrive/GitLab của nhóm làm phụ lục SDS (bản đầy đủ hơn của ClinicBook G03 cũng có tại <code>chay/wdp301-d5-3-client-react-native/mau-ke-hoach-client-mobile-clinicbook-g03.md</code>). Trước buổi review 45 phút, tự rà hết 6 gạch đầu dòng sau (thang điểm chính thức theo mẫu giảng viên lớp phát):</p>

<pre><code class="language-text"># ADR-05: Phạm vi Mobile Client (Mẫu rút gọn — chép sang docs/adr/adr-05-mobile.md)
- Trạng thái: Đã thống nhất trong nhóm (Iteration 2-3)
- Bối cảnh: Đồ án WDP301 kéo dài 1 học kỳ (4-6 người); nhân bản toàn bộ màn Web sẽ làm giảm chất lượng kiểm thử.
- Quyết định:
  1. Giữ MỘT Express API (/api/v1/*) + tách packages/shared/ (formatters, validators, api-client).
  2. Dựng 4 màn Bệnh nhân trên Expo: SCR-01 Đăng nhập, SCR-02 Danh sách bác sĩ, SCR-04 Đặt lịch (BR-01..04), SCR-05 Lịch của tôi (BR-05).
  3. Giữ Lễ tân (SCR-06) và Quản trị (SCR-08, SCR-10) chỉ trên Web React.
- Nhãn GitLab: scope::backend | scope::shared | scope::web | scope::mobile
- Phương án dự phòng buổi review 45 phút: quay sẵn video mobile 2 phút + dữ liệu seed + tài khoản demo sẵn.</code></pre>

<table>
  <thead>
    <tr>
      <th>Hạng mục kiểm tra</th>
      <th>Đạt chuẩn review</th>
      <th>Lỗi hay bị trừ điểm</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><strong>Lý do phạm vi (ADR)</strong></td>
      <td>Có bảng vai trò giải thích rõ vì sao Bệnh nhân có 4 màn di động còn Admin giữ trên Web</td>
      <td>Bê nguyên bảng Admin 12 cột lên điện thoại vỡ giao diện</td>
    </tr>
    <tr>
      <td><strong>Một hợp đồng API chung</strong></td>
      <td>Web và Mobile gọi chung <code>/api/v1/*</code>; logic dùng chung trong <code>packages/shared/</code> chạy xanh bằng Node</td>
      <td>Tạo route <code>/api/mobile/*</code> chép-dán controller hoặc hai bên validate lệch nhau</td>
    </tr>
    <tr>
      <td><strong>Cấu hình mạng di động</strong></td>
      <td><code>EXPO_PUBLIC_API_BASE_URL</code> có mẫu trong <code>.env.example</code> (đặt đủ cho máy thật); không ràng cứng <code>127.0.0.1</code>; chạy được trên máy ảo/máy thật</td>
      <td>Gắn cứng <code>localhost</code> hoặc commit IP <code>192.168.x.x</code> cá nhân lên Git</td>
    </tr>
    <tr>
      <td><strong>Bảo mật token di động</strong></td>
      <td>Dùng <code>expo-secure-store</code> + xoay vòng refresh token; không có bí mật server trong <code>EXPO_PUBLIC_*</code></td>
      <td>Lưu token trần trong <code>AsyncStorage</code> hoặc nhét bí mật vào mã app</td>
    </tr>
    <tr>
      <td><strong>Chứng minh "viên ngọc" chéo</strong></td>
      <td>Demo thật: Mobile đặt khung giờ (<code>201</code>) → Web bấm đặt trùng giờ bị chặn <code>409 SLOT_CONFLICT</code></td>
      <td>Web và Mobile đọc dữ liệu giả khác nhau thay vì cùng một CSDL</td>
    </tr>
    <tr>
      <td><strong>Chịu được mạng chập chờn</strong></td>
      <td>Bật chế độ máy bay / mạng chậm hiện thông báo dễ hiểu + nút Thử lại; không tạo trùng lịch khi thử lại</td>
      <td>Vòng xoay treo vĩnh viễn, màn hình đỏ văng lỗi, hoặc sinh 2 lịch khám giống hệt nhau</td>
    </tr>
  </tbody>
</table>

<h3>🎯 Giảng viên hay hỏi</h3>

<p><strong>Câu 1 (CQ4.3, CQ7.2 — Tổ chức thư mục &amp; module mã):</strong> <em>"Vì sao nhóm em tách riêng thư mục <code>packages/shared/</code> thay vì chép nhanh tệp <code>apiClient.js</code> và <code>validators.js</code> sang thư mục <code>mobile/</code>?"</em></p>
<ul>
  <li><strong>Câu trả lời mẫu tốt:</strong> "Thưa thầy/cô, chép tệp dễ gây lệch luật ngầm: khi nhóm sửa luật đặt trước 30 phút (<code>BR-02</code>) hoặc thêm mã lỗi mới, một bên rất dễ quên cập nhật. Tách hàm định dạng, validate và lớp <code>createApiClient</code> (tiêm <code>tokenStore</code> từ ngoài) vào <code>packages/shared/</code> giúp cả Web lẫn Mobile dùng một nguồn sự thật duy nhất và nhóm kiểm thử tự động ngay bằng Node trong chưa tới một giây."</li>
  <li><strong>Câu trả lời kém hay gặp:</strong> "Dạ tại làm monorepo nhìn cho chuyên nghiệp và đỡ nhiều tệp ạ."</li>
  <li><strong>Vì sao:</strong> Giảng viên chấm <strong>CLO2</strong> (áp dụng tư duy MVC/phân lớp khi thiết kế module mã) — họ cần nghe lý do kỹ thuật cụ thể (tách module <code>shared/</code> độc lập UI, tiêm phụ thuộc, kiểm thử độc lập) chứ không phải khẩu hiệu.</li>
</ul>

<p><strong>Câu 2 (CQ7.3 — Tích hợp &amp; mạng di động):</strong> <em>"Server Express đang chạy cổng 19965 trên laptop. Vì sao Android Emulator gọi <code>http://localhost:19965</code> bị báo <code>Network request failed</code>, và nhóm xử lý thế nào cho máy ảo lẫn điện thoại thật?"</em></p>
<ul>
  <li><strong>Câu trả lời mẫu tốt:</strong> "Trong Android Emulator, <code>localhost</code> trỏ vào chính máy ảo Android chứ không trỏ ra laptop. Trên máy ảo nhóm dùng bí danh <code>http://10.0.2.2:19965/api/v1</code> (hoặc <code>adb reverse</code>). Trên điện thoại thật cùng Wi-Fi, nhóm đảm bảo Express không bị ràng cứng <code>127.0.0.1</code> (dùng <code>app.listen(PORT)</code> mặc định hoặc <code>0.0.0.0</code>), mở cổng tường lửa cho mạng riêng, và đặt LAN IP vào <code>EXPO_PUBLIC_API_BASE_URL</code> — còn ở Wi-Fi trường bật AP isolation thì dùng USB <code>adb reverse</code> (riêng Android), điểm phát sóng (hotspot) hoặc đường hầm HTTPS."</li>
  <li><strong>Câu trả lời kém hay gặp:</strong> "Dạ Android chặn localhost để bảo mật nên tụi em thử đổi đại mấy địa chỉ IP tới khi nó chạy."</li>
  <li><strong>Vì sao:</strong> Hiểu đúng bản chất loopback của máy ảo chứng minh bạn thật sự tự tay chạy và sửa lỗi trên môi trường di động.</li>
</ul>

<p><strong>Câu 3 (CQ7.3 — Tích hợp xác thực đa client):</strong> <em>"Bên Web nhóm dùng cookie <code>HttpOnly</code> cho refresh token, sao sang Mobile lại trả refresh token trong JSON? Làm vậy có hở bảo mật không?"</em></p>
<ul>
  <li><strong>Câu trả lời mẫu tốt:</strong> "React Native không phải trình duyệt web nên không có cơ chế quản lý cookie đồng nhất qua các lần tắt/mở app trên iOS/Android (lưu ý: dù không có DOM trình duyệt, app di động vẫn có thể gặp rủi ro chèn mã qua WebView hoặc thư viện không kiểm soát nên không bao giờ được chủ quan). Backend đọc <code>X-Client-Platform: mobile</code> chỉ để chọn cách giao token, truyền qua HTTPS ở môi trường thật, xoay vòng refresh token kèm phát hiện dùng lại (reuse detection), và phía di động lưu ngay vào <code>expo-secure-store</code> (mã hoá bởi Keychain/Keystore) chứ tuyệt đối không để trong <code>AsyncStorage</code>."</li>
  <li><strong>Câu trả lời kém hay gặp:</strong> "Dạ tại cấu hình cookie trên React Native rắc rối quá nên nhóm lưu luôn token vào <code>AsyncStorage</code>."</li>
  <li><strong>Vì sao:</strong> Lưu refresh token trong <code>AsyncStorage</code> không mã hoá là lỗi bảo mật hay bị hội đồng hỏi xoáy nhất.</li>
</ul>

<p><strong>Câu 4 (CQ6.2 — Luật nghiệp vụ khi mạng yếu):</strong> <em>"Nếu bệnh nhân bấm Đặt lịch lúc mạng 4G chập chờn, điện thoại báo hết giờ rồi người dùng bấm lại thì hệ thống xử lý thế nào để không tạo hai lịch trùng?"</em></p>
<ul>
  <li><strong>Câu trả lời mẫu tốt:</strong> "Nhóm chặn theo ba lớp: (1) nút đặt lịch khoá khi đang gửi và <code>shared/api-client.mjs</code> không bao giờ tự retry lệnh <code>POST</code> thường chưa có khoá chống lặp; (2) mỗi lượt đặt đính kèm một <code>Idempotency-Key</code> (tự tạo mới nếu người dùng sửa bác sĩ/giờ khám) và server lưu key kèm hash payload để thử lại hợp lệ trả đúng <code>201</code> cũ còn gửi sai nội dung báo <code>409 IDEMPOTENCY_CONFLICT</code>; (3) tầng CSDL vẫn có unique index chống trùng khung giờ (<code>BR-01</code>)."</li>
  <li><strong>Câu trả lời kém hay gặp:</strong> "Dạ nhóm khoá nút bằng biến <code>useState</code> rồi nên chắc chắn không trùng được ạ."</li>
  <li><strong>Vì sao:</strong> Khoá nút ở UI chỉ ngăn bấm đúp bằng tay, không chống được lỗi rớt gói phản hồi, retry mạng hay hai người đặt cùng lúc — phòng thủ nhiều lớp mới là tư duy kỹ sư phần mềm.</li>
</ul>

<p><strong>Câu 5 (CQ7.1, CQ18 — Màn sẵn sàng demo, tối ưu iteration cuối &amp; phương án dự phòng):</strong> <em>"Nhóm sẽ demo những màn hình di động nào đã hoàn thiện trong 45 phút thuyết trình, đã tối ưu gì ở iteration cuối, và nếu điện thoại thật hoặc Emulator hỏng/mất mạng ngay giữa giờ bảo vệ thì nhóm làm gì?"</em></p>
<ul>
  <li><strong>Câu trả lời mẫu tốt:</strong> "Nhóm đã hoàn thiện 4 màn hình Bệnh nhân nối API thật (<code>SCR-01</code> Đăng nhập, <code>SCR-02</code> Danh sách bác sĩ, <code>SCR-04</code> Đặt lịch, <code>SCR-05</code> Lịch hẹn &amp; huỷ). Ở iteration cuối nhóm tối ưu trạng thái mất mạng/thử lại, đồng bộ luật <code>BR-02/04/05</code> vào <code>shared/</code> và nạp sẵn dữ liệu seed sạch. Nếu điện thoại hoặc máy ảo gặp sự cố giữa buổi 45 phút, nhóm không để mất thời gian cài lại môi trường: nhóm chạy ngay kịch bản Web trước bằng các tài khoản demo đã chuẩn bị sẵn, đồng thời mở video dự phòng dài 2 phút đã quay sẵn cảnh đặt lịch mobile và xung đột chéo <code>409 SLOT_CONFLICT</code>."</li>
  <li><strong>Câu trả lời kém hay gặp:</strong> "Dạ sáng nay trên máy em vẫn chạy mà chắc Wi-Fi trường yếu quá, thầy cho nhóm em xin 15 phút khởi động lại máy ảo ạ."</li>
  <li><strong>Vì sao:</strong> Câu hỏi này bám thẳng <strong>CQ7.1, CQ18</strong> và đánh giá <strong>CLO4/CLO5</strong> (thái độ chuyên nghiệp và kỹ năng thuyết trình): một nhóm chuẩn bị tốt luôn bước vào 45 phút bảo vệ với dữ liệu seed, tài khoản sẵn và phương án dự phòng không hoảng loạn.</li>
</ul>

<p><strong>Tự kiểm nhanh qua 2 tình huống thực tế:</strong></p>
<ol>
  <li><em>Tình huống A:</em> Một bạn trong nhóm thêm <code>EXPO_PUBLIC_MONGO_URI=mongodb+srv://…</code> vào <code>mobile/.env</code> để app "đọc danh sách bác sĩ trực tiếp cho nhanh". Rủi ro lớn nhất là gì?<br>
  <strong>Đáp án:</strong> Mọi biến <code>EXPO_PUBLIC_*</code> đều bị nhúng thẳng vào gói JS trong tệp <code>.apk</code>/<code>.ipa</code>. Ai giải nén app cũng lấy được tài khoản CSDL toàn quyền. App di động KHÔNG BAO GIỜ được kết nối thẳng vào MongoDB mà phải đi qua Express API.</li>
  <li><em>Tình huống B:</em> App React Native vừa mở lại từ chế độ nền, hai màn hình cùng gọi API được bảo vệ và cả hai đều nhận HTTP <code>401</code> cùng một nhịp. Nếu <code>shared/api-client.mjs</code> đã cài đặt single-flight refresh đúng, có bao nhiêu lệnh <code>POST /api/v1/auth/refresh</code> gửi lên server?<br>
  <strong>Đáp án:</strong> Đúng <strong>1</strong> lệnh duy nhất. Lệnh gọi thứ hai chờ chung promise <code>inflightRefresh</code> rồi tự chạy lại bằng <code>accessToken</code> mới.</li>
</ol>

<h3>Ở công ty làm thế nào</h3>
<p>Ở nhiều đội phát triển sản phẩm có cả cổng Web lẫn app di động đi kèm, mã nguồn Web và Mobile thường nằm trong cùng một monorepo (npm/pnpm workspaces hoặc Turborepo) chia sẻ chung kiểu dữ liệu TypeScript, schema kiểm tra đầu vào (như Zod) và lớp gọi API (thường sinh tự động từ đặc tả OpenAPI). Các đội tránh nhân bản API ngay từ đầu và chỉ tách tầng <strong>BFF (Backend-for-Frontend — tầng trung gian tối ưu dữ liệu riêng cho từng giao diện)</strong> khi lượng truy cập hoặc hình dạng dữ liệu di động thực sự khác biệt lớn. Khi giao bản thử cho kiểm thử viên (QA) cài trên điện thoại thật, các đội hiếm khi trỏ vào IP laptop của lập trình viên: hệ thống CI (ví dụ qua Expo EAS Build) tự đóng gói bản thử nghiệm trỏ thẳng tới địa chỉ HTTPS của máy chủ <code>staging</code>.</p>

<div class="note-ct">
  <p><strong>Liên hệ thực tế trên cuongthai.com:</strong> Trên <code>cuongthai.com</code>, backend (Node.js + Express + TypeScript, kết nối PostgreSQL qua Prisma) được tách riêng khỏi frontend Next.js (React), còn đầu việc quản lý qua công cụ tự làm <strong>CT Work</strong>. Giả sử về sau có bổ sung thêm một client di động đồng hành cho kiểu kiến trúc tách lớp này, app di động sẽ có thể gọi vào cùng backend Express đó thay vì dựng một máy chủ mới từ đầu.</p>
</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>"Kể về một lần nhóm bạn tích hợp nhiều client (Web + Mobile) vào chung một backend." (Khung STAR)</strong><br>
  <em>Gợi ý trả lời:</em> <strong>Tình huống (S):</strong> Nhóm 5 người môn WDP301 xây ClinicBook gồm cổng Web React 11 màn và app React Native 4 màn cho bệnh nhân. <strong>Nhiệm vụ (T):</strong> Giữ luật validate và hợp đồng API không bị lệch giữa hai nền tảng. <strong>Hành động (A):</strong> Tách hàm định dạng, bộ validate và <code>createApiClient</code> (dùng Dependency Injection) vào <code>packages/shared/</code>; backend hỗ trợ header <code>X-Client-Platform</code> (cookie <code>HttpOnly</code> cho web, <code>SecureStore</code> + xoay vòng token cho mobile) và kiểm thử tự động bằng Node. <strong>Kết quả (R):</strong> Không lệch hợp đồng lúc ghép nhánh và demo sống kịch bản trùng khung giờ <code>409</code> giữa hai thiết bị.</li>
  <li><strong>"Tại sao không nên lưu JWT hay refresh token vào AsyncStorage trên React Native?"</strong><br>
  <em>Gợi ý trả lời:</em> Trả lời gọn: <code>AsyncStorage</code> là bộ lưu cục bộ không mã hoá chỉ dùng cho cài đặt thông thường, còn token nhạy cảm phải cất trong <code>expo-secure-store</code> (mã hoá qua iOS Keychain / Android Keystore), kết hợp access token ngắn hạn và xoay vòng refresh token.</li>
  <li><strong>"Khi người dùng di động đi vào vùng sóng 4G yếu, làm sao bạn tránh tạo trùng đơn hàng hay lịch hẹn?"</strong><br>
  <em>Gợi ý trả lời:</em> Nêu đủ ba lớp: đặt timeout bằng <code>AbortController</code> tránh treo, chỉ tự retry <code>GET</code> (không tự retry mù quáng <code>POST</code> thường), và dùng header <code>Idempotency-Key</code> kết hợp ràng buộc duy nhất ở CSDL.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy thử gói dùng chung trên máy bạn:</strong> Nếu đã tải kho bài học về máy, hãy chạy lần lượt <code>01-shared-logic-web-va-mobile.mjs</code>, <code>02-cung-api-web-va-mobile.mjs</code> và <code>03-mang-chap-chon-va-idempotency.mjs</code> trong <code>chay/wdp301-d5-3-client-react-native/</code>. <em>Nếu chưa tải kho bài học:</em> chép phần mã đầy đủ của <code>api-client.mjs</code> ở Demo 3 và <code>resolveApiBaseUrl</code> ở Demo 1 vào thư mục <code>packages/shared/</code> trong dự án của bạn rồi viết một tệp test Node nhỏ gọi thử.</li>
    <li><strong>Thêm một hàm luật nghiệp vụ thuần:</strong> Bổ sung hàm <code>canCancelNow(appointment, nowMs)</code> vào <code>shared/validators.mjs</code> kiểm đồng thời trạng thái (<code>PENDING</code> hoặc <code>CONFIRMED</code>) và luật <code>BR-05</code> (còn ít nhất 120 phút trước giờ khám), rồi kiểm bằng 2 phép <code>assert.equal</code> (1 ca đạt, 1 ca bị chặn) bằng Node.</li>
    <li><strong>Kiểm trực tiếp hai chế độ xác thực trên backend Express:</strong> Chạy <code>node chay/wdp301-d5-3-client-react-native/server.mjs</code> (hoặc server Express dự án của bạn), gọi <code>POST /api/v1/auth/login</code> hai lần bằng <code>curl</code> — một lần với <code>X-Client-Platform: web</code> và một lần với <code>X-Client-Platform: mobile</code> — rồi so sánh header <code>Set-Cookie</code> và thân JSON trả về. Tắt server sau khi thử xong.</li>
    <li><strong>Lập bản ADR Mobile cho đề tài của bạn:</strong> Chép mẫu <code>ADR-05</code> rút gọn ngay ở Mục 7 (hoặc tệp <code>mau-ke-hoach-client-mobile-clinicbook-g03.md</code> nếu có kho bài học) sang thư mục tài liệu OneDrive/GitLab của dự án. <em>Chế độ nhóm (4–6 người):</em> cùng nhau điền bảng vai trò Web vs Mobile, gán nhãn <code>scope::shared</code> / <code>scope::mobile</code> và ghi rõ phương án dự phòng buổi review 45 phút. <em>Chế độ tự học một mình:</em> chọn 3–4 màn hình lõi cho vai trò di động chính của đề tài cuối khoá và liệt kê 3 hàm sẽ tách vào <code>shared/</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Kịch bản Node chạy xanh tất cả assertion (kèm 2 ca kiểm <code>canCancelNow</code> mới của bạn), hai lệnh <code>curl</code> chứng minh đúng hành vi cookie vs JSON trên cùng một route, và bản ADR Mobile (kèm phương án dự phòng demo) đã lưu gọn trong tài liệu dự án của bạn.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Monorepo / Workspaces (Kho mã hợp nhất / Không gian làm việc)</span><span class="v">Một kho Git duy nhất chứa nhiều gói (<code>server</code>, <code>web</code>, <code>mobile</code>, <code>packages/shared</code>) nhập chéo nhau gọn gàng.</span></div>
  <div class="kv"><span class="k">Dependency Injection (Tiêm phụ thuộc)</span><span class="v">Truyền công cụ riêng của từng nền tảng (như <code>tokenStore</code>, <code>fetchImpl</code>) vào hàm dùng chung thay vì gắn cứng biến toàn cục bên trong.</span></div>
  <div class="kv"><span class="k">Host Loopback Alias — 10.0.2.2 (Bí danh vòng lặp máy chủ)</span><span class="v">Địa chỉ IP đặc biệt bên trong Android Emulator giúp chuyển gói tin tới <code>127.0.0.1</code> của máy tính thật đang chạy Express.</span></div>
  <div class="kv"><span class="k">SecureStore (Kho lưu trữ mã hoá Keychain / Keystore)</span><span class="v">Vùng lưu trữ được hệ điều hành iOS và Android mã hoá dùng để cất token xác thực an toàn trên điện thoại.</span></div>
  <div class="kv"><span class="k">Single-Flight Refresh (Làm mới phiên đơn tuyến)</span><span class="v">Dùng chung một promise làm mới token đang chạy để nhiều phản hồi <code>401</code> đồng thời chỉ gọi <code>POST /auth/refresh</code> đúng 1 lần.</span></div>
  <div class="kv"><span class="k">Idempotency-Key (Khoá chống lặp thao tác)</span><span class="v">Mã định danh duy nhất do client gắn cho một lượt gửi (lưu kèm hash payload ở server), giúp thử lại an toàn mà không tạo bản ghi trùng.</span></div>
  <div class="kv"><span class="k">AbortController (Bộ điều khiển huỷ yêu cầu)</span><span class="v">API chuẩn trên Web, Node và React Native dùng để ngắt một lệnh <code>fetch()</code> bị treo khi quá thời gian chờ (timeout).</span></div>
  <div class="kv"><span class="k">Contract-First Workflow (Làm việc theo hợp đồng trước)</span><span class="v">Kỷ luật nhóm chốt trước khuôn dữ liệu REST và bộ validate dùng chung trước khi đội Backend, Web và Mobile code song song.</span></div>
  <div class="kv"><span class="k">ATS &amp; Cleartext Traffic (Bảo mật truyền tải iOS &amp; Lưu lượng không mã hoá)</span><span class="v">Chính sách App Transport Security trên iOS và chặn cleartext traffic trên Android mặc định từ chối gọi <code>http://</code> thường trong bản đóng gói thật để ép dùng HTTPS.</span></div>
  <div class="kv"><span class="k">AP Isolation (Cách ly thiết bị trên điểm phát Wi-Fi)</span><span class="v">Cấu hình bảo mật phổ biến trên Wi-Fi trường học/công cộng chặn các thiết bị cùng Wi-Fi kết nối trực tiếp vào LAN IP của nhau.</span></div>
  <div class="kv"><span class="k">BFF — Backend-for-Frontend (Tầng trung gian theo giao diện)</span><span class="v">Lớp server mỏng đứng riêng cho một loại client (như di động) để gom hoặc rút gọn dữ liệu mà không nhân bản luật nghiệp vụ lõi.</span></div>
  <div class="kv"><span class="k">XSS &amp; IDOR (Chèn mã kịch bản &amp; Truy cập trái phép tài nguyên)</span><span class="v">XSS là lỗ hổng chèn mã độc vào trang web/WebView; IDOR là lỗ hổng cho phép người dùng đổi ID để xem hoặc sửa bản ghi thuộc về người khác.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Chỉ thêm app React Native vào đồ án WDP301 cho vai trò thật sự dùng trên điện thoại, khoanh gọn <strong>3–5 màn hình lõi</strong> thay vì sao chép toàn bộ bảng quản trị từ Web.</li>
  <li>Giữ <strong>một backend Express duy nhất</strong> (<code>/api/v1/*</code>) và tách hàm định dạng, bộ validate, cùng lớp API client tiêm phụ thuộc vào <code>packages/shared/</code> để kiểm thử nhanh bằng Node cho cả hai nền tảng.</li>
  <li>Không bao giờ gắn cứng <code>localhost</code> cho di động: dùng <code>10.0.2.2</code> trên Android Emulator, bắt buộc đặt <code>EXPO_PUBLIC_API_BASE_URL</code> cho điện thoại thật (tránh ràng cứng <code>127.0.0.1</code> và kiểm tra tường lửa; <code>adb reverse</code> chỉ dùng cho Android, iPhone thật cần LAN IP, hotspot hoặc tunnel), và bắt buộc HTTPS khi lên staging/production.</li>
  <li>Lưu token di động bằng <code>expo-secure-store</code> (tuyệt đối không dùng <code>AsyncStorage</code>), không nhét bí mật vào <code>EXPO_PUBLIC_*</code>, nhớ <code>X-Client-Platform</code> chỉ là công tắc chọn cách giao token đi kèm xoay vòng + reuse detection, và CORS không bảo vệ API trước app di động.</li>
  <li>Bảo vệ trải nghiệm khi mạng di động chập chờn bằng timeout <code>AbortController</code>, retry có chọn lọc kèm backoff + jitter (chỉ cho <code>GET</code> hoặc yêu cầu có <code>Idempotency-Key</code>; tạo key mới khi đổi payload), và nút Huỷ/Thử lại rõ ràng.</li>
  <li>Phối hợp đội Web và Mobile theo nguyên tắc Contract-First với các nhãn GitLab <code>scope::shared</code> / <code>scope::web</code> / <code>scope::mobile</code>, chứng minh tích hợp thật bằng cảnh demo chéo hai thiết bị và luôn có phương án dự phòng cho buổi review 45 phút.</li>
</ul>

<a class="link-card" href="/academy/courses/multiplatform-mobile-app-development">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">MMA301 — Phát triển ứng dụng di động đa nền tảng (Academy)</span><span class="lc-sub">Ôn lại môn học di động tại FPTU gồm giao diện React Native, điều hướng, lưu trữ và API thiết bị gốc.</span></span>
</a>
<a class="link-card" href="/courses/react-native">
  <span class="lc-ico">⚛️</span>
  <span class="lc-body"><span class="lc-title">Khoá React Native (Chuyên sâu)</span><span class="lc-sub">Học sâu từ gốc tới phát hành: Expo Router, TanStack Query trên di động, SecureStore, xử lý offline, thông báo đẩy và EAS Build.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/network" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Networking</span><span class="lc-sub">Tài liệu chính thức về gọi mạng bằng fetch, quy định HTTPS/ATS trên iOS và cleartext traffic trên Android.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/security" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">React Native Docs — Security</span><span class="lc-sub">Hướng dẫn chính thức giải thích vì sao AsyncStorage không an toàn cho token, cách dùng Keychain/Keystore và không nhét bí mật vào mã client.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/react-native-course" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Coursera — React Native (Học liệu chính thức trong FLM)</span><span class="lc-sub">Khoá học React Native trực tuyến được ghi thẳng trong giáo trình WDP301 (sylID 12037) của Đại học FPT.</span></span>
</a>
<a class="link-card" href="https://cheatsheetseries.owasp.org/cheatsheets/REST_Security_Cheat_Sheet.html" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">OWASP REST Security Cheat Sheet</span><span class="lc-sub">Danh mục chuẩn bảo mật cho một REST API phục vụ nhiều loại client (JWT, HTTPS, kiểm tra đầu vào, kiểm soát truy cập).</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — 🧪 Lab 5 + 🛠 Project Milestone 5: Core Feature & Test Suite|||5.4 — 🧪 Lab chương 5 + 🛠 Mốc dự án 5: Tính năng lõi & Bộ test",
      slug: "wdp301-d5-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp thực chiến Chương 5: kiểm toán và sửa 12 lỗi tính năng lõi tương tranh, bộ test node:test, ma trận truy vết RTM, nhật ký bug GitLab và gói shared Web/React Native cho Nhóm G07, chấm rubric 10 điểm và đóng gói Mốc dự án 5.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 &middot; Chapter 5 &middot; Lab 5.4 &amp; Project Milestone 5 &middot; Iteration 2–3 (FLM Sessions 19–42)</span>
<h2>Rescue a concurrency-broken core feature, ship a real test suite, and unite Web &amp; React Native on one API</h2>
<p class="lead">A CRUD-only capstone looks forgettable during a 45-minute panel demo, and an untested core feature collapses the moment a lecturer clicks twice or opens two browser tabs. In this lab, you audit and repair <strong>12 real defects</strong> across Team G07's CourtBook core booking engine, automated <code>node:test</code> suite, Requirement Traceability Matrix (RTM), GitLab Bug Log workflow, and shared Web/React Native client package — then package <strong>Project Milestone 5</strong> for the topic you registered in Lesson 0.7.</p>

<h3>1. Real-world scenario: 48 hours before the Iteration 3 Core Feature &amp; Testing review</h3>
<p>Think of shipping a team capstone's core feature like opening the box office for a sold-out badminton tournament. If two cashiers glance at a paper notebook at the same millisecond and both see Court A1 at 18:00 empty, both tear off a ticket and hand it to two different players — chaos starts the moment both players walk onto the court. Worse still, if nobody wrote a checklist of edge cases, nobody logged bugs with steps to reproduce, and the mobile app tries to call <code>localhost</code> inside an Android emulator over spotty gymnasium Wi-Fi, your 45-minute review turns into an awkward debugging session in front of the grading panel.</p>
<p>This lab synthesizes all three pillars of <strong>Chapter 5</strong> — combining the concurrency-safe "gem" core feature from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Lesson 5.1</a>, the self-testing pyramid, <code>node:test</code> unit/API tests, RTM traceability, GitLab Bug Log, and daily Git branch integration from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>, and the shared pure-JavaScript package (<code>packages/shared/</code>), dual Web/Mobile auth, <code>expo-secure-store</code>, and flaky-network <code>Idempotency-Key</code> design from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a>. It maps directly to <strong>FLM Sessions 19–42</strong> (<strong>CONSTRUCTION Phase — Iteration 2–3</strong>: design, code, self-test, integrate) and bridges into <strong>Final Iteration (Sessions 43–52, CLOSING Phase)</strong> of FPT University syllabus <strong>sylID 12037</strong> (Decision 1286/QD-DHFPT, 22/11/2024). It directly builds <strong>CLO2</strong> (layered modular design decoupled from UI and database), <strong>CLO3</strong> (end-to-end MERN and multi-client engineering), <strong>CLO4</strong> (professional test/bug/Git discipline), and <strong>CLO5</strong> (confident defense presentation), preparing you for constructive questions <strong>CQ4.3</strong> (folder/package layout), <strong>CQ6.2</strong> (business rules per screen), <strong>CQ7.1</strong> (demo-ready screens), <strong>CQ7.2</strong> (required code modules), and <strong>CQ7.3</strong> (cross-screen and Web/Mobile integration defects). Note: keep routine iteration reviews distinct from the official On-going Assessment 2/3 grading dates (20% each, 45 minutes per team, 180 rated LOC per student per iteration; Final Presentation 40%, 45 minutes per team, 720 rated LOC — ask your lecturer for your class's exact grading dates and LOC conversion table).</p>
<p>Continuing our lab storyline from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Lab 1</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Lab 2</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Lab 3</a>, and <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4</a>, you step in as technical reviewer for <strong>Team G07 — CourtBook</strong> (Campus Badminton Court Booking — deliberately separate from the 6 suggested topics in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a> so you practice every engineering move without copying answers for your own project). Forty-eight hours before review day, their "gem" booking feature looks fine when one developer clicks slowly on <code>localhost</code>, yet collapses under stress: two concurrent requests double-book Court A1, players book 3+ slots a day and cancel 5 minutes before match time, Player B cancels Player A's booking, the RTM skips two Use Cases, developers self-close GitLab bugs before QA retests, and the React Native client breaks on Android Emulator and creates duplicate errors on flaky Wi-Fi.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d5-4-lab-a1.webp" alt="Three-pillar Chapter 5 lab overview diagram connecting the concurrency-safe core feature gem, automated testing with traceability and Git integration, and the shared Web and React Native client package through an automated verification gate into Project Milestone 5"></p>

<p>Before walking through Pillar 3 below, keep one simple definition in mind — <strong>what does "idempotent" mean?</strong> <em>An operation is idempotent if sending the exact same request multiple times produces the exact same single result as sending it once</em> (so when mobile Wi-Fi drops and the app retries a booking, the server creates one booking instead of duplicates or false errors).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Pillar 1 &middot; Lesson 5.1</span><span class="lz-t">The Concurrency-Safe "Gem"</span><span class="lz-d">Enforce <code>BR-01..BR-05</code>: injected clock <code>nowMs</code>, 30-min lead time, peak-hour surcharge, atomic unique slot lock (<code>E11000</code> &rarr; <code>409</code>), daily quota, 120-min cancel rule, and Anti-IDOR (Checks 1–4).</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 2 &middot; Lesson 5.2</span><span class="lz-t">Tests, RTM, Bug Log &amp; Git Gate</span><span class="lz-d">Real <code>node:test</code> unit + in-process API tests with <code>Promise.allSettled</code>, gap-free <code>TC &harr; UC &harr; BR</code> RTM, strict QA-retest GitLab Bug workflow, and daily branch merges gated by tests (Checks 5–7 + Git demo).</span></div>
  <div class="lz-step"><span class="lz-k">Pillar 3 &middot; Lesson 5.3</span><span class="lz-t">Shared Web &amp; React Native Client</span><span class="lz-d">Pure-JS <code>packages/shared/</code>, Android <code>10.0.2.2</code> &amp; physical-device env guard, <code>X-Client-Platform</code> dual auth, <code>AbortController</code> timeout, selective retry, and SHA-256 <code>Idempotency-Key</code> (Checks 8–12).</span></div>
  <div class="lz-step"><span class="lz-k">Milestone 5</span><span class="lz-t">Apply to Your Topic</span><span class="lz-d">Transfer the same core-feature proofs, automated suite, RTM, Bug Log, and optional mobile ADR into your Lesson 0.7 project (tag <code>m5-core-feature-tests-v1.0</code>).</span></div>
</div>

<p class="note-ct"><strong>Prerequisite &amp; deep-dive links:</strong> Testing foundations were introduced in <a href="/academy/courses/software-testing">SWT301</a> and mobile UI basics in <a href="/academy/courses/multiplatform-mobile-app-development">MMA301</a> (plus the optional extension notes in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-8-1-advanced">Lesson 8.1</a>). To go deeper for OJT and full-time interviews, pair this lab with <a href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan">Testing 1.4 (Boundary &amp; Pure Function Tests)</a>, <a href="/courses/testing/learn?lessonSlug=tst-2-2-thoi-gian">Testing 2.2 (Controlling Time &amp; UTC+7)</a>, <a href="/courses/testing/learn?lessonSlug=tst-5-1-supertest">Testing 5.1 (In-Process HTTP API Tests)</a>, <a href="/courses/react-native/learn?lessonSlug=rn-5-2-securestore">React Native 5.2 (SecureStore)</a>, <a href="/courses/react-native/learn?lessonSlug=rn-5-4-offline-tinh-huong">React Native 5.4 (Designing for Flaky Networks)</a>, and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Agile Teamwork 7.1 (Devs &amp; Testers)</a>.</p>

<h3>2. Lab requirements: 6 tasks to repair all 12 Chapter 5 defects</h3>
<p>Before inspecting the broken code, trace the complete end-to-end path of Team G07's core feature — from both a React browser tab and a React Native phone screen, through <code>packages/shared/</code>, into Express 5's idempotency and business-rule pipeline, and down to the atomic unique index:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Web or Mobile Client</span><span class="lz-d">Calls <code>packages/shared/</code>: resolves platform URL (<code>localhost</code> vs <code>10.0.2.2</code> vs env), attaches <code>X-Client-Platform</code> and <code>Idempotency-Key</code>, sets <code>AbortController</code> timeout.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Auth &amp; Idempotency Gate</span><span class="lz-d">Express verifies JWT (never trusting <code>body.playerId</code>) and hashes the request with SHA-256: identical retry replays <code>201</code>, mismatched payload returns <code>409 IDEMPOTENCY_CONFLICT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Pure Business Rules</span><span class="lz-d">Validates <code>BR-02</code> (injected <code>nowMs</code>, &ge; 30-min lead time, peak-hour +20%) cleanly decoupled from DB internals before entering the write path.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Atomic Quota &amp; Slot Lock</span><span class="lz-d">Enforces <code>BR-03</code> daily quota (&le; 2 active/day) and partial unique key <code>(courtId, slotStartIso)</code> in one atomic step (no <code>await</code> gap); duplicate key <code>11000</code> maps to <code>409 SLOT_CONFLICT</code>; cancelling releases the lock.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Automated Test &amp; Git Gate</span><span class="lz-d">Every branch runs <code>node --test</code> (unit + in-process API + <code>Promise.allSettled</code> race) and RTM checks before merging into <code>main</code>.</span></div>
</div>

<p>Your task is to repair all <strong>12 failing audit checks</strong> for Team G07 across these <strong>6 numbered objectives</strong>:</p>
<ol>
  <li><strong>Make pure booking rules deterministic &amp; boundary-exact (Check 1 — CQ6.2):</strong>
    <ul>
      <li>Replace <code>Date.now()</code> with an injected <code>nowMs</code> parameter in <code>isLeadTimeValid(dateStr, timeStr, nowMs, 30)</code>; enforce <code>&gt;= 30</code> minutes (so exactly 30 min passes and 29 min fails) and block calendar-overflow dates such as <code>2030-02-30</code>.</li>
      <li>Add the peak-hour surcharge rule in <code>calculateCourtPrice()</code>: slots starting between <code>17:00</code> and <code>20:59</code> GMT+7 add <code>+20%</code> (e.g., 120,000 VND/h at <code>18:00</code> for 60 min = <code>144000</code>).</li>
    </ul>
  </li>
  <li><strong>Eliminate the double-booking race condition &amp; enforce booking lifecycle + Anti-IDOR (Checks 2, 3, 4 — CQ6.2, CQ7.2):</strong>
    <ul>
      <li>Replace the racy check-then-insert with an atomic active-slot index simulating MongoDB's Partial Unique Index (throwing <code>code: 11000</code> translated to <code>409 SLOT_CONFLICT</code>). When a booking is cancelled, remove it from the active index so the slot can be rebooked immediately (<code>BR-01</code>).</li>
      <li>Enforce <code>BR-03</code> (max 2 active <code>PENDING</code>/<code>CONFIRMED</code> bookings per player per day &rarr; 3rd returns <code>409 DAILY_QUOTA_EXCEEDED</code>) <strong>atomically with the insert</strong> — never place an <code>await</code> between counting and writing, or 3 parallel requests for 3 different slots will all see <code>count=0</code> and bypass the limit (in real MongoDB, update a <code>{ playerId, slotDate }</code> counter document atomically with conditional <code>$inc</code> where <code>count &lt; 2</code>, or use a replica-set transaction). Also enforce <code>BR-04</code> (<code>PLAYER</code> must cancel &ge; 120 min ahead, else <code>422 TOO_LATE_TO_CANCEL</code>; <code>STAFF</code>/<code>ADMIN</code> may cancel anytime; cancelling a <code>COMPLETED</code>/<code>CANCELLED</code> booking returns <code>409 INVALID_STATUS_TRANSITION</code>).</li>
      <li>Enforce <code>BR-05</code>: always take <code>playerId = req.user.sub</code> (ignore <code>req.body.playerId</code>) and check <strong>ownership/role (<code>403 FORBIDDEN</code>) BEFORE status transitions (<code>409</code>) and the 120-min cutoff (<code>422</code>)</strong> so Player B attempting to cancel Player A's <code>COMPLETED</code> booking cannot infer its status (in strict production APIs, you can also return <code>404 Not Found</code> for another user's resource to hide even the ID's existence).</li>
    </ul>
  </li>
  <li><strong>Fix test discipline, RTM traceability, and GitLab Bug Log workflow (Checks 5, 6, 7 — CQ7.2, CLO4):</strong>
    <ul>
      <li>Ensure tests inject fixed clocks, fire real concurrent requests with <code>Promise.allSettled</code>, never swallow failed assertions, and run Express in-process without needing an open socket port.</li>
      <li>Expand the Test Case set to cover 100% of <code>UC-03..UC-06</code> and <code>BR-01..BR-06</code>, and implement a real <code>auditRtm()</code> detector that surfaces any uncovered Use Case or Business Rule.</li>
      <li>Fix the GitLab Bug template &amp; workflow validator: require &ge; 2 concrete reproduction steps, explicit <code>Expected</code> vs <code>Actual</code>, separate <code>Severity</code> and <code>Priority</code>, forbid auto-closing bugs with <code>Closes #id</code> / <code>Fixes #id</code> in MR descriptions (use <code>Related to #id</code> + <code>status::ready-for-retest</code>), and allow only the QA reporter to close after retesting PASS.</li>
    </ul>
  </li>
  <li><strong>Unite Web &amp; React Native on a pure-JS <code>packages/shared/</code> package (Checks 8 &amp; 9 — CQ4.3, CQ7.3):</strong>
    <ul>
      <li>Fix <code>resolveApiBaseUrl()</code> to return <code>http://10.0.2.2:&lt;PORT&gt;/api/v1</code> on Android Emulator, <code>http://localhost:&lt;PORT&gt;/api/v1</code> on Web / iOS Simulator, and throw a clear configuration error on a physical phone when <code>EXPO_PUBLIC_API_BASE_URL</code> is empty.</li>
      <li>Remove direct browser <code>window.localStorage</code> coupling from <code>packages/shared/</code> by injecting a <code>tokenStorage</code> adapter (RAM on Web, <code>expo-secure-store</code> on Mobile). Support dual auth mode via <code>X-Client-Platform: web|mobile</code>: Web receives an <code>HttpOnly</code> cookie (no JSON refresh token); Mobile receives JSON refresh tokens and rotates them cleanly on <code>401</code>.</li>
    </ul>
  </li>
  <li><strong>Add <code>AbortController</code> timeout, safe selective retry, and SHA-256 <code>Idempotency-Key</code> (Checks 10, 11, 12 — CQ7.3):</strong>
    <ul>
      <li>Abort hung requests with <code>AbortController</code> after <code>timeoutMs</code>. Allow automatic network-error retries ONLY for idempotent <code>GET</code> or <code>POST</code> requests carrying an explicit <code>Idempotency-Key</code> (never blindly retry keyless <code>POST /bookings</code>).</li>
      <li>On the Express server, scope each <code>Idempotency-Key</code> per authenticated user and store a SHA-256 hash of <code>(userId, method, path, body)</code>. If a flaky mobile client retries after server commit with the same key and identical payload, replay the exact cached <code>201</code> response (with header <code>X-Idempotent-Replay: true</code>); if the same key is reused with a different court/slot/duration, return <code>409 IDEMPOTENCY_CONFLICT</code>.</li>
    </ul>
  </li>
  <li><strong>Prove everything with a real <code>node:test</code> suite and a test-gated Git branch merge workflow:</strong>
    <ul>
      <li>Run <code>03-bo-test-node-test.mjs</code> (8 automated tests covering unit, API, 2-player same-slot race, 1-player 3-slot concurrent quota race, Anti-IDOR order, and mobile idempotency) and <code>04-tich-hop-nhanh-va-cong-test.sh</code> (two developers integrating small daily feature branches gated by <code>node --test</code> before tagging <code>m5-core-feature-tests-v1.0</code>).</li>
    </ul>
  </li>
</ol>

<p><strong>Quick CQ7.3 troubleshooting table for Chapter 5 integration &amp; testing bugs:</strong></p>
<table>
  <thead>
    <tr><th>Symptom during Testing or Mobile Demo</th><th>Root Cause</th><th>Exact Engineering Fix</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Unit test passes in December, fails in January (or fails on teammate's laptop)</strong></td><td>Rule function calls <code>Date.now()</code> directly or parses naive strings without <code>+07:00</code>.</td><td>Inject <code>nowMs</code> as an explicit argument and parse Vietnam dates strictly with <code>+07:00</code> + calendar-overflow checks.</td></tr>
    <tr><td><strong>Concurrency test passes even WITHOUT a unique index</strong></td><td>Test used sequential <code>await book(); await book();</code> instead of launching both requests together.</td><td>Launch both Promises before awaiting using <code>Promise.allSettled([req1, req2])</code> and assert sorted statuses equal <code>[201, 409]</code>.</td></tr>
    <tr><td><strong>Android Emulator throws <code>Network request failed</code> while Web works</strong></td><td>Mobile client called <code>http://localhost:19966</code>, which points to the Android emulator itself, not the host laptop.</td><td>Use <code>resolveApiBaseUrl()</code>: <code>10.0.2.2</code> for Android Emulator, <code>localhost</code> for iOS Simulator, and <code>EXPO_PUBLIC_API_BASE_URL</code> (or <code>adb reverse</code> on Android USB) for physical phones.</td></tr>
    <tr><td><strong>User taps "Book" in an elevator &rarr; sees error "Slot already booked" even though THEY got the slot</strong></td><td>Server committed the booking, response dropped on flaky Wi-Fi, client retried <code>POST /bookings</code> without server <code>Idempotency-Key</code> replay.</td><td>Generate one <code>Idempotency-Key</code> per booking attempt on the client; server caches <code>{ payloadHash, status, body }</code> to replay <code>201</code> on identical retry and return <code>409 IDEMPOTENCY_CONFLICT</code> on payload mismatch.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Relying on an in-memory <code>Map</code> test as proof of production concurrency, or writing "false-positive" tests that pass even when code is broken.</strong> Two traps fool student teams right before On-going Assessment 3. First, an in-memory repository in Node.js proves your <em>service logic</em> translates error code <code>11000</code> into <code>409 SLOT_CONFLICT</code> cleanly, and runs fast without MongoDB — but in real deployment, true cross-request exclusivity is guaranteed by MongoDB's <strong>Partial Unique Index</strong> on <code>{ courtId: 1, slotStartIso: 1 }</code> with <code>partialFilterExpression: { status: { &#36;in: ['PENDING', 'CONFIRMED'] } }</code> (<strong>requires MongoDB &ge; 6.0</strong> — current MongoDB Atlas satisfies this; on older MongoDB &lt; 6.0, store a boolean field <code>isActive: true</code> and filter with equality <code>{ isActive: true }</code> or <code>$exists</code> instead of <code>$in</code>). Always verify that real index on MongoDB Atlas or local MongoDB before your final presentation. Second, wrapping an assertion inside <code>try { ... } catch {}</code> without re-throwing (or forgetting <code>await</code> on an async test) makes a test stay green forever even if every rule is broken — always verify a new test fails (RED) against buggy code before marking it GREEN.</p></div>

<h3>3. Starter code &amp; running the auditor to see all 12 red failures locally</h3>
<p>Below is Team G07's buggy starter file (<code>chay/wdp301-d5-4-lab/core-feature.loi.mjs</code>). Every defect inside mirrors a real mistake student teams make in Iteration 2–3. Read through it and map each bug to the 12 audit checks:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d5-4-lab/core-feature.loi.mjs (Starter code with 12 intentional defects)</span>
import express from 'express';
import jwt from 'jsonwebtoken';

const ACCESS_SECRET = 'courtbook-g07-ch5-access-demo-only';
const REFRESH_SECRET = 'courtbook-g07-ch5-refresh-demo-only';

<span class="tok-comment">// BUG 1: Direct Date.now(), strict &gt; 30 rejects exact 30m boundary, missing +20% peak surcharge</span>
export function isLeadTimeValidBuggy(dateStr, timeStr) {
  const slotMs = Date.parse(&#96;&#36;{dateStr}T&#36;{timeStr}:00+07:00&#96;);
  const diffMinutes = (slotMs - Date.now()) / 60000;
  return diffMinutes &gt; 30;
}
export function calculateCourtPriceBuggy(pricePerHour, _startTimeVn, durationMinutes) {
  return Math.round((pricePerHour * durationMinutes) / 60);
}

<span class="tok-comment">// BUG 5, 6, 7: Broken test discipline, blind RTM auditor, and unsafe dev-closes-bug workflow</span>
export const testDisciplineManifestBuggy = {
  usesInjectedClock: false, concurrencyUsesPromiseAllSettled: false,
  swallowsAssertionError: true, apiTestRunsInProcessWithoutPort: false,
};
export const rtmDatasetBuggy = {
  useCases: ['UC-03', 'UC-04', 'UC-05', 'UC-06'],
  businessRules: ['BR-01', 'BR-02', 'BR-03', 'BR-04', 'BR-05', 'BR-06'],
  testCases: [
    { id: 'TC-01', uc: 'UC-03', brs: ['BR-01', 'BR-02'] },
    { id: 'TC-02', uc: 'UC-04', brs: ['BR-03', 'BR-05'] },
  ],
};
export function auditRtmBuggy() { return { uncoveredUcs: [], uncoveredBrs: [], ok: true }; }
export const bugWorkflowBuggy = {
  ticket: { id: '#58', title: 'Dat san bi loi', reproductionSteps: [], expected: '', actual: 'Man hinh bao loi', severity: null, priority: 'HIGH' },
  mrDescription: 'Fixes #58 — Da sua xong', closedByRole: 'DEV', retestedBeforeClose: false,
};
export function validateBugWorkflowBuggy() { return { ok: true, issues: [] }; }

<span class="tok-comment">// BUG 8, 9, 10: Hardcoded localhost for Android, browser global coupling, blind POST retry, no timeout</span>
export function resolveApiBaseUrlBuggy({ port = 19966 } = {}) { return &#96;http://localhost:&#36;{port}/api/v1&#96;; }
export function createSharedApiClientBuggy({ baseUrl, tokenStorage, fetchImpl }) {
  const browserStorage = (typeof globalThis.window !== 'undefined' &amp;&amp; globalThis.window?.localStorage) || {
    _m: new Map(), getItem(k) { return this._m.get(k) ?? null; }, setItem(k, v) { this._m.set(k, v); },
  };
  let accessToken = null;
  return {
    usesBrowserGlobalDirectly: true,
    async request(path, { method = 'GET', body, idempotencyKey } = {}) {
      const token = accessToken || (await tokenStorage?.getAccessToken?.());
      const headers = { 'content-type': 'application/json' };
      if (token) headers.authorization = &#96;Bearer &#36;{token}&#96;;
      if (idempotencyKey) headers['idempotency-key'] = idempotencyKey;
      let lastErr;
      for (let attempt = 0; attempt &lt; 2; attempt++) {
        try {
          const res = await fetchImpl(&#96;&#36;{baseUrl}&#36;{path}&#96;, { method, headers, body: body ? JSON.stringify(body) : undefined });
          const data = await res.json();
          if (res.status === 401 &amp;&amp; path !== '/auth/login') {
            const rr = await fetchImpl(&#96;&#36;{baseUrl}/auth/refresh&#96;, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ refreshToken: browserStorage.getItem('rt') }) });
            if (rr.ok) { accessToken = (await rr.json()).data?.accessToken || null; continue; }
          }
          return { status: res.status, data, attempts: attempt + 1 };
        } catch (err) { lastErr = err; }
      }
      throw lastErr;
    },
  };
}

<span class="tok-comment">// BUG 2, 3, 4, 11, 12: Racy check-then-insert, no quota/120m/lifecycle, IDOR open, ignores Idempotency-Key</span>
export function createBuggyCourtBookApp({ nowMs = Date.parse('2030-06-15T10:00:00+07:00') } = {}) {
  const app = express(); app.use(express.json());
  const bookings = [{ id: 'bk-done-1', courtId: 'crt-01', playerId: 'u-player-a', slotDate: '2030-06-14', slotTime: '18:00', slotStartIso: '2030-06-14T11:00:00.000Z', durationMinutes: 60, totalPrice: 144000, status: 'COMPLETED' }];
  let seq = 1;
  <span class="tok-comment">// ... (auth routes omitted for brevity; see full file chay/wdp301-d5-4-lab/core-feature.loi.mjs)</span>
  app.post('/api/v1/bookings', requireAuth, async (req, res) =&gt; {
    const { courtId, slotDate, slotTime, durationMinutes = 60 } = req.body || {};
    const slotStartIso = new Date(&#96;&#36;{slotDate}T&#36;{slotTime}:00+07:00&#96;).toISOString();
    const existing = bookings.find((b) =&gt; b.courtId === courtId &amp;&amp; b.slotStartIso === slotStartIso);
    await new Promise((r) =&gt; setTimeout(r, 5)); <span class="tok-comment">// Race window! Both concurrent requests pass!</span>
    if (existing) return res.status(409).json({ success: false, error: { code: 'SLOT_CONFLICT', message: 'Slot taken', details: [] } });
    const booking = { id: &#96;bk-&#36;{seq++}&#96;, courtId, playerId: req.body.playerId || req.user.sub, slotDate, slotTime, slotStartIso, durationMinutes, totalPrice: calculateCourtPriceBuggy(120000, slotTime, durationMinutes), status: 'CONFIRMED', createdAt: new Date(nowMs).toISOString() };
    bookings.push(booking);
    return res.status(201).json({ success: true, data: booking });
  });
  app.patch('/api/v1/bookings/:id/cancel', requireAuth, (req, res) =&gt; {
    const b = bookings.find((x) =&gt; x.id === req.params.id);
    if (!b) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found', details: [] } });
    b.status = 'CANCELLED'; <span class="tok-comment">// No IDOR check, no 120-min cutoff, allows cancelling COMPLETED!</span>
    return res.status(200).json({ success: true, data: b });
  });
  return { app, bookings };
}</code></pre>

<p>Run the 12-point automated auditor on the starter code (<code>node chay/wdp301-d5-4-lab/01-kiem-toan-ban-loi.mjs</code>) and inspect every single red failure — real output captured verbatim:</p>

<div class="out">=== KIEM TOAN CHUONG 5 (COURTBOOK NHOM G07): BAN KHOI DAU (CHUA SUA) ===
[FAIL] #01 BR-02: Tiem nowMs, moc bien 30p &amp; gia gio vang +20% -&gt; args=2, 30p=true, 29p=true, peak=120000, normal=120000
[FAIL] #02 BR-01: Chong trung tuong tranh (201+409) &amp; mo lai slot khi huy -&gt; race=[201,201], code=none, rebook=409
[FAIL] #03 BR-03 &amp; BR-04: Han muc 2 don/ngay (ke ca tuong tranh), moc huy 120p &amp; chan huy COMPLETED -&gt; quota3rd=201(none), quotaRace=[201,201,201], cancel119m=200, cancelDone=200
[FAIL] #04 BR-05: Lay playerId tu JWT &amp; chan IDOR huy don nguoi khac (403 truoc trang thai) -&gt; owner=u-player-a, idorCancel=200, idorCompleted=200
[FAIL] #05 Ky luat bo test: dong ho tiem, Promise.allSettled, khong xanh gia -&gt; clock=false, allSettled=false, swallow=true
[FAIL] #06 RTM Truy vet TC &lt;-&gt; UC &lt;-&gt; BR phu 100% &amp; tu bat lo hong -&gt; datasetOk=true, detectorCaughtUcs=0, detectorCaughtBrs=0
[FAIL] #07 GitLab Bug Log: du buoc tai hien, tach Severity/Priority, QA dong sau retest -&gt; workflowOk=true, probeCaught=0
[FAIL] #08 packages/shared URL resolver: Android 10.0.2.2 &amp; ep env cho may that -&gt; android=http://localhost:19966/api/v1, physicalGuard=false
[FAIL] #09 Shared adapter khong dung localStorage + Dual Auth Web cookie / Mobile JSON -&gt; webCookieOnly=false, mobileJson=true, refreshedBooking=401
[FAIL] #10 AbortController timeout &amp; CAM retry POST khi khong co Idempotency-Key -&gt; hangAborted=false, postNoKeyAttempts=2
[FAIL] #11 BR-06: Mang rot sau khi server luu -&gt; retry voi Idempotency-Key tra lai 201 -&gt; status=409, attempts=2, bookingId=none
[FAIL] #12 BR-06: Tai su dung Idempotency-Key voi payload khac -&gt; 409 IDEMPOTENCY_CONFLICT -&gt; status=201, code=none
TONG KET: 0/12 PASS (12 FAIL)</div>

<div class="callout danger"><p><strong>Attacker &amp; Real-World Incident Perspective — How these 12 bugs get exploited in production:</strong></p>
<ul>
  <li><strong>Double-booking &amp; Quota Bypass via Race Conditions:</strong> An attacker (or two eager players at 18:00) fires 5 parallel requests using <code>Promise.all</code> or a browser script. Without an atomic unique constraint, the server passes the check for all requests before writing — creating double-booked courts and bypassing the 2-bookings/day limit.</li>
  <li><strong>Body Spoofing &amp; IDOR Sabotage (<code>BR-05</code>):</strong> Because the buggy endpoint trusts <code>req.body.playerId</code> and never checks <code>booking.playerId === req.user.sub</code>, a malicious player can book courts under a rival's account (exhausting their quota) or send <code>PATCH /api/v1/bookings/bk-1/cancel</code> to cancel everyone else's prime-time courts.</li>
  <li><strong>Plaintext Token Theft on Mobile &amp; Silent Mis-Booking on Retry:</strong> Storing refresh tokens in unencrypted <code>AsyncStorage</code> (instead of OS Keychain/Keystore via <code>expo-secure-store</code>) exposes sessions on rooted/compromised devices. Meanwhile, blindly retrying keyless <code>POST</code> requests — or failing to hash the payload alongside <code>Idempotency-Key</code> — either charges/books twice or silently returns the wrong court booking when a user changes their selection!</li>
</ul></div>

<h3>4. Three-tier hints — open the next tier only when stuck</h3>
<p>Try repairing the 12 defects yourself first. Read Tier 1 if you need direction, Tier 2 to pinpoint the exact trap, and Tier 3 only when you are stuck on implementation details:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 1 &middot; Direction</span><span class="lz-v">Split code into 3 clean modules: pure shared utilities &amp; client (<code>shared.chuan.mjs</code>), pure server business rules (<code>booking-rules.chuan.mjs</code>), and a thin Express 5 router + atomic repository (<code>backend.chuan.mjs</code>). Keep <code>rtm-and-bugs.chuan.mjs</code> strictly declarative so every uncovered UC/BR or premature <code>Closes #id</code> is caught automatically.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 &middot; Pinpoint the Traps</span><span class="lz-v">Check #01 fails because <code>Date.now()</code> shifts as real time passes; add <code>nowMs</code> as the 3rd parameter and use <code>&gt;=</code>. Checks #02/#03 fail whenever <code>await</code> sits between checking and inserting — keep BOTH the daily quota check (<code>BR-03</code>) and the unique slot check (<code>BR-01</code>) synchronous inside <code>repo.insertAtomic()</code>, and delete the slot key inside <code>repo.cancel()</code>. Check #04 must verify ownership (<code>403</code>) BEFORE checking <code>COMPLETED</code> status (<code>409</code>). Checks #11/#12 need a <code>Map</code> keyed by <code>&#96;&#36;{actorId}::&#36;{idemKey}&#96;</code> storing a SHA-256 <code>payloadHash</code>: reserve <code>state: 'in-progress'</code> BEFORE writing, then store <code>{ state: 'completed', payloadHash, status, body }</code> after insert.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 3 &middot; Near Solution</span><span class="lz-v">In <code>createSharedApiClient()</code>, allow retry ONLY when <code>upperMethod === 'GET' || (upperMethod === 'POST' &amp;&amp; Boolean(idempotencyKey))</code>, wrap <code>fetchImpl</code> in an <code>AbortController</code> + <code>setTimeout</code> (always <code>clearTimeout</code> in <code>finally</code>), and send <code>x-client-platform: platform</code> on every request so <code>/auth/login</code> and <code>/auth/refresh</code> return an <code>HttpOnly</code> cookie for Web and rotated JSON tokens for Mobile.</span></div>
</div>

<h3>5. Grading rubric (10-point scale) — self-grade like your lecturer</h3>
<p>Before peeking at the reference solution or tagging Milestone 5, score your work honestly using this 10-point rubric. Note: this rubric is for self-checking Lab 5; official On-going Assessment 2/3 grading criteria and rated LOC conversion rules are set by your class lecturer.</p>

<table>
  <thead>
    <tr><th>Criterion</th><th>Max</th><th>Full Marks</th><th>Partial</th><th>Not Met (0)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. Concurrency-Safe "Gem" &amp; Rules (Checks 1–4)</strong></td><td>2.5</td><td>All <code>BR-01..BR-05</code> pass: injected <code>nowMs</code>, peak surcharge, atomic unique lock (<code>11000</code> &rarr; <code>409</code>) + cancel re-opens slot, 2/day quota, 120m cancel, Anti-IDOR <code>403</code>.</td><td>Happy path works, but misses 1–2 boundaries (e.g., 119m cancel or rebook after cancel).</td><td>Double-booking still happens under <code>Promise.allSettled</code> or IDOR remains open.</td></tr>
    <tr><td><strong>2. Automated <code>node:test</code> Suite (Check 5 + Demo 03)</strong></td><td>2.0</td><td>Unit + in-process API + true <code>Promise.allSettled</code> concurrency tests all pass cleanly with zero flaky <code>Date.now()</code> and zero swallowed assertions.</td><td>Only unit tests exist, or concurrency is tested sequentially.</td><td>No runnable automated tests or false-positive tests.</td></tr>
    <tr><td><strong>3. RTM Traceability &amp; GitLab Bug Workflow (Checks 6–7)</strong></td><td>1.5</td><td>100% <code>TC &harr; UC &harr; BR</code> coverage with working gap detector; Bug template has steps/expected/actual + separate Severity/Priority; QA closes after retest (<code>Related to #id</code>).</td><td>Test cases written without UC/BR links, or Severity and Priority merged.</td><td>Missing RTM and GitLab Bug Log.</td></tr>
    <tr><td><strong>4. Shared Web/Mobile Package &amp; Idempotency (Checks 8–12)</strong></td><td>2.5</td><td>Pure-JS <code>packages/shared/</code>, Android <code>10.0.2.2</code> + physical env guard, dual Web/Mobile auth, <code>AbortController</code> timeout, selective retry, and SHA-256 <code>Idempotency-Key</code> replay/conflict.</td><td>URL resolver and dual auth work, but retry/idempotency hash check is missing.</td><td>Hardcodes <code>localhost</code>/<code>localStorage</code> or retries keyless <code>POST</code> blindly.</td></tr>
    <tr><td><strong>5. Daily Git Integration &amp; Milestone 5 Package (Demo 04)</strong></td><td>1.5</td><td>Small feature branches merged cleanly after passing <code>node --test</code>, Milestone 5 dossier updated on OneDrive, and tag <code>m5-core-feature-tests-v1.0</code> pushed to GitLab.</td><td>Code works on one giant branch without test gate or tag.</td><td>Big-bang merge right before deadline with no dossier.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Trap — Reusing one static <code>Idempotency-Key</code> across a form edit, ignoring in-flight retries, or letting a developer auto-close a Bug with <code>Closes #58</code> in a Merge Request.</strong> Three subtle failures hurt Iteration 3 scores. First, if your React/React Native booking screen generates an <code>Idempotency-Key</code> once on mount and never regenerates it when the user edits <code>courtId</code> or <code>slotTime</code>, the second submit hits <code>409 IDEMPOTENCY_CONFLICT</code> — always tie the key to one submission payload and mint a fresh UUID whenever inputs change or after a successful <code>201</code>. Second, replaying <code>201</code> only works when the first request has <em>already finished saving</em>: if the client times out and retries while the first request is still running, storing the key only after insert lets the retry miss the cache and hit a false <code>409 SLOT_CONFLICT</code> — always reserve the key in an <code>in-progress</code> state before writing and return <code>409</code> (<code>IDEMPOTENCY_IN_PROGRESS</code>) or <code>425 Too Early</code> advising a short retry. Third, putting <code>Closes #58</code> inside a GitLab Merge Request automatically closes the bug the moment the MR merges, before anyone tests it on the integrated branch; use <code>Related to #58</code> + label <code>status::ready-for-retest</code> so the QA / bug reporter verifies and closes it.</p></div>

<h3>6. 🛠 Project Milestone 5: Ship the Core Feature, Test Suite &amp; Multi-Client Package for Your Own Topic</h3>
<p>Now transfer all three pillars of Chapter 5 into the <strong>capstone topic you registered in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Lesson 0.7</a></strong> (building directly on your secured Express API from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Milestone 3</a> and React SPA from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Milestone 4</a>). Here is what Milestone 5 means for all 6 suggested topics plus Self-chosen Topic #7:</p>

<table>
  <thead>
    <tr><th>#</th><th>Your Registered Topic (Lesson 0.7)</th><th>Concurrency-Safe "Gem" Rule (Lesson 5.1)</th><th>Must-Have Automated Tests &amp; RTM (Lesson 5.2)</th><th>Shared Package &amp; Optional Mobile Slice (Lesson 5.3)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>Clinic Appointment Booking</strong> <em>(teaching sample)</em></td><td>Partial unique index on <code>(doctorId, slotStartIso)</code> for active statuses &rarr; <code>409</code>; 30m lead time, max 3 active appointments, 120m cancel cutoff.</td><td><code>node:test</code> unit + in-process API + <code>Promise.allSettled</code> race + Anti-IDOR + RTM covering <code>UC-03..UC-06</code>.</td><td><code>packages/shared/</code> date/price/API client; optional 4-screen Patient Expo app (Doctors, Book, My Appointments, Profile) with <code>Idempotency-Key</code>.</td></tr>
    <tr><td><strong>2</strong></td><td><strong>Event Ticket Sales</strong></td><td>Atomic stock decrement / unique seat hold <code>(eventId, seatCode)</code> &rarr; <code>409 SEAT_TAKEN</code> / <code>409 OUT_OF_STOCK</code>; max ticket quota per buyer.</td><td>Concurrent checkout race test (2 buyers for last seat/ticket), refund cutoff boundary test, RTM &amp; GitLab Bug Log.</td><td>Shared price/voucher calculator &amp; API client; optional Buyer/Staff QR check-in mobile client using <code>expo-secure-store</code>.</td></tr>
    <tr><td><strong>3</strong></td><td><strong>Homestay Room Booking</strong></td><td>Date-range overlap guard per room &rarr; <code>409 DATE_OVERLAP</code>; check-in &lt; check-out validation, weekend/peak pricing, cancellation policy boundary.</td><td>Boundary tests for adjacent vs overlapping stays (<code>checkOut === nextCheckIn</code> allowed!), concurrent booking test, Anti-IDOR.</td><td>Shared night-count &amp; GMT+7 date formatter; optional Guest mobile flow with flaky-network <code>Idempotency-Key</code> on booking submit.</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Internal Helpdesk / Ticket System</strong></td><td>Atomic agent claim lock (two agents claiming the same unassigned ticket &rarr; <code>1&times;200 + 1&times;409 ALREADY_ASSIGNED</code>) + strict ticket status transitions + SLA clock.</td><td>Injected-clock SLA deadline tests, concurrent claim test with <code>Promise.allSettled</code>, requester vs agent role/IDOR tests.</td><td>Shared SLA &amp; status transition helpers; optional Requester mobile screen to submit/track tickets with timeout + retry.</td></tr>
    <tr><td><strong>5</strong></td><td><strong>Mini E-Commerce Store</strong></td><td>Atomic stock check-and-decrement + single-use voucher lock &rarr; <code>409 INSUFFICIENT_STOCK</code> / <code>409 VOUCHER_USED</code>; order cancellation restores stock cleanly.</td><td>Two buyers racing for the last item in stock, voucher expiry boundary with <code>nowMs</code>, order ownership <code>403</code>, full RTM.</td><td>Shared cart total/VND formatter &amp; <code>Idempotency-Key</code> checkout client; optional Customer mobile catalog &amp; order tracking screens.</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Online Learning &amp; Quiz Platform</strong></td><td>Unique active enrollment + single-attempt/timed quiz submission lock &rarr; <code>409 ALREADY_SUBMITTED</code>; injected-clock deadline enforcement &amp; server-side grading.</td><td>Double-submit race test on quiz finish, 1-second late submission boundary test, instructor vs learner IDOR tests.</td><td>Shared score/timer formatter &amp; API client; optional Learner mobile quiz-taking screen resilient to brief Wi-Fi drops.</td></tr>
    <tr><td><strong>7</strong></td><td><strong>Self-Chosen Topic</strong></td><td>Pick 1 critical write operation where two simultaneous users could corrupt data; enforce atomically (<code>11000</code>/conditional update &rarr; <code>409</code>) + &ge; 4 business rules.</td><td>&ge; 6 <code>node:test</code> tests (pure rules + API + <code>Promise.allSettled</code> + IDOR), 100% RTM for core UCs/BRs, and &ge; 2 logged &amp; QA-retested GitLab bugs.</td><td>Extract pure logic into <code>packages/shared/</code> with URL resolver + <code>Idempotency-Key</code>; confirm with your lecturer whether a React Native slice is required.</td></tr>
  </tbody>
</table>

<p>Here are the <strong>5 concrete deliverables</strong> to package on GitLab and OneDrive for Project Milestone 5:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Concurrency-Safe Core Feature + Real MongoDB Index</div><div class="lz-nsub">Pure business rules separated from Express handlers, atomic unique/conditional guard returning <code>409</code> (never <code>500</code>), plus the real Partial Unique Index verified on MongoDB Atlas or local MongoDB.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Automated Test Suite (<code>npm test</code> via <code>node --test</code>)</div><div class="lz-nsub">Unit tests (BVA + injected <code>nowMs</code>), in-process API tests (happy/sad/boundary/IDOR), and at least 1 real <code>Promise.allSettled</code> concurrency test — all green in seconds.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Test Case Sheet, 100% Core RTM &amp; GitLab Bug Log</div><div class="lz-nsub">Placed in OneDrive <code>03_Logs/</code> (following your lecturer's <em>Guides &amp; Templates</em> layout), with zero uncovered core UCs/BRs and GitLab bug issues closed only by QA after retesting PASS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Shared Package <code>packages/shared/</code> + Multi-Client ADR</div><div class="lz-nsub">Pure-JS formatting/validation/API client supporting dual Web/Mobile auth, <code>AbortController</code> timeout, and SHA-256 <code>Idempotency-Key</code>; plus <code>ADR-05</code> in OneDrive <code>02_SDS/</code> documenting scope (and mobile slice if agreed with your lecturer).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Daily Integrated Git History &amp; Tag <code>m5-core-feature-tests-v1.0</code></div><div class="lz-nsub">Small feature branches merged frequently after passing <code>npm test</code>, clear individual commits/MRs supporting each student's rated LOC target (180/iteration, 720/Final — check class conversion table with lecturer).</div></div></div>
</div>

<ul>
  <li><strong>Team Mode (4–6 students per FLM):</strong> Split cleanly with GitLab scope labels: <code>scope::backend</code> owns the atomic repository + MongoDB Partial Unique Index + <code>Idempotency-Key</code> middleware; <code>scope::shared</code> owns pure rules + <code>packages/shared/</code> API client; <code>scope::web</code> &amp; <code>scope::mobile</code> wire UI error banners (<code>409</code>/<code>422</code>) and <code>expo-secure-store</code>; the QA/Tester lead owns the RTM, Test Cases, and retesting every Bug with <code>status::ready-for-retest</code>. Merge small branches daily so nobody hits a Big-Bang conflict in Iteration 3!</li>
  <li><strong>Solo Mode (studying alone):</strong> Rotate hats across 5 focused sessions — Day 1 Backend Engineer (core rules + atomic guard + MongoDB index), Day 2 Test Engineer (<code>node:test</code> unit + in-process API + <code>Promise.allSettled</code> race), Day 3 Shared/Mobile Architect (<code>packages/shared/</code> + <code>Idempotency-Key</code> + <code>ADR-05</code>), Day 4 QA Tester (RTM + intentionally log &amp; retest 2 real bugs on GitLab), Day 5 Release Lead (daily-style feature branches merged cleanly + tag <code>m5-core-feature-tests-v1.0</code>). Pair with <a href="/courses/du-an-mot-minh-5-vai">Solo Team Project: Run a 5-Role Software Project like a Company</a> to stay disciplined.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Done when (Milestone 5 sign-off criteria)</strong></p>
<ul>
  <li>Team G07's Chapter 5 auditor reports <strong>12/12 <code>[PASS]</code></strong>, <code>03-bo-test-node-test.mjs</code> passes <strong>8/8</strong> tests (including both the 2-player same-slot race and the 1-player 3-slot concurrent daily-quota race via <code>Promise.allSettled</code>), and <code>04-tich-hop-nhanh-va-cong-test.sh</code> completes clean daily merges + tag <code>m5-core-feature-tests-v1.0</code>.</li>
  <li>Your own project's core feature rejects concurrent duplicates with <code>409</code> (proven by both <code>Promise.allSettled</code> test and real MongoDB index), passes <code>npm test</code> with 0 failures, and achieves 100% RTM coverage for core UCs/BRs.</li>
  <li>OneDrive <code>02_SDS/</code> &amp; <code>03_Logs/</code> are updated, GitLab Bug Log shows proper QA retest closure, and tag <code>m5-core-feature-tests-v1.0</code> is pushed to your team's GitLab repo.</li>
</ul></div>

<h3>7. 🎯 Quick pre-submission check: 4 questions lecturers love to ask</h3>
<p>During a 45-minute On-going Assessment or Final Presentation, examiners deliberately probe the core feature, testing evidence, and multi-client architecture (<strong>CQ6.2</strong>, <strong>CQ7.1</strong>, <strong>CQ7.2</strong>, <strong>CQ7.3</strong>, <strong>CQ4.3</strong>). Practice these 4 answers out loud:</p>

<ol>
  <li><strong>Question 1 (CQ6.2 — Concurrency &amp; Business Rules):</strong> <em>"If two users click Book on the same slot at the exact same millisecond, how do you guarantee both do not succeed? What happens if one cancels?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "Checking with <code>findOne</code> before <code>create</code> has a race window. We enforce a MongoDB Partial Unique Index on <code>(courtId, slotStartIso)</code> filtered to active statuses <code>PENDING</code> and <code>CONFIRMED</code>. MongoDB guarantees only one insert wins; the second throws duplicate key <code>E11000</code>, which our service catches and maps to <code>409 SLOT_CONFLICT</code>. Because cancelled bookings are excluded from the partial index, cancelling immediately frees the slot for rebooking — and we prove both behaviors with a <code>Promise.allSettled</code> test."</li>
      <li><strong>Weak answer:</strong> "We disable the Submit button on React and check <code>if (existing)</code> in Express."</li>
      <li><strong>Why the weak answer fails:</strong> Disabling a button on Browser A does nothing to Browser B, Mobile, or <code>curl</code>; an application-level <code>findOne</code> check always leaks under true concurrency.</li>
    </ul>
  </li>
  <li><strong>Question 2 (CQ7.2 — Self-Testing &amp; RTM):</strong> <em>"How do I know your automated tests actually check your SRS rules and are not just trivial <code>expect(1).toBe(1)</code> tests?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "Every Use Case and Business Rule (<code>BR-01..BR-06</code>) maps directly to Test Cases in our RTM (<code>TC-01..TC-04</code>) and to concrete <code>node:test</code> specs. We test boundary values — 29 vs 30 minutes lead time, 119 vs 120 minutes cancel cutoff, 2nd vs 3rd daily booking — using an injected clock <code>nowMs</code> so tests never flake. We also run an automated RTM check script so no core rule is left uncovered."</li>
      <li><strong>Weak answer:</strong> "We clicked around in Postman and everything returned 200."</li>
      <li><strong>Why the weak answer fails:</strong> Manual happy-path clicking misses boundary/sad paths and breaks silently the next time a teammate edits shared code.</li>
    </ul>
  </li>
  <li><strong>Question 3 (CQ4.3 &amp; CQ7.3 — Shared Package &amp; Mobile Integration):</strong> <em>"If you add a React Native client alongside React Web, how do you avoid duplicating validation logic and breaking auth or <code>localhost</code>?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "All pure-JS logic — price calculation, GMT+7 date validation, URL resolution, and <code>createSharedApiClient</code> — lives in <code>packages/shared/</code> with zero browser or React Native imports. Web injects a RAM token adapter with <code>X-Client-Platform: web</code> (<code>HttpOnly</code> cookie refresh), while Mobile injects an <code>expo-secure-store</code> adapter with <code>X-Client-Platform: mobile</code> (rotated JSON refresh). For networking, <code>resolveApiBaseUrl</code> maps Android Emulator to <code>10.0.2.2</code> and enforces <code>EXPO_PUBLIC_API_BASE_URL</code> on physical phones."</li>
      <li><strong>Weak answer:</strong> "We copy-pasted the React <code>src/utils</code> folder into the mobile repo and saved JWTs in <code>AsyncStorage</code>."</li>
      <li><strong>Why the weak answer fails:</strong> Copy-pasted business rules drift out of sync across clients, and <code>AsyncStorage</code> stores sensitive tokens in plaintext.</li>
    </ul>
  </li>
  <li><strong>Question 4 (CQ7.1 &amp; CQ7.3 — Flaky Network &amp; Bug Workflow):</strong> <em>"Suppose a mobile user loses 4G right after your Express server saves their booking. Their app retries automatically — won't they get an ugly <code>409 Slot already booked</code> error?"</em>
    <ul>
      <li><strong>Strong answer:</strong> "When the <strong>first request has already finished saving</strong> and only the response was lost on 4G, no — our shared client attaches an <code>Idempotency-Key</code> per booking attempt and ONLY retries <code>POST</code> when that key is present. Express stores <code>{ state, payloadHash, status, body }</code> scoped to <code>(userId, Idempotency-Key)</code> using SHA-256, so an identical post-commit retry replays the original <code>201</code> cleanly (<code>X-Idempotent-Replay: true</code>), whereas reusing that key for a different court/slot returns <code>409 IDEMPOTENCY_CONFLICT</code>. What if the client times out and retries while the first request is <em>still running</em>? Because Express reserves the key in an <code>in-progress</code> state before writing, the concurrent retry receives <code>409</code> (<code>IDEMPOTENCY_IN_PROGRESS</code>) or <code>425 Too Early</code> telling the client to wait and retry rather than hitting a false <code>SLOT_CONFLICT</code>."</li>
      <li><strong>Weak answer:</strong> "We retry every failed request 3 times automatically."</li>
      <li><strong>Why the weak answer fails:</strong> Blindly retrying keyless <code>POST</code> requests causes duplicate orders or confusing false <code>409</code> errors for the very user who won the slot.</li>
    </ul>
  </li>
</ol>

<p><strong>Quick scenario check (1 MCQ):</strong> Your teammate opens a GitLab Merge Request fixing a concurrency bug in Issue <code>#58</code> and writes <code>Closes #58</code> in the MR description. The lead approves and merges it at 11:00 PM before QA tests the integrated branch. What is the biggest flaw in this workflow?</p>
<ul>
  <li>A. GitLab rejects MRs that contain <code>Closes #58</code>.</li>
  <li>B. <strong>Issue <code>#58</code> is automatically closed on merge even though QA has not verified the fix on the integrated branch yet — masking potential regressions.</strong> <em>(Correct! Use <code>Related to #58</code> + label <code>status::ready-for-retest</code>, and let QA close the issue only after retesting PASS.)</em></li>
  <li>C. <code>Closes #58</code> deletes the commit history from <code>main</code>.</li>
  <li>D. Only the project Owner can reference issue numbers in MR descriptions.</li>
</ul>

<div class="note-ct"><p><strong>In real companies &amp; OJT interviews (FPT Software STAR tip):</strong> On production systems such as <code>cuongthai.com</code> (Next.js frontend, Node.js/Express/TypeScript backend, PostgreSQL via Prisma, Docker behind nginx, tracked on its self-built <strong>CT Work</strong> board — see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Agile Teamwork 2.4</a>), teams never ship critical write paths on "it worked on my laptop." They enforce constraints at the database layer, pair code changes with automated regression tests, track defects cleanly until retested, and keep documentation/test evidence structured (see <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-4-test-spec">Agile Teamwork 9.4 — Excel Test Spec &amp; UT Checklist</a>). When an OJT interviewer asks <em>"Tell me about a tough bug your team solved in WDP301"</em>, answer in <strong>STAR</strong>: <strong>Situation</strong> (48h before Iteration 3 review, two players double-booked the same court and mobile retries failed on flaky Wi-Fi) &rarr; <strong>Task</strong> (make booking concurrency-safe and build automated regression proof) &rarr; <strong>Action</strong> (extracted pure rules with injected <code>nowMs</code>, enforced Partial Unique Index <code>E11000 &rarr; 409</code>, added SHA-256 <code>Idempotency-Key</code>, wrote 8 <code>node:test</code> specs with <code>Promise.allSettled</code>, and gated daily Git merges with tests) &rarr; <strong>Result</strong> (0 double-bookings under stress, 12/12 audit checks green, and smooth 45-minute panel demo).</p></div>

<h3>✅ Reference solution (read only after finishing)</h3>
<p>Compare your fixes against the 12-item repair map below. All four reference modules are stored in <code>chay/wdp301-d5-4-lab/</code> and executed live to produce the verified outputs below.</p>

<table>
  <thead>
    <tr><th>Check #</th><th>Bug in Starter Code</th><th>Exact Repair in Reference Solution</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>#01</strong></td><td><code>Date.now()</code>, <code>&gt; 30</code>, no peak surcharge</td><td>Inject <code>nowMs</code>, use <code>&gt;= 30</code> + calendar-overflow guard, add <code>+20%</code> for <code>17:00–20:59</code> GMT+7 (<code>shared.chuan.mjs</code>).</td></tr>
    <tr><td><strong>#02</strong></td><td>Async check-then-insert race; cancel leaves slot locked</td><td>Synchronous <code>repo.insertAtomic()</code> throwing <code>code: 11000</code> &rarr; <code>409 SLOT_CONFLICT</code>; <code>repo.cancel()</code> deletes key from <code>activeSlotIndex</code> (<code>backend.chuan.mjs</code>).</td></tr>
    <tr><td><strong>#03</strong></td><td>No 2/day quota, no 120m cancel cutoff, cancels <code>COMPLETED</code></td><td>Check daily quota (&lt; 2) synchronously inside <code>insertAtomic()</code> (no <code>await</code> gap; in MongoDB, atomic conditional <code>$inc</code> on <code>{ playerId, slotDate }</code>) &rarr; <code>409 DAILY_QUOTA_EXCEEDED</code>; <code>evaluateCancellation()</code> enforces <code>120m</code> &amp; status machine.</td></tr>
    <tr><td><strong>#04</strong></td><td>Trusts <code>body.playerId</code>; missing IDOR guard</td><td>Always set <code>playerId: req.user.sub</code>; check ownership/role (<code>403 FORBIDDEN</code>) BEFORE status checks (<code>409</code>) so non-owners cannot probe booking status (strict APIs may return <code>404</code>).</td></tr>
    <tr><td><strong>#05</strong></td><td>Flaky clock, sequential race, swallowed assertions</td><td>Fixed <code>FIXED_NOW_MS</code>, <code>Promise.allSettled</code>, strict <code>node:assert/strict</code>, in-process <code>cong-cu/goi-app.mjs</code> (<code>03-bo-test-node-test.mjs</code>).</td></tr>
    <tr><td><strong>#06</strong></td><td>RTM misses <code>UC-05</code>/<code>06</code> &amp; <code>BR-04</code>/<code>06</code>; dummy detector</td><td>Add <code>TC-03</code> &amp; <code>TC-04</code> + real set-difference <code>auditRtm()</code> reporting uncovered UCs and BRs (<code>rtm-and-bugs.chuan.mjs</code>).</td></tr>
    <tr><td><strong>#07</strong></td><td>Missing steps/expected/Severity; dev auto-closes bug</td><td>Enforce &ge; 2 steps, Expected/Actual, separate Severity/Priority, forbid <code>Closes/Fixes #id</code>, require QA retest closure.</td></tr>
    <tr><td><strong>#08</strong></td><td>Hardcoded <code>localhost</code> for Android &amp; physical phones</td><td><code>resolveApiBaseUrl()</code> returns <code>10.0.2.2</code> for Android Emulator, <code>localhost</code> for iOS/Web, throws if physical device lacks <code>envBaseUrl</code>.</td></tr>
    <tr><td><strong>#09</strong></td><td>Coupled to <code>window.localStorage</code>; Web gets JSON refresh</td><td>Inject <code>tokenStorage</code> adapter; backend inspects <code>X-Client-Platform</code> to issue <code>HttpOnly</code> cookie for Web vs rotated JSON tokens for Mobile.</td></tr>
    <tr><td><strong>#10</strong></td><td>No timeout; blindly retries keyless <code>POST</code></td><td>Wrap fetch in <code>AbortController</code> + <code>timeoutMs</code>; retry only <code>GET</code> or <code>POST</code> with explicit <code>Idempotency-Key</code>.</td></tr>
    <tr><td><strong>#11</strong></td><td>Server ignores <code>Idempotency-Key</code> &rarr; false <code>409</code> on retry</td><td>Reserve <code>state: 'in-progress'</code> before writing (returning <code>409</code>/<code>425</code> on in-flight retries); after insert, store <code>{ state: 'completed', payloadHash, status: 201, body }</code> so post-commit retries replay exact <code>201</code> with <code>X-Idempotent-Replay: true</code>.</td></tr>
    <tr><td><strong>#12</strong></td><td>No SHA-256 payload check on reused key</td><td>Compute <code>hashIdempotencyPayload()</code>; mismatch returns <code>409 IDEMPOTENCY_CONFLICT</code>.</td></tr>
  </tbody>
</table>

<p><strong>Visual guide before reading the code — the 4-step flaky-network <code>Idempotency-Key</code> replay sequence:</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Send Request #1 + Key</span><span class="lz-d">Client sends <code>POST /bookings</code> with <code>Idempotency-Key: idem-flaky-slot-01</code>. Express hashes the payload with SHA-256 and reserves the key as <code>in-progress</code> before writing.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Server Saves, Network Drops</span><span class="lz-d">Express inserts the booking atomically, updates the key to <code>completed</code> with the <code>201</code> body, and writes the response — but 4G drops mid-flight so the phone never receives it.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Client Retries Same Key</span><span class="lz-d">Because <code>POST</code> carries an explicit <code>Idempotency-Key</code>, <code>createSharedApiClient()</code> safely retries the exact same request with key <code>idem-flaky-slot-01</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">SHA-256 Matches &rarr; Replay 201</span><span class="lz-d">Express sees <code>completed</code> + matching hash and replays the original <code>201</code> (<code>X-Idempotent-Replay: true</code>). If Request #1 is still <code>in-progress</code>, it returns <code>409</code>/<code>425</code> to retry shortly; if payload changed, <code>409 IDEMPOTENCY_CONFLICT</code>.</span></div>
</div>

<p><strong>1) Pure-JS Shared Package (<code>chay/wdp301-d5-4-lab/shared.chuan.mjs</code>):</strong></p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d5-4-lab/shared.chuan.mjs — Pure JS shared by React Web &amp; React Native</span>
export function formatVnd(amount) {
  const rounded = Math.round(Number(amount) || 0);
  const sign = rounded &lt; 0 ? '-' : '';
  const digits = String(Math.abs(rounded)).replace(/&#92;B(?=(&#92;d{3})+(?!&#92;d))/g, '.');
  return &#96;&#36;{sign}&#36;{digits} d&#96;;
}

export function parseVnSlotToMs(dateStr, timeStr) {
  if (typeof dateStr !== 'string' || typeof timeStr !== 'string') return Number.NaN;
  const dm = /^(&#92;d{4})-(&#92;d{2})-(&#92;d{2})&#36;/.exec(dateStr.trim());
  const tm = /^(&#92;d{2}):(&#92;d{2})&#36;/.exec(timeStr.trim());
  if (!dm || !tm) return Number.NaN;
  const [year, month, day, hour, minute] = [Number(dm[1]), Number(dm[2]), Number(dm[3]), Number(tm[1]), Number(tm[2])];
  if (month &lt; 1 || month &gt; 12 || day &lt; 1 || day &gt; 31 || hour &gt; 23 || minute &gt; 59) return Number.NaN;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return Number.NaN;
  return Date.parse(&#96;&#36;{dateStr.trim()}T&#36;{timeStr.trim()}:00+07:00&#96;);
}

export function isLeadTimeValid(dateStr, timeStr, nowMs, minLeadMinutes = 30) {
  const slotMs = parseVnSlotToMs(dateStr, timeStr);
  return !Number.isNaN(slotMs) &amp;&amp; slotMs - nowMs &gt;= minLeadMinutes * 60 * 1000;
}

export function calculateCourtPrice(pricePerHour, startTimeVn, durationMinutes) {
  if (![60, 90, 120].includes(durationMinutes)) throw new RangeError('Duration must be 60, 90, or 120 minutes');
  const hour = Number(String(startTimeVn).split(':')[0]);
  const isPeak = hour &gt;= 17 &amp;&amp; hour &lt; 21;
  const base = (pricePerHour * durationMinutes) / 60;
  return Math.round(isPeak ? base * 1.2 : base);
}

export function resolveApiBaseUrl({ platform = 'web', isEmulator = true, envBaseUrl = '', port = 19966 } = {}) {
  const cleanEnv = String(envBaseUrl || '').trim().replace(/&#92;/+&#36;/, '');
  if (cleanEnv) return cleanEnv;
  if (platform === 'web' || (platform === 'ios' &amp;&amp; isEmulator)) return &#96;http://localhost:&#36;{port}/api/v1&#96;;
  if (platform === 'android' &amp;&amp; isEmulator) return &#96;http://10.0.2.2:&#36;{port}/api/v1&#96;;
  throw new Error('Physical mobile device requires explicit EXPO_PUBLIC_API_BASE_URL (LAN IP or HTTPS tunnel)');
}

export function createSharedApiClient({ platform = 'web', baseUrl, tokenStorage, fetchImpl, timeoutMs = 80, maxRetries = 1 }) {
  let inflightRefresh = null;
  async function fetchWithTimeout(url, options) {
    const controller = new AbortController();
    const timer = setTimeout(() =&gt; controller.abort(), timeoutMs);
    try { return await fetchImpl(url, { ...options, signal: controller.signal }); }
    finally { clearTimeout(timer); }
  }
  async function refreshSession() {
    if (inflightRefresh) return inflightRefresh;
    inflightRefresh = (async () =&gt; {
      const init = { method: 'POST', headers: { 'content-type': 'application/json', 'x-client-platform': platform }, credentials: platform === 'web' ? 'include' : 'omit' };
      if (platform === 'mobile') {
        const rt = await tokenStorage?.getRefreshToken?.();
        if (!rt) throw new Error('NO_MOBILE_REFRESH_TOKEN');
        init.body = JSON.stringify({ refreshToken: rt });
      }
      const res = await fetchWithTimeout(&#96;&#36;{baseUrl}/auth/refresh&#96;, init);
      const body = await res.json();
      if (!res.ok) throw Object.assign(new Error(body?.error?.message || 'Refresh failed'), { status: res.status });
      await tokenStorage?.setAccessToken?.(body.data.accessToken);
      if (platform === 'mobile' &amp;&amp; body.data.refreshToken) await tokenStorage?.setRefreshToken?.(body.data.refreshToken);
      return body.data.accessToken;
    })();
    try { return await inflightRefresh; } finally { inflightRefresh = null; }
  }
  return {
    usesBrowserGlobalDirectly: false,
    platform,
    async request(path, { method = 'GET', body, idempotencyKey, _retry = false } = {}) {
      const upperMethod = method.toUpperCase();
      const canRetry = upperMethod === 'GET' || (upperMethod === 'POST' &amp;&amp; Boolean(idempotencyKey));
      const allowedAttempts = canRetry ? 1 + maxRetries : 1;
      let lastErr = null;
      for (let attempt = 0; attempt &lt; allowedAttempts; attempt++) {
        const accessToken = await tokenStorage?.getAccessToken?.();
        const headers = { 'content-type': 'application/json', 'x-client-platform': platform };
        if (accessToken) headers.authorization = &#96;Bearer &#36;{accessToken}&#96;;
        if (idempotencyKey) headers['idempotency-key'] = idempotencyKey;
        try {
          const res = await fetchWithTimeout(&#96;&#36;{baseUrl}&#36;{path}&#96;, { method: upperMethod, headers, credentials: platform === 'web' ? 'include' : 'omit', body: body !== undefined ? JSON.stringify(body) : undefined });
          if (res.status === 401 &amp;&amp; !_retry &amp;&amp; path !== '/auth/login' &amp;&amp; path !== '/auth/refresh') {
            await refreshSession();
            return this.request(path, { method: upperMethod, body, idempotencyKey, _retry: true });
          }
          return { status: res.status, data: await res.json(), attempts: attempt + 1 };
        } catch (err) {
          lastErr = err;
          if (err?.name === 'AbortError' || attempt + 1 &gt;= allowedAttempts) throw err;
        }
      }
      throw lastErr;
    },
  };
}</code></pre>

<p><strong>2) Pure Business Rules &amp; Express 5 Atomic Core Engine (<code>booking-rules.chuan.mjs</code> &amp; core excerpt of <code>backend.chuan.mjs</code>):</strong></p>
<pre><code class="language-javascript"><span class="tok-comment">// Core excerpts from booking-rules.chuan.mjs &amp; backend.chuan.mjs (full runnable files in chay/wdp301-d5-4-lab/)</span>
<span class="tok-comment">// 1. Cancellation &amp; Anti-IDOR pure rule (BR-04 &amp; BR-05)</span>
<span class="tok-comment">// Check ownership/role (403) BEFORE status (409) to avoid leaking another user's booking status!</span>
<span class="tok-comment">// Security tip: strict production APIs often return 404 for another user's ID to hide its existence too.</span>
export function evaluateCancellation({ booking, actorRole, actorId, nowMs, minCancelMinutes = 120 }) {
  const isStaffOrAdmin = actorRole === 'STAFF' || actorRole === 'ADMIN';
  if (!isStaffOrAdmin &amp;&amp; booking.playerId !== actorId) {
    return { allowed: false, status: 403, code: 'FORBIDDEN', message: 'Cannot cancel another player booking (BR-05)' };
  }
  if (!canTransitionBookingStatus(booking.status, 'CANCELLED')) {
    return { allowed: false, status: 409, code: 'INVALID_STATUS_TRANSITION', message: &#96;Cannot cancel status &#36;{booking.status}&#96; };
  }
  if (!isStaffOrAdmin &amp;&amp; Date.parse(booking.slotStartIso) - nowMs &lt; minCancelMinutes * 60 * 1000) {
    return { allowed: false, status: 422, code: 'TOO_LATE_TO_CANCEL', message: 'Must cancel &gt;= 120 min ahead (BR-04)' };
  }
  return { allowed: true };
}

<span class="tok-comment">// 2. MongoDB Partial Unique Index (requires MongoDB &gt;= 6.0 for $in — current Atlas satisfies this;</span>
<span class="tok-comment">//    fallback for MongoDB &lt; 6.0: add boolean isActive: true and filter { isActive: true } or $exists):</span>
<span class="tok-comment">// bookingSchema.index({ courtId: 1, slotStartIso: 1 }, { unique: true, partialFilterExpression: { status: { $in: ['PENDING', 'CONFIRMED'] } } });</span>
<span class="tok-comment">// Production atomic daily quota (BR-03): update a { playerId, slotDate } counter with findOneAndUpdate(</span>
<span class="tok-comment">//   { playerId, slotDate, count: { $lt: 2 } }, { $inc: { count: 1 } }) or wrap in a replica-set transaction.</span>
<span class="tok-comment">// In-process atomic simulation inside backend.chuan.mjs (NO await between quota count and insert):</span>
insertAtomic(doc, { maxDailyQuota = 2 } = {}) {
  const activeCount = bookings.filter(
    (b) =&gt; b.playerId === doc.playerId &amp;&amp; b.slotDate === doc.slotDate &amp;&amp; ACTIVE_BOOKING_STATUSES.has(b.status)
  ).length;
  if (activeCount &gt;= maxDailyQuota) {
    const quotaErr = new Error(&#96;Daily quota exceeded for &#36;{doc.playerId} on &#36;{doc.slotDate}&#96;);
    quotaErr.code = 'DAILY_QUOTA_EXCEEDED';
    throw quotaErr;
  }
  const key = &#96;&#36;{doc.courtId}::&#36;{doc.slotStartIso}&#96;;
  if (activeSlotIndex.has(key)) {
    const dupErr = new Error(&#96;E11000 duplicate key error on active slot &#36;{key}&#96;);
    dupErr.code = 11000;
    throw dupErr;
  }
  const record = { id: &#96;bk-&#36;{seq++}&#96;, ...doc };
  activeSlotIndex.set(key, record.id);
  bookings.push(record);
  return record;
}
cancel(booking) {
  booking.status = 'CANCELLED';
  activeSlotIndex.delete(&#96;&#36;{booking.courtId}::&#36;{booking.slotStartIso}&#96;); <span class="tok-comment">// Re-opens slot immediately!</span>
  return booking;
}</code></pre>

<p><strong>3) Illustrative React Native (Expo) Adapter Plugging Into <code>packages/shared/</code> (for your mobile repo — syntax-verified illustration, no <code>.out</code>):</strong></p>
<pre><code class="language-jsx"><span class="tok-comment">// mobile/src/lib/courtBookMobileClient.ts — thin mobile adapter over packages/shared/</span>
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { createSharedApiClient, resolveApiBaseUrl } from '../../../packages/shared/shared.chuan.mjs';

let ramAccessToken = null;
const mobileTokenStorage = {
  getAccessToken: async () =&gt; ramAccessToken,
  setAccessToken: async (t) =&gt; { ramAccessToken = t; },
  getRefreshToken: async () =&gt; SecureStore.getItemAsync('cb_refresh_token'),
  setRefreshToken: async (t) =&gt; SecureStore.setItemAsync('cb_refresh_token', t),
};

export const mobileApi = createSharedApiClient({
  platform: 'mobile', <span class="tok-comment">// Auth mode sent in X-Client-Platform ('web' cookie vs 'mobile' JSON token)</span>
  baseUrl: resolveApiBaseUrl({
    platform: Platform.OS, <span class="tok-comment">// Runtime OS ('android' | 'ios') so Android emulator maps to 10.0.2.2</span>
    isEmulator: __DEV__ &amp;&amp; !process.env.EXPO_PUBLIC_API_BASE_URL, <span class="tok-comment">// Dev without explicit env URL -&gt; emulator fallback</span>
    envBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
    port: 19966,
  }),
  tokenStorage: mobileTokenStorage,
  fetchImpl: globalThis.fetch.bind(globalThis),
  timeoutMs: 10000,
  maxRetries: 2,
});</code></pre>
<p><strong>Reading note on the two options above:</strong> Notice that <code>platform</code> plays two distinct roles here: in <code>createSharedApiClient({ platform: 'mobile' })</code> it chooses the <strong>authentication mode</strong> (<code>web</code> cookie vs <code>mobile</code> JSON refresh), whereas in <code>resolveApiBaseUrl({ platform: Platform.OS })</code> it passes the <strong>operating system</strong> (<code>'android'</code> vs <code>'ios'</code>) to map Android Emulator to <code>10.0.2.2</code> (in your own project, naming them <code>authMode</code> and <code>deviceOs</code> prevents any mix-up). As for <code>isEmulator: __DEV__ &amp;&amp; !process.env.EXPO_PUBLIC_API_BASE_URL</code>: React Native sets <code>__DEV__ = true</code> only in local dev builds, so leaving <code>EXPO_PUBLIC_API_BASE_URL</code> unset locally falls back to emulator URLs, while setting an env URL (for a physical phone) or compiling a release build (<code>__DEV__ === false</code>) forces <code>isEmulator = false</code> so a missing production URL throws immediately instead of calling <code>localhost</code> (with Expo, you can also use <code>!Device.isDevice</code> from <code>expo-device</code> to detect physical hardware directly).</p>

<p><strong>4) Verified Real Outputs from All 3 Passing Runs:</strong></p>
<p>First, re-run the 12-point Chapter 5 auditor on the fixed solution (<code>node chay/wdp301-d5-4-lab/02-kiem-toan-ban-chuan.mjs</code>):</p>
<div class="out">=== KIEM TOAN CHUONG 5 (COURTBOOK NHOM G07): BAN CHUAN (DA SUA DU 12 HANG MUC) ===
[PASS] #01 BR-02: Tiem nowMs, moc bien 30p &amp; gia gio vang +20% -&gt; args=3, 30p=true, 29p=false, peak=144000, normal=120000
[PASS] #02 BR-01: Chong trung tuong tranh (201+409) &amp; mo lai slot khi huy -&gt; race=[201,409], code=SLOT_CONFLICT, rebook=201
[PASS] #03 BR-03 &amp; BR-04: Han muc 2 don/ngay (ke ca tuong tranh), moc huy 120p &amp; chan huy COMPLETED -&gt; quota3rd=409(DAILY_QUOTA_EXCEEDED), quotaRace=[201,201,409], cancel119m=422, cancelDone=409
[PASS] #04 BR-05: Lay playerId tu JWT &amp; chan IDOR huy don nguoi khac (403 truoc trang thai) -&gt; owner=u-player-b, idorCancel=403, idorCompleted=403
[PASS] #05 Ky luat bo test: dong ho tiem, Promise.allSettled, khong xanh gia -&gt; clock=true, allSettled=true, swallow=false
[PASS] #06 RTM Truy vet TC &lt;-&gt; UC &lt;-&gt; BR phu 100% &amp; tu bat lo hong -&gt; datasetOk=true, detectorCaughtUcs=1, detectorCaughtBrs=1
[PASS] #07 GitLab Bug Log: du buoc tai hien, tach Severity/Priority, QA dong sau retest -&gt; workflowOk=true, probeCaught=5
[PASS] #08 packages/shared URL resolver: Android 10.0.2.2 &amp; ep env cho may that -&gt; android=http://10.0.2.2:19966/api/v1, physicalGuard=true
[PASS] #09 Shared adapter khong dung localStorage + Dual Auth Web cookie / Mobile JSON -&gt; webCookieOnly=true, mobileJson=true, refreshedBooking=201
[PASS] #10 AbortController timeout &amp; CAM retry POST khi khong co Idempotency-Key -&gt; hangAborted=true, postNoKeyAttempts=1
[PASS] #11 BR-06: Mang rot sau khi server luu -&gt; retry voi Idempotency-Key tra lai 201 -&gt; status=201, attempts=2, bookingId=bk-8
[PASS] #12 BR-06: Tai su dung Idempotency-Key voi payload khac -&gt; 409 IDEMPOTENCY_CONFLICT -&gt; status=409, code=IDEMPOTENCY_CONFLICT
TONG KET: 12/12 PASS (0 FAIL)</div>

<p>Second, run the real <code>node:test</code> automated test suite (<code>node chay/wdp301-d5-4-lab/03-bo-test-node-test.mjs</code>):</p>
<div class="out">▶ 1. Unit Test — Luat thuan vien ngoc CourtBook &amp; packages/shared
  ✔ BR-02: moc bien 30 phut (30p dat, 29p tu choi, ngay 2030-02-30 bi chan) (1.366209ms)
  ✔ BR-02 &amp; shared: tinh gia gio vang (+20% khung 17:00-20:59) va dinh dang VND thuan JS (0.153167ms)
  ✔ BR-04 &amp; BR-05: moc huy 120p cho PLAYER, STAFF huy sat gio, kiem quyen 403 truoc trang thai COMPLETED (0.126167ms)
  ✔ packages/shared: phan giai URL dung cho Web, Android 10.0.2.2, iOS va ep env cho dien thoai that (0.262958ms)
✔ 1. Unit Test — Luat thuan vien ngoc CourtBook &amp; packages/shared (2.55325ms)
▶ 2. API &amp; Concurrency Test — Express 5 trong tien trinh (khong mo cong)
  ✔ BR-01: Promise.allSettled hai nguoi dat cung slot -&gt; dung 1 thanh cong (201) va 1 xung dot (409) (13.569ms)
  ✔ BR-03 &amp; BR-05: han muc 2 don/ngay va chan IDOR 403 khi nguoi khac huy don (2.523583ms)
  ✔ BR-03 (tuong tranh): Promise.allSettled 1 nguoi ban 3 khung gio khac nhau cung ngay -&gt; dung 2x201 va 1x409 (1.662875ms)
  ✔ BR-06: Mobile mang rot sau commit -&gt; retry cung Idempotency-Key nhan lai 201; doi payload nhan 409 (1.715708ms)
✔ 2. API &amp; Concurrency Test — Express 5 trong tien trinh (khong mo cong) (20.0795ms)
ℹ tests 8
ℹ suites 2
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 25.195125</div>

<p>Third, run the real Git daily branch integration script with <code>node --test</code> acting as the merge gate before tagging Milestone 5 (<code>bash chay/wdp301-d5-4-lab/04-tich-hop-nhanh-va-cong-test.sh</code>):</p>
<div class="out">=== NGAY 1 (Sang): Dev A tach nhanh nho feat/issue-51-booking-rules ===
--- Cong test truoc khi merge nhanh Dev A ---
✔ BR-02: gia gio vang 18:00 tang 20% (0.434416ms)
✔ BR-04: PLAYER huy truoc &gt;= 120 phut (0.401084ms)
ℹ tests 2
ℹ pass 2
ℹ fail 0
=== NGAY 1 (Chieu): Dev B tach tu main moi nhat (tren GitLab: git fetch origin &amp;&amp; git merge origin/main) ===
--- Cong test toan repo truoc khi merge nhanh Dev B ---
✔ BR-02: gia gio vang 18:00 tang 20% (0.405709ms)
✔ Mobile: Android emulator dung 10.0.2.2 (0.41625ms)
✔ BR-04: PLAYER huy truoc &gt;= 120 phut (0.389833ms)
ℹ tests 3
ℹ pass 3
ℹ fail 0
=== LICH SU TICH HOP HANG NGAY &amp; TAG MOC 5 TREN MAIN ===
*   74cd343 (HEAD -&gt; main, tag: m5-core-feature-tests-v1.0) Merge branch 'feat/issue-52-shared-mobile' into main
|&#92;  
| * f52610c (feat/issue-52-shared-mobile) feat(shared): bo sung resolveApiBaseUrl cho Android emulator (Related to #52)
|/  
*   144463f Merge branch 'feat/issue-51-booking-rules' into main
|&#92;  
| * 51b0216 (feat/issue-51-booking-rules) feat(booking): them luat huy san truoc 120 phut (Related to #51)
|/  
* 4516aaa chore: khoi tao packages/shared va unit test tinh gia san</div>

<p><strong>5) Run on your own laptop (Node 22, real HTTP port 19966, <code>curl</code>, and Android USB <code>adb reverse</code>):</strong></p>
<p><em>Where do the demo accounts come from?</em> <code>server.mjs</code> boots <code>createCourtBookApp()</code> from <code>chay/wdp301-d5-4-lab/backend.chuan.mjs</code>, which automatically seeds 3 in-memory demo accounts — <code>an.player@example.com</code> (<code>PLAYER</code>), <code>binh.player@example.com</code> (<code>PLAYER</code>), and <code>chi.staff@example.com</code> (<code>STAFF</code>), all sharing demo password <code>Password@123</code> — along with 2 courts (<code>crt-01</code>, <code>crt-02</code>) and 1 completed booking (<code>bk-done-1</code>), so you can test immediately without running a separate MongoDB seed script.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Start Express 5 on port 19966 (or run the standalone smoke test without any external helper)</span>
node chay/wdp301-d5-4-lab/audit-local.mjs
node chay/wdp301-d5-4-lab/server.mjs

<span class="tok-comment"># 2. In another terminal: verify mobile login + Idempotency-Key replay via curl</span>
TOKEN=&#36;(curl -s -X POST http://localhost:19966/api/v1/auth/login &#92;
  -H "Content-Type: application/json" -H "X-Client-Platform: mobile" &#92;
  -d '{"email":"binh.player@example.com","password":"Password@123"}' | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d.data.accessToken)")

curl -i -X POST http://localhost:19966/api/v1/bookings &#92;
  -H "Authorization: Bearer &#36;TOKEN" -H "Content-Type: application/json" &#92;
  -H "Idempotency-Key: demo-curl-01" &#92;
  -d '{"courtId":"crt-01","slotDate":"2030-06-20","slotTime":"18:00","durationMinutes":60}'

<span class="tok-comment"># 3. Optional (Android physical phone over USB only — iPhone uses LAN IP/HTTPS tunnel):</span>
adb reverse tcp:19966 tcp:19966</code></pre>

<p><strong>6) Copy-ready Milestone 5 Dossier Outline (synced with <code>chay/wdp301-d5-4-lab/mau-ho-so-moc-5-courtbook-g07.md</code>):</strong></p>
<pre><code class="language-text"># Milestone 5 Dossier (Reference Template) — Core Feature, Test Suite &amp; Shared Multi-Client
- Project / Team: CourtBook — Team G07 (Iteration 2–3, Tag: m5-core-feature-tests-v1.0)
- OneDrive Files (match lecturer's Guides &amp; Templates):
  * 02_SDS/ADR_05_CoreFeature_Shared_Mobile_CourtBook_v1.0.md
  * 03_Logs/Test_Cases_RTM_CourtBook_Iter3.xlsx (TC-01..TC-04 -&gt; UC-03..UC-06 &amp; BR-01..BR-06 = 100%)
  * 03_Logs/GitLab_Bug_Log_Export_Iter3.md (Severity S1..S4 vs Priority P1..P3; QA closes after retest)
- Verification Evidence:
  * 12/12 Chapter 5 audit checks PASS + 8/8 node:test specs PASS (including 2-player slot race &amp; 1-player 3-slot quota race via Promise.allSettled)
  * MongoDB Partial Unique Index verified on Atlas/local (MongoDB &gt;= 6.0 for $in; fallback isActive: true) for active statuses (PENDING, CONFIRMED)
  * Daily branch merges gated by npm test; individual LOC contributions tracked in GitLab MRs</code></pre>

<h3>🚀 Stretch challenges</h3>
<ul>
  <li><strong>Challenge 1 — Mutation test your own suite:</strong> Deliberately flip <code>&gt;=</code> to <code>&gt;</code> in <code>isLeadTimeValid()</code> or remove the <code>actorId</code> check in <code>evaluateCancellation()</code>, then run <code>node --test</code>. If every test still passes, your suite has a blind spot — add a test that kills the mutant! (See <a href="/courses/testing/learn?lessonSlug=tst-8-2-mutation">Testing 8.2 — Mutation Testing</a>.)</li>
  <li><strong>Challenge 2 — Move Idempotency storage to MongoDB with a TTL index:</strong> Replace the in-memory <code>idempotencyStore</code> Map with an <code>idempotency_keys</code> collection indexed uniquely by <code>{ userId: 1, key: 1 }</code> plus a 24-hour <code>expireAfterSeconds</code> TTL index so replay survives server restarts.</li>
  <li><strong>Challenge 3 — Wire <code>npm test</code> into GitLab CI:</strong> Preview <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Lesson 6.3</a> by adding a <code>.gitlab-ci.yml</code> job that runs <code>node --test</code> on every Merge Request and blocks merging if any test turns red.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Run <code>node chay/wdp301-d5-4-lab/01-kiem-toan-ban-loi.mjs</code> and confirm all 12 checks start RED; then run <code>02-kiem-toan-ban-chuan.mjs</code> and <code>03-bo-test-node-test.mjs</code> to inspect how the fixed suite turns 12/12 and 8/8 GREEN.</li>
    <li>Open your own capstone repo (from Lesson 0.7): write at least <strong>1 pure-rule unit test</strong> (with injected <code>nowMs</code> and boundary values) and <strong>1 <code>Promise.allSettled</code> concurrency API test</strong> for your project's "gem" feature using <code>node:test</code>.</li>
    <li>Build your core <code>TC &harr; UC &harr; BR</code> RTM table (copying the structure from <code>mau-ho-so-moc-5-courtbook-g07.md</code>) and log at least 1 real bug on GitLab using separate <code>Severity</code>/<code>Priority</code> labels and <code>Related to #id</code> (in Solo Mode, play Dev on the MR and switch to QA Tester to verify and close the issue).</li>
    <li>Run <code>npm test</code> before merging your feature branch into <code>main</code>, then create and push the milestone tag explicitly (plain <code>git push</code> does not push tags by default): <code>git tag m5-core-feature-tests-v1.0 &amp;&amp; git push origin m5-core-feature-tests-v1.0</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>npm test</code> exits with code <code>0</code> showing &ge; 1 boundary unit test + &ge; 1 concurrent <code>Promise.allSettled</code> test passing on your own capstone, your core RTM reports 0 uncovered UCs/BRs, and tag <code>m5-core-feature-tests-v1.0</code> exists in your Git history.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Core Feature ("Gem")</span><span class="v">The signature business-logic workflow in a capstone that enforces real invariants under edge cases and concurrency, going far beyond basic CRUD.</span></div>
  <div class="kv"><span class="k">Partial Unique Index</span><span class="v">A MongoDB unique index restricted by a <code>partialFilterExpression</code> (e.g., active statuses only) so cancelled bookings release the slot automatically.</span></div>
  <div class="kv"><span class="k"><code>Promise.allSettled</code></span><span class="v">JavaScript API that launches multiple Promises concurrently and returns every fulfilled or rejected outcome — essential for real concurrency tests.</span></div>
  <div class="kv"><span class="k">Injected Clock (<code>nowMs</code>)</span><span class="v">Passing the current timestamp as a function argument instead of reading <code>Date.now()</code> internally so time-boundary tests stay 100% deterministic.</span></div>
  <div class="kv"><span class="k">RTM (Requirement Traceability Matrix)</span><span class="v">A cross-reference table mapping Test Cases (<code>TC</code>) back to Use Cases (<code>UC</code>) and Business Rules (<code>BR</code>) to prove zero untested gaps.</span></div>
  <div class="kv"><span class="k">Severity vs Priority</span><span class="v">Severity measures technical impact on the system (S1–S4); Priority measures urgency of fixing for the upcoming milestone/demo (P1–P3).</span></div>
  <div class="kv"><span class="k">Shared Package (<code>packages/shared/</code>)</span><span class="v">A framework-free pure-JavaScript module reused by React Web, React Native, and Express so formatting, validation, and API contracts never drift.</span></div>
  <div class="kv"><span class="k"><code>10.0.2.2</code></span><span class="v">Special loopback alias inside Android Emulator that routes requests to the host machine's <code>127.0.0.1</code> backend server.</span></div>
  <div class="kv"><span class="k"><code>Idempotency-Key</code> &amp; Payload Hash</span><span class="v">A client-generated request key paired with a server-side SHA-256 hash so flaky-network retries replay the original <code>201</code> while mismatched payloads return <code>409</code>.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A strong WDP301 capstone shines through its <strong>"gem" core feature</strong> — enforcing invariants atomically at the database layer (<code>E11000 &rarr; 409</code>) rather than hoping UI buttons prevent double-clicks.</li>
  <li>Real self-testing combines deterministic <strong>pure-rule unit tests</strong> (injected <code>nowMs</code>, BVA) with <strong>in-process Express API tests</strong> and true <strong><code>Promise.allSettled</code> concurrency checks</strong> — never false-positive tests.</li>
  <li>For On-going Assessment 2–3, pair automated test output with a gap-free <strong>RTM (<code>TC &harr; UC &harr; BR</code>)</strong> and a disciplined <strong>GitLab Bug Log</strong> where QA closes issues only after retesting PASS.</li>
  <li>Extracting pure logic into <strong><code>packages/shared/</code></strong> lets Web (<code>HttpOnly</code> cookie) and React Native (<code>expo-secure-store</code> + <code>10.0.2.2</code>/env URL + <code>Idempotency-Key</code>) share one Express API cleanly.</li>
  <li>Running <code>node --test</code> before every daily branch merge eliminates last-minute Big-Bang integration crashes and builds verifiable evidence for your 180/720 rated LOC reviews.</li>
  <li>Next up: lock in your Chapter 5 mastery with the 8-question scenario quiz in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-5-quiz">Lesson 5.5</a>, then level up team Git workflows, Merge Requests, and CI in <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Chapter 6</a>.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation (node:test &amp; node:assert)</span><span class="lc-sub">Reference for the built-in test runner, strict assertions, AbortController, and crypto SHA-256 hashing used throughout Lab 5.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">MongoDB Official Documentation — Partial &amp; Unique Indexes</span><span class="lc-sub">Learn how partialFilterExpression guarantees active-slot uniqueness and automatically releases cancelled slots at the database layer.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Express Official Guide — Centralized Error Handling</span><span class="lc-sub">How Express 5 routes rejected async promises cleanly into one consistent error-response format (409, 422, 403, 500).</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/network" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">React Native Official Docs — Networking</span><span class="lc-sub">Official guidance on fetch, emulator/device connectivity, HTTPS/ATS, and resilient mobile API calls.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/security" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">React Native Official Docs — Security</span><span class="lc-sub">Why sensitive tokens must live in Keychain/Keystore (expo-secure-store) rather than plaintext AsyncStorage.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation — Issues, Labels &amp; Merge Requests</span><span class="lc-sub">Configure Bug templates, scoped labels (status::ready-for-retest), and Related-to MR references for On-going Assessment logs.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">WDP301 &middot; Chương 5 &middot; Lab 5.4 &amp; Mốc dự án 5 &middot; Iteration 2–3 (Buổi FLM 19–42)</span>
<h2>Giải cứu tính năng lõi hỏng tương tranh, dựng bộ test thật và hợp nhất Web &amp; React Native trên cùng một API</h2>
<p class="lead">Một đồ án chỉ dừng ở thêm-sửa-xóa (CRUD) rất dễ bị quên trong buổi thuyết trình 45 phút, còn một tính năng lõi không có bộ kiểm thử tự động sẽ sập ngay khoảnh khắc giảng viên bấm đúp chuột hoặc mở hai tab trình duyệt cùng lúc. Trong bài lab này, bạn tự tay kiểm toán và sửa trọn <strong>12 lỗi thực tế</strong> trên tính năng lõi đặt sân CourtBook của Nhóm G07 — từ luật nghiệp vụ an toàn tương tranh, bộ kiểm thử <code>node:test</code>, Ma trận truy vết yêu cầu (RTM — <em>Requirement Traceability Matrix</em>), Nhật ký lỗi GitLab (<em>Bug Log</em>) tới gói mã dùng chung Web/React Native — rồi đóng gói <strong>Mốc dự án 5</strong> cho đúng đề tài bạn đã đăng ký ở Bài 0.7.</p>

<h3>1. Bối cảnh thực chiến: 48 giờ trước buổi review Tính năng lõi &amp; Kiểm thử Iteration 3</h3>
<p>Hãy tưởng tượng việc xây tính năng lõi cho đồ án nhóm giống như mở quầy bán vé cho một giải cầu lông đang cháy vé. Nếu hai nhân viên bán vé cùng liếc vào một cuốn sổ giấy tại cùng một tích tắc, cùng thấy Sân A1 lúc 18:00 còn trống rồi cùng xé hai tờ vé đưa cho hai người chơi khác nhau — hỗn loạn sẽ nổ ra ngay khi cả hai bước vào sân. Tệ hơn nữa, nếu cả nhóm không hề có bảng kiểm tra ca biên, không ghi nhật ký lỗi đủ bước tái hiện, còn ứng dụng di động lại gọi <code>localhost</code> bên trong máy ảo Android giữa lúc Wi-Fi nhà thi đấu chập chờn, buổi review 45 phút trước hội đồng sẽ biến thành buổi ngồi sửa lỗi lúng túng.</p>
<p>Bài lab này tổng hợp trọn vẹn cả ba trụ cột của <strong>Chương 5</strong> — nối phần tính năng lõi "viên ngọc" (<em>core feature</em>) có logic thật ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Bài 5.1</a>, phần tự kiểm thử (<em>self-testing</em>), kim tự tháp kiểm thử, <code>node:test</code>, Ma trận truy vết RTM, Nhật ký Bug GitLab và tích hợp nhánh hằng ngày ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>, cùng phần tách gói thuần JavaScript <code>packages/shared/</code>, xác thực hai chế độ Web/Mobile, <code>expo-secure-store</code> và cơ chế chống trùng khi mạng rớt <code>Idempotency-Key</code> (khoá bảo đảm thực thi một lần) ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a>. Nội dung bám trực tiếp <strong>Buổi FLM 19–42</strong> (<strong>Pha CONSTRUCTION — Iteration 2–3</strong>: thiết kế, lập trình, tự kiểm, tích hợp) và nối vào <strong>Final Iteration (Buổi 43–52, Pha CLOSING)</strong> của giáo trình Đại học FPT <strong>sylID 12037</strong> (Quyết định 1286/QĐ-ĐHFPT ngày 22/11/2024). Bài rèn trực tiếp <strong>CLO2</strong> (thiết kế module phân lớp tách khỏi UI và CSDL), <strong>CLO3</strong> (lập trình web MERN đầu-cuối kèm đa client), <strong>CLO4</strong> (kỷ luật kiểm thử, ghi log lỗi và dùng Git chuyên nghiệp), và <strong>CLO5</strong> (thuyết trình bảo vệ tự tin), giúp bạn trả lời gọn các câu hỏi kiến tạo <strong>CQ4.3</strong> (tổ chức thư mục/gói), <strong>CQ6.2</strong> (luật nghiệp vụ từng màn hình), <strong>CQ7.1</strong> (màn hình sẵn sàng demo), <strong>CQ7.2</strong> (các module mã cần có), và <strong>CQ7.3</strong> (tích hợp liên màn hình, Web/Mobile và các lỗi tích hợp hay gặp). Lưu ý: tách bạch buổi review iteration định kỳ với lịch chấm <strong>On-going Assessment 2/3</strong> (mỗi lần 20%, 45 phút/nhóm, mục tiêu 180 LOC quy đổi mỗi sinh viên/iteration; Thuyết trình cuối 40%, 45 phút/nhóm, 720 LOC quy đổi — hỏi giảng viên lớp ngày chấm và bảng quy đổi LOC cụ thể).</p>
<p>Tiếp nối mạch truyện thực hành từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d1-7-lab">Lab 1</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d2-5-lab">Lab 2</a>, <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Lab 3</a> và <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Lab 4</a>, bạn vào vai kỹ sư kiểm định kỹ thuật hỗ trợ <strong>Nhóm G07 — CourtBook</strong> (Ứng dụng đặt sân cầu lông trong trường — cố ý tách khỏi 6 đề tài gợi ý ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a> để bạn luyện đầy đủ kỹ thuật mà không chép lời giải cho đề tài của chính mình). Chỉ còn 48 giờ nữa là tới buổi review, tính năng "viên ngọc" đặt sân của nhóm tưởng như ổn khi một người bấm chậm rãi trên <code>localhost</code>, nhưng lập tức sập khi thử tải thật: hai người bấm cùng lúc đều đặt trúng Sân A1, người chơi đặt quá 2 sân/ngày và hủy sát giờ chơi 5 phút vẫn trót lọt, Người chơi B hủy được đơn của Người chơi A, bảng RTM bỏ sót hai Use Case, lập trình viên tự đóng Bug GitLab trước khi người kiểm thử (QA) kiểm lại, còn bản React Native vừa chết cứng trên máy ảo Android vừa trả lỗi giả khi mạng Wi-Fi chập chờn.</p>

<p><img src="https://media.cuongthai.com/images/academy/WDP301/wdp301-d5-4-lab-a1.webp" alt="Minh hoạ ba trụ cột Lab Chương 5 nối tính năng lõi viên ngọc an toàn tương tranh, bộ kiểm thử tự động kèm ma trận truy vết và tích hợp Git, cùng gói mã dùng chung cho Web và React Native đi qua cổng kiểm toán tự động để đóng gói Mốc dự án 5"></p>

<p>Trước khi bước vào Trụ cột 3 bên dưới, hãy nắm gọn một câu <strong>"idempotent" (lũy đẳng) là gì</strong>: <em>một thao tác gửi lại nhiều lần vẫn chỉ cho đúng một kết quả duy nhất như khi gửi một lần</em> (nhờ đó khi mạng điện thoại bị rớt và app tự gửi lại lệnh đặt sân, hệ thống chỉ tạo đúng 1 đơn chứ không đặt đúp hay báo lỗi oan).</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trụ cột 1 &middot; Bài 5.1</span><span class="lz-t">"Viên ngọc" an toàn tương tranh</span><span class="lz-d">Áp chặt <code>BR-01..BR-05</code>: tiêm đồng hồ <code>nowMs</code>, mốc đặt trước 30 phút, phụ phí giờ vàng, khóa duy nhất nguyên tử (<code>E11000</code> &rarr; <code>409</code>), hạn mức ngày, mốc hủy 120 phút và chống IDOR (Mục kiểm 1–4).</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 2 &middot; Bài 5.2</span><span class="lz-t">Bộ test, RTM, Bug Log &amp; Cổng Git</span><span class="lz-d">Chạy thật <code>node:test</code> (unit test + API test trong tiến trình + <code>Promise.allSettled</code>), RTM phủ 100% <code>TC &harr; UC &harr; BR</code>, quy trình QA kiểm lại rồi mới đóng Bug, và gộp nhánh hằng ngày có test gác cổng (Mục kiểm 5–7 + demo Git).</span></div>
  <div class="lz-step"><span class="lz-k">Trụ cột 3 &middot; Bài 5.3</span><span class="lz-t">Gói dùng chung Web &amp; React Native</span><span class="lz-d">Tách <code>packages/shared/</code> thuần JS, đổi <code>10.0.2.2</code> cho Android Emulator &amp; ép biến môi trường cho máy thật, xác thực 2 chế độ <code>X-Client-Platform</code>, ngắt chờ <code>AbortController</code>, thử lại có chọn lọc và <code>Idempotency-Key</code> kèm băm SHA-256 (Mục kiểm 8–12).</span></div>
  <div class="lz-step"><span class="lz-k">Mốc dự án 5</span><span class="lz-t">Áp vào đề tài của chính bạn</span><span class="lz-d">Chuyển nguyên bộ chứng minh tương tranh, bộ test tự động, RTM, Bug Log và bản ADR đa client vào đề tài đã đăng ký ở Bài 0.7 (gắn tag <code>m5-core-feature-tests-v1.0</code>).</span></div>
</div>

<p class="note-ct"><strong>Liên kết nền tảng &amp; học sâu:</strong> Nền tảng kiểm thử đã được học ở môn <a href="/academy/courses/software-testing">SWT301</a> và nền giao diện di động ở <a href="/academy/courses/multiplatform-mobile-app-development">MMA301</a> (kèm phần mở rộng ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-8-1-advanced">Bài 8.1</a>). Khi muốn học sâu hơn để tự tin đi thực tập OJT và phỏng vấn, kết hợp thêm <a href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan">Testing 1.4 (Test hàm thuần &amp; giá trị biên)</a>, <a href="/courses/testing/learn?lessonSlug=tst-2-2-thoi-gian">Testing 2.2 (Kiểm soát thời gian &amp; bẫy UTC+7)</a>, <a href="/courses/testing/learn?lessonSlug=tst-5-1-supertest">Testing 5.1 (Test API HTTP trong tiến trình)</a>, <a href="/courses/react-native/learn?lessonSlug=rn-5-2-securestore">React Native 5.2 (SecureStore)</a>, <a href="/courses/react-native/learn?lessonSlug=rn-5-4-offline-tinh-huong">React Native 5.4 (Thiết kế cho lúc mạng yếu)</a> và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Agile Teamwork 7.1 (Lập trình viên và Tester)</a>.</p>

<h3>2. Yêu cầu bài Lab: 6 việc cần làm để sửa trọn 12 lỗi Chương 5</h3>
<p>Trước khi đọc mã khởi đầu bị lỗi, hãy lần theo trọn vẹn đường đi của một yêu cầu đặt sân trong Nhóm G07 — từ cả trình duyệt React Web lẫn điện thoại React Native, đi qua gói dùng chung <code>packages/shared/</code>, qua cổng xác thực và chống trùng lặp của Express 5, xuống tới chỉ mục duy nhất nguyên tử:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Client Web hoặc Mobile</span><span class="lz-d">Gọi <code>packages/shared/</code>: phân giải URL theo nền tảng (<code>localhost</code> vs <code>10.0.2.2</code> vs biến môi trường), gắn <code>X-Client-Platform</code>, <code>Idempotency-Key</code> và hẹn giờ ngắt <code>AbortController</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cổng Auth &amp; Idempotency</span><span class="lz-d">Express kiểm JWT (không bao giờ tin <code>body.playerId</code>) và băm SHA-256 dữ liệu gửi lên: retry giống hệt trả lại <code>201</code> cũ, tái dùng key đổi payload trả <code>409 IDEMPOTENCY_CONFLICT</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Luật nghiệp vụ thuần</span><span class="lz-d">Kiểm tra <code>BR-02</code> (tiêm <code>nowMs</code>, đặt trước &ge; 30 phút, phụ phí giờ vàng +20%) hoàn toàn tách rời CSDL trước khi đi vào bước ghi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hạn mức &amp; Khóa duy nhất nguyên tử</span><span class="lz-d">Kiểm hạn mức ngày <code>BR-03</code> (&le; 2 đơn đang mở/ngày) và khóa duy nhất bán phần <code>(courtId, slotStartIso)</code> trong cùng một bước nguyên tử (không xen <code>await</code>); lỗi trùng khóa <code>11000</code> dịch thành <code>409 SLOT_CONFLICT</code>; hủy đơn thì giải phóng khóa.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Bộ test &amp; Cổng Git</span><span class="lz-d">Mỗi nhánh nhỏ đều chạy <code>node --test</code> (unit + API trong tiến trình + cuộc đua <code>Promise.allSettled</code>) và kiểm RTM trước khi gộp vào <code>main</code>.</span></div>
</div>

<p>Nhiệm vụ của bạn là sửa sạch toàn bộ <strong>12 hạng mục kiểm toán đang báo đỏ</strong> của Nhóm G07 theo <strong>6 yêu cầu đánh số</strong> dưới đây:</p>
<ol>
  <li><strong>Làm luật đặt sân thuần túy, lặp lại ổn định và đúng từng giá trị biên (Mục kiểm 1 — CQ6.2):</strong>
    <ul>
      <li>Thay <code>Date.now()</code> bằng tham số thời gian tiêm vào <code>nowMs</code> trong <code>isLeadTimeValid(dateStr, timeStr, nowMs, 30)</code>; dùng dấu <code>&gt;= 30</code> phút (đúng 30 phút cho đặt, 29 phút từ chối) và chặn ngày tràn lịch như <code>2030-02-30</code>.</li>
      <li>Bổ sung luật tính giá giờ vàng trong <code>calculateCourtPrice()</code>: khung bắt đầu từ <code>17:00</code> đến <code>20:59</code> giờ Việt Nam (+07:00) cộng thêm <code>+20%</code> (ví dụ sân 120.000đ/giờ lúc <code>18:00</code> trong 60 phút phải bằng <code>144000</code>).</li>
    </ul>
  </li>
  <li><strong>Triệt tiêu tranh chấp đặt trùng (race condition) &amp; khóa chặt vòng đời đơn + chống IDOR (Mục kiểm 2, 3, 4 — CQ6.2, CQ7.2):</strong>
    <ul>
      <li>Thay kiểu kiểm-trước-ghi-sau đầy khe hở tranh chấp bằng chỉ mục khung giờ đang mở nguyên tử mô phỏng <em>Partial Unique Index</em> (chỉ mục duy nhất bán phần) của MongoDB (ném lỗi <code>code: 11000</code> rồi dịch thành <code>409 SLOT_CONFLICT</code>). Khi đơn bị hủy (<code>CANCELLED</code>), xóa khóa khỏi chỉ mục để mở lại sân ngay cho lượt đặt mới (<code>BR-01</code>).</li>
      <li>Thực thi <code>BR-03</code> (mỗi <code>PLAYER</code> tối đa 2 đơn <code>PENDING</code>/<code>CONFIRMED</code> trong cùng một ngày &rarr; đơn thứ 3 trả <code>409 DAILY_QUOTA_EXCEEDED</code>) <strong>trong cùng bước nguyên tử với lệnh ghi</strong> — tuyệt đối không đặt <code>await</code> giữa lúc đếm và lúc ghi, nếu không 1 người bắn 3 request song song vào 3 khung giờ khác nhau sẽ đều thấy <code>count=0</code> và vượt hạn mức (ngoài đời thật với MongoDB, kiểm hạn mức trong một bước nguyên tử bằng bộ đếm <code>{ playerId, slotDate }</code> cập nhật <code>$inc</code> có điều kiện <code>count &lt; 2</code>, hoặc bọc trong transaction trên replica set). Đồng thời thực thi <code>BR-04</code> (<code>PLAYER</code> phải hủy trước &ge; 120 phút, trễ hơn trả <code>422 TOO_LATE_TO_CANCEL</code>; <code>STAFF</code>/<code>ADMIN</code> hủy được mọi lúc; hủy đơn <code>COMPLETED</code>/<code>CANCELLED</code> trả <code>409 INVALID_STATUS_TRANSITION</code>).</li>
      <li>Thực thi <code>BR-05</code>: luôn lấy <code>playerId = req.user.sub</code> từ JWT đã xác thực (phớt lờ <code>req.body.playerId</code>) và kiểm tra <strong>quyền sở hữu / vai trò (<code>403 FORBIDDEN</code>) TRƯỚC khi kiểm trạng thái đơn (<code>409</code>) và mốc 120 phút (<code>422</code>)</strong> để Người chơi B hủy đơn đã <code>COMPLETED</code> của Người chơi A không bị rò rỉ thông tin trạng thái (ở các hệ thống bảo mật cao ngoài đời thật, có thể trả <code>404 Not Found</code> cho đơn của người khác để giấu luôn sự tồn tại của mã đơn).</li>
    </ul>
  </li>
  <li><strong>Chấn chỉnh kỷ luật test, Ma trận truy vết RTM và quy trình Nhật ký Bug GitLab (Mục kiểm 5, 6, 7 — CQ7.2, CLO4):</strong>
    <ul>
      <li>Đảm bảo bộ test dùng đồng hồ tiêm vào, bắn yêu cầu tương tranh thật bằng <code>Promise.allSettled</code>, không nuốt lỗi khẳng định (<em>assertion</em>), và gọi Express trong tiến trình mà không cần mở cổng mạng.</li>
      <li>Mở rộng tập Test Case phủ 100% <code>UC-03..UC-06</code> và <code>BR-01..BR-06</code>, đồng thời viết hàm <code>auditRtm()</code> thật để tự phát hiện mọi Use Case hay Business Rule bị bỏ sót.</li>
      <li>Sửa mẫu Bug Report &amp; bộ kiểm quy trình GitLab: bắt buộc &ge; 2 bước tái hiện cụ thể, tách rõ Mong đợi (<em>Expected</em>) vs Thực tế (<em>Actual</em>), tách riêng <code>Severity</code> (mức nghiêm trọng kỹ thuật) với <code>Priority</code> (mức độ ưu tiên xử lý), cấm dùng <code>Closes #id</code> / <code>Fixes #id</code> trong MR để tự đóng bug (phải dùng <code>Related to #id</code> + nhãn <code>status::ready-for-retest</code>), và chỉ QA / người báo lỗi được đóng sau khi kiểm lại PASS.</li>
    </ul>
  </li>
  <li><strong>Hợp nhất Web &amp; React Native trên gói thuần JS <code>packages/shared/</code> (Mục kiểm 8 &amp; 9 — CQ4.3, CQ7.3):</strong>
    <ul>
      <li>Sửa <code>resolveApiBaseUrl()</code> trả về <code>http://10.0.2.2:&lt;PORT&gt;/api/v1</code> cho máy ảo Android Emulator, <code>http://localhost:&lt;PORT&gt;/api/v1</code> cho Web và iOS Simulator, và ném lỗi cấu hình rõ ràng trên điện thoại thật nếu thiếu biến môi trường <code>EXPO_PUBLIC_API_BASE_URL</code>.</li>
      <li>Gỡ bỏ hoàn toàn phụ thuộc trực tiếp vào <code>window.localStorage</code> khỏi <code>packages/shared/</code> bằng cách tiêm bộ chuyển đổi lưu trữ <code>tokenStorage</code> (Web giữ trên RAM, Mobile nối <code>expo-secure-store</code>). Hỗ trợ xác thực hai chế độ qua header <code>X-Client-Platform: web|mobile</code>: Web nhận cookie <code>HttpOnly</code> (không lộ refresh token trong JSON); Mobile nhận JSON refresh token và xoay vòng (<em>rotate</em>) sạch sẽ khi gặp <code>401</code>.</li>
    </ul>
  </li>
  <li><strong>Thêm ngắt chờ <code>AbortController</code>, thử lại có chọn lọc và <code>Idempotency-Key</code> băm SHA-256 (Mục kiểm 10, 11, 12 — CQ7.3):</strong>
    <ul>
      <li>Ngắt các request bị treo bằng <code>AbortController</code> sau <code>timeoutMs</code>. Chỉ cho phép tự động thử lại khi lỗi mạng với lệnh <code>GET</code> hoặc lệnh <code>POST</code> có gắn rõ <code>Idempotency-Key</code> (tuyệt đối không retry mù <code>POST /bookings</code> không có key).</li>
      <li>Phía Express, gắn phạm vi mỗi <code>Idempotency-Key</code> theo từng người dùng đăng nhập và lưu mã băm SHA-256 của <code>(userId, method, path, body)</code>. Nếu app Mobile rớt mạng ngay sau khi server lưu xong rồi thử lại cùng key + cùng dữ liệu, server phát lại đúng phản hồi <code>201</code> ban đầu (kèm header <code>X-Idempotent-Replay: true</code>); nếu tái dùng key đó cho sân/khung giờ khác, trả <code>409 IDEMPOTENCY_CONFLICT</code>.</li>
    </ul>
  </li>
  <li><strong>Chứng minh bằng bộ <code>node:test</code> chạy thật và quy trình tích hợp nhánh Git có test gác cổng:</strong>
    <ul>
      <li>Chạy <code>03-bo-test-node-test.mjs</code> (8 ca kiểm thử tự động phủ unit, API, cuộc đua 2 người đặt cùng slot, cuộc đua 1 người bắn 3 khung giờ khác nhau kiểm hạn mức <code>BR-03</code>, thứ tự chống IDOR và idempotency di động) cùng <code>04-tich-hop-nhanh-va-cong-test.sh</code> (2 lập trình viên gộp các nhánh tính năng nhỏ trong ngày với <code>node --test</code> gác cổng trước khi gắn tag <code>m5-core-feature-tests-v1.0</code>).</li>
    </ul>
  </li>
</ol>

<p><strong>Bảng tra nhanh lỗi tích hợp &amp; kiểm thử Chương 5 (CQ7.3):</strong></p>
<table>
  <thead>
    <tr><th>Triệu chứng khi chạy test hoặc demo Mobile</th><th>Nguyên nhân gốc</th><th>Cách sửa triệt để</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Unit test tháng 12 xanh, sang tháng 1 đỏ (hoặc sang máy bạn bị đỏ)</strong></td><td>Hàm luật nghiệp vụ gọi thẳng <code>Date.now()</code> hoặc parse ngày thiếu <code>+07:00</code>.</td><td>Tiêm tham số <code>nowMs</code> tường minh và parse ngày Việt Nam chặt theo <code>+07:00</code> kèm kiểm tra tràn lịch.</td></tr>
    <tr><td><strong>Test tương tranh vẫn xanh dù CHƯA tạo unique index</strong></td><td>Viết hai lệnh <code>await book(); await book();</code> chạy nối tiếp nhau thay vì bắn song song.</td><td>Tung cả hai Promise trước khi chờ bằng <code>Promise.allSettled([req1, req2])</code> và khẳng định bộ mã trạng thái sau sắp xếp là <code>[201, 409]</code>.</td></tr>
    <tr><td><strong>Android Emulator báo <code>Network request failed</code> dù Web gọi bình thường</strong></td><td>App di động gọi <code>http://localhost:19966</code> — trong máy ảo, <code>localhost</code> là chính chiếc máy ảo đó chứ không phải laptop.</td><td>Dùng <code>resolveApiBaseUrl()</code>: <code>10.0.2.2</code> cho Android Emulator, <code>localhost</code> cho iOS Simulator, và <code>EXPO_PUBLIC_API_BASE_URL</code> (hoặc <code>adb reverse</code> cho Android cắm cáp USB) với điện thoại thật.</td></tr>
    <tr><td><strong>Khách bấm "Đặt sân" trong thang máy &rarr; app báo "Khung giờ đã có người đặt" dù chính họ vừa đặt trúng</strong></td><td>Server đã ghi xong đơn, phản hồi bị rớt giữa đường, app thử lại <code>POST /bookings</code> nhưng server không hỗ trợ phát lại theo <code>Idempotency-Key</code>.</td><td>Client sinh một <code>Idempotency-Key</code> cho mỗi lượt gửi; server lưu <code>{ payloadHash, status, body }</code> để phát lại <code>201</code> khi payload y hệt và báo <code>409 IDEMPOTENCY_CONFLICT</code> khi đổi payload.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nhầm kho <code>Map</code> trong RAM là bằng chứng tương tranh ngoài đời thật, hoặc viết test "xanh giả" (false positive) luôn qua dù mã sai.</strong> Có hai cái bẫy khiến rất nhiều nhóm mất điểm ngay trước buổi On-going Assessment 3. Thứ nhất, kho bộ nhớ trong Node.js giúp bạn chứng minh nhanh tầng service biết dịch mã lỗi <code>11000</code> thành <code>409 SLOT_CONFLICT</code> mà không cần bật MongoDB — nhưng khi triển khai thật, độ an toàn tuyệt đối giữa nhiều request hay nhiều tiến trình chỉ được đảm bảo bởi <strong>Partial Unique Index</strong> ngay trong MongoDB trên <code>{ courtId: 1, slotStartIso: 1 }</code> với <code>partialFilterExpression: { status: { &#36;in: ['PENDING', 'CONFIRMED'] } }</code> (<strong>cần MongoDB &ge; 6.0</strong> — MongoDB Atlas hiện tại đạt; bản cũ hơn &lt; 6.0 báo lỗi khi dùng <code>$in</code> trong <code>partialFilterExpression</code>, khi đó cách dự phòng là đặt thêm trường boolean <code>isActive: true</code> rồi lọc bằng so sánh bằng <code>{ isActive: true }</code> hoặc dùng <code>$exists</code>). Hãy kiểm chứng trực tiếp chỉ mục này trên MongoDB Atlas hoặc MongoDB cục bộ trước ngày bảo vệ. Thứ hai, đặt phép khẳng định bên trong <code>try { ... } catch {}</code> mà không ném lại lỗi (hoặc quên <code>await</code> trong test bất đồng bộ) sẽ làm test lúc nào cũng báo xanh kể cả khi nghiệp vụ hỏng hoàn toàn — hãy luôn thấy test ĐỎ trên mã lỗi trước rồi mới tin màu XANH sau khi sửa.</p></div>

<h3>3. Mã khởi đầu &amp; chạy bộ kiểm toán thấy 12 lỗi đỏ ngay trên máy</h3>
<p>Dưới đây là tệp mã khởi đầu chứa sẵn 12 lỗi thực tế của Nhóm G07 (<code>chay/wdp301-d5-4-lab/core-feature.loi.mjs</code>). Mỗi lỗi bên trong đều phản ánh đúng lỗi mà các nhóm sinh viên hay nộp sát hạn Iteration 2–3. Hãy đọc kỹ và đoán xem mỗi đoạn mã sai sẽ làm mục kiểm toán nào báo đỏ:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d5-4-lab/core-feature.loi.mjs (Mã khởi đầu chứa 12 lỗi cố ý)</span>
import express from 'express';
import jwt from 'jsonwebtoken';

const ACCESS_SECRET = 'courtbook-g07-ch5-access-demo-only';
const REFRESH_SECRET = 'courtbook-g07-ch5-refresh-demo-only';

<span class="tok-comment">// LỖI 1: Gọi thẳng Date.now(), dấu &gt; 30 loại oan mốc đúng 30p, quên phụ phí giờ vàng +20%</span>
export function isLeadTimeValidBuggy(dateStr, timeStr) {
  const slotMs = Date.parse(&#96;&#36;{dateStr}T&#36;{timeStr}:00+07:00&#96;);
  const diffMinutes = (slotMs - Date.now()) / 60000;
  return diffMinutes &gt; 30;
}
export function calculateCourtPriceBuggy(pricePerHour, _startTimeVn, durationMinutes) {
  return Math.round((pricePerHour * durationMinutes) / 60);
}

<span class="tok-comment">// LỖI 5, 6, 7: Kỷ luật test sai, hàm auditRtm mù, và Dev tự đóng bug bằng Fixes #58</span>
export const testDisciplineManifestBuggy = {
  usesInjectedClock: false, concurrencyUsesPromiseAllSettled: false,
  swallowsAssertionError: true, apiTestRunsInProcessWithoutPort: false,
};
export const rtmDatasetBuggy = {
  useCases: ['UC-03', 'UC-04', 'UC-05', 'UC-06'],
  businessRules: ['BR-01', 'BR-02', 'BR-03', 'BR-04', 'BR-05', 'BR-06'],
  testCases: [
    { id: 'TC-01', uc: 'UC-03', brs: ['BR-01', 'BR-02'] },
    { id: 'TC-02', uc: 'UC-04', brs: ['BR-03', 'BR-05'] },
  ],
};
export function auditRtmBuggy() { return { uncoveredUcs: [], uncoveredBrs: [], ok: true }; }
export const bugWorkflowBuggy = {
  ticket: { id: '#58', title: 'Dat san bi loi', reproductionSteps: [], expected: '', actual: 'Man hinh bao loi', severity: null, priority: 'HIGH' },
  mrDescription: 'Fixes #58 — Da sua xong', closedByRole: 'DEV', retestedBeforeClose: false,
};
export function validateBugWorkflowBuggy() { return { ok: true, issues: [] }; }

<span class="tok-comment">// LỖI 8, 9, 10: Cứng localhost cho Android, dính biến trình duyệt, retry mù POST, thiếu timeout</span>
export function resolveApiBaseUrlBuggy({ port = 19966 } = {}) { return &#96;http://localhost:&#36;{port}/api/v1&#96;; }
export function createSharedApiClientBuggy({ baseUrl, tokenStorage, fetchImpl }) {
  const browserStorage = (typeof globalThis.window !== 'undefined' &amp;&amp; globalThis.window?.localStorage) || {
    _m: new Map(), getItem(k) { return this._m.get(k) ?? null; }, setItem(k, v) { this._m.set(k, v); },
  };
  let accessToken = null;
  return {
    usesBrowserGlobalDirectly: true,
    async request(path, { method = 'GET', body, idempotencyKey } = {}) {
      const token = accessToken || (await tokenStorage?.getAccessToken?.());
      const headers = { 'content-type': 'application/json' };
      if (token) headers.authorization = &#96;Bearer &#36;{token}&#96;;
      if (idempotencyKey) headers['idempotency-key'] = idempotencyKey;
      let lastErr;
      for (let attempt = 0; attempt &lt; 2; attempt++) {
        try {
          const res = await fetchImpl(&#96;&#36;{baseUrl}&#36;{path}&#96;, { method, headers, body: body ? JSON.stringify(body) : undefined });
          const data = await res.json();
          if (res.status === 401 &amp;&amp; path !== '/auth/login') {
            const rr = await fetchImpl(&#96;&#36;{baseUrl}/auth/refresh&#96;, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify({ refreshToken: browserStorage.getItem('rt') }) });
            if (rr.ok) { accessToken = (await rr.json()).data?.accessToken || null; continue; }
          }
          return { status: res.status, data, attempts: attempt + 1 };
        } catch (err) { lastErr = err; }
      }
      throw lastErr;
    },
  };
}

<span class="tok-comment">// LỖI 2, 3, 4, 11, 12: Tranh chấp check-then-insert, thiếu quota/120p/vòng đời, hở IDOR, bỏ qua Idempotency-Key</span>
export function createBuggyCourtBookApp({ nowMs = Date.parse('2030-06-15T10:00:00+07:00') } = {}) {
  const app = express(); app.use(express.json());
  const bookings = [{ id: 'bk-done-1', courtId: 'crt-01', playerId: 'u-player-a', slotDate: '2030-06-14', slotTime: '18:00', slotStartIso: '2030-06-14T11:00:00.000Z', durationMinutes: 60, totalPrice: 144000, status: 'COMPLETED' }];
  let seq = 1;
  <span class="tok-comment">// ... (rút gọn route auth; xem bản đủ tại chay/wdp301-d5-4-lab/core-feature.loi.mjs)</span>
  app.post('/api/v1/bookings', requireAuth, async (req, res) =&gt; {
    const { courtId, slotDate, slotTime, durationMinutes = 60 } = req.body || {};
    const slotStartIso = new Date(&#96;&#36;{slotDate}T&#36;{slotTime}:00+07:00&#96;).toISOString();
    const existing = bookings.find((b) =&gt; b.courtId === courtId &amp;&amp; b.slotStartIso === slotStartIso);
    await new Promise((r) =&gt; setTimeout(r, 5)); <span class="tok-comment">// Khe hở tranh chấp! Cả hai request đều vượt qua!</span>
    if (existing) return res.status(409).json({ success: false, error: { code: 'SLOT_CONFLICT', message: 'Slot taken', details: [] } });
    const booking = { id: &#96;bk-&#36;{seq++}&#96;, courtId, playerId: req.body.playerId || req.user.sub, slotDate, slotTime, slotStartIso, durationMinutes, totalPrice: calculateCourtPriceBuggy(120000, slotTime, durationMinutes), status: 'CONFIRMED', createdAt: new Date(nowMs).toISOString() };
    bookings.push(booking);
    return res.status(201).json({ success: true, data: booking });
  });
  app.patch('/api/v1/bookings/:id/cancel', requireAuth, (req, res) =&gt; {
    const b = bookings.find((x) =&gt; x.id === req.params.id);
    if (!b) return res.status(404).json({ success: false, error: { code: 'NOT_FOUND', message: 'Not found', details: [] } });
    b.status = 'CANCELLED'; <span class="tok-comment">// Không kiểm IDOR, không kiểm mốc 120p, cho hủy cả đơn COMPLETED!</span>
    return res.status(200).json({ success: true, data: b });
  });
  return { app, bookings };
}</code></pre>

<p>Chạy bộ kiểm toán tự động 12 hạng mục trên bản khởi đầu (<code>node chay/wdp301-d5-4-lab/01-kiem-toan-ban-loi.mjs</code>) và quan sát trọn 12 lỗi đỏ — output chạy thật chép nguyên văn:</p>

<div class="out">=== KIEM TOAN CHUONG 5 (COURTBOOK NHOM G07): BAN KHOI DAU (CHUA SUA) ===
[FAIL] #01 BR-02: Tiem nowMs, moc bien 30p &amp; gia gio vang +20% -&gt; args=2, 30p=true, 29p=true, peak=120000, normal=120000
[FAIL] #02 BR-01: Chong trung tuong tranh (201+409) &amp; mo lai slot khi huy -&gt; race=[201,201], code=none, rebook=409
[FAIL] #03 BR-03 &amp; BR-04: Han muc 2 don/ngay (ke ca tuong tranh), moc huy 120p &amp; chan huy COMPLETED -&gt; quota3rd=201(none), quotaRace=[201,201,201], cancel119m=200, cancelDone=200
[FAIL] #04 BR-05: Lay playerId tu JWT &amp; chan IDOR huy don nguoi khac (403 truoc trang thai) -&gt; owner=u-player-a, idorCancel=200, idorCompleted=200
[FAIL] #05 Ky luat bo test: dong ho tiem, Promise.allSettled, khong xanh gia -&gt; clock=false, allSettled=false, swallow=true
[FAIL] #06 RTM Truy vet TC &lt;-&gt; UC &lt;-&gt; BR phu 100% &amp; tu bat lo hong -&gt; datasetOk=true, detectorCaughtUcs=0, detectorCaughtBrs=0
[FAIL] #07 GitLab Bug Log: du buoc tai hien, tach Severity/Priority, QA dong sau retest -&gt; workflowOk=true, probeCaught=0
[FAIL] #08 packages/shared URL resolver: Android 10.0.2.2 &amp; ep env cho may that -&gt; android=http://localhost:19966/api/v1, physicalGuard=false
[FAIL] #09 Shared adapter khong dung localStorage + Dual Auth Web cookie / Mobile JSON -&gt; webCookieOnly=false, mobileJson=true, refreshedBooking=401
[FAIL] #10 AbortController timeout &amp; CAM retry POST khi khong co Idempotency-Key -&gt; hangAborted=false, postNoKeyAttempts=2
[FAIL] #11 BR-06: Mang rot sau khi server luu -&gt; retry voi Idempotency-Key tra lai 201 -&gt; status=409, attempts=2, bookingId=none
[FAIL] #12 BR-06: Tai su dung Idempotency-Key voi payload khac -&gt; 409 IDEMPOTENCY_CONFLICT -&gt; status=201, code=none
TONG KET: 0/12 PASS (12 FAIL)</div>

<div class="callout danger"><p><strong>Góc kẻ xấu &amp; Sự cố thực tế — 12 lỗi này bị khai thác như thế nào ngoài đời thật:</strong></p>
<ul>
  <li><strong>Khai thác tranh chấp (Race Condition) để đặt trùng &amp; lách hạn mức:</strong> Kẻ xấu (hoặc hai người chơi cùng săn khung giờ vàng 18:00) dùng script bắn 5 request song song bằng <code>Promise.all</code>. Khi không có khóa duy nhất nguyên tử, mọi request đều lọt qua bước kiểm tra trước khi ghi — tạo ra nhiều đơn trùng một sân và dễ dàng vượt hạn mức 2 đơn/ngày.</li>
  <li><strong>Giả mạo danh tính &amp; phá hoại bằng IDOR (<code>BR-05</code>):</strong> Vì endpoint cũ tin <code>req.body.playerId</code> và bỏ qua kiểm tra chủ sở hữu <code>booking.playerId === req.user.sub</code>, một tài khoản xấu có thể đặt sân dưới tên đối thủ để khóa hạn mức của họ, hoặc gửi <code>PATCH /api/v1/bookings/bk-1/cancel</code> để hủy sạch sân giờ đẹp của người khác.</li>
  <li><strong>Lộ token dạng chữ thường trên điện thoại &amp; đặt nhầm khi mạng rớt:</strong> Lưu refresh token trong <code>AsyncStorage</code> không mã hóa (thay vì Keychain/Keystore qua <code>expo-secure-store</code>) làm lộ phiên đăng nhập khi máy bị chiếm quyền. Còn việc retry mù lệnh <code>POST</code> không có key — hoặc quên băm SHA-256 kiểm payload — khiến người dùng bị đặt trùng đơn hoặc âm thầm nhận nhầm mã sân cũ khi họ đã đổi sang sân khác.</li>
</ul></div>

<h3>4. Gợi ý theo 3 bậc — chỉ đọc bậc sau khi bị kẹt</h3>
<p>Hãy tự tay sửa 12 lỗi trước. Kẹt ở đâu mở Bậc 1 để lấy hướng đi, Bậc 2 để khoanh vùng đúng bẫy, và chỉ xem Bậc 3 khi bí chi tiết cài đặt:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bậc 1 &middot; Hướng nghĩ</span><span class="lz-v">Tách mã thành 3 module gọn gàng: tiện ích &amp; API client thuần JS dùng chung (<code>shared.chuan.mjs</code>), luật nghiệp vụ thuần phía server (<code>booking-rules.chuan.mjs</code>), và tầng Express 5 mỏng kèm kho nguyên tử (<code>backend.chuan.mjs</code>). Giữ <code>rtm-and-bugs.chuan.mjs</code> dạng kiểm tra tập hợp tường minh để mọi UC/BR bị sót hay câu <code>Closes #id</code> vội vàng đều tự lộ ra.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 2 &middot; Khoanh vùng bẫy</span><span class="lz-v">Mục #01 hỏng vì <code>Date.now()</code> trôi theo thời gian thật; thêm <code>nowMs</code> làm tham số thứ 3 và sửa thành <code>&gt;=</code>. Mục #02/#03 hỏng bất cứ khi nào có lệnh <code>await</code> nằm giữa bước kiểm tra và bước ghi — gom CẢ kiểm hạn mức ngày (<code>BR-03</code>) lẫn kiểm khóa slot (<code>BR-01</code>) đồng bộ bên trong <code>repo.insertAtomic()</code> và xóa khóa trong <code>repo.cancel()</code>. Mục #04 phải kiểm quyền sở hữu (<code>403</code>) TRƯỚC khi kiểm trạng thái <code>COMPLETED</code> (<code>409</code>). Mục #11/#12 cần một <code>Map</code> với khóa <code>&#96;&#36;{actorId}::&#36;{idemKey}&#96;</code> lưu mã băm SHA-256 <code>payloadHash</code>: đặt chỗ <code>state: 'in-progress'</code> TRƯỚC khi ghi, rồi cập nhật <code>{ state: 'completed', payloadHash, status, body }</code> sau khi ghi xong.</span></div>
  <div class="lz-layer"><span class="lz-k">Bậc 3 &middot; Gần lời giải</span><span class="lz-v">Trong <code>createSharedApiClient()</code>, chỉ bật retry khi <code>upperMethod === 'GET' || (upperMethod === 'POST' &amp;&amp; Boolean(idempotencyKey))</code>, bọc <code>fetchImpl</code> bằng <code>AbortController</code> + <code>setTimeout</code> (luôn <code>clearTimeout</code> trong <code>finally</code>), và gửi header <code>x-client-platform: platform</code> để <code>/auth/login</code> cùng <code>/auth/refresh</code> cấp cookie <code>HttpOnly</code> cho Web và cặp JSON xoay vòng cho Mobile.</span></div>
</div>

<h3>5. Rubric chấm điểm (thang 10) — tự chấm như giảng viên</h3>
<p>Trước khi xem lời giải tham khảo hoặc gắn tag nộp Mốc dự án 5, hãy tự chấm nghiêm túc theo bảng 5 tiêu chí tổng <strong>10,0 điểm</strong> dưới đây. Lưu ý: đây là thang tự kiểm cho Lab 5; tiêu chí chấm On-going Assessment 2/3 chính thức và bảng quy đổi LOC do giảng viên lớp quyết định.</p>

<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Tối đa</th><th>Đạt tối đa</th><th>Đạt một phần</th><th>Chưa đạt (0)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. "Viên ngọc" tương tranh &amp; Luật lõi (Mục 1–4)</strong></td><td>2,5</td><td>Đủ <code>BR-01..BR-05</code>: tiêm <code>nowMs</code>, phụ phí giờ vàng, khóa duy nhất (<code>11000</code> &rarr; <code>409</code>) + hủy mở lại sân, hạn mức 2 đơn/ngày, mốc hủy 120p, chống IDOR <code>403</code>.</td><td>Luồng đúng chạy được nhưng sót 1–2 ca biên (như mốc 119p hoặc đặt lại sau hủy).</td><td>Vẫn bị đặt trùng khi chạy <code>Promise.allSettled</code> hoặc còn lỗ hổng IDOR.</td></tr>
    <tr><td><strong>2. Bộ kiểm thử tự động <code>node:test</code> (Mục 5 + Demo 03)</strong></td><td>2,0</td><td>Unit test + API test trong tiến trình + test tương tranh thật bằng <code>Promise.allSettled</code> đều xanh, không <code>Date.now()</code> chập chờn và không test xanh giả.</td><td>Chỉ có unit test hoặc chạy test tương tranh tuần tự.</td><td>Không có bộ test chạy được hoặc test xanh giả.</td></tr>
    <tr><td><strong>3. Ma trận RTM &amp; Quy trình Bug Log GitLab (Mục 6–7)</strong></td><td>1,5</td><td>Phủ 100% <code>TC &harr; UC &harr; BR</code> kèm hàm bắt lỗ hổng; mẫu Bug đủ bước tái hiện/Mong đợi/Thực tế + tách Severity &amp; Priority; QA kiểm lại rồi mới đóng (<code>Related to #id</code>).</td><td>Có Test Case nhưng không nối UC/BR, hoặc gộp chung Severity với Priority.</td><td>Thiếu RTM và thiếu nhật ký Bug GitLab.</td></tr>
    <tr><td><strong>4. Gói <code>packages/shared/</code> Web/Mobile &amp; Idempotency (Mục 8–12)</strong></td><td>2,5</td><td>Thuần JS không dính <code>localStorage</code>, Android <code>10.0.2.2</code> + ép biến môi trường máy thật, xác thực 2 chế độ Web/Mobile, timeout <code>AbortController</code>, retry chọn lọc và <code>Idempotency-Key</code> kiểm hash SHA-256.</td><td>Chạy được URL và xác thực 2 chế độ nhưng thiếu kiểm hash payload khi retry.</td><td>Cứng <code>localhost</code>/<code>localStorage</code> hoặc retry mù <code>POST</code> không có key.</td></tr>
    <tr><td><strong>5. Tích hợp Git hằng ngày &amp; Hồ sơ Mốc 5 (Demo 04)</strong></td><td>1,5</td><td>Gộp các nhánh nhỏ sạch sau khi <code>node --test</code> xanh, cập nhật hồ sơ Mốc 5 trên OneDrive và gắn tag <code>m5-core-feature-tests-v1.0</code> lên GitLab.</td><td>Mã chạy tốt nhưng dồn trên 1 nhánh lớn, thiếu cổng test hoặc thiếu tag.</td><td>Gộp nhánh "Big Bang" sát giờ nộp và không có hồ sơ.</td></tr>
  </tbody>
</table>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dùng mãi một <code>Idempotency-Key</code> tĩnh khi người dùng sửa lại form, bỏ qua tình huống retry khi request đầu còn đang chạy, hoặc để lập trình viên ghi <code>Closes #58</code> tự đóng Bug trong Merge Request.</strong> Ba sai lầm tinh vi rất hay gặp ở Iteration 3. Thứ nhất, nếu màn hình đặt sân React/React Native chỉ sinh <code>Idempotency-Key</code> một lần lúc mở trang mà không tạo khóa mới khi người dùng đổi <code>courtId</code> hay <code>slotTime</code>, lần bấm gửi thứ hai sẽ dính ngay <code>409 IDEMPOTENCY_CONFLICT</code> — hãy gắn khóa với một bộ dữ liệu gửi cụ thể và sinh UUID mới mỗi khi đổi lựa chọn hoặc sau khi đã nhận <code>201</code>. Thứ hai, cơ chế phát lại <code>201</code> chỉ đúng khi request đầu <em>đã ghi xong</em>: nếu client hết thời gian chờ và gửi lại lúc request đầu vẫn đang chạy mà server chỉ lưu key sau khi insert, request hai sẽ không thấy cache và đụng <code>409 SLOT_CONFLICT</code> oan — hãy "đặt chỗ" key ở trạng thái <code>in-progress</code> trước khi ghi và trả <code>409</code> (<code>IDEMPOTENCY_IN_PROGRESS</code>) hoặc <code>425 Too Early</code> báo client chờ thử lại. Thứ ba, viết <code>Closes #58</code> trong mô tả Merge Request sẽ khiến GitLab đóng luôn Bug ngay lúc merge mà QA chưa hề kiểm lại trên nhánh chung; luôn viết <code>Related to #58</code> + gắn nhãn <code>status::ready-for-retest</code> để người báo lỗi / QA xác nhận đạt rồi mới đóng.</p></div>

<h3>6. 🛠 Mốc dự án 5: Hoàn thiện Tính năng lõi, Bộ test &amp; Gói đa client cho đề tài của chính bạn</h3>
<p>Bây giờ hãy chuyển nguyên cả ba trụ cột Chương 5 vào <strong>đề tài xuyên suốt bạn đã đăng ký ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d0-7-bat-dau-tai-day">Bài 0.7</a></strong> (xây tiếp trên nền API bảo mật của <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d3-4-lab">Mốc dự án 3</a> và React SPA của <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d4-4-lab">Mốc dự án 4</a>). Bảng dưới đây dịch rõ Mốc dự án 5 sang đủ 6 đề tài gợi ý và Ô tự chọn số 7:</p>

<table>
  <thead>
    <tr><th>#</th><th>Đề tài bạn đăng ký (Bài 0.7)</th><th>Luật "Viên ngọc" an toàn tương tranh (Bài 5.1)</th><th>Bộ test tự động &amp; RTM bắt buộc (Bài 5.2)</th><th>Gói <code>packages/shared/</code> &amp; Mobile tuỳ chọn (Bài 5.3)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1</strong></td><td><strong>Đặt lịch phòng khám</strong> <em>(đề tài mẫu bài dạy)</em></td><td>Partial Unique Index trên <code>(doctorId, slotStartIso)</code> cho trạng thái mở &rarr; <code>409</code>; đặt trước 30p, tối đa 3 lịch mở, hủy trước 120p.</td><td><code>node:test</code> unit + API trong tiến trình + cuộc đua <code>Promise.allSettled</code> + chống IDOR + RTM phủ <code>UC-03..UC-06</code>.</td><td><code>packages/shared/</code> cho ngày/giá/API client; app Expo 4 màn Bệnh nhân tuỳ chọn (Bác sĩ, Đặt lịch, Lịch của tôi, Hồ sơ) kèm <code>Idempotency-Key</code>.</td></tr>
    <tr><td><strong>2</strong></td><td><strong>Bán vé sự kiện</strong></td><td>Trừ vé nguyên tử / khóa ghế duy nhất <code>(eventId, seatCode)</code> &rarr; <code>409 SEAT_TAKEN</code> / <code>409 OUT_OF_STOCK</code>; giới hạn số vé tối đa mỗi người mua.</td><td>Test tương tranh 2 người mua chiếc ghế/vé cuối cùng, test biên hạn hoàn vé, RTM &amp; Bug Log GitLab.</td><td>Hàm tính giá/mã giảm giá &amp; API client dùng chung; app Mobile check-in QR cho Nhân viên/Khách dùng <code>expo-secure-store</code>.</td></tr>
    <tr><td><strong>3</strong></td><td><strong>Đặt phòng Homestay</strong></td><td>Chặn trùng khoảng ngày theo phòng &rarr; <code>409 DATE_OVERLAP</code>; kiểm ngày nhận &lt; ngày trả, giá cuối tuần, biên chính sách hủy phòng.</td><td>Test biên 2 lượt ở sát nhau (<code>checkOut === nextCheckIn</code> phải cho đặt!), test đặt trùng đồng thời, chống IDOR.</td><td>Hàm đếm đêm &amp; chuẩn hóa ngày GMT+7 dùng chung; màn đặt phòng Mobile tuỳ chọn gắn <code>Idempotency-Key</code> chống rớt mạng.</td></tr>
    <tr><td><strong>4</strong></td><td><strong>Helpdesk / Quản lý ticket nội bộ</strong></td><td>Khóa nhận việc nguyên tử (2 nhân viên cùng bấm nhận 1 ticket chưa gán &rarr; <code>1&times;200 + 1&times;409 ALREADY_ASSIGNED</code>) + vòng đời trạng thái + hạn SLA.</td><td>Test hạn SLA bằng đồng hồ tiêm <code>nowMs</code>, test tranh chấp nhận ticket bằng <code>Promise.allSettled</code>, test phân quyền/IDOR.</td><td>Hàm tính hạn SLA &amp; chuyển trạng thái dùng chung; màn Mobile cho Người gửi theo dõi ticket kèm timeout + retry.</td></tr>
    <tr><td><strong>5</strong></td><td><strong>Cửa hàng E-Commerce mini</strong></td><td>Kiểm và trừ tồn kho nguyên tử + khóa mã giảm giá dùng 1 lần &rarr; <code>409 INSUFFICIENT_STOCK</code> / <code>409 VOUCHER_USED</code>; hủy đơn hoàn tồn kho.</td><td>2 người mua tranh món hàng cuối trong kho, test biên hạn voucher theo <code>nowMs</code>, chống IDOR <code>403</code> đơn hàng, đủ RTM.</td><td>Hàm tính giỏ hàng/định dạng VND &amp; checkout có <code>Idempotency-Key</code>; màn Mobile xem danh mục &amp; theo dõi đơn hàng.</td></tr>
    <tr><td><strong>6</strong></td><td><strong>Nền tảng học trực tuyến &amp; Quiz</strong></td><td>Ghi danh duy nhất + khóa nộp bài thi 1 lần/đúng giờ &rarr; <code>409 ALREADY_SUBMITTED</code>; chấm điểm phía server và chặn nộp trễ bằng đồng hồ tiêm.</td><td>Test bấm đúp nộp bài quiz đồng thời, test biên nộp trễ 1 giây, test chống IDOR giữa Giảng viên và Học viên.</td><td>Hàm định dạng điểm/đồng hồ đếm ngược &amp; API client chung; màn làm quiz Mobile chịu được rớt Wi-Fi ngắn.</td></tr>
    <tr><td><strong>7</strong></td><td><strong>Đề tài tự chọn</strong></td><td>Chọn 1 thao tác ghi sống còn nơi hai người bấm cùng lúc sẽ làm hỏng dữ liệu; bảo vệ nguyên tử (<code>11000</code>/cập nhật có điều kiện &rarr; <code>409</code>) + &ge; 4 luật nghiệp vụ.</td><td>&ge; 6 test <code>node:test</code> (luật thuần + API + <code>Promise.allSettled</code> + IDOR), RTM 100% cho UC/BR lõi, và &ge; 2 Bug GitLab có QA kiểm lại.</td><td>Tách logic thuần vào <code>packages/shared/</code> kèm phân giải URL + <code>Idempotency-Key</code>; hỏi giảng viên xác nhận có cần app React Native hay không.</td></tr>
  </tbody>
</table>

<p>Dưới đây là <strong>5 sản phẩm cụ thể</strong> cần đóng gói trên GitLab và OneDrive cho Mốc dự án 5:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tính năng lõi an toàn tương tranh + Chỉ mục MongoDB thật</div><div class="lz-nsub">Tách luật nghiệp vụ thuần khỏi Express handler, khóa duy nhất/cập nhật nguyên tử trả <code>409</code> (không bao giờ <code>500</code>), kèm bằng chứng đã tạo và kiểm Partial Unique Index trên MongoDB Atlas hoặc cục bộ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bộ kiểm thử tự động (<code>npm test</code> chạy <code>node --test</code>)</div><div class="lz-nsub">Gồm unit test (giá trị biên + tiêm <code>nowMs</code>), API test trong tiến trình (đúng/sai/biên/IDOR), và tối thiểu 1 test tương tranh thật bằng <code>Promise.allSettled</code> — chạy xanh trong vài giây.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bảng Test Case, RTM phủ 100% lõi &amp; Nhật ký Bug GitLab</div><div class="lz-nsub">Đặt tại thư mục OneDrive <code>03_Logs/</code> (đối chiếu bố cục theo mẫu <em>Guides &amp; Templates</em> giảng viên phát), không còn UC/BR lõi nào mồ côi, và Bug trên GitLab chỉ đóng sau khi QA kiểm lại PASS.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gói <code>packages/shared/</code> + Bản quyết định kiến trúc ADR-05</div><div class="lz-nsub">Định dạng, validate và API client thuần JS hỗ trợ xác thực 2 chế độ Web/Mobile, timeout <code>AbortController</code> và <code>Idempotency-Key</code> SHA-256; kèm <code>ADR-05</code> ở <code>02_SDS/</code> chốt phạm vi (và phần Mobile nếu giảng viên yêu cầu).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Lịch sử tích hợp Git hằng ngày &amp; Tag <code>m5-core-feature-tests-v1.0</code></div><div class="lz-nsub">Các nhánh nhỏ được gộp đều đặn sau khi <code>npm test</code> xanh, commit/MR thể hiện rõ đóng góp từng thành viên cho mục tiêu LOC quy đổi (180/iteration, 720/Final — hỏi giảng viên bảng quy đổi của lớp).</div></div></div>
</div>

<ul>
  <li><strong>Chế độ Nhóm (4–6 sinh viên theo FLM):</strong> Chia rõ theo nhãn GitLab: <code>scope::backend</code> phụ trách kho nguyên tử + Partial Unique Index MongoDB + middleware <code>Idempotency-Key</code>; <code>scope::shared</code> phụ trách luật thuần + API client trong <code>packages/shared/</code>; <code>scope::web</code> &amp; <code>scope::mobile</code> nối banner lỗi <code>409</code>/<code>422</code> và <code>expo-secure-store</code>; bạn phụ trách QA/Tester giữ bảng RTM, viết Test Case và kiểm lại mọi Bug có nhãn <code>status::ready-for-retest</code>. Gộp nhánh nhỏ hằng ngày để không bao giờ vỡ trận vào cuối Iteration 3!</li>
  <li><strong>Chế độ Tự học một mình (Solo Mode):</strong> Đổi vai lần lượt trong 5 phiên ngắn — Ngày 1 Kỹ sư Backend (luật lõi + khóa nguyên tử + chỉ mục MongoDB), Ngày 2 Kỹ sư Kiểm thử (<code>node:test</code> unit + API trong tiến trình + cuộc đua <code>Promise.allSettled</code>), Ngày 3 Kiến trúc sư Shared/Mobile (<code>packages/shared/</code> + <code>Idempotency-Key</code> + <code>ADR-05</code>), Ngày 4 QA Tester (RTM + tự mở và kiểm lại 2 bug thật trên GitLab), Ngày 5 Trưởng nhóm Phát hành (tách-gộp nhánh nhỏ sạch + gắn tag <code>m5-core-feature-tests-v1.0</code>). Kết hợp thêm <a href="/courses/du-an-mot-minh-5-vai">Dự án một mình 5 vai: Vận hành đồ án như công ty</a> để giữ nhịp đều.</li>
</ul>

<div class="callout ok"><p><strong>🎯 Đạt khi (Tiêu chí chốt Mốc dự án 5)</strong></p>
<ul>
  <li>Bộ kiểm toán Chương 5 trên mẫu Nhóm G07 báo <strong>12/12 <code>[PASS]</code></strong>, <code>03-bo-test-node-test.mjs</code> xanh <strong>8/8</strong> bài test (gồm cả cuộc đua 2 người đặt cùng slot lẫn cuộc đua 1 người bắn 3 khung giờ khác nhau kiểm hạn mức <code>BR-03</code> bằng <code>Promise.allSettled</code>), và <code>04-tich-hop-nhanh-va-cong-test.sh</code> gộp nhánh sạch kèm tag <code>m5-core-feature-tests-v1.0</code>.</li>
  <li>Tính năng lõi ở đề tài của chính bạn chặn trùng tương tranh bằng <code>409</code> (có cả test <code>Promise.allSettled</code> lẫn chỉ mục thật trên MongoDB), <code>npm test</code> xanh 0 lỗi, và RTM phủ 100% UC/BR lõi.</li>
  <li>Thư mục OneDrive <code>02_SDS/</code> &amp; <code>03_Logs/</code> đã cập nhật đủ, Nhật ký Bug GitLab thể hiện rõ quy trình QA kiểm lại rồi mới đóng, và tag <code>m5-core-feature-tests-v1.0</code> đã đẩy lên GitLab nhóm.</li>
</ul></div>

<h3>7. 🎯 Kiểm duyệt nhanh trước khi nộp Mốc 5: 4 câu giảng viên hay hỏi</h3>
<p>Trong buổi chấm On-going Assessment hoặc Thuyết trình cuối 45 phút mỗi nhóm, giảng viên sẽ xoáy thẳng vào tính năng lõi, bằng chứng kiểm thử và kiến trúc đa client (<strong>CQ6.2</strong>, <strong>CQ7.1</strong>, <strong>CQ7.2</strong>, <strong>CQ7.3</strong>, <strong>CQ4.3</strong>). Hãy tập trả lời thành tiếng 4 câu này:</p>

<ol>
  <li><strong>Câu 1 (CQ6.2 — Tương tranh &amp; Luật nghiệp vụ):</strong> <em>"Nếu hai người cùng bấm Đặt sân vào cùng một khung giờ tại đúng một mili-giây, nhóm em đảm bảo thế nào để không bị trùng? Hủy xong thì sân có đặt lại được không?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Kiểm tra bằng <code>findOne</code> trước khi <code>create</code> vẫn có khe hở tranh chấp. Nhóm em đặt Partial Unique Index ngay trong MongoDB trên <code>(courtId, slotStartIso)</code> chỉ áp cho các đơn đang mở <code>PENDING</code> và <code>CONFIRMED</code>. MongoDB đảm bảo chỉ 1 lệnh ghi thắng; lệnh thứ 2 nhận lỗi trùng khóa <code>E11000</code> và tầng service dịch thành <code>409 SLOT_CONFLICT</code>. Vì đơn <code>CANCELLED</code> nằm ngoài điều kiện partial index nên hủy xong là khung giờ mở lại ngay — và nhóm chứng minh cả hai bằng test <code>Promise.allSettled</code>."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Em khóa nút Đặt sân bên React và viết <code>if (existing)</code> trong Express ạ."</li>
      <li><strong>Vì sao kém:</strong> Khóa nút trên máy A không chặn được máy B, app Mobile hay lệnh <code>curl</code>; còn <code>findOne</code> ở tầng ứng dụng chắc chắn bị lọt khi hai request tới cùng lúc.</li>
    </ul>
  </li>
  <li><strong>Câu 2 (CQ7.2 — Tự kiểm &amp; Ma trận RTM):</strong> <em>"Làm sao thầy biết bộ test tự động của nhóm thật sự kiểm đúng luật SRS chứ không phải viết vài dòng <code>expect(1).toBe(1)</code> cho có?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Mọi Use Case và Business Rule lõi (<code>BR-01..BR-06</code>) đều nối thẳng sang Test Case trong bảng RTM (<code>TC-01..TC-04</code>) và xuống đúng các ca <code>node:test</code>. Nhóm em test đủ giá trị biên — đặt trước 29 vs 30 phút, hủy trước 119 vs 120 phút, đơn thứ 2 vs thứ 3 trong ngày — bằng đồng hồ tiêm <code>nowMs</code> để không bị chập chờn theo ngày chạy, kèm script quét RTM tự báo nếu còn luật nào chưa được phủ."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Nhóm em bấm thử trên Postman thấy toàn ra 200 nên chắc chạy ổn rồi ạ."</li>
      <li><strong>Vì sao kém:</strong> Bấm tay chỉ kiểm luồng thuận, dễ sót ca biên và không hề phát hiện lỗi hồi quy khi đồng đội sửa mã ở tuần sau.</li>
    </ul>
  </li>
  <li><strong>Câu 3 (CQ4.3 &amp; CQ7.3 — Gói dùng chung &amp; Tích hợp Mobile):</strong> <em>"Khi thêm app React Native dùng chung API với React Web, nhóm tránh sao chép logic và tránh lỗi xác thực hay lỗi <code>localhost</code> bằng cách nào?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Toàn bộ logic thuần JS — tính giá, kiểm ngày giờ GMT+7, phân giải URL và <code>createSharedApiClient</code> — được gom vào <code>packages/shared/</code>, tuyệt đối không import thư viện trình duyệt hay React Native. Web tiêm adapter lưu access token trên RAM với <code>X-Client-Platform: web</code> (refresh bằng cookie <code>HttpOnly</code>), còn Mobile tiêm adapter <code>expo-secure-store</code> với <code>X-Client-Platform: mobile</code> (refresh JSON có xoay vòng). Về mạng, <code>resolveApiBaseUrl</code> tự đổi máy ảo Android sang <code>10.0.2.2</code> và bắt buộc cấu hình <code>EXPO_PUBLIC_API_BASE_URL</code> cho điện thoại thật."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Nhóm em copy thư mục <code>src/utils</code> của React sang app Mobile rồi lưu JWT vào <code>AsyncStorage</code> ạ."</li>
      <li><strong>Vì sao kém:</strong> Copy mã làm luật nghiệp vụ hai bên sớm lệch nhau, còn <code>AsyncStorage</code> lưu token dạng văn bản thường thiếu an toàn.</li>
    </ul>
  </li>
  <li><strong>Câu 4 (CQ7.1 &amp; CQ7.3 — Mạng di động chập chờn &amp; Quy trình Bug):</strong> <em>"Giả sử người dùng điện thoại mất sóng 4G đúng lúc Express vừa lưu xong đơn đặt sân. App tự gửi lại thì có bị báo oan <code>409 Khung giờ đã đặt</code> không?"</em>
    <ul>
      <li><strong>Câu trả lời tốt:</strong> "Với đúng trường hợp <strong>request đầu đã lưu xong trên server</strong> và chỉ rớt phản hồi 4G trên đường về thì không bị báo oan ạ, vì client dùng chung gắn một <code>Idempotency-Key</code> cho mỗi lượt bấm đặt sân và chỉ cho phép tự retry <code>POST</code> khi có key này. Express lưu <code>{ state, payloadHash, status, body }</code> theo cặp <code>(userId, Idempotency-Key)</code> bằng mã băm SHA-256 nên lần gửi lại y hệt sẽ nhận đúng phản hồi <code>201</code> cũ (<code>X-Idempotent-Replay: true</code>), còn nếu tái dùng key đó với sân/giờ khác sẽ bị chặn bằng <code>409 IDEMPOTENCY_CONFLICT</code>. Riêng trường hợp client hết thời gian chờ và gửi lại lúc request đầu <em>vẫn đang chạy</em> thì khác: Express phải 'đặt chỗ' key ở trạng thái <code>in-progress</code> ngay trước khi ghi để trả <code>409</code> (<code>IDEMPOTENCY_IN_PROGRESS</code>) hoặc <code>425 Too Early</code> kèm hướng dẫn chờ thử lại, tránh để request hai lọt xuống đụng <code>SLOT_CONFLICT</code> oan."</li>
      <li><strong>Câu trả lời kém hay gặp:</strong> "Em cài Axios tự retry 3 lần cho mọi request lỗi mạng ạ."</li>
      <li><strong>Vì sao kém:</strong> Retry mù lệnh <code>POST</code> không có <code>Idempotency-Key</code> sẽ tạo đơn trùng hoặc trả lỗi <code>409</code> oan cho chính người vừa đặt thành công.</li>
    </ul>
  </li>
</ol>

<p><strong>Câu hỏi tình huống nhanh (1 câu trắc nghiệm):</strong> Đồng đội của bạn mở một Merge Request trên GitLab để sửa lỗi đặt trùng ở Issue <code>#58</code> và ghi dòng <code>Closes #58</code> vào phần mô tả MR. Trưởng nhóm duyệt và merge lúc 23:00 khi QA chưa kịp kiểm thử lại trên nhánh chung. Lỗ hổng lớn nhất trong cách làm này là gì?</p>
<ul>
  <li>A. GitLab từ chối các MR có chứa chữ <code>Closes #58</code>.</li>
  <li>B. <strong>Issue <code>#58</code> bị GitLab tự động đóng ngay lúc merge dù QA chưa kiểm chứng bản sửa trên nhánh tích hợp — dễ che khuất lỗi hồi quy.</strong> <em>(Đúng! Hãy ghi <code>Related to #58</code> + gắn nhãn <code>status::ready-for-retest</code>, để QA kiểm lại PASS rồi mới đóng Issue.)</em></li>
  <li>C. Lệnh <code>Closes #58</code> xóa lịch sử commit trên nhánh <code>main</code>.</li>
  <li>D. Chỉ người giữ quyền Owner của dự án mới được nhắc mã Issue trong mô tả MR.</li>
</ul>

<div class="note-ct"><p><strong>Ở công ty làm thế nào &amp; Mẹo phỏng vấn OJT FPT Software (khung STAR):</strong> Trên các hệ thống vận hành thật như <code>cuongthai.com</code> (front end Next.js, backend Node.js/Express/TypeScript, PostgreSQL qua Prisma, chạy Docker sau nginx, quản lý tiến độ trên bảng <strong>CT Work</strong> tự xây — xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-4-ct-work">Agile Teamwork 2.4</a>), đội ngũ không bao giờ thả tính năng ghi dữ liệu cốt lõi lên production chỉ vì "chạy được trên máy em". Họ khóa ràng buộc ngay tại tầng CSDL, gắn bộ test hồi quy tự động cạnh mã nguồn, quản lý chặt vòng đời lỗi tới khi kiểm lại đạt, và trình bày bằng chứng kiểm thử rõ ràng (xem <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-4-test-spec">Agile Teamwork 9.4 — Test Spec Excel &amp; Checklist UT</a>). Khi phỏng vấn OJT được hỏi <em>"Kể về một lỗi khó mà nhóm bạn đã xử lý trong đồ án WDP301"</em>, hãy trả lời đúng khung <strong>STAR</strong>: <strong>Situation</strong> (48h trước review Iteration 3, hai người bấm cùng lúc đặt trùng sân và app di động bị lỗi giả khi mạng yếu) &rarr; <strong>Task</strong> (khóa chặt tương tranh và dựng bộ test hồi quy chứng minh được) &rarr; <strong>Action</strong> (tách luật thuần tiêm <code>nowMs</code>, áp Partial Unique Index dịch <code>E11000 &rarr; 409</code>, bổ sung <code>Idempotency-Key</code> kèm hash SHA-256, viết 8 ca <code>node:test</code> có <code>Promise.allSettled</code> và đặt test làm cổng trước khi gộp nhánh Git) &rarr; <strong>Result</strong> (triệt tiêu hoàn toàn lỗi đặt trùng, 12/12 mục kiểm toán xanh và demo trôi chảy trong buổi review 45 phút).</p></div>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu phần tự sửa của bạn với bảng ánh xạ 12 bản vá dưới đây. Toàn bộ 4 module lời giải nằm trong <code>chay/wdp301-d5-4-lab/</code> và đã được chạy thật để sinh ra các khối output bên dưới.</p>

<table>
  <thead>
    <tr><th>Mục #</th><th>Lỗi ở mã khởi đầu</th><th>Cách vá chuẩn trong lời giải</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>#01</strong></td><td>Dùng <code>Date.now()</code>, dấu <code>&gt; 30</code>, thiếu phụ phí giờ vàng</td><td>Tiêm <code>nowMs</code>, dùng <code>&gt;= 30</code> + chặn tràn lịch, cộng <code>+20%</code> khung <code>17:00–20:59</code> GMT+7 (<code>shared.chuan.mjs</code>).</td></tr>
    <tr><td><strong>#02</strong></td><td>Tranh chấp kiểm-rồi-ghi bất đồng bộ; hủy không mở sân</td><td><code>repo.insertAtomic()</code> đồng bộ ném <code>code: 11000</code> &rarr; <code>409 SLOT_CONFLICT</code>; <code>repo.cancel()</code> xóa khóa khỏi <code>activeSlotIndex</code> (<code>backend.chuan.mjs</code>).</td></tr>
    <tr><td><strong>#03</strong></td><td>Thiếu hạn mức 2 đơn/ngày, thiếu mốc hủy 120p, hủy được <code>COMPLETED</code></td><td>Kiểm hạn mức ngày (&lt; 2) đồng bộ ngay trong <code>insertAtomic()</code> (không xen <code>await</code>; ngoài đời thật dùng bộ đếm <code>{ playerId, slotDate }</code> cập nhật <code>$inc</code> có điều kiện <code>&lt; 2</code>) &rarr; <code>409 DAILY_QUOTA_EXCEEDED</code>; <code>evaluateCancellation()</code> chặn mốc <code>120p</code> &amp; vòng đời trạng thái.</td></tr>
    <tr><td><strong>#04</strong></td><td>Tin <code>body.playerId</code>; hở IDOR khi hủy</td><td>Luôn gán <code>playerId: req.user.sub</code>; kiểm quyền sở hữu/vai trò (<code>403 FORBIDDEN</code>) TRƯỚC khi kiểm trạng thái (<code>409</code>) để tránh rò rỉ trạng thái đơn người khác (API bảo mật cao có thể trả <code>404</code>).</td></tr>
    <tr><td><strong>#05</strong></td><td>Đồng hồ trôi, test tương tranh tuần tự, nuốt lỗi</td><td>Cố định <code>FIXED_NOW_MS</code>, dùng <code>Promise.allSettled</code>, <code>node:assert/strict</code>, chạy Express trong tiến trình qua <code>cong-cu/goi-app.mjs</code> (<code>03-bo-test-node-test.mjs</code>).</td></tr>
    <tr><td><strong>#06</strong></td><td>RTM thiếu <code>UC-05</code>/<code>06</code> &amp; <code>BR-04</code>/<code>06</code>; hàm kiểm mù</td><td>Bổ sung <code>TC-03</code>, <code>TC-04</code> và hàm <code>auditRtm()</code> so tập hợp trả rõ UC/BR bị thiếu (<code>rtm-and-bugs.chuan.mjs</code>).</td></tr>
    <tr><td><strong>#07</strong></td><td>Thiếu bước tái hiện/Mong đợi/Severity; Dev tự đóng bug</td><td>Bắt buộc &ge; 2 bước tái hiện, Mong đợi/Thực tế, tách Severity/Priority, cấm <code>Closes/Fixes #id</code>, bắt buộc QA đóng sau retest.</td></tr>
    <tr><td><strong>#08</strong></td><td>Cứng <code>localhost</code> cho Android &amp; điện thoại thật</td><td><code>resolveApiBaseUrl()</code> trả <code>10.0.2.2</code> cho Android Emulator, <code>localhost</code> cho iOS/Web, báo lỗi nếu máy thật thiếu <code>envBaseUrl</code>.</td></tr>
    <tr><td><strong>#09</strong></td><td>Dính <code>window.localStorage</code>; Web bị lộ JSON refresh</td><td>Tiêm adapter <code>tokenStorage</code>; backend đọc <code>X-Client-Platform</code> cấp cookie <code>HttpOnly</code> cho Web và JSON xoay vòng cho Mobile.</td></tr>
    <tr><td><strong>#10</strong></td><td>Thiếu timeout; retry mù lệnh <code>POST</code> không key</td><td>Bọc fetch bằng <code>AbortController</code> + <code>timeoutMs</code>; chỉ retry <code>GET</code> hoặc <code>POST</code> có gắn <code>Idempotency-Key</code>.</td></tr>
    <tr><td><strong>#11</strong></td><td>Server phớt lờ <code>Idempotency-Key</code> &rarr; <code>409</code> oan khi retry</td><td>Đặt chỗ <code>state: 'in-progress'</code> trước khi ghi (trả <code>409</code>/<code>425</code> nếu retry lúc đang chạy); sau khi lưu xong ghi <code>{ state: 'completed', payloadHash, status: 201, body }</code> để retry sau khi lưu phát lại đúng <code>201</code> kèm <code>X-Idempotent-Replay: true</code>.</td></tr>
    <tr><td><strong>#12</strong></td><td>Không đối chiếu SHA-256 khi tái dùng key</td><td>Tính <code>hashIdempotencyPayload()</code>; nếu lệch payload trả ngay <code>409 IDEMPOTENCY_CONFLICT</code>.</td></tr>
  </tbody>
</table>

<p><strong>Sơ đồ tuần tự 4 bước trước khi đọc mã — luồng "rớt mạng &rarr; retry cùng key &rarr; phát lại 201":</strong></p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Gửi lần 1 kèm Key</span><span class="lz-d">Client gửi <code>POST /bookings</code> gắn <code>Idempotency-Key: idem-flaky-slot-01</code>. Express băm SHA-256 payload và đặt chỗ key ở trạng thái <code>in-progress</code> trước khi ghi.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Server lưu xong, mạng rớt</span><span class="lz-d">Express ghi đơn nguyên tử, chuyển key sang <code>completed</code> kèm body <code>201</code> rồi gửi phản hồi về — nhưng 4G rớt giữa đường nên điện thoại không nhận được.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Client tự retry đúng key cũ</span><span class="lz-d">Vì lệnh <code>POST</code> có gắn <code>Idempotency-Key</code> rõ ràng, <code>createSharedApiClient()</code> tự động gửi lại đúng request cũ kèm đúng key <code>idem-flaky-slot-01</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Khớp SHA-256 &rarr; phát lại 201</span><span class="lz-d">Express thấy <code>completed</code> + mã băm khớp nên phát lại nguyên phản hồi <code>201</code> cũ (<code>X-Idempotent-Replay: true</code>). Nếu lần 1 vẫn đang <code>in-progress</code> thì trả <code>409</code>/<code>425</code> bảo thử lại; nếu đổi payload thì trả <code>409 IDEMPOTENCY_CONFLICT</code>.</span></div>
</div>

<p><strong>1) Gói dùng chung thuần JavaScript (<code>chay/wdp301-d5-4-lab/shared.chuan.mjs</code>):</strong></p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/wdp301-d5-4-lab/shared.chuan.mjs — Thuần JS dùng chung cho React Web &amp; React Native</span>
export function formatVnd(amount) {
  const rounded = Math.round(Number(amount) || 0);
  const sign = rounded &lt; 0 ? '-' : '';
  const digits = String(Math.abs(rounded)).replace(/&#92;B(?=(&#92;d{3})+(?!&#92;d))/g, '.');
  return &#96;&#36;{sign}&#36;{digits} d&#96;;
}

export function parseVnSlotToMs(dateStr, timeStr) {
  if (typeof dateStr !== 'string' || typeof timeStr !== 'string') return Number.NaN;
  const dm = /^(&#92;d{4})-(&#92;d{2})-(&#92;d{2})&#36;/.exec(dateStr.trim());
  const tm = /^(&#92;d{2}):(&#92;d{2})&#36;/.exec(timeStr.trim());
  if (!dm || !tm) return Number.NaN;
  const [year, month, day, hour, minute] = [Number(dm[1]), Number(dm[2]), Number(dm[3]), Number(tm[1]), Number(tm[2])];
  if (month &lt; 1 || month &gt; 12 || day &lt; 1 || day &gt; 31 || hour &gt; 23 || minute &gt; 59) return Number.NaN;
  const check = new Date(Date.UTC(year, month - 1, day));
  if (check.getUTCFullYear() !== year || check.getUTCMonth() !== month - 1 || check.getUTCDate() !== day) return Number.NaN;
  return Date.parse(&#96;&#36;{dateStr.trim()}T&#36;{timeStr.trim()}:00+07:00&#96;);
}

export function isLeadTimeValid(dateStr, timeStr, nowMs, minLeadMinutes = 30) {
  const slotMs = parseVnSlotToMs(dateStr, timeStr);
  return !Number.isNaN(slotMs) &amp;&amp; slotMs - nowMs &gt;= minLeadMinutes * 60 * 1000;
}

export function calculateCourtPrice(pricePerHour, startTimeVn, durationMinutes) {
  if (![60, 90, 120].includes(durationMinutes)) throw new RangeError('Duration must be 60, 90, or 120 minutes');
  const hour = Number(String(startTimeVn).split(':')[0]);
  const isPeak = hour &gt;= 17 &amp;&amp; hour &lt; 21;
  const base = (pricePerHour * durationMinutes) / 60;
  return Math.round(isPeak ? base * 1.2 : base);
}

export function resolveApiBaseUrl({ platform = 'web', isEmulator = true, envBaseUrl = '', port = 19966 } = {}) {
  const cleanEnv = String(envBaseUrl || '').trim().replace(/&#92;/+&#36;/, '');
  if (cleanEnv) return cleanEnv;
  if (platform === 'web' || (platform === 'ios' &amp;&amp; isEmulator)) return &#96;http://localhost:&#36;{port}/api/v1&#96;;
  if (platform === 'android' &amp;&amp; isEmulator) return &#96;http://10.0.2.2:&#36;{port}/api/v1&#96;;
  throw new Error('Physical mobile device requires explicit EXPO_PUBLIC_API_BASE_URL (LAN IP or HTTPS tunnel)');
}

export function createSharedApiClient({ platform = 'web', baseUrl, tokenStorage, fetchImpl, timeoutMs = 80, maxRetries = 1 }) {
  let inflightRefresh = null;
  async function fetchWithTimeout(url, options) {
    const controller = new AbortController();
    const timer = setTimeout(() =&gt; controller.abort(), timeoutMs);
    try { return await fetchImpl(url, { ...options, signal: controller.signal }); }
    finally { clearTimeout(timer); }
  }
  async function refreshSession() {
    if (inflightRefresh) return inflightRefresh;
    inflightRefresh = (async () =&gt; {
      const init = { method: 'POST', headers: { 'content-type': 'application/json', 'x-client-platform': platform }, credentials: platform === 'web' ? 'include' : 'omit' };
      if (platform === 'mobile') {
        const rt = await tokenStorage?.getRefreshToken?.();
        if (!rt) throw new Error('NO_MOBILE_REFRESH_TOKEN');
        init.body = JSON.stringify({ refreshToken: rt });
      }
      const res = await fetchWithTimeout(&#96;&#36;{baseUrl}/auth/refresh&#96;, init);
      const body = await res.json();
      if (!res.ok) throw Object.assign(new Error(body?.error?.message || 'Refresh failed'), { status: res.status });
      await tokenStorage?.setAccessToken?.(body.data.accessToken);
      if (platform === 'mobile' &amp;&amp; body.data.refreshToken) await tokenStorage?.setRefreshToken?.(body.data.refreshToken);
      return body.data.accessToken;
    })();
    try { return await inflightRefresh; } finally { inflightRefresh = null; }
  }
  return {
    usesBrowserGlobalDirectly: false,
    platform,
    async request(path, { method = 'GET', body, idempotencyKey, _retry = false } = {}) {
      const upperMethod = method.toUpperCase();
      const canRetry = upperMethod === 'GET' || (upperMethod === 'POST' &amp;&amp; Boolean(idempotencyKey));
      const allowedAttempts = canRetry ? 1 + maxRetries : 1;
      let lastErr = null;
      for (let attempt = 0; attempt &lt; allowedAttempts; attempt++) {
        const accessToken = await tokenStorage?.getAccessToken?.();
        const headers = { 'content-type': 'application/json', 'x-client-platform': platform };
        if (accessToken) headers.authorization = &#96;Bearer &#36;{accessToken}&#96;;
        if (idempotencyKey) headers['idempotency-key'] = idempotencyKey;
        try {
          const res = await fetchWithTimeout(&#96;&#36;{baseUrl}&#36;{path}&#96;, { method: upperMethod, headers, credentials: platform === 'web' ? 'include' : 'omit', body: body !== undefined ? JSON.stringify(body) : undefined });
          if (res.status === 401 &amp;&amp; !_retry &amp;&amp; path !== '/auth/login' &amp;&amp; path !== '/auth/refresh') {
            await refreshSession();
            return this.request(path, { method: upperMethod, body, idempotencyKey, _retry: true });
          }
          return { status: res.status, data: await res.json(), attempts: attempt + 1 };
        } catch (err) {
          lastErr = err;
          if (err?.name === 'AbortError' || attempt + 1 &gt;= allowedAttempts) throw err;
        }
      }
      throw lastErr;
    },
  };
}</code></pre>

<p><strong>2) Luật nghiệp vụ thuần &amp; Lõi nguyên tử Express 5 (trích <code>booking-rules.chuan.mjs</code> và <code>backend.chuan.mjs</code>):</strong></p>
<pre><code class="language-javascript"><span class="tok-comment">// Trích lõi từ booking-rules.chuan.mjs &amp; backend.chuan.mjs (tệp đầy đủ nằm trong chay/wdp301-d5-4-lab/)</span>
<span class="tok-comment">// 1. Luật hủy đơn &amp; chống IDOR thuần túy (BR-04 &amp; BR-05)</span>
<span class="tok-comment">// Kiểm quyền sở hữu/vai trò (403) TRƯỚC khi kiểm trạng thái (409) để không rò rỉ trạng thái đơn người khác!</span>
<span class="tok-comment">// Mẹo bảo mật: ở hệ thống nghiêm ngặt, có thể trả 404 cho đơn của người khác để giấu luôn sự tồn tại của ID.</span>
export function evaluateCancellation({ booking, actorRole, actorId, nowMs, minCancelMinutes = 120 }) {
  const isStaffOrAdmin = actorRole === 'STAFF' || actorRole === 'ADMIN';
  if (!isStaffOrAdmin &amp;&amp; booking.playerId !== actorId) {
    return { allowed: false, status: 403, code: 'FORBIDDEN', message: 'Cannot cancel another player booking (BR-05)' };
  }
  if (!canTransitionBookingStatus(booking.status, 'CANCELLED')) {
    return { allowed: false, status: 409, code: 'INVALID_STATUS_TRANSITION', message: &#96;Cannot cancel status &#36;{booking.status}&#96; };
  }
  if (!isStaffOrAdmin &amp;&amp; Date.parse(booking.slotStartIso) - nowMs &lt; minCancelMinutes * 60 * 1000) {
    return { allowed: false, status: 422, code: 'TOO_LATE_TO_CANCEL', message: 'Must cancel &gt;= 120 min ahead (BR-04)' };
  }
  return { allowed: true };
}

<span class="tok-comment">// 2. Partial Unique Index trong MongoDB thật (cần MongoDB &gt;= 6.0 cho $in — Atlas hiện tại đạt;</span>
<span class="tok-comment">//    cách dự phòng cho MongoDB &lt; 6.0: đặt trường boolean isActive: true rồi lọc { isActive: true } hoặc $exists):</span>
<span class="tok-comment">// bookingSchema.index({ courtId: 1, slotStartIso: 1 }, { unique: true, partialFilterExpression: { status: { $in: ['PENDING', 'CONFIRMED'] } } });</span>
<span class="tok-comment">// Kiểm hạn mức nguyên tử ngoài đời thật (BR-03): cập nhật bộ đếm { playerId, slotDate } bằng findOneAndUpdate(</span>
<span class="tok-comment">//   { playerId, slotDate, count: { $lt: 2 } }, { $inc: { count: 1 } }) hoặc bọc transaction trên replica set.</span>
<span class="tok-comment">// Mô phỏng nguyên tử trong tiến trình bên trong backend.chuan.mjs (KHÔNG xen await giữa đếm và ghi):</span>
insertAtomic(doc, { maxDailyQuota = 2 } = {}) {
  const activeCount = bookings.filter(
    (b) =&gt; b.playerId === doc.playerId &amp;&amp; b.slotDate === doc.slotDate &amp;&amp; ACTIVE_BOOKING_STATUSES.has(b.status)
  ).length;
  if (activeCount &gt;= maxDailyQuota) {
    const quotaErr = new Error(&#96;Daily quota exceeded for &#36;{doc.playerId} on &#36;{doc.slotDate}&#96;);
    quotaErr.code = 'DAILY_QUOTA_EXCEEDED';
    throw quotaErr;
  }
  const key = &#96;&#36;{doc.courtId}::&#36;{doc.slotStartIso}&#96;;
  if (activeSlotIndex.has(key)) {
    const dupErr = new Error(&#96;E11000 duplicate key error on active slot &#36;{key}&#96;);
    dupErr.code = 11000;
    throw dupErr;
  }
  const record = { id: &#96;bk-&#36;{seq++}&#96;, ...doc };
  activeSlotIndex.set(key, record.id);
  bookings.push(record);
  return record;
}
cancel(booking) {
  booking.status = 'CANCELLED';
  activeSlotIndex.delete(&#96;&#36;{booking.courtId}::&#36;{booking.slotStartIso}&#96;); <span class="tok-comment">// Mở lại khung giờ ngay lập tức!</span>
  return booking;
}</code></pre>

<p><strong>3) Minh họa lớp vỏ React Native (Expo) cắm vào <code>packages/shared/</code> (dùng cho repo di động — mã minh họa chuẩn API, không kèm <code>.out</code>):</strong></p>
<pre><code class="language-jsx"><span class="tok-comment">// mobile/src/lib/courtBookMobileClient.ts — lớp adapter mỏng bọc packages/shared/</span>
import { Platform } from 'react-native';
import * as SecureStore from 'expo-secure-store';
import { createSharedApiClient, resolveApiBaseUrl } from '../../../packages/shared/shared.chuan.mjs';

let ramAccessToken = null;
const mobileTokenStorage = {
  getAccessToken: async () =&gt; ramAccessToken,
  setAccessToken: async (t) =&gt; { ramAccessToken = t; },
  getRefreshToken: async () =&gt; SecureStore.getItemAsync('cb_refresh_token'),
  setRefreshToken: async (t) =&gt; SecureStore.setItemAsync('cb_refresh_token', t),
};

export const mobileApi = createSharedApiClient({
  platform: 'mobile', <span class="tok-comment">// Loại xác thực gửi ở X-Client-Platform ('web' cookie vs 'mobile' JSON token)</span>
  baseUrl: resolveApiBaseUrl({
    platform: Platform.OS, <span class="tok-comment">// Hệ điều hành ('android' | 'ios') để máy ảo Android đổi sang 10.0.2.2</span>
    isEmulator: __DEV__ &amp;&amp; !process.env.EXPO_PUBLIC_API_BASE_URL, <span class="tok-comment">// Đang dev và chưa đặt env URL -&gt; mặc định máy ảo</span>
    envBaseUrl: process.env.EXPO_PUBLIC_API_BASE_URL,
    port: 19966,
  }),
  tokenStorage: mobileTokenStorage,
  fetchImpl: globalThis.fetch.bind(globalThis),
  timeoutMs: 10000,
  maxRetries: 2,
});</code></pre>
<p><strong>Ghi chú tránh nhầm lẫn hai tham số trên:</strong> Tham số <code>platform</code> ở hai hàm có hai nghĩa khác nhau — <code>platform</code> của <code>createSharedApiClient({ platform: 'mobile' })</code> là <strong>loại xác thực</strong> (<code>web</code> dùng cookie <code>HttpOnly</code> hay <code>mobile</code> dùng JSON refresh token), còn <code>platform</code> của <code>resolveApiBaseUrl({ platform: Platform.OS })</code> là <strong>hệ điều hành</strong> (<code>'android'</code> hay <code>'ios'</code>) để biết khi nào đổi sang <code>10.0.2.2</code> (trong dự án của bạn, có thể đặt tên rõ ràng là <code>authMode</code> và <code>deviceOs</code> cho khỏi nhầm). Với dòng <code>isEmulator: __DEV__ &amp;&amp; !process.env.EXPO_PUBLIC_API_BASE_URL</code>: React Native bật <code>__DEV__ = true</code> khi chạy phát triển cục bộ nên nếu chưa khai báo <code>EXPO_PUBLIC_API_BASE_URL</code> thì mặc định dùng URL máy ảo (<code>10.0.2.2</code> / <code>localhost</code>); ngược lại khi đã truyền URL thật cho điện thoại qua <code>EXPO_PUBLIC_API_BASE_URL</code> hoặc build bản phát hành (<code>__DEV__ === false</code>), <code>isEmulator</code> về <code>false</code> để ép buộc có biến môi trường và báo lỗi ngay nếu quên cấu hình (với Expo, bạn cũng có thể dùng <code>!Device.isDevice</code> từ <code>expo-device</code> để nhận diện trực tiếp máy thật).</p>

<p><strong>4) Output chạy thật từ cả 3 lần kiểm chứng đạt chuẩn:</strong></p>
<p>Thứ nhất, chạy lại bộ kiểm toán 12 hạng mục Chương 5 trên bản chuẩn (<code>node chay/wdp301-d5-4-lab/02-kiem-toan-ban-chuan.mjs</code>):</p>
<div class="out">=== KIEM TOAN CHUONG 5 (COURTBOOK NHOM G07): BAN CHUAN (DA SUA DU 12 HANG MUC) ===
[PASS] #01 BR-02: Tiem nowMs, moc bien 30p &amp; gia gio vang +20% -&gt; args=3, 30p=true, 29p=false, peak=144000, normal=120000
[PASS] #02 BR-01: Chong trung tuong tranh (201+409) &amp; mo lai slot khi huy -&gt; race=[201,409], code=SLOT_CONFLICT, rebook=201
[PASS] #03 BR-03 &amp; BR-04: Han muc 2 don/ngay (ke ca tuong tranh), moc huy 120p &amp; chan huy COMPLETED -&gt; quota3rd=409(DAILY_QUOTA_EXCEEDED), quotaRace=[201,201,409], cancel119m=422, cancelDone=409
[PASS] #04 BR-05: Lay playerId tu JWT &amp; chan IDOR huy don nguoi khac (403 truoc trang thai) -&gt; owner=u-player-b, idorCancel=403, idorCompleted=403
[PASS] #05 Ky luat bo test: dong ho tiem, Promise.allSettled, khong xanh gia -&gt; clock=true, allSettled=true, swallow=false
[PASS] #06 RTM Truy vet TC &lt;-&gt; UC &lt;-&gt; BR phu 100% &amp; tu bat lo hong -&gt; datasetOk=true, detectorCaughtUcs=1, detectorCaughtBrs=1
[PASS] #07 GitLab Bug Log: du buoc tai hien, tach Severity/Priority, QA dong sau retest -&gt; workflowOk=true, probeCaught=5
[PASS] #08 packages/shared URL resolver: Android 10.0.2.2 &amp; ep env cho may that -&gt; android=http://10.0.2.2:19966/api/v1, physicalGuard=true
[PASS] #09 Shared adapter khong dung localStorage + Dual Auth Web cookie / Mobile JSON -&gt; webCookieOnly=true, mobileJson=true, refreshedBooking=201
[PASS] #10 AbortController timeout &amp; CAM retry POST khi khong co Idempotency-Key -&gt; hangAborted=true, postNoKeyAttempts=1
[PASS] #11 BR-06: Mang rot sau khi server luu -&gt; retry voi Idempotency-Key tra lai 201 -&gt; status=201, attempts=2, bookingId=bk-8
[PASS] #12 BR-06: Tai su dung Idempotency-Key voi payload khac -&gt; 409 IDEMPOTENCY_CONFLICT -&gt; status=409, code=IDEMPOTENCY_CONFLICT
TONG KET: 12/12 PASS (0 FAIL)</div>

<p>Thứ hai, chạy bộ kiểm thử tự động bằng <code>node:test</code> (<code>node chay/wdp301-d5-4-lab/03-bo-test-node-test.mjs</code>):</p>
<div class="out">▶ 1. Unit Test — Luat thuan vien ngoc CourtBook &amp; packages/shared
  ✔ BR-02: moc bien 30 phut (30p dat, 29p tu choi, ngay 2030-02-30 bi chan) (1.366209ms)
  ✔ BR-02 &amp; shared: tinh gia gio vang (+20% khung 17:00-20:59) va dinh dang VND thuan JS (0.153167ms)
  ✔ BR-04 &amp; BR-05: moc huy 120p cho PLAYER, STAFF huy sat gio, kiem quyen 403 truoc trang thai COMPLETED (0.126167ms)
  ✔ packages/shared: phan giai URL dung cho Web, Android 10.0.2.2, iOS va ep env cho dien thoai that (0.262958ms)
✔ 1. Unit Test — Luat thuan vien ngoc CourtBook &amp; packages/shared (2.55325ms)
▶ 2. API &amp; Concurrency Test — Express 5 trong tien trinh (khong mo cong)
  ✔ BR-01: Promise.allSettled hai nguoi dat cung slot -&gt; dung 1 thanh cong (201) va 1 xung dot (409) (13.569ms)
  ✔ BR-03 &amp; BR-05: han muc 2 don/ngay va chan IDOR 403 khi nguoi khac huy don (2.523583ms)
  ✔ BR-03 (tuong tranh): Promise.allSettled 1 nguoi ban 3 khung gio khac nhau cung ngay -&gt; dung 2x201 va 1x409 (1.662875ms)
  ✔ BR-06: Mobile mang rot sau commit -&gt; retry cung Idempotency-Key nhan lai 201; doi payload nhan 409 (1.715708ms)
✔ 2. API &amp; Concurrency Test — Express 5 trong tien trinh (khong mo cong) (20.0795ms)
ℹ tests 8
ℹ suites 2
ℹ pass 8
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 25.195125</div>

<p>Thứ ba, chạy kịch bản Git thật mô phỏng tích hợp nhánh hằng ngày có <code>node --test</code> gác cổng trước khi gắn tag Mốc 5 (<code>bash chay/wdp301-d5-4-lab/04-tich-hop-nhanh-va-cong-test.sh</code>):</p>
<div class="out">=== NGAY 1 (Sang): Dev A tach nhanh nho feat/issue-51-booking-rules ===
--- Cong test truoc khi merge nhanh Dev A ---
✔ BR-02: gia gio vang 18:00 tang 20% (0.434416ms)
✔ BR-04: PLAYER huy truoc &gt;= 120 phut (0.401084ms)
ℹ tests 2
ℹ pass 2
ℹ fail 0
=== NGAY 1 (Chieu): Dev B tach tu main moi nhat (tren GitLab: git fetch origin &amp;&amp; git merge origin/main) ===
--- Cong test toan repo truoc khi merge nhanh Dev B ---
✔ BR-02: gia gio vang 18:00 tang 20% (0.405709ms)
✔ Mobile: Android emulator dung 10.0.2.2 (0.41625ms)
✔ BR-04: PLAYER huy truoc &gt;= 120 phut (0.389833ms)
ℹ tests 3
ℹ pass 3
ℹ fail 0
=== LICH SU TICH HOP HANG NGAY &amp; TAG MOC 5 TREN MAIN ===
*   74cd343 (HEAD -&gt; main, tag: m5-core-feature-tests-v1.0) Merge branch 'feat/issue-52-shared-mobile' into main
|&#92;  
| * f52610c (feat/issue-52-shared-mobile) feat(shared): bo sung resolveApiBaseUrl cho Android emulator (Related to #52)
|/  
*   144463f Merge branch 'feat/issue-51-booking-rules' into main
|&#92;  
| * 51b0216 (feat/issue-51-booking-rules) feat(booking): them luat huy san truoc 120 phut (Related to #51)
|/  
* 4516aaa chore: khoi tao packages/shared va unit test tinh gia san</div>

<p><strong>5) Chạy trên chính máy tính của bạn (Node 22, mở cổng thật 19966, thử bằng <code>curl</code> và <code>adb reverse</code>):</strong></p>
<p><em>Tài khoản demo ở đâu ra?</em> Khi chạy <code>server.mjs</code>, tệp này gọi <code>createCourtBookApp()</code> trong <code>chay/wdp301-d5-4-lab/backend.chuan.mjs</code> và tự nạp sẵn vào RAM 3 tài khoản demo — <code>an.player@example.com</code> (<code>PLAYER</code>), <code>binh.player@example.com</code> (<code>PLAYER</code>) và <code>chi.staff@example.com</code> (<code>STAFF</code>), dùng chung mật khẩu thử nghiệm <code>Password@123</code> — cùng 2 sân (<code>crt-01</code>, <code>crt-02</code>) và 1 đơn đã hoàn tất (<code>bk-done-1</code>), nên bạn gọi <code>curl</code> thử ngay mà không cần chạy script seed MongoDB riêng.</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Chạy bộ kiểm nhanh độc lập hoặc bật Express 5 trên cổng 19966</span>
node chay/wdp301-d5-4-lab/audit-local.mjs
node chay/wdp301-d5-4-lab/server.mjs

<span class="tok-comment"># 2. Mở terminal khác: thử đăng nhập chế độ mobile + phát lại Idempotency-Key bằng curl</span>
TOKEN=&#36;(curl -s -X POST http://localhost:19966/api/v1/auth/login &#92;
  -H "Content-Type: application/json" -H "X-Client-Platform: mobile" &#92;
  -d '{"email":"binh.player@example.com","password":"Password@123"}' | node -e "const d=JSON.parse(require('fs').readFileSync(0,'utf8'));console.log(d.data.accessToken)")

curl -i -X POST http://localhost:19966/api/v1/bookings &#92;
  -H "Authorization: Bearer &#36;TOKEN" -H "Content-Type: application/json" &#92;
  -H "Idempotency-Key: demo-curl-01" &#92;
  -d '{"courtId":"crt-01","slotDate":"2030-06-20","slotTime":"18:00","durationMinutes":60}'

<span class="tok-comment"># 3. Tuỳ chọn (chỉ dùng cho điện thoại Android cắm cáp USB — iPhone dùng LAN IP hoặc HTTPS tunnel):</span>
adb reverse tcp:19966 tcp:19966</code></pre>

<p><strong>6) Khung tóm tắt hồ sơ nộp Mốc dự án 5 (đồng bộ với tệp đầy đủ <code>chay/wdp301-d5-4-lab/mau-ho-so-moc-5-courtbook-g07.md</code>):</strong></p>
<pre><code class="language-text"># Hồ sơ Mốc dự án 5 (Khung tham khảo) — Tính năng lõi, Bộ test &amp; Đa client
- Dự án / Nhóm: CourtBook — Nhóm G07 (Iteration 2–3, Tag: m5-core-feature-tests-v1.0)
- Tệp nộp trên OneDrive (đối chiếu mẫu Guides &amp; Templates giảng viên phát):
  * 02_SDS/ADR_05_CoreFeature_Shared_Mobile_CourtBook_v1.0.md
  * 03_Logs/Test_Cases_RTM_CourtBook_Iter3.xlsx (TC-01..TC-04 -&gt; UC-03..UC-06 &amp; BR-01..BR-06 = 100%)
  * 03_Logs/GitLab_Bug_Log_Export_Iter3.md (tách Severity S1..S4 vs Priority P1..P3; QA đóng sau retest)
- Bằng chứng tự kiểm:
  * 12/12 hạng mục kiểm toán Chương 5 PASS + 8/8 ca node:test PASS (gồm cuộc đua 2 người trùng slot &amp; 1 người 3 slot kiểm hạn mức bằng Promise.allSettled)
  * Đã kiểm Partial Unique Index trên MongoDB Atlas/local (MongoDB &gt;= 6.0 cho $in; dự phòng isActive: true) cho trạng thái mở (PENDING, CONFIRMED)
  * Gộp nhánh hằng ngày qua cổng npm test; đóng góp LOC từng thành viên thể hiện rõ trên GitLab MR</code></pre>

<h3>🚀 Thử thách thêm</h3>
<ul>
  <li><strong>Thử thách 1 — Kiểm thử đột biến (Mutation Testing) cho chính bộ test của bạn:</strong> Cố ý sửa <code>&gt;=</code> thành <code>&gt;</code> trong <code>isLeadTimeValid()</code> hoặc bỏ dòng kiểm <code>actorId</code> trong <code>evaluateCancellation()</code> rồi chạy <code>node --test</code>. Nếu bộ test vẫn xanh nguyên thì bạn đang có điểm mù — hãy viết thêm ca test diệt đột biến đó! (Xem <a href="/courses/testing/learn?lessonSlug=tst-8-2-mutation">Testing 8.2 — Mutation Testing</a>.)</li>
  <li><strong>Thử thách 2 — Đưa kho Idempotency sang MongoDB có TTL Index:</strong> Thay <code>idempotencyStore</code> trong RAM bằng collection <code>idempotency_keys</code> có chỉ mục duy nhất <code>{ userId: 1, key: 1 }</code> kèm chỉ mục tự xóa sau 24 giờ (<code>expireAfterSeconds</code>) để dữ liệu phát lại không mất khi server khởi động lại.</li>
  <li><strong>Thử thách 3 — Gắn <code>npm test</code> vào GitLab CI:</strong> Làm trước một bước cho <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-3-merge-request-review">Bài 6.3</a> bằng cách thêm tệp <code>.gitlab-ci.yml</code> chạy <code>node --test</code> trên mọi Merge Request và chặn nút Merge khi có bất kỳ test nào đỏ.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Chạy <code>node chay/wdp301-d5-4-lab/01-kiem-toan-ban-loi.mjs</code> để thấy đủ 12 lỗi đỏ; sau đó chạy <code>02-kiem-toan-ban-chuan.mjs</code> và <code>03-bo-test-node-test.mjs</code> để xem cách bản chuẩn kéo lên 12/12 và 8/8 xanh.</li>
    <li>Mở repo đồ án của chính bạn (đề tài đã chọn ở Bài 0.7): viết ít nhất <strong>1 unit test luật thuần</strong> (tiêm <code>nowMs</code> và kiểm giá trị biên) cùng <strong>1 API test tương tranh bằng <code>Promise.allSettled</code></strong> cho tính năng "viên ngọc" bằng <code>node:test</code>.</li>
    <li>Lập bảng truy vết <code>TC &harr; UC &harr; BR</code> (chép cấu trúc từ <code>mau-ho-so-moc-5-courtbook-g07.md</code>) và mở tối thiểu 1 Bug thật trên GitLab có tách riêng nhãn <code>Severity</code>/<code>Priority</code> cùng <code>Related to #id</code> (nếu học một mình, đóng vai Dev mở MR rồi chuyển sang vai QA Tester kiểm lại và đóng Bug).</li>
    <li>Chạy <code>npm test</code> trước khi gộp nhánh tính năng vào <code>main</code>, rồi tạo và đẩy tag tường minh (vì <code>git push</code> mặc định không tự đẩy tag): <code>git tag m5-core-feature-tests-v1.0 &amp;&amp; git push origin m5-core-feature-tests-v1.0</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> Lệnh <code>npm test</code> thoát với mã <code>0</code> hiển thị &ge; 1 unit test biên + &ge; 1 test tương tranh <code>Promise.allSettled</code> xanh trên chính đồ án của bạn, bảng RTM lõi báo 0 UC/BR bị sót, và tag <code>m5-core-feature-tests-v1.0</code> xuất hiện trong lịch sử Git.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Core Feature / "Gem" (Tính năng lõi / "Viên ngọc")</span><span class="v">Luồng nghiệp vụ đặc trưng có quy tắc chặt chẽ ở cả ca biên lẫn tương tranh, tạo điểm nhấn vượt trội so với app chỉ CRUD.</span></div>
  <div class="kv"><span class="k">Partial Unique Index (Chỉ mục duy nhất bán phần)</span><span class="v">Chỉ mục duy nhất trong MongoDB kèm điều kiện lọc <code>partialFilterExpression</code> (chỉ áp cho đơn đang mở) giúp đơn đã hủy tự giải phóng khung giờ.</span></div>
  <div class="kv"><span class="k"><code>Promise.allSettled</code> (Chạy song song chờ mọi kết quả)</span><span class="v">API JavaScript bắn đồng thời nhiều Promise và trả đủ kết quả thành công lẫn thất bại — công cụ bắt buộc khi viết test tương tranh thật.</span></div>
  <div class="kv"><span class="k">Injected Clock (Đồng hồ tiêm vào <code>nowMs</code>)</span><span class="v">Truyền mốc thời gian hiện tại qua tham số hàm thay vì gọi <code>Date.now()</code> bên trong để bộ test biên thời gian chạy ổn định 100%.</span></div>
  <div class="kv"><span class="k">RTM — Requirement Traceability Matrix (Ma trận truy vết yêu cầu)</span><span class="v">Bảng đối chiếu từng Test Case (<code>TC</code>) ngược về Use Case (<code>UC</code>) và Business Rule (<code>BR</code>) để chứng minh không sót yêu cầu nào.</span></div>
  <div class="kv"><span class="k">Severity vs Priority (Mức nghiêm trọng vs Mức ưu tiên)</span><span class="v">Severity đo mức ảnh hưởng kỹ thuật (S1–S4); Priority đo độ gấp cần sửa trước hạn demo/mốc bàn giao (P1–P3).</span></div>
  <div class="kv"><span class="k">Shared Package (Gói dùng chung <code>packages/shared/</code>)</span><span class="v">Thư viện thuần JavaScript không dính trình duyệt hay di động, dùng chung giữa React Web, React Native và Express để luật không bao giờ lệch.</span></div>
  <div class="kv"><span class="k"><code>10.0.2.2</code> (Địa chỉ vòng lặp máy ảo Android)</span><span class="v">IP đặc biệt bên trong Android Emulator trỏ ngược về <code>127.0.0.1</code> trên laptop đang chạy backend Express.</span></div>
  <div class="kv"><span class="k"><code>Idempotency-Key</code> &amp; Payload Hash (Khóa thực thi một lần &amp; Mã băm dữ liệu)</span><span class="v">Khóa do client sinh đi kèm mã băm SHA-256 phía server giúp retry lúc rớt mạng phát lại <code>201</code> cũ và chặn đổi dữ liệu bằng <code>409</code>.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Đồ án WDP301 nổi bật nhờ <strong>tính năng lõi "viên ngọc"</strong> — khóa chặt bất biến nghiệp vụ ngay ở tầng CSDL (<code>E11000 &rarr; 409</code>) thay vì chỉ trông chờ khóa nút trên giao diện.</li>
  <li>Tự kiểm thực chất phải kết hợp <strong>unit test luật thuần</strong> (tiêm <code>nowMs</code>, giá trị biên), <strong>API test Express trong tiến trình</strong> và <strong>test tương tranh thật bằng <code>Promise.allSettled</code></strong> — tuyệt đối tránh test xanh giả.</li>
  <li>Hồ sơ On-going Assessment 2–3 cần đi kèm <strong>Ma trận truy vết RTM (<code>TC &harr; UC &harr; BR</code>)</strong> không lỗ hổng và <strong>Nhật ký Bug GitLab</strong> do QA kiểm lại rồi mới đóng.</li>
  <li>Tách logic thuần sang <strong><code>packages/shared/</code></strong> giúp Web (cookie <code>HttpOnly</code>) và React Native (<code>expo-secure-store</code> + <code>10.0.2.2</code>/biến môi trường + <code>Idempotency-Key</code>) dùng chung gọn gàng một backend Express.</li>
  <li>Đặt <code>node --test</code> làm cổng kiểm trước mỗi lần gộp nhánh hằng ngày giúp xóa sổ ác mộng tích hợp "Big Bang" cuối iteration và tạo bằng chứng LOC 180/720 minh bạch.</li>
  <li>Bước tiếp theo: củng cố Chương 5 qua 8 câu hỏi tình huống ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-5-quiz">Bài 5.5</a>, rồi nâng cấp quy trình Git nhóm, Merge Request và CI ở <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Chương 6</a>.</li>
</ul>

<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js (node:test &amp; node:assert)</span><span class="lc-sub">Tra cứu đầy đủ trình chạy test tích hợp sẵn, khẳng định chặt, AbortController và băm SHA-256 dùng suốt Lab 5.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức MongoDB — Partial &amp; Unique Indexes</span><span class="lc-sub">Hiểu rõ cách partialFilterExpression bảo vệ tính duy nhất cho khung giờ đang mở và tự giải phóng khi hủy đơn.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn chính thức Express — Xử lý lỗi tập trung</span><span class="lc-sub">Cách Express 5 gom lỗi bất đồng bộ về một error handler duy nhất cho 409, 422, 403 và 500.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/network" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React Native — Networking</span><span class="lc-sub">Hướng dẫn chuẩn về fetch, kết nối máy ảo/điện thoại thật, HTTPS/ATS và xử lý mạng di động chập chờn.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/security" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức React Native — Security</span><span class="lc-sub">Lý do phải lưu token trong Keychain/Keystore (expo-secure-store) thay vì AsyncStorage dạng văn bản thường.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab — Issues, Labels &amp; Merge Requests</span><span class="lc-sub">Cách cấu hình mẫu Bug, nhãn scoped (status::ready-for-retest) và liên kết Related to phục vụ nhật ký chấm On-going.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — Chapter 5 quiz|||5.5 — Kiểm tra Chương 5",
      slug: "wdp301-d5-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống tổng hợp Chương 5 (Bài 5.1–5.4): tính năng lõi an toàn tương tranh & Partial Unique Index, kim tự tháp kiểm thử & node:test, API test bảo mật IDOR, RTM & Bug Log GitLab, gói packages/shared/, mạng di động 10.0.2.2, SecureStore & Dual Auth, và Idempotency-Key chống mạng chập chờn.",
      content: `
<div class="ml-en">
<span class="eyebrow">WDP301 · Chapter 5 · Lesson 5.5 · Quiz (Iteration 2–3 — Core Feature, Self-Testing &amp; React Native Client · CLO2, CLO3, CLO4, CLO5 · CQ4.3, CQ6.2, CQ7.1, CQ7.2, CQ7.3)</span>
<h2>Check if your team&#39;s crown-jewel core feature, test suite, bug log and React Native client are ready for Iteration 3 review</h2>
<p class="lead">Eight scenario-based questions (15 minutes) synthesizing Chapter 5 from <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Lesson 5.1</a> through <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a> across <strong>ClinicBook (Group G03)</strong> and <strong>CourtBook (Group G07)</strong>. Picture Chapter 5 like an <strong>international airport boarding system</strong>: Web and Mobile are two check-in counters reading one shared rulebook, writing to one central seat manifest, inspected before takeoff, and protected by a boarding-pass barcode when signal drops. Every question puts you into a real WDP301 code review, integration debug, or 45-minute On-going checkpoint.</p>

<div class="callout ok">
  <p><strong>Target score: 7/8 or higher.</strong> Studying solo? Read each scenario wearing both the Backend/Mobile Lead and QA Reviewer hats. Before clicking start, scan the five core terms and failure areas this quiz tests — each tied to our airport analogy:</p>
  <ul>
    <li><strong>Partial Unique Index (a conditional database uniqueness rule):</strong> Locks Seat 12A on the central manifest <em>only</em> while a ticket is active (<code>PENDING</code> / <code>CONFIRMED</code>), so cancelling frees the seat immediately — unlike checking <code>findOne</code> in app code or creating a plain unique index.</li>
    <li><strong>IDOR (<em>Insecure Direct Object Reference</em> — swapping an ID in the URL/body to probe or edit someone else&#39;s record):</strong> Just like checking a passenger&#39;s passport before announcing whether Seat 12A already boarded, the API must verify ownership (<code>403 FORBIDDEN</code>) <em>before</em> status (<code>409</code>) or cutoff (<code>422</code>) checks.</li>
    <li><strong>ICU (the OS number/currency formatter that can differ between Android devices and Web browsers):</strong> Both check-in counters must read one pure-JS rulebook (<code>packages/shared/</code>) with pure-JS <code>formatVnd</code> and injected adapters — never importing <code>window</code> or <code>expo-secure-store</code> into shared code.</li>
    <li><strong>AP isolation (a campus/public Wi-Fi rule blocking devices on the same network from talking directly to each other) &amp; <code>adb reverse</code> (a USB port-forwarding bridge for Android only):</strong> Campus Wi-Fi often blocks a physical phone from reaching your laptop&#39;s Express port, and <code>adb reverse</code> never works on iPhone — use <code>10.0.2.2</code> on Android Emulator, drop hardcoded <code>127.0.0.1</code> binds, and keep a hotspot or HTTPS tunnel ready for iOS.</li>
    <li><strong><code>Idempotency-Key</code> (a unique token per user booking intent so retries are not processed twice) &amp; SHA-256 (a content fingerprint checking whether the payload changed):</strong> Like a boarding-pass barcode when 4G drops inside the jet bridge — retrying the exact same payload replays <code>201 Created</code>, an in-flight retry returns <code>409 IDEMPOTENCY_IN_PROGRESS</code>, and reusing the key with edited fields returns <code>409 IDEMPOTENCY_CONFLICT</code>.</li>
  </ul>
</div>

<h3>Self-check before you start</h3>
<p>Every checkpoint below maps directly to the 8 questions in this quiz, linking back to the exact source lesson. Scan each item first — if any point feels fuzzy, review that lesson for five minutes before starting:</p>
<ul>
  <li><strong>I can</strong> enforce double-booking prevention atomically with a MongoDB Partial Unique Index (<code>partialFilterExpression: { status: { $in: [&#39;PENDING&#39;, &#39;CONFIRMED&#39;] } }</code>, MongoDB &ge; 6.0) so cancelled slots reopen automatically (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Lesson 5.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>I can</strong> translate MongoDB duplicate-key error <code>11000</code> into <code>409 SLOT_CONFLICT</code> (never <code>500</code>) and prove concurrency with <code>Promise.allSettled</code> — which waits for both concurrent promises and returns each item&#39;s <code>status</code> so we count <code>1x201</code> and <code>1x409</code>, unlike <code>Promise.all</code> which rejects immediately on the first error (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Lesson 5.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>I can</strong> balance tests using the Testing Pyramid (thick base of fast <code>node:test</code> unit tests, in-process API tests in the middle, thin E2E smoke layer) instead of an Ice-Cream Cone (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>).</li>
  <li><strong>I can</strong> inject <code>nowMs</code> (<code>FIXED_NOW_MS</code>) into pure time rules to kill flaky tests, test exact Boundary Value Analysis edges (30/29 min &amp; 120/119 min), and always <code>await</code> async test assertions (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>).</li>
  <li><strong>I can</strong> split <code>app.mjs</code> from <code>server.mjs</code> for fast in-process API tests, derive owner ID strictly from <code>req.user.sub</code>, enforce <code>403 FORBIDDEN</code> before <code>409</code>/<code>422</code> checks, and explain why real MongoDB index verification is still required (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>I can</strong> build a Requirements Traceability Matrix (<code>UC &harr; BR &harr; TC</code>) to catch uncovered rules, log structured GitLab Bug Issues (Severity vs Priority, repro steps, linked TC), and link fix MRs with <code>Related to #id</code> + <code>status::ready-for-retest</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>I can</strong> integrate small feature branches with <code>main</code> and run <code>node --test</code> daily to avoid night-before Big Bang merge failures (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>).</li>
  <li><strong>I can</strong> scope a React Native client to 1–2 genuine mobile user flows (3–5 core screens, aligned with the lecturer) while keeping back-office admin screens on React Web (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a>).</li>
  <li><strong>I can</strong> keep <code>packages/shared/</code> 100% pure JS (pure-JS <code>formatVnd</code> avoiding Android ICU drift, shared BR validators, <code>createApiClient</code> with injected adapters) so Web, Mobile, and Node tests share one source of truth (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>I can</strong> debug mobile dev networking across Android Emulator (<code>10.0.2.2</code>), Express listening on all interfaces (no hard <code>127.0.0.1</code> bind + Private firewall open), Android-only <code>adb reverse</code>, and iPhone hotspot/tunnel workarounds under campus AP isolation (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a>).</li>
  <li><strong>I can</strong> secure dual-client auth with <code>expo-secure-store</code> on Mobile (never plain <code>AsyncStorage</code>) and <code>HttpOnly</code> cookies on Web, knowing <code>X-Client-Platform</code> and CORS never authenticate or protect APIs (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>I can</strong> handle flaky mobile networks using <code>AbortController</code> timeouts, selective retry (<code>GET</code> or <code>POST</code> with a fresh <code>Idempotency-Key</code> per intent), server-side <code>in-progress</code> reservation (<code>409 IDEMPOTENCY_IN_PROGRESS</code>, optionally with <code>Retry-After</code>), and SHA-256 payload-hash conflict detection (<code>409 IDEMPOTENCY_CONFLICT</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Trap — believing "our crown jewel worked when I clicked it once on Chrome, and the in-memory test turned green" means Chapter 5 is done.</strong> Most missed quiz items mirror five real Iteration 3 demo breakdowns:</p>
  <ul>
    <li><strong>Seat-manifest trap (concurrency):</strong> Adding a plain unique index locks cancelled slots forever, while sequential <code>await</code> calls never test two passengers racing for Seat 12A at the same millisecond.</li>
    <li><strong>Paperwork trap (QA evidence):</strong> Keeping bugs inside Messenger leaves an empty GitLab Issue Board, and writing <code>Closes #47</code> in an MR closes the ticket before QA re-tests on <code>main</code>.</li>
    <li><strong>Shared-rulebook trap (<code>packages/shared/</code>):</strong> Importing <code>window</code> or <code>expo-secure-store</code> inside shared code breaks the other platform&#39;s build and blocks Node unit tests.</li>
    <li><strong>Wi-Fi &amp; token trap (mobile client):</strong> Running Android-only <code>adb reverse</code> for a physical iPhone under campus AP isolation fails on stage, and saving JWTs in unencrypted <code>AsyncStorage</code> exposes user sessions.</li>
    <li><strong>Barcode trap (idempotency):</strong> Freezing one static <code>Idempotency-Key</code> when the screen mounts reuses the same token even after the user changes court or time slot, causing silent wrong-booking replays or conflicts.</li>
  </ul>
</div>

<h3>Chapter 5 roadmap at a glance</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">5.1 · Crown Jewel</span> <span class="lz-t">Concurrency-Safe Core Logic</span> <span class="lz-d">Move beyond basic CRUD: enforce one non-negotiable rule in MongoDB (Partial Unique Index, <code>11000</code> &rarr; <code>409</code>) and prove it under simultaneous load with <code>Promise.allSettled</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Lesson 5.1</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.2 · Self-Test &amp; QA</span> <span class="lz-t">Unit, API Tests, RTM &amp; Bug Log</span> <span class="lz-d">Build the Testing Pyramid with <code>node:test</code> (injected <code>nowMs</code> + BVA), in-process Express API tests, <code>UC &harr; BR &harr; TC</code> traceability, structured GitLab Bug Issues (<code>Related to #id</code>), and daily branch integration (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Lesson 5.2</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.3 · Mobile Client</span> <span class="lz-t">React Native on the Same API</span> <span class="lz-d">Scope 1–2 mobile flows, extract pure-JS <code>packages/shared/</code>, solve <code>10.0.2.2</code> / LAN / AP isolation, wire Dual Auth + <code>expo-secure-store</code>, and protect flaky writes with <code>AbortController</code> + <code>Idempotency-Key</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Lesson 5.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.4 · Lab &amp; M5</span> <span class="lz-t">12-Point Audit &amp; Milestone 5</span> <span class="lz-d">Repair 12 live core-feature, test, security, and multi-client defects on CourtBook (Group G07) — including atomic quota enforcement, <code>403</code>-before-<code>409</code> ordering, and <code>in-progress</code> idempotency — then deliver Milestone 5 for your own project (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.5 · Quiz &amp; Next</span> <span class="lz-t">Chapter 5 Gate &rarr; Git Flow &amp; Teamwork</span> <span class="lz-d">Clear this 8-question review gate, then move to Chapter 6 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Lesson 6.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Lesson 6.2</a>) to master team Git branching, Merge Request reviews, CI pipelines, and iteration ceremonies.</span>
  </div>
</div>

<h3>📋 Ready-to-fill templates before On-going 2/3 review</h3>
<p>Copy these three short templates straight into your team&#39;s SRS/Test Report and GitLab repository before your On-going 2 or On-going 3 checkpoint so every rule, bug, and fix has verifiable evidence:</p>

<h4>1. Requirements Traceability Matrix (RTM: <code>UC &harr; BR &harr; TC</code>)</h4>
<table>
  <thead>
    <tr>
      <th>UC ID</th>
      <th>BR ID &amp; Rule Summary</th>
      <th>TC ID &amp; Test Type</th>
      <th>Status &amp; Evidence (GitLab / <code>node --test</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>UC-05</code></td>
      <td><code>BR-05</code> Cancel &ge; 120 min before slot</td>
      <td><code>TC-07</code> (Unit BVA + Web UI)</td>
      <td>FAIL &rarr; Issue <code>#47</code> &rarr; Retest PASS on <code>main</code></td>
    </tr>
    <tr>
      <td><code>[UC-xx]</code></td>
      <td><code>[BR-xx]</code> [Your business rule]</td>
      <td><code>[TC-xx]</code> (Unit / API / E2E)</td>
      <td>[PASS / FAIL + Issue <code>#id</code> / commit SHA]</td>
    </tr>
    <tr>
      <td><code>[UC-xx]</code></td>
      <td><code>[BR-xx]</code> [Concurrency / Auth 403 rule]</td>
      <td><code>[TC-xx]</code> (In-process API + MongoDB)</td>
      <td>[PASS / FAIL + <code>node --test</code> log]</td>
    </tr>
  </tbody>
</table>

<h4>2. GitLab Bug Issue template</h4>
<pre><code class="language-text">Title: [BUG][TC-xx] &lt;Short symptom on Web/Mobile/API&gt;

Linked TC / BR: TC-xx / BR-xx (UC-xx)
Environment: branch main @ &lt;commit-sha&gt; | Web (Chrome) or Mobile (Android/iOS)
Severity / Priority: S2-Major / P1-High
Labels: type::bug, status::open

Steps to reproduce:
1. Log in as &lt;role / test account&gt;.
2. Send / click &lt;exact action &amp; input payload&gt;.
3. Observe response / UI output.

Expected result:
- &lt;HTTP status + JSON error code or clear UI message per SRS&gt;

Actual result:
- &lt;What actually happened, e.g., HTTP 500 or &#39;[object Object]&#39; toast&gt;

Evidence:
- Screenshot / curl output / failing node:test log attached below.</code></pre>

<h4>3. Fix Merge Request (MR) template (no premature auto-close)</h4>
<pre><code class="language-text">Title: fix(booking): handle 409 CANCEL_CUTOFF_PASSED message cleanly

Related to #&lt;issue-id&gt;
(Do NOT write &quot;Closes #&lt;issue-id&gt;&quot; — QA closes the issue only after re-testing on main.)

Summary of change:
- Root cause: &lt;1 sentence explaining why the defect occurred&gt;
- Fix: &lt;1–2 bullets describing code/test changes&gt;

Verification before merge:
- [ ] node --test passes locally (unit + in-process API tests)
- [ ] Rebased / merged latest main with zero conflicts
- [ ] Updated Issue #&lt;issue-id&gt; label to status::ready-for-retest and tagged @&lt;qa-teammate&gt;</code></pre>

<h3>🎯 What the lecturer asks</h3>
<p>Beyond selecting the right quiz answers, rehearse crisp 30-second verbal answers to the five FLM Constructive Questions tied to Chapter 5 (<code>CQ6.2</code>, <code>CQ7.2</code>, <code>CQ7.3</code>, <code>CQ4.3</code>, <code>CQ7.1</code>) before your 45-minute team review:</p>
<ol>
  <li><strong>CQ6.2 — "What business rules define your core feature, and how do you prove they hold under concurrent requests and boundary times?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "Our core booking flow enforces lead-time (<code>BR-02</code>, &ge; 30 min), cancellation cutoff (<code>BR-05</code>, &ge; 120 min), status lifecycle (<code>BR-07</code>), and no-double-booking with slot release on cancel (<code>BR-01</code>, <code>BR-06</code>). We verify exact boundary edges (30/29 min, 120/119 min) with deterministic <code>node:test</code> unit tests using injected <code>nowMs</code>, prove <code>11000</code> &rarr; <code>409 SLOT_CONFLICT</code> with in-process <code>Promise.allSettled</code> API tests, and enforce true uniqueness on MongoDB via a Partial Unique Index on active statuses (<code>PENDING</code>, <code>CONFIRMED</code>)."</li>
    </ul>
  </li>
  <li><strong>CQ7.2 — "How did your team split code modules so both Web and Mobile stay consistent and testable without spinning up a full server?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "On the backend we separate pure domain rules (<code>booking-rules.mjs</code>) and Express app wiring (<code>app.mjs</code>) from network startup (<code>server.mjs</code>), letting API tests run in-process in milliseconds. Across clients we extract 100% pure-JS formatters (<code>formatVnd</code>), validators, and <code>createApiClient</code> into <code>packages/shared/</code>, injecting thin platform adapters for Web (<code>HttpOnly</code> cookie) and React Native (<code>expo-secure-store</code> + <code>X-Client-Platform: mobile</code>)."</li>
    </ul>
  </li>
  <li><strong>CQ7.3 — "What were your team&#39;s toughest integration bugs in Iteration 2–3, and where is the evidence that you tracked and verified them?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "We caught three critical bugs: a React <code>[object Object]</code> display error on <code>409 CANCEL_CUTOFF_PASSED</code>, an IDOR leak where <code>409 COMPLETED</code> ran before <code>403</code> ownership checks, and mobile retry duplicates when 4G dropped mid-booking. Every defect was logged as a GitLab Issue linked to its Test Case ID in our RTM with Severity/Priority and repro steps, fixed via an MR referencing <code>Related to #id</code> + <code>status::ready-for-retest</code>, and closed only after independent re-testing on integrated <code>main</code>."</li>
    </ul>
  </li>
  <li><strong>CQ4.3 — "Why didn&#39;t you copy-paste API helpers into <code>mobile/</code> or import <code>expo-secure-store</code> inside <code>packages/shared/</code>?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "Copy-pasting causes silent rule drift the first time a deadline or error code changes, while importing <code>window</code> or <code>expo-secure-store</code> inside <code>packages/shared/</code> immediately breaks the other platform&#39;s build and prevents Node unit testing. Keeping <code>packages/shared/</code> dependency-free and injecting tiny adapters respects clean layering (CLO2) and lets one <code>node --test</code> run validate shared logic for both Web and Mobile."</li>
    </ul>
  </li>
  <li><strong>CQ7.1 — "Which screens are demo-ready right now, and what is your backup plan if campus Wi-Fi blocks your physical phone during the 45-minute defense?"</strong>
    <ul>
      <li><strong>Model answer:</strong> "Our Web portal covers all core and admin flows while our React Native app focuses strictly on the Patient&#39;s 4 core screens (login, browse doctors, book, view/cancel). Because campus Wi-Fi enables AP isolation, our Express server binds all interfaces (never hardcoded <code>127.0.0.1</code>) and we prepare three fallbacks in order: Android USB <code>adb reverse</code>, a personal mobile hotspot for physical iOS/Android, and a local emulator plus pre-recorded smoke video if venue networking fails."</li>
    </ul>
  </li>
</ol>

<h3>🏢 At work: why reviewers block Merge Requests on Chapter 5 mistakes</h3>
<div class="note-ct">
  <p>In real engineering teams and OJT placements (including production setups like <code>cuongthai.com</code>, which pairs a Next.js/React front end with a Node.js + Express + TypeScript backend, PostgreSQL via Prisma, and internal task/review tracking on <strong>CT Work</strong>), senior reviewers routinely block Merge Requests for three Chapter 5 shortcuts:</p>
  <ul>
    <li><strong>Testing only the happy path or trusting flaky/mocked checks:</strong> Reviewers reject PRs that assert only <code>201 Created</code> without boundary tests, ownership <code>403</code> tests, or an injected clock instead of calling <code>Date.now()</code> directly — because a flaky suite or false-positive missing <code>await</code> quickly destroys the team&#39;s trust in CI.</li>
    <li><strong>Skipping database-level invariants and idempotency on write endpoints:</strong> Application-level <code>findOne</code> checks fail under concurrent traffic, and unguarded <code>POST</code> retries on mobile networks create duplicate orders or double charges; production APIs rely on unique constraints plus <code>Idempotency-Key</code> with payload hashing and an <code>in-progress</code> lock.</li>
    <li><strong>Unverified bug closures and cross-platform drift:</strong> Letting developers auto-close defect tickets on merge without QA verification, or duplicating validation logic across web and mobile repositories, creates recurring regressions that burn entire sprints before release.</li>
  </ul>
</div>

<h3>💼 Interviewer will ask</h3>
<p>OJT and junior fullstack interviews frequently probe whether you have actually tested concurrency, tracked bugs professionally, and shared APIs across clients. Rehearse crisp 20-second answers to these three questions:</p>
<ol>
  <li><strong>"How do you prevent two users from booking the exact same slot at the same millisecond, while still letting someone re-book after a cancellation?"</strong>
    <ul>
      <li><strong>Short answer:</strong> "I enforce uniqueness at the database layer using a MongoDB Partial Unique Index scoped to active statuses (<code>PENDING</code>, <code>CONFIRMED</code>) rather than an application-level <code>findOne</code> check. When two concurrent requests race, MongoDB rejects the second with duplicate-key error <code>11000</code>, which Express translates into <code>409 SLOT_CONFLICT</code>; when a booking moves to <code>CANCELLED</code>, the partial filter excludes it so the slot opens back up immediately, and I prove it with a <code>Promise.allSettled</code> concurrency test."</li>
    </ul>
  </li>
  <li><strong>"How do you handle a mobile client losing 4G right after your Express API saves a booking, before the phone receives the 201 response?"</strong>
    <ul>
      <li><strong>Short answer:</strong> "I guard every request with an <code>AbortController</code> timeout and attach a fresh <code>Idempotency-Key</code> per booking intent (regenerated whenever the user edits form fields). On Express, I reserve the key as <code>in-progress</code> first (returning <code>409 IDEMPOTENCY_IN_PROGRESS</code>, optionally with <code>Retry-After</code>, if a concurrent retry arrives early) and store a SHA-256 hash of the payload: same key and payload replays <code>201 Created</code> safely; same key with a different payload returns <code>409 IDEMPOTENCY_CONFLICT</code>."</li>
    </ul>
  </li>
  <li><strong>"Tell me about a time automated testing or QA tracking caught a serious bug before a release in your team project (STAR format)."</strong>
    <ul>
      <li><strong>STAR fill-in template (replace every bracket with your team&#39;s real story — never memorize or recite a fabricated example):</strong> <strong>[S — Situation]</strong> Before our <code>[Iteration / review milestone]</code> on <code>[your real project name]</code>, our team ran into <code>[a real testing or integration gap you faced, e.g., manual-only checks, flaky clock tests, or unmerged branches]</code>. <strong>[T — Task]</strong> I took ownership of <code>[the specific test suite, RTM check, or GitLab bug workflow you handled]</code>. <strong>[A — Action]</strong> I <code>[exact steps you built — e.g., split app.mjs from server.mjs, added node:test boundary/API tests with injected nowMs, or tracked defects on GitLab with Related to #id]</code>. <strong>[R — Result]</strong> That process caught <code>[the actual bug(s) your team found and fixed]</code> before review, verified via <code>[how QA or teammates re-tested on main and the real outcome]</code>.</li>
    </ul>
  </li>
</ol>

<p>Want to go deeper on automated testing, mobile networking, or QA teamwork after this quiz? Revisit <a href="/academy/courses/software-testing">SWT301</a> and <a href="/academy/courses/multiplatform-mobile-app-development">MMA301</a>, review <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-8-1-advanced">Lesson 8.1 ★</a>, or jump straight to the deep-dive lessons: <a href="/courses/testing/learn?lessonSlug=tst-0-1-kim-tu-thap">Testing — Pyramid &amp; Trophy</a>, <a href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan">Testing — Pure functions &amp; BVA</a>, <a href="/courses/testing/learn?lessonSlug=tst-2-2-thoi-gian">Testing — Controlling time &amp; UTC+7</a>, <a href="/courses/testing/learn?lessonSlug=tst-5-1-supertest">Testing — In-process HTTP API tests</a>, <a href="/courses/testing/learn?lessonSlug=tst-5-2-xac-thuc">Testing — Auth &amp; 401/403/404 tests</a>, <a href="/courses/react-native/learn?lessonSlug=rn-4-1-fetch-mobile">React Native — Mobile networking</a>, <a href="/courses/react-native/learn?lessonSlug=rn-5-2-securestore">React Native — SecureStore for tokens</a>, <a href="/courses/react-native/learn?lessonSlug=rn-5-4-offline-tinh-huong">React Native — Designing for flaky/offline networks</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Agile Teamwork — Developers &amp; testers</a>, and <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-4-test-spec">Agile Teamwork — Test spec &amp; evidence</a>.</p>

<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Node.js Official API Documentation</span><span class="lc-sub">Reference for the built-in node:test runner, node:assert/strict, AbortController timeouts, and crypto SHA-256 hashing.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">MongoDB Official Documentation</span><span class="lc-sub">Guide to Partial Unique Indexes (partialFilterExpression), duplicate-key error 11000, and atomic write constraints.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Express Error Handling Guide</span><span class="lc-sub">How Express 5 routes rejected async handlers into one centralized error middleware for consistent 403/409/422 JSON responses.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/network" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">React Native — Networking</span><span class="lc-sub">Official reference for fetch on mobile, iOS App Transport Security (ATS), Android cleartext traffic, and dev connectivity.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/security" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">React Native — Security</span><span class="lc-sub">Why tokens must live in iOS Keychain / Android Keystore (expo-secure-store) instead of plain AsyncStorage or client bundles.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">GitLab Official Documentation</span><span class="lc-sub">Workflows for Bug Issues, Severity/Priority labels, Issue Templates, and linking Merge Requests safely without premature auto-close.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">WDP301 · Chương 5 · Bài 5.5 · Kiểm tra (Iteration 2–3 — Tính năng lõi, Tự kiểm &amp; Client React Native · CLO2, CLO3, CLO4, CLO5 · CQ4.3, CQ6.2, CQ7.1, CQ7.2, CQ7.3)</span>
<h2>Kiểm tra xem tính năng lõi "viên ngọc", bộ test tự động, nhật ký lỗi và app React Native của nhóm đã sẵn sàng cho review Iteration 3 chưa</h2>
<p class="lead">Tám câu hỏi tình huống (15 phút) tổng hợp trọn bộ Chương 5 từ <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Bài 5.1</a> đến <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a> qua hai dự án <strong>ClinicBook (Nhóm G03)</strong> và <strong>CourtBook (Nhóm G07)</strong>. Hãy hình dung Chương 5 như <strong>hệ thống làm thủ tục lên máy bay của một sân bay quốc tế</strong>: Web và Mobile là hai quầy check-in đọc cùng một sổ quy tắc, ghi chung một bảng ghế trung tâm, qua bước kiểm tra an toàn trước cất cánh và có mã vạch vé chống trừ tiền trùng khi rớt sóng. Mỗi câu đặt bạn vào một tình huống review mã, gỡ lỗi tích hợp hoặc buổi chấm On-going 45 phút ngoài đời thật.</p>

<div class="callout ok">
  <p><strong>Mục tiêu: đạt từ 7/8 câu trở lên.</strong> Nếu đang tự học một mình, hãy giải từng câu trong vai đồng thời Backend/Mobile Lead và Người kiểm thử QA. Trước khi bấm làm bài, liếc nhanh năm thuật ngữ cốt lõi kèm liên tưởng sân bay sẽ gặp xuyên suốt đề:</p>
  <ul>
    <li><strong>Partial Unique Index (chỉ mục duy nhất có điều kiện trong MongoDB):</strong> Như bảng ghế trung tâm chỉ khóa ghế 12A khi vé còn hiệu lực (<code>PENDING</code> / <code>CONFIRMED</code>), hủy vé là ghế tự mở lại ngay — khác với kiểm <code>findOne</code> ở tầng Node hay unique index thường.</li>
    <li><strong>IDOR (<em>Insecure Direct Object Reference</em> — lỗ hổng đổi ID trên URL/body để dò hoặc sửa đơn của người khác):</strong> Giống nhân viên cổng bay phải kiểm hộ chiếu trước khi đọc trạng thái ghế 12A, API phải kiểm quyền sở hữu (<code>403 FORBIDDEN</code>) <em>trước</em> kiểm trạng thái (<code>409</code>) hay mốc giờ (<code>422</code>).</li>
    <li><strong>ICU (bộ định dạng số/tiền tệ theo vùng ngôn ngữ của hệ điều hành, dễ lệch giữa máy Android và trình duyệt Web):</strong> Cả hai quầy check-in phải dùng chung sổ quy tắc thuần JS (<code>packages/shared/</code>) với hàm <code>formatVnd</code> thuần JS và adapter tiêm từ ngoài — cấm import <code>window</code> hay <code>expo-secure-store</code> vào mã dùng chung.</li>
    <li><strong>AP isolation (chế độ cách ly thiết bị trên Wi-Fi trường/công cộng, chặn điện thoại và laptop trong cùng mạng gọi thẳng nhau) &amp; <code>adb reverse</code> (cầu nối cổng qua dây USB chỉ chạy trên Android):</strong> Wi-Fi trường thường làm điện thoại thật timeout khi gọi laptop và <code>adb reverse</code> không chạy cho iPhone — dùng <code>10.0.2.2</code> trên Android Emulator, bỏ ràng cứng <code>127.0.0.1</code> và thủ sẵn hotspot hoặc đường hầm HTTPS cho iOS.</li>
    <li><strong><code>Idempotency-Key</code> (mã định danh chống xử lý trùng cho một lượt bấm đặt) &amp; SHA-256 (mã băm kiểm tra dữ liệu gửi lên có bị sửa không):</strong> Như mã vạch vé máy bay khi 4G rớt trong ống lồng — thử lại đúng dữ liệu cũ thì trả lại <code>201 Created</code>, thử lại lúc lệnh đầu đang chạy thì trả <code>409 IDEMPOTENCY_IN_PROGRESS</code>, còn giữ nguyên key mà đổi dữ liệu thì chặn bằng <code>409 IDEMPOTENCY_CONFLICT</code>.</li>
  </ul>
</div>

<h3>Tự kiểm trước khi làm</h3>
<p>Mọi gạch đầu dòng dưới đây đều được kiểm tra trực tiếp trong 8 câu hỏi và gắn đường dẫn về đúng bài gốc. Hãy rà nhanh từng ý trước khi bấm bắt đầu — thấy ý nào còn lơ mơ, mở lại bài gốc xem 5 phút:</p>
<ul>
  <li><strong>Tôi làm được:</strong> chặn đặt trùng nguyên tử bằng Partial Unique Index trên MongoDB (<code>partialFilterExpression: { status: { $in: [&#39;PENDING&#39;, &#39;CONFIRMED&#39;] } }</code>, MongoDB &ge; 6.0) để khung giờ bị hủy tự động mở lại (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Bài 5.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>Tôi làm được:</strong> dịch gọn mã lỗi trùng khóa <code>11000</code> của MongoDB thành <code>409 SLOT_CONFLICT</code> (không trả <code>500</code>) và chứng minh tương tranh bằng <code>Promise.allSettled</code> — chờ cả hai promise song song xong và trả <code>status</code> từng cái để đếm đúng <code>1x201</code> và <code>1x409</code>, khác với <code>Promise.all</code> reject ngay khi gặp lỗi đầu (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Bài 5.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>Tôi làm được:</strong> phân bổ kiểm thử theo Kim tự tháp kiểm thử (đáy dày unit test <code>node:test</code> nhanh, tầng giữa test API trong tiến trình, đỉnh mỏng E2E luồng chính) thay vì phản mẫu Nón kem ngược (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>).</li>
  <li><strong>Tôi làm được:</strong> tiêm tham số <code>nowMs</code> (<code>FIXED_NOW_MS</code>) vào hàm luật thời gian để diệt test chập chờn, kiểm đúng giá trị biên BVA (30/29 phút &amp; 120/119 phút), và luôn <code>await</code> assertion bất đồng bộ (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>).</li>
  <li><strong>Tôi làm được:</strong> tách <code>app.mjs</code> khỏi <code>server.mjs</code> để chạy test API trong tiến trình, lấy chủ đơn từ <code>req.user.sub</code>, kiểm <code>403 FORBIDDEN</code> trước <code>409</code>/<code>422</code>, và giải thích rõ vì sao vẫn cần kiểm index trên MongoDB thật (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>Tôi làm được:</strong> lập Ma trận truy vết RTM (<code>UC &harr; BR &harr; TC</code>) để bắt luật bị bỏ sót, mở Bug chuẩn trên GitLab (Severity vs Priority, bước tái hiện, nối TC), và gắn <code>Related to #id</code> + <code>status::ready-for-retest</code> trong MR sửa lỗi (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>Tôi làm được:</strong> tích hợp nhánh tính năng nhỏ với <code>main</code> và chạy <code>node --test</code> hằng ngày để tránh ác mộng gộp nhánh "Big Bang" đêm trước buổi chấm (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>).</li>
  <li><strong>Tôi làm được:</strong> khoanh phạm vi app React Native ở 1–2 luồng người dùng thật sự di động (3–5 màn lõi, chốt với giảng viên) trong khi giữ các màn quản trị nặng trên Web React (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a>).</li>
  <li><strong>Tôi làm được:</strong> giữ <code>packages/shared/</code> 100% JavaScript thuần (<code>formatVnd</code> thuần JS tránh lệch ICU Android, validate BR, <code>createApiClient</code> tiêm adapter từ ngoài) để Web, Mobile và Node test dùng chung một nguồn sự thật (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>Tôi làm được:</strong> xử lý nối mạng di động trên Android Emulator (<code>10.0.2.2</code>), Express lắng nghe mọi interface (không ràng cứng <code>127.0.0.1</code> + mở cổng tường lửa mạng riêng), <code>adb reverse</code> chỉ cho Android, và dùng hotspot/đường hầm cho iPhone khi Wi-Fi trường bật AP isolation (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a>).</li>
  <li><strong>Tôi làm được:</strong> bảo mật xác thực đa client với <code>expo-secure-store</code> trên Mobile (tuyệt đối không lưu token ở <code>AsyncStorage</code> thường) và cookie <code>HttpOnly</code> trên Web, hiểu rõ <code>X-Client-Platform</code> và CORS không phải lớp xác thực hay bảo vệ API (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
  <li><strong>Tôi làm được:</strong> chống mạng di động chập chờn bằng timeout <code>AbortController</code>, retry có chọn lọc (<code>GET</code> hoặc <code>POST</code> kèm <code>Idempotency-Key</code> mới theo từng ý định đặt), đặt chỗ <code>in-progress</code> ở server (<code>409 IDEMPOTENCY_IN_PROGRESS</code>, có thể kèm <code>Retry-After</code>), và đối chiếu mã băm SHA-256 (<code>409 IDEMPOTENCY_CONFLICT</code>) (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</li>
</ul>

<div class="pitfall co-tieu-de">
  <p><strong>Bẫy — tưởng "tính năng lõi bấm thử 1 lần trên Chrome thấy chạy, thêm bộ test kho bộ nhớ xanh là xong Chương 5".</strong> Các câu hay sai nhất trùng khít với năm pha gãy demo Iteration 3 ngoài đời thật:</p>
  <ul>
    <li><strong>Bẫy bảng ghế (tương tranh):</strong> Tạo unique index thường làm khóa chết khung giờ đã hủy, còn gọi <code>await</code> lần lượt không bao giờ tạo cuộc đua hai hành khách đặt trùng ghế 12A cùng mili-giây.</li>
    <li><strong>Bẫy sổ bảo trì (bằng chứng QA):</strong> Báo lỗi trong Messenger khiến bảng GitLab Issue trống trơn, còn ghi <code>Closes #47</code> trong MR sẽ đóng Bug non trước khi QA kiểm lại trên <code>main</code>.</li>
    <li><strong>Bẫy sổ quy tắc chung (<code>packages/shared/</code>):</strong> Import <code>window</code> hay <code>expo-secure-store</code> vào mã dùng chung sẽ làm vỡ bản build nền tảng còn lại và hỏng unit test Node.</li>
    <li><strong>Bẫy Wi-Fi &amp; token (client di động):</strong> Chạy <code>adb reverse</code> (chỉ cho Android) trên iPhone thật khi Wi-Fi bật AP isolation sẽ tắc mạng giữa buổi chấm, còn lưu JWT vào <code>AsyncStorage</code> không mã hóa dễ lộ phiên đăng nhập.</li>
    <li><strong>Bẫy mã vạch vé (idempotency):</strong> Đóng băng một <code>Idempotency-Key</code> tĩnh lúc mở màn hình khiến lần đặt sau khi sửa sân/giờ dùng nhầm mã cũ, gây phát lại nhầm đơn hoặc xung đột.</li>
  </ul>
</div>

<h3>Ôn nhanh mạch Chương 5 trước khi bấm làm bài</h3>
<div class="lz-flow">
  <div class="lz-step">
    <span class="lz-k">5.1 · Viên ngọc</span> <span class="lz-t">Logic lõi an toàn tương tranh</span> <span class="lz-d">Vượt khỏi CRUD cơ bản: cưỡng chế một quy tắc không thỏa hiệp ngay ở MongoDB (Partial Unique Index, <code>11000</code> &rarr; <code>409</code>) và chứng minh dưới tải đồng thời bằng <code>Promise.allSettled</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-5-1-core-feature">Bài 5.1</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.2 · Tự kiểm &amp; QA</span> <span class="lz-t">Unit, API Test, RTM &amp; Bug Log</span> <span class="lz-d">Dựng Kim tự tháp kiểm thử với <code>node:test</code> (tiêm <code>nowMs</code> + BVA), test API Express trong tiến trình, Ma trận truy vết <code>UC &harr; BR &harr; TC</code>, mở Bug GitLab chuẩn (<code>Related to #id</code>) và tích hợp nhánh hằng ngày (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-2-tu-kiem-tich-hop">Bài 5.2</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.3 · Client di động</span> <span class="lz-t">React Native dùng chung một API</span> <span class="lz-d">Chốt 1–2 luồng di động, tách <code>packages/shared/</code> thuần JS, gỡ bẫy <code>10.0.2.2</code> / LAN / AP isolation, dựng Dual Auth + <code>expo-secure-store</code> và chống mạng rớt bằng <code>AbortController</code> + <code>Idempotency-Key</code> (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-3-client-react-native">Bài 5.3</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.4 · Lab &amp; M5</span> <span class="lz-t">Kiểm toán 12 lỗi &amp; Mốc dự án 5</span> <span class="lz-d">Vá đủ 12 lỗi tính năng lõi, test, bảo mật và đa client trên CourtBook (Nhóm G07) — gồm hạn mức nguyên tử, thứ tự <code>403</code> trước <code>409</code> và đặt chỗ <code>in-progress</code> — rồi giao Mốc 5 cho đề tài của chính bạn (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d5-4-lab">Lab 5.4</a>).</span>
  </div>
  <div class="lz-step">
    <span class="lz-k">5.5 · Chốt &amp; Tiếp</span> <span class="lz-t">Kiểm tra Chương 5 &rarr; Git Flow &amp; Nhóm</span> <span class="lz-d">Vượt chốt kiểm tra 8 câu này rồi bước sang Chương 6 (<a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-6-1-git-iterations">Bài 6.1</a> &amp; <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-d6-2-git-flow-nhom">Bài 6.2</a>) để làm chủ mô hình nhánh Git nhóm, review Merge Request, CI pipeline và vận hành iteration.</span>
  </div>
</div>

<h3>📋 Bộ mẫu điền sẵn nộp trước buổi review On-going 2/3</h3>
<p>Chép thẳng ba mẫu gọn dưới đây vào báo cáo kiểm thử và kho GitLab của nhóm trước buổi chấm On-going 2 hoặc On-going 3 để mọi luật nghiệp vụ, bug và bản vá đều có bằng chứng đối chiếu:</p>

<h4>1. Bảng Ma trận truy vết (RTM: <code>UC &harr; BR &harr; TC</code>)</h4>
<table>
  <thead>
    <tr>
      <th>Mã UC</th>
      <th>Mã BR &amp; Tóm tắt luật</th>
      <th>Mã TC &amp; Loại kiểm thử</th>
      <th>Trạng thái &amp; Bằng chứng (GitLab / <code>node --test</code>)</th>
    </tr>
  </thead>
  <tbody>
    <tr>
      <td><code>UC-05</code></td>
      <td><code>BR-05</code> Hủy trước giờ khám &ge; 120 phút</td>
      <td><code>TC-07</code> (Unit BVA + Web UI)</td>
      <td>FAIL &rarr; Issue <code>#47</code> &rarr; Kiểm lại PASS trên <code>main</code></td>
    </tr>
    <tr>
      <td><code>[UC-xx]</code></td>
      <td><code>[BR-xx]</code> [Luật nghiệp vụ của nhóm]</td>
      <td><code>[TC-xx]</code> (Unit / API / E2E)</td>
      <td>[PASS / FAIL + Issue <code>#id</code> / mã commit]</td>
    </tr>
    <tr>
      <td><code>[UC-xx]</code></td>
      <td><code>[BR-xx]</code> [Luật tương tranh / quyền 403]</td>
      <td><code>[TC-xx]</code> (API trong tiến trình + MongoDB)</td>
      <td>[PASS / FAIL + log <code>node --test</code>]</td>
    </tr>
  </tbody>
</table>

<h4>2. Mẫu mở GitLab Bug Issue</h4>
<pre><code class="language-text">Tiêu đề: [BUG][TC-xx] &lt;Mô tả ngắn lỗi trên Web/Mobile/API&gt;

Liên kết TC / BR: TC-xx / BR-xx (UC-xx)
Môi trường: nhánh main @ &lt;mã-commit&gt; | Web (Chrome) hoặc Mobile (Android/iOS)
Severity / Priority: S2-Major / P1-High
Nhãn (Labels): type::bug, status::open

Bước tái hiện (Steps to reproduce):
1. Đăng nhập tài khoản &lt;vai trò / tài khoản test&gt;.
2. Gửi request / bấm &lt;thao tác và dữ liệu đầu vào cụ thể&gt;.
3. Quan sát phản hồi API / giao diện.

Kết quả mong đợi (Expected):
- &lt;Mã HTTP + mã lỗi JSON hoặc thông báo UI rõ ràng đúng SRS&gt;

Kết quả thực tế (Actual):
- &lt;Hiện tượng thật xảy ra, vd: HTTP 500 hoặc hiện &#39;[object Object]&#39;&gt;

Bằng chứng (Evidence):
- Đính kèm ảnh chụp màn hình / kết quả curl / log node:test đỏ bên dưới.</code></pre>

<h4>3. Mẫu mô tả Merge Request (MR) sửa lỗi (không đóng Bug non)</h4>
<pre><code class="language-text">Tiêu đề: fix(booking): hiển thị gọn thông báo lỗi 409 CANCEL_CUTOFF_PASSED

Related to #&lt;issue-id&gt;
(KHÔNG viết &quot;Closes #&lt;issue-id&gt;&quot; — chỉ QA đóng Issue sau khi kiểm lại đạt trên main.)

Tóm tắt thay đổi:
- Nguyên nhân gốc: &lt;1 câu nêu vì sao phát sinh lỗi&gt;
- Cách sửa: &lt;1–2 ý mô tả mã và test đã bổ sung&gt;

Kiểm tra trước khi merge:
- [ ] node --test chạy xanh trên máy (unit + API test trong tiến trình)
- [ ] Đã kéo nhánh main mới nhất, không còn xung đột
- [ ] Đã đổi nhãn Issue #&lt;issue-id&gt; sang status::ready-for-retest và gắn @&lt;tên-QA&gt;</code></pre>

<h3>🎯 Giảng viên hay hỏi</h3>
<p>Ngoài việc chọn đúng 8 câu trắc nghiệm, hãy tập trả lời gọn trong khoảng 30 giây cho 5 câu hỏi kiến tạo FLM gắn với Chương 5 (<code>CQ6.2</code>, <code>CQ7.2</code>, <code>CQ7.3</code>, <code>CQ4.3</code>, <code>CQ7.1</code>) trước buổi review 45 phút/nhóm:</p>
<ol>
  <li><strong>CQ6.2 — "Tính năng lõi của nhóm có những luật nghiệp vụ nào, và nhóm chứng minh chúng đúng dưới tải tương tranh và mốc giờ biên ra sao?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Luồng đặt lịch lõi của nhóm giữ chặt mốc đặt trước (<code>BR-02</code>, &ge; 30 phút), mốc tự hủy (<code>BR-05</code>, &ge; 120 phút), vòng đời trạng thái (<code>BR-07</code>) và chống đặt trùng kèm mở lại slot khi hủy (<code>BR-01</code>, <code>BR-06</code>). Nhóm kiểm sát mốc biên (30/29 phút, 120/119 phút) bằng unit test <code>node:test</code> tiêm <code>nowMs</code> ổn định, chứng minh dịch mã <code>11000</code> &rarr; <code>409 SLOT_CONFLICT</code> bằng API test <code>Promise.allSettled</code> trong tiến trình, và cưỡng chế duy nhất thật ở MongoDB bằng Partial Unique Index cho các trạng thái đang mở (<code>PENDING</code>, <code>CONFIRMED</code>)."</li>
    </ul>
  </li>
  <li><strong>CQ7.2 — "Nhóm tách các module mã thế nào để cả Web lẫn Mobile nhất quán luật và chạy test được mà không cần mở cổng server?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Phía backend, nhóm tách riêng hàm luật thuần (<code>booking-rules.mjs</code>) và lắp ráp Express (<code>app.mjs</code>) khỏi điểm khởi động cổng (<code>server.mjs</code>), nhờ đó API test chạy ngay trong tiến trình trong vài mili-giây. Phía client, nhóm rút toàn bộ hàm định dạng (<code>formatVnd</code>), validate và <code>createApiClient</code> thuần JS vào <code>packages/shared/</code>, chỉ tiêm adapter mỏng riêng cho Web (cookie <code>HttpOnly</code>) và React Native (<code>expo-secure-store</code> + <code>X-Client-Platform: mobile</code>)."</li>
    </ul>
  </li>
  <li><strong>CQ7.3 — "Những lỗi tích hợp khó nhất ở Iteration 2–3 là gì, và bằng chứng nhóm theo dõi, sửa, kiểm lại nằm ở đâu?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Nhóm bắt được ba lỗi nặng: React hiện <code>[object Object]</code> khi gặp <code>409 CANCEL_CUTOFF_PASSED</code>, lỗ hổng IDOR do kiểm <code>409 COMPLETED</code> trước kiểm sở hữu <code>403</code>, và lỗi trùng đơn trên mobile khi 4G rớt giữa lúc đặt. Mọi lỗi đều mở thành GitLab Issue nối mã TC trong bảng RTM, ghi rõ Severity/Priority và bước tái hiện, sửa qua MR gắn <code>Related to #id</code> + nhãn <code>status::ready-for-retest</code> rồi chỉ đóng sau khi QA kiểm lại đạt trên <code>main</code>."</li>
    </ul>
  </li>
  <li><strong>CQ4.3 — "Vì sao nhóm không chép nhanh tiện ích gọi API sang thư mục <code>mobile/</code> hoặc import luôn <code>expo-secure-store</code> trong <code>packages/shared/</code>?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Chép-dán gây lệch luật ngầm ngay lần đầu đổi mốc thời gian hay mã lỗi, còn nhúng <code>window</code> hay <code>expo-secure-store</code> vào <code>packages/shared/</code> sẽ làm vỡ bản build của nền tảng kia và không chạy được unit test trên Node. Giữ <code>packages/shared/</code> thuần JS và tiêm adapter từ ngoài đúng tinh thần phân lớp (CLO2), giúp một lệnh <code>node --test</code> kiểm chứng luôn logic dùng chung cho cả Web lẫn Mobile."</li>
    </ul>
  </li>
  <li><strong>CQ7.1 — "Hiện tại những màn nào sẵn sàng demo, và phương án dự phòng khi Wi-Fi phòng chấm chặn điện thoại thật trong 45 phút thuyết trình là gì?"</strong>
    <ul>
      <li><strong>Câu trả lời mẫu:</strong> "Cổng Web phủ đủ luồng người dùng và quản trị, còn app React Native khoanh gọn 4 màn lõi của Bệnh nhân (đăng nhập, xem bác sĩ, đặt lịch, xem/hủy lịch). Vì Wi-Fi trường bật AP isolation, Express của nhóm lắng nghe mọi interface (không ràng cứng <code>127.0.0.1</code>) và nhóm chuẩn bị sẵn 3 lớp dự phòng theo thứ tự: cáp USB <code>adb reverse</code> cho Android, điểm phát sóng cá nhân (hotspot) cho iOS/Android thật, và máy ảo cục bộ kèm video quay sẵn luồng chính phòng khi mạng phòng thi gặp sự cố."</li>
    </ul>
  </li>
</ol>

<h3>🏢 Ở công ty: vì sao reviewer chặn Merge Request vì những lỗi Chương 5</h3>
<div class="note-ct">
  <p>Trong môi trường làm sản phẩm thật và kỳ OJT (bao gồm hệ thống thật như <code>cuongthai.com</code> với front end Next.js/React, backend Node.js + Express + TypeScript, PostgreSQL qua Prisma và công cụ quản lý công việc nội bộ <strong>CT Work</strong>), kỹ sư senior thường xuyên đánh <strong>Request Changes</strong> chặn Merge Request nếu gặp ba thói quen làm tắt của Chương 5:</p>
  <ul>
    <li><strong>Chỉ test luồng đẹp hoặc để test chập chờn / xanh giả:</strong> Reviewer sẽ trả lại PR chỉ kiểm <code>201 Created</code> mà thiếu ca biên, thiếu test quyền sở hữu <code>403</code>, hoặc còn gọi <code>Date.now()</code> trực tiếp thay vì tiêm đồng hồ cố định — vì bộ test chập chờn hoặc quên <code>await</code> làm cả đội mất niềm tin vào CI rất nhanh.</li>
    <li><strong>Bỏ qua ràng buộc toàn vẹn ở CSDL và tính lũy đẳng khi ghi:</strong> Kiểm tra <code>findOne</code> ở tầng ứng dụng chắc chắn vỡ khi có nhiều request đồng thời, còn retry mù lệnh <code>POST</code> trên mạng di động dễ sinh đơn trùng hoặc trừ tiền hai lần; API sản xuất luôn kết hợp ràng buộc duy nhất ở CSDL với <code>Idempotency-Key</code> kèm mã băm payload và khóa <code>in-progress</code>.</li>
    <li><strong>Đóng lỗi không qua kiểm lại và nhân bản logic giữa Web/Mobile:</strong> Để lập trình viên tự đóng ticket lỗi ngay khi merge hoặc sao chép rời rạc luật validate sang hai kho Web/Mobile sẽ tạo ra vòng lặp lỗi tái diễn đốt cạn thời gian trước hạn phát hành.</li>
  </ul>
</div>

<h3>💼 Phỏng vấn viên sẽ hỏi</h3>
<p>Phỏng vấn OJT và vị trí fullstack junior rất thích đào sâu xem bạn đã từng xử lý tương tranh, viết test thật và chia sẻ API cho nhiều client chưa. Hãy tập trả lời gọn trong 20 giây cho ba câu sau:</p>
<ol>
  <li><strong>"Làm sao ngăn hai người đặt trùng đúng một khung giờ ở cùng một mili-giây, nhưng khi hủy đơn thì người khác vẫn đặt lại được?"</strong>
    <ul>
      <li><strong>Gợi ý trả lời ngắn:</strong> "Em cưỡng chế tính duy nhất ngay ở tầng CSDL bằng Partial Unique Index của MongoDB lọc theo các trạng thái đang mở (<code>PENDING</code>, <code>CONFIRMED</code>) thay vì kiểm <code>findOne</code> ở tầng Node. Khi hai request đua cùng lúc, MongoDB từ chối cái thứ hai với mã lỗi <code>11000</code> và Express dịch sang <code>409 SLOT_CONFLICT</code>; khi đơn chuyển sang <code>CANCELLED</code>, partial filter tự loại bỏ nó để khung giờ mở lại ngay, và em chứng minh bằng test tương tranh dùng <code>Promise.allSettled</code>."</li>
    </ul>
  </li>
  <li><strong>"Nếu app di động rớt mạng 4G ngay sau khi Express lưu đơn thành công, trước khi điện thoại kịp nhận mã 201 thì bạn xử lý thế nào?"</strong>
    <ul>
      <li><strong>Gợi ý trả lời ngắn:</strong> "Em đặt timeout bằng <code>AbortController</code> cho mọi lời gọi và gắn một <code>Idempotency-Key</code> mới theo từng ý định đặt (tái tạo mỗi khi người dùng đổi trường trên form). Ở Express, em đặt chỗ key trạng thái <code>in-progress</code> trước khi ghi (trả <code>409 IDEMPOTENCY_IN_PROGRESS</code>, có thể kèm <code>Retry-After</code>, nếu retry tới lúc lệnh đầu đang chạy) và lưu mã băm SHA-256 của payload: cùng key và payload cũ thì phát lại <code>201 Created</code> an toàn; cùng key mà đổi payload thì chặn bằng <code>409 IDEMPOTENCY_CONFLICT</code>."</li>
    </ul>
  </li>
  <li><strong>"Hãy kể một lần kiểm thử tự động hoặc quy trình quản lý lỗi giúp nhóm bạn chặn một bug nghiêm trọng trước buổi giao sản phẩm (khung STAR)."</strong>
    <ul>
      <li><strong>Khung điền chỗ trống STAR (thay bằng chuyện thật của nhóm, đừng đọc nguyên văn hay bịa kinh nghiệm):</strong> <strong>[S — Tình huống của nhóm bạn]</strong> Trước mốc <code>[tên Iteration / buổi review thật]</code> của đồ án <code>[tên dự án của bạn]</code>, nhóm gặp vấn đề <code>[lỗ hổng test hoặc tích hợp có thật, vd: chỉ bấm tay, test chập chờn vì Date.now(), hoặc nhiều nhánh lâu chưa gộp]</code>. <strong>[T — Nhiệm vụ bạn nhận]</strong> Em phụ trách <code>[tầng test, khâu rà RTM hoặc quy trình theo dõi lỗi bạn đảm nhận]</code>. <strong>[A — Hành động cụ thể]</strong> Em đã <code>[các việc bạn tự tay làm — vd: tách app.mjs khỏi server.mjs, viết unit/API test bằng node:test tiêm nowMs, hoặc mở GitLab Issue gắn Related to #id]</code>. <strong>[R — Kết quả thực tế]</strong> Nhờ đó nhóm bắt sớm <code>[lỗi thật đã tìm ra và sửa]</code> trước buổi chấm, kiểm chứng lại qua <code>[cách QA hoặc thành viên test lại trên main và kết quả thật đạt được]</code>.</li>
    </ul>
  </li>
</ol>

<p>Muốn đào sâu thêm về kiểm thử tự động, lập trình mạng di động hay phối hợp QA sau bài kiểm tra này? Xem lại <a href="/academy/courses/software-testing">SWT301</a> và <a href="/academy/courses/multiplatform-mobile-app-development">MMA301</a>, đọc thêm <a href="/academy/courses/web-development-project/learn?lessonSlug=wdp301-8-1-advanced">Bài 8.1 ★</a>, hoặc đi thẳng vào các bài chuyên sâu: <a href="/courses/testing/learn?lessonSlug=tst-0-1-kim-tu-thap">Testing — Kim tự tháp kiểm thử</a>, <a href="/courses/testing/learn?lessonSlug=tst-1-4-ham-thuan">Testing — Test hàm thuần &amp; BVA</a>, <a href="/courses/testing/learn?lessonSlug=tst-2-2-thoi-gian">Testing — Kiểm soát thời gian &amp; UTC+7</a>, <a href="/courses/testing/learn?lessonSlug=tst-5-1-supertest">Testing — Test API HTTP không mở server</a>, <a href="/courses/testing/learn?lessonSlug=tst-5-2-xac-thuc">Testing — Test xác thực &amp; 401/403/404</a>, <a href="/courses/react-native/learn?lessonSlug=rn-4-1-fetch-mobile">React Native — Gọi dữ liệu trên di động</a>, <a href="/courses/react-native/learn?lessonSlug=rn-5-2-securestore">React Native — SecureStore cho token</a>, <a href="/courses/react-native/learn?lessonSlug=rn-5-4-offline-tinh-huong">React Native — Thiết kế cho lúc mất mạng</a>, <a href="/courses/agile-teamwork/learn?lessonSlug=agl-7-1-tester">Agile Teamwork — Lập trình viên và tester</a>, và <a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-4-test-spec">Agile Teamwork — Test spec &amp; bằng chứng kiểm thử</a>.</p>

<a class="link-card" href="https://nodejs.org/api/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Node.js API</span><span class="lc-sub">Tra cứu bộ chạy test tích hợp node:test, node:assert/strict, AbortController đặt timeout và băm SHA-256 qua node:crypto.</span></span>
</a>
<a class="link-card" href="https://www.mongodb.com/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🍃</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức MongoDB</span><span class="lc-sub">Hướng dẫn Partial Unique Index (partialFilterExpression), mã lỗi trùng khóa 11000 và ràng buộc ghi nguyên tử.</span></span>
</a>
<a class="link-card" href="https://expressjs.com/en/guide/error-handling.html" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">Hướng dẫn xử lý lỗi Express</span><span class="lc-sub">Cách Express 5 tự chuyển promise bị reject về một error handler tập trung để trả JSON lỗi 403/409/422 đồng nhất.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/network" target="_blank" rel="noopener">
  <span class="lc-ico">📱</span>
  <span class="lc-body"><span class="lc-title">React Native — Networking</span><span class="lc-sub">Tài liệu gốc về fetch trên di động, chính sách ATS trên iOS, cleartext traffic trên Android và kết nối môi trường dev.</span></span>
</a>
<a class="link-card" href="https://reactnative.dev/docs/security" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">React Native — Security</span><span class="lc-sub">Lý do token phải nằm trong Keychain iOS / Keystore Android (expo-secure-store) thay vì AsyncStorage thường hay bundle client.</span></span>
</a>
<a class="link-card" href="https://docs.gitlab.com/" target="_blank" rel="noopener">
  <span class="lc-ico">🦊</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức GitLab</span><span class="lc-sub">Quy trình quản lý Bug Issue, nhãn Severity/Priority, mẫu Issue Template và liên kết Merge Request không đóng lỗi non.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 900,
        "questions": [
          {
            "question": "During Iteration 2 review of ClinicBook (Group G03), your 'crown jewel' booking endpoint hits two defects:\n1) Using a plain unique index on { doctorId: 1, slotStartIso: 1 } permanently blocks re-booking after a patient cancels (status: 'CANCELLED', breaking BR-06), whereas dropping the index and using findOne + create lets two concurrent requests both return 201 Created.\n2) The concurrency test awaits book(req1) then awaits book(req2) sequentially (and a teammate proposes Promise.all instead).\nWhich fix resolves BOTH accurately per Lesson 5.1 and Lab 5.4?|||Trong buổi review Iteration 2 của ClinicBook (Nhóm G03), endpoint đặt lịch 'viên ngọc' gặp hai lỗi:\n1) Dùng unique index thường trên { doctorId: 1, slotStartIso: 1 } khóa vĩnh viễn khung giờ sau khi bệnh nhân hủy (status: 'CANCELLED', vỡ BR-06), còn gỡ index để kiểm findOne + create lại khiến hai request đồng thời cùng trả 201 Created.\n2) File test tương tranh gọi await book(req1) rồi await book(req2) tuần tự (và một bạn đề xuất đổi sang Promise.all).\nCách sửa nào xử lý ĐÚNG cả hai vấn đề theo Bài 5.1 và Lab 5.4?",
            "options": [
              "Disable the 'Book' button in React immediately after the first click, hard-delete cancelled rows from MongoDB to reopen slots, and run two sequential await book() calls inside try/catch to verify the second throws 409.|||Khóa mờ nút 'Đặt lịch' trên React ngay sau cú bấm đầu, xóa cứng bản ghi đã hủy khỏi MongoDB để mở lại slot, và chạy hai lệnh await book() nối tiếp trong try/catch để kiểm lần hai báo 409.",
              "Keep findOne + create in Node.js inside an in-memory JavaScript Set lock (skipping MongoDB indexes so cancelled slots stay reusable), and verify concurrency with Promise.all([book(req1), book(req2)]) expecting both outcomes in one array.|||Giữ findOne + create trong Node.js bọc bằng một Set khóa trên RAM (bỏ index MongoDB để slot hủy vẫn đặt lại được), và kiểm tương tranh bằng Promise.all([book(req1), book(req2)]) để nhận đủ hai kết quả trong một mảng.",
              "Add a Partial Unique Index with partialFilterExpression: { status: { $in: ['PENDING', 'CONFIRMED'] } } (MongoDB >= 6.0), map error 11000 to 409 SLOT_CONFLICT, and launch both calls with Promise.allSettled([book(req1), book(req2)]) asserting 1x201 and 1x409.|||Tạo Partial Unique Index với partialFilterExpression: { status: { $in: ['PENDING', 'CONFIRMED'] } } (MongoDB >= 6.0), dịch mã lỗi 11000 sang 409 SLOT_CONFLICT, và chạy song song bằng Promise.allSettled([book(req1), book(req2)]) kiểm đúng 1x201 và 1x409.",
              "Drop the unique index and add a random 500ms setTimeout delay before Appointment.create() so competing requests separate in time, return HTTP 500 on duplicates, and test only the happy path during review.|||Gỡ hẳn unique index và thêm độ trễ ngẫu nhiên setTimeout 500ms trước Appointment.create() để các request tự tách nhau ra, trả HTTP 500 khi đặt trùng, và chỉ kiểm luồng thành công khi review."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Lesson 5.1 and Lab 5.4 establish how a concurrency-safe 'crown jewel' works end-to-end: (1) Application-level findOne-then-create leaves a race window where two concurrent requests both insert, while a plain unique index locks cancelled slots forever. A Partial Unique Index with partialFilterExpression: { status: { $in: ['PENDING', 'CONFIRMED'] } } (MongoDB >= 6.0) enforces uniqueness atomically ONLY for active bookings, automatically freeing cancelled slots (BR-06), and Express translates duplicate-key error e.code === 11000 into 409 SLOT_CONFLICT. (2) Sequential await calls never race. Promise.all also runs both promises concurrently, but rejects immediately on the first error so you cannot collect both outcomes. Promise.allSettled waits for both to finish and returns each item's status, letting you count exactly 1x201 and 1x409. Option A is the classic beginner trap: disabling a UI button never stops two different users (or curl calls) hitting Express at the same millisecond, and hard-deleting cancelled rows destroys audit history.|||Bài 5.1 và Lab 5.4 chốt trọn cách xây tính năng lõi 'viên ngọc' an toàn tương tranh: (1) Kiểm tra findOne rồi create ở tầng Node có khe hở đua khiến hai request cùng chèn được, còn unique index thường lại khóa chết khung giờ đã hủy. Phải dùng Partial Unique Index với partialFilterExpression: { status: { $in: ['PENDING', 'CONFIRMED'] } } (MongoDB >= 6.0) để cưỡng chế duy nhất nguyên tử CHỈ cho đơn đang mở, tự giải phóng slot khi chuyển CANCELLED (BR-06), đồng thời dịch mã lỗi e.code === 11000 sang 409 SLOT_CONFLICT. (2) Gọi await lần lượt là chạy tuần tự nên không tạo cuộc đua. Promise.all cũng chạy song song, nhưng reject ngay khi gặp lỗi nên không thu đủ cả hai kết quả. Promise.allSettled chờ cả hai xong và trả trường status từng cái, nên đếm được đúng 1x201 và 1x409. Phương án A là bẫy người mới hay mắc nhất: khóa nút ở React không chặn được hai người dùng khác nhau (hoặc curl) gọi cùng mili-giây, còn xóa cứng đơn hủy làm mất lịch sử đối soát."
          },
          {
            "question": "Before On-going Assessment 2, you review ClinicBook's automated tests for pure rule module booking-rules.mjs and spot two defects:\n1) validateLeadTime() calls Date.now() directly inside the function, so a test with a fixed booking date passed on Monday and mysteriously failed on Wednesday (flaky test).\n2) The suite only tests 60 minutes ahead — skipping the exact 30-minute (BR-02) and 120-minute cancellation (BR-05) edges — and one async test forgets the await keyword.\nWhich refactor fixes BOTH per Lesson 5.2?|||Trước mốc On-going Assessment 2, bạn soát bộ test tự động cho module luật thuần booking-rules.mjs của ClinicBook và thấy hai lỗi:\n1) Hàm validateLeadTime() gọi thẳng Date.now() bên trong thân hàm, khiến một test dùng ngày đặt cố định chạy xanh hôm thứ Hai nhưng tự nhiên đỏ vào thứ Tư (test chập chờn — flaky test).\n2) Bộ test chỉ thử mốc trước 60 phút — bỏ trống biên sát sạt 30 phút (BR-02) và 120 phút hủy lịch (BR-05) — cộng thêm một test bất đồng bộ quên từ khóa await.\nCách sửa nào khắc phục ĐÚNG cả hai lỗi theo Bài 5.2?",
            "options": [
              "Inject nowMs (using FIXED_NOW_MS in fast node:test unit tests at the base of the Testing Pyramid), test exact BVA boundaries (30/29 min & 120/119 min), and always await async test callbacks.|||Tiêm tham số nowMs (dùng FIXED_NOW_MS trong unit test node:test nhanh ở đáy Kim tự tháp kiểm thử), kiểm sát mốc biên BVA (30/29 phút & 120/119 phút), và luôn await callback test bất đồng bộ.",
              "Keep Date.now() inside validateLeadTime() by adding 10 years to every test booking date, rely on browser E2E scripts instead of unit tests, and drop async/await from node:test callbacks so the suite runs faster.|||Giữ nguyên Date.now() trong validateLeadTime() bằng cách cộng thêm 10 năm vào mọi ngày test, dùng kịch bản E2E trình duyệt thay cho unit test, và bỏ async/await khỏi callback node:test cho bộ test chạy nhanh hơn.",
              "Mock the Express router and MongoDB driver inside every unit test for booking-rules.mjs, test only one valid input per rule to keep files short, and wrap flaky assertions in an empty try/catch so CI stays green.|||Mock router Express và driver MongoDB trong từng unit test của booking-rules.mjs, chỉ kiểm một dữ liệu hợp lệ cho mỗi luật để tệp gọn, và bọc assertion chập chờn trong khối try/catch rỗng để CI luôn xanh.",
              "Skip node:test and test BR-02 and BR-05 manually in Chrome before review, replace exact 30-minute and 120-minute checks with approximate hour checks, and use Math.random() timestamps so every run tries fresh dates.|||Bỏ qua node:test để bấm kiểm thủ công BR-02 và BR-05 trên Chrome trước buổi chấm, thay mốc kiểm chính xác 30 phút và 120 phút bằng phép ước lượng theo giờ, và dùng mốc giờ Math.random() để mỗi lần chạy thử ngày mới."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lesson 5.2 highlights these exact pillars of reliable self-testing: (1) Pure functions must never read wall-clock Date.now() directly; injecting nowMs (with a frozen FIXED_NOW_MS in fast node:test unit tests at the base of the Testing Pyramid) guarantees deterministic results today and next year. (2) Boundary Value Analysis (BVA) catches classic < vs <= off-by-one bugs right at 30/29 min (BR-02) and 120/119 min (BR-05), while always writing async () => { await ... } eliminates silent false positives where a test exits green before a Promise settles. Option B is a tempting shortcut: adding 10 years hides time-coupling instead of fixing the pure function design, and dropping await creates dangerous false-positive green suites.|||Bài 5.2 nhấn mạnh đúng các nền tảng của tự kiểm đáng tin cậy: (1) Hàm thuần tuyệt đối không tự gọi Date.now() trực tiếp; tiêm tham số nowMs (dùng mốc đóng băng FIXED_NOW_MS trong unit test node:test nhanh ở đáy Kim tự tháp kiểm thử) bảo đảm kết quả y hệt dù chạy hôm nay hay năm sau. (2) Phân tích Giá trị biên (BVA) bắt ngay lỗi lệch dấu < vs <= ngay sát mốc 30/29 phút (BR-02) và 120/119 phút (BR-05), còn luôn viết async () => { await ... } chặn hiện tượng test kết thúc xanh giả (false positive) trước khi Promise kịp xong. Phương án B là đường tắt dễ sập bẫy: cộng thêm 10 năm chỉ che giấu sự phụ thuộc đồng hồ thay vì sửa thiết kế hàm thuần, còn bỏ await tạo ra bộ test xanh giả cực kỳ nguy hiểm."
          },
          {
            "question": "You audit CourtBook (Group G07)'s in-process API tests and spot two serious issues:\n1) PATCH /api/v1/bookings/:id/cancel checks booking.status === 'COMPLETED' (returning 409) BEFORE checking ownership (booking.playerId !== req.user.sub -> 403), leaking another user's booking status (IDOR), and POST reads playerId from req.body instead of req.user.sub.\n2) A teammate claims: 'Our in-memory API test already returned [201, 409] for concurrent bookings, so we do not need to verify the unique index on real MongoDB.'\nWhich verdict and fix is COMPLETELY ACCURATE per Lesson 5.2 and Lab 5.4?|||Bạn kiểm toán bộ test API trong tiến trình của CourtBook (Nhóm G07) và phát hiện hai vấn đề nghiêm trọng:\n1) PATCH /api/v1/bookings/:id/cancel kiểm booking.status === 'COMPLETED' (trả 409) TRƯỚC khi kiểm quyền sở hữu (booking.playerId !== req.user.sub -> 403), làm lộ trạng thái đơn của người khác (IDOR), còn POST lại lấy playerId từ req.body thay vì req.user.sub.\n2) Một thành viên tuyên bố: 'Bộ API test trên kho bộ nhớ đã trả [201, 409] cho ca đặt song song rồi nên không cần kiểm chứng unique index trên MongoDB thật nữa.'\nNhận định và cách sửa nào ĐÚNG TUYỆT ĐỐI theo Bài 5.2 và Lab 5.4?",
            "options": [
              "Accept req.body.playerId as long as React fills it from AuthContext, keep checking 409 status before 403 for clearer error messages, and treat the in-memory API test as complete proof of MongoDB's index behavior.|||Chấp nhận req.body.playerId miễn phía React lấy từ AuthContext, tiếp tục kiểm trạng thái 409 trước 403 để thông báo lỗi rõ hơn, và coi bài test API kho bộ nhớ là bằng chứng đầy đủ cho hành vi index của MongoDB thật.",
              "Merge server.mjs and app.mjs back into one file that binds a real OS port on import, return HTTP 404 for every wrong-role error, and skip ownership checks whenever req.body.role equals 'STAFF'.|||Gộp server.mjs và app.mjs thành một tệp mở cổng hệ điều hành thật ngay lúc import, trả HTTP 404 cho mọi lỗi sai vai trò, và bỏ qua bước kiểm quyền sở hữu khi req.body.role bằng 'STAFF'.",
              "Switch POST to read req.user.sub from JWT, but keep checking status === 'COMPLETED' (409) before ownership (403) to short-circuit queries faster, and replace MongoDB's index with a Node.js mutex across server instances.|||Đổi POST sang đọc req.user.sub từ JWT, nhưng vẫn kiểm status === 'COMPLETED' (409) trước quyền sở hữu (403) để cắt ngắn truy vấn nhanh hơn, và thay index MongoDB bằng khóa mutex trong Node.js cho nhiều server.",
              "Derive owner identity strictly from req.user.sub (ignoring req.body.playerId), enforce 403 FORBIDDEN ownership/role checks BEFORE 409 status and 422 cutoff checks, and still verify the Partial Unique Index on real MongoDB since in-memory tests only prove Express error mapping.|||Luôn lấy chủ đơn từ req.user.sub (bỏ qua req.body.playerId), kiểm quyền sở hữu/vai trò 403 FORBIDDEN TRƯỚC trạng thái 409 và mốc giờ 422, và vẫn kiểm chứng Partial Unique Index trên MongoDB thật vì test kho bộ nhớ chỉ chứng minh lớp dịch lỗi Express."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Lesson 5.2 and Lab 5.4 emphasize both security and test-scope boundaries: (1) Never trust client-supplied identity fields (req.body.playerId or req.body.role) — extract identity strictly from the verified JWT (req.user.sub). On PATCH /:id/cancel, authorization (403 FORBIDDEN) MUST run before state (409) or cutoff (422) validation; otherwise an attacker probing foreign IDs discovers whether another user's booking is COMPLETED or upcoming (IDOR metadata leak). (2) In-process API tests with an in-memory repository prove routing, JWT middleware, validation, and 11000 -> 409 translation in milliseconds — but they do NOT replace verifying the real Partial Unique Index on MongoDB before defense. Option C is a sneaky trap: checking 409 before 403 still leaks foreign booking state, and an in-memory Node mutex fails across multiple server processes.|||Bài 5.2 và Lab 5.4 nhấn mạnh cả bảo mật lẫn giới hạn của test giả lập: (1) Không bao giờ tin trường danh tính client gửi lên (req.body.playerId hay req.body.role) — luôn lấy từ JWT đã xác thực (req.user.sub). Ở PATCH /:id/cancel, kiểm quyền sở hữu/vai trò (403 FORBIDDEN) BẮT BUỘC đứng trước kiểm trạng thái (409) và mốc giờ (422); nếu đảo ngược, kẻ xấu dò ID của người khác sẽ biết đơn đó đã COMPLETED hay sắp diễn ra (lộ thông tin IDOR). (2) Test API trong tiến trình dùng kho bộ nhớ chứng minh nhanh định tuyến, middleware JWT, validate và logic dịch lỗi 11000 -> 409 — nhưng KHÔNG thay thế việc kiểm chứng Partial Unique Index thật trên MongoDB trước buổi bảo vệ. Phương án C là bẫy tinh vi: kiểm 409 trước 403 vẫn làm lộ trạng thái đơn người khác, còn khóa mutex trên RAM Node vô tác dụng khi chạy nhiều tiến trình server."
          },
          {
            "question": "Three days before On-going Assessment 2, ClinicBook (Group G03) inspects its QA workflow and finds two gaps:\n1) The Requirements Traceability Matrix (RTM) shows BR-07 (status lifecycle) has zero Test Cases, and teammates report UI bugs only in Messenger chat instead of GitLab Issues.\n2) When Dev A opens a Merge Request fixing Bug #47 (TC-07, S2-Major / P1-High), Dev A writes 'Closes #47' so GitLab auto-closes the bug immediately upon merge — before QA re-tests on main.\nWhich workflow fix is RIGHT per Lesson 5.2 and Lab 5.4?|||Ba ngày trước buổi chấm On-going Assessment 2, ClinicBook (Nhóm G03) rà quy trình QA và thấy hai lỗ hổng:\n1) Ma trận truy vết (RTM) cho thấy luật BR-07 (vòng đời trạng thái) có 0 Test Case, và các thành viên chỉ báo lỗi giao diện trong nhóm chat Messenger thay vì mở GitLab Issue.\n2) Khi Dev A mở Merge Request sửa Bug #47 (TC-07, S2-Major / P1-High), Dev A ghi 'Closes #47' để GitLab tự đóng luôn Bug ngay khi merge — trước khi QA kiểm lại trên main.\nCách chấn chỉnh quy trình nào ĐÚNG theo Bài 5.2 và Lab 5.4?",
            "options": [
              "Remove BR-07 from the SRS so the RTM turns 100% green before submission, keep bug reports inside Messenger so the GitLab Issue Board looks clean, and keep 'Closes #47' in the MR so Dev A does not wait for QA re-testing.|||Xóa bớt BR-07 khỏi SRS để bảng RTM xanh 100% trước hạn nộp, giữ báo lỗi trong Messenger cho bảng GitLab Issue trông sạch sẽ, và giữ 'Closes #47' trong MR để Dev A khỏi phải chờ QA kiểm lại.",
              "Add missing Test Cases for BR-07 to close the RTM gap, log defects as GitLab Issues (repro steps, expected vs actual, Severity/Priority, linked TC), and link fix MRs with 'Related to #47' + 'status::ready-for-retest' for QA verification on main before closing.|||Bổ sung Test Case phủ BR-07 vá lỗ hổng RTM, mở GitLab Issue đủ bước tái hiện, mong đợi/thực tế, Severity/Priority và mã TC, và gắn 'Related to #47' + nhãn 'status::ready-for-retest' trong MR để QA kiểm lại trên main rồi mới đóng.",
              "Skip Test Cases and RTM completely because node:test covers backend code, let each teammate hold branches for 2 weeks before one Big Bang merge, and mark every bug Severity S1-Blocker and Priority P1-High.|||Bỏ hẳn Test Case và RTM vì node:test đã phủ mã backend, để từng thành viên ôm nhánh riêng suốt 2 tuần rồi gộp Big Bang một lần, và gắn mọi lỗi đều là Severity S1-Blocker lẫn Priority P1-High.",
              "Let Dev A push fixes directly to protected main without a Merge Request to avoid auto-closing issues, mark TC-07 as PASS once Express returns 409 (ignoring React UI errors), and save Messenger screenshots on OneDrive.|||Cho Dev A push bản sửa thẳng lên nhánh main không qua Merge Request để tránh tự đóng Issue, đánh dấu TC-07 là PASS ngay khi Express trả 409 (bỏ qua lỗi giao diện React), và lưu ảnh chụp Messenger lên OneDrive."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Lesson 5.2 and Lab 5.4 tie QA discipline directly to FLM On-going grading (which grades the Tasks/Issues Log alongside SRS, SDS, and Codes): (1) An RTM (UC <-> BR <-> TC) exposes untested business rules like BR-07 before review, and logging defects as structured GitLab Issues (repro steps, expected vs actual, Severity/Priority, linked TC) creates verifiable QA evidence instead of buried Messenger chats. (2) Never let a developer auto-close a bug via 'Closes #47' on MR merge; link it with 'Related to #47', move it to 'status::ready-for-retest', and let QA/the reporter verify the fix on integrated main (merged daily with node --test) before closing. Option A is a frequent student trap: an empty GitLab Issue Board hurts On-going scores because lecturers read it as zero real testing process, and 'Closes #47' skips independent verification.|||Bài 5.2 và Lab 5.4 gắn chặt kỷ luật QA với đầu mục chấm On-going của FLM (chấm trực tiếp Nhật ký Task/Issue cùng SRS, SDS và mã nguồn): (1) Ma trận truy vết RTM (UC <-> BR <-> TC) chỉ ngay luật bị bỏ sót như BR-07 trước giờ chấm, còn mở GitLab Issue đầy đủ (bước tái hiện, mong đợi vs thực tế, Severity/Priority, mã TC) tạo bằng chứng QA kiểm chứng được thay cho tin nhắn Messenger trôi mất. (2) Không để lập trình viên tự đóng Bug bằng 'Closes #47' ngay lúc merge MR; phải liên kết bằng 'Related to #47', chuyển sang nhãn 'status::ready-for-retest' để QA/người báo lỗi kiểm lại trên main (tích hợp hằng ngày kèm node --test) rồi mới đóng. Phương án A là bẫy sinh viên rất hay dính: bảng GitLab Issue trống trơn khiến giảng viên đánh giá nhóm không có quy trình kiểm thử thật, còn ghi 'Closes #47' làm mất khâu kiểm chứng độc lập."
          },
          {
            "question": "In Iteration 2, ClinicBook (Group G03, 5 students) adds an Expo React Native mobile app alongside its 11-screen React Web portal. Two risky proposals come up:\n1) Port ALL 11 screens — including Admin doctor CRUD, Receptionist check-in tables, and reports — to React Native so mobile matches web 100%.\n2) Put shared logic in packages/shared/, but import 'expo-secure-store', call window.location.href, and rely on Intl.NumberFormat('vi-VN') directly inside packages/shared/.\nWhich architectural decision matches Lesson 5.3 and Lab 5.4?|||Sang Iteration 2, ClinicBook (Nhóm G03, 5 sinh viên) thêm app di động Expo React Native dùng chung API với cổng Web React 11 màn hình. Có hai đề xuất đầy rủi ro:\n1) Làm lại ĐỦ CẢ 11 màn — gồm cả trang Admin quản lý bác sĩ, bảng Lễ tân và báo cáo — lên React Native để mobile giống web 100%.\n2) Đặt logic dùng chung trong packages/shared/, nhưng import thẳng 'expo-secure-store', gọi window.location.href và dùng Intl.NumberFormat('vi-VN') ngay bên trong packages/shared/.\nQuyết định kiến trúc nào đúng chuẩn Bài 5.3 và Lab 5.4?",
            "options": [
              "Scope Mobile to 1–2 genuine mobile flows (e.g., Patient's 3–5 core screens — keeping Admin/Receptionist on Web, aligned with the lecturer), and keep packages/shared/ 100% pure JS (pure-JS formatVnd avoiding Android ICU quirks, BR validators, createApiClient with injected adapters).|||Khoanh Mobile ở 1–2 luồng thật sự di động (vd 3–5 màn lõi Bệnh nhân — giữ Admin/Lễ tân trên Web, chốt với giảng viên), và giữ packages/shared/ 100% JS thuần (formatVnd thuần JS tránh lệch ICU Android, validate BR, createApiClient tiêm adapter từ ngoài).",
              "Port all 11 screens onto React Native to double screen count for rated LOC at On-going 3, and copy-paste separate validators.js and apiClient.js files into client/ and mobile/ to avoid workspace packages or dependency injection.|||Làm đủ cả 11 màn lên React Native để nhân đôi số màn hình tăng LOC quy đổi ở On-going 3, và chép-dán riêng validators.js cùng apiClient.js vào client/ lẫn mobile/ cho khỏi cần gói workspace hay tiêm phụ thuộc.",
              "Keep only 3 mobile screens for patients, but import both window.localStorage and expo-secure-store inside try/catch blocks in packages/shared/, and build a second Express backend solely for React Native.|||Chỉ làm 3 màn di động cho bệnh nhân, nhưng import cả window.localStorage lẫn expo-secure-store trong khối try/catch của packages/shared/, và dựng riêng một backend Express thứ hai chỉ cho React Native.",
              "Build Admin CRUD and Receptionist dashboards on React Native first because multi-column tables fit small phones well, leave Patients on Web only, and skip Node unit tests for packages/shared/.|||Xây màn quản trị Admin và bảng Lễ tân lên React Native trước vì bảng nhiều cột gọn trên màn điện thoại nhỏ, để Bệnh nhân dùng Web, và bỏ qua unit test Node cho packages/shared/."
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Lesson 5.3 and Lab 5.4 teach disciplined multi-client architecture: (1) Never blindly duplicate an entire 11-screen web portal onto mobile in a 1-semester project — choose 1–2 roles with genuine on-the-go usage (like ClinicBook's Patient flow, 3–5 focused screens), keep heavy back-office tables (Admin, Receptionist) on React Web, and align scope with your lecturer (LOC is rated on complexity & quality, not half-finished duplicate screens). (2) Keep packages/shared/ 100% platform-agnostic pure JavaScript: zero window, localStorage, or expo-secure-store imports! Inject platform adapters (tokenStore, onUnauthorized, baseUrl) from client/ and mobile/, and use pure-JS helpers like formatVnd to avoid Android ICU locale drift — letting one node:test run validate shared logic for Web and Mobile. Option B is the most tempting mistake: copy-pasting validators into mobile/ causes silent rule drift whenever BR-02 or an error code changes, and porting all 11 screens risks missing On-going 3.|||Bài 5.3 và Lab 5.4 dạy kỷ luật kiến trúc đa client rất thực tế: (1) Đừng ôm đồm nhân bản cả 11 màn web lên di động trong một học kỳ — hãy chọn 1–2 vai trò thật sự cần dùng khi di chuyển (như luồng Bệnh nhân gồm 3–5 màn tinh gọn), giữ bảng quản trị nặng (Admin, Lễ tân) trên Web React và thống nhất phạm vi với giảng viên (LOC chấm theo độ phức tạp & chất lượng, không phải số màn làm dở dang). (2) Giữ packages/shared/ 100% JavaScript thuần độc lập nền tảng: tuyệt đối không dính window, localStorage hay expo-secure-store! Tiêm adapter nền tảng (tokenStore, onUnauthorized, baseUrl) từ client/ và mobile/, và dùng hàm thuần JS như formatVnd để tránh lệch bộ định dạng ICU trên một số máy Android — nhờ đó một lần chạy node:test kiểm chứng chung cho cả Web lẫn Mobile. Phương án B là sai lầm dễ sa vào nhất: chép-dán file validate sang mobile/ gây lệch luật ngầm mỗi khi sửa BR-02 hay mã lỗi, còn ôm đủ 11 màn rất dễ vỡ tiến độ trước On-going 3."
          },
          {
            "question": "Your Express API runs on port 19965 with server.mjs accidentally binding app.listen(19965, '127.0.0.1'). Testing React Native over campus Wi-Fi (which enables AP isolation) causes two failures:\n1) Android Emulator calling http://localhost:19965/api/v1 throws 'Network request failed', and a physical phone calling the laptop's LAN IP times out.\n2) A teammate plugs in a physical iPhone via USB and runs 'adb reverse tcp:19965 tcp:19965' expecting localhost to work on iOS.\nWhich diagnosis and fix is COMPLETELY CORRECT per Lesson 5.3?|||Backend Express chạy ở cổng 19965 nhưng server.mjs vô tình viết cứng app.listen(19965, '127.0.0.1'). Khi test React Native trên Wi-Fi trường (có bật cách ly thiết bị — AP isolation), nhóm dính hai lỗi:\n1) Android Emulator gọi http://localhost:19965/api/v1 báo 'Network request failed', còn điện thoại thật gọi IP mạng LAN của laptop thì bị timeout.\n2) Một thành viên cắm cáp USB cho chiếc iPhone thật rồi gõ 'adb reverse tcp:19965 tcp:19965' với hy vọng localhost sẽ chạy trên iOS.\nChẩn đoán và cách xử lý nào ĐÚNG HOÀN TOÀN theo Bài 5.3?",
            "options": [
              "Move Express to port 80 because Android blocks localhost, keep '127.0.0.1' so Windows Firewall stays quiet, and run 'adb reverse' with admin privileges so it forwards ports to both Android and physical iPhones.|||Đổi Express sang cổng 80 vì Android chặn localhost, giữ nguyên '127.0.0.1' để tường lửa Windows khỏi cảnh báo, và chạy 'adb reverse' bằng quyền quản trị để chuyển tiếp cổng cho cả Android lẫn iPhone thật.",
              "Call http://127.0.0.1:19965/api/v1 inside Android Emulator instead of localhost, hardcode your laptop's home Wi-Fi IP inside packages/shared/, and turn off HTTPS on production servers so iOS ATS connects faster.|||Gọi http://127.0.0.1:19965/api/v1 trong Android Emulator thay cho localhost, gán cứng IP Wi-Fi nhà của laptop vào packages/shared/, và tắt HTTPS trên server production để iOS ATS kết nối nhanh hơn.",
              "Use http://10.0.2.2:19965/api/v1 (or adb reverse) on Android Emulator since localhost points to the emulator; drop '127.0.0.1' (app.listen(19965) / 0.0.0.0 + Private firewall open); and since adb reverse is Android-only, use a hotspot or HTTPS tunnel via EXPO_PUBLIC_API_BASE_URL for physical iPhone under AP isolation.|||Dùng http://10.0.2.2:19965/api/v1 (hoặc adb reverse) trên Android Emulator vì localhost trỏ vào chính máy ảo; bỏ ràng cứng '127.0.0.1' (app.listen(19965) / 0.0.0.0 + mở tường lửa mạng riêng); và vì adb reverse chỉ cho Android, iPhone thật dưới AP isolation dùng hotspot hoặc đường hầm HTTPS qua EXPO_PUBLIC_API_BASE_URL.",
              "Add 'http://10.0.2.2:19965' and the phone's LAN IP to Express cors({ origin: [...] }) because CORS is blocking React Native's fetch call, keep app.listen(19965, '127.0.0.1'), and restart Expo Go until campus AP isolation resets.|||Thêm 'http://10.0.2.2:19965' cùng LAN IP điện thoại vào cors({ origin: [...] }) của Express vì CORS đang chặn lệnh fetch của React Native, giữ nguyên app.listen(19965, '127.0.0.1'), và khởi động lại Expo Go tới khi Wi-Fi trường tự tắt AP isolation."
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Lesson 5.3 breaks down these classic mobile networking traps: (1) Inside Android Emulator, localhost / 127.0.0.1 points to the emulator itself — reach the host laptop via http://10.0.2.2:19965/api/v1 (or adb reverse on Android). Meanwhile, hardcoding '127.0.0.1' in Express rejects every LAN packet from physical phones; omit the host (app.listen(19965) / '0.0.0.0') and allow the port on Private-network firewall. (2) adb (Android Debug Bridge) works ONLY on Android, never on iPhone; when campus Wi-Fi enforces AP isolation (blocking phone-to-laptop traffic), connect the iPhone and laptop over a personal hotspot or an HTTPS tunnel, passing the URL through EXPO_PUBLIC_API_BASE_URL. Option D is a classic misdiagnosis: native React Native fetch ignores browser CORS, so editing CORS headers never fixes a loopback or 127.0.0.1 bind issue.|||Bài 5.3 giải phẫu rõ các bẫy mạng di động kinh điển này: (1) Trong Android Emulator, localhost / 127.0.0.1 trỏ ngược vào chính máy ảo — muốn gọi ra laptop phải dùng http://10.0.2.2:19965/api/v1 (hoặc adb reverse cho Android). Đồng thời, viết cứng '127.0.0.1' trong Express khiến mọi gói tin từ điện thoại thật qua LAN bị từ chối; cần bỏ '127.0.0.1' (app.listen(19965) / '0.0.0.0') và mở cổng trên tường lửa mạng riêng. (2) adb (Android Debug Bridge) CHỈ chạy trên Android, hoàn toàn không dùng được cho iPhone; khi Wi-Fi trường bật AP isolation (chặn hai thiết bị trong cùng mạng gọi nhau), hãy nối iPhone và laptop qua điểm phát sóng cá nhân (hotspot) hoặc đường hầm HTTPS, nạp URL qua EXPO_PUBLIC_API_BASE_URL. Phương án D là chẩn đoán sai kinh điển: fetch gốc của React Native không áp cơ chế CORS của trình duyệt, nên sửa CORS không bao giờ chữa được lỗi loopback hay lỗi bind 127.0.0.1."
          },
          {
            "question": "During a security audit of ClinicBook's shared Web + React Native authentication, you uncover two misconceptions:\n1) The mobile adapter saves accessToken and refreshToken in unencrypted AsyncStorage because 'it works just like localStorage.'\n2) A teammate claims: 'Sending X-Client-Platform: mobile authenticates the mobile app, and our Express CORS allowlist blocks unauthorized mobile calls to /api/v1/appointments.'\nWhich security correction is RIGHT per Lesson 5.3 and Lab 5.4?|||Khi kiểm toán bảo mật luồng xác thực dùng chung Web + React Native của ClinicBook, bạn phát hiện hai ngộ nhận:\n1) Adapter mobile lưu accessToken và refreshToken vào AsyncStorage không mã hóa vì 'nó giống localStorage'.\n2) Một thành viên khẳng định: 'Gửi header X-Client-Platform: mobile sẽ xác thực luôn app di động, còn whitelist CORS của Express sẽ chặn các lệnh gọi mobile trái phép vào /api/v1/appointments.'\nCách chấn chỉnh bảo mật nào ĐÚNG theo Bài 5.3 và Lab 5.4?",
            "options": [
              "Switch both Web and Mobile to AsyncStorage / localStorage with Base64 encoding, add a hardcoded secret header via EXPO_PUBLIC_MOBILE_KEY to authenticate the app, and rely on CORS to block unauthorized API clients.|||Đổi cả Web lẫn Mobile sang AsyncStorage / localStorage kèm mã hóa Base64, thêm header bí mật gán cứng qua EXPO_PUBLIC_MOBILE_KEY để xác thực app, và dựa vào CORS để chặn client API trái phép.",
              "Save mobile tokens in OS-encrypted expo-secure-store (Keychain/Keystore), keep Web on HttpOnly cookies (X-Client-Platform: web), and treat X-Client-Platform only as a delivery switch — real API security relies on HTTPS, JWT requireAuth/requireRole, and Refresh Rotation, never CORS.|||Lưu token di động trong expo-secure-store mã hóa cấp OS (Keychain/Keystore), giữ Web dùng cookie HttpOnly (X-Client-Platform: web), và coi X-Client-Platform chỉ là công tắc chọn cách giao token — bảo mật API thật dựa vào HTTPS, requireAuth/requireRole và Refresh Rotation, không dựa CORS.",
              "Keep tokens in plain AsyncStorage because Android/iOS sandboxes block file extraction even on rooted devices or backups, disable Refresh Token Rotation on mobile, and pass JWTs in URL query strings (?token=...).|||Giữ token trong AsyncStorage thường vì sandbox Android/iOS chặn hoàn toàn trích xuất tệp kể cả trên máy root hoặc bản sao lưu, tắt Xoay vòng Refresh Token trên mobile, và truyền JWT qua query string trên URL (?token=...).",
              "Force React Native to rely solely on browser HttpOnly cookies without SecureStore, skip requireAuth middleware whenever X-Client-Platform: mobile is present, and bundle the MongoDB URI inside EXPO_PUBLIC_MONGO_URI.|||Ép React Native chỉ dùng cookie HttpOnly kiểu trình duyệt mà bỏ SecureStore, bỏ qua middleware requireAuth khi có header X-Client-Platform: mobile, và nhúng chuỗi kết nối MongoDB vào EXPO_PUBLIC_MONGO_URI."
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "Lesson 5.3 and Lab 5.4 make dual-client auth security unmistakable: (1) Plain AsyncStorage is unencrypted key-value storage readable on rooted devices or backups; mobile tokens belong in expo-secure-store (iOS Keychain / Android Keystore), while Web stays on HttpOnly cookies (X-Client-Platform: web) to defend against XSS. (2) Any caller using curl can forge X-Client-Platform: mobile AND bypass CORS completely (CORS is strictly a browser policy). Real protection comes from HTTPS, server-side requireAuth/requireRole + ownership checks, and Refresh Token Rotation + Reuse Detection. Option A is a double trap: Base64 is encoding (not encryption), and anything prefixed EXPO_PUBLIC_* is baked straight into the .apk/.ipa bundle where anyone can read it.|||Bài 5.3 và Lab 5.4 chốt rất rõ bảo mật xác thực đa client: (1) AsyncStorage thuần là kho key-value không mã hóa, có thể bị đọc trên máy đã root hoặc bản sao lưu; token di động phải lưu trong expo-secure-store (Keychain iOS / Keystore Android), còn Web giữ cookie HttpOnly (X-Client-Platform: web) để chống XSS. (2) Bất kỳ ai dùng curl đều giả mạo được X-Client-Platform: mobile VÀ phớt lờ hoàn toàn CORS (CORS chỉ do trình duyệt thực thi). Lớp bảo vệ thật nằm ở HTTPS, middleware requireAuth/requireRole + kiểm sở hữu ở server và Xoay vòng + Phát hiện tái dùng Refresh Token. Phương án A là bẫy kép: Base64 chỉ là mã hóa hiển thị (không phải mã hóa bảo mật), còn mọi biến EXPO_PUBLIC_* đều bị đóng gói thẳng vào .apk/.ipa nên ai giải nén cũng đọc được."
          },
          {
            "question": "A CourtBook player taps 'Book Court A' on React Native right before entering an elevator; 4G drops 200ms AFTER Express commits the booking, so the app never sees 201 Created. Code review finds two flaws:\n1) fetch() has no AbortController timeout; to patch duplicate retries, a teammate creates ONE static Idempotency-Key when BookingScreen mounts and reuses it even after the user edits courtId or slotStartIso.\n2) On Express, idempotencyStore saves keys only AFTER the database write completes (no 'in-progress' lock) and never compares a hash of the request payload.\nWhich end-to-end design fixes BOTH per Lesson 5.3 and Lab 5.4?|||Một người chơi CourtBook bấm 'Đặt sân A' trên React Native ngay trước khi vào thang máy; sóng 4G rớt sau 200ms KỂ TỪ KHI Express lưu xong đơn nên app không nhận được mã 201 Created. Soát mã thấy hai lỗi:\n1) fetch() thiếu timeout bằng AbortController; để vá lỗi retry trùng đơn, một thành viên tạo MỘT Idempotency-Key tĩnh duy nhất lúc BookingScreen vừa mount rồi dùng lại mãi kể cả khi người dùng đổi sang courtId hay slotStartIso khác.\n2) Trên Express, idempotencyStore chỉ lưu key SAU KHI ghi CSDL xong (không đặt chỗ 'in-progress') và không đối chiếu mã băm của payload gửi lên.\nThiết kế đầu-cuối nào giải quyết ĐÚNG cả hai lỗi theo Bài 5.3 và Lab 5.4?",
            "options": [
              "Retry every HTTP method (including POST and DELETE) up to 10 times with exponential backoff and NO Idempotency-Key, remove AbortController so slow connections wait up to 5 minutes, and return HTTP 200 OK even if duplicate records appear.|||Tự động thử lại mọi phương thức HTTP (gồm cả POST và DELETE) tối đa 10 lần theo exponential backoff mà KHÔNG cần Idempotency-Key, bỏ AbortController để kết nối chậm chờ tới 5 phút, và trả HTTP 200 OK ngay cả khi phát sinh bản ghi trùng.",
              "Keep a single static Idempotency-Key per user login session for the whole day so every POST shares one key, skip payload hashing on Express so edited bookings overwrite the cached response, and disable retries on GET requests too.|||Giữ một Idempotency-Key tĩnh duy nhất cho mỗi phiên đăng nhập suốt cả ngày để mọi lệnh POST dùng chung một key, bỏ bước băm payload trên Express để đơn mới tự ghi đè phản hồi cũ, và tắt luôn retry với lệnh GET.",
              "Disable all retries in shared/api-client.mjs by immediately showing 'Booking failed — please book again' on any timeout, treat every incoming POST as brand new without idempotencyStore, and ask the player to check email later.|||Cấm mọi retry trong shared/api-client.mjs bằng cách hiện ngay 'Đặt sân thất bại — vui lòng đặt lại' mỗi khi quá giờ, coi mọi POST là mới hoàn toàn không cần idempotencyStore, và dặn người chơi tự kiểm email sau.",
              "Set an AbortController timeout, auto-retry only GET or POST with a fresh Idempotency-Key per intent (regenerated on form edits), and on Express reserve 'in-progress' first (returning 409 IDEMPOTENCY_IN_PROGRESS, optionally with Retry-After) plus SHA-256 payload hash (same payload replays 201; changed payload returns 409 IDEMPOTENCY_CONFLICT).|||Đặt timeout AbortController, chỉ tự retry GET hoặc POST mang Idempotency-Key mới cho từng ý định đặt (tái tạo khi sửa form), và ở Express đặt chỗ 'in-progress' trước (trả 409 IDEMPOTENCY_IN_PROGRESS, có thể kèm Retry-After) kèm mã băm SHA-256 payload (cùng payload phát lại 201; đổi payload trả 409 IDEMPOTENCY_CONFLICT)."
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "Lesson 5.3 and Lab 5.4 prove this full mobile-resilience pattern with Node tests: (1) Always guard fetch with an AbortController timeout and auto-retry ONLY safe GET calls or POST calls protected by an Idempotency-Key. Generate one key per distinct booking intent and regenerate it whenever the user edits form fields (courtId, slotStartIso) or starts a new booking — never freeze a single key at screen mount. (2) On Express, atomically reserve the key as in-progress before writing — returning 409 IDEMPOTENCY_IN_PROGRESS (optionally with a Retry-After header) if a concurrent retry arrives while the first request is still running — and store a SHA-256 hash of the canonical payload: same key + same payload replays the original 201 Created response cleanly, whereas same key + different payload returns 409 IDEMPOTENCY_CONFLICT instead of silently returning the wrong booking. Option C is a tempting oversimplification: telling a user 'Booking failed' after the server already committed the booking causes manual re-attempts on another slot and duplicate bookings.|||Bài 5.3 và Lab 5.4 chứng minh trực tiếp trọn mô hình chịu lỗi mạng di động này bằng Node test: (1) Luôn đặt timeout bằng AbortController và chỉ tự retry với lệnh GET an toàn hoặc POST có gắn Idempotency-Key. Sinh đúng một key cho mỗi ý định đặt và tái tạo ngay mỗi khi người dùng đổi dữ liệu form (courtId, slotStartIso) hoặc bắt đầu lượt đặt mới — tuyệt đối không đóng băng một key duy nhất lúc mở màn hình. (2) Trên Express, đặt chỗ nguyên tử key ở trạng thái in-progress trước khi ghi — trả 409 IDEMPOTENCY_IN_PROGRESS (có thể kèm header Retry-After) nếu retry tới đúng lúc lệnh đầu vẫn đang chạy — và lưu mã băm SHA-256 của payload chuẩn hóa: cùng key + cùng payload thì phát lại gọn kết quả 201 Created ban đầu, còn cùng key + khác payload thì trả 409 IDEMPOTENCY_CONFLICT thay vì trả nhầm đơn cũ. Phương án C là kiểu đơn giản hóa đầy rủi ro: báo 'Đặt sân thất bại' khi server thực chất đã lưu xong khiến người chơi hoang mang đặt lại khung giờ khác, gây trùng đơn."
          }
        ]
      },
    },
  ],
};
