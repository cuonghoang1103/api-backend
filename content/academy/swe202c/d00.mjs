/**
 * SWE202c — chương 0 (bài MỚI đi sâu). SINH bởi ghep.mjs (scratchpad agy-a-SWE202c) 2026-11-29T18:43.
 * Soạn: Gemini (Antigravity) theo BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200) · soát kiến thức Claude Sonnet 5.5 (agy).
 * Sửa ở out/ của làn rồi ghép lại — đừng sửa tay. GIỮ slug (seed neo bằng slug).
 */
export default {
  vao: 1,
  lessons: [
    {
      title: "0.2 — Start here — what software engineering is, how SWE202c works, and your plan|||0.2 — Bắt đầu tại đây — kỹ thuật phần mềm là gì, SWE202c học thế nào, và lộ trình của bạn",
      slug: "swe202c-d0-2-bat-dau-tai-day",
      type: "DOCUMENT",
      isFreePreview: true,
      description: "Mở đầu môn SWE202c từ số 0: bản chất và lịch sử kỹ thuật phần mềm, phân biệt nghề, lộ trình 4 MOOC Coursera, công thức tính điểm FLM và dự án xuyên suốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">SWE202c · Chapter 0 · Lesson 0.2 · Start here</span>
<h2>Before your first UML diagram or Coursera quiz, know what software engineering really is — and how to master SWE202c</h2>
<p class="lead">Welcome to <strong>SWE202c — Introduction to Software Engineering</strong>. If you have just finished OOP in Java (PRO192), opened Coursera, and felt overwhelmed by four English MOOCs full of diagrams, processes, and unfamiliar terms, take a breath: this lesson is your map. In about twenty-five minutes you will see what software engineering actually is, how it differs from plain coding, where it came from, how the FPTU exam and grading formula work, and which capstone topic you will carry through the whole course.</p>
<p>If you want a quick one-page summary of the course learning outcomes or a bookmark list of external tools, you can revisit <a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-0-1-overview">Lesson 0.1 — Course overview</a> and <a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-0-0-tai-lieu">Lesson 0.0 — Resource hub</a> at any time. This lesson goes much deeper: we connect the theory to real code you can run today, real industry failures, your upcoming SWP391 team project, and your OJT internship.</p>

<h3>What software engineering is — an everyday picture first, then history</h3>
<p>Forget the dry textbook definition for a minute. Imagine you want to build a small wooden shed in your backyard over a weekend. One person, a hammer, a stack of planks, and a rough sketch in your head are enough. If a board leans a little, you nail another one beside it. Nobody writes a blueprint or calls an inspector.</p>
<p>Now imagine building a twenty-story apartment block for hundreds of families, with elevators, fire escapes, water pipes, and a team of fifty workers who rotate shifts over two years. If you start hammering without blueprints, load calculations, safety standards, or inspections, the building collapses — or costs three times the budget and is never finished.</p>
<p><img src="https://media.cuongthai.com/images/academy/SWE202c/swe202c-d0-2-bat-dau-tai-day-a1.webp" alt="Split illustration comparing building a wobbly wooden shed alone without a plan versus a team of engineers constructing a sturdy multi-story building from blueprints and quality checks"></p>
<p>Software faces the exact same leap. Writing a 150-line Java assignment by yourself the night before a deadline is the wooden shed. Building a web platform used by thousands of students, maintained by five teammates across semesters, or shipped to paying enterprise clients is the twenty-story building. <strong>Software engineering</strong> is the disciplined set of practices — requirements capture, modeling, design, defensive coding, testing, quality assurance, and project management — that turns fuzzy human needs into reliable software that a team can evolve for years.</p>
<p>Engineers at Google captured this idea in one memorable sentence in their public book <em>Software Engineering at Google</em> (2020): <strong>"Software engineering is programming integrated over time."</strong> Code written for one afternoon only needs to run once; engineered software must survive new features, changing teammates, upgraded libraries, and unexpected users.</p>

<p>The field did not appear overnight. Seven verified historical milestones explain why every single module in SWE202c exists:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">October 1968 — NATO Software Engineering Conference (Garmisch, Germany)</div><div class="lz-nsub">Hardware had grown powerful, so companies tried to build huge software systems — and projects ran wildly late, over budget, and full of bugs. The conference popularized the name <strong>software engineering</strong> and warned of a <strong>software crisis</strong>: coding by gut feeling no longer scaled.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">1970 — Winston Royce and "Managing the Development of Large Software Systems"</div><div class="lz-nsub">Royce drew a step-by-step sequence from requirements to testing that later became known as the <strong>waterfall model</strong>. Crucially, Royce himself warned in the very same paper that running it strictly once with no feedback loops is risky and invites failure.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">1986 / 1988 — Barry Boehm and the Spiral Model</div><div class="lz-nsub">Boehm introduced an iterative, risk-driven model: instead of betting everything on one big launch, teams loop through planning, risk analysis, prototyping, and evaluation in growing spirals.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">1994 — Gang of Four (GoF), "Design Patterns"</div><div class="lz-nsub">Erich Gamma, Richard Helm, Ralph Johnson, and John Vlissides cataloged 23 reusable object-oriented design patterns (Singleton, Factory Method, Strategy, Observer, Adapter, Decorator...), giving engineers a shared vocabulary for recurring design problems. You will study these in MOOC 4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">November 1997 — OMG adopts UML 1.1 (current standard: UML 2.5.1, December 2017)</div><div class="lz-nsub">Before UML, different experts drew incompatible diagrams. The Object Management Group (OMG) unified them into the <strong>Unified Modeling Language (UML)</strong> — the blueprint notation at the heart of MOOC 2 and MOOC 4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">February 2001 — Agile Manifesto (Snowbird, Utah) &amp; Scrum Guide (latest: November 2020)</div><div class="lz-nsub">Seventeen practitioners signed the Agile Manifesto, favoring working software, close collaboration, and responding to change over heavy upfront bureaucracy. Scrum became the most widely taught iterative team framework.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">June 2021 onward — Generative AI coding assistants</div><div class="lz-nsub">The technical preview of GitHub Copilot in June 2021 kicked off the era of Large Language Models (LLMs) assisting with requirements, code generation, testing, debugging, and documentation. The current SWE202c syllabus (Decision 1318/QD-DHFPT, 27/11/2025) includes Amazon's <em>Generative AI in Software Development</em> as MOOC 1.</div></div></div>
</div>

<h3>Do not mix up four close neighbors: Coding, Software Engineering, Computer Science, and Project Management</h3>
<p>Beginners often assume "software engineering is just a fancy name for coding" or "it is just project management paperwork." Neither is true. Put all four side by side:</p>
<table>
  <thead>
    <tr><th>Field</th><th>Core question</th><th>Typical output</th><th>Building analogy</th><th>Where you meet it at FPTU</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Programming / Coding</strong></td><td>How do I tell the computer to compute X right now?</td><td>Working functions, classes, scripts</td><td>Laying bricks cleanly</td><td>PRF192, PRO192, PRJ301</td></tr>
    <tr><td><strong>Software Engineering (SWE)</strong></td><td>How does a team build, verify, and evolve a reliable system over time?</td><td>Requirements specs, UML models, tested code, architecture, QA (Quality Assurance) plans</td><td>Blueprints, structural standards, inspections, coordinated construction</td><td>SWE202c, SWR302, SWT301, SWD392, SWP391</td></tr>
    <tr><td><strong>Computer Science (CS)</strong></td><td>What is computable, and how fast or efficiently can an algorithm solve it?</td><td>Algorithms, complexity proofs, data structures, compilers, OS theory</td><td>Materials science and structural physics</td><td>CSD201, OSG202, CEA201</td></tr>
    <tr><td><strong>Project Management (PM)</strong></td><td>Are we delivering the agreed scope on time, within budget, with controlled risk?</td><td>Schedules, WBS (Work Breakdown Structure), risk registers, sprint (short 1–4 week Agile iteration) tracking</td><td>Site manager coordinating budget, crew, and deadlines</td><td>One pillar inside SWE202c (MOOC 4) and PMG201c</td></tr>
  </tbody>
</table>

<p><strong>What if a team knows coding, skips engineering?</strong> Picture a five-student SWP391 group building a lab-room booking app called <strong>LabFlow</strong>. Nobody writes down exact business rules. Student A codes the booking form allowing end time equal to start time; Student B writes the database query assuming end time is strictly greater; Student C skips overlap checks because "users will check the calendar first." Everything looks fine in separate demos until integration night before grading — when double-booked rooms and negative seat counts break the live demo.</p>

<p>Let us <strong>see the difference in real runnable code</strong> right now (Node.js runs out of the box on your Mac or Windows machine; if you have JDK 21+ installed, the exact same engineering rules apply in Java). Compare an ad-hoc booking function against an engineered one:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-lap-trinh-vs-ky-thuat.mjs — Ad-hoc coding vs engineered code (LabFlow)</span>

<span class="tok-comment">// Approach 1: Ad-hoc coding (no input contract, no conflict protection)</span>
const adHocBookings = [];
function bookRoomAdHoc(room, startHour, endHour, seats) {
  const item = { room, startHour, endHour, seats };
  adHocBookings.push(item);
  return 'OK';
}

console.log('--- Phien ban tu phat (ad-hoc) ---');
console.log('Dat 1 (hop le):', bookRoomAdHoc('AL-301', 9, 11, 20));
console.log('Dat 2 (trung gio!):', bookRoomAdHoc('AL-301', 10, 12, 15));
console.log('Dat 3 (gio nguoc, ghe am!):', bookRoomAdHoc('AL-301', 15, 13, -5));
console.log('Tong lich da luu (hong du lieu):', adHocBookings.length);

<span class="tok-comment">// Approach 2: Engineered code (explicit contract, defensive checks, state invariant)</span>
const engineeredBookings = [];
function bookRoomEngineered(room, startHour, endHour, seats, maxCapacity) {
  if (!room || typeof room !== 'string') {
    throw new Error('ERR_INVALID_ROOM: ten phong khong hop le');
  }
  if (!Number.isInteger(startHour) || !Number.isInteger(endHour) || startHour &lt; 7 || endHour &gt; 21 || startHour &gt;= endHour) {
    throw new Error('ERR_INVALID_TIME: khung gio phai trong 7..21 va startHour &lt; endHour');
  }
  if (!Number.isInteger(seats) || seats &lt;= 0 || seats &gt; maxCapacity) {
    throw new Error('ERR_INVALID_SEATS: so cho phai trong 1..' + maxCapacity);
  }
  const conflict = engineeredBookings.find(
    (b) =&gt; b.room === room &amp;&amp; startHour &lt; b.endHour &amp;&amp; endHour &gt; b.startHour
  );
  if (conflict) {
    throw new Error('ERR_CONFLICT: phong ' + room + ' da bi dat khung ' + conflict.startHour + 'h-' + conflict.endHour + 'h');
  }
  const booking = { id: 'BK-' + (engineeredBookings.length + 1), room, startHour, endHour, seats };
  engineeredBookings.push(booking);
  return booking;
}

console.log('--- Phien ban co ky thuat (engineered) ---');
const attempts = [
  ['AL-301', 9, 11, 20, 30],
  ['AL-301', 10, 12, 15, 30],
  ['AL-301', 15, 13, -5, 30],
  ['AL-301', 11, 13, 25, 30],
];

for (const args of attempts) {
  try {
    const res = bookRoomEngineered(args[0], args[1], args[2], args[3], args[4]);
    console.log('THANH CONG:', res.id, res.room, res.startHour + 'h-' + res.endHour + 'h');
  } catch (err) {
    console.log('BI CHAN:', err.message);
  }
}
console.log('Tong lich hop le da luu:', engineeredBookings.length);</code></pre>
<div class="out">--- Phien ban tu phat (ad-hoc) ---
Dat 1 (hop le): OK
Dat 2 (trung gio!): OK
Dat 3 (gio nguoc, ghe am!): OK
Tong lich da luu (hong du lieu): 3
--- Phien ban co ky thuat (engineered) ---
THANH CONG: BK-1 AL-301 9h-11h
BI CHAN: ERR_CONFLICT: phong AL-301 da bi dat khung 9h-11h
BI CHAN: ERR_INVALID_TIME: khung gio phai trong 7..21 va startHour &lt; endHour
THANH CONG: BK-2 AL-301 11h-13h
Tong lich hop le da luu: 2</div>

<p>Look at that output. Both functions "ran without syntax errors." The ad-hoc version happily saved a double booking and a booking for -5 seats from 15:00 to 13:00. The engineered version enforced an explicit specification (MOOC 2) using defensive programming (MOOC 3), while allowing back-to-back bookings 9h–11h and 11h–13h.</p>

<p><strong>Why does the overlap check <code>startHour &lt; b.endHour &amp;&amp; endHour &gt; b.startHour</code> use strict <code>&lt;</code> instead of <code>&lt;=</code>?</strong> Think of each booking as a <strong>half-open interval</strong> <code>[startHour, endHour)</code>: a 9h–11h reservation occupies the room from 9:00 up to <em>just before</em> 11:00, so the room is free right at 11:00. Two intervals overlap if and only if the new booking starts before the existing one ends <em>and</em> ends after the existing one starts:</p>
<table>
  <thead>
    <tr><th>Booking slot <code>[start, end)</code></th><th>9h–10h</th><th>10h–11h</th><th>11h–12h</th><th>12h–13h</th><th>Check against <code>[9, 11)</code></th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Existing <code>[9, 11)</code></strong></td><td>■ Booked</td><td>■ Booked</td><td>· Free</td><td>· Free</td><td>Saved as <code>BK-1</code></td></tr>
    <tr><td><strong>Try <code>[10, 12)</code></strong></td><td>·</td><td><strong>✖ Overlap</strong></td><td>■</td><td>·</td><td><code>10 &lt; 11 &amp;&amp; 12 &gt; 9</code> → <strong>true</strong> (blocked)</td></tr>
    <tr><td><strong>Try <code>[11, 13)</code></strong></td><td>·</td><td>·</td><td>■ Free</td><td>■ Free</td><td><code>11 &lt; 11 &amp;&amp; 13 &gt; 9</code> → <strong>false</strong> (allowed)</td></tr>
  </tbody>
</table>
<p>Notice what breaks if a teammate accidentally swaps <code>&lt;</code> for <code>&lt;=</code> (writing <code>startHour &lt;= b.endHour &amp;&amp; endHour &gt;= b.startHour</code>): for back-to-back bookings <code>[9, 11)</code> and <code>[11, 13)</code>, <code>11 &lt;= 11</code> becomes <strong>true</strong> and <code>13 &gt;= 9</code> is <strong>true</strong>, falsely rejecting a valid 11h–13h booking just because the two slots touch at the endpoint 11h.</p>

<p>And engineering does not stop at checking manually once. Tomorrow a teammate might change <code>&lt;</code> to <code>&lt;=</code> and break back-to-back bookings. So engineers lock those rules down with <strong>automated unit tests</strong>. Node.js includes <code>node:test</code> out of the box — zero packages to install:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-test-labflow.mjs — Automated unit tests using built-in node:test</span>
import test from 'node:test';
import assert from 'node:assert/strict';

function createLabBookingService(maxCapacity) {
  const bookings = [];
  return {
    book(room, startHour, endHour, seats) {
      if (startHour &lt; 7 || endHour &gt; 21 || startHour &gt;= endHour) {
        throw new Error('ERR_INVALID_TIME');
      }
      if (seats &lt;= 0 || seats &gt; maxCapacity) {
        throw new Error('ERR_INVALID_SEATS');
      }
      const conflict = bookings.find(
        (b) =&gt; b.room === room &amp;&amp; startHour &lt; b.endHour &amp;&amp; endHour &gt; b.startHour
      );
      if (conflict) {
        throw new Error('ERR_CONFLICT');
      }
      const booking = { id: 'BK-' + (bookings.length + 1), room, startHour, endHour, seats };
      bookings.push(booking);
      return booking;
    },
    count() {
      return bookings.length;
    },
  };
}

test('cho phep dat phong hop le va dat lien ke (9-11 va 11-13)', () =&gt; {
  const svc = createLabBookingService(30);
  const b1 = svc.book('AL-301', 9, 11, 20);
  const b2 = svc.book('AL-301', 11, 13, 30);
  assert.equal(b1.id, 'BK-1');
  assert.equal(b2.id, 'BK-2');
  assert.equal(svc.count(), 2);
});

test('chan dat trung khung gio cung phong', () =&gt; {
  const svc = createLabBookingService(30);
  svc.book('AL-301', 9, 11, 20);
  assert.throws(() =&gt; svc.book('AL-301', 10, 12, 10), /ERR_CONFLICT/);
  assert.equal(svc.count(), 1);
});

test('chan gia tri bien khong hop le (gio bang nhau, gio nguoc hoac vuot suc chua)', () =&gt; {
  const svc = createLabBookingService(30);
  assert.throws(() =&gt; svc.book('AL-301', 14, 14, 10), /ERR_INVALID_TIME/);
  assert.throws(() =&gt; svc.book('AL-301', 15, 13, 10), /ERR_INVALID_TIME/);
  assert.throws(() =&gt; svc.book('AL-301', 9, 11, 31), /ERR_INVALID_SEATS/);
});</code></pre>
<div class="out">✔ cho phep dat phong hop le va dat lien ke (9-11 va 11-13) (0.452875ms)
✔ chan dat trung khung gio cung phong (0.216791ms)
✔ chan gia tri bien khong hop le (gio bang nhau, gio nguoc hoac vuot suc chua) (0.093625ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.121917</div>

<p>And before writing even one line of code, engineers draw a quick model so the whole team agrees on <em>who</em> uses the system and <em>what</em> it does. Here is your very first <strong>PlantUML</strong> snippet (a text-based UML language — paste it into <code>plantuml.com</code> to see the diagram immediately; Module 2 teaches UML in full depth):</p>
<pre><code class="language-text">@startuml
left to right direction
actor Student
actor LabAdmin

rectangle "LabFlow System" {
  usecase "Book Lab Room" as UC1
  usecase "Cancel Booking" as UC2
  usecase "Approve Special Request" as UC3
}

Student --&gt; UC1
Student --&gt; UC2
LabAdmin --&gt; UC3
@enduml</code></pre>
<p><strong>How to read the four PlantUML keywords above:</strong></p>
<ul>
  <li><code>actor</code>: an external user or external system that interacts with the application.</li>
  <li><code>rectangle "LabFlow System"</code>: the system boundary — every feature inside this box belongs to LabFlow.</li>
  <li><code>usecase "..." as UC1</code>: a use case — one concrete task the system performs for an actor (with a short alias <code>UC1</code> for connecting arrows).</li>
  <li><code>--&gt;</code>: an association arrow meaning "this actor uses this feature."</li>
</ul>
<p>When you paste that code into <code>plantuml.com</code>, the rendered diagram has three visual parts from left to right:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Left side (outside the boundary)</div><div class="lz-nsub">Two stick-figure icons labeled <code>Student</code> and <code>LabAdmin</code> standing outside the box.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Center (inside the "LabFlow System" rectangle)</div><div class="lz-nsub">One large rectangle framing three stacked ovals: <code>Book Lab Room</code>, <code>Cancel Booking</code>, and <code>Approve Special Request</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Connecting lines (<code>--&gt;</code>)</div><div class="lz-nsub">Two arrows from <code>Student</code> to <code>Book Lab Room</code> and <code>Cancel Booking</code>; one arrow from <code>LabAdmin</code> to <code>Approve Special Request</code>.</div></div></div>
</div>

<h3>What foundation you need before starting SWE202c</h3>
<p>You do not need to be a senior developer to succeed here. You only need three modest foundations:</p>
<ul>
  <li><strong>PRO192 — Object-Oriented Programming with Java</strong> (the official FLM prerequisite — review at <a href="/academy/courses/object-oriented-programming">PRO192 on Academy</a>): you should recognize classes, attributes, methods, encapsulation, inheritance, and interfaces. MOOC 2 maps those exact concepts onto UML Class Diagrams, and MOOC 4 builds Design Patterns on top of them.</li>
  <li><strong>Basic Git habits</strong> (<code>clone</code>, <code>commit</code>, <code>branch</code>, <code>push</code>): MOOC 3 introduces configuration management and version control, and your capstone project lives cleanly in Git. If Git still feels shaky, start with <a href="/courses/git/learn?lessonSlug=git-0-5-bat-dau-tai-day">Git &amp; GitHub — Start here (1/2)</a>.</li>
  <li><strong>Comfortable reading basic English keywords:</strong> all four MOOCs on Coursera are in English, and the TE/PE exams use English terminology. Do not worry if your English is weak — every lesson in this course pairs English terms with clear Vietnamese explanations so you absorb both the concept and the exam vocabulary together.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "SWE202c is just a theory course; I will memorize slides two days before the exam."</strong> Memorization fails twice here. The 50-question TE is customized from the MOOC quizzes, so easily confused pairs like <code>&lt;&lt;include&gt;&gt;</code> vs <code>&lt;&lt;extend&gt;&gt;</code>, aggregation vs composition, and white-box vs black-box testing are worth practicing thoroughly because the quizzes in MOOC 2 and MOOC 3 cover them. On the 120-minute PE (customized from the specialization exercises), you should prepare to <em>produce</em> artifacts from scratch — such as UML diagrams, use case specifications, test case tables, design pattern choices, and reviewed code. Treat every lesson as a practical skill you draw and run, not prose to cram.</p></div>

<h3>What you can do after finishing SWE202c</h3>
<p>SWE202c is often the first course where you stop feeling like "someone who solves isolated coding exercises" and start thinking like an engineer on a real team:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Process-aware Developer (Node.js / Java / Full-stack)</span><span class="v">Read specs before coding, write defensive checks and unit tests, use Generative AI safely as a co-pilot while critically reviewing every line it produces.</span></div>
  <div class="kv"><span class="k">Junior Business Analyst (BA)</span><span class="v">Elicit requirements from stakeholders, separate functional from measurable non-functional requirements, build domain models, use case diagrams, and clear specifications.</span></div>
  <div class="kv"><span class="k">Junior QA / Software Tester</span><span class="v">Design systematic test suites with equivalence partitioning, boundary value analysis, decision tables, control-flow coverage, and acceptance criteria instead of random clicking.</span></div>
  <div class="kv"><span class="k">Junior Project Coordinator / SWP391 Team Lead</span><span class="v">Break a project into a Work Breakdown Structure (WBS), estimate work, track risks, and run structured Agile/Scrum sprints in SWP391 without last-night chaos.</span></div>
</div>

<h3>Where real organizations apply software engineering — and what happens when they skip it</h3>
<p>Software engineering is not an academic ritual invented for university exams. Major organizations publish and enforce these exact disciplines because failures cost money, trust, or human lives:</p>
<ul>
  <li><strong>NASA (U.S. space agency):</strong> publishes its official <em>NASA Software Engineering Requirements</em> (<strong>NPR 7150.2</strong>), mandating strict requirements traceability, independent design reviews, formal verification and validation, and safety classification for flight software.</li>
  <li><strong>Google:</strong> publicly documented its engineering practices in <em>Software Engineering at Google</em> (Winters, Manshreck, Wright, 2020, readable free on Abseil). Every production change passes mandatory code review, automated test suites, and shared style guides so thousands of engineers can safely edit one codebase over years.</li>
  <li><strong>IEEE Computer Society:</strong> maintains <strong>SWEBOK</strong> (<em>Guide to the Software Engineering Body of Knowledge</em>), the global reference cataloging the professional knowledge areas of software engineering — requirements, design, construction, testing, maintenance, configuration management, management, process, and quality.</li>
  <li><strong>Large software services &amp; product enterprises (such as FPT Software):</strong> commonly adopt process maturity frameworks like <strong>CMMI</strong> (five maturity levels from Initial to Optimizing) alongside structured workflows such as the <strong>V-model</strong> (where every development phase pairs with a corresponding testing phase) or <strong>Agile/Scrum</strong> to keep delivery quality consistent across multiple teams.</li>
</ul>

<p><strong>Two real historical disasters that show why discipline matters:</strong></p>
<ul>
  <li><strong>Ariane 5 Flight 501 (4 June 1996, European Space Agency):</strong> roughly 37 seconds after main engine ignition, the rocket veered off course and self-destructed. The official Inquiry Board report (chaired by Prof. Jacques-Louis Lions, 1996) traced the root cause to reusing guidance software from Ariane 4 without re-verifying its operating assumptions on Ariane 5's faster horizontal trajectory. Converting a 64-bit floating-point horizontal velocity value into a 16-bit signed integer overflowed with no exception handler protecting that conversion — crashing both the primary and identical backup guidance computers.</li>
  <li><strong>Therac-25 (1985–1987):</strong> a computer-controlled radiation therapy machine delivered severe radiation overdoses to patients. As documented by Nancy Leveson and Clark S. Turner (<em>IEEE Computer</em>, 1993), earlier models relied on hardware safety interlocks, while Therac-25 removed hardware interlocks and depended on software that suffered from race conditions and inadequate safety analysis and testing.</li>
</ul>

<div class="callout danger"><strong>Attacker angle in the Generative AI era:</strong> Lack of engineering discipline is now a direct security target. Attackers exploit <strong>package hallucination (slopsquatting)</strong>: when LLMs repeatedly invent plausible-sounding library names that do not exist, attackers register malicious packages under those exact fake names, waiting for careless developers to copy-paste and install them without verification. Another widespread real-world incident happens when developers paste company source code, API keys, or customer records straight into public AI chatbots, leaking confidential data. <strong>How to defend:</strong> treat every AI suggestion as an untrusted draft, verify every dependency on its official registry, run automated tests, and never paste secrets or client code into public AI tools (covered deeply in <a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d1-7-ai-rui-ro-chuyen-doi-so">Lesson 1.7</a> and <a href="/courses/ai-coding/learn?lessonSlug=ai-2-3-ao-giac">Coding with AI — Lesson 2.3</a>).</div>

<h3>Your learning map: how SWE202c connects to other FPTU courses and deep-dive /courses</h3>
<p>Think of SWE202c as the central hub of the Software Engineering curriculum. Every module you learn here opens a dedicated follow-up subject in later semesters and a hands-on deep-dive course on cuongthai.com:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Prerequisites</span><span class="lz-v"><strong>PRO192</strong> (OOP Java) + basic <strong>Git &amp; GitHub</strong> — classes, objects, interfaces, commits, and branches.</span></div>
  <div class="lz-layer"><span class="lz-k">Hub: SWE202c (Term 3)</span><span class="lz-v">4 Coursera MOOCs: GenAI across SDLC (Software Development Life Cycle) · UML &amp; Requirements · Process, Implementation &amp; Testing · Design Patterns, QA &amp; Project Management.</span></div>
  <div class="lz-layer"><span class="lz-k">Next Academy courses</span><span class="lz-v"><strong>SWR302</strong> (Requirements) · <strong>SWT301</strong> (Testing) · <strong>SWD392</strong> (Architecture &amp; Design) · <strong>SWP391</strong> (Term 5 Team Capstone).</span></div>
  <div class="lz-layer"><span class="lz-k">Deep-dive /courses</span><span class="lz-v"><strong>Coding with AI</strong> · <strong>Agile Teamwork</strong> · <strong>Testing</strong> · <strong>Software Architecture</strong> · <strong>Git &amp; GitHub</strong> — industry-grade labs and real production tools.</span></div>
</div>

<table>
  <thead>
    <tr><th>SWE202c area</th><th>Follow-up FPTU Academy course</th><th>Deep-dive /courses track on cuongthai.com</th></tr>
  </thead>
  <tbody>
    <tr><td>Foundation before starting</td><td><a href="/academy/courses/object-oriented-programming">PRO192 — OOP with Java</a></td><td><a href="/courses/git/learn?lessonSlug=git-0-5-bat-dau-tai-day">Git &amp; GitHub — Start here (1/2)</a></td></tr>
    <tr><td>MOOC 1 — GenAI across SDLC</td><td>Applied across all later coding courses</td><td><a href="/courses/ai-coding/learn?lessonSlug=ai-0-8-bat-dau-tai-day">Coding with AI — Start here (1/2)</a></td></tr>
    <tr><td>MOOC 2 — Requirements &amp; UML</td><td><a href="/academy/courses/software-requirements">SWR302 — Software Requirements</a></td><td><a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-1-ticket">Agile Teamwork — Writing clear tickets</a> · <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Software Architecture — Diagrams as code (PlantUML)</a></td></tr>
    <tr><td>MOOC 3 — Process, Coding &amp; Testing</td><td><a href="/academy/courses/software-testing">SWT301 — Software Testing</a></td><td><a href="/courses/testing/learn?lessonSlug=tst-0-8-bat-dau-tai-day">Testing — Start here (1/2)</a> · <a href="/courses/agile-teamwork/learn?lessonSlug=agl-0-8-bat-dau-tai-day">Agile Teamwork — Start here (1/2)</a></td></tr>
    <tr><td>MOOC 4 — Design &amp; Project Management</td><td><a href="/academy/courses/software-architecture-and-design">SWD392 — Software Architecture &amp; Design</a></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Software Architecture — Start here (1/2)</a></td></tr>
    <tr><td>Putting everything together</td><td><a href="/academy/courses/software-development-project">SWP391 — Software Development Project</a></td><td><a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-2-thuc-hien">Agile Teamwork — Daily sprint work: PR, review &amp; standup</a></td></tr>
  </tbody>
</table>

<h3>How SWE202c works at FPTU: 4 MOOCs, 12 sessions, and the exact grading formula</h3>
<p>According to the official FPTU FLM syllabus (<strong>sylID 13769</strong>, Decision <strong>1318/QD-DHFPT</strong> dated 27/11/2025), SWE202c is a <strong>3-credit</strong> Coursera-based course with <strong>150 total study hours</strong>: 82 hours online (Coursera), 3 hours offline (orientation and check-ins), 1 hour Theory Exam (TE), 2 hours Practical Exam (PE), and 62 hours self-study.</p>

<table>
  <thead>
    <tr><th>MOOC on Coursera</th><th>Provider / Instructor</th><th>FLM Sessions</th><th>CLO</th><th>Module on cuongthai.com</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>MOOC 1:</strong> Generative AI in Software Development</td><td>Amazon</td><td>Sessions 1–3</td><td>CLO1</td><td><a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d1-3-sdlc-tu-so-0">Module 1 — SDLC &amp; GenAI</a> (1.3–1.9)</td></tr>
    <tr><td><strong>MOOC 2:</strong> Software Engineering: Modeling Software Systems using UML</td><td>Kenneth W. T. Leung (HKUST)</td><td>Sessions 4–6</td><td>CLO2</td><td><a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d2-4-mo-hinh-hoa-uml">Module 2 — UML Modeling</a> (2.4–2.12)</td></tr>
    <tr><td><strong>MOOC 3:</strong> Software Engineering: Implementation and Testing</td><td>Kenneth W. T. Leung (HKUST)</td><td>Sessions 7–9</td><td>CLO3</td><td><a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d3-3-quy-trinh-scrum">Module 3 — Quality, Implementation &amp; Testing</a> (3.3–3.10)</td></tr>
    <tr><td><strong>MOOC 4:</strong> Software Engineering: Software Design and Project Management</td><td>Kenneth W. T. Leung (HKUST)</td><td>Sessions 10–12</td><td>CLO4</td><td><a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d4-1-phan-tich-thiet-ke">Module 4 — Design &amp; Project Management</a> (4.1–4.8)</td></tr>
  </tbody>
</table>

<p><strong>Exact assessment and pass criteria (FLM sylID 13769):</strong></p>
<ul>
  <li><strong>Exam eligibility:</strong> you <em>must</em> complete the Coursera MOOCs to be eligible to sit the final exams.</li>
  <li><strong>TE — Theory Exam (50%):</strong> 60 minutes, 50 machine-graded multiple-choice questions; each module of the courses contributes 2–3 questions customized from the MOOC quizzes.</li>
  <li><strong>PE — Practical Exam (50%):</strong> 120 minutes, 5 practical questions graded by the Exam Board, customized from the specialization exercises.</li>
  <li><strong>Bonus (+1 point):</strong> awarded if you finish all MOOCs <em>before the deadline</em>.</li>
  <li><strong>Final Result formula:</strong> <code>FR = min(10, TE * 0.5 + PE * 0.5 + bonus)</code>.</li>
  <li><strong>Pass condition:</strong> you must satisfy <strong>all three</strong> rules at once: <code>TE &gt;= 4</code> AND <code>PE &gt;= 4</code> AND <code>FR &gt;= 5</code>.</li>
</ul>

<p>Let us run a small Node.js script to see how that formula behaves on four real student scenarios — pay close attention to Student B (Binh) and Student A (An):</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-tinh-diem-swe202c.mjs — Simulate SWE202c pass/fail rules (FLM sylID 13769)</span>
function evaluateSwe202c(student) {
  if (!student.moocDone) {
    return { status: 'NOT_ELIGIBLE', fr: 0, reason: 'Chua xong 4 MOOC Coursera -&gt; cam thi' };
  }
  const bonus = student.moocOnTime ? 1 : 0;
  const raw = student.te * 0.5 + student.pe * 0.5 + bonus;
  const fr = Math.min(10, Math.round(raw * 100) / 100);
  const pass = student.te &gt;= 4 &amp;&amp; student.pe &gt;= 4 &amp;&amp; fr &gt;= 5;
  let reason = 'Dat ca 3 dieu kien (TE&gt;=4, PE&gt;=4, FR&gt;=5)';
  if (student.te &lt; 4) reason = 'Liet TE (&lt; 4.0)';
  else if (student.pe &lt; 4) reason = 'Liet PE (&lt; 4.0)';
  else if (fr &lt; 5) reason = 'FR &lt; 5.0 (thieu diem tong ket)';
  return { status: pass ? 'PASS' : 'FAIL', fr, bonus, reason };
}

const cases = [
  { name: 'An (xong 4 MOOC som, TE=4.0, PE=4.0)', moocDone: true, moocOnTime: true, te: 4.0, pe: 4.0 },
  { name: 'Binh (xong som, TE=8.0, PE=3.5)', moocDone: true, moocOnTime: true, te: 8.0, pe: 3.5 },
  { name: 'Chi (tre han MOOC, TE=4.5, PE=4.5)', moocDone: true, moocOnTime: false, te: 4.5, pe: 4.5 },
  { name: 'Dung (chua xong MOOC 4)', moocDone: false, moocOnTime: false, te: 0, pe: 0 },
];

for (const c of cases) {
  const res = evaluateSwe202c(c);
  console.log(c.name + ' =&gt; ' + res.status + ' | FR=' + res.fr + ' | ' + res.reason);
}</code></pre>
<div class="out">An (xong 4 MOOC som, TE=4.0, PE=4.0) =&gt; PASS | FR=5 | Dat ca 3 dieu kien (TE&gt;=4, PE&gt;=4, FR&gt;=5)
Binh (xong som, TE=8.0, PE=3.5) =&gt; FAIL | FR=6.75 | Liet PE (&lt; 4.0)
Chi (tre han MOOC, TE=4.5, PE=4.5) =&gt; FAIL | FR=4.5 | FR &lt; 5.0 (thieu diem tong ket)
Dung (chua xong MOOC 4) =&gt; NOT_ELIGIBLE | FR=0 | Chua xong 4 MOOC Coursera -&gt; cam thi</div>

<p>Two lessons jump straight off that screen: first, <strong>finishing the MOOCs on time is a superpower</strong> — An passed with TE=4.0 and PE=4.0 solely because the +1 bonus lifted FR from 4.0 to 5.0, whereas Chi scored higher on both exams (4.5 and 4.5) yet failed with FR=4.5. Second, <strong>neither exam can be neglected</strong> — Binh got 8.0 on TE and FR=6.75, yet still failed because PE=3.5 fell below the 4.0 floor.</p>

<p>Here is the four-step weekly study rhythm designed especially if English slows you down on Coursera:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read bilingual lesson here first</span><span class="lz-d">Understand the concept, everyday analogy, and English–Vietnamese terms on cuongthai.com before opening Coursera.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Complete Coursera MOOC on schedule</span><span class="lz-d">Watch videos at 1.25x with English subtitles and finish every module quiz early to lock in the +1 bonus.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Build your Lab &amp; Capstone Milestone</span><span class="lz-d">Apply each chapter to your chosen system (UML, defensive code, tests, patterns) and pass the 8-question chapter quiz.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Drill TE &amp; PE in Exam Room</span><span class="lz-d">Work through Lessons T.1–T.4 and practice past-style sets in the <a href="/exam?course=SWE202c">SWE202c Exam Room</a>.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I will binge all four Coursera MOOCs during the final week."</strong> Rushing four MOOCs at the end creates three immediate disasters: you risk missing the bonus deadline (losing 1 full point out of 10) or missing the eligibility cutoff altogether; you click through quizzes without understanding why answers are right, which is where TE pulls its 50 questions; and you walk into the 120-minute PE without muscle memory for drawing UML or writing test tables.</p></div>

<h3>Your course-long capstone project — pick one system and build it across all four modules</h3>
<p>Reading about software engineering without applying it to one coherent product leaves disconnected fragments in your head. Throughout SWE202c, you will pick <strong>one system</strong> right now and carry it across four graded Lab &amp; Capstone Milestones:</p>
<ul>
  <li><strong>Milestone 1 (<a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d1-8-lab">Lesson 1.8</a>):</strong> draft a crisp requirement brief and build one vertical slice end-to-end with Generative AI, complete with human review and tests.</li>
  <li><strong>Milestone 2 (<a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d2-11-lab">Lesson 2.11</a>):</strong> produce the Domain Model, Use Case Diagram, Use Case Specification, Class Diagram, and measurable Non-Functional Requirements (NFRs).</li>
  <li><strong>Milestone 3 (<a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d3-9-lab">Lesson 3.9</a>):</strong> implement core business rules with defensive programming and write white-box (branch coverage) plus black-box (equivalence &amp; boundary) test suites.</li>
  <li><strong>Milestone 4 (<a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d4-7-lab">Lesson 4.7</a>):</strong> add Sequence &amp; State Machine diagrams, apply Design Patterns cleanly, write a WBS/risk plan, and defend your design.</li>
</ul>

<p>Choose one of the <strong>six suggested topics</strong> below — or propose your own in the custom slot:</p>
<table>
  <thead>
    <tr><th>#</th><th>Topic</th><th>Main actors</th><th>Core engineering challenges you will practice</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow</strong> — FPTU Lab Room &amp; Equipment Booking <em>(course example)</em></td><td>Student, Lecturer, LabAdmin</td><td>Time-slot overlap prevention, equipment checkout states, approval workflow</td></tr>
    <tr><td>2</td><td><strong>CampusLib</strong> — University Library Management</td><td>Member, Librarian, SystemAdmin</td><td>Borrow/return limits, reservation queue, overdue fine calculation, study-room booking</td></tr>
    <tr><td>3</td><td><strong>CineBook</strong> — Online Cinema Ticket Booking</td><td>Customer, BoxOfficeStaff, Manager</td><td>Seat-hold timeout state machine, pricing &amp; promo rules, refund boundaries</td></tr>
    <tr><td>4</td><td><strong>DormCare</strong> — Dormitory &amp; Maintenance Request Tracker</td><td>Resident, Technician, DormManager</td><td>Room allocation, incident ticket lifecycle (New → Assigned → Fixed → Verified), SLA (Service Level Agreement) response targets</td></tr>
    <tr><td>5</td><td><strong>ClubHub</strong> — Student Club &amp; Event Management</td><td>Student, ClubLead, StudentAffairs</td><td>Event registration capacity, attendance check-in, budget approval workflow</td></tr>
    <tr><td>6</td><td><strong>ClinicQueue</strong> — Outpatient Clinic Appointment System</td><td>Patient, Doctor, Receptionist</td><td>Doctor schedule slots, queue states (Booked → CheckedIn → Examined), cancellation policy</td></tr>
    <tr><td>7</td><td><strong>Custom topic slot (Your own idea)</strong></td><td>At least 2 distinct roles</td><td>Bring an idea you want for SWP391 or your portfolio, as long as it has: (a) at least 2 user roles, (b) at least 1 entity with multiple lifecycle states, and (c) at least 3 testable business rules.</td></tr>
  </tbody>
</table>
<div class="callout ok"><strong>Action before moving on:</strong> pick one of the six topics above or write a 3-line pitch for your custom topic (name, actors, three core features). <strong>Register your capstone project topic below before starting Module 1.</strong></div>

<h3>How teams do this at work</h3>
<p>When you start OJT at FPT Software or join a product engineering team, nobody hands you a blank screen and says "just code whatever feels right." A typical feature moves through the exact pillars of SWE202c:</p>
<ol>
  <li>A Business Analyst or Product Owner turns a client need into a ticket with clear acceptance criteria (MOOC 2).</li>
  <li>Developers align on a quick diagram (class, sequence, or state machine) and an <strong>API contract</strong> (the agreed endpoints and request/response data shape between frontend and backend) before writing code so both sides do not clash (MOOC 2 &amp; MOOC 4).</li>
  <li>You create a Git feature branch, use an AI coding assistant within company privacy policy, add defensive validation, and write unit tests (MOOC 1 &amp; MOOC 3).</li>
  <li>You open a <strong>Pull Request</strong> (a request to merge your branch after peer review): <strong>CI</strong> (Continuous Integration — automated test runs on every code push) runs every test automatically, and a senior teammate reviews your logic, naming, and edge cases before merge (MOOC 3 &amp; MOOC 4).</li>
  <li>The team tracks progress against sprint goals and surfaces risks early instead of surprising the client on release day (MOOC 4).</li>
</ol>
<div class="note-ct"><strong>Real project note (cuongthai.com):</strong> When building features on cuongthai.com — from course progress tracking to the Exam Room — the engineering direction and target practice is this loop: lock down a clear data model first, validate API inputs defensively, work toward automated checks before deployment, and capture recurring bugs as regression tests so they stay fixed.</div>

<h3>What interviewers will ask</h3>
<p>In OJT and Junior Developer interviews, interviewers rarely ask you to recite textbook dates; they probe whether you have engineering habits:</p>
<ul>
  <li><strong>Q1: "In your own words, what is the difference between coding and software engineering?"</strong><br><em>Strong short answer:</em> "Coding turns a known specification into working syntax. Software engineering covers the whole lifecycle so a team can keep changing the system safely over time — clarifying requirements, modeling before building, writing defensive code and automated tests, reviewing changes, and managing scope and risk."</li>
  <li><strong>Q2: "How did your student team avoid last-minute chaos during a group project?"</strong><br><em>Strong short answer:</em> "We agreed on shared models and API contracts up front, broke features into small tracked tickets, worked on separate Git branches with pull-request reviews, and added automated tests for core business rules like booking conflicts so integration did not break right before demo."</li>
  <li><strong>Q3: "Do you use AI tools like Copilot or ChatGPT when coding? How do you trust their output?"</strong><br><em>Strong short answer:</em> "Yes, for drafting boilerplate, brainstorming edge cases, and explaining unfamiliar errors — never with client secrets or private keys. I treat AI output like a junior teammate's draft: I read every line, verify package names exist officially, run unit tests against boundary cases, and make sure I can explain the code myself."</li>
</ul>

<h3>🎯 What the exam asks</h3>
<p><em>Note:</em> Actual exam papers are not leaked; the questions below model the TE multiple-choice style (derived from MOOC quiz patterns) and PE practical mindset (derived from specialization exercises). For original past-style exam sets, visit the <a href="/exam?course=SWE202c">SWE202c Exam Room</a>.</p>
<ol>
  <li><strong>TE-style Question 1 (FLM Grading):</strong> A student completes all four Coursera MOOCs before the deadline (+1 bonus), scores <code>TE = 7.5</code>, and scores <code>PE = 3.5</code>. What is their status?<br>
  A. PASS because FR = 6.5 &gt;= 5.0 &nbsp;|&nbsp; B. PASS because TE &gt;= 4 and FR &gt;= 5 &nbsp;|&nbsp; C. FAIL because PE &lt; 4.0 &nbsp;|&nbsp; D. NOT ELIGIBLE to take the exam.<br>
  <strong>Answer: C.</strong> Even though <code>FR = 7.5*0.5 + 3.5*0.5 + 1 = 6.5</code> exceeds 5.0, SWE202c requires <em>all three</em> conditions: <code>TE &gt;= 4</code>, <code>PE &gt;= 4</code>, and <code>FR &gt;= 5</code>. Option A is the classic trap of ignoring the minimum floor on PE.</li>
  <li><strong>TE-style Question 2 (History):</strong> Which historical event popularized the term "software engineering" in response to the "software crisis" of late, over-budget, error-prone large systems?<br>
  A. Signing of the Agile Manifesto in 2001 &nbsp;|&nbsp; B. The 1968 NATO Software Engineering Conference in Garmisch, Germany &nbsp;|&nbsp; C. OMG's adoption of UML 1.1 in 1997 &nbsp;|&nbsp; D. Publication of the GoF Design Patterns book in 1994.<br>
  <strong>Answer: B.</strong> The October 1968 NATO conference coined the discipline's mainstream name and highlighted the software crisis. Option A (2001) came decades later as a reaction to heavyweight documentation processes.</li>
  <li><strong>TE-style Question 3 (Process History):</strong> What is an accurate statement about Winston Royce's 1970 paper <em>"Managing the Development of Large Software Systems"</em>?<br>
  A. It recommended strictly completing each phase once with zero iteration &nbsp;|&nbsp; B. It introduced UML class diagrams &nbsp;|&nbsp; C. Although often cited as the origin of waterfall, Royce himself warned that a single-pass non-iterative approach is risky &nbsp;|&nbsp; D. It introduced the Scrum framework.<br>
  <strong>Answer: C.</strong> Many students fall for Option A because textbooks associate Royce with the waterfall diagram, forgetting that his paper explicitly advocated feedback loops and early prototyping.</li>
  <li><strong>TE-style Question 4 (Real-world lesson):</strong> In the 1996 Ariane 5 Flight 501 failure, what engineering mistake caused the crash?<br>
  A. Hardware power supply failure &nbsp;|&nbsp; B. Reusing Ariane 4 software without re-verifying assumptions for Ariane 5's trajectory and leaving a 64-bit-to-16-bit conversion unprotected &nbsp;|&nbsp; C. Using an Agile sprint instead of waterfall &nbsp;|&nbsp; D. A SQL injection attack on the ground database.<br>
  <strong>Answer: B.</strong> Reused code still requires re-checking requirements, input ranges, defensive exception handling, and system-level testing under the new environment.</li>
</ol>
<p><strong>How to prepare for the 120-minute PE (5 practical questions):</strong> based on the four Coursera MOOCs, expect hands-on deliverables rather than short definitions — such as drawing a Use Case or Class Diagram from a problem statement, writing a Use Case Specification, designing black-box/white-box test cases, identifying or applying Design Patterns / State Machines, and evaluating or refining AI-generated code/prompts. Every Lab Milestone in this course trains those exact skills step by step, and <a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d5-2-on-pe">Lesson T.2</a> gives you a full 120-minute time-budget strategy.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<ol>
  <li>Open your terminal (Mac Terminal or VS Code Terminal on Windows) and verify Node.js is installed with <code>node -v</code>. Create a study folder named <code>swe202c-practice</code>.</li>
  <li>Copy the <code>01-tinh-diem-swe202c.mjs</code> script above into that folder, add a 5th test entry with <em>your own target</em> TE/PE scores and bonus plan, and run <code>node 01-tinh-diem-swe202c.mjs</code>.</li>
  <li>Copy <code>03-test-labflow.mjs</code> into the same folder and run <code>node --test 03-test-labflow.mjs</code>. Then intentionally add a 4th test verifying that booking room <code>AL-301</code> with <code>seats = 0</code> throws <code>ERR_INVALID_SEATS</code>, and re-run until you see <code>pass 4</code>.</li>
  <li>Copy the PlantUML snippet above, open <code>plantuml.com/plantuml</code> in your browser, paste it, and add one more use case (for example, <code>View Room Schedule</code> linked to <code>Student</code>).</li>
  <li>Pick your capstone topic from the 6 suggestions (or draft your custom 3-line pitch) and note your 4 MOOC target completion dates before the FPTU bonus deadline.</li>
</ol>
<p><strong>Done when:</strong> you see <code>pass 4</code> / <code>fail 0</code> from <code>node --test</code> in your own terminal, your modified PlantUML diagram renders 4 use cases in the browser, and you have written down your chosen capstone topic plus your MOOC bonus schedule.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Software Engineering</span><span class="v">The disciplined application of requirements, modeling, design, coding, testing, QA, and management to build maintainable software as a team.</span></div>
  <div class="kv"><span class="k">Software Crisis</span><span class="v">The late-1960s realization (NATO 1968) that large software projects routinely ran late, exceeded budgets, and shipped with severe defects under ad-hoc coding.</span></div>
  <div class="kv"><span class="k">SDLC (Software Development Life Cycle)</span><span class="v">The structured sequence of phases a software system moves through: requirements, design, implementation, testing, deployment, and maintenance.</span></div>
  <div class="kv"><span class="k">UML (Unified Modeling Language)</span><span class="v">The OMG-standardized visual language (1997; current 2.5.1) for drawing software blueprints such as use case, class, sequence, and state machine diagrams.</span></div>
  <div class="kv"><span class="k">Agile Manifesto</span><span class="v">The February 2001 declaration of 4 values and 12 principles prioritizing working software, collaboration, and adaptability over rigid upfront paperwork.</span></div>
  <div class="kv"><span class="k">Defensive Programming</span><span class="v">Coding with explicit input validation, invariants, and controlled error handling so invalid states fail fast instead of silently corrupting data.</span></div>
  <div class="kv"><span class="k">Unit Testing</span><span class="v">Automated tests that verify individual functions or classes in isolation against expected outputs and boundary error conditions.</span></div>
  <div class="kv"><span class="k">Package Hallucination (Slopsquatting)</span><span class="v">A supply-chain attack where malicious actors register non-existent library names frequently invented by LLMs to trick uncritical developers.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Software engineering is "programming integrated over time": it adds requirements, modeling, defensive code, automated testing, QA, and project management so systems survive beyond one developer and one weekend.</li>
  <li>Seven milestones shaped the syllabus: NATO 1968 ("software crisis"), Royce 1970, Boehm's spiral (1986/1988), GoF Design Patterns (1994), UML (1997 OMG / 2.5.1), Agile Manifesto (2001) &amp; Scrum Guide (2020), and GenAI assistants (2021+).</li>
  <li>Do not confuse software engineering with plain coding, computer science, or pure project management — SWE integrates all of them to ship reliable systems at organizations like NASA, Google, and large software enterprises.</li>
  <li>SWE202c spans 4 Coursera MOOCs (Amazon GenAI + 3 HKUST SE courses) across 12 sessions and 4 CLOs; passing requires completing the MOOCs plus <code>TE &gt;= 4</code>, <code>PE &gt;= 4</code>, and <code>FR &gt;= 5</code>, with a vital +1 bonus for finishing all MOOCs before the deadline.</li>
  <li>SWE202c builds on PRO192 and basic Git, and unlocks SWR302, SWT301, SWD392, SWP391, and five deep-dive /courses tracks on cuongthai.com.</li>
  <li>Choose your capstone project topic right now (from the 6 suggestions or the custom slot) so every module's Lab builds one complete portfolio-ready system.</li>
</ul>

<h3>📚 Complete references</h3>
<a class="link-card" href="https://www.coursera.org/learn/generative-ai-in-software-development" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">MOOC 1 — Generative AI in Software Development (Amazon, Coursera)</span><span class="lc-sub">Official Coursera course for Sessions 1–3 (CLO1): using LLMs across requirements, code generation, testing, debugging, and digital transformation.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/software-engineering-modeling-software-systems-using-uml" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">MOOC 2 — Software Engineering: Modeling Software Systems using UML (HKUST, Coursera)</span><span class="lc-sub">Official Coursera course for Sessions 4–6 (CLO2): UML basics, class diagrams, relationships, domain models, use cases, specifications, and NFRs.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/software-engineering-implementation-and-testing" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">MOOC 3 — Software Engineering: Implementation and Testing (HKUST, Coursera)</span><span class="lc-sub">Official Coursera course for Sessions 7–9 (CLO3): software processes, defensive programming, debugging, configuration management, white-box, black-box, and acceptance testing.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/software-engineering-software-design-and-project-management" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">MOOC 4 — Software Engineering: Software Design and Project Management (HKUST, Coursera)</span><span class="lc-sub">Official Coursera course for Sessions 10–12 (CLO4): analysis to design, state machines, design patterns, software quality assurance, and project management.</span></span>
</a>
<a class="link-card" href="https://www.computer.org/education/bodies-of-knowledge/software-engineering" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">IEEE Computer Society — SWEBOK (Guide to the Software Engineering Body of Knowledge)</span><span class="lc-sub">The international reference guide defining the core knowledge areas and professional baseline of software engineering.</span></span>
</a>
<a class="link-card" href="https://www.omg.org/spec/UML/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">OMG — Unified Modeling Language (UML) Specification</span><span class="lc-sub">The official Object Management Group specification for UML (including UML 2.5.1), the authoritative standard behind MOOC 2 and MOOC 4.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (November 2020)</span><span class="lc-sub">The concise, official definition of Scrum roles, events, and artifacts written by Ken Schwaber and Jeff Sutherland.</span></span>
</a>
<a class="link-card" href="https://agilemanifesto.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Manifesto for Agile Software Development (February 2001)</span><span class="lc-sub">The original four values and twelve principles signed at Snowbird, Utah that reshaped modern software delivery.</span></span>
</a>
<a class="link-card" href="https://abseil.io/resources/swe-book" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Software Engineering at Google (Free Online Edition)</span><span class="lc-sub">How Google scales code review, testing, style guides, and engineering culture over time ("programming integrated over time").</span></span>
</a>
<a class="link-card" href="https://nodis3.gsfc.nasa.gov/displayDir.cfm?Internal_ID=NPR_7150_2D_" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">NASA Software Engineering Requirements (NPR 7150.2D)</span><span class="lc-sub">NASA's public engineering requirements showing how mission-critical organizations enforce lifecycle rigor, verification, and safety.</span></span>
</a>
<a class="link-card" href="/exam?course=SWE202c">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">SWE202c Exam Room on cuongthai.com</span><span class="lc-sub">Practice TE and PE style sets directly on the platform once you start completing each module.</span></span>
</a>
<a class="link-card" href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d1-3-sdlc-tu-so-0">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Next lesson: 1.3 — How software gets built: the SDLC and process models from zero</span><span class="lc-sub">Start Module 1 by walking one real feature through all six SDLC phases and comparing waterfall, V-model, spiral, and Agile.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">SWE202c · Chương 0 · Bài 0.2 · Bắt đầu tại đây</span>
<h2>Trước sơ đồ UML hay bài quiz Coursera đầu tiên, hãy hiểu kỹ thuật phần mềm thật sự là gì — và lộ trình chinh phục SWE202c</h2>
<p class="lead">Chào mừng bạn đến với <strong>SWE202c — Introduction to Software Engineering (Nhập môn kỹ thuật phần mềm)</strong>. Nếu bạn vừa học xong lập trình hướng đối tượng Java (PRO192), mở Coursera lên và hơi choáng vì 4 khoá MOOC hoàn toàn bằng tiếng Anh với dày đặc sơ đồ, quy trình và thuật ngữ lạ, hãy thở phào: bài này chính là tấm bản đồ của bạn. Trong khoảng 25 phút, bạn sẽ hiểu kỹ thuật phần mềm thật sự là gì, khác lập trình đơn thuần ở đâu, lịch sử hình thành ra sao, công thức tính điểm TE/PE/Bonus của FPTU hoạt động thế nào, và chọn ngay một đề tài dự án xuyên suốt đi cùng bạn tới cuối khoá.</p>
<p>Nếu cần xem lại nhanh danh sách 4 chuẩn đầu ra (CLO) hoặc kho đường dẫn công cụ cơ bản, bạn có thể mở lại <a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-0-1-overview">Bài 0.1 — Tổng quan môn</a> và <a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-0-0-tai-lieu">Bài 0.0 — Tài liệu tham khảo</a> bất cứ lúc nào. Bài 0.2 này đi sâu hơn hẳn: gắn lý thuyết vào mã nguồn chạy thật ngay hôm nay, các sự cố lịch sử có thật, đồ án nhóm SWP391 và kỳ thực tập OJT sắp tới của bạn.</p>

<h3>Kỹ thuật phần mềm là gì — liên tưởng đời thường trước, lịch sử sau</h3>
<p>Tạm gác định nghĩa khô khan trong sách giáo khoa sang một bên. Hãy tưởng tượng bạn muốn dựng một căn lều gỗ nhỏ ngoài sân vào cuối tuần. Một mình bạn, cây búa, vài tấm ván và một hình phác trong đầu là đủ. Tấm nào hơi nghiêng thì đóng thêm đinh cho chặt. Chẳng cần bản vẽ kỹ thuật hay kỹ sư nghiệm thu.</p>
<p>Giờ hãy tưởng tượng việc xây một toà chung cư 20 tầng cho hàng trăm gia đình, có thang máy, đường thoát hiểm, hệ thống điện nước và đội ngũ năm mươi kỹ sư, công nhân làm việc luân phiên suốt hai năm. Nếu ai nấy cứ cầm búa tự đóng theo cảm hứng mà không có bản vẽ kiến trúc, không tính tải trọng, không có tiêu chuẩn an toàn và không nghiệm thu từng tầng, toà nhà sẽ sập — hoặc đội vốn gấp ba mà mãi không bàn giao nổi.</p>
<p><img src="https://media.cuongthai.com/images/academy/SWE202c/swe202c-d0-2-bat-dau-tai-day-a1.webp" alt="Minh hoạ so sánh việc một người tự dựng vội căn lều gỗ xiêu vẹo không bản vẽ với đội kỹ sư cùng xem bản vẽ thiết kế và xây toà nhà nhiều tầng vững chắc có kiểm định"></p>
<p>Phần mềm có đúng bước nhảy đó. Viết một bài tập Java 150 dòng một mình vào đêm trước hạn nộp giống như dựng căn lều gỗ. Làm một trang web phục vụ hàng nghìn sinh viên, năm người cùng sửa code qua nhiều kỳ học, hay giao hệ thống cho khách hàng doanh nghiệp giống như xây toà chung cư 20 tầng. <strong>Software engineering (kỹ thuật phần mềm)</strong> là tập hợp có kỷ luật các phương pháp — từ thu thập yêu cầu, mô hình hoá, thiết kế, lập trình phòng thủ, kiểm thử, đảm bảo chất lượng cho tới quản lý dự án — nhằm biến nhu cầu mơ hồ của con người thành phần mềm chạy ổn định, an toàn và cả nhóm có thể bảo trì nhiều năm.</p>
<p>Các kỹ sư tại Google tóm gọn bản chất này bằng một câu nổi tiếng trong cuốn sách mở <em>Software Engineering at Google</em> (2020): <strong>"Software engineering is programming integrated over time"</strong> (Kỹ thuật phần mềm là lập trình được tích hợp theo chiều thời gian). Code viết cho một buổi chiều chỉ cần chạy đúng một lần; phần mềm có kỹ thuật phải sống sót qua tính năng mới, đồng đội mới, thư viện nâng cấp và đủ kiểu dữ liệu oái oăm từ người dùng thật.</p>

<p>Ngành này không tự nhiên sinh ra. Bảy cột mốc lịch sử đã được kiểm chứng dưới đây giải thích vì sao từng module trong SWE202c tồn tại:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 10/1968 — Hội nghị NATO về Software Engineering tại Garmisch (Đức)</div><div class="lz-nsub">Phần cứng khi đó đã rất mạnh nên các tổ chức bắt đầu làm phần mềm cỡ lớn — và hàng loạt dự án trễ hạn nặng, đội chi phí, đầy lỗi, không bảo trì nổi. Hội nghị đưa tên gọi <strong>software engineering (kỹ thuật phần mềm)</strong> ra toàn cầu và gọi thẳng tình trạng lúc đó là <strong>software crisis (khủng hoảng phần mềm)</strong>: viết code theo cảm tính đã không còn chịu nổi quy mô lớn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">1970 — Winston Royce và bài báo "Managing the Development of Large Software Systems"</div><div class="lz-nsub">Royce vẽ chuỗi các bước từ phân tích yêu cầu tới kiểm thử mà sau này hay bị gán là nguồn gốc của <strong>waterfall model (mô hình thác nước)</strong>. Điều ít người để ý: ngay trong bài báo đó, chính Royce cảnh báo làm một lượt từ trên xuống mà không quay vòng phản hồi là rất rủi ro và dễ thất bại.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">1986 / 1988 — Barry Boehm và mô hình xoắn ốc (Spiral Model)</div><div class="lz-nsub">Boehm đề xuất cách làm lặp theo vòng xoắn ốc đặt quản trị rủi ro vào trung tâm: thay vì đánh cược cả dự án vào một lần bàn giao duy nhất, nhóm đi qua nhiều vòng lập kế hoạch, phân tích rủi ro, làm mẫu thử và đánh giá.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">1994 — Nhóm Gang of Four (GoF), sách "Design Patterns"</div><div class="lz-nsub">Bốn tác giả Erich Gamma, Richard Helm, Ralph Johnson và John Vlissides hệ thống hoá 23 <strong>design patterns (mẫu thiết kế)</strong> hướng đối tượng kinh điển (Singleton, Factory Method, Strategy, Observer, Adapter, Decorator...), tạo ra ngôn ngữ chung cho các bài toán thiết kế lặp đi lặp lại. Bạn sẽ học kỹ nhóm này ở MOOC 4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 11/1997 — Tổ chức OMG chấp nhận UML 1.1 (bản hiện hành: UML 2.5.1, tháng 12/2017)</div><div class="lz-nsub">Trước UML, mỗi tác giả vẽ sơ đồ phần mềm theo ký hiệu riêng khiến đội này không đọc nổi bản vẽ đội kia. Tổ chức <strong>OMG (Object Management Group)</strong> thống nhất thành <strong>UML (Unified Modeling Language — Ngôn ngữ mô hình hoá thống nhất)</strong>, trở thành xương sống của MOOC 2 và MOOC 4.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Tháng 02/2001 — Agile Manifesto tại Snowbird, Utah &amp; Scrum Guide (bản mới nhất 11/2020)</div><div class="lz-nsub">Mười bảy chuyên gia ký <strong>Agile Manifesto (Tuyên ngôn Agile)</strong>, đề cao phần mềm chạy được, cộng tác trực tiếp và thích ứng thay đổi hơn là giấy tờ cồng kềnh. <strong>Scrum</strong> trở thành khung làm việc lặp theo nhóm phổ biến nhất thế giới.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Từ tháng 06/2021 trở đi — Kỷ nguyên trợ lý lập trình GenAI</div><div class="lz-nsub">GitHub Copilot ra mắt bản thử nghiệm tháng 06/2021, mở màn làn sóng dùng <strong>LLM (Large Language Model — mô hình ngôn ngữ lớn)</strong> hỗ trợ xuyên vòng đời phần mềm từ phân tích yêu cầu, sinh code, viết test, gỡ lỗi tới viết tài liệu. Giáo trình SWE202c hiện hành (Quyết định 1318/QĐ-ĐHFPT ngày 27/11/2025) có MOOC 1 <em>Generative AI in Software Development</em> của Amazon.</div></div></div>
</div>

<h3>Đừng nhầm bốn lĩnh vực đứng cạnh nhau: Lập trình, Kỹ thuật phần mềm, Khoa học máy tính và Quản lý dự án</h3>
<p>Người mới học rất hay nghĩ "kỹ thuật phần mềm chỉ là cách gọi sang hơn của lập trình" hoặc ngược lại "toàn giấy tờ quản lý dự án chứ chẳng đụng tới code". Cả hai đều sai. Hãy đặt bốn khái niệm cạnh nhau để nhìn rõ ranh giới:</p>
<table>
  <thead>
    <tr><th>Lĩnh vực</th><th>Câu hỏi trung tâm</th><th>Sản phẩm chính</th><th>Liên tưởng ngành xây dựng</th><th>Bạn gặp ở đâu tại FPTU</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Lập trình (Programming / Coding)</strong></td><td>Viết lệnh thế nào để máy tính giải đúng bài toán X ngay lúc này?</td><td>Hàm, lớp (class), đoạn script chạy được</td><td>Kỹ năng xây gạch đẹp và thẳng</td><td>PRF192, PRO192, PRJ301</td></tr>
    <tr><td><strong>Kỹ thuật phần mềm (Software Engineering)</strong></td><td>Làm sao để cả nhóm xây, kiểm chứng và bảo trì một hệ thống tin cậy qua nhiều năm?</td><td>Đặc tả yêu cầu, bản vẽ UML, code phòng thủ kèm test, kiến trúc, kế hoạch QA (Quality Assurance — đảm bảo chất lượng)</td><td>Bản vẽ thiết kế, tiêu chuẩn kết cấu, nghiệm thu an toàn, phối hợp tổ đội</td><td>SWE202c, SWR302, SWT301, SWD392, SWP391</td></tr>
    <tr><td><strong>Khoa học máy tính (Computer Science)</strong></td><td>Bài toán nào giải được bằng máy tính, và giải nhanh tới mức nào về mặt toán học?</td><td>Thuật toán, cấu trúc dữ liệu, độ phức tạp, trình biên dịch, lý thuyết hệ điều hành</td><td>Khoa học vật liệu và vật lý kết cấu</td><td>CSD201, OSG202, CEA201</td></tr>
    <tr><td><strong>Quản lý dự án (Project Management)</strong></td><td>Dự án có giao đúng phạm vi, đúng hạn, đúng ngân sách và kiểm soát được rủi ro không?</td><td>Lịch trình, bảng chia việc WBS (Work Breakdown Structure — cấu trúc phân rã công việc), bảng rủi ro, theo dõi sprint (chu kỳ làm việc ngắn 1–4 tuần trong Agile)</td><td>Chỉ huy trưởng công trường điều phối nhân sự, tiến độ, chi phí</td><td>Một mảnh trong SWE202c (MOOC 4) và PMG201c</td></tr>
  </tbody>
</table>

<p><strong>Nếu một nhóm chỉ biết lập trình mà bỏ qua kỹ thuật phần mềm thì sao?</strong> Hãy hình dung nhóm 5 sinh viên làm đồ án SWP391 xây hệ thống đặt phòng lab tên là <strong>LabFlow</strong>. Cả nhóm không chốt văn bản quy tắc nghiệp vụ, không vẽ mô hình chung. Bạn A code form đặt phòng cho phép giờ kết thúc bằng giờ bắt đầu; bạn B viết truy vấn cơ sở dữ liệu ngầm hiểu giờ kết thúc phải lớn hơn; bạn C bỏ qua kiểm tra trùng lịch vì nghĩ "sinh viên tự nhìn lịch rồi mới đặt". Chạy riêng máy ai nấy đều ổn, tới đêm trước ngày chấm demo ghép lại thì một phòng bị đặt trùng 2 lớp và số chỗ ngồi lưu thành số âm làm sập cả buổi bảo vệ.</p>

<p>Hãy <strong>nhìn tận mắt khác biệt đó bằng mã nguồn chạy thật</strong> ngay bây giờ (máy Mac hay Windows có Node.js là chạy được ngay, không cần cài thêm gói; nếu máy bạn cài sẵn JDK 21+, tư duy lập trình phòng thủ này áp sang Java y hệt). So sánh hàm đặt phòng viết kiểu "tự phát cho chạy" với kiểu "có kỹ thuật phần mềm":</p>
<pre><code class="language-javascript"><span class="tok-comment">// 02-lap-trinh-vs-ky-thuat.mjs — So sanh code tu phat vs code co ky thuat (LabFlow)</span>

<span class="tok-comment">// Cach 1: Chi code cho chay (khong kiem dau vao, khong chan trung lich)</span>
const adHocBookings = [];
function bookRoomAdHoc(room, startHour, endHour, seats) {
  const item = { room, startHour, endHour, seats };
  adHocBookings.push(item);
  return 'OK';
}

console.log('--- Phien ban tu phat (ad-hoc) ---');
console.log('Dat 1 (hop le):', bookRoomAdHoc('AL-301', 9, 11, 20));
console.log('Dat 2 (trung gio!):', bookRoomAdHoc('AL-301', 10, 12, 15));
console.log('Dat 3 (gio nguoc, ghe am!):', bookRoomAdHoc('AL-301', 15, 13, -5));
console.log('Tong lich da luu (hong du lieu):', adHocBookings.length);

<span class="tok-comment">// Cach 2: Code theo ky thuat phan mem (hop dong ro, phong thu, bao ve trang thai)</span>
const engineeredBookings = [];
function bookRoomEngineered(room, startHour, endHour, seats, maxCapacity) {
  if (!room || typeof room !== 'string') {
    throw new Error('ERR_INVALID_ROOM: ten phong khong hop le');
  }
  if (!Number.isInteger(startHour) || !Number.isInteger(endHour) || startHour &lt; 7 || endHour &gt; 21 || startHour &gt;= endHour) {
    throw new Error('ERR_INVALID_TIME: khung gio phai trong 7..21 va startHour &lt; endHour');
  }
  if (!Number.isInteger(seats) || seats &lt;= 0 || seats &gt; maxCapacity) {
    throw new Error('ERR_INVALID_SEATS: so cho phai trong 1..' + maxCapacity);
  }
  const conflict = engineeredBookings.find(
    (b) =&gt; b.room === room &amp;&amp; startHour &lt; b.endHour &amp;&amp; endHour &gt; b.startHour
  );
  if (conflict) {
    throw new Error('ERR_CONFLICT: phong ' + room + ' da bi dat khung ' + conflict.startHour + 'h-' + conflict.endHour + 'h');
  }
  const booking = { id: 'BK-' + (engineeredBookings.length + 1), room, startHour, endHour, seats };
  engineeredBookings.push(booking);
  return booking;
}

console.log('--- Phien ban co ky thuat (engineered) ---');
const attempts = [
  ['AL-301', 9, 11, 20, 30],
  ['AL-301', 10, 12, 15, 30],
  ['AL-301', 15, 13, -5, 30],
  ['AL-301', 11, 13, 25, 30],
];

for (const args of attempts) {
  try {
    const res = bookRoomEngineered(args[0], args[1], args[2], args[3], args[4]);
    console.log('THANH CONG:', res.id, res.room, res.startHour + 'h-' + res.endHour + 'h');
  } catch (err) {
    console.log('BI CHAN:', err.message);
  }
}
console.log('Tong lich hop le da luu:', engineeredBookings.length);</code></pre>
<div class="out">--- Phien ban tu phat (ad-hoc) ---
Dat 1 (hop le): OK
Dat 2 (trung gio!): OK
Dat 3 (gio nguoc, ghe am!): OK
Tong lich da luu (hong du lieu): 3
--- Phien ban co ky thuat (engineered) ---
THANH CONG: BK-1 AL-301 9h-11h
BI CHAN: ERR_CONFLICT: phong AL-301 da bi dat khung 9h-11h
BI CHAN: ERR_INVALID_TIME: khung gio phai trong 7..21 va startHour &lt; endHour
THANH CONG: BK-2 AL-301 11h-13h
Tong lich hop le da luu: 2</div>

<p>Đọc kỹ hai phần output đó. Cả hai hàm đều "chạy không báo lỗi cú pháp". Nhưng phiên bản tự phát vui vẻ lưu cả lịch đặt trùng 10h–12h lẫn lịch đi lùi 15h–13h với âm 5 chỗ ngồi! Phiên bản có kỹ thuật áp đúng đặc tả yêu cầu (MOOC 2) bằng <strong>defensive programming (lập trình phòng thủ)</strong> (MOOC 3), đồng thời vẫn cho phép đặt nối tiếp sát giờ 9h–11h và 11h–13h.</p>

<p><strong>Vì sao điều kiện trùng giờ <code>startHour &lt; b.endHour &amp;&amp; endHour &gt; b.startHour</code> dùng dấu <code>&lt;</code> mà không dùng <code>&lt;=</code>?</strong> Hãy coi mỗi lượt đặt phòng là một <strong>khoảng nửa mở</strong> <code>[startHour, endHour)</code>: lịch 9h–11h chiếm phòng từ đúng 9h cho tới <em>ngay sát trước</em> 11h, tức đúng 11h phòng đã trống cho nhóm tiếp theo. Hai khung giờ trùng nhau khi và chỉ khi lịch mới bắt đầu trước lúc lịch cũ kết thúc <em>và</em> kết thúc sau lúc lịch cũ bắt đầu:</p>
<table>
  <thead>
    <tr><th>Khung giờ đặt <code>[start, end)</code></th><th>9h–10h</th><th>10h–11h</th><th>11h–12h</th><th>12h–13h</th><th>Kiểm với lịch cũ <code>[9, 11)</code></th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Lịch đã lưu <code>[9, 11)</code></strong></td><td>■ Đã đặt</td><td>■ Đã đặt</td><td>· Trống</td><td>· Trống</td><td>Lưu thành <code>BK-1</code></td></tr>
    <tr><td><strong>Thử đặt <code>[10, 12)</code></strong></td><td>·</td><td><strong>✖ Trùng giờ</strong></td><td>■</td><td>·</td><td><code>10 &lt; 11 &amp;&amp; 12 &gt; 9</code> → <strong>true</strong> (bị chặn)</td></tr>
    <tr><td><strong>Thử đặt <code>[11, 13)</code></strong></td><td>·</td><td>·</td><td>■ Trống</td><td>■ Trống</td><td><code>11 &lt; 11 &amp;&amp; 13 &gt; 9</code> → <strong>false</strong> (hợp lệ)</td></tr>
  </tbody>
</table>
<p>Hãy xem chuyện gì xảy ra nếu ai đó sửa nhầm <code>&lt;</code> thành <code>&lt;=</code> (thành <code>startHour &lt;= b.endHour &amp;&amp; endHour &gt;= b.startHour</code>): với hai lịch nối tiếp <code>[9, 11)</code> và <code>[11, 13)</code>, phép so sánh <code>11 &lt;= 11</code> cho <strong>true</strong> và <code>13 &gt;= 9</code> cũng cho <strong>true</strong> — hàm sẽ báo nhầm là trùng giờ và chặn luôn lịch 11h–13h dù hai khung chỉ chạm nhau ở đúng đầu mút 11h!</p>

<p>Kỹ sư phần mềm cũng không dừng ở việc chạy thử bằng tay một lần. Ngày mai đồng đội sửa nhầm dấu <code>&lt;</code> thành <code>&lt;=</code> là lịch nối tiếp 11h–13h gãy ngay. Vì vậy ta khoá chặt quy tắc bằng <strong>automated unit tests (kiểm thử đơn vị tự động)</strong>. Node.js có sẵn mô-đun <code>node:test</code> không cần cài gì thêm:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 03-test-labflow.mjs — Unit test tu dong voi node:test (khong can cai goi ngoai)</span>
import test from 'node:test';
import assert from 'node:assert/strict';

function createLabBookingService(maxCapacity) {
  const bookings = [];
  return {
    book(room, startHour, endHour, seats) {
      if (startHour &lt; 7 || endHour &gt; 21 || startHour &gt;= endHour) {
        throw new Error('ERR_INVALID_TIME');
      }
      if (seats &lt;= 0 || seats &gt; maxCapacity) {
        throw new Error('ERR_INVALID_SEATS');
      }
      const conflict = bookings.find(
        (b) =&gt; b.room === room &amp;&amp; startHour &lt; b.endHour &amp;&amp; endHour &gt; b.startHour
      );
      if (conflict) {
        throw new Error('ERR_CONFLICT');
      }
      const booking = { id: 'BK-' + (bookings.length + 1), room, startHour, endHour, seats };
      bookings.push(booking);
      return booking;
    },
    count() {
      return bookings.length;
    },
  };
}

test('cho phep dat phong hop le va dat lien ke (9-11 va 11-13)', () =&gt; {
  const svc = createLabBookingService(30);
  const b1 = svc.book('AL-301', 9, 11, 20);
  const b2 = svc.book('AL-301', 11, 13, 30);
  assert.equal(b1.id, 'BK-1');
  assert.equal(b2.id, 'BK-2');
  assert.equal(svc.count(), 2);
});

test('chan dat trung khung gio cung phong', () =&gt; {
  const svc = createLabBookingService(30);
  svc.book('AL-301', 9, 11, 20);
  assert.throws(() =&gt; svc.book('AL-301', 10, 12, 10), /ERR_CONFLICT/);
  assert.equal(svc.count(), 1);
});

test('chan gia tri bien khong hop le (gio bang nhau, gio nguoc hoac vuot suc chua)', () =&gt; {
  const svc = createLabBookingService(30);
  assert.throws(() =&gt; svc.book('AL-301', 14, 14, 10), /ERR_INVALID_TIME/);
  assert.throws(() =&gt; svc.book('AL-301', 15, 13, 10), /ERR_INVALID_TIME/);
  assert.throws(() =&gt; svc.book('AL-301', 9, 11, 31), /ERR_INVALID_SEATS/);
});</code></pre>
<div class="out">✔ cho phep dat phong hop le va dat lien ke (9-11 va 11-13) (0.452875ms)
✔ chan dat trung khung gio cung phong (0.216791ms)
✔ chan gia tri bien khong hop le (gio bang nhau, gio nguoc hoac vuot suc chua) (0.093625ms)
ℹ tests 3
ℹ suites 0
ℹ pass 3
ℹ fail 0
ℹ cancelled 0
ℹ skipped 0
ℹ todo 0
ℹ duration_ms 61.121917</div>

<p>Và trước khi gõ dòng code đầu tiên, kỹ sư vẽ một mô hình ngắn để cả nhóm thống nhất <em>ai</em> dùng hệ thống và hệ thống làm <em>việc gì</em>. Dưới đây là đoạn mã <strong>PlantUML</strong> (công cụ vẽ sơ đồ UML từ văn bản) đầu tiên của bạn — dán vào trang <code>plantuml.com</code> là thấy hình ngay (Module 2 sẽ dạy kỹ từng ký hiệu UML):</p>
<pre><code class="language-text">@startuml
left to right direction
actor Student
actor LabAdmin

rectangle "LabFlow System" {
  usecase "Book Lab Room" as UC1
  usecase "Cancel Booking" as UC2
  usecase "Approve Special Request" as UC3
}

Student --&gt; UC1
Student --&gt; UC2
LabAdmin --&gt; UC3
@enduml</code></pre>
<p><strong>Chú thích nhanh 4 từ khoá PlantUML cho người mới:</strong></p>
<ul>
  <li><code>actor</code>: tác nhân — người dùng hoặc hệ thống bên ngoài tương tác với ứng dụng.</li>
  <li><code>rectangle "LabFlow System"</code>: khung ranh giới hệ thống — mọi chức năng nằm trong khung này thuộc về LabFlow.</li>
  <li><code>usecase "..." as UC1</code>: ca sử dụng — một việc cụ thể mà hệ thống làm cho người dùng (kèm tên gọi tắt <code>UC1</code> để nối mũi tên cho gọn).</li>
  <li><code>--&gt;</code>: mũi tên liên kết, đọc là "tác nhân này sử dụng chức năng này".</li>
</ul>
<p>Khi dán đoạn mã trên vào <code>plantuml.com</code>, hình kết quả sẽ gồm ba phần xếp từ trái sang phải (nhờ dòng <code>left to right direction</code>):</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bên trái (ngoài khung hệ thống)</div><div class="lz-nsub">Hai hình người que (stick figure) gắn nhãn <code>Student</code> và <code>LabAdmin</code> đứng bên ngoài đường viền.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chính giữa (trong khung chữ nhật "LabFlow System")</div><div class="lz-nsub">Một hình chữ nhật lớn bao quanh ba hình bầu dục xếp dọc: <code>Book Lab Room</code>, <code>Cancel Booking</code> và <code>Approve Special Request</code>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Các đường nối (<code>--&gt;</code>)</div><div class="lz-nsub">Hai mũi tên từ <code>Student</code> trỏ tới <code>Book Lab Room</code> và <code>Cancel Booking</code>; một mũi tên từ <code>LabAdmin</code> trỏ tới <code>Approve Special Request</code>.</div></div></div>
</div>

<h3>Trước khi vào SWE202c, bạn cần nền gì?</h3>
<p>Bạn không cần phải là lập trình viên nhiều năm kinh nghiệm mới học được môn này. Chỉ cần ba phần nền vừa sức:</p>
<ul>
  <li><strong>PRO192 — Lập trình hướng đối tượng với Java</strong> (môn tiên quyết chính thức trong FLM — xem lại tại <a href="/academy/courses/object-oriented-programming">PRO192 trên Academy</a>): bạn cần nhận ra lớp (class), thuộc tính (attribute), phương thức (method), đóng gói (encapsulation), kế thừa (inheritance) và giao diện (interface). MOOC 2 ánh xạ thẳng các khái niệm này sang sơ đồ lớp UML, còn MOOC 4 dựng các mẫu thiết kế (Design Patterns) ngay trên đó.</li>
  <li><strong>Git cơ bản</strong> (<code>clone</code>, <code>commit</code>, <code>branch</code>, <code>push</code>): MOOC 3 dạy về quản lý cấu hình (configuration management) và quản lý phiên bản, đồng thời dự án xuyên suốt của bạn nên lưu gọn bằng Git. Nếu chưa quen Git, bạn mở <a href="/courses/git/learn?lessonSlug=git-0-5-bat-dau-tai-day">Git &amp; GitHub — Bắt đầu tại đây (1/2)</a> học song song.</li>
  <li><strong>Đọc hiểu từ khoá tiếng Anh cơ bản:</strong> cả 4 MOOC trên Coursera đều giảng bằng tiếng Anh và đề thi TE/PE dùng thuật ngữ tiếng Anh. Nếu bạn yếu tiếng Anh, đừng lo — toàn bộ bài giảng trên cuongthai.com đều đặt nghĩa tiếng Việt ngay cạnh lần đầu thuật ngữ xuất hiện để bạn hiểu bản chất trước rồi mới gặp lại nó trên Coursera và phòng thi.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "SWE202c là môn lý thuyết toàn chữ, để sát ngày thi học thuộc slide là qua."</strong> Học vẹt gãy ở cả hai cửa. Bài thi TE (50 câu trắc nghiệm) được tùy biến từ bộ quiz của 4 MOOC — vì vậy những cặp dễ nhầm như <code>&lt;&lt;include&gt;&gt;</code> với <code>&lt;&lt;extend&gt;&gt;</code>, aggregation với composition, kiểm thử hộp trắng với hộp đen rất nên luyện kỹ vì quiz của MOOC 2 và MOOC 3 có đụng tới. Còn với bài thi PE (120 phút, tùy biến từ bài tập chuyên đề), bạn nên chuẩn bị tâm thế <em>tự tay làm ra sản phẩm</em> như vẽ sơ đồ UML, viết đặc tả use case, lập bảng test case, chọn mẫu thiết kế và đánh giá code. Hãy học như học nghề: vẽ thật, chạy thật, test thật từng bài.</p></div>

<h3>Học xong SWE202c bạn làm được gì — từ đồ án SWP391 tới kỳ OJT và nghề đầu tiên</h3>
<p>SWE202c là môn bản lề giúp bạn chuyển từ tâm thế "giải bài tập lập trình một mình" sang tư duy của một kỹ sư làm việc trong đội ngũ thật:</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Developer biết quy trình (Node.js / Java Spring Boot / Full-stack)</span><span class="v">Biết đọc đặc tả trước khi code, viết mã phòng thủ kèm unit test, và dùng Generative AI làm trợ lý có review thay vì copy-paste mù quáng.</span></div>
  <div class="kv"><span class="k">Junior Business Analyst (BA — Chuyên viên phân tích nghiệp vụ)</span><span class="v">Thu thập yêu cầu từ người dùng, tách yêu cầu chức năng và phi chức năng đo được, dựng Domain Model, sơ đồ Use Case và viết đặc tả rõ ràng.</span></div>
  <div class="kv"><span class="k">Junior QA / Software Tester (Kỹ sư kiểm thử)</span><span class="v">Thiết kế bộ test case có phương pháp bằng phân lớp tương đương, giá trị biên, bảng quyết định, độ phủ nhánh và tiêu chí chấp nhận UAT thay vì bấm thử mò mẫm.</span></div>
  <div class="kv"><span class="k">Junior Project Coordinator / Trưởng nhóm SWP391</span><span class="v">Biết chia việc bằng WBS, ước lượng khối lượng, theo dõi rủi ro và chạy sprint Scrum cho đồ án nhóm kỳ 5 mà không rơi vào cảnh thức trắng đêm ghép code.</span></div>
</div>

<h3>Tổ chức lớn thật đang áp dụng kỹ thuật phần mềm ra sao — và cái giá khi bỏ qua nó</h3>
<p>Kỹ thuật phần mềm không phải lý thuyết bày ra cho có môn học. Các tổ chức công nghệ và hàng không hàng đầu thế giới đều công khai bộ chuẩn của họ vì một lỗi phần mềm có thể đốt mất hàng trăm triệu đô la hoặc tính mạng con người:</p>
<ul>
  <li><strong>NASA (Cơ quan Hàng không Vũ trụ Hoa Kỳ):</strong> ban hành công khai bộ tiêu chuẩn <em>NASA Software Engineering Requirements</em> (<strong>NPR 7150.2</strong>), bắt buộc phân loại phần mềm theo mức rủi ro an toàn, truy vết từng yêu cầu (requirements traceability), review độc lập và kiểm định nghiêm ngặt cho mọi hệ thống bay.</li>
  <li><strong>Google:</strong> công bố công khai cách vận hành kỹ thuật trong cuốn <em>Software Engineering at Google</em> (Winters, Manshreck, Wright, 2020 — đọc miễn phí trên Abseil). Mọi thay đổi trước khi vào nhánh chính đều phải qua code review bắt buộc, bộ test tự động và quy chuẩn chung để hàng nghìn kỹ sư cùng bảo trì một kho mã suốt nhiều năm.</li>
  <li><strong>IEEE Computer Society:</strong> duy trì <strong>SWEBOK</strong> (<em>Guide to the Software Engineering Body of Knowledge</em> — Bộ tri thức chuẩn ngành kỹ thuật phần mềm), tài liệu tham chiếu quốc tế hệ thống hoá đầy đủ các mảng nghề nghiệp từ yêu cầu, thiết kế, hiện thực, kiểm thử tới chất lượng và quản lý dự án.</li>
  <li><strong>Các doanh nghiệp phần mềm và dịch vụ phần mềm quy mô lớn (như FPT Software):</strong> thường áp dụng khung đánh giá độ trưởng thành quy trình <strong>CMMI</strong> (5 mức từ Initial tới Optimizing), kết hợp các mô hình quy trình như <strong>V-model</strong> (quy trình mỗi pha làm có một pha kiểm thử tương ứng) hoặc <strong>Agile/Scrum</strong> để giữ chất lượng bàn giao ổn định ở quy mô nhiều đội ngũ.</li>
</ul>

<p><strong>Hai sự cố lịch sử có thật chứng minh vì sao bỏ qua kỷ luật kỹ thuật phải trả giá đắt:</strong></p>
<ul>
  <li><strong>Ariane 5 Flight 501 (04/06/1996, Cơ quan Vũ trụ châu Âu ESA):</strong> tên lửa phát nổ chỉ khoảng 37 giây sau khi đánh lửa động cơ chính. Báo cáo điều tra chính thức của Ủy ban Điều tra (do GS. Jacques-Louis Lions chủ trì, 1996) chỉ ra nguyên nhân: đội ngũ tái sử dụng mô-đun phần mềm dẫn đường từ tên lửa Ariane 4 mà không kiểm chứng lại giả định miền giá trị trên quỹ đạo nhanh hơn của Ariane 5. Một phép chuyển đổi từ số thực 64-bit sang số nguyên có dấu 16-bit bị tràn số mà không có khối bắt ngoại lệ bảo vệ — làm sập cả máy tính dẫn đường chính lẫn máy tính dự phòng chạy cùng đoạn mã đó.</li>
  <li><strong>Therac-25 (1985–1987):</strong> máy xạ trị điều khiển bằng máy tính đã gây quá liều phóng xạ nghiêm trọng cho bệnh nhân. Theo nghiên cứu của Nancy Leveson và Clark S. Turner (tạp chí <em>IEEE Computer</em>, 1993), các đời máy trước có khoá liên động phần cứng bảo vệ, còn Therac-25 gỡ bỏ khoá phần cứng và tin hoàn toàn vào phần mềm vốn mắc lỗi tranh chấp đồng thời (race condition) và thiếu phân tích an toàn, kiểm thử đầy đủ.</li>
</ul>

<div class="callout danger"><strong>Góc kẻ xấu trong kỷ nguyên GenAI:</strong> Thiếu kỷ luật kỹ thuật phần mềm giờ đây còn là mục tiêu tấn công trực tiếp. Kẻ tấn công khai thác hiện tượng <strong>package hallucination / slopsquatting (đầu cơ gói thư viện bị AI bịa tên)</strong>: khi LLM hay bịa ra tên một thư viện nghe rất thật nhưng chưa tồn tại, kẻ xấu đăng ký sẵn gói chứa mã độc đúng tên đó trên kho gói công cộng rồi chờ lập trình viên bất cẩn copy-paste lệnh cài đặt về máy. Một rủi ro thật khác xảy ra liên tục ở các công ty là nhân viên dán thẳng mã nguồn nội bộ, khoá API hoặc dữ liệu khách hàng vào chatbot AI công cộng làm rò rỉ bí mật kinh doanh. <strong>Cách phòng:</strong> luôn xem code AI là bản nháp chưa tin cậy, kiểm chứng tên gói trên kho chính thức, chạy test tự động, và tuyệt đối không đưa bí mật hay mã khách hàng lên AI công cộng (học sâu ở <a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d1-7-ai-rui-ro-chuyen-doi-so">Bài 1.7</a> và khoá <a href="/courses/ai-coding/learn?lessonSlug=ai-2-3-ao-giac">Coding with AI — Bài 2.3</a>).</div>

<h3>Bản đồ học: SWE202c nối với môn FPTU nào và khoá chuyên sâu /courses nào?</h3>
<p>Hãy xem SWE202c là "ngã tư trung tâm" của ngành Kỹ thuật phần mềm ở FPTU. Mỗi module trong môn này mở ra một môn chuyên ngành ở các kỳ sau và một khoá thực chiến chuyên sâu bên mục <code>/courses</code> trên cuongthai.com:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nền cần trước</span><span class="lz-v"><strong>PRO192</strong> (OOP Java) + <strong>Git &amp; GitHub</strong> cơ bản — lớp, đối tượng, giao diện, commit và nhánh.</span></div>
  <div class="lz-layer"><span class="lz-k">Trung tâm: SWE202c (Kỳ 3)</span><span class="lz-v">4 MOOC Coursera: GenAI xuyên SDLC (vòng đời phát triển phần mềm) · UML &amp; Yêu cầu · Quy trình, Hiện thực &amp; Kiểm thử · Thiết kế, QA &amp; Quản lý dự án.</span></div>
  <div class="lz-layer"><span class="lz-k">Môn Academy học sau</span><span class="lz-v"><strong>SWR302</strong> (Yêu cầu) · <strong>SWT301</strong> (Kiểm thử) · <strong>SWD392</strong> (Kiến trúc &amp; Thiết kế) · <strong>SWP391</strong> (Đồ án nhóm Kỳ 5).</span></div>
  <div class="lz-layer"><span class="lz-k">Khoá chuyên sâu /courses</span><span class="lz-v"><strong>Coding with AI</strong> · <strong>Agile Teamwork</strong> · <strong>Testing</strong> · <strong>Software Architecture</strong> · <strong>Git &amp; GitHub</strong> — thực hành sâu theo chuẩn đi làm.</span></div>
</div>

<table>
  <thead>
    <tr><th>Mảng kiến thức trong SWE202c</th><th>Môn Academy FPTU liên quan</th><th>Muốn học sâu đi làm: khoá /courses trên cuongthai.com</th></tr>
  </thead>
  <tbody>
    <tr><td>Nền trước khi vào môn</td><td><a href="/academy/courses/object-oriented-programming">PRO192 — OOP với Java</a></td><td><a href="/courses/git/learn?lessonSlug=git-0-5-bat-dau-tai-day">Git &amp; GitHub — Bắt đầu tại đây (1/2)</a></td></tr>
    <tr><td>MOOC 1 — GenAI xuyên SDLC</td><td>Dùng xuyên suốt mọi môn lập trình sau</td><td><a href="/courses/ai-coding/learn?lessonSlug=ai-0-8-bat-dau-tai-day">Coding with AI — Bắt đầu tại đây (1/2)</a></td></tr>
    <tr><td>MOOC 2 — Yêu cầu &amp; UML</td><td><a href="/academy/courses/software-requirements">SWR302 — Yêu cầu phần mềm</a></td><td><a href="/courses/agile-teamwork/learn?lessonSlug=agl-2-1-ticket">Agile Teamwork — Viết ticket ai cũng làm được</a> · <a href="/courses/software-architecture/learn?lessonSlug=swarch-2-2-so-do-ma">Software Architecture — Sơ đồ dạng code (PlantUML)</a></td></tr>
    <tr><td>MOOC 3 — Quy trình, Code &amp; Kiểm thử</td><td><a href="/academy/courses/software-testing">SWT301 — Kiểm thử phần mềm</a></td><td><a href="/courses/testing/learn?lessonSlug=tst-0-8-bat-dau-tai-day">Testing — Bắt đầu tại đây (1/2)</a> · <a href="/courses/agile-teamwork/learn?lessonSlug=agl-0-8-bat-dau-tai-day">Agile Teamwork — Bắt đầu tại đây (1/2)</a></td></tr>
    <tr><td>MOOC 4 — Thiết kế &amp; Quản lý dự án</td><td><a href="/academy/courses/software-architecture-and-design">SWD392 — Kiến trúc &amp; thiết kế phần mềm</a></td><td><a href="/courses/software-architecture/learn?lessonSlug=swarch-0-8-bat-dau-tai-day">Software Architecture — Bắt đầu tại đây (1/2)</a></td></tr>
    <tr><td>Áp dụng trọn vẹn vào sản phẩm</td><td><a href="/academy/courses/software-development-project">SWP391 — Đồ án phát triển phần mềm</a></td><td><a href="/courses/agile-teamwork/learn?lessonSlug=agl-9-2-thuc-hien">Agile Teamwork — Công việc hằng ngày: PR, review, standup</a></td></tr>
  </tbody>
</table>

<h3>SWE202c ở FPTU học và tính điểm thế nào? (Đúng giáo trình FLM sylID 13769)</h3>
<p>Theo syllabus chính thức trên FLM (<strong>sylID 13769</strong>, Quyết định <strong>1318/QĐ-ĐHFPT</strong> ngày 27/11/2025), SWE202c là môn <strong>3 tín chỉ</strong> học qua Coursera với tổng <strong>150 giờ học</strong>: 82 giờ online (Coursera), 3 giờ offline (giới thiệu và trao đổi trực tiếp), 1 giờ thi lý thuyết (TE), 2 giờ thi thực hành (PE) và 62 giờ tự học.</p>

<table>
  <thead>
    <tr><th>MOOC trên Coursera</th><th>Đơn vị / Giảng viên</th><th>Buổi học FLM</th><th>CLO</th><th>Chương tương ứng trên cuongthai.com</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>MOOC 1:</strong> Generative AI in Software Development</td><td>Amazon</td><td>Buổi 1–3</td><td>CLO1</td><td><a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d1-3-sdlc-tu-so-0">Module 1 — SDLC &amp; GenAI</a> (1.3–1.9)</td></tr>
    <tr><td><strong>MOOC 2:</strong> Software Engineering: Modeling Software Systems using UML</td><td>Kenneth W. T. Leung (HKUST)</td><td>Buổi 4–6</td><td>CLO2</td><td><a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d2-4-mo-hinh-hoa-uml">Module 2 — Mô hình hoá UML</a> (2.4–2.12)</td></tr>
    <tr><td><strong>MOOC 3:</strong> Software Engineering: Implementation and Testing</td><td>Kenneth W. T. Leung (HKUST)</td><td>Buổi 7–9</td><td>CLO3</td><td><a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d3-3-quy-trinh-scrum">Module 3 — Chất lượng, Hiện thực &amp; Kiểm thử</a> (3.3–3.10)</td></tr>
    <tr><td><strong>MOOC 4:</strong> Software Engineering: Software Design and Project Management</td><td>Kenneth W. T. Leung (HKUST)</td><td>Buổi 10–12</td><td>CLO4</td><td><a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d4-1-phan-tich-thiet-ke">Module 4 — Thiết kế &amp; Quản lý dự án</a> (4.1–4.8)</td></tr>
  </tbody>
</table>

<p><strong>Cơ cấu đánh giá và điều kiện qua môn chính xác (FLM sylID 13769):</strong></p>
<ul>
  <li><strong>Điều kiện dự thi:</strong> BẮT BUỘC hoàn thành các MOOC trên Coursera mới được phép đi thi cuối kỳ.</li>
  <li><strong>TE — Theory Exam (Thi lý thuyết, 50%):</strong> 60 phút, 50 câu trắc nghiệm chấm máy; mỗi module của các MOOC đóng góp 2–3 câu, tùy biến từ bộ quiz của chuyên đề Coursera.</li>
  <li><strong>PE — Practical Exam (Thi thực hành, 50%):</strong> 120 phút, 5 câu tự luận/thực hành do hội đồng (Exam Board) chấm, tùy biến từ các bài tập của chuyên đề Coursera.</li>
  <li><strong>Bonus (Điểm cộng +1):</strong> được cộng 1 điểm vào tổng kết nếu hoàn thành tất cả các MOOC <em>trước hạn</em> quy định.</li>
  <li><strong>Công thức điểm tổng kết (FR — Final Result):</strong> <code>FR = min(10, TE * 0.5 + PE * 0.5 + bonus)</code>.</li>
  <li><strong>Điều kiện qua môn:</strong> phải thoả ĐỒNG THỜI cả ba điều kiện: <code>TE &gt;= 4</code> VÀ <code>PE &gt;= 4</code> VÀ <code>FR &gt;= 5</code>.</li>
</ul>

<p>Hãy chạy thử một đoạn Node.js nhỏ mô phỏng đúng công thức trên với 4 tình huống sinh viên thật — nhìn kỹ bạn An và bạn Bình để tránh rơi vào bẫy điểm liệt:</p>
<pre><code class="language-javascript"><span class="tok-comment">// 01-tinh-diem-swe202c.mjs — Kiểm tra công thức qua môn SWE202c (FLM sylID 13769)</span>
function evaluateSwe202c(student) {
  if (!student.moocDone) {
    return { status: 'NOT_ELIGIBLE', fr: 0, reason: 'Chua xong 4 MOOC Coursera -&gt; cam thi' };
  }
  const bonus = student.moocOnTime ? 1 : 0;
  const raw = student.te * 0.5 + student.pe * 0.5 + bonus;
  const fr = Math.min(10, Math.round(raw * 100) / 100);
  const pass = student.te &gt;= 4 &amp;&amp; student.pe &gt;= 4 &amp;&amp; fr &gt;= 5;
  let reason = 'Dat ca 3 dieu kien (TE&gt;=4, PE&gt;=4, FR&gt;=5)';
  if (student.te &lt; 4) reason = 'Liet TE (&lt; 4.0)';
  else if (student.pe &lt; 4) reason = 'Liet PE (&lt; 4.0)';
  else if (fr &lt; 5) reason = 'FR &lt; 5.0 (thieu diem tong ket)';
  return { status: pass ? 'PASS' : 'FAIL', fr, bonus, reason };
}

const cases = [
  { name: 'An (xong 4 MOOC som, TE=4.0, PE=4.0)', moocDone: true, moocOnTime: true, te: 4.0, pe: 4.0 },
  { name: 'Binh (xong som, TE=8.0, PE=3.5)', moocDone: true, moocOnTime: true, te: 8.0, pe: 3.5 },
  { name: 'Chi (tre han MOOC, TE=4.5, PE=4.5)', moocDone: true, moocOnTime: false, te: 4.5, pe: 4.5 },
  { name: 'Dung (chua xong MOOC 4)', moocDone: false, moocOnTime: false, te: 0, pe: 0 },
];

for (const c of cases) {
  const res = evaluateSwe202c(c);
  console.log(c.name + ' =&gt; ' + res.status + ' | FR=' + res.fr + ' | ' + res.reason);
}</code></pre>
<div class="out">An (xong 4 MOOC som, TE=4.0, PE=4.0) =&gt; PASS | FR=5 | Dat ca 3 dieu kien (TE&gt;=4, PE&gt;=4, FR&gt;=5)
Binh (xong som, TE=8.0, PE=3.5) =&gt; FAIL | FR=6.75 | Liet PE (&lt; 4.0)
Chi (tre han MOOC, TE=4.5, PE=4.5) =&gt; FAIL | FR=4.5 | FR &lt; 5.0 (thieu diem tong ket)
Dung (chua xong MOOC 4) =&gt; NOT_ELIGIBLE | FR=0 | Chua xong 4 MOOC Coursera -&gt; cam thi</div>

<p>Hai bài học đập ngay vào mắt từ kết quả chạy thật: thứ nhất, <strong>xong 4 MOOC trước hạn để lấy Bonus +1 cực kỳ đáng giá</strong> — bạn An chỉ đạt đúng 4.0 TE và 4.0 PE vẫn ĐẬU nhờ +1 nâng FR lên 5.0, trong khi bạn Chi điểm thi cao hơn (4.5 và 4.5) nhưng trễ hạn MOOC nên rớt ở FR = 4.5. Thứ hai, <strong>không được bỏ bê bất kỳ đầu điểm nào</strong> — bạn Bình đạt tới 8.0 TE và FR = 6.75 nhưng vẫn RỚT vì PE = 3.5 dưới sàn 4.0.</p>

<p>Để không bị ngợp tiếng Anh trên Coursera, hãy chạy đều nhịp học 4 bước này cho mỗi buổi:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc bài song ngữ ở đây trước</span><span class="lz-d">Hiểu bản chất bằng tiếng Việt, nắm cặp thuật ngữ Anh–Việt và chạy thử ví dụ trên cuongthai.com trước khi mở Coursera.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Học MOOC Coursera đúng tiến độ</span><span class="lz-d">Xem video bật phụ đề tiếng Anh (tốc độ 1.25x) và làm xong quiz từng module sớm để chắc chắn giữ Bonus +1.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Làm Lab, Mốc dự án và Quiz chương</span><span class="lz-d">Áp kiến thức vừa học vào chính đề tài dự án của bạn (vẽ UML, viết code phòng thủ, test, mẫu thiết kế) rồi kiểm lại bằng 8 câu quiz.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Luyện đề TE và PE tại Phòng thi</span><span class="lz-d">Ôn chương T.1–T.4 và luyện bộ đề gốc tại <a href="/exam?course=SWE202c">Phòng thi SWE202c</a> để quen áp lực 60 phút TE và 120 phút PE.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Để tuần cuối chạy nước rút cả 4 MOOC Coursera một thể."</strong> Dồn 4 MOOC vào phút chót gây liền ba tai hoạ: dễ trễ hạn mất trắng Bonus +1 (hoặc tệ hơn là chưa xong MOOC bị cấm thi); bấm chọn bừa qua quiz nên không nhớ gì khi 50 câu TE hỏi lại chính các ý đó; và bước vào phòng thi PE 120 phút trong trạng thái tay chưa từng tự vẽ sơ đồ hay lập bảng test case nào.</p></div>

<h3>Dự án xuyên suốt khoá học — chọn một đề tài và đi trọn vòng đời phần mềm</h3>
<p>Đọc rời rạc từng bài sẽ rất nhanh quên. Trong suốt SWE202c, bạn chọn <strong>một đề tài hệ thống</strong> ngay hôm nay rồi tự tay xây dựng nó lớn dần qua 4 Mốc dự án ở cuối 4 chương:</p>
<ul>
  <li><strong>Mốc dự án 1 (<a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d1-8-lab">Bài 1.8</a>):</strong> viết mô tả ngắn một tính năng cốt lõi và dùng GenAI dựng trọn vòng kèm bản review của chính bạn và test chạy xanh.</li>
  <li><strong>Mốc dự án 2 (<a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d2-11-lab">Bài 2.11</a>):</strong> hoàn thiện bộ mô hình UML — Domain Model, Use Case Diagram, Use Case Specification, Class Diagram và các yêu cầu phi chức năng (NFR) đo được.</li>
  <li><strong>Mốc dự án 3 (<a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d3-9-lab">Bài 3.9</a>):</strong> hiện thực quy tắc nghiệp vụ cốt lõi bằng lập trình phòng thủ, thiết kế bộ kiểm thử hộp trắng (độ phủ nhánh) và hộp đen (phân lớp tương đương, giá trị biên).</li>
  <li><strong>Mốc dự án 4 (<a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d4-7-lab">Bài 4.7</a>):</strong> vẽ sơ đồ tuần tự (Sequence) và máy trạng thái (State Machine), áp dụng Design Pattern, lập bảng WBS/ước lượng/rủi ro và tự bảo vệ thiết kế.</li>
</ul>

<p>Hãy chọn một trong <strong>6 đề tài gợi ý</strong> bên dưới — hoặc điền đề tài riêng của bạn vào ô tự chọn:</p>
<table>
  <thead>
    <tr><th>#</th><th>Đề tài gợi ý</th><th>Các vai trò chính (Actor)</th><th>Bài toán kỹ thuật bạn sẽ được luyện</th></tr>
  </thead>
  <tbody>
    <tr><td>1</td><td><strong>LabFlow</strong> — Hệ thống đặt phòng lab &amp; mượn thiết bị FPTU <em>(ví dụ mẫu xuyên khoá)</em></td><td>Sinh viên, Giảng viên, Quản lý Lab</td><td>Chống đặt trùng khung giờ, vòng đời mượn/trả thiết bị, quy trình duyệt yêu cầu</td></tr>
    <tr><td>2</td><td><strong>CampusLib</strong> — Hệ thống quản lý thư viện trường đại học</td><td>Bạn đọc, Thủ thư, Quản trị viên</td><td>Giới hạn mượn/trả, hàng đợi đặt trước sách, tính phạt quá hạn, đặt phòng tự học</td></tr>
    <tr><td>3</td><td><strong>CineBook</strong> — Hệ thống đặt vé xem phim trực tuyến</td><td>Khách hàng, Nhân viên quầy, Quản lý</td><td>Máy trạng thái giữ ghế có thời hạn, luật tính giá &amp; mã giảm giá, ca biên huỷ vé</td></tr>
    <tr><td>4</td><td><strong>DormCare</strong> — Quản lý ký túc xá &amp; báo sửa chữa sự cố</td><td>Sinh viên nội trú, Kỹ thuật viên, Quản lý KTX</td><td>Phân bổ phòng, vòng đời phiếu sự cố (Mới → Phân công → Đã sửa → Nghiệm thu), chỉ tiêu SLA (Service Level Agreement — cam kết thời gian xử lý)</td></tr>
    <tr><td>5</td><td><strong>ClubHub</strong> — Quản lý câu lạc bộ &amp; sự kiện sinh viên</td><td>Sinh viên, Chủ nhiệm CLB, Phòng CTSV</td><td>Giới hạn sĩ số đăng ký sự kiện, check-in điểm danh, luồng duyệt ngân sách</td></tr>
    <tr><td>6</td><td><strong>ClinicQueue</strong> — Đặt lịch khám phòng khám đa khoa</td><td>Bệnh nhân, Bác sĩ, Lễ tân</td><td>Chia khung giờ khám theo bác sĩ, chuyển trạng thái lượt khám, chính sách đổi/huỷ lịch</td></tr>
    <tr><td>7</td><td><strong>Ô tự chọn (Đề tài riêng của bạn)</strong></td><td>Tối thiểu 2 vai trò khác nhau</td><td>Bạn có thể mang đề tài chuẩn bị cho SWP391 hoặc web cá nhân vào làm, miễn thoả 3 điều kiện: (a) có ít nhất 2 vai trò người dùng, (b) có ít nhất 1 thực thể có nhiều trạng thái vòng đời, và (c) có ít nhất 3 quy tắc nghiệp vụ kiểm thử được.</td></tr>
  </tbody>
</table>
<div class="callout ok"><strong>Việc cần làm trước khi sang chương sau:</strong> chọn ngay một trong sáu đề tài gợi ý trên hoặc viết 3 dòng mô tả đề tài tự chọn (tên hệ thống, các vai trò, 3 chức năng cốt lõi). <strong>Hãy đăng ký đề tài dự án cuối khoá của bạn ngay bên dưới trước khi bước sang Module 1.</strong></div>

<h3>Ở công ty làm thế nào</h3>
<p>Khi bạn bước vào kỳ OJT ở FPT Software hay đi làm tại một công ty làm sản phẩm, không ai đưa một màn hình trống rồi bảo "em thích code sao thì code". Một tính năng thực tế đi qua đúng 4 trụ cột bạn sắp học trong SWE202c:</p>
<ol>
  <li>BA hoặc Product Owner biến nhu cầu khách hàng thành một ticket (phiếu giao việc) có mô tả rõ và tiêu chí chấp nhận (acceptance criteria) đo được (MOOC 2).</li>
  <li>Nhóm dev thống nhất nhanh sơ đồ (class, sequence hoặc state machine) và <strong>API contract</strong> (hợp đồng API — thoả thuận trước về đường dẫn, dữ liệu gửi lên và trả về giữa frontend và backend) trước khi code để hai bên không lệch pha nhau (MOOC 2 &amp; MOOC 4).</li>
  <li>Bạn tách một nhánh Git riêng, dùng trợ lý AI đúng chính sách bảo mật công ty, viết code có kiểm tra đầu vào phòng thủ và viết unit test tự động (MOOC 1 &amp; MOOC 3).</li>
  <li>Bạn mở <strong>Pull Request</strong> (yêu cầu gộp nhánh code để đồng đội kiểm duyệt): hệ thống <strong>CI</strong> (Continuous Integration — tự động chạy test mỗi lần đẩy code) chạy toàn bộ bộ test, rồi một anh/chị senior review logic, cách đặt tên và các ca biên trước khi merge (gộp vào nhánh chính) (MOOC 3 &amp; MOOC 4).</li>
  <li>Cả nhóm theo dõi tiến độ sprint và báo sớm rủi ro thay vì im lặng tới sát hạn bàn giao mới vỡ trận (MOOC 4).</li>
</ol>
<div class="note-ct"><strong>Ghi chú dự án thật (cuongthai.com):</strong> Khi phát triển các tính năng trên cuongthai.com — từ lưu tiến độ bài học cho tới Phòng thi — hướng tiếp cận và mục tiêu kỹ thuật cần hướng tới chính là vòng lặp này: chốt mô hình dữ liệu rõ trước, kiểm tra đầu vào phòng thủ ở API, hướng tới chạy kiểm tra tự động trước khi triển khai và viết test hồi quy (regression test — bài test giữ lại để lỗi cũ không tái phát) cho những lỗi dễ lặp lại.</div>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Khi phỏng vấn thực tập OJT hoặc vị trí Fresher, nhà tuyển dụng hiếm khi bắt bạn đọc thuộc năm tháng trong sách; họ hỏi để xem bạn đã có thói quen kỹ sư chưa:</p>
<ul>
  <li><strong>Câu 1: "Theo em, lập trình khác kỹ thuật phần mềm ở điểm nào?"</strong><br><em>Khung trả lời ngắn gọn:</em> "Lập trình là viết mã đúng cú pháp để máy giải một bài toán đã rõ. Kỹ thuật phần mềm bao phủ cả vòng đời để nhiều người có thể xây và bảo trì hệ thống lâu dài: làm rõ yêu cầu, mô hình hoá trước khi code, lập trình phòng thủ kèm test tự động, review mã và quản lý phạm vi lẫn rủi ro."</li>
  <li><strong>Câu 2: "Khi làm đồ án nhóm ở trường, nhóm em làm gì để tránh vỡ trận đêm trước khi chấm?"</strong><br><em>Khung trả lời ngắn gọn:</em> "Nhóm em chốt mô hình dữ liệu và hợp đồng API trước khi chia việc, tách tính năng thành từng đầu việc nhỏ trên bảng việc, làm trên nhánh Git riêng có review Pull Request và viết test tự động cho các luật nghiệp vụ dễ hỏng như chống trùng lịch để ghép code không bị vỡ."</li>
  <li><strong>Câu 3: "Em có dùng AI (Copilot, ChatGPT, Claude) lúc code không? Làm sao em chắc chắn code AI viết không có lỗi?"</strong><br><em>Khung trả lời ngắn gọn:</em> "Có, em dùng AI để dựng khung nhanh, gợi ý ca biên và giải thích lỗi lạ — nhưng tuyệt đối không dán bí mật hay mã nguồn khách hàng lên công cụ công cộng. Em coi code AI như bản nháp của đồng đội mới: đọc lại từng dòng, kiểm gói thư viện có tồn tại thật không, tự chạy unit test với ca biên và đảm bảo mình giải thích được toàn bộ đoạn code đó."</li>
</ul>

<h3>🎯 Đề thi hay hỏi</h3>
<p><em>Lưu ý trung thực:</em> Đề thi thật không bị lộ; các câu dưới đây mô phỏng phong cách câu hỏi tình huống của đề TE (suy từ cấu trúc quiz của 4 MOOC) và hướng chuẩn bị cho bài PE (suy từ bài tập chuyên đề Coursera). Để luyện bộ đề gốc, hãy vào <a href="/exam?course=SWE202c">Phòng thi SWE202c</a>.</p>
<ol>
  <li><strong>Câu mẫu kiểu TE 1 (Quy chế tính điểm FLM):</strong> Một sinh viên hoàn thành cả 4 MOOC Coursera trước hạn (được Bonus +1), thi được <code>TE = 7.5</code> và <code>PE = 3.5</code>. Kết quả môn SWE202c của bạn đó là gì?<br>
  A. Đậu vì FR = 6.5 &gt;= 5.0 &nbsp;|&nbsp; B. Đậu vì TE &gt;= 4 và FR &gt;= 5 &nbsp;|&nbsp; C. Rớt vì điểm PE &lt; 4.0 &nbsp;|&nbsp; D. Không đủ điều kiện dự thi.<br>
  <strong>Đáp án: C.</strong> Dù <code>FR = 7.5*0.5 + 3.5*0.5 + 1 = 6.5</code> lớn hơn 5.0, môn học đòi hỏi thoả <em>cả ba</em> điều kiện: <code>TE &gt;= 4</code>, <code>PE &gt;= 4</code> và <code>FR &gt;= 5</code>. Phương án A là cái bẫy quen thuộc khi chỉ nhìn tổng điểm FR mà quên điểm liệt PE.</li>
  <li><strong>Câu mẫu kiểu TE 2 (Lịch sử ngành):</strong> Sự kiện lịch sử nào đã phổ biến tên gọi "software engineering" (kỹ thuật phần mềm) trước tình trạng "software crisis" (dự án lớn trễ hạn, vượt chi phí, đầy lỗi)?<br>
  A. Ký Tuyên ngôn Agile năm 2001 &nbsp;|&nbsp; B. Hội nghị NATO về Software Engineering năm 1968 tại Garmisch (Đức) &nbsp;|&nbsp; C. Tổ chức OMG chuẩn hoá UML 1.1 năm 1997 &nbsp;|&nbsp; D. Xuất bản sách Design Patterns của GoF năm 1994.<br>
  <strong>Đáp án: B.</strong> Hội nghị NATO tháng 10/1968 là mốc đặt tên và báo động khủng hoảng phần mềm. Phương án A (2001) diễn ra hơn ba thập kỷ sau để phản ứng với các quy trình giấy tờ quá nặng.</li>
  <li><strong>Câu mẫu kiểu TE 3 (Lịch sử mô hình quy trình):</strong> Phát biểu nào đúng về bài báo <em>"Managing the Development of Large Software Systems"</em> năm 1970 của Winston Royce?<br>
  A. Royce khuyên chỉ nên chạy từng pha đúng một lượt và cấm quay lại pha trước &nbsp;|&nbsp; B. Bài báo giới thiệu sơ đồ lớp UML &nbsp;|&nbsp; C. Dù thường bị gán là nguồn gốc mô hình thác nước, chính Royce cảnh báo làm một lượt không quay vòng phản hồi là rất rủi ro &nbsp;|&nbsp; D. Bài báo khai sinh khung làm việc Scrum.<br>
  <strong>Đáp án: C.</strong> Rất nhiều người mắc bẫy chọn A vì nhớ mang máng Royce gắn với thác nước, quên mất ông đã chỉ rõ cần vòng lặp phản hồi và làm mẫu thử sớm.</li>
  <li><strong>Câu mẫu kiểu TE 4 (Bài học từ sự cố thật):</strong> Nguyên nhân kỹ thuật chính dẫn đến sự cố tên lửa Ariane 5 Flight 501 năm 1996 là gì?<br>
  A. Mất nguồn điện phần cứng &nbsp;|&nbsp; B. Tái sử dụng phần mềm từ Ariane 4 mà không kiểm lại giả định miền giá trị mới cho Ariane 5, để phép ép số thực 64-bit sang số nguyên 16-bit tràn số mà không có xử lý ngoại lệ bảo vệ &nbsp;|&nbsp; C. Dùng Scrum thay vì thác nước &nbsp;|&nbsp; D. Bị tấn công SQL injection từ trạm mặt đất.<br>
  <strong>Đáp án: B.</strong> Tái sử dụng code cũ vẫn bắt buộc kiểm tra lại yêu cầu, dải giá trị đầu vào, lập trình phòng thủ và kiểm thử hệ thống trong ngữ cảnh mới.</li>
</ol>
<p><strong>Chuẩn bị tư duy cho 5 câu PE (120 phút):</strong> dựa theo bài tập của 4 MOOC Coursera, bạn nên chuẩn bị sẵn kỹ năng thực hành thay vì học thuộc định nghĩa — gồm vẽ sơ đồ Use Case / Class Diagram từ mô tả bài toán, viết đặc tả Use Case, lập bảng test case hộp đen/hộp trắng, nhận diện hoặc áp dụng mẫu thiết kế / sơ đồ máy trạng thái, và viết prompt hay đánh giá mã do GenAI sinh ra. Mọi Mốc dự án cuối 4 chương đều luyện thẳng các kỹ năng này, và <a href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d5-2-on-pe">Bài T.2</a> sẽ hướng dẫn chiến thuật chia 120 phút cho từng dạng câu.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<ol>
  <li>Mở terminal (Terminal trên Mac hoặc VS Code Terminal trên Windows), gõ <code>node -v</code> để xác nhận máy đã có Node.js. Tạo một thư mục học tên <code>swe202c-practice</code>.</li>
  <li>Chép đoạn mã <code>01-tinh-diem-swe202c.mjs</code> ở trên vào thư mục đó, thêm dòng thứ 5 với <em>mục tiêu điểm TE/PE và kế hoạch Bonus</em> của chính bạn rồi chạy <code>node 01-tinh-diem-swe202c.mjs</code>.</li>
  <li>Chép tiếp <code>03-test-labflow.mjs</code> vào cùng thư mục và chạy <code>node --test 03-test-labflow.mjs</code>. Sau đó tự viết thêm ca kiểm thử thứ 4 xác nhận việc đặt phòng <code>AL-301</code> với <code>seats = 0</code> phải ném lỗi <code>ERR_INVALID_SEATS</code>, rồi chạy lại cho tới khi thấy <code>pass 4</code>.</li>
  <li>Chép đoạn mã PlantUML ở trên, mở trang <code>plantuml.com/plantuml</code> trên trình duyệt, dán vào xem sơ đồ hiện lên, rồi thử thêm 1 use case mới (ví dụ <code>View Room Schedule</code> nối với <code>Student</code>).</li>
  <li>Chốt chọn 1 đề tài dự án xuyên suốt từ bảng 6 gợi ý (hoặc viết 3 dòng cho ô tự chọn) và ghi ra lịch hoàn thành 4 MOOC trước hạn Bonus của kỳ này.</li>
</ol>
<p><strong>Đạt khi:</strong> terminal máy bạn in <code>pass 4</code> / <code>fail 0</code> từ lệnh <code>node --test</code>, trình duyệt hiển thị sơ đồ PlantUML mới với đủ 4 use case, và bạn đã ghi lại xong tên đề tài dự án xuyên suốt cùng 4 mốc hạn hoàn thành MOOC.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Software Engineering (Kỹ thuật phần mềm)</span><span class="v">Ứng dụng có kỷ luật các phương pháp yêu cầu, mô hình hoá, thiết kế, lập trình, kiểm thử, QA và quản lý để tạo phần mềm tin cậy, bảo trì được theo nhóm.</span></div>
  <div class="kv"><span class="k">Software Crisis (Khủng hoảng phần mềm)</span><span class="v">Thực trạng cuối thập niên 1960 (Hội nghị NATO 1968) khi các dự án phần mềm lớn liên tục trễ hạn, vượt ngân sách và đầy lỗi vì code tự phát.</span></div>
  <div class="kv"><span class="k">SDLC — Software Development Life Cycle (Vòng đời phát triển phần mềm)</span><span class="v">Chuỗi giai đoạn có cấu trúc mà phần mềm đi qua: yêu cầu, thiết kế, hiện thực, kiểm thử, triển khai và bảo trì.</span></div>
  <div class="kv"><span class="k">UML — Unified Modeling Language (Ngôn ngữ mô hình hoá thống nhất)</span><span class="v">Ngôn ngữ trực quan chuẩn OMG (1997; bản hiện hành 2.5.1) để vẽ bản vẽ phần mềm như use case, class, sequence và state machine diagram.</span></div>
  <div class="kv"><span class="k">Agile Manifesto (Tuyên ngôn Agile)</span><span class="v">Tuyên ngôn tháng 02/2001 gồm 4 giá trị và 12 nguyên lý ưu tiên phần mềm chạy được, cộng tác và thích ứng thay đổi hơn thủ tục giấy tờ cứng nhắc.</span></div>
  <div class="kv"><span class="k">Defensive Programming (Lập trình phòng thủ)</span><span class="v">Viết mã kiểm tra rõ ràng đầu vào, bất biến và xử lý lỗi có kiểm soát để trạng thái sai bị chặn sớm thay vì âm thầm làm hỏng dữ liệu.</span></div>
  <div class="kv"><span class="k">Unit Testing (Kiểm thử đơn vị)</span><span class="v">Các bài test tự động kiểm tra từng hàm hoặc lớp riêng lẻ đối chiếu với kết quả mong đợi và các ca lỗi ở giá trị biên.</span></div>
  <div class="kv"><span class="k">Package Hallucination / Slopsquatting (Đầu cơ gói bị AI bịa tên)</span><span class="v">Kiểu tấn công chuỗi cung ứng khi kẻ xấu đăng ký sẵn gói mã độc mang đúng tên thư viện không có thật mà LLM hay bịa ra để lừa lập trình viên cài đặt.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kỹ thuật phần mềm là "lập trình tích hợp theo chiều thời gian": bổ sung yêu cầu, mô hình hoá, lập trình phòng thủ, kiểm thử tự động, QA và quản lý dự án để sản phẩm sống sót vượt quá một người và một cuối tuần.</li>
  <li>Bảy cột mốc định hình nội dung môn học: Hội nghị NATO 1968 ("khủng hoảng phần mềm"), Royce 1970, mô hình xoắn ốc Boehm (1986/1988), GoF Design Patterns (1994), UML (OMG 1997 / 2.5.1), Agile Manifesto (2001) &amp; Scrum Guide (2020), và trợ lý GenAI (từ 2021).</li>
  <li>Không nhầm kỹ thuật phần mềm với lập trình đơn thuần, khoa học máy tính hay chỉ quản lý dự án — SWE ghép tất cả lại để xây hệ thống tin cậy như cách NASA, Google và các doanh nghiệp phần mềm lớn vận hành.</li>
  <li>SWE202c gồm 4 MOOC Coursera (Amazon GenAI + 3 khoá SE của HKUST) trải 12 buổi và 4 CLO; điều kiện qua môn là xong các MOOC cùng <code>TE &gt;= 4</code>, <code>PE &gt;= 4</code> và <code>FR &gt;= 5</code>, kèm Bonus +1 cực kỳ quan trọng khi xong toàn bộ MOOC trước hạn.</li>
  <li>SWE202c đứng trên nền PRO192 và Git cơ bản, đồng thời mở cửa sang SWR302, SWT301, SWD392, SWP391 và 5 khoá thực chiến chuyên sâu bên mục /courses trên cuongthai.com.</li>
  <li>Chốt ngay đề tài dự án xuyên suốt (từ 6 gợi ý hoặc ô tự chọn) để mỗi Mốc dự án cuối chương bồi đắp thành một sản phẩm hoàn chỉnh đưa vào CV và tự tin bước vào SWP391 / OJT.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://www.coursera.org/learn/generative-ai-in-software-development" target="_blank" rel="noopener">
  <span class="lc-ico">🤖</span>
  <span class="lc-body"><span class="lc-title">MOOC 1 — Generative AI in Software Development (Amazon, Coursera)</span><span class="lc-sub">Khoá Coursera chính thức cho Buổi 1–3 (CLO1): dùng LLM xuyên vòng đời từ phân tích yêu cầu, sinh code, viết test, gỡ lỗi tới chuyển đổi số.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/software-engineering-modeling-software-systems-using-uml" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">MOOC 2 — Software Engineering: Modeling Software Systems using UML (HKUST, Coursera)</span><span class="lc-sub">Khoá Coursera chính thức cho Buổi 4–6 (CLO2): nhập môn UML, sơ đồ lớp, quan hệ giữa các lớp, domain model, use case, đặc tả và NFR.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/software-engineering-implementation-and-testing" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">MOOC 3 — Software Engineering: Implementation and Testing (HKUST, Coursera)</span><span class="lc-sub">Khoá Coursera chính thức cho Buổi 7–9 (CLO3): quy trình phát triển, lập trình phòng thủ, gỡ lỗi, quản lý cấu hình, kiểm thử hộp trắng, hộp đen và chấp nhận.</span></span>
</a>
<a class="link-card" href="https://www.coursera.org/learn/software-engineering-software-design-and-project-management" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">MOOC 4 — Software Engineering: Software Design and Project Management (HKUST, Coursera)</span><span class="lc-sub">Khoá Coursera chính thức cho Buổi 10–12 (CLO4): từ phân tích sang thiết kế, máy trạng thái, mẫu thiết kế, đảm bảo chất lượng phần mềm và quản lý dự án.</span></span>
</a>
<a class="link-card" href="https://www.computer.org/education/bodies-of-knowledge/software-engineering" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">IEEE Computer Society — SWEBOK (Bộ tri thức chuẩn Kỹ thuật phần mềm)</span><span class="lc-sub">Tài liệu tham chiếu chuẩn quốc tế hệ thống hoá toàn bộ các mảng kiến thức cốt lõi của nghề kỹ sư phần mềm.</span></span>
</a>
<a class="link-card" href="https://www.omg.org/spec/UML/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">OMG — Đặc tả chuẩn UML (Unified Modeling Language)</span><span class="lc-sub">Trang đặc tả chính thức của Object Management Group (bao gồm bản UML 2.5.1 hiện hành), nguồn chuẩn cho MOOC 2 và MOOC 4.</span></span>
</a>
<a class="link-card" href="https://scrumguides.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">The Scrum Guide (bản tháng 11/2020)</span><span class="lc-sub">Tài liệu chính thức ngắn gọn định nghĩa vai trò, sự kiện và sản phẩm của Scrum do Ken Schwaber và Jeff Sutherland viết.</span></span>
</a>
<a class="link-card" href="https://agilemanifesto.org/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tuyên ngôn Agile (Agile Manifesto, tháng 02/2001)</span><span class="lc-sub">Bốn giá trị và mười hai nguyên lý gốc ký tại Snowbird, Utah làm thay đổi cách các đội phần mềm hiện đại vận hành.</span></span>
</a>
<a class="link-card" href="https://abseil.io/resources/swe-book" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">Software Engineering at Google (Bản đọc trực tuyến miễn phí)</span><span class="lc-sub">Cách Google vận hành code review, kiểm thử tự động, quy chuẩn mã và văn hoá kỹ thuật qua thời gian ("programming integrated over time").</span></span>
</a>
<a class="link-card" href="https://nodis3.gsfc.nasa.gov/displayDir.cfm?Internal_ID=NPR_7150_2D_" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">NASA Software Engineering Requirements (NPR 7150.2D)</span><span class="lc-sub">Bộ yêu cầu kỹ thuật phần mềm công khai của NASA, ví dụ thực tế về kỷ luật vòng đời, kiểm định và an toàn hệ thống.</span></span>
</a>
<a class="link-card" href="/exam?course=SWE202c">
  <span class="lc-ico">🎯</span>
  <span class="lc-body"><span class="lc-title">Phòng thi SWE202c trên cuongthai.com</span><span class="lc-sub">Luyện đề kiểu TE và PE trực tiếp ngay trên hệ thống sau khi bạn hoàn thành từng chương.</span></span>
</a>
<a class="link-card" href="/academy/courses/swe202c-introduction-to-software-engineering/learn?lessonSlug=swe202c-d1-3-sdlc-tu-so-0">
  <span class="lc-ico">➡️</span>
  <span class="lc-body"><span class="lc-title">Bài kế tiếp: 1.3 — Phần mềm được làm ra thế nào: SDLC và các mô hình quy trình từ số 0</span><span class="lc-sub">Bắt đầu Module 1 bằng việc đưa một tính năng thật đi qua đủ 6 pha SDLC và so sánh waterfall, V-model, spiral với Agile.</span></span>
</a>
</div>
`,
    },
  ],
};
